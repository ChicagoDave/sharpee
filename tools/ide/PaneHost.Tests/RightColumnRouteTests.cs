// The window as the editor and one right-hand column (ADR-411 D1, D2; AC-1 and AC-2),
// driven on the real ShellWindow under headless Avalonia: no rail, no left pane and no
// bottom panel; three groups top to bottom; the eight work tabs in order; the top group's
// two tabs and its fold; and the editor in view whichever tab is selected.
//
// AC-1's "every report tab" covers Problems, Test run, and Game errors once there is one.
//
// STUB JUSTIFICATION (rule 13a): the pane door is RecordingPaneDoor, scaffolding for
// LoopbackPaneDoor and the web engine behind it; the window, its grids and its strips are
// the real ones. The door's real path is `tools/ide/check-real-pages.sh`, which runs the
// app's `--app-exit-state` run on the real window with the real web views.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using Avalonia;
using Avalonia.Controls;
using Avalonia.LogicalTree;
using Avalonia.Threading;
using Avalonia.VisualTree;
using PaneHost.Shell;

namespace PaneHost.Tests;

[Collection(AppStateCollection.Name)]
public sealed class RightColumnRouteTests : IDisposable
{
    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "right-column-" + Guid.NewGuid().ToString("N"));

    public RightColumnRouteTests()
    {
        Directory.CreateDirectory(_scratch);
        ShellState.DirectoryOverride = Path.Combine(_scratch, "state");
    }

    public void Dispose()
    {
        ShellState.DirectoryOverride = null;
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    /// <summary>The right column's rows, as ShellWindow.axaml lays them out.</summary>
    private const int TopRow = 0, TopSplitterRow = 1, WorkRow = 2, ReportSplitterRow = 3, ReportRow = 4;

    private ShellWindow Window()
    {
        var window = new ShellWindow(new RecordingPaneDoor(), Path.Combine(_scratch, "app-data"), runStartup: false);
        window.Show();
        window.UpdateLayout();
        return window;
    }

    /// <summary>A story in scratch whose `dist/web/&lt;id&gt;/` exists, which is all "built" means to the shell.</summary>
    private StoryProject BuiltStory(string id)
    {
        var folder = Directory.CreateDirectory(Path.Combine(_scratch, id)).FullName;
        var file = Path.Combine(folder, id + ".story");
        File.WriteAllText(file, $"story\n  title: {id}\n");
        Directory.CreateDirectory(Path.Combine(folder, "dist", "web", id));
        File.WriteAllText(Path.Combine(folder, "dist", "web", id, "index.html"), "<!doctype html>");
        return StoryProject.Resolve(file)!;
    }

    private static async Task Settle()
    {
        for (var i = 0; i < 3; i++)
            await Dispatcher.UIThread.InvokeAsync(() => { }, DispatcherPriority.Background);
    }

    private static NativeMenuItem ViewItem(ShellWindow window, string header) =>
        NativeMenu.GetMenu(window)!.Items.OfType<NativeMenuItem>().Single(i => i.Header == "View")
            .Menu!.Items.OfType<NativeMenuItem>().Single(i => i.Header == header);

    /// <summary>A press position on the top strip that lands on its Index tab, found by pressing across the open strip.</summary>
    private static double IndexTabX(ShellWindow window)
    {
        for (var x = 5.0; x < window.TopTabs.Bounds.Width - TabStripView.ChevronZone; x += 5)
        {
            window.TopTabs.PressAt(x);
            if (window.SelectedTopTab == ShellWindow.TopTab.Index) return x;
        }
        throw new InvalidOperationException("no press on the top strip reached its Index tab.");
    }

    // ── AC-1: the editor and one column ─────────────────────────────────────

    [Fact]
    public Task the_body_is_the_editor_a_divide_and_one_right_column() =>
        HeadlessShell.RunAsync(() =>
        {
            var window = Window();

            Assert.Equal(3, window.Body.ColumnDefinitions.Count);
            Assert.Equal(
                new Control[] { window.EditorColumn, window.RightSplitter, window.RightColumn },
                window.Body.Children.OrderBy(Grid.GetColumn));
            Assert.Equal(new[] { 0, 1, 2 }, window.Body.Children.Select(Grid.GetColumn).Order());

            // No rail, no left pane, no bottom panel: none of their controls exists.
            foreach (var gone in new[] { "Rail", "ProjectToggle", "ProjectSplitter", "BottomPanel", "BottomTabs", "BottomSplitter", "BottomToggle" })
                Assert.Null(window.FindControl<Control>(gone));

            // The project list and the Index are inside the right column, not beside the
            // editor. Logical ancestors: the Index is not showing, so it has no visual
            // parent until its tab is selected.
            Assert.Contains(window.RightColumn, window.ProjectPane.GetLogicalAncestors());
            Assert.Contains(window.RightColumn, window.IndexPane.GetLogicalAncestors());
            Assert.DoesNotContain(window.EditorColumn, window.ProjectPane.GetLogicalAncestors());

            // The editor is the leftmost thing in the body.
            Assert.Equal(0, window.EditorColumn.Bounds.X);
            Assert.True(window.RightColumn.Bounds.X > window.EditorColumn.Bounds.Right);
            window.Close();
            return Task.CompletedTask;
        });

    [Fact]
    public Task the_editor_stays_in_view_with_every_work_tab_and_every_report_tab_selected_in_turn() =>
        HeadlessShell.RunAsync(async () =>
        {
            var window = Window();
            await window.OpenProjectAsync(BuiltStory("larder"));
            window.UpdateLayout();
            var editorWidth = window.Editor.Bounds.Width;
            Assert.True(editorWidth >= 240, $"the editor is {editorWidth} px wide before any tab is selected");

            void TheEditorIsInView(string when)
            {
                window.UpdateLayout();
                Assert.True(window.Editor.IsEffectivelyVisible, $"the editor is hidden with {when}");
                Assert.Equal(editorWidth, window.Editor.Bounds.Width);
                Assert.True(window.Editor.Bounds.Height > 0, $"the editor has no height with {when}");
            }

            var panes = new Control[] { window.PlayWeb, window.TestingWeb, window.WorldPane, window.PhrasesHost, window.LanguageHost, window.BuildLog, window.DocsWeb, window.PublishPane };
            foreach (var tab in Enum.GetValues<ShellWindow.RightTab>())
            {
                window.RightTabs.ActiveIndex = (int)tab;
                await window.ShowRightTabAsync(tab);

                TheEditorIsInView($"the {tab} work tab selected");
                // The tab shows its own pane and no other; nothing opened in the editor's place.
                Assert.Same(panes[(int)tab], Assert.Single(panes, p => p.IsVisible));
            }

            // The report tabs: Problems, Test run, then Game errors once there is one.
            window.OpenReportGroupOn(ShellWindow.ReportTab.Problems);
            TheEditorIsInView("the Problems report tab selected");
            window.OpenReportGroupOn(ShellWindow.ReportTab.TestRun);
            TheEditorIsInView("the Test run report tab selected");
            // The log is in the report group's body, and it is the one report surface showing.
            Assert.True(window.TestRunWeb.IsVisible);
            Assert.False(window.ProblemsScroll.IsVisible);
            Assert.Contains(window.ReportBody, window.TestRunWeb.GetLogicalAncestors());
            window.AddPlayError(PlayErrorSymbolicator.Symbolicate("RoomIds is not defined", Path.Combine(_scratch, "no-bundle")));
            await Settle();
            Assert.Equal(ShellWindow.ReportTab.GameErrors, window.SelectedReportTab);
            TheEditorIsInView("the Game errors report tab selected");

            // And with the top group on either of its tabs.
            window.ShowTopTab(ShellWindow.TopTab.Index);
            TheEditorIsInView("the Index tab selected");
            window.Close();
        });

    // ── AC-2: three groups, the work tabs in order, the folds, the half split ──

    [Fact]
    public Task the_column_holds_three_groups_top_to_bottom_with_the_eight_work_tabs_in_order() =>
        HeadlessShell.RunAsync(() =>
        {
            var window = Window();
            var column = window.RightColumn;

            Assert.Equal(5, column.RowDefinitions.Count);
            Assert.Same(column, window.TopGroup.Parent);
            Assert.Same(column, window.WorkGroup.Parent);
            Assert.Same(column, window.ReportGroup.Parent);
            Assert.Equal(TopRow, Grid.GetRow(window.TopGroup));
            Assert.Equal(TopSplitterRow, Grid.GetRow(window.TopSplitter));
            Assert.Equal(WorkRow, Grid.GetRow(window.WorkGroup));
            Assert.Equal(ReportSplitterRow, Grid.GetRow(window.ReportSplitter));
            Assert.Equal(ReportRow, Grid.GetRow(window.ReportGroup));

            // As laid out: each group below the one before it.
            Assert.Equal(0, window.TopGroup.Bounds.Y);
            Assert.True(window.WorkGroup.Bounds.Y >= window.TopGroup.Bounds.Bottom);
            Assert.True(window.ReportGroup.Bounds.Y >= window.WorkGroup.Bounds.Bottom);
            Assert.Equal(column.Bounds.Height, window.ReportGroup.Bounds.Bottom);

            // Each group's strip is its own first row.
            Assert.Same(window.TopGroup, window.TopTabs.Parent);
            Assert.Same(window.WorkGroup, window.RightTabs.Parent);
            Assert.Same(window.ReportGroup, window.ReportTabs.Parent);

            Assert.Equal(new[] { "Project", "Index" }, window.TopTabs.Tabs);
            Assert.Equal(new[] { "Play", "Tests", "World", "Phrases", "Language", "Build", "Docs", "Publish" }, window.RightTabs.Tabs);
            Assert.Equal(new[] { "Problems", "Test run" }, window.ReportTabs.Tabs);
            Assert.DoesNotContain("Diagnosis", window.RightTabs.Tabs);
            Assert.DoesNotContain("Index", window.RightTabs.Tabs);
            Assert.DoesNotContain("Testing", window.RightTabs.Tabs);
            Assert.DoesNotContain("Documentation", window.RightTabs.Tabs);
            // The strip's titles and the enum are one list, in one order.
            Assert.Equal(window.RightTabs.Tabs, Enum.GetNames<ShellWindow.RightTab>());
            window.Close();
            return Task.CompletedTask;
        });

    [Fact]
    public Task a_window_starts_with_project_and_index_open_on_project_and_the_report_group_folded() =>
        HeadlessShell.RunAsync(() =>
        {
            var window = Window();
            var rows = window.RightColumn.RowDefinitions;

            Assert.True(window.TopGroupOpen);
            Assert.Equal(ShellWindow.TopTab.Project, window.SelectedTopTab);
            Assert.Equal(0, window.TopTabs.ActiveIndex);
            Assert.True(window.ProjectScroll.IsVisible);
            Assert.False(window.IndexScroll.IsVisible);
            // Open at the layout mocks' 250 px, its grip live under it.
            Assert.Equal(new GridLength(250, GridUnitType.Pixel), rows[TopRow].Height);
            Assert.Equal(new GridLength(10, GridUnitType.Pixel), rows[TopSplitterRow].Height);
            Assert.True(window.TopSplitter.IsVisible);
            Assert.Equal(StripChevron.Up, window.TopTabs.Chevron);

            Assert.False(window.ReportGroupOpen);
            Assert.Equal(new GridLength(30, GridUnitType.Pixel), rows[ReportRow].Height);
            window.Close();
            return Task.CompletedTask;
        });

    [Fact]
    public Task the_top_and_the_report_group_each_fold_to_a_strip_and_unfold_again() =>
        HeadlessShell.RunAsync(() =>
        {
            var window = Window();
            var rows = window.RightColumn.RowDefinitions;
            var inTheChevron = window.TopTabs.Bounds.Width - 10;

            // The top group, by its own chevron.
            window.TopTabs.PressAt(inTheChevron);
            window.UpdateLayout();
            Assert.False(window.TopGroupOpen);
            Assert.False(window.TopBody.IsVisible);
            Assert.False(window.TopSplitter.IsVisible);
            Assert.Equal(new GridLength(30, GridUnitType.Pixel), rows[TopRow].Height);
            Assert.Equal(new GridLength(0, GridUnitType.Pixel), rows[TopSplitterRow].Height);
            Assert.Equal(30, window.TopGroup.Bounds.Height);
            Assert.Equal(StripChevron.Down, window.TopTabs.Chevron);
            // Folded, the strip is still there to unfold it from.
            Assert.True(window.TopTabs.IsEffectivelyVisible);

            window.TopTabs.PressAt(inTheChevron);
            window.UpdateLayout();
            Assert.True(window.TopGroupOpen);
            Assert.True(window.TopBody.IsVisible);
            Assert.True(window.TopSplitter.IsVisible);
            Assert.Equal(new GridLength(250, GridUnitType.Pixel), rows[TopRow].Height);
            Assert.Equal(new GridLength(10, GridUnitType.Pixel), rows[TopSplitterRow].Height);
            Assert.Equal(StripChevron.Up, window.TopTabs.Chevron);

            // The report group, by its own.
            window.ReportTabs.PressAt(window.ReportTabs.Bounds.Width - 10);
            window.UpdateLayout();
            Assert.True(window.ReportGroupOpen);
            Assert.Equal(new GridLength(300, GridUnitType.Pixel), rows[ReportRow].Height);
            window.ReportTabs.PressAt(window.ReportTabs.Bounds.Width - 10);
            window.UpdateLayout();
            Assert.False(window.ReportGroupOpen);
            Assert.Equal(new GridLength(30, GridUnitType.Pixel), rows[ReportRow].Height);
            Assert.Equal(30, window.ReportGroup.Bounds.Height);

            // Folding one never moved the other.
            Assert.True(window.TopGroupOpen);
            window.Close();
            return Task.CompletedTask;
        });

    [Fact]
    public Task the_top_group_reopens_at_the_height_the_author_dragged_it_to() =>
        HeadlessShell.RunAsync(() =>
        {
            var window = Window();
            var rows = window.RightColumn.RowDefinitions;

            // The author drags the top group's grip down to 340 px.
            rows[TopRow].Height = new GridLength(340, GridUnitType.Pixel);
            window.UpdateLayout();

            window.SetTopGroupOpen(false);
            window.UpdateLayout();
            Assert.Equal(new GridLength(30, GridUnitType.Pixel), rows[TopRow].Height);

            window.SetTopGroupOpen(true);
            Assert.Equal(new GridLength(340, GridUnitType.Pixel), rows[TopRow].Height);
            window.Close();
            return Task.CompletedTask;
        });

    [Fact]
    public Task a_dragged_grip_leaves_the_work_tabs_and_an_open_group_their_least_heights() =>
        HeadlessShell.RunAsync(() =>
        {
            var window = Window();
            var rows = window.RightColumn.RowDefinitions;

            // The top group's grip dragged far past the work tabs: they keep 150 px.
            rows[TopRow].Height = new GridLength(5000, GridUnitType.Pixel);
            window.UpdateLayout();
            Assert.Equal(150, rows[WorkRow].ActualHeight);

            // Dragged up to nothing: an open group keeps its strip and 60 px of body.
            rows[TopRow].Height = new GridLength(1, GridUnitType.Pixel);
            window.UpdateLayout();
            Assert.Equal(90, rows[TopRow].ActualHeight);

            // Folded, the floor is the strip alone; open again, the floor is back.
            window.SetTopGroupOpen(false);
            window.UpdateLayout();
            Assert.Equal(30, rows[TopRow].ActualHeight);
            window.SetTopGroupOpen(true);
            rows[TopRow].Height = new GridLength(1, GridUnitType.Pixel);
            window.UpdateLayout();
            Assert.Equal(90, rows[TopRow].ActualHeight);

            // The report group's grip has the same two floors.
            window.SetReportGroupOpen(true);
            rows[ReportRow].Height = new GridLength(5000, GridUnitType.Pixel);
            window.UpdateLayout();
            Assert.Equal(150, rows[WorkRow].ActualHeight);
            rows[ReportRow].Height = new GridLength(1, GridUnitType.Pixel);
            window.UpdateLayout();
            Assert.Equal(90, rows[ReportRow].ActualHeight);
            window.Close();
            return Task.CompletedTask;
        });

    [Fact]
    public Task folding_the_top_group_saves_the_layout_and_asking_for_the_state_it_is_in_saves_nothing() =>
        HeadlessShell.RunAsync(async () =>
        {
            var window = Window();
            await window.OpenProjectAsync(BuiltStory("larder"));
            var saves = window.LayoutSaves;

            window.SetTopGroupOpen(true);
            Assert.Equal(saves, window.LayoutSaves);
            Assert.True(ShellState.Layout!.TopGroupOpen);

            window.SetTopGroupOpen(false);
            Assert.Equal(saves + 1, window.LayoutSaves);
            Assert.False(ShellState.Layout!.TopGroupOpen);

            window.SetTopGroupOpen(false);
            Assert.Equal(saves + 1, window.LayoutSaves);
            window.Close();
        });

    // ── The top group's two tabs ────────────────────────────────────────────

    [Fact]
    public Task showing_the_index_hides_the_project_list_and_leaves_the_fold_and_the_work_tab_alone() =>
        HeadlessShell.RunAsync(async () =>
        {
            var window = Window();
            await window.OpenProjectAsync(BuiltStory("larder"));
            var saves = window.LayoutSaves;
            var workTab = window.RightTabs.ActiveIndex;

            window.ShowTopTab(ShellWindow.TopTab.Index);

            Assert.Equal(ShellWindow.TopTab.Index, window.SelectedTopTab);
            Assert.Equal(1, window.TopTabs.ActiveIndex);
            Assert.True(window.IndexScroll.IsVisible);
            Assert.False(window.ProjectScroll.IsVisible);
            Assert.True(window.TopGroupOpen);
            // The Index is no work tab: the work tab and its pane did not move.
            Assert.Equal(workTab, window.RightTabs.ActiveIndex);
            Assert.True(window.PlayWeb.IsVisible);
            // Which of the two is showing is not part of the saved layout.
            Assert.Equal(saves, window.LayoutSaves);

            // On a folded group it changes the tab and leaves the group folded.
            window.SetTopGroupOpen(false);
            window.ShowTopTab(ShellWindow.TopTab.Project);
            Assert.False(window.TopGroupOpen);
            Assert.True(window.ProjectScroll.IsVisible);
            Assert.False(window.IndexScroll.IsVisible);

            Assert.Throws<ArgumentOutOfRangeException>(() => window.ShowTopTab((ShellWindow.TopTab)7));
            Assert.Equal(ShellWindow.TopTab.Project, window.SelectedTopTab);
            window.Close();
        });

    [Fact]
    public Task a_press_on_a_tab_of_the_folded_top_group_opens_it_on_that_tab() =>
        HeadlessShell.RunAsync(() =>
        {
            var window = Window();
            var onIndex = IndexTabX(window);
            window.TopTabs.PressAt(5);
            Assert.Equal(ShellWindow.TopTab.Project, window.SelectedTopTab);
            window.SetTopGroupOpen(false);
            window.UpdateLayout();

            window.TopTabs.PressAt(onIndex);

            Assert.True(window.TopGroupOpen);
            Assert.Equal(ShellWindow.TopTab.Index, window.SelectedTopTab);
            Assert.True(window.IndexScroll.IsVisible);
            Assert.Equal(new GridLength(250, GridUnitType.Pixel), window.RightColumn.RowDefinitions[TopRow].Height);
            window.Close();
            return Task.CompletedTask;
        });

    [Fact]
    public Task the_view_menus_project_and_index_item_folds_and_unfolds_the_top_group() =>
        HeadlessShell.RunAsync(() =>
        {
            var window = Window();
            var item = ViewItem(window, "Project and Index");
            // The item the left pane had is gone with the pane.
            Assert.DoesNotContain(
                NativeMenu.GetMenu(window)!.Items.OfType<NativeMenuItem>().Single(i => i.Header == "View")
                    .Menu!.Items.OfType<NativeMenuItem>(),
                i => i.Header == "Project Pane");

            ((INativeMenuItemExporterEventsImplBridge)item).RaiseClicked();
            Assert.False(window.TopGroupOpen);

            ((INativeMenuItemExporterEventsImplBridge)item).RaiseClicked();
            Assert.True(window.TopGroupOpen);
            window.Close();
            return Task.CompletedTask;
        });

    [Fact]
    public Task the_project_list_scrolls_inside_the_top_group_and_measures_no_infinite_height() =>
        HeadlessShell.RunAsync(async () =>
        {
            // A story folder with more files than the 220 px body shows: the list sits in a
            // scroll viewer, which measures it with no height limit. Returning that limit
            // back would take the window down.
            var story = BuiltStory("larder");
            for (var i = 0; i < 40; i++) File.WriteAllText(Path.Combine(story.Folder, $"note-{i:00}.txt"), "note");
            var window = Window();

            await window.OpenProjectAsync(story);
            window.UpdateLayout();

            Assert.True(window.ProjectPane.FileCount >= 41);
            Assert.Same(window.ProjectScroll, window.ProjectPane.GetVisualAncestors().OfType<ScrollViewer>().First());
            Assert.False(double.IsInfinity(window.ProjectPane.Bounds.Height));
            // Taller than the viewport it scrolls in, which is the group's body.
            Assert.True(window.ProjectPane.Bounds.Height > window.ProjectScroll.Bounds.Height);
            Assert.True(window.ProjectScroll.Bounds.Height <= 220);
            window.Close();
        });
}
