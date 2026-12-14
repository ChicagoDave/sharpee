// The shell's remembered visual state as Chord Ava 3.0.0 keeps it (ADR-411 D11): what is
// stored and read back, that an unusable stored value is ignored, that the frame and the
// divide apply to any new window, that the top group's fold and the work tab are replayed
// only onto the story they were saved with, and that nothing 2.0.2 saved about the window
// is read (AC-11).
//
// THE 2.0.2 FIXTURE. fixtures/shell-state-2-0-2.json is a state file in the shape 2.0.2
// writes: a `layout` entry with a window frame, both pane widths, both shown flags and a
// `rightPanelTab` (7, World in 2.0.2's order), plus `recent` and `openFiles`. Its paths
// start at /fixture/stories; the test copies it into scratch with that root replaced by a
// folder that holds the stories it names, because the shell forgets a story that is not on
// disk.
//
// STUB JUSTIFICATION (rule 13a): the window is the real ShellWindow on the headless
// platform with RecordingPaneDoor (the harness's scaffolding); the state is the real
// shell-state.json in a scratch directory. The headless platform has no screens and does
// not move windows, so a restored POSITION is not covered here: its real path is the
// running app.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using System.Text.Json;
using System.Text.Json.Nodes;
using Avalonia.Controls;
using Avalonia.Threading;
using PaneHost.Hosting;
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

    private JsonObject StoredState() => (JsonObject)JsonNode.Parse(File.ReadAllText(StatePath))!;

    private JsonObject StoredLayout() => (JsonObject)StoredState()["windowLayout"]!;

    /// <summary>A story file in a folder of its own under <paramref name="root"/>; built when asked, which is a `dist/web/&lt;id&gt;/` page.</summary>
    private static string StoryIn(string root, string id, bool built = false)
    {
        var folder = Directory.CreateDirectory(Path.Combine(root, id)).FullName;
        var file = Path.Combine(folder, id + ".story");
        File.WriteAllText(file, $"story\n  title: {id}\n");
        if (built)
        {
            Directory.CreateDirectory(Path.Combine(folder, "dist", "web", id));
            File.WriteAllText(Path.Combine(folder, "dist", "web", id, "index.html"), "<!doctype html>");
        }
        return file;
    }

    private string Story(string id) => StoryIn(_scratch, id);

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

    private static double TopRowHeight(ShellWindow window) => window.RightColumn.RowDefinitions[0].Height.Value;

    private static readonly ShellLayout Full = new(
        new ShellLayout.WindowFrame(120, 80, 1180, 760),
        Divide: 0.3,
        TopGroupOpen: false,
        WorkTab: "World", StoryFile: "/stories/harbor/harbor.story");

    // ── The stored value ────────────────────────────────────────────────────

    [Fact]
    public void a_layout_round_trips_under_its_own_entry_and_keeps_the_other_settings()
    {
        Assert.Null(ShellState.Layout);
        ShellState.PlayThemeChoice = "paper";

        ShellState.Layout = Full;

        Assert.Equal(Full, ShellState.Layout);
        Assert.Equal("paper", ShellState.PlayThemeChoice);
        var stored = StoredLayout();
        Assert.Equal(1180, stored["frame"]!["width"]!.GetValue<double>());
        Assert.Equal(120, stored["frame"]!["x"]!.GetValue<int>());
        Assert.Equal(0.3, stored["divide"]!.GetValue<double>());
        Assert.False(stored["topGroupOpen"]!.GetValue<bool>());
        // The work tab is stored by its name, never by its place in the strip.
        Assert.Equal("World", stored["workTab"]!.GetValue<string>());
        Assert.Equal("/stories/harbor/harbor.story", stored["storyFile"]!.GetValue<string>());
        // Nothing is written in 2.0.2's shape or under 2.0.2's entry.
        Assert.False(StoredState().ContainsKey("layout"));
        foreach (var old in new[] { "window", "projectPaneWidth", "playPaneWidth", "projectPaneVisible", "bottomPanelVisible", "rightPanelTab" })
            Assert.False(stored.ContainsKey(old), $"the stored layout carries 2.0.2's `{old}`");

        ShellState.Layout = null;
        Assert.Null(ShellState.Layout);
        Assert.False(StoredState().ContainsKey("windowLayout"));
        Assert.Equal("paper", ShellState.PlayThemeChoice);
    }

    [Fact]
    public void an_entry_with_missing_or_miswritten_keys_reads_with_their_defaults()
    {
        File.WriteAllText(StatePath, "{ \"windowLayout\": { \"frame\": { \"x\": 1, \"y\": 2, \"width\": \"wide\" }, \"divide\": \"half\", \"workTab\": 3 } }");

        var layout = ShellState.Layout;

        // The top group is open unless the author folded it; a frame missing a number, a
        // divide that is not one and a tab that is not a name are no frame, divide or tab.
        Assert.Equal(new ShellLayout(null, null, TopGroupOpen: true, null, null), layout);

        File.WriteAllText(StatePath, "{ not json");
        Assert.Null(ShellState.Layout);
    }

    [Fact]
    public void a_layout_entry_left_by_2_0_2_is_neither_read_nor_written()
    {
        const string old = "{ \"layout\": { \"projectPaneVisible\": false, \"window\": { \"x\": 5, \"y\": 6, \"width\": 1000, \"height\": 700 }, \"rightPanelTab\": 3, \"storyFile\": \"/stories/harbor/harbor.story\" } }";
        File.WriteAllText(StatePath, old);
        var before = StoredState()["layout"]!.ToJsonString();

        // An old entry is not a layout: nothing in it is read as one.
        Assert.Null(ShellState.Layout);

        // Saving 3.0.0's layout leaves the old entry exactly as it was, beside the new one.
        ShellState.Layout = Full;
        Assert.Equal(before, StoredState()["layout"]!.ToJsonString());
        Assert.Equal(Full, ShellState.Layout);
    }

    [Fact]
    public void the_fold_and_the_tab_replay_only_for_the_story_they_were_saved_with()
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
    public void a_stored_divide_is_used_only_when_it_leaves_both_sides_room()
    {
        Assert.Equal(0.3, ShellLayout.UsableDivide(0.3));
        Assert.Equal(0.15, ShellLayout.UsableDivide(0.15));
        Assert.Equal(0.85, ShellLayout.UsableDivide(0.85));
        Assert.Null(ShellLayout.UsableDivide(0.149));
        Assert.Null(ShellLayout.UsableDivide(0.851));
        Assert.Null(ShellLayout.UsableDivide(0));
        Assert.Null(ShellLayout.UsableDivide(520));
        Assert.Null(ShellLayout.UsableDivide(null));
    }

    // ── Geometry: the window's, whatever opens ──────────────────────────────

    [Fact]
    public Task a_window_with_nothing_saved_gives_the_editor_and_the_column_half_each() =>
        HeadlessShell.RunAsync(async () =>
        {
            var window = Window();
            await Pump();
            window.UpdateLayout();

            var columns = window.Body.ColumnDefinitions;
            Assert.Equal(1400, window.Width);
            Assert.Equal(0.5, window.Divide);
            Assert.Equal(columns[0].ActualWidth, columns[2].ActualWidth);
            // 1400 less the 10 px divide, halved.
            Assert.Equal(695, columns[0].ActualWidth);
            window.Close();
        });

    [Fact]
    public Task a_new_window_takes_the_stored_size_and_divide_with_no_story_open() =>
        HeadlessShell.RunAsync(async () =>
        {
            ShellState.Layout = Full;

            var window = Window();
            await Pump();
            window.UpdateLayout();

            Assert.Equal(1180, window.Width);
            Assert.Equal(760, window.Height);
            Assert.Equal(0.3, window.Divide);
            // 1180 less the 10 px divide is 1170: the editor has three tenths of it.
            Assert.Equal(351, window.Body.ColumnDefinitions[0].ActualWidth, 0.5);
            Assert.Equal(819, window.Body.ColumnDefinitions[2].ActualWidth, 0.5);
            // The fold is a story's, and no story is open: the stored fold is not applied.
            Assert.True(window.TopGroupOpen);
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
                Divide = 0.02,
            };

            var window = Window();
            await Pump();
            window.UpdateLayout();

            Assert.Equal(1400, window.Width);
            Assert.Equal(900, window.Height);
            Assert.Equal(0.5, window.Divide);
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
            Assert.True(ShellState.Layout.TopGroupOpen);

            first.SetTopGroupOpen(false);
            Assert.False(StoredLayout()["topGroupOpen"]!.GetValue<bool>());
            // The report group's fold is not part of the layout: unfolding it saves nothing.
            var savesBeforeUnfold = first.LayoutSaves;
            first.SetReportGroupOpen(true);
            Assert.True(first.ReportGroupOpen);
            Assert.Equal(savesBeforeUnfold, first.LayoutSaves);
            // Nor is which of Project and Index is showing.
            first.ShowTopTab(ShellWindow.TopTab.Index);
            Assert.Equal(savesBeforeUnfold, first.LayoutSaves);
            await first.ShowRightTabAsync(ShellWindow.RightTab.World);
            Assert.Equal("World", StoredLayout()["workTab"]!.GetValue<string>());

            first.Width = 1240;
            first.Height = 810;
            await Pump();
            first.Close();
            await Pump();
            Assert.Equal(1240, StoredLayout()["frame"]!["width"]!.GetValue<double>(), 1.0);
            Assert.Equal(810, StoredLayout()["frame"]!["height"]!.GetValue<double>(), 1.0);

            var second = Window();
            Assert.Equal(1240, second.Width, 1.0);
            await second.OpenProjectAsync(harbor);

            Assert.False(second.TopGroupOpen);
            Assert.False(second.TopBody.IsVisible);
            Assert.Equal(30, TopRowHeight(second));
            // The first window left its report group open and its top group on Index;
            // neither is replayed (ADR-411 D11).
            Assert.False(second.ReportGroupOpen);
            Assert.Equal(ShellWindow.TopTab.Project, second.SelectedTopTab);
            Assert.True(second.WorldPane.IsVisible);
            Assert.Equal((int)ShellWindow.RightTab.World, second.RightTabs.ActiveIndex);
            // The open's own tab moves did not replace what was stored.
            Assert.Equal("World", ShellState.Layout!.WorkTab);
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
            // The author nudges the top group while the page is up; the story's state must survive that too.
            var savesBeforeNudge = window.LayoutSaves;
            window.SetTopGroupOpen(false);
            window.SetTopGroupOpen(true);
            Assert.Equal(savesBeforeNudge + 2, window.LayoutSaves);

            var kept = ShellState.Layout!;
            Assert.Equal(harbor.StoryFile, kept.StoryFile);
            Assert.False(kept.TopGroupOpen);
            Assert.Equal("World", kept.WorkTab);
            // The geometry in that same save is this window's own: the restored divide.
            Assert.Equal(0.3, kept.Divide!.Value, 0.001);

            // Then the story is picked, and gets its arrangement back.
            await window.OpenProjectAsync(harbor);
            Assert.False(window.TopGroupOpen);
            Assert.True(window.WorldPane.IsVisible);
            window.Close();
        });

    [Fact]
    public Task a_story_with_no_saved_layout_opens_at_the_defaults_and_becomes_the_saved_one() =>
        HeadlessShell.RunAsync(async () =>
        {
            var harbor = StoryProject.Resolve(Story("harbor"))!;
            var larder = StoryProject.Resolve(Story("larder"))!;
            ShellState.Layout = Full with { StoryFile = harbor.StoryFile, Frame = null, Divide = null };

            var window = Window();
            await window.OpenProjectAsync(larder);

            // Harbor's folded top group and World tab are not larder's.
            Assert.True(window.TopGroupOpen);
            Assert.False(window.WorldPane.IsVisible);
            var saved = ShellState.Layout!;
            Assert.Equal(larder.StoryFile, saved.StoryFile);
            Assert.True(saved.TopGroupOpen);
            Assert.NotEqual("World", saved.WorkTab);

            // The defaults are a story's, not "however the window stands": larder is worked
            // on with the top group folded, and harbor, which now has no saved layout,
            // still opens with it open.
            window.SetTopGroupOpen(false);
            await window.OpenProjectAsync(harbor);
            Assert.True(window.TopGroupOpen);
            Assert.Equal(250, TopRowHeight(window));
            Assert.True(ShellState.Layout!.TopGroupOpen);
            window.Close();
        });

    [Fact]
    public Task an_open_saves_once_at_its_end_and_never_while_its_own_tab_moves_are_under_way() =>
        HeadlessShell.RunAsync(async () =>
        {
            var harbor = StoryProject.Resolve(Story("harbor"))!;
            var window = Window();
            var before = window.LayoutSaves;

            // Opening an unbuilt story moves the work tab to Docs on its own; that move is not a save.
            await window.OpenProjectAsync(harbor);

            Assert.Equal(before + 1, window.LayoutSaves);
            Assert.Equal("Docs", ShellState.Layout!.WorkTab);

            // Outside an open, the same move is the author's and is saved at once.
            await window.ShowRightTabAsync(ShellWindow.RightTab.World);
            Assert.Equal(before + 2, window.LayoutSaves);
            Assert.Equal("World", ShellState.Layout!.WorkTab);
            window.Close();
        });

    [Fact]
    public Task a_dragged_divide_is_saved_when_the_drag_ends() =>
        HeadlessShell.RunAsync(async () =>
        {
            var harbor = StoryProject.Resolve(Story("harbor"))!;
            var window = Window();
            await window.OpenProjectAsync(harbor);
            window.UpdateLayout();
            Assert.Equal(0.5, StoredLayout()["divide"]!.GetValue<double>());

            // The author drags the divide; a splitter between two star columns re-weights
            // them, and the drag's end is the save.
            var columns = window.Body.ColumnDefinitions;
            columns[0].Width = new GridLength(3, GridUnitType.Star);
            columns[2].Width = new GridLength(1, GridUnitType.Star);
            window.UpdateLayout();
            Assert.Equal(0.5, StoredLayout()["divide"]!.GetValue<double>());
            window.RightSplitter.RaiseEvent(
                new Avalonia.Input.VectorEventArgs { RoutedEvent = Avalonia.Controls.Primitives.Thumb.DragCompletedEvent });

            Assert.Equal(0.75, StoredLayout()["divide"]!.GetValue<double>(), 0.001);
            Assert.Equal(0.75, window.Divide, 0.001);
            window.Close();
        });

    [Fact]
    public Task neither_side_of_the_divide_can_be_dragged_to_nothing() =>
        HeadlessShell.RunAsync(async () =>
        {
            var window = Window();
            await Pump();
            var columns = window.Body.ColumnDefinitions;

            columns[0].Width = new GridLength(1, GridUnitType.Star);
            columns[2].Width = new GridLength(99, GridUnitType.Star);
            window.UpdateLayout();
            Assert.Equal(240, columns[0].ActualWidth);

            columns[0].Width = new GridLength(99, GridUnitType.Star);
            columns[2].Width = new GridLength(1, GridUnitType.Star);
            window.UpdateLayout();
            Assert.Equal(240, columns[2].ActualWidth);
            window.Close();
        });

    [Fact]
    public Task a_replay_also_unfolds_a_group_the_window_had_folded() =>
        HeadlessShell.RunAsync(async () =>
        {
            var harbor = StoryProject.Resolve(Story("harbor"))!;
            var larder = StoryProject.Resolve(Story("larder"))!;
            var window = Window();
            await window.OpenProjectAsync(harbor);
            await window.ShowRightTabAsync(ShellWindow.RightTab.World);
            var harborsLayout = ShellState.Layout!;
            Assert.True(harborsLayout.TopGroupOpen);

            // Larder is worked on with the top group folded...
            await window.OpenProjectAsync(larder);
            window.SetTopGroupOpen(false);
            Assert.False(window.TopBody.IsVisible);
            // ...and then harbor's saved arrangement is what the next open of harbor finds.
            ShellState.Layout = harborsLayout;
            var savesBeforeOpen = window.LayoutSaves;

            await window.OpenProjectAsync(harbor);

            // The replay unfolded the group and moved the tab; neither was a save of its
            // own. The open saved once, at its end.
            Assert.Equal(savesBeforeOpen + 1, window.LayoutSaves);
            Assert.True(window.TopBody.IsVisible);
            Assert.Equal(250, TopRowHeight(window));
            Assert.True(window.WorldPane.IsVisible);
            window.Close();
        });

    [Theory]
    [InlineData("Diagnosis")]
    [InlineData("Index")]
    [InlineData("2")]
    [InlineData("world")]
    public Task a_stored_tab_that_names_no_work_tab_is_not_replayed(string storedTab) =>
        HeadlessShell.RunAsync(async () =>
        {
            var harbor = StoryProject.Resolve(Story("harbor"))!;
            ShellState.Layout = Full with { StoryFile = harbor.StoryFile, WorkTab = storedTab, Frame = null };

            var window = Window();
            await window.OpenProjectAsync(harbor);

            // The rest of the layout still replays; the tab stays where the open left it,
            // which for an unbuilt story is Docs.
            Assert.False(window.TopGroupOpen);
            Assert.Equal((int)ShellWindow.RightTab.Docs, window.RightTabs.ActiveIndex);
            Assert.Equal("Docs", ShellState.Layout!.WorkTab);
            window.Close();
        });

    // ── AC-11: a state file as 2.0.2 wrote it ───────────────────────────────

    [Fact]
    public Task a_2_0_2_state_file_opens_at_the_defaults_and_keeps_its_recent_stories_and_open_files() =>
        HeadlessShell.RunAsync(async () =>
        {
            // The committed fixture, read from disk, its /fixture/stories root pointed at
            // real story folders so the stories it names exist.
            var stories = Directory.CreateDirectory(Path.Combine(_scratch, "stories")).FullName;
            var harborFile = StoryIn(stories, "harbor", built: true);
            var larderFile = StoryIn(stories, "larder");
            var notes = Path.Combine(Path.GetDirectoryName(harborFile)!, "notes.story");
            File.WriteAllText(notes, "## notes\n");
            var fixture = File.ReadAllText(Path.Combine(
                RepoPaths.RepoRoot, "tools", "ide", "PaneHost.Tests", "fixtures", "shell-state-2-0-2.json"));
            Assert.Contains("\"rightPanelTab\": 7", fixture);
            // Each path is spelled as this platform spells one, root and tail alike: the app
            // matches a recent story by its spelling, and on Windows a `/` tail under a `C:\`
            // root is a second spelling of the file the test then opens.
            var root = JsonSerializer.Serialize(stories).Trim('"');
            var separator = JsonSerializer.Serialize(Path.DirectorySeparatorChar.ToString()).Trim('"');
            File.WriteAllText(StatePath, System.Text.RegularExpressions.Regex.Replace(
                fixture, "/fixture/stories((?:/[^\"/]+)*)",
                path => root + path.Groups[1].Value.Replace("/", separator)));
            var oldLayout = StoredState()["layout"]!.ToJsonString();
            Assert.Equal(1180, StoredState()["layout"]!["window"]!["width"]!.GetValue<double>());

            var window = Window();
            await Pump();
            window.UpdateLayout();

            // None of the old frame or widths: the window's own size and the 50/50 divide.
            Assert.Null(ShellState.Layout);
            Assert.Equal(1400, window.Width);
            Assert.Equal(900, window.Height);
            Assert.Equal(0.5, window.Divide);

            await window.OpenProjectAsync(StoryProject.Resolve(harborFile)!);

            // 2.0.2 saved harbor with its project pane hidden and its eighth tab forward.
            // 3.0.0 opens it at the defaults: Project and Index open, Play selected, the
            // report group folded.
            Assert.True(window.TopGroupOpen);
            Assert.Equal(250, TopRowHeight(window));
            Assert.Equal((int)ShellWindow.RightTab.Play, window.RightTabs.ActiveIndex);
            Assert.True(window.PlayWeb.IsVisible);
            Assert.False(window.WorldPane.IsVisible);
            Assert.False(window.ReportGroupOpen);
            Assert.Equal(0.5, window.Divide);

            // The recent stories and harbor's open files carried over as they were.
            Assert.Equal(new[] { harborFile, larderFile }, ShellState.Recent);
            Assert.Equal(new[] { "harbor.story", "notes.story" }, window.EditorTabs.Documents);
            Assert.Equal(1, window.EditorTabs.ActiveIndex);

            // The old entry was never written, and 3.0.0's own sits beside it.
            Assert.Equal(oldLayout, StoredState()["layout"]!.ToJsonString());
            Assert.Equal("Play", StoredLayout()["workTab"]!.GetValue<string>());
            Assert.True(StoredLayout()["topGroupOpen"]!.GetValue<bool>());
            window.Close();
        });
}
