// ChildExitSignalTests — the keeper that tells .NET a child process has exited when
// another library holds the SIGCHLD handler (GH #885).
//
// Purpose: on Ubuntu 22.04 the web engine's GLib replaced .NET's handler and the app
// waited for ever on `sharpee --version`. These cases make that replacement themselves,
// with the C library's own sigaction, and assert on what .NET then knows about a real
// child process: whether its exit is seen, and its exit code.
//
// The first Linux case is the defect with no keeper: it is the fixture the others are
// measured against, and it fails if .NET ever starts noticing exits some other way.
//
// WHAT THESE ARE NOT. The handler here is replaced by the test, not by GLib. The run in
// which GLib itself does it is the Ubuntu 22.04 row of
// `tools/ide/linux/run-in-container.sh packaged-distributions`, on the packed app.
//
// The Linux cases do nothing on other platforms: they replace a signal handler through
// glibc. They change process-wide state, so the class runs in the collection that is
// never run beside another.
//
// Public interface: none (xUnit test class).
// Owner context: tools/ide — the Avalonia desktop head.

using System.Diagnostics;
using System.Runtime.InteropServices;
using PaneHost.Hosting;

namespace PaneHost.Tests;

[Collection(AppStateCollection.Name)]
public sealed class ChildExitSignalTests
{
    // ── Every platform ──────────────────────────────────────────────────────

    [Fact]
    public void the_keeper_watches_on_linux_and_nowhere_else()
    {
        using var keeper = ChildExitSignal.Start();

        if (OperatingSystem.IsLinux())
        {
            Assert.True(keeper.IsWatching, keeper.InactiveReason);
            Assert.Null(keeper.InactiveReason);
            Assert.Equal("child exits: .NET holds the signal handler", keeper.Describe());
        }
        else
        {
            Assert.False(keeper.IsWatching);
            Assert.Equal("not Linux", keeper.InactiveReason);
            Assert.Equal("child exits: not kept (not Linux)", keeper.Describe());
        }
        Assert.Equal(0, keeper.Redeliveries);
    }

    // ── The defect, with no keeper ──────────────────────────────────────────

    [Fact]
    public void without_a_keeper_an_exit_is_never_seen_once_another_library_holds_the_handler()
    {
        if (!OperatingSystem.IsLinux()) return; // the handler is replaced through glibc

        WarmUp();
        Process child;
        using (HandlerTaken.ByAnotherLibrary())
        {
            child = Exits(7);
            // It exited at once. Two seconds later .NET still has not been told.
            Assert.False(child.WaitForExit(2000));
            Assert.Equal('Z', StateOf(child.Id));
        }

        // With .NET's handler back, the next child to exit makes .NET check them all, so
        // the suite is not left holding an uncollected child.
        WarmUp();
        using (child)
        {
            Assert.True(child.WaitForExit(10_000));
            Assert.Equal(7, child.ExitCode);
        }
    }

    // ── With the keeper ─────────────────────────────────────────────────────

    [Fact]
    public async Task with_the_keeper_the_apps_own_process_call_returns_the_exit_code()
    {
        if (!OperatingSystem.IsLinux()) return;

        WarmUp();
        using var keeper = ChildExitSignal.Start();
        Assert.True(keeper.IsWatching, keeper.InactiveReason);
        var stdout = new List<string>();

        using (var taken = HandlerTaken.ByAnotherLibrary())
        {
            // The call the app hung in: NativeHostServices.RunAsync awaits WaitForExitAsync.
            var run = new NativeHostServices(null).RunAsync(
                "/bin/sh", new[] { "-c", "echo collected; exit 7" }, null,
                line => { lock (stdout) stdout.Add(line); }, _ => { }, CancellationToken.None);
            var finished = await Task.WhenAny(run, Task.Delay(10_000));

            Assert.Same(run, finished);
            Assert.Equal(7, await run);
            Assert.Equal(new[] { "collected" }, stdout);
            Assert.True(keeper.Redeliveries > 0);
            // It says whose handler it found, which is the line the app's log carries.
            Assert.StartsWith("child exits: the signal handler is held by ", keeper.Describe());
            Assert.Contains("libc", keeper.Describe());
            // The other library still holds its handler: the keeper told .NET and replaced nothing.
            Assert.Equal(taken.Handler, HandlerTaken.Current());
        }
    }

