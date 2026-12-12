// The window's half of the Game errors tab (ADR-411 D6; ADR-181): the Play pane's console
// posts become symbolicated, translated errors, listed and explained together in one tab of
// the report group, and each place they name opens in the editor.
//
// THE FLOW: an arriving error is listed and explained, the Game errors tab joins the report
// group's strip with its count, and the group opens on it (ADR-411 D10) without moving the
// work tab. Selecting another row explains that error in place. A new build clears the
// errors, and the tab leaves the strip with them.
//
// A POST BELONGS TO THE LOAD THAT SERVED ITS PAGE. The Play view is reused for every story,
// so a post the previous story's page sent can arrive after the next story opened. It is
// refused rather than symbolicated against the wrong bundle — the same rule the testing
// pane's posts follow (GH #855).
//
// Public interface (internal, the route tests' seam): RoutePlayConsole, AddPlayError,
// ExplainPlayError, ClearPlayErrors, PlayErrorCount, RefusedPlayConsoleLoads.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using PaneHost.Hosting;

namespace PaneHost.Shell;

public partial class ShellWindow
{
    /// <summary>The Play pane's current load: the server's load id and the bundle it serves.</summary>
    /// <param name="LoadId">The <see cref="PaneServer.LoadId"/> the Play page was served under.</param>
    /// <param name="BundleDirectory">The built bundle that page reads, whose game.js.map symbolicates.</param>
    private sealed record PlayLoad(string LoadId, string BundleDirectory);

    /// <summary>The Play pane's current load, or null while it shows no built story.</summary>
    private PlayLoad? _playLoad;

    /// <summary>The load each refused Play console post carried, in order.</summary>
    private readonly List<string?> _refusedPlayConsoleLoads = new();

    /// <summary>How many game errors are listed.</summary>
    internal int PlayErrorCount => GameErrors.ErrorCount;

    /// <summary>The loads of the Play console posts refused as not the current page's.</summary>
    internal IReadOnlyList<string?> RefusedPlayConsoleLoads => _refusedPlayConsoleLoads;

    /// <summary>Wires the two views to the window: open a place, explain the selected error.</summary>
    private void WirePlayErrors()
    {
        GameErrors.OpenLocation += location => _ = OpenSourceLocationAsync(location);
        GameErrors.ErrorFocused += ExplainPlayError;
        GameErrorExplanation.OpenLocation += location => _ = OpenSourceLocationAsync(location);
    }

    /// <summary>
    /// Makes a load the Play pane's current one. Decoded source maps are dropped, since
    /// the bundle — and its map — may have just been rebuilt.
    /// </summary>
    /// <param name="loadId">The serving <see cref="PaneServer.LoadId"/>.</param>
    /// <param name="bundleDirectory">The bundle it serves.</param>
    private void SetPlayLoad(string loadId, string bundleDirectory)
    {
        _playLoad = new PlayLoad(loadId, bundleDirectory);
        PlayErrorSymbolicator.ClearCache();
    }

