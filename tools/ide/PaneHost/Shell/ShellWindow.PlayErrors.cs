// The window's half of Game Errors and Diagnosis (parity rows 38 and 46): the Play pane's
// console posts become symbolicated, translated errors, listed in the bottom panel's Game
// Errors tab and explained in the right panel's Diagnosis tab, and each place they name
// opens in the editor.
//
// THE MACOS HEAD'S FLOW (SharpeeIDE/MainWindow.swift, onPlayConsoleError): an arriving
// error is listed, badged, its tab selected and the bottom panel shown; Diagnosis takes it
// and badges the count without leaving Play; selecting a row switches to Diagnosis; a new
// build clears both.
//
// A POST BELONGS TO THE LOAD THAT SERVED ITS PAGE. The Play view is reused for every story,
// so a post the previous story's page sent can arrive after the next story opened. It is
// refused rather than symbolicated against the wrong bundle — the same rule the testing
// pane's posts follow (GH #855). The macOS head never meets this: it reloads its Play
// controller per bundle and symbolicates against whatever it has loaded.
//
// Public interface (internal, the route tests' seam): RoutePlayConsole, AddPlayError,
// RevealDiagnosis, ClearPlayErrors, PlayErrorCount, RefusedPlayConsoleLoads.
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

    /// <summary>Wires the two views to the window: open a place, focus an error.</summary>
    private void WirePlayErrors()
    {
        GameErrors.OpenLocation += location => _ = OpenSourceLocationAsync(location);
        GameErrors.ErrorFocused += RevealDiagnosis;
        DiagnosisPane.OpenLocation += location => _ = OpenSourceLocationAsync(location);
    }

    /// <summary>
    /// Makes a load the Play pane's current one. Decoded source maps are dropped, since
    /// the bundle — and its map — may have just been rebuilt (as the macOS head does on load).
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
    /// Lists an error: Game Errors takes it, badges and is selected, the bottom panel shows,
    /// and Diagnosis explains it and badges the count without leaving the current tab.
    /// </summary>
    /// <param name="error">The symbolicated error.</param>
    internal void AddPlayError(PlayConsoleError error)
    {
        GameErrors.AddError(error);
        SetBadge(BottomTabs, BottomGameErrorsTab, GameErrors.ErrorCount);
        BottomTabs.ActiveIndex = BottomGameErrorsTab;
        ShowBottomTab(BottomGameErrorsTab);
        SetBottomPanelVisible(true);

        DiagnosisPane.Show(error);
        SetBadge(RightTabs, (int)RightTab.Diagnosis, GameErrors.ErrorCount);
    }

    /// <summary>Explains an error and switches the right panel to Diagnosis — a Game Errors row was selected.</summary>
    /// <param name="error">The error to explain.</param>
    internal void RevealDiagnosis(PlayConsoleError error)
    {
        DiagnosisPane.Show(error);
        RightTabs.ActiveIndex = (int)RightTab.Diagnosis;
        _ = ShowRightTabAsync(RightTab.Diagnosis);
    }

    /// <summary>Empties Game Errors and Diagnosis and zeroes both badges — a new build supersedes them.</summary>
    internal void ClearPlayErrors()
    {
        GameErrors.Clear();
        DiagnosisPane.Clear();
        SetBadge(BottomTabs, BottomGameErrorsTab, 0);
        SetBadge(RightTabs, (int)RightTab.Diagnosis, 0);
    }

    /// <summary>
    /// The `--app-exit-state` probe for parity rows 38, 45 and 46: logs the right panel's
    /// tabs, has the real Play page throw an error a story could throw, and logs what Game
    /// Errors and Diagnosis made of the post the page's own console hook sent. Nothing is
    /// posted on the page's behalf; the error goes through the page's window error event.
    /// </summary>
    private async Task ProbePlayErrorsAsync()
    {
        _log.Line($"  right panel: {RightTabs.Tabs.Count} tab(s) — {string.Join(", ", RightTabs.Tabs)}");

        var before = GameErrors.ErrorCount;
        var hook = await EvaluateAsync(PlayWeb,
            "(function(){ setTimeout(function(){ var world = {}; world.getLastCreatedEntityId(); }, 0); return 'thrown'; })()");
        var arrived = await WaitForAsync(() => GameErrors.ErrorCount > before, TimeSpan.FromSeconds(5));
        if (!arrived)
        {
            _log.Line($"  game errors: FAILED — the Play page threw ({hook}) and no error was listed");
            return;
        }

        var error = GameErrors.Errors[^1];
        _log.Line($"  game errors: {GameErrors.ErrorCount} listed, badge {BottomTabs.Badges.GetValueOrDefault(BottomGameErrorsTab)}, "
                  + $"tab {(BottomTabs.ActiveIndex == BottomGameErrorsTab ? "Game Errors" : BottomTabs.ActiveIndex.ToString())} selected, "
                  + $"panel shown={BottomPanel.IsVisible}");
        _log.Line($"  game error: “{error.Translation.Title}” — raw “{Trim(error.Translation.Raw, 90)}”, "
                  + $"{error.Frames.Count} frame(s), {error.Frames.Count(f => f.Location is not null)} resolved");

        GameErrors.FocusError(GameErrors.ErrorCount - 1);
        await Frames();
        _log.Line($"  diagnosis: tab {(RightTabs.ActiveIndex == (int)RightTab.Diagnosis ? "Diagnosis" : RightTabs.ActiveIndex.ToString())} "
                  + $"shown={DiagnosisPane.IsVisible}, badge {RightTabs.Badges.GetValueOrDefault((int)RightTab.Diagnosis)}, "
                  + $"sections {string.Join(" / ", DiagnosisPane.Sections.Select(s => s.Header.Length == 0 ? "title" : s.Header))}");
    }

    /// <summary>Opens a symbolicated place in the editor, caret on its line and column.</summary>
    /// <param name="location">The place; its column is 0-based, the editor's 1-based.</param>
    private Task OpenSourceLocationAsync(SourceLocation location) =>
        RevealAsync(new IndexSpan(location.File, location.Line, location.Column + 1));
}
