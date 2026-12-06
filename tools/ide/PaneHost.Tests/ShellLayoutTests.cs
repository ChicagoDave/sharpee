// The shell's remembered visual state (parity row 15a), ported from the pane, tab and
// geometry cases of SessionStateTests.swift and from LaunchFlowTests.swift's
// testTheSessionIsReplayedOnlyForTheProjectItWasSavedFor: what is stored and read back, that
// an unusable stored value is ignored, that geometry applies to any new window, and that pane
// visibility and the right panel's tab are replayed only onto the story they were saved with.
//
// STUB JUSTIFICATION (rule 13a): the window is the real ShellWindow on the headless
// platform with RecordingPaneDoor (the harness's scaffolding); the state is the real
// shell-state.json in a scratch directory. The headless platform has no screens and does
// not move windows, so a restored POSITION is not covered here: its real path is the
// running app, read back through System Events (quoted in parity.md row 15a).
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using System.Text.Json.Nodes;
using Avalonia.Controls;
using Avalonia.Threading;
using PaneHost.Shell;

namespace PaneHost.Tests;

[Collection(AppStateCollection.Name)]
public sealed class ShellLayoutTests : IDisposable
{
    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "layout-" + Guid.NewGuid().ToString("N"));
    private readonly string _state;

    public ShellLayoutTests()
    {
        _state = Directory.CreateDirectory(Path.Combine(_scratch, "state")).FullName;
        ShellState.DirectoryOverride = _state;
    }

    public void Dispose()
    {
        ShellState.DirectoryOverride = null;
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    private string StatePath => Path.Combine(_state, "shell-state.json");

    private JsonObject StoredLayout() => (JsonObject)JsonNode.Parse(File.ReadAllText(StatePath))!["layout"]!;

    private string Story(string id)
    {
        var folder = Directory.CreateDirectory(Path.Combine(_scratch, id)).FullName;
        var file = Path.Combine(folder, id + ".story");
        File.WriteAllText(file, $"story\n  title: {id}\n");
        return file;
    }

    private ShellWindow Window()
    {
        var window = new ShellWindow(new RecordingPaneDoor(), Path.Combine(_scratch, "app-data"), runStartup: false);
        window.Show();
        return window;
    }

    private static async Task Pump()
    {
        for (var i = 0; i < 10; i++) await Dispatcher.UIThread.InvokeAsync(() => { }, DispatcherPriority.Background);
    }

    private static double ColumnWidth(ShellWindow window, int column) =>
        window.FindControl<Grid>("Body")!.ColumnDefinitions[column].Width.Value;

    private static readonly ShellLayout Full = new(
        new ShellLayout.WindowFrame(120, 80, 1180, 760),
        ProjectPaneWidth: 300, PlayPaneWidth: 520,
        ProjectPaneVisible: false,
        RightPanelTab: (int)ShellWindow.RightTab.Index, StoryFile: "/stories/harbor/harbor.story");

    // ── The stored value ────────────────────────────────────────────────────

    [Fact]
    public void a_layout_round_trips_and_keeps_the_other_settings()
    {
        Assert.Null(ShellState.Layout);
        ShellState.PlayThemeChoice = "paper";

        ShellState.Layout = Full;

        Assert.Equal(Full, ShellState.Layout);
        Assert.Equal("paper", ShellState.PlayThemeChoice);
        var stored = StoredLayout();
        Assert.Equal(1180, stored["window"]!["width"]!.GetValue<double>());
        Assert.Equal(120, stored["window"]!["x"]!.GetValue<int>());
        Assert.False(stored["projectPaneVisible"]!.GetValue<bool>());
        // The bottom panel is gone (ADR-411 D2), and its flag is no longer written.
        Assert.False(stored.ContainsKey("bottomPanelVisible"));
        Assert.Equal(3, stored["rightPanelTab"]!.GetValue<int>());
        Assert.Equal("/stories/harbor/harbor.story", stored["storyFile"]!.GetValue<string>());

        ShellState.Layout = null;
        Assert.Null(ShellState.Layout);
        Assert.Equal("paper", ShellState.PlayThemeChoice);
    }

    [Fact]
    public void an_entry_missing_its_newer_keys_reads_with_their_defaults()
    {
        File.WriteAllText(StatePath, "{ \"layout\": { \"window\": { \"x\": 1, \"y\": 2, \"width\": \"wide\" }, \"rightPanelTab\": \"two\", \"bottomPanelVisible\": true } }");

        var layout = ShellState.Layout;

        // The pane shows unless the author said otherwise; a frame missing a number, and a
        // tab that is not one, are no frame and no tab. The `bottomPanelVisible` an entry
        // saved before the panel was removed still carries is read by nothing.
        Assert.Equal(new ShellLayout(null, null, null, ProjectPaneVisible: true, null, null), layout);

        File.WriteAllText(StatePath, "{ not json");
        Assert.Null(ShellState.Layout);
    }

    [Fact]
    public void pane_state_replays_only_for_the_story_it_was_saved_with()
    {
        var harbor = Story("harbor");
        var saved = Full with { StoryFile = harbor };

        Assert.True(saved.ReplaysFor(harbor));
        Assert.True(saved.ReplaysFor(Path.Combine(Path.GetDirectoryName(harbor)!, "..", "harbor", "harbor.story")));
        Assert.False(saved.ReplaysFor(Story("larder")));
        Assert.False((saved with { StoryFile = null }).ReplaysFor(harbor));
    }

    [Theory]
    [InlineData(1180, 760, true)]
    [InlineData(599, 760, false)]
    [InlineData(1180, 399, false)]
    [InlineData(0, 0, false)]
    [InlineData(50000, 760, false)]
    public void a_stored_size_is_used_only_when_a_window_could_take_it(double width, double height, bool usable)
    {
        var layout = Full with { Frame = new ShellLayout.WindowFrame(0, 0, width, height) };

        Assert.Equal(usable ? (width, height) : null, layout.UsableSize);
        Assert.Null((Full with { Frame = null }).UsableSize);
    }

    [Fact]
    public void a_stored_pane_width_is_used_only_when_a_pane_could_take_it()
    {
        Assert.Equal(300, ShellLayout.UsablePaneWidth(300));
        Assert.Null(ShellLayout.UsablePaneWidth(79));
        Assert.Null(ShellLayout.UsablePaneWidth(0));
        Assert.Null(ShellLayout.UsablePaneWidth(null));
    }

    // ── Geometry: the window's, whatever opens ──────────────────────────────

    [Fact]
    public Task a_new_window_takes_the_stored_size_and_pane_widths_with_no_story_open() =>
        HeadlessShell.RunAsync(async () =>
        {
            ShellState.Layout = Full;

            var window = Window();
            await Pump();

            Assert.Equal(1180, window.Width);
            Assert.Equal(760, window.Height);
            Assert.Equal(300, ColumnWidth(window, 1));
            Assert.Equal(520, ColumnWidth(window, 5));
            // Pane visibility is a story's, and no story is open: the pane is not collapsed.
            Assert.True(window.FindControl<ProjectPaneView>("ProjectPane")!.IsVisible);
            // The report group is folded until something opens it; no layout says otherwise.
            Assert.False(window.ReportGroupOpen);
            window.Close();
        });

    [Fact]
    public Task unusable_stored_geometry_leaves_the_windows_defaults() =>
        HeadlessShell.RunAsync(async () =>
        {
            ShellState.Layout = Full with
            {
                Frame = new ShellLayout.WindowFrame(0, 0, 200, 100),
                ProjectPaneWidth = 10,
                PlayPaneWidth = -5,
            };

            var window = Window();
            await Pump();

            Assert.Equal(1400, window.Width);
            Assert.Equal(900, window.Height);
            Assert.Equal(220, ColumnWidth(window, 1));
            Assert.Equal(440, ColumnWidth(window, 5));
            window.Close();
        });

    // ── What is saved, and replayed onto its own story ──────────────────────

    [Fact]
    public Task each_change_is_saved_and_a_new_window_opening_that_story_gets_it_back() =>
        HeadlessShell.RunAsync(async () =>
        {
            var harbor = StoryProject.Resolve(Story("harbor"))!;
            var first = Window();
            await first.OpenProjectAsync(harbor);
            Assert.Equal(harbor.StoryFile, ShellState.Layout!.StoryFile);
            Assert.True(ShellState.Layout.ProjectPaneVisible);

            first.SetProjectPaneVisible(false);
            Assert.False(StoredLayout()["projectPaneVisible"]!.GetValue<bool>());
            // The report group's fold is not part of the layout: unfolding it saves nothing.
            var savesBeforeUnfold = first.LayoutSaves;
            first.SetReportGroupOpen(true);
            Assert.True(first.ReportGroupOpen);
            Assert.Equal(savesBeforeUnfold, first.LayoutSaves);
            await first.ShowRightTabAsync(ShellWindow.RightTab.Index);
            Assert.Equal((int)ShellWindow.RightTab.Index, StoredLayout()["rightPanelTab"]!.GetValue<int>());
            // A collapsed pane is stored at the width it reopens at, never at zero.
            Assert.Equal(220, StoredLayout()["projectPaneWidth"]!.GetValue<double>());

            first.Width = 1240;
            first.Height = 810;
            await Pump();
            first.Close();
            await Pump();
            Assert.Equal(1240, StoredLayout()["window"]!["width"]!.GetValue<double>(), 1.0);
            Assert.Equal(810, StoredLayout()["window"]!["height"]!.GetValue<double>(), 1.0);

            var second = Window();
            Assert.Equal(1240, second.Width, 1.0);
            await second.OpenProjectAsync(harbor);

            Assert.False(second.FindControl<ProjectPaneView>("ProjectPane")!.IsVisible);
            Assert.Equal(0, ColumnWidth(second, 1));
            // The first window left its report group open; that is not replayed (ADR-411 D11).
            Assert.False(second.ReportGroupOpen);
            Assert.True(second.FindControl<ScrollViewer>("IndexScroll")!.IsVisible);
            Assert.Equal((int)ShellWindow.RightTab.Index, second.FindControl<TabStripView>("RightTabs")!.ActiveIndex);
            // The open's own tab moves did not replace what was stored.
            Assert.Equal((int)ShellWindow.RightTab.Index, ShellState.Layout!.RightPanelTab);
            Assert.Equal(harbor.StoryFile, ShellState.Layout.StoryFile);
            second.Close();
        });

    [Fact]
    public Task the_empty_shell_at_launch_does_not_replace_what_the_last_story_was_saved_with() =>
        HeadlessShell.RunAsync(async () =>
        {
            var harbor = StoryProject.Resolve(Story("harbor"))!;
            ShellState.LastStoryFile = harbor.StoryFile;
            ShellState.Layout = Full with { StoryFile = harbor.StoryFile, Frame = null };
            StoryOpenRequests.Shared.TakePending();

            // A real launch with reopen-last off: the empty shell, its Docs tab, the landing page.
            var window = Window();
            await window.OpenStartupStoryAsync();
            for (var i = 0; i < 250 && window.LaunchGate?.Page?.IsVisible != true; i++)
            {
                await Pump();
                await Task.Delay(20);
            }
            Assert.True(window.LaunchGate?.Page?.IsVisible);
            // The author nudges a pane while the page is up; the story's state must survive that too.
            var savesBeforeNudge = window.LayoutSaves;
            window.SetProjectPaneVisible(false);
            window.SetProjectPaneVisible(true);
            Assert.Equal(savesBeforeNudge + 2, window.LayoutSaves);

            var kept = ShellState.Layout!;
            Assert.Equal(harbor.StoryFile, kept.StoryFile);
            Assert.False(kept.ProjectPaneVisible);
            Assert.Equal((int)ShellWindow.RightTab.Index, kept.RightPanelTab);
            // The geometry in that same save is this window's own: the restored 300 and 520.
            Assert.Equal(300, kept.ProjectPaneWidth!.Value, 0.5);
            Assert.Equal(520, kept.PlayPaneWidth!.Value, 0.5);

            // Then the story is picked, and gets its arrangement back.
            await window.OpenProjectAsync(harbor);
            Assert.False(window.FindControl<ProjectPaneView>("ProjectPane")!.IsVisible);
            Assert.True(window.FindControl<ScrollViewer>("IndexScroll")!.IsVisible);
            window.Close();
        });

    [Fact]
    public Task a_different_story_opens_as_the_window_stands_and_becomes_the_saved_one() =>
        HeadlessShell.RunAsync(async () =>
        {
            var harbor = StoryProject.Resolve(Story("harbor"))!;
            var larder = StoryProject.Resolve(Story("larder"))!;
            ShellState.Layout = Full with { StoryFile = harbor.StoryFile, Frame = null, ProjectPaneWidth = null, PlayPaneWidth = null };

            var window = Window();
            await window.OpenProjectAsync(larder);

            // Harbor's collapsed pane and Index tab are not larder's.
            Assert.True(window.FindControl<ProjectPaneView>("ProjectPane")!.IsVisible);
            Assert.False(window.FindControl<ScrollViewer>("IndexScroll")!.IsVisible);
            var saved = ShellState.Layout!;
            Assert.Equal(larder.StoryFile, saved.StoryFile);
            Assert.True(saved.ProjectPaneVisible);
            Assert.NotEqual((int)ShellWindow.RightTab.Index, saved.RightPanelTab);
            window.Close();
        });

    [Fact]
    public Task an_open_saves_once_at_its_end_and_never_while_its_own_tab_moves_are_under_way() =>
        HeadlessShell.RunAsync(async () =>
        {
            var harbor = StoryProject.Resolve(Story("harbor"))!;
            var window = Window();
            var before = window.LayoutSaves;

            // Opening moves the right panel to Documentation on its own; that move is not a save.
            await window.OpenProjectAsync(harbor);

            Assert.Equal(before + 1, window.LayoutSaves);
            Assert.Equal((int)ShellWindow.RightTab.Documentation, ShellState.Layout!.RightPanelTab);

            // Outside an open, the same move is the author's and is saved at once.
            await window.ShowRightTabAsync(ShellWindow.RightTab.World);
            Assert.Equal(before + 2, window.LayoutSaves);
            Assert.Equal((int)ShellWindow.RightTab.World, ShellState.Layout!.RightPanelTab);
            window.Close();
        });

    [Fact]
    public Task a_dragged_splitter_is_saved_and_a_restored_width_is_what_a_collapsed_pane_reopens_at() =>
        HeadlessShell.RunAsync(async () =>
        {
            var harbor = StoryProject.Resolve(Story("harbor"))!;
            ShellState.Layout = Full with { StoryFile = null, ProjectPaneVisible = true, Frame = null };
            var window = Window();
            await window.OpenProjectAsync(harbor);
            var body = window.FindControl<Grid>("Body")!;
            Assert.Equal(300, ColumnWidth(window, 1));

            // Collapsed straight after a restore: stored, and reopened, at the restored 300.
            window.SetProjectPaneVisible(false);
            Assert.Equal(300, StoredLayout()["projectPaneWidth"]!.GetValue<double>());
            window.SetProjectPaneVisible(true);
            Assert.Equal(300, ColumnWidth(window, 1));

            // The author drags both splitters; the drag's end is the save.
            body.ColumnDefinitions[1].Width = new GridLength(280, GridUnitType.Pixel);
            body.ColumnDefinitions[5].Width = new GridLength(500, GridUnitType.Pixel);
            window.UpdateLayout();
            Assert.Equal(300, StoredLayout()["projectPaneWidth"]!.GetValue<double>());
            window.FindControl<GridSplitter>("ProjectSplitter")!.RaiseEvent(
                new Avalonia.Input.VectorEventArgs { RoutedEvent = Avalonia.Controls.Primitives.Thumb.DragCompletedEvent });
            Assert.Equal(280, StoredLayout()["projectPaneWidth"]!.GetValue<double>(), 0.5);
            Assert.Equal(500, StoredLayout()["playPaneWidth"]!.GetValue<double>(), 0.5);

            body.ColumnDefinitions[5].Width = new GridLength(460, GridUnitType.Pixel);
            window.UpdateLayout();
            window.FindControl<GridSplitter>("RightSplitter")!.RaiseEvent(
                new Avalonia.Input.VectorEventArgs { RoutedEvent = Avalonia.Controls.Primitives.Thumb.DragCompletedEvent });
            Assert.Equal(460, StoredLayout()["playPaneWidth"]!.GetValue<double>(), 0.5);
            window.Close();
        });

    [Fact]
    public Task a_replay_also_shows_a_pane_the_window_had_collapsed() =>
        HeadlessShell.RunAsync(async () =>
        {
            var harbor = StoryProject.Resolve(Story("harbor"))!;
            var larder = StoryProject.Resolve(Story("larder"))!;
            var window = Window();
            await window.OpenProjectAsync(harbor);
            await window.ShowRightTabAsync(ShellWindow.RightTab.World);
            var harborsLayout = ShellState.Layout!;
            Assert.True(harborsLayout.ProjectPaneVisible);

            // Larder is worked on with the pane collapsed...
            await window.OpenProjectAsync(larder);
            window.SetProjectPaneVisible(false);
            Assert.False(window.FindControl<ProjectPaneView>("ProjectPane")!.IsVisible);
            // ...and then harbor's saved arrangement is what the next open of harbor finds.
            ShellState.Layout = harborsLayout;

            await window.OpenProjectAsync(harbor);

            Assert.True(window.FindControl<ProjectPaneView>("ProjectPane")!.IsVisible);
            Assert.Equal(220, ColumnWidth(window, 1));
            Assert.True(window.FindControl<Grid>("WorldPane")!.IsVisible);
            window.Close();
        });

    [Fact]
    public Task a_stored_tab_that_names_no_tab_is_not_replayed() =>
        HeadlessShell.RunAsync(async () =>
        {
            var harbor = StoryProject.Resolve(Story("harbor"))!;
            ShellState.Layout = Full with { StoryFile = harbor.StoryFile, RightPanelTab = 99, Frame = null };

            var window = Window();
            await window.OpenProjectAsync(harbor);

            // The rest of the layout still replays; the tab stays where the open left it.
            Assert.False(window.FindControl<ProjectPaneView>("ProjectPane")!.IsVisible);
            Assert.InRange(ShellState.Layout!.RightPanelTab!.Value, 0, Enum.GetValues<ShellWindow.RightTab>().Length - 1);
            window.Close();
        });
}