    /// <summary>
    /// Takes a pane post when it is a Play console error: a current-load post is
    /// symbolicated against that load's bundle and listed; any other is refused and logged.
    /// </summary>
    /// <param name="message">The pane post.</param>
    /// <returns>True when the post was a <see cref="PaneServer.PlayConsoleHandler"/> post (taken or refused); false to route it on.</returns>
    internal bool RoutePlayConsole(PaneMessage message)
    {
        if (message.Handler != PaneServer.PlayConsoleHandler) return false;

        // Only the Play page installs the hook; a console post from any other view is not
        // a game error, and its text is not the Play bundle's to symbolicate.
        if (!ReferenceEquals(message.View, PlayWeb))
        {
            _log.Line($"play console: ignored a post from a view that is not Play — {Trim(message.Body, 90)}");
            return true;
        }

        var load = _playLoad;
        if (load is null || !string.Equals(message.Load, load.LoadId, StringComparison.Ordinal))
        {
            _refusedPlayConsoleLoads.Add(message.Load);
            _log.Line($"play console: refused a post from load {message.Load ?? "<none>"} — "
                      + $"the pane shows {load?.LoadId ?? "no story's page"}");
            return true;
        }

        var error = PlayErrorSymbolicator.Symbolicate(message.Body, load.BundleDirectory);
        AddPlayError(error);
        _log.Line($"play console: “{error.Translation.Title}”, {error.Frames.Count} frame(s), "
                  + $"{error.Frames.Count(f => f.Location is not null)} resolved"
                  + (error.PrimaryLocation is { } at ? $", at {Path.GetFileName(at.File)}:{at.Line}" : string.Empty));
        return true;
    }

    /// <summary>
    /// Lists an error and explains it, adds the Game errors tab to the report group's strip
    /// with its count, and opens the group on that tab — also when the group is open on
    /// Problems (ADR-411 D6, D10). The work tab stays where the author has it.
    /// </summary>
    /// <param name="error">The symbolicated error.</param>
    internal void AddPlayError(PlayConsoleError error)
    {
        GameErrors.AddError(error);
        GameErrorExplanation.Show(error);
        RefreshReportTabs();
        OpenReportGroupOn(ReportTab.GameErrors);
    }

    /// <summary>Explains an error under the list, in the same tab — a row of the list was selected.</summary>
    /// <param name="error">The error to explain.</param>
    internal void ExplainPlayError(PlayConsoleError error) => GameErrorExplanation.Show(error);

    /// <summary>
    /// Empties the list and the explanation, and with them takes the Game errors tab out of
    /// the report group's strip — a new build supersedes them. The group's fold is left as
    /// the author has it; open on Game errors, it shows Problems.
    /// </summary>
    internal void ClearPlayErrors()
    {
        GameErrors.Clear();
        GameErrorExplanation.Clear();
        RefreshReportTabs();
    }

    /// <summary>What the page threw for the probe: a call no world has, as a story's own code could make.</summary>
    private const string ProbeThrowScript =
        "(function(){ setTimeout(function(){ var world = {}; world.getLastCreatedEntityId(); }, 0); return 'thrown'; })()";

    /// <summary>
    /// The `--app-exit-state` probe for the Game errors tab (ADR-411 D12): logs the two
    /// strips, has the real Play page throw an error a story could throw, and logs what the
    /// report group made of the post the page's own console hook sent. Nothing is posted on
    /// the page's behalf; the error goes through the page's window error event.
    ///
    /// ITS LINES ARE READ BY A SCRIPT. tools/ide/check-real-pages.sh passes a run only when
    /// the "the Play page threw" line is followed by a "1 listed in the Game errors tab"
    /// line that says the report group is open on that tab. Change the wording of either
    /// here and there together; the script's own test holds a log of each kind.
    /// </summary>
    private async Task ProbePlayErrorsAsync()
    {
        _log.Line($"  work tabs: {RightTabs.Tabs.Count} tab(s) — {string.Join(", ", RightTabs.Tabs)}");
        _log.Line($"  report group before the error: {DescribeReportGroup()}");

        var before = GameErrors.ErrorCount;
        var hook = await EvaluateAsync(PlayWeb, ProbeThrowScript);
        _log.Line($"  game errors: the Play page threw ({hook}), with {before} listed before it");
        var arrived = await WaitForAsync(() => GameErrors.ErrorCount > before, TimeSpan.FromSeconds(5));
        if (!arrived)
        {
            _log.Line("  game errors: FAILED — the Play page threw and no error was listed");
            return;
        }

        await Frames();
        var error = GameErrors.Errors[^1];
        _log.Line($"  game errors: {GameErrors.ErrorCount} listed in the Game errors tab, "
                  + $"badge {ReportBadge(ReportTab.GameErrors)}, report group {DescribeReportGroup()}");
        _log.Line($"  game error: “{error.Translation.Title}” — raw “{Trim(error.Translation.Raw, 90)}”, "
                  + $"{error.Frames.Count} frame(s), {error.Frames.Count(f => f.Location is not null)} resolved");
        _log.Line($"  game error explanation: shown={GameErrorExplanation.IsVisible && GameErrorsPane.IsVisible}, "
                  + $"sections {string.Join(" / ", GameErrorExplanation.Sections.Select(s => s.Header.Length == 0 ? "title" : s.Header))}");
    }

    /// <summary>The report group in one phrase for the probe log: open or folded, the selected tab, the strip's tabs.</summary>
    private string DescribeReportGroup() =>
        $"{(ReportGroupOpen ? "open" : "folded")} on {ReportTabTitle(SelectedReportTab)}, "
        + $"tabs {string.Join(", ", ReportTabsShown.Select(ReportTabTitle))}";

    /// <summary>Opens a symbolicated place in the editor, caret on its line and column.</summary>
    /// <param name="location">The place; its column is 0-based, the editor's 1-based.</param>
    private Task OpenSourceLocationAsync(SourceLocation location) =>
        RevealAsync(new IndexSpan(location.File, location.Line, location.Column + 1));
}
