// The headless harness the ShellWindow route tests drive the real window through.
//
// ONE SESSION, ONE UI THREAD. Avalonia's headless platform runs a dispatcher loop of its
// own; every test body that touches a control runs inside HeadlessShell.RunAsync, which
// queues it there. The session is the base Avalonia.Headless package's
// HeadlessUnitTestSession, started here by hand: Avalonia.Headless.XUnit would do the same
// but requires xUnit v3, and this suite stays on xUnit 2.9.3 (David's ruling 2026-11-29).
//
// EVERY WINDOW A BODY OPENS IS CLOSED WHEN THE BODY ENDS. The session's windows outlive the
// body that opened them, and an open ShellWindow goes on following the app: each font change
// refills its panes and its Phrases grid. Left open, the windows of several hundred tests all
// redrew for every font a later test picked, and the session's reset after such a test ran
// past the five seconds Avalonia allows it ("You've caused dispatcher loop", issue 958).
// A test may still close its own windows; closing one twice does nothing.
//
// NOTHING OF THE AUTHOR'S IS TOUCHED. The window's probe log (SHARPEE_IDE_DEV_OUT), its
// sidecars (the window's applicationData) and its remembered story (ShellState) all point
// into a scratch directory, because ProbeLog truncates its file on construction and the
// other two are the app's real per-user state.
//
// THE DOOR IS SCAFFOLDING. RecordingPaneDoor stands in for LoopbackPaneDoor so the window
// can be driven without a web engine: it records what the shell opened, navigated and
// evaluated, and lets a test deliver a pane post. Its real path is the
// `--app-exit-state <story> --then <story>` run, which drives LoopbackPaneDoor and WKWebView
// and has the first story's own page send a late post after the second story opens.
//
// Public interface: HeadlessShell (RunAsync, OpenWindowCount, ScratchRoot), RecordingPaneDoor,
// AppStateCollection.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using Avalonia;
using Avalonia.Controls;
using Avalonia.Headless;
using PaneHost.Hosting;

namespace PaneHost.Tests;

/// <summary>The headless Avalonia session every window test runs on.</summary>
internal static class HeadlessShell
{
    /// <summary>A scratch directory for this test run: probe logs and app data land under it.</summary>
    public static string ScratchRoot { get; } =
        Path.Combine(Path.GetTempPath(), "panehost-headless-" + Guid.NewGuid().ToString("N"));

    private static readonly Lazy<HeadlessUnitTestSession> Session = new(() =>
    {
        // Before any window exists: ShellWindow opens its probe log at construction.
        Directory.CreateDirectory(ScratchRoot);
        Environment.SetEnvironmentVariable("SHARPEE_IDE_DEV_OUT", Path.Combine(ScratchRoot, "dev"));
        if (OperatingSystem.IsWindows()) UseHeadlessWebViews();
        // Both are raised on the session's thread, where RunAsync reads the list.
        Window.WindowOpenedEvent.AddClassHandler<Window>((window, _) => OpenWindows.Add(window));
        Window.WindowClosedEvent.AddClassHandler<Window>((window, _) => OpenWindows.Remove(window));
        return HeadlessUnitTestSession.StartNew(typeof(HeadlessApp));
    });

    /// <summary>The windows open on the session, in the order they were opened. Read and written on its thread only.</summary>
    private static readonly List<Window> OpenWindows = new();

    /// <summary>How many windows are open on the session. Call it inside <see cref="RunAsync"/>.</summary>
    public static int OpenWindowCount => OpenWindows.Count;

    /// <summary>Closes every window still open, the latest first, so a dialog goes before the window that owns it.</summary>
    private static void CloseOpenWindows()
    {
        foreach (var window in Enumerable.Reverse(OpenWindows).ToList()) window.Close();
        OpenWindows.Clear();
    }

    /// <summary>
    /// Windows only: makes every <see cref="NativeWebView"/> take the WebView package's own
    /// headless adapter instead of WebView2. WebView2 needs a single-threaded COM thread, and
    /// the session's thread is not one and cannot be made one (HeadlessUnitTestSession takes no
    /// thread), so each window test otherwise ends in RPC_E_CHANGED_MODE at teardown.
    /// The switch is internal to Avalonia.Controls.WebView (measured on 12.1.0) and has no
    /// public setter, so it is set by reflection. macOS and Linux are left as they were.
    /// </summary>
    /// <exception cref="InvalidOperationException">
    /// The pinned package no longer has the switch; the suite stops here, by name, and never
    /// falls back to the adapter that cannot run on this thread.
    /// </exception>
    private static void UseHeadlessWebViews()
    {
        const string type = "Avalonia.Controls.WebViewAdapter", name = "UseHeadless";
        var property = typeof(NativeWebView).Assembly.GetType(type)?.GetProperty(
            name, System.Reflection.BindingFlags.Static | System.Reflection.BindingFlags.Public | System.Reflection.BindingFlags.NonPublic);
        if (property is null || property.PropertyType != typeof(bool) || !property.CanWrite)
            throw new InvalidOperationException(
                $"Avalonia.Controls.WebView has no writable static bool {type}.{name}; the headless window tests cannot run on Windows without it (HeadlessShell.cs).");
        property.SetValue(null, true);
        if (property.GetValue(null) is not true)
            throw new InvalidOperationException($"{type}.{name} did not take the value true.");
    }

