// The Play header (parity row 48): the view, the theme catalog over the real vendored mirror,
// the Play page's injected chrome and theme backfill, and the window's Restart, theme and
// Play-after-build routes. Ported from SharpeeIDETests/PlayHeaderViewTests.swift and the
// catalog half of PlayThemeChromeTests.swift.
//
// STUB JUSTIFICATION (rule 13a): the route cases use RecordingPaneDoor, scaffolding for
// LoopbackPaneDoor and the web engine; they assert what the window navigated, evaluated and
// remembered. The page-side half — the pick winning the client's own boot, the stylesheet
// linked, the seed and the cleared storage — is the macOS head's PlayThemeChromeTests on a
// real WKWebView, and here it is the `--app-exit-state` run, which reads them back from the
// real Play page through LoopbackPaneDoor.
//
// Public interface: xunit test classes, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using Avalonia.Threading;
using PaneHost.Hosting;
using PaneHost.Shell;

namespace PaneHost.Tests;

public sealed class PlayThemeCatalogTests : IDisposable
{
    private readonly string _dir = Path.Combine(Path.GetTempPath(), "play-themes-" + Guid.NewGuid().ToString("N"));

    public void Dispose()
    {
        try { Directory.Delete(_dir, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    [Fact]
    public void the_catalog_is_classic_then_every_vendored_built_in_by_name()
    {
        var themes = PlayThemeCatalog.Themes(RepoPaths.PlayThemes);
        Assert.Equal(new[] { "classic", "modern-dark", "paper", "retro-terminal", "system-6" }, themes.Select(t => t.Id));
        Assert.Equal(new[] { "Classic", "Modern Dark", "Paper", "Retro Terminal", "System 6" }, themes.Select(t => t.Name));
    }

    [Fact]
    public void every_built_in_stylesheet_is_offered_and_exists_in_the_mirror()
    {
        var paths = PlayThemeCatalog.StylesheetPaths(RepoPaths.PlayThemes);
        Assert.Equal(new[] { "themes/modern-dark.css", "themes/paper.css", "themes/retro-terminal.css", "themes/system-6.css" }, paths);
        foreach (var path in paths)
            Assert.True(File.Exists(Path.Combine(RepoPaths.PlayThemes, path["themes/".Length..])), path);
    }

    [Fact]
    public void a_missing_or_unreadable_mirror_degrades_to_classic_alone()
    {
        Assert.Equal(new[] { PlayThemeCatalog.Classic }, PlayThemeCatalog.Themes(null));
        Assert.Equal(new[] { PlayThemeCatalog.Classic }, PlayThemeCatalog.Themes(_dir));
        Directory.CreateDirectory(_dir);
        File.WriteAllText(Path.Combine(_dir, "manifest.json"), "{ not json");
        Assert.Equal(new[] { PlayThemeCatalog.Classic }, PlayThemeCatalog.Themes(_dir));
        Assert.Empty(PlayThemeCatalog.StylesheetPaths(_dir));
    }

    [Fact]
    public void the_surface_script_pins_the_seed_clears_storage_hides_the_menu_and_carries_the_pick()
    {
        var script = PlaySurface.Script("modern-dark", new[] { "themes/paper.css" });
        Assert.Contains("window.__SHARPEE_PLAY_SEED__ = 42;", script);
        Assert.Contains("localStorage.clear(); sessionStorage.clear();", script);
        Assert.Contains("#menu-bar { display: none !important; }", script);
        Assert.Contains("choice: \"modern-dark\"", script);
        Assert.Contains("fallback: \"paper\"", script);
        Assert.Contains("[\"themes/paper.css\"]", script);
        Assert.Contains("choice: null", PlaySurface.Script(null, Array.Empty<string>()));
    }
}

[Collection(AppStateCollection.Name)]
public sealed class PlayHeaderViewTests
{
    private static readonly PlayTheme[] Catalog =
    {
        PlayThemeCatalog.Classic, new("modern-dark", "Modern Dark"), new("paper", "Paper"),
    };

    [Fact]
    public Task the_picker_lists_story_default_then_the_catalog_and_lands_on_the_remembered_theme() =>
        HeadlessShell.RunAsync(() =>
        {
            var header = new PlayHeaderView();
            header.SetThemes(Catalog, "paper");
            Assert.Equal(new[] { "Story Default", "Classic", "Modern Dark", "Paper" }, header.ThemeTitles);
            Assert.Equal("paper", header.SelectedThemeId);
            return Task.CompletedTask;
        });

    [Theory]
    [InlineData(null)]
    [InlineData("gone-from-the-catalog")]
    public Task a_null_or_unknown_id_selects_story_default(string? id) =>
        HeadlessShell.RunAsync(() =>
        {
            var header = new PlayHeaderView();
            header.SetThemes(Catalog, id);
            Assert.Null(header.SelectedThemeId);
            return Task.CompletedTask;
        });

    [Fact]
    public Task a_pick_reports_its_id_and_story_default_reports_null_but_filling_reports_nothing() =>
        HeadlessShell.RunAsync(() =>
        {
            var header = new PlayHeaderView();
            var picks = new List<string?>();
            header.ThemeSelected += picks.Add;
            header.SetThemes(Catalog, "paper");
            Assert.Empty(picks);

            header.SelectTheme("modern-dark");
            header.SelectTheme(null);
            Assert.Equal(new string?[] { "modern-dark", null }, picks);
            return Task.CompletedTask;
        });

    [Fact]
    public Task restart_is_offered_only_while_a_story_is_loaded() =>
        HeadlessShell.RunAsync(() =>
        {
            var header = new PlayHeaderView();
            var asked = 0;
            header.RestartRequested += () => asked++;
            Assert.False(header.CanRestart);
            header.RequestRestart();
            Assert.Equal(0, asked);

            header.SetLoaded(true);
            Assert.True(header.CanRestart);
            header.RequestRestart();
            Assert.Equal(1, asked);
            return Task.CompletedTask;
        });

    [Fact]
    public Task a_remembered_toggle_shows_without_being_reported_as_a_toggle() =>
        HeadlessShell.RunAsync(() =>
        {
            var header = new PlayHeaderView();
            var toggles = new List<bool>();
            header.PlayAfterBuildToggled += toggles.Add;
            Assert.True(header.PlayAfterBuild);
            header.SetPlayAfterBuild(false);
            Assert.False(header.PlayAfterBuild);
            Assert.Empty(toggles);
            return Task.CompletedTask;
        });
}

[Collection(AppStateCollection.Name)]
public sealed class PlayHeaderRouteTests : IDisposable
{
    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "play-header-" + Guid.NewGuid().ToString("N"));

    public PlayHeaderRouteTests()
    {
        Directory.CreateDirectory(_scratch);
        ShellState.DirectoryOverride = Path.Combine(_scratch, "state");
    }

    public void Dispose()
    {
        ShellState.DirectoryOverride = null;
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    private StoryProject BuiltStory(string id)
    {
        var bundle = Path.Combine(_scratch, id, "dist", "web", id);
        Directory.CreateDirectory(bundle);
        File.WriteAllText(Path.Combine(_scratch, id, id + ".story"), "story: " + id + "\n");
        File.WriteAllText(Path.Combine(bundle, "index.html"), "<!doctype html><html><head></head><body></body></html>");
        return StoryProject.Resolve(Path.Combine(_scratch, id, id + ".story"))!;
    }

    private (ShellWindow Window, RecordingPaneDoor Door) Window()
    {
        var door = new RecordingPaneDoor();
        var window = new ShellWindow(door, Path.Combine(_scratch, "app-data"), runStartup: false);
        window.Show();
        return (window, door);
    }

    private static int PlayNavigations(RecordingPaneDoor door, ShellWindow window) =>
        door.Navigations.Count(n => ReferenceEquals(n.View, window.PlayWeb));

    [Fact]
    public Task opening_a_built_story_loads_play_and_lights_the_header() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            Assert.False(window.PlayHeader.IsStoryLoaded);
            await window.OpenProjectAsync(BuiltStory("larder"));

            Assert.True(window.PlayHeader.IsStoryLoaded);
            Assert.True(window.PlayHeader.IsVisible);
            await window.ShowRightTabAsync(ShellWindow.RightTab.Testing);
            Assert.False(window.PlayHeader.IsVisible);
            window.Close();
        });

    [Fact]
    public Task restart_navigates_play_again_and_does_nothing_with_no_story_loaded() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            Assert.False(await window.RestartPlayAsync());

            await window.OpenProjectAsync(BuiltStory("larder"));
            var before = PlayNavigations(door, window);
            Assert.True(await window.RestartPlayAsync());
            Assert.Equal(before + 1, PlayNavigations(door, window));
            window.Close();
        });

    [Fact]
    public Task a_pick_is_remembered_applied_live_and_baked_into_the_next_boot() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            await window.OpenProjectAsync(BuiltStory("larder"));

            window.PlayHeader.SelectTheme("modern-dark");
            await Dispatcher.UIThread.InvokeAsync(() => { }, DispatcherPriority.Background);

            Assert.Equal("modern-dark", ShellState.PlayThemeChoice);
            Assert.Contains(door.Scripts, s => ReferenceEquals(s.View, window.PlayWeb)
                                              && s.Script.Contains("chrome.choice = \"modern-dark\"", StringComparison.Ordinal));
            var page = System.Text.Encoding.UTF8.GetString(
                door.Opened[^1].Resolve(PaneServer.PlayScheme, "sharpee-play://app/index.html").Body);
            Assert.Contains("choice: \"modern-dark\"", page);

            window.PlayHeader.SelectTheme(null);
            await Dispatcher.UIThread.InvokeAsync(() => { }, DispatcherPriority.Background);
            Assert.Null(ShellState.PlayThemeChoice);
            window.Close();
        });

    [Fact]
    public Task a_pick_made_with_nothing_loaded_is_remembered_and_dresses_the_next_window() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (first, _) = Window();
            Assert.Null(await first.ApplyThemeChoiceAsync("paper"));
            Assert.Equal("paper", ShellState.PlayThemeChoice);
            first.Close();

            var (second, _) = Window();
            Assert.Equal("paper", second.PlayHeader.SelectedThemeId);
            second.Close();
        });

    [Fact]
    public Task the_play_page_backfills_a_built_in_theme_the_story_did_not_ship() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            var larder = BuiltStory("larder");
            await window.OpenProjectAsync(larder);
            var server = door.Opened[^1];

            var paper = server.Resolve(PaneServer.PlayScheme, "sharpee-play://app/themes/paper.css");
            Assert.Equal(200, paper.Status);
            Assert.Equal(File.ReadAllBytes(Path.Combine(RepoPaths.PlayThemes, "paper.css")), paper.Body);

            // The story's own copy wins when it ships one.
            Directory.CreateDirectory(Path.Combine(larder.WebBundle!, "themes"));
            File.WriteAllText(Path.Combine(larder.WebBundle!, "themes", "paper.css"), "/* the story's own */");
            Assert.Equal("/* the story's own */",
                System.Text.Encoding.UTF8.GetString(server.Resolve(PaneServer.PlayScheme, "sharpee-play://app/themes/paper.css").Body));
            Assert.Equal(404, server.Resolve(PaneServer.PlayScheme, "sharpee-play://app/themes/not-a-theme.css").Status);
            window.Close();
        });

    [Fact]
    public Task with_play_after_build_off_a_real_build_leaves_play_alone_and_shows_build() =>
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
                window.SetPlayAfterBuild(false);
                Assert.False(ShellState.PlayAfterBuild);
                var before = PlayNavigations(door, window);

                await window.BuildAsync();

                Assert.Equal(before, PlayNavigations(door, window));
                Assert.False(window.PlayHeader.IsStoryLoaded);
                Assert.Equal((int)ShellWindow.RightTab.Build, window.RightTabs.ActiveIndex);

                window.SetPlayAfterBuild(true);
                await window.BuildAsync();
                Assert.Equal(before + 1, PlayNavigations(door, window));
                Assert.True(window.PlayHeader.IsStoryLoaded);
                Assert.Equal((int)ShellWindow.RightTab.Play, window.RightTabs.ActiveIndex);
                window.Close();
            }
            finally
            {
                HostServices.Current = previous;
            }
        });
}
