// The routes the first Phase 4 cases left unasserted (rule 15's mutation check, 2026-11-30):
// opening a story loads Play whatever "Play after build" says; the header's toggle reaches
// ShellState and dresses the next window; Restart's header state and its refusal after a
// build that skipped Play; Story Default's live and baked script; a header edit with the
// story's tab closed; the menus' check and availability state; and the import commands'
// refusals and their fragment landing as the active document.
//
// STUB JUSTIFICATION (rule 13a): RecordingPaneDoor stands in for LoopbackPaneDoor, as in
// ShellWindowRouteTests; the one build here runs the real vendored toolchain.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using Avalonia.Threading;
using PaneHost.Hosting;
using PaneHost.Shell;

namespace PaneHost.Tests;

[Collection(AppStateCollection.Name)]
public sealed class ShellMenuAndReloadRouteTests : IDisposable
{
    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "menu-reload-" + Guid.NewGuid().ToString("N"));

    public ShellMenuAndReloadRouteTests()
    {
        Directory.CreateDirectory(_scratch);
        ShellState.DirectoryOverride = Path.Combine(_scratch, "state");
    }

    public void Dispose()
    {
        ShellState.DirectoryOverride = null;
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    private const string Harbor =
        "story\n  title: Harbor\n  id: harbor\n\ncreate the Quay\n  a room\n\n  Salt air.\n\ncreate the Pier\n  a room\n\n  Planks.\n";

    private StoryProject Story(string id, string text, bool built)
    {
        var folder = Path.Combine(_scratch, id);
        Directory.CreateDirectory(folder);
        File.WriteAllText(Path.Combine(folder, id + ".story"), text);
        if (built)
        {
            var bundle = Path.Combine(folder, "dist", "web", id);
            Directory.CreateDirectory(bundle);
            File.WriteAllText(Path.Combine(bundle, "index.html"), "<!doctype html><html><head></head><body></body></html>");
        }
        return StoryProject.Resolve(Path.Combine(folder, id + ".story"))!;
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

    private static Task Settle() => Dispatcher.UIThread.InvokeAsync(() => { }, DispatcherPriority.Background).GetTask();

    // ── the Play header ────────────────────────────────────────────────────

    [Fact]
    public Task opening_a_story_loads_play_even_with_play_after_build_off() =>
        HeadlessShell.RunAsync(async () =>
        {
            ShellState.PlayAfterBuild = false;
            var (window, door) = Window();
            Assert.False(window.PlayHeader.PlayAfterBuild);

            await window.OpenProjectAsync(Story("larder", Harbor, built: true));

            Assert.Equal(1, PlayNavigations(door, window));
            Assert.True(window.PlayHeader.IsStoryLoaded);
            Assert.Equal((int)ShellWindow.RightTab.Play, window.RightTabs.ActiveIndex);
            window.Close();
        });

    [Fact]
    public Task the_headers_toggle_reaches_shell_state_and_dresses_the_next_window() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (first, _) = Window();
            Assert.True(first.PlayHeader.PlayAfterBuild);
            var toggle = first.PlayHeader.Children.OfType<Avalonia.Controls.CheckBox>().Single();
            toggle.IsChecked = false;
            await Settle();
            Assert.False(ShellState.PlayAfterBuild);
            first.Close();

            var (second, _) = Window();
            Assert.False(second.PlayHeader.PlayAfterBuild);
            second.Close();
        });

    [Fact]
    public Task restart_keeps_the_header_lit_and_is_refused_after_a_build_that_skipped_play() =>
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
                Assert.True(await window.RestartPlayAsync());
                Assert.True(window.PlayHeader.IsStoryLoaded);

                window.SetPlayAfterBuild(false);
                await window.BuildAsync();
                var before = PlayNavigations(door, window);
                Assert.False(await window.RestartPlayAsync());
                Assert.Equal(before, PlayNavigations(door, window));
                Assert.False(window.PlayHeader.IsStoryLoaded);
                window.Close();
            }
            finally
            {
                HostServices.Current = previous;
            }
        });

    [Fact]
    public Task story_default_is_applied_live_and_baked_into_the_next_boot() =>
        HeadlessShell.RunAsync(async () =>
        {
            ShellState.PlayThemeChoice = "modern-dark";
            var (window, door) = Window();
            await window.OpenProjectAsync(Story("larder", Harbor, built: true));

            await window.ApplyThemeChoiceAsync(null);

            Assert.Null(ShellState.PlayThemeChoice);
            Assert.Contains(door.Scripts, s => ReferenceEquals(s.View, window.PlayWeb)
                                              && s.Script.Contains("chrome.choice = null", StringComparison.Ordinal));
            var page = System.Text.Encoding.UTF8.GetString(
                door.Opened[^1].Resolve(PaneServer.PlayScheme, "sharpee-play://app/index.html").Body);
            Assert.Contains("choice: null", page);
            window.Close();
        });

    // ── header edits and their menus ───────────────────────────────────────

    [Fact]
    public Task a_header_edit_with_the_storys_tab_closed_reopens_it_dirty_and_leaves_the_disk() =>
        HeadlessShell.RunAsync(async () =>
        {
            var project = Story("harbor", Harbor, built: false);
            var (window, _) = Window();
            await window.OpenProjectAsync(project);
            await window.CloseDocumentAsync(0);

            Assert.True(await window.SelectAutoAssertionAsync(AutoAssertionPolicy.AllEmittedText));

            Assert.Contains("  auto-assertion: all-emitted-text\n", window.Editor.Document.Text);
            Assert.True(window.IsDirty(project.StoryFile));
            Assert.Equal(Harbor, File.ReadAllText(project.StoryFile));
            window.Close();
        });

    [Fact]
    public Task the_header_menus_check_what_the_buffer_declares_and_grey_out_without_a_story() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, _) = Window();
            window.RefreshShippedThemesMenu();
            window.RefreshAutoAssertionMenu();
            Assert.All(window.ShippedThemeItems, i => Assert.False(i.Item.IsEnabled));
            Assert.All(window.AutoAssertionItems, i => Assert.False(i.Item.IsEnabled));

            await window.OpenProjectAsync(Story("harbor", Harbor, built: false));
            await window.ToggleShippedThemeAsync("paper");
            await window.SelectAutoAssertionAsync(AutoAssertionPolicy.RoomDescription);
            window.RefreshShippedThemesMenu();
            window.RefreshAutoAssertionMenu();

            Assert.All(window.ShippedThemeItems, i => Assert.True(i.Item.IsEnabled));
            Assert.Equal(new[] { "paper" }, window.ShippedThemeItems.Where(i => i.Item.IsChecked).Select(i => i.Id));
            Assert.Equal(new AutoAssertionPolicy?[] { AutoAssertionPolicy.RoomDescription },
                window.AutoAssertionItems.Where(i => i.Item.IsChecked).Select(i => i.Policy));

            // The default item is never checked, even when the header declares nothing.
            await window.SelectAutoAssertionAsync(null);
            window.RefreshAutoAssertionMenu();
            Assert.DoesNotContain(window.AutoAssertionItems, i => i.Item.IsChecked);
            window.Close();
        });

    // ── imports ────────────────────────────────────────────────────────────

    [Fact]
    public Task the_import_items_are_available_only_on_a_chord_file_of_the_open_story() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, _) = Window();
            window.RefreshImportItems();
            Assert.False(window.NewImportItem!.IsEnabled);
            Assert.False(window.ExtractImportItem!.IsEnabled);

            var project = Story("harbor", Harbor, built: false);
            await window.OpenProjectAsync(project);
            window.RefreshImportItems();
            Assert.True(window.NewImportItem.IsEnabled);
            Assert.True(window.ExtractImportItem.IsEnabled);

            // A .chord file outside the story's folder is not one of its sources.
            var outside = Path.Combine(_scratch, "elsewhere.chord");
            File.WriteAllText(outside, "create the Buoy\n  a thing\n");
            await window.OpenAsync(outside);
            Assert.False(window.ImportCommandsApply);
            window.RefreshImportItems();
            Assert.False(window.NewImportItem.IsEnabled);
            Assert.Null(await window.NewImportNamedAsync("x"));
            Assert.False(File.Exists(Path.Combine(project.Folder, "x.chord")));
            window.Close();
        });

    [Fact]
    public Task extract_onto_an_existing_fragment_is_refused_and_touches_nothing() =>
        HeadlessShell.RunAsync(async () =>
        {
            var project = Story("harbor", Harbor, built: false);
            var existing = Path.Combine(project.Folder, "quay.chord");
            File.WriteAllText(existing, "create the Bollard\n  a thing\n");
            var (window, _) = Window();
            await window.OpenProjectAsync(project);
            window.Editor.Select(Harbor.IndexOf("Salt", StringComparison.Ordinal), 4);

            Assert.Null(await window.ExtractSelectionNamedAsync("quay"));

            Assert.Contains("quay.chord already exists", window.LastImportRefusal?.Message);
            Assert.Equal("create the Bollard\n  a thing\n", File.ReadAllText(existing));
            Assert.Equal(Harbor, window.Editor.Document.Text);
            Assert.False(window.IsDirty(project.StoryFile));
            window.Close();
        });

    [Fact]
    public Task an_extract_opens_the_fragment_lists_it_and_leaves_the_story_dirty_but_unsaved() =>
        HeadlessShell.RunAsync(async () =>
        {
            var project = Story("harbor", Harbor, built: false);
            var (window, _) = Window();
            await window.OpenProjectAsync(project);
            var filesBefore = window.ProjectPane.FileCount;
            window.Editor.Select(Harbor.IndexOf("Planks", StringComparison.Ordinal), 6);

            var fragment = await window.ExtractSelectionNamedAsync("pier");

            // The editor shows the fragment: its text, and its name on the active tab.
            Assert.Equal(Path.Combine(project.Folder, "pier.chord"), fragment);
            Assert.Equal("create the Pier\n  a room\n\n  Planks.\n", window.Editor.Document.Text);
            Assert.Contains("pier.chord", window.EditorTabs.Documents);
            Assert.Equal(filesBefore + 1, window.ProjectPane.FileCount);
            Assert.True(window.IsDirty(project.StoryFile));
            Assert.Equal(Harbor, File.ReadAllText(project.StoryFile));
            window.Close();
        });
}
