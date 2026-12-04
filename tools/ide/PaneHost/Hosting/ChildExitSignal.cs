// ChildExitSignal — on Linux, keeps .NET told when a child process exits, whatever another
// library in the process does to the SIGCHLD handler.
//
// THE DEFECT IT ANSWERS (GH #885, measured 2026-12-03). .NET learns that a child process
// has exited from its own SIGCHLD handler and from nothing else: Process.WaitForExit,
// WaitForExitAsync, HasExited and Exited all wait on it. GLib older than 2.74 installs a
// SIGCHLD handler of its own the first time anything watches a child, and WebKitGTK watches
// its helper processes. On Ubuntu 22.04 (GLib 2.72) that replaced .NET's handler two seconds
// into launch; `sharpee --version` then exited and was never collected, and the app waited
// on it for ever. Every later build, test and publish would have waited the same way.
//
// WHAT IT DOES. At process start it makes .NET install its handler and records that
// function. Ten times a second it reads which function holds SIGCHLD now. While that is
// still .NET's, nothing more happens. When it is not, the keeper calls .NET's handler
// itself, which is what a delivered signal would have done: the handler only writes one
// byte to the pipe .NET's signal thread reads, so it is safe to call from an ordinary
// thread. .NET then checks its own children and collects the ones that have exited. The
// other library's handler is left in place, so that library still sees its own children.
//
// WHAT IT LEANS ON, said plainly: that .NET's SIGCHLD handler is safe to call directly.
// That is a property of the runtime's native layer (libSystem.Native's SignalHandler), not
// a documented contract. The app ships its own runtime, so the property changes only when
// the pinned runtime does, and the Ubuntu 22.04 row of
// `tools/ide/linux/run-in-container.sh packaged-distributions` fails if it ever stops
// holding.
//
// INVARIANTS, each a guard below and not a habit:
//   1. Linux on x86_64 or arm64 only. Elsewhere Start returns a keeper that watches nothing.
//   2. The recorded function is .NET's: it must live in a library named System.Native.
//      Start therefore has to run before anything else can replace the handler, which is
//      why Program.Main calls it first. A function from any other library is refused, and
//      the keeper says whose it found. This holds for the app as it is published, with
//      libSystem.Native.so a file of its own; a single-file publish would link it into the
//      executable, and the keeper would then refuse at every start and say so in the log.
//   3. Start makes .NET install its own handler, once. After that the keeper never
//      installs, replaces or removes a signal handler: it reads the current one and calls
//      .NET's. The registration that made .NET install it is never released, because
//      releasing it can make .NET put back whatever was there before, over a handler
//      another library has installed since.
//
// THE COST WHILE ANOTHER LIBRARY HOLDS THE HANDLER: .NET's signal thread is woken ten times
// a second and checks the children it started. GLib keeps the handler for as long as it
// watches a child, which under WebKitGTK is the life of the app.
//
// Public interface (internal): Start, IsWatching, InactiveReason, Redeliveries, Describe,
// Dispose; Shared for the one the app starts.
// Owner context: tools/ide — the Avalonia desktop head's process hosting.

using System.Runtime.InteropServices;

namespace PaneHost.Hosting;

/// <summary>Re-delivers child-exit notices to .NET when another library holds the SIGCHLD handler.</summary>
internal sealed class ChildExitSignal : IDisposable
{
    /// <summary>How often the current handler is read. A missed exit is noticed within about this long.</summary>
    public static readonly TimeSpan Interval = TimeSpan.FromMilliseconds(100);

    /// <summary>The keeper the app started in <c>Program.Main</c>; null in a process that started none (the tests).</summary>
    public static ChildExitSignal? Shared { get; set; }