    /// <summary>
    /// Runs <paramref name="body"/> on the headless UI thread and waits for it, then closes
    /// every window it left open, whether it passed or failed.
    /// </summary>
    /// <param name="body">The test body; it may await.</param>
    /// <returns>A task that completes when the body has, rethrowing its failure.</returns>
    public static Task RunAsync(Func<Task> body) =>
        Session.Value.Dispatch(async () =>
        {
            try { await body(); }
            finally { CloseOpenWindows(); }
            return true;
        }, CancellationToken.None);

    /// <summary>The shell's probe log, where the window writes each route's outcome.</summary>
    public static string ShellLog => Path.Combine(ScratchRoot, "dev", "shell-log.txt");

    /// <summary>The app builder the session starts: PaneHost's own App on the headless platform.</summary>
    private static class HeadlessApp
    {
        /// <summary>Called by the session by name.</summary>
        public static AppBuilder BuildAvaloniaApp() => AppBuilder.Configure<App>()
            .UseHeadless(new AvaloniaHeadlessPlatformOptions { UseHeadlessDrawing = true });
    }
}

/// <summary>
/// Tests that change process-wide app state — ShellState's directory, the host services —
/// run one at a time, so one test's redirect never lands under another's.
/// </summary>
[CollectionDefinition(Name, DisableParallelization = true)]
public sealed class AppStateCollection
{
    /// <summary>The collection's name, for <c>[Collection]</c>.</summary>
    public const string Name = "app state";
}

/// <summary>
/// A pane door that serves nothing and records everything: the server it was opened with,
/// each navigation and each script, and a way to deliver a post as a pane would.
/// </summary>
internal sealed class RecordingPaneDoor : IPaneDoor
{
    private readonly List<NativeWebView> _views = new();

    /// <summary>Every server the shell opened the door with, in order.</summary>
    public List<PaneServer> Opened { get; } = new();

    /// <summary>Every navigation, in order: the view and the Uri.</summary>
    public List<(NativeWebView View, Uri Uri)> Navigations { get; } = new();

    /// <summary>Every script the shell ran in a view, in order.</summary>
    public List<(NativeWebView View, string Script)> Scripts { get; } = new();

    /// <summary>How many distinct views the shell configured the door with.</summary>
    public int ConfiguredCount => _views.Count;

    /// <summary>How many times the shell closed the door.</summary>
    public int Closes { get; private set; }

    /// <inheritdoc />
    public string Mechanism => "recording door (test scaffolding)";

    /// <inheritdoc />
    public bool IsOpen { get; private set; }

    /// <inheritdoc />
    public event EventHandler<PaneMessage>? MessageReceived;

    /// <inheritdoc />
    public void Configure(NativeWebView view)
    {
        if (!_views.Contains(view)) _views.Add(view);
    }

    /// <inheritdoc />
    public void Open(PaneServer panes)
    {
        if (IsOpen) throw new InvalidOperationException("this pane door is already open.");
        Opened.Add(panes);
        IsOpen = true;
    }

    /// <inheritdoc />
    public void Close()
    {
        Closes++;
        IsOpen = false;
    }

    /// <inheritdoc />
    public Uri PaneUri(string scheme, string page)
    {
        if (!IsOpen) throw new InvalidOperationException("the pane door is not open; call Open first.");
        return new Uri($"http://recording.invalid/{scheme}/{page}");
    }

    /// <inheritdoc />
    public Task<bool> NavigateAsync(NativeWebView view, Uri uri, TimeSpan timeout)
    {
        Navigations.Add((view, uri));
        return Task.FromResult(true);
    }

    /// <inheritdoc />
    public Task<string?> EvaluateAsync(NativeWebView view, string script)
    {
        Scripts.Add((view, script));
        return Task.FromResult(Answer?.Invoke(view, script));
    }

    /// <summary>What a page would answer a script with; null (no answer) when unset.</summary>
    public Func<NativeWebView, string, string?>? Answer { get; set; }

    /// <summary>Delivers one post as the injected shim would: a handler, a body, the posting view and its load.</summary>
    /// <param name="view">The view the post came from; one the door was configured with.</param>
    /// <param name="handler">The shim handler name, e.g. testingSurface.</param>
    /// <param name="body">The posted body, as text.</param>
    /// <param name="load">The load id the posting page was served under.</param>
    /// <exception cref="InvalidOperationException">The view was never configured on this door.</exception>
    public void Post(NativeWebView view, string handler, string body, string? load)
    {
        if (!_views.Contains(view)) throw new InvalidOperationException("that view was never configured on this door.");
        MessageReceived?.Invoke(this, new PaneMessage(handler, body, view, load));
    }

    /// <inheritdoc />
    public void Dispose()
    {
        _views.Clear();
        Close();
    }
}