    [Fact]
    public void with_the_keeper_an_exit_is_seen_when_the_handler_is_left_at_the_default_action()
    {
        if (!OperatingSystem.IsLinux()) return;

        // What GLib leaves behind when its last child watch ends: no handler at all.
        WarmUp();
        using var keeper = ChildExitSignal.Start();
        Assert.True(keeper.IsWatching, keeper.InactiveReason);

        using (HandlerTaken.ByNobody())
        {
            using var child = Exits(5);

            Assert.True(child.WaitForExit(10_000));
            Assert.Equal(5, child.ExitCode);
            Assert.True(keeper.Redeliveries > 0);
            Assert.StartsWith("child exits: the signal handler is held by nobody (the default action)", keeper.Describe());
        }
    }

    [Fact]
    public void the_keeper_delivers_nothing_while_dotnet_holds_the_handler()
    {
        if (!OperatingSystem.IsLinux()) return;

        WarmUp();
        var dotnets = HandlerTaken.Current();
        using var keeper = ChildExitSignal.Start();
        Assert.True(keeper.IsWatching, keeper.InactiveReason);
        // Starting a keeper where .NET's handler is already installed changes nothing.
        Assert.Equal(dotnets, HandlerTaken.Current());

        using var child = Exits(3);
        Assert.True(child.WaitForExit(10_000));
        Assert.Equal(3, child.ExitCode);
        // Several intervals pass, and it has had nothing to do.
        Thread.Sleep(ChildExitSignal.Interval * 5);

        Assert.Equal(0, keeper.Redeliveries);
        Assert.Equal("child exits: .NET holds the signal handler", keeper.Describe());
        Assert.Equal(dotnets, HandlerTaken.Current());

        // Stopping it leaves .NET's handler where it was, and .NET still sees an exit.
        keeper.Dispose();
        Assert.Equal(dotnets, HandlerTaken.Current());
        using var later = Exits(4);
        Assert.True(later.WaitForExit(10_000));
        Assert.Equal(4, later.ExitCode);
    }

    [Fact]
    public void a_stopped_keeper_delivers_nothing_more()
    {
        if (!OperatingSystem.IsLinux()) return;

        WarmUp();
        var keeper = ChildExitSignal.Start();
        Assert.True(keeper.IsWatching, keeper.InactiveReason);
        keeper.Dispose();

        using (HandlerTaken.ByAnotherLibrary())
        {
            Thread.Sleep(ChildExitSignal.Interval * 5);
        }

        Assert.False(keeper.IsWatching);
        Assert.Equal(0, keeper.Redeliveries);
        Assert.Equal("child exits: not kept (the keeper was stopped)", keeper.Describe());
    }

    // ── What it refuses ─────────────────────────────────────────────────────

    [Fact]
    public void a_keeper_started_after_another_library_took_the_handler_watches_nothing_and_names_it()
    {
        if (!OperatingSystem.IsLinux()) return;

        // .NET's handler is installed first, then taken: the order Program.Main prevents.
        WarmUp();
        using (var taken = HandlerTaken.ByAnotherLibrary())
        {
            using var keeper = ChildExitSignal.Start();

            Assert.False(keeper.IsWatching);
            Assert.StartsWith("the SIGCHLD handler belongs to ", keeper.InactiveReason);
            Assert.Contains("libc", keeper.InactiveReason);
            Assert.EndsWith(", not to .NET", keeper.InactiveReason);
            Assert.Equal($"child exits: not kept ({keeper.InactiveReason})", keeper.Describe());
            // Refusing, and then being released, leaves the other library's handler alone.
            keeper.Dispose();
            Assert.Equal(taken.Handler, HandlerTaken.Current());
        }
    }

    [Fact]
    public void a_keeper_started_with_no_handler_installed_watches_nothing_and_says_so()
    {
        if (!OperatingSystem.IsLinux()) return;

        WarmUp();
        using (HandlerTaken.ByNobody())
        {
            using var keeper = ChildExitSignal.Start();

            Assert.False(keeper.IsWatching);
            Assert.Equal(".NET installed no SIGCHLD handler", keeper.InactiveReason);
            // It installed nothing in the empty place either.
            keeper.Dispose();
            Assert.Equal(IntPtr.Zero, HandlerTaken.Current());
        }
    }

    // ── Helpers ─────────────────────────────────────────────────────────────