    // SIGCHLD's number on Linux x86_64 and arm64. Invariant 1 keeps this off every other
    // platform, where the number differs.
    private const int Sigchld = 17;
    // glibc's struct sigaction is 152 bytes on both architectures and its first field is the
    // handler. More is allocated than is needed, and only the first field is read.
    private const int ActionBytes = 256;
    private const int SignalInformationBytes = 128;
    private static readonly IntPtr DefaultHandler = IntPtr.Zero;   // SIG_DFL
    private static readonly IntPtr IgnoreHandler = new(1);         // SIG_IGN

    // Invariant 3: every registration made here is held for the life of the process.
    private static readonly List<PosixSignalRegistration> Registrations = new();

    private readonly object _gate = new();
    private readonly IntPtr _dotnetHandler;
    private readonly SignalHandler? _deliver;
    private readonly IntPtr _action;
    private readonly IntPtr _information;
    private readonly Timer? _timer;
    private long _redeliveries;
    private bool _disposed;

    [UnmanagedFunctionPointer(CallingConvention.Cdecl)]
    private delegate void SignalHandler(int signal, IntPtr information, IntPtr context);

    [StructLayout(LayoutKind.Sequential)]
    private struct LibraryOfAddress
    {
        public IntPtr FileName;
        public IntPtr FileBase;
        public IntPtr SymbolName;
        public IntPtr SymbolAddress;
    }

    [DllImport("libc", SetLastError = true)]
    private static extern int sigaction(int signal, IntPtr action, IntPtr previous);

    [DllImport("libc")]
    private static extern int dladdr(IntPtr address, out LibraryOfAddress library);

    /// <summary>True while the keeper is reading the handler on its interval.</summary>
    public bool IsWatching => _timer is not null && !_disposed;

    /// <summary>Why the keeper watches nothing; null while it is watching.</summary>
    public string? InactiveReason { get; }

    /// <summary>How many times the keeper found the handler taken and called .NET's itself.</summary>
    public long Redeliveries => Interlocked.Read(ref _redeliveries);

    private ChildExitSignal(string inactiveReason) => InactiveReason = inactiveReason;

    private ChildExitSignal(IntPtr dotnetHandler)
    {
        _dotnetHandler = dotnetHandler;
        _deliver = Marshal.GetDelegateForFunctionPointer<SignalHandler>(dotnetHandler);
        _action = Marshal.AllocHGlobal(ActionBytes);
        _information = Marshal.AllocHGlobal(SignalInformationBytes);
        for (var offset = 0; offset < SignalInformationBytes; offset++) Marshal.WriteByte(_information, offset, 0);
        _timer = new Timer(_ => Check(), null, Interval, Interval);
    }

    /// <summary>
    /// Starts a keeper. On Linux it makes .NET install its SIGCHLD handler, records it, and
    /// begins reading the current handler on <see cref="Interval"/>. It never throws: where it
    /// cannot keep the signal it returns a keeper that watches nothing and says why.
    /// </summary>
    /// <returns>
    /// A keeper that is watching, or one whose <see cref="InactiveReason"/> says why it is
    /// not: the platform is not Linux on x86_64 or arm64, no handler was installed, or the
    /// installed handler is not .NET's.
    /// </returns>
    public static ChildExitSignal Start()
    {
        if (!OperatingSystem.IsLinux())
            return new ChildExitSignal("not Linux");
        if (RuntimeInformation.ProcessArchitecture is not (Architecture.X64 or Architecture.Arm64))
            return new ChildExitSignal($"{RuntimeInformation.ProcessArchitecture} is not an architecture this was measured on");

        try
        {
            // A registration is the public way to make .NET install its handler now, without
            // starting a process. Its callback has nothing to do: .NET's own child handling
            // runs beside it. It is kept whatever happens next (invariant 3).
            var registration = PosixSignalRegistration.Create(PosixSignal.SIGCHLD, static _ => { });
            lock (Registrations) Registrations.Add(registration);

            var action = Marshal.AllocHGlobal(ActionBytes);
            IntPtr handler;
            bool read;
            try { read = TryReadHandler(action, out handler); }
            finally { Marshal.FreeHGlobal(action); }

            if (!read)
                return new ChildExitSignal($"the SIGCHLD handler could not be read (errno {Marshal.GetLastPInvokeError()})");
            if (handler == DefaultHandler || handler == IgnoreHandler)
                return new ChildExitSignal(".NET installed no SIGCHLD handler");
            var owner = LibraryOf(handler);
            // Invariant 2. Calling a function that is not .NET's would tell .NET nothing.
            if (!owner.Contains("System.Native", StringComparison.Ordinal))
                return new ChildExitSignal($"the SIGCHLD handler belongs to {owner}, not to .NET");

            return new ChildExitSignal(handler);
        }
        catch (Exception ex) when (ex is DllNotFoundException or EntryPointNotFoundException
                                       or PlatformNotSupportedException or InvalidOperationException)
        {
            return new ChildExitSignal($"{ex.GetType().Name}: {ex.Message}");
        }
    }

