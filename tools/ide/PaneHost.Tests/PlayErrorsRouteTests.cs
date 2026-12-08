// The Game errors tab on the real window under headless Avalonia (ADR-411 D6, D12; AC-6): a
// Play console post from the current page adds the tab to the report group with the error
// listed and explained, opens the group on it, and its place opens in the editor; a post
// from a stale load or another view is refused; a new build's clear takes the tab away.
//
// STUB JUSTIFICATION (rule 13a): the pane door is RecordingPaneDoor, scaffolding for
// LoopbackPaneDoor and the web engine. Past the door everything is real: ShellWindow's
// routing, the symbolicator reading a real map file, the two views, the report group, and
// the AvaloniaEdit editor the place opens in. The door's real path is the `--app-exit-state`
// run, where the Play page's own console hook posts a thrown error through LoopbackPaneDoor;
// tools/ide/check-real-pages.sh judges that run's log.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using Avalonia.Threading;
using PaneHost.Hosting;
using PaneHost.Shell;

namespace PaneHost.Tests;

[Collection(AppStateCollection.Name)]
public sealed class PlayErrorsRouteTests : IDisposable
{
    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "play-errors-" + Guid.NewGuid().ToString("N"));

    public PlayErrorsRouteTests()
    {
        Directory.CreateDirectory(_scratch);
        ShellState.DirectoryOverride = Path.Combine(_scratch, "state");
        PlayErrorSymbolicator.ClearCache();
    }

    public void Dispose()
    {
        ShellState.DirectoryOverride = null;
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    /// <summary>Line 2 of the story, "  The whetstone rests here.", is what the map points at.</summary>
    private const string StoryText = "story: Larder\n  The whetstone rests here.\n";

    /// <summary>
    /// A built story in scratch whose bundle carries a game.js.map. "AACA" maps generated
    /// (1, 0) to source 0, line 1 (0-based), column 0 — the story file's second line.
    /// </summary>
    private StoryProject BuiltStory(string id)
    {
        var folder = Path.Combine(_scratch, id);
        var bundle = Path.Combine(folder, "dist", "web", id);
        Directory.CreateDirectory(bundle);
        File.WriteAllText(Path.Combine(folder, id + ".story"), StoryText);
        File.WriteAllText(Path.Combine(bundle, "index.html"), "<!doctype html><html><head></head><body></body></html>");
        File.WriteAllText(Path.Combine(bundle, "index-testing.html"), "<!doctype html><html><head></head><body></body></html>");
        File.WriteAllText(Path.Combine(bundle, "game.js.map"),
            "{\"version\":3,\"sources\":[\"../../../" + id + ".story\"],\"names\":[],\"mappings\":\"AACA\"}");
        return StoryProject.Resolve(Path.Combine(folder, id + ".story"))!;
    }

    private (ShellWindow Window, RecordingPaneDoor Door) Window()
    {
        var door = new RecordingPaneDoor();
        var window = new ShellWindow(door, Path.Combine(_scratch, "app-data"), runStartup: false);
        window.Show();
        return (window, door);
    }

    private static async Task Settle()
    {
        for (var i = 0; i < 3; i++)
            await Dispatcher.UIThread.InvokeAsync(() => { }, DispatcherPriority.Background);
    }

    private const string ThrownInBuild =
        "TypeError: world.getLastCreatedEntityId is not a function\n"
        + "buildWorld@sharpee-play://app/game.js:1:0\n"
        + "boot@sharpee-play://app/vendor.js:9:3";

    /// <summary>The strip with no game error: the two tabs that are always there (ADR-411 AC-6).</summary>
    private static readonly ShellWindow.ReportTab[] ProblemsOnly = { ShellWindow.ReportTab.Problems, ShellWindow.ReportTab.TestRun };

    private static readonly ShellWindow.ReportTab[] ProblemsAndGameErrors =
        { ShellWindow.ReportTab.Problems, ShellWindow.ReportTab.TestRun, ShellWindow.ReportTab.GameErrors };

    [Fact]
    public Task a_current_pages_error_adds_the_game_errors_tab_listed_explained_and_opened() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            var larder = BuiltStory("larder");
            await window.OpenProjectAsync(larder);
            // With no game error the strip has no Game errors tab, and the group is folded.
            Assert.Equal(ProblemsOnly, window.ReportTabsShown);
            Assert.Equal(new[] { "Problems", "Test run" }, window.ReportTabs.Tabs);
            Assert.False(window.ReportGroupOpen);

            door.Post(window.PlayWeb, PaneServer.PlayConsoleHandler, ThrownInBuild, door.Opened[^1].LoadId);
            await Settle();

            var error = Assert.Single(window.GameErrors.Errors);
            Assert.Equal("The world has no getLastCreatedEntityId method", error.Translation.Title);
            Assert.Equal(2, error.Frames.Count);
            Assert.Equal(new SourceLocation(larder.StoryFile, 2, 0), error.Frames[0].Location);
            Assert.Null(error.Frames[1].Location);

            // The tab joins the strip with its count, and the group opens on it (D6, D10).
            Assert.Equal(ProblemsAndGameErrors, window.ReportTabsShown);
            Assert.Equal(new[] { "Problems", "Test run", "Game errors" }, window.ReportTabs.Tabs);
            Assert.Equal(1, window.ReportBadge(ShellWindow.ReportTab.GameErrors));
            Assert.Equal(ShellWindow.ReportTab.GameErrors, window.SelectedReportTab);
            // Problems, Test run, Game errors: the third tab.
            Assert.Equal(2, window.ReportTabs.ActiveIndex);
            Assert.True(window.ReportGroupOpen);
            Assert.True(window.GameErrorsPane.IsVisible);
            Assert.False(window.ProblemsScroll.IsVisible);

            // One tab holds the error and its explanation: the three headings and the link.
            Assert.Same(error, window.GameErrorExplanation.Shown);
            var sections = window.GameErrorExplanation.Sections;
            Assert.Contains((string.Empty, error.Translation.Title), sections);
            Assert.Contains(("Location", "larder.story:2  ↗"), sections);
            Assert.Contains((ErrorDiagnosisView.WhatHappenedHeader, error.Translation.Explanation!), sections);
            Assert.Contains((ErrorDiagnosisView.HowToFixHeader, error.Translation.Fix!), sections);
            Assert.Contains((ErrorDiagnosisView.OriginalErrorHeader, error.Translation.Raw), sections);

            // An arriving error does not take the work tabs off Play, and there is no Diagnosis tab.
            Assert.Equal((int)ShellWindow.RightTab.Play, window.RightTabs.ActiveIndex);
            Assert.True(window.PlayWeb.IsVisible);
            Assert.DoesNotContain("Diagnosis", window.RightTabs.Tabs);
            window.Close();
        });

    [Fact]
    public Task selecting_an_error_explains_it_in_the_same_tab_and_a_frame_opens_its_line() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            var larder = BuiltStory("larder");
            await window.OpenProjectAsync(larder);
            door.Post(window.PlayWeb, PaneServer.PlayConsoleHandler, ThrownInBuild, door.Opened[^1].LoadId);
            door.Post(window.PlayWeb, PaneServer.PlayConsoleHandler, "RoomIds is not defined", door.Opened[^1].LoadId);
            await Settle();
            // The explanation follows the newest arrival until the author picks a row.
            Assert.Same(window.GameErrors.Errors[1], window.GameErrorExplanation.Shown);

            window.GameErrors.FocusError(0);

            Assert.Same(window.GameErrors.Errors[0], window.GameErrorExplanation.Shown);
            Assert.True(window.GameErrorsPane.IsVisible);
            Assert.Equal(ShellWindow.ReportTab.GameErrors, window.SelectedReportTab);
            // Selecting a row moves no tab: Play is still the work tab in view.
            Assert.Equal((int)ShellWindow.RightTab.Play, window.RightTabs.ActiveIndex);
            Assert.True(window.PlayWeb.IsVisible);

            // The caret starts on line 1; the frame's place is line 2.
            Assert.Equal(1, window.Editor.TextArea.Caret.Line);
            var opened = window.GameErrors.Activate(0, frame: 0);
            await Settle();
            Assert.Equal(new SourceLocation(larder.StoryFile, 2, 0), opened);
            Assert.Equal(2, window.Editor.TextArea.Caret.Line);
            Assert.Equal(2, window.Revealed.Line);

            // An unresolved frame opens nothing.
            Assert.Null(window.GameErrors.Activate(0, frame: 1));
            window.Close();
        });

    [Fact]
    public Task the_explanations_link_opens_the_errors_place() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            var larder = BuiltStory("larder");
            await window.OpenProjectAsync(larder);
            door.Post(window.PlayWeb, PaneServer.PlayConsoleHandler, ThrownInBuild, door.Opened[^1].LoadId);
            await Settle();

            Assert.Contains(("Location", "larder.story:2  ↗"), window.GameErrorExplanation.Sections);
            Assert.Equal(1, window.Editor.TextArea.Caret.Line);
            window.GameErrorExplanation.OpenPrimaryLocation();
            await Settle();
            Assert.Equal(2, window.Editor.TextArea.Caret.Line);
            window.Close();
        });

    [Fact]
    public Task a_post_from_the_previous_storys_page_is_refused() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            await window.OpenProjectAsync(BuiltStory("larder"));
            var larderLoad = door.Opened[^1].LoadId;
            await window.OpenProjectAsync(BuiltStory("pantry"));

            door.Post(window.PlayWeb, PaneServer.PlayConsoleHandler, ThrownInBuild, larderLoad);
            await Settle();

            Assert.Equal(0, window.PlayErrorCount);
            Assert.Null(window.GameErrorExplanation.Shown);
            // A refused post reports nothing: no tab, and the group stays folded.
            Assert.Equal(ProblemsOnly, window.ReportTabsShown);
            Assert.False(window.ReportGroupOpen);
            Assert.Equal(new string?[] { larderLoad }, window.RefusedPlayConsoleLoads);
            window.Close();
        });

    [Fact]
    public Task a_console_post_from_a_view_that_is_not_play_lists_nothing() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            await window.OpenProjectAsync(BuiltStory("larder"));

            door.Post(window.TestingWeb, PaneServer.PlayConsoleHandler, ThrownInBuild, door.Opened[^1].LoadId);
            await Settle();

            Assert.Equal(0, window.PlayErrorCount);
            Assert.Empty(window.RefusedPlayConsoleLoads);
            window.Close();
        });

    [Fact]
    public Task an_unbuilt_story_has_no_play_load_so_its_posts_are_refused() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            var folder = Path.Combine(_scratch, "bare");
            Directory.CreateDirectory(folder);
            File.WriteAllText(Path.Combine(folder, "bare.story"), StoryText);
            await window.OpenProjectAsync(StoryProject.Resolve(Path.Combine(folder, "bare.story"))!);

            door.Post(window.PlayWeb, PaneServer.PlayConsoleHandler, ThrownInBuild, door.Opened[^1].LoadId);
            await Settle();

            Assert.Equal(0, window.PlayErrorCount);
            Assert.Single(window.RefusedPlayConsoleLoads);
            window.Close();
        });

    [Fact]
    public Task clearing_empties_both_views_and_takes_the_tab_out_of_the_strip() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            await window.OpenProjectAsync(BuiltStory("larder"));
            door.Post(window.PlayWeb, PaneServer.PlayConsoleHandler, ThrownInBuild, door.Opened[^1].LoadId);
            door.Post(window.PlayWeb, PaneServer.PlayConsoleHandler, "RoomIds is not defined", door.Opened[^1].LoadId);
            await Settle();
            Assert.Equal(2, window.PlayErrorCount);
            Assert.Equal(2, window.ReportBadge(ShellWindow.ReportTab.GameErrors));
            Assert.Equal(ShellWindow.ReportTab.GameErrors, window.SelectedReportTab);
            Assert.True(window.ReportGroupOpen);

            window.ClearPlayErrors();

            Assert.Equal(0, window.PlayErrorCount);
            Assert.Null(window.GameErrorExplanation.Shown);
            Assert.Equal(ProblemsOnly, window.ReportTabsShown);
            Assert.Equal(new[] { "Problems", "Test run" }, window.ReportTabs.Tabs);
            Assert.Equal(0, window.ReportBadge(ShellWindow.ReportTab.GameErrors));
            // The group was open on the tab that went: it shows Problems, and is not folded
            // for the author (between builds only they fold it).
            Assert.Equal(ShellWindow.ReportTab.Problems, window.SelectedReportTab);
            Assert.Equal(0, window.ReportTabs.ActiveIndex);
            Assert.True(window.ProblemsScroll.IsVisible);
            Assert.False(window.GameErrorsPane.IsVisible);
            Assert.True(window.ReportGroupOpen);
            window.Close();
        });

    [Fact]
    public Task a_reopened_bundle_is_symbolicated_against_its_new_map_not_a_cached_one() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            var larder = BuiltStory("larder");
            await window.OpenProjectAsync(larder);
            door.Post(window.PlayWeb, PaneServer.PlayConsoleHandler, ThrownInBuild, door.Opened[^1].LoadId);
            await Settle();
            Assert.Equal(2, window.GameErrors.Errors[^1].PrimaryLocation?.Line);

            // A rebuild rewrites the map: generated (1, 0) now maps to the story's line 1.
            File.WriteAllText(Path.Combine(larder.WebBundle!, "game.js.map"),
                "{\"version\":3,\"sources\":[\"../../../larder.story\"],\"names\":[],\"mappings\":\"AAAA\"}");
            await window.OpenProjectAsync(larder);
            door.Post(window.PlayWeb, PaneServer.PlayConsoleHandler, ThrownInBuild, door.Opened[^1].LoadId);
            await Settle();

            Assert.Equal(1, window.GameErrors.Errors[^1].PrimaryLocation?.Line);
            window.Close();
        });

    [Fact]
    public Task a_real_build_clears_the_last_builds_errors() =>
        HeadlessShell.RunAsync(async () =>
        {
            var folder = Path.Combine(_scratch, "lodge");
            Directory.CreateDirectory(folder);
            var story = Path.Combine(folder, "lodge.story");
            File.Copy(Path.Combine(RepoPaths.RepoRoot, "test-stories", "lodge", "lodge.story"), story);
            var previous = HostServices.Current;
            HostServices.Current = new NativeHostServices(CapabilityPaths.ToolchainRoot);
            try
            {
                var (window, door) = Window();
                await window.OpenProjectAsync(StoryProject.Resolve(story)!);
                await window.BuildAsync();
                door.Post(window.PlayWeb, PaneServer.PlayConsoleHandler, "RoomIds is not defined", door.Opened[^1].LoadId);
                await Settle();
                Assert.Equal(1, window.PlayErrorCount);
                Assert.Equal(ProblemsAndGameErrors, window.ReportTabsShown);

                await window.BuildAsync();

                // The new build's clear removes the tab (AC-6).
                Assert.Equal(0, window.PlayErrorCount);
                Assert.Null(window.GameErrorExplanation.Shown);
                Assert.Equal(ProblemsOnly, window.ReportTabsShown);
                Assert.Equal(new[] { "Problems", "Test run" }, window.ReportTabs.Tabs);
                window.Close();
            }
            finally
            {
                HostServices.Current = previous;
            }
        });

    [Fact]
    public Task a_game_errors_tab_and_badge_survive_a_check_that_redraws_problems() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            await window.OpenProjectAsync(BuiltStory("larder"));
            door.Post(window.PlayWeb, PaneServer.PlayConsoleHandler, ThrownInBuild, door.Opened[^1].LoadId);
            await Settle();

            // The Problems badge once replaced the whole badge map; the strip is now worked
            // out whole from both lists each time either is redrawn.
            window.RenderProblems();
            Assert.Equal(ProblemsAndGameErrors, window.ReportTabsShown);
            Assert.Equal(1, window.ReportBadge(ShellWindow.ReportTab.GameErrors));
            Assert.Equal(ShellWindow.ReportTab.GameErrors, window.SelectedReportTab);
            window.Close();
        });

    [Fact]
    public Task the_play_page_is_served_with_the_console_hook_after_the_shim() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            await window.OpenProjectAsync(BuiltStory("larder"));

            var page = System.Text.Encoding.UTF8.GetString(
                door.Opened[^1].Resolve(PaneServer.PlayScheme, "sharpee-play://app/index.html").Body);
            var shim = page.IndexOf("window.__sharpeeShim", StringComparison.Ordinal);
            var hook = page.IndexOf("postMessage('playConsole'", StringComparison.Ordinal);
            Assert.True(shim >= 0 && hook > shim, "the Play page must define the door before the hook posts through it");

            // The testing page runs the same client but is not the Play pane; it has no hook.
            var testing = System.Text.Encoding.UTF8.GetString(
                door.Opened[^1].Resolve(PaneServer.PlayScheme, "sharpee-play://app/index-testing.html").Body);
            Assert.DoesNotContain("'playConsole'", testing);
            window.Close();
        });
}
