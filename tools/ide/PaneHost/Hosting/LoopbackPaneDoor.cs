// The macOS pane door: a token-scoped loopback origin.
//
// ADR-341 D3 records that macOS has no custom-scheme or virtual-host mechanism on
// this backend — Avalonia's NativeWebView exposes no way to answer a web resource
// request — so unlike Windows and Linux there is no "real door" to prefer over
// this one. It IS the macOS answer, not a fallback, and the probe's
// `navigationSucceeded=False` for sharpee-play:// is that finding reproducing,
// not a defect.
//
// IT IS ALSO THE WINDOWS DOOR FOR NOW (David, 2026-12-01; parity row 55). It served
// the docs pane on Windows on 2026-09-14, and using it there means the macOS tests
// exercise the door Windows ships. The WKWebView handler naming below does nothing
// on another backend; the shim posts through chrome.webview there.
//
// Public interface: LoopbackPaneDoor.
// Owner context: tools/ide — the Avalonia desktop head's host layer.

using System.Text.Json.Nodes;
using Avalonia.Controls;
using Avalonia.Platform;

namespace PaneHost.Hosting;

/// <summary>Serves the panes over <see cref="LocalOrigin"/> and bridges WKWebView messaging.</summary>
public sealed class LoopbackPaneDoor : IPaneDoor
{
    private LocalOrigin? _origin;
    private readonly List<NativeWebView> _views = new();

    public string Mechanism => "token-scoped loopback origin (127.0.0.1, per-run token)";

    public bool IsOpen => _origin is not null;

    public event EventHandler<PaneMessage>? MessageReceived;

    public void Configure(NativeWebView view)
    {
        if (_views.Contains(view)) return;
        _views.Add(view);
        view.EnvironmentRequested += OnEnvironmentRequested;
        view.WebMessageReceived += OnWebMessageReceived;
    }

    public void Open(PaneServer panes)
    {
        if (_origin is not null)
            throw new InvalidOperationException("this pane door is already open.");

        var origin = new LocalOrigin(panes);
        origin.Start();
        _origin = origin;
    }

    public void Close()
    {
        _origin?.Stop();
        _origin = null;
    }

    public Uri PaneUri(string scheme, string page)
    {
        var origin = _origin
            ?? throw new InvalidOperationException("the pane door is not open; call Open first.");
        return new Uri(origin.BaseUri(scheme) + page);
    }

    public Task<string?> EvaluateAsync(NativeWebView view, string script) =>
        _views.Contains(view)
            ? view.InvokeScript(script).ContinueWith(t => t.Result?.ToString())
            : Task.FromResult<string?>(null);

    public async Task<bool> NavigateAsync(NativeWebView view, Uri uri, TimeSpan timeout)
    {
        var completed = new TaskCompletionSource<bool>(TaskCreationOptions.RunContinuationsAsynchronously);
        void OnCompleted(object? sender, WebViewNavigationCompletedEventArgs e) => completed.TrySetResult(e.IsSuccess);

        view.NavigationCompleted += OnCompleted;
        try
        {
            view.Navigate(uri);
            var first = await Task.WhenAny(completed.Task, Task.Delay(timeout));
            return first == completed.Task && completed.Task.Result;
        }
        finally
        {
            view.NavigationCompleted -= OnCompleted;
        }
    }

    /// <summary>
    /// Names the script-message handler before the WKWebView exists. WebKit will not
    /// accept a handler registered after creation, so this cannot move into Open.
    /// </summary>
    private void OnEnvironmentRequested(object? sender, EventArgs e)
    {
        if (e is AppleWKWebViewEnvironmentRequestedEventArgs apple)
        {
            apple.ScriptHandlerMessageName = PaneServer.HostHandlerName;
        }
    }

    /// <summary>Raises <see cref="MessageReceived"/> for one native web message.</summary>
    private void OnWebMessageReceived(object? sender, EventArgs e)
    {
        var body = (e as dynamic)?.Body as string;
        if (body is null) return;
        MessageReceived?.Invoke(this, ReadEnvelope(body, sender as NativeWebView));
    }

    /// <summary>
    /// Unwraps the envelope the injected shim posts — {handler, body, load} — into a
    /// <see cref="PaneMessage"/>. A body that is not our envelope is surfaced raw under
    /// handler "?" with no load, rather than dropped, so an unexpected poster is visible.
    /// </summary>
    /// <param name="raw">The text the native bridge delivered.</param>
    /// <param name="view">The view that delivered it, or null when the backend cannot say.</param>
    /// <returns>The message, its load null when the envelope carried none.</returns>
    internal static PaneMessage ReadEnvelope(string raw, NativeWebView? view)
    {
        string handler = "?", inner = raw;
        string? load = null;
        try
        {
            var node = JsonNode.Parse(raw);
            handler = node?["handler"]?.GetValue<string>() ?? "?";
            inner = node?["body"]?.GetValue<string>() ?? raw;
            load = node?["load"]?.GetValue<string>();
        }
        catch { /* not our envelope; surface it raw */ }

        return new PaneMessage(handler, inner, view, load);
    }

    public void Dispose()
    {
        foreach (var view in _views)
        {
            view.EnvironmentRequested -= OnEnvironmentRequested;
            view.WebMessageReceived -= OnWebMessageReceived;
        }
        _views.Clear();
        Close();
    }
}