    /// <summary>One line for the log: who holds the handler now, and what the keeper has done.</summary>
    public string Describe()
    {
        if (InactiveReason is { } reason) return $"child exits: not kept ({reason})";
        lock (_gate)
        {
            if (_disposed) return "child exits: not kept (the keeper was stopped)";
            if (!TryReadHandler(_action, out var current)) return "child exits: the signal handler could not be read";
            if (current == _dotnetHandler) return "child exits: .NET holds the signal handler";
            var holder = current == DefaultHandler ? "nobody (the default action)"
                : current == IgnoreHandler ? "nobody (ignored)"
                : LibraryOf(current);
            return $"child exits: the signal handler is held by {holder}; the keeper told .NET {Redeliveries} time(s)";
        }
    }

    /// <summary>Stops reading the handler. No signal handler is changed (invariant 3).</summary>
    public void Dispose()
    {
        if (_timer is null) return;
        lock (_gate)
        {
            if (_disposed) return;
            _disposed = true;
        }
        // Waited for, so no check can still be running when the memory it uses is freed.
        using (var stopped = new ManualResetEvent(false))
        {
            if (_timer.Dispose(stopped)) stopped.WaitOne();
        }
        Marshal.FreeHGlobal(_action);
        Marshal.FreeHGlobal(_information);
    }

    /// <summary>
    /// Reads who holds SIGCHLD and, when it is not .NET, calls .NET's handler so its signal
    /// thread checks the children it started.
    /// </summary>
    private void Check()
    {
        lock (_gate)
        {
            if (_disposed) return;
            // A read the C library refuses says nothing about who holds the handler, so
            // nothing is delivered on it. This runs on a timer thread and must not throw.
            if (!TryReadHandler(_action, out var current) || current == _dotnetHandler) return;
        }
        // Outside the lock: a handler that ever blocked on .NET's signal pipe must not hold
        // up Describe or Dispose. Dispose waits for this callback before it frees anything.
        Interlocked.Increment(ref _redeliveries);
        _deliver!(Sigchld, _information, IntPtr.Zero);
    }

    /// <summary>Reads the function installed for SIGCHLD now. Reads only; installs nothing.</summary>
    /// <param name="action">Memory of at least <see cref="ActionBytes"/> bytes to read the action into.</param>
    /// <param name="handler">The installed function, or the default or ignore marker.</param>
    /// <returns>False when the C library refused the read; the reason is the last P/Invoke error.</returns>
    private static bool TryReadHandler(IntPtr action, out IntPtr handler)
    {
        if (sigaction(Sigchld, IntPtr.Zero, action) != 0)
        {
            handler = IntPtr.Zero;
            return false;
        }
        handler = Marshal.ReadIntPtr(action);
        return true;
    }

    /// <summary>The path of the library a function lives in, or a placeholder when the loader cannot say.</summary>
    private static string LibraryOf(IntPtr function) =>
        dladdr(function, out var library) != 0 && library.FileName != IntPtr.Zero
            ? Marshal.PtrToStringUTF8(library.FileName) ?? "an unnamed library"
            : "an unnamed library";
}
