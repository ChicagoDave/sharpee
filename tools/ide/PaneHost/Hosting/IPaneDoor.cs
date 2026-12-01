// The pane door: how this platform serves the three web panes to a native web view,
// and how host and page talk once it is open. ADR-341 D3's contract module.
//
// ONE CONTRACT, ONE BACKEND PER PLATFORM. D3 records that the mechanism differs
// outright and that no common one exists: macOS has no way to answer a web
// resource request, so it uses a token-scoped loopback origin; Windows uses
// ICoreWebView2_3::SetVirtualHostNameToFolderMapping; Linux uses
// webkit_web_context_register_uri_scheme. The point of this interface is that the
// shell names none of them — it opens a door, asks for a pane's Uri, and sends and
// receives messages. Each platform slice adds its own implementation behind it.
//
// TODAY THERE IS ONE BACKEND, LoopbackPaneDoor, ON macOS AND WINDOWS (David,
// 2026-12-01). The Windows call named above maps a folder as it sits on disk and so
// cannot serve PaneServer's serve-time pages; a WebView2 door would answer
// WebResourceRequested from PaneServer instead. That door is a recorded upgrade, not
// built: docs/work/avalonia-feature-complete/parity.md, "Row 55".
//
// WHAT IS NOT PLATFORM-VARYING LIVES ELSEWHERE. PaneServer resolves a pane path to
// bytes and injects the host shim; that is identical everywhere and a door serves
// it rather than reimplementing it.
//
// Public interface: IPaneDoor, PaneMessage.
// Owner context: tools/ide — the Avalonia desktop head's host layer.

using Avalonia.Controls;

namespace PaneHost.Hosting;

/// <summary>One message from a pane, as the injected host shim addressed it.</summary>
/// <param name="Handler">The shim handler name — turnEvents, testingSurface, testingConsole, docsTab.</param>
/// <param name="Body">The payload the pane posted, still as text.</param>
/// <param name="View">
/// The view that posted it, or null when the backend cannot say. Several panes run the
/// same client and post under the same handler names — the Play and Testing panes both
/// post turnEvents — so a host that cannot tell them apart will feed one pane's records
/// into the other. It did, before this carried the source.
/// </param>
/// <param name="Load">
/// The <see cref="PaneServer.LoadId"/> of the server that served the posting page, or null
/// when the post carried none. A view is reused across stories, so <paramref name="View"/>
/// says which pane posted and this says which load of it: a post the previous story's page
/// sent arrives with that story's load, not the current one (GH #855).
/// </param>
public readonly record struct PaneMessage(string Handler, string Body, NativeWebView? View, string? Load);

/// <summary>
/// A platform's way of serving the panes to a native web view and exchanging messages
/// with them. One implementation per platform; the shell depends only on this.
/// </summary>
public interface IPaneDoor : IDisposable
{
    /// <summary>The mechanism this door uses, named for the evidence log.</summary>
    string Mechanism { get; }

    /// <summary>True between <see cref="Open"/> and <see cref="Dispose"/>.</summary>
    bool IsOpen { get; }

    /// <summary>
    /// Wires the door to one view, before that view's underlying web view is created.
    /// Some backends must name their script-message handler at that moment and cannot
    /// do it afterwards, which is why this is separate from <see cref="Open"/>.
    ///
    /// Call it once per view. The shell gives each pane its own view so that switching
    /// tabs shows a pane rather than reloading it — a reload costs the testing pane its
    /// whole replay — so a door wires several views and must not assume one.
    /// </summary>
    /// <param name="view">A view a pane will be shown in.</param>
    void Configure(NativeWebView view);

    /// <summary>Starts serving <paramref name="panes"/>.</summary>
    /// <param name="panes">Resolves a pane path to bytes; platform-neutral.</param>
    /// <exception cref="InvalidOperationException">The door is already open.</exception>
    void Open(PaneServer panes);

    /// <summary>
    /// Stops serving, leaving the door wired to its view so it can be opened again for a
    /// different story. Opening a second story is an ordinary thing for an app to do, so
    /// this is not the same as <see cref="IDisposable.Dispose"/>, which also unwires.
    /// Closing an already-closed door does nothing.
    /// </summary>
    void Close();

    /// <summary>Where a pane lives once the door is open.</summary>
    /// <param name="scheme">A <see cref="PaneServer"/> scheme constant.</param>
    /// <param name="page">The page within that scheme, e.g. "index.html".</param>
    /// <returns>A Uri the view can navigate to.</returns>
    /// <exception cref="InvalidOperationException">The door is not open.</exception>
    Uri PaneUri(string scheme, string page);

    /// <summary>
    /// Points one view at a pane and waits for the view's own navigation-completed signal,
    /// so "the pane loaded" is the platform's answer rather than a fixed sleep.
    /// </summary>
    /// <param name="view">The view to navigate; one the door was configured with.</param>
    /// <param name="uri">Where to go — a Uri from <see cref="PaneUri"/>.</param>
    /// <param name="timeout">How long to wait for the signal before giving up.</param>
    /// <returns>True when the navigation completed successfully within the timeout.</returns>
    Task<bool> NavigateAsync(NativeWebView view, Uri uri, TimeSpan timeout);

    /// <summary>
    /// Raised for each message a pane posts through the injected shim, carrying the load
    /// the posting page was served by (<see cref="PaneMessage.Load"/>). The door reports
    /// every post; deciding which load is current is the shell's business.
    /// </summary>
    event EventHandler<PaneMessage>? MessageReceived;

    /// <summary>Runs script in one pane's view — the host-to-page direction.</summary>
    /// <param name="view">The view to run it in; one the door was configured with.</param>
    /// <param name="script">JavaScript to evaluate.</param>
    /// <returns>The result as text, or null when that view cannot answer.</returns>
    Task<string?> EvaluateAsync(NativeWebView view, string script);
}
