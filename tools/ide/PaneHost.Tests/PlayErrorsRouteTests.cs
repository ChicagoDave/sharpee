// Game Errors and Diagnosis on the real window under headless Avalonia: a Play console post
// from the current page becomes a listed, badged, explained error whose place opens in the
// editor; a post from a stale load or another view is refused; a new build's clear empties
// both views.
//
// STUB JUSTIFICATION (rule 13a): the pane door is RecordingPaneDoor, scaffolding for
// LoopbackPaneDoor and the web engine. Past the door everything is real: ShellWindow's
// routing, the symbolicator reading a real map file, the two views, and the AvaloniaEdit
// editor the place opens in. The door's real path is the `--app-exit-state` run, where the
// Play page's own console hook posts a thrown error through LoopbackPaneDoor.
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

    [Fact]
    public Task a_current_pages_error_is_listed_badged_selected_and_explained() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            var larder = BuiltStory("larder");
            await window.OpenProjectAsync(larder);

            door.Post(window.PlayWeb, PaneServer.PlayConsoleHandler, ThrownInBuild, door.Opened[^1].LoadId);
            await Settle();

            var error = Assert.Single(window.GameErrors.Errors);
            Assert.Equal("The world has no getLastCreatedEntityId method", error.Translation.Title);
            Assert.Equal(2, error.Frames.Count);
            Assert.Equal(new SourceLocation(larder.StoryFile, 2, 0), error.Frames[0].Location);
            Assert.Null(error.Frames[1].Location);

            Assert.Equal(1, window.BottomTabs.Badges[ShellWindow.BottomGameErrorsTab]);
            Assert.Equal(ShellWindow.BottomGameErrorsTab, window.BottomTabs.ActiveIndex);
            Assert.True(window.GameErrors.IsVisible);
            Assert.True(window.BottomPanel.IsVisible);

            Assert.Same(error, window.DiagnosisPane.Shown);
            Assert.Equal(1, window.RightTabs.Badges[(int)ShellWindow.RightTab.Diagnosis]);
            Assert.Contains((ErrorDiagnosisView.HowToFixHeader, error.Translation.Fix!), window.DiagnosisPane.Sections);
            Assert.Contains((ErrorDiagnosisView.OriginalErrorHeader, error.Translation.Raw), window.DiagnosisPane.Sections);
            // An arriving error badges Diagnosis without taking the panel off Play.
            Assert.Equal((int)ShellWindow.RightTab.Play, window.RightTabs.ActiveIndex);
            window.Close();
        });

    [Fact]
    public Task selecting_an_error_switches_to_diagnosis_and_a_frame_opens_its_line() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            var larder = BuiltStory("larder");
            await window.OpenProjectAsync(larder);
            door.Post(window.PlayWeb, PaneServer.PlayConsoleHandler, ThrownInBuild, door.Opened[^1].LoadId);
            await Settle();

            window.GameErrors.FocusError(0);
            Assert.Equal((int)ShellWindow.RightTab.Diagnosis, window.RightTabs.ActiveIndex);
            Assert.True(window.DiagnosisPane.IsVisible);
            Assert.False(window.PlayWeb.IsVisible);

            // The caret starts on line 1; the frame's place is line 2.
            Assert.Equal(1, window.Editor.TextArea.Caret.Line);
            var opened = window.GameErrors.Activate(0, frame: 0);
            await Settle();
            Assert.Equal(new SourceLocation(larder.StoryFile, 2, 0), opened);
            Assert.Equal(2, window.Editor.TextArea.Caret.Line);

            // An unresolved frame opens nothing.
            Assert.Null(window.GameErrors.Activate(0, frame: 1));
            window.Close();
        });

    [Fact]
    public Task the_diagnosis_link_opens_the_errors_place() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            var larder = BuiltStory("larder");
            await window.OpenProjectAsync(larder);
            door.Post(window.PlayWeb, PaneServer.PlayConsoleHandler, ThrownInBuild, door.Opened[^1].LoadId);
            await Settle();

            Assert.Contains(("Location", "larder.story:2  ↗"), window.DiagnosisPane.Sections);
            Assert.Equal(1, window.Editor.TextArea.Caret.Line);
            window.DiagnosisPane.OpenPrimaryLocation();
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
            Assert.Null(window.DiagnosisPane.Shown);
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
    public Task clearing_empties_both_views_and_zeroes_both_badges() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            await window.OpenProjectAsync(BuiltStory("larder"));
            door.Post(window.PlayWeb, PaneServer.PlayConsoleHandler, ThrownInBuild, door.Opened[^1].LoadId);
            door.Post(window.PlayWeb, PaneServer.PlayConsoleHandler, "RoomIds is not defined", door.Opened[^1].LoadId);
            await Settle();
            Assert.Equal(2, window.PlayErrorCount);
            Assert.Equal(2, window.BottomTabs.Badges[ShellWindow.BottomGameErrorsTab]);

            window.ClearPlayErrors();

            Assert.Equal(0, window.PlayErrorCount);
            Assert.Null(window.DiagnosisPane.Shown);
            Assert.Equal(0, window.BottomTabs.Badges[ShellWindow.BottomGameErrorsTab]);
            Assert.Equal(0, window.RightTabs.Badges[(int)ShellWindow.RightTab.Diagnosis]);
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

                await window.BuildAsync();

                Assert.Equal(0, window.PlayErrorCount);
                Assert.Null(window.DiagnosisPane.Shown);
                Assert.Equal(0, window.BottomTabs.Badges[ShellWindow.BottomGameErrorsTab]);
                Assert.Equal(0, window.RightTabs.Badges[(int)ShellWindow.RightTab.Diagnosis]);
                window.Close();
            }
            finally
            {
                HostServices.Current = previous;
            }
        });

    [Theory]
    [InlineData(ShellWindow.BottomProblemsTab)]
    [InlineData(ShellWindow.BottomGameErrorsTab)]
    [InlineData(ShellWindow.BottomLogTab)]
    public Task each_bottom_tab_shows_its_own_surface_and_hides_the_others(int tab) =>
        HeadlessShell.RunAsync(() =>
        {
            var (window, _) = Window();
            window.ShowBottomTab(tab);
            Assert.Equal(tab == ShellWindow.BottomProblemsTab, window.ProblemsScroll.IsVisible);
            Assert.Equal(tab == ShellWindow.BottomGameErrorsTab, window.GameErrors.IsVisible);
            Assert.Equal(tab == ShellWindow.BottomLogTab, window.BottomText.IsVisible);
            window.Close();
            return Task.CompletedTask;
        });

    [Fact]
    public Task a_game_errors_badge_survives_a_check_that_redraws_problems() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            await window.OpenProjectAsync(BuiltStory("larder"));
            door.Post(window.PlayWeb, PaneServer.PlayConsoleHandler, ThrownInBuild, door.Opened[^1].LoadId);
            await Settle();

            // The Problems badge used to replace the whole badge map; it now sets its own tab only.
            window.RenderProblems();
            Assert.Equal(1, window.BottomTabs.Badges[ShellWindow.BottomGameErrorsTab]);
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