    /// <summary>
    /// Runs one child to its end, which makes .NET install its SIGCHLD handler if it has
    /// not, and collects any child an earlier case left for the next signal.
    /// </summary>
    private static void WarmUp()
    {
        using var child = Exits(0);
        Assert.True(child.WaitForExit(10_000), "a child exit was not seen with .NET's own handler in place");
    }

    /// <summary>Starts a shell that exits at once with <paramref name="code"/>.</summary>
    private static Process Exits(int code) =>
        Process.Start(new ProcessStartInfo("/bin/sh") { ArgumentList = { "-c", $"exit {code}" }, UseShellExecute = false })
        ?? throw new InvalidOperationException("could not start /bin/sh");

    /// <summary>The kernel's one-letter state for a process: 'Z' is exited and not yet collected.</summary>
    private static char StateOf(int pid)
    {
        var stat = File.ReadAllText($"/proc/{pid}/stat");
        return stat[stat.LastIndexOf(") ", StringComparison.Ordinal) + 2];
    }

    /// <summary>
    /// SIGCHLD's handler replaced for as long as this is held, then put back exactly as it
    /// was. The replacement is made the way a C library makes it: with sigaction.
    /// </summary>
    private sealed class HandlerTaken : IDisposable
    {
        private const int Sigchld = 17;          // Linux x86_64 and arm64
        private const int ActionBytes = 256;     // glibc's struct sigaction is 152
        private const int FlagsOffset = 136;     // after the handler and the 128-byte mask
        private const int RestartAndNoStop = 0x10000001; // SA_RESTART | SA_NOCLDSTOP, GLib's flags

        private IntPtr _previous;

        /// <summary>The function this put in place; zero for the default action.</summary>
        public IntPtr Handler { get; }

        [DllImport("libc", SetLastError = true)]
        private static extern int sigaction(int signal, IntPtr action, IntPtr previous);

        /// <summary>The function that holds SIGCHLD now; zero for the default action.</summary>
        public static IntPtr Current()
        {
            var action = Marshal.AllocHGlobal(ActionBytes);
            try
            {
                if (sigaction(Sigchld, IntPtr.Zero, action) != 0)
                    throw new InvalidOperationException($"sigaction refused the read (errno {Marshal.GetLastPInvokeError()})");
                return Marshal.ReadIntPtr(action);
            }
            finally
            {
                Marshal.FreeHGlobal(action);
            }
        }

        /// <summary>
        /// A function from another library holds the handler, as GLib's does while it
        /// watches a child. The function is glibc's <c>abs</c>: it takes the signal number
        /// and does nothing with it.
        /// </summary>
        public static HandlerTaken ByAnotherLibrary() =>
            new(NativeLibrary.GetExport(NativeLibrary.Load("libc.so.6"), "abs"), RestartAndNoStop);

        /// <summary>The default action holds it, as GLib leaves it when its last watch ends.</summary>
        public static HandlerTaken ByNobody() => new(IntPtr.Zero, 0);

        private HandlerTaken(IntPtr handler, int flags)
        {
            Handler = handler;
            var previous = Marshal.AllocHGlobal(ActionBytes);
            var replacement = Marshal.AllocHGlobal(ActionBytes);
            try
            {
                for (var offset = 0; offset < ActionBytes; offset++) Marshal.WriteByte(replacement, offset, 0);
                Marshal.WriteIntPtr(replacement, handler);
                Marshal.WriteInt32(replacement, FlagsOffset, flags);
                if (sigaction(Sigchld, replacement, previous) != 0)
                    throw new InvalidOperationException($"sigaction refused the replacement (errno {Marshal.GetLastPInvokeError()})");
                _previous = previous;
            }
            finally
            {
                Marshal.FreeHGlobal(replacement);
                if (_previous == IntPtr.Zero) Marshal.FreeHGlobal(previous);
            }
        }

        /// <summary>Puts the handler back exactly as it was. A second call does nothing.</summary>
        /// <exception cref="InvalidOperationException">The C library refused: later cases would run with the replacement.</exception>
        public void Dispose()
        {
            if (_previous == IntPtr.Zero) return;
            var restored = sigaction(Sigchld, _previous, IntPtr.Zero);
            var error = Marshal.GetLastPInvokeError();
            Marshal.FreeHGlobal(_previous);
            _previous = IntPtr.Zero;
            if (restored != 0) throw new InvalidOperationException($"sigaction refused to restore the SIGCHLD handler (errno {error})");
        }
    }
}
