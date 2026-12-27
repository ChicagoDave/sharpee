// The report group on the real window under headless Avalonia (ADR-411 D2, D5, D10; AC-5 and
// AC-7's problems, game-error and clean-check cases): it sits under the work tabs where the
// bottom panel's lists used to be, folds to its strip, shows the problem count while folded,
// and opens by itself on the tab that has the news without moving the work tab.
//
// STUB JUSTIFICATION (rule 13a): the pane door is RecordingPaneDoor, scaffolding for
// LoopbackPaneDoor and the web engine. Past the door everything is real: the window's grid
// rows read back after layout, the strip's own press handling, and for the check cases the
// real vendored toolchain (SHARPEE_IDE_TOOLCHAIN) composing a scratch copy of
// test-stories/scullery. The Game errors tab's real page is the `--app-exit-state` run,
// judged by tools/ide/check-real-pages.sh.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using Avalonia.Controls;
using Avalonia.Threading;
using PaneHost.Hosting;
using PaneHost.Shell;

namespace PaneHost.Tests;

[Collection(AppStateCollection.Name)]
public sealed class ReportGroupRouteTests : IDisposable
{
    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "report-group-" + Guid.NewGuid().ToString("N"));

    public ReportGroupRouteTests()
    {
        Directory.CreateDirectory(_scratch);
        ShellState.DirectoryOverride = Path.Combine(_scratch, "state");
    }

    public void Dispose()
    {
        ShellState.DirectoryOverride = null;
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    /// <summary>
    /// Three of the right column's five rows, as ShellWindow.axaml lays them out: the top
    /// group and its splitter are rows 0 and 1, then the work tabs, the report group's
    /// splitter and the report group.
    /// </summary>
    private const int WorkRow = 2, SplitterRow = 3, ReportRow = 4;

    /// <summary>The strip with no game error: the two tabs that are always there (ADR-411 AC-6).</summary>
    private static readonly ShellWindow.ReportTab[] ProblemsOnly = { ShellWindow.ReportTab.Problems, ShellWindow.ReportTab.TestRun };

    private static readonly ShellWindow.ReportTab[] ProblemsAndGameErrors =
        { ShellWindow.ReportTab.Problems, ShellWindow.ReportTab.TestRun, ShellWindow.ReportTab.GameErrors };

    /// <summary>A thing placed in a room the story does not have: the check reports it, at its last line.</summary>
    private const string BrokenEdit = "\ncreate the jug\n  a thing\n  in the Nowhere\n";

    private ShellWindow Window()
    {
        var window = new ShellWindow(new RecordingPaneDoor(), Path.Combine(_scratch, "app-data"), runStartup: false);
        window.Show();
        window.UpdateLayout();
        return window;
    }

    private static RowDefinitions RightColumnRows(ShellWindow window) =>
        window.FindControl<Grid>("RightColumn")!.RowDefinitions;

    private static async Task Settle()
    {
        for (var i = 0; i < 3; i++)
            await Dispatcher.UIThread.InvokeAsync(() => { }, DispatcherPriority.Background);
    }

    /// <summary>
    /// Runs <paramref name="body"/> with the real vendored toolchain as the host
    /// (SHARPEE_IDE_TOOLCHAIN), putting the previous host back afterwards.
    /// </summary>
    private static async Task WithToolchain(Func<Task> body)
    {
        var previous = HostServices.Current;
        HostServices.Current = new NativeHostServices(CapabilityPaths.ToolchainRoot);
        try { await body(); }
        finally { HostServices.Current = previous; }
    }

    /// <summary>An unbuilt scratch copy of test-stories/scullery's story file.</summary>
    private StoryProject Scullery()
    {
        var folder = Path.Combine(_scratch, "scullery");
        Directory.CreateDirectory(folder);
        File.Copy(Path.Combine(RepoPaths.RepoRoot, "test-stories", "scullery", "scullery.story"),
            Path.Combine(folder, "scullery.story"));
        return StoryProject.Resolve(Path.Combine(folder, "scullery.story"))!;
    }

    /// <summary>A game error as the Play page's hook would post it, with no bundle to resolve its frames against.</summary>
    private PlayConsoleError GameError(string text = "RoomIds is not defined") =>
        PlayErrorSymbolicator.Symbolicate(text, Path.Combine(_scratch, "no-bundle"));

    // ── Where it is, and what is gone ───────────────────────────────────────

    [Fact]
    public Task the_report_group_starts_folded_under_the_work_tabs_with_problems_and_test_run_its_two_tabs() =>
        HeadlessShell.RunAsync(() =>
        {
            var window = Window();
            var column = window.FindControl<Grid>("RightColumn")!;

            // It is the last row of the right column, under the work tabs and their panes.
            Assert.Same(column, window.ReportGroup.Parent);
            Assert.Equal(ReportRow, Grid.GetRow(window.ReportGroup));
            Assert.Equal(WorkRow, Grid.GetRow(window.WorkGroup));
            Assert.Same(window.WorkGroup, window.RightTabs.Parent);
            Assert.Same(window.ReportGroup, window.ReportTabs.Parent);

            Assert.Equal(ProblemsOnly, window.ReportTabsShown);
            Assert.Equal(new[] { "Problems", "Test run" }, window.ReportTabs.Tabs);
            Assert.Equal(ShellWindow.ReportTab.Problems, window.SelectedReportTab);
            Assert.Equal(0, window.ReportBadge(ShellWindow.ReportTab.Problems));

            // Folded: the row is the strip's 30 px, the splitter's row is nothing, the body is hidden.
            Assert.False(window.ReportGroupOpen);
            Assert.False(window.ReportBody.IsVisible);
            Assert.False(window.ReportSplitter.IsVisible);
            Assert.Equal(new GridLength(30, GridUnitType.Pixel), column.RowDefinitions[ReportRow].Height);
            Assert.Equal(new GridLength(0, GridUnitType.Pixel), column.RowDefinitions[SplitterRow].Height);
            Assert.Equal(StripChevron.Up, window.ReportTabs.Chevron);
            window.Close();
            return Task.CompletedTask;
        });

    [Fact]
    public Task there_is_no_bottom_panel_no_log_tab_and_no_diagnosis_tab() =>
        HeadlessShell.RunAsync(() =>
        {
            var window = Window();

            foreach (var gone in new[] { "BottomPanel", "BottomTabs", "BottomText", "BottomSplitter", "BottomToggle", "DiagnosisPane" })
                Assert.Null(window.FindControl<Control>(gone));
            Assert.Equal(
                new[] { "Play", "Tests", "World", "Phrases", "Language", "Build", "Docs", "Publish" },
                window.RightTabs.Tabs);
            // The editor's column holds the tab bar and the editor, and nothing under them.
            var editorColumn = window.FindControl<Grid>("EditorColumn")!;
            Assert.Equal(2, editorColumn.RowDefinitions.Count);
            Assert.Equal(2, editorColumn.Children.Count);
            window.Close();
            return Task.CompletedTask;
        });

    // ── Folding and unfolding ───────────────────────────────────────────────

    [Fact]
    public Task the_author_folds_and_unfolds_it_and_it_reopens_at_the_height_it_was_dragged_to() =>
        HeadlessShell.RunAsync(() =>
        {
            var window = Window();
            var rows = RightColumnRows(window);

            window.SetReportGroupOpen(true);
            window.UpdateLayout();
            Assert.True(window.ReportGroupOpen);
            Assert.True(window.ReportBody.IsVisible);
            Assert.True(window.ReportSplitter.IsVisible);
            Assert.Equal(new GridLength(300, GridUnitType.Pixel), rows[ReportRow].Height);
            Assert.Equal(new GridLength(10, GridUnitType.Pixel), rows[SplitterRow].Height);
            Assert.Equal(StripChevron.Down, window.ReportTabs.Chevron);

            // The author drags the splitter: the row is what a drag sets.
            rows[ReportRow].Height = new GridLength(380, GridUnitType.Pixel);
            window.UpdateLayout();

            window.SetReportGroupOpen(false);
            window.UpdateLayout();
            Assert.False(window.ReportGroupOpen);
            Assert.False(window.ReportBody.IsVisible);
            Assert.False(window.ReportSplitter.IsVisible);
            Assert.Equal(new GridLength(30, GridUnitType.Pixel), rows[ReportRow].Height);
            Assert.Equal(new GridLength(0, GridUnitType.Pixel), rows[SplitterRow].Height);
            Assert.Equal(StripChevron.Up, window.ReportTabs.Chevron);

            window.SetReportGroupOpen(true);
            Assert.Equal(new GridLength(380, GridUnitType.Pixel), rows[ReportRow].Height);
            window.Close();
            return Task.CompletedTask;
        });

    [Fact]
    public Task a_press_on_the_strips_chevron_unfolds_the_group_and_another_folds_it() =>
        HeadlessShell.RunAsync(() =>
        {
            var window = Window();
            var strip = window.ReportTabs;
            Assert.True(strip.Bounds.Width > TabStripView.ChevronZone, "the strip was laid out");
            var inTheChevron = strip.Bounds.Width - TabStripView.ChevronZone / 2;

            strip.PressAt(inTheChevron);
            Assert.True(window.ReportGroupOpen);

            strip.PressAt(inTheChevron);
            Assert.False(window.ReportGroupOpen);
            // The press was the chevron's, not a tab's: the selection did not move.
            Assert.Equal(ShellWindow.ReportTab.Problems, window.SelectedReportTab);
            window.Close();
            return Task.CompletedTask;
        });

    [Fact]
    public Task a_press_on_a_tab_of_the_folded_group_opens_it_on_that_tab() =>
        HeadlessShell.RunAsync(() =>
        {
            var window = Window();
            window.AddPlayError(GameError());
            window.SetReportGroupOpen(false);
            window.UpdateLayout();
            Assert.Equal(ShellWindow.ReportTab.GameErrors, window.SelectedReportTab);

            // The first tab starts at the strip's left edge: a press 5 px in is on Problems.
            window.ReportTabs.PressAt(5);

            Assert.True(window.ReportGroupOpen);
            Assert.Equal(ShellWindow.ReportTab.Problems, window.SelectedReportTab);
            Assert.Equal(0, window.ReportTabs.ActiveIndex);
            Assert.True(window.ProblemsScroll.IsVisible);
            Assert.False(window.GameErrorsPane.IsVisible);
            window.Close();
            return Task.CompletedTask;
        });

    [Fact]
    public Task a_press_at_a_strips_right_edge_is_the_chevrons_only_while_one_is_drawn() =>
        HeadlessShell.RunAsync(() =>
        {
            // A strip of its own, one short tab wide, so its right edge is known to be empty.
            // (The window's work strip is no use here: under the headless font its eight tabs
            // run past its width, and the edge is a tab.)
            var strip = new TabStripView { Tabs = new[] { "One" } };
            var host = new Window { Width = 400, Height = 60, Content = strip };
            host.Show();
            host.UpdateLayout();
            Assert.True(strip.Bounds.Width >= 300, $"the strip was laid out {strip.Bounds.Width} wide");
            var chevronPresses = 0;
            var selections = new List<int>();
            strip.ChevronPressed += () => chevronPresses++;
            strip.Selected += selections.Add;
            var atTheEdge = strip.Bounds.Width - 1;

            // No chevron drawn: the edge is nobody's, and the press does nothing.
            Assert.Equal(StripChevron.None, strip.Chevron);
            strip.PressAt(atTheEdge);
            Assert.Equal(0, chevronPresses);
            Assert.Empty(selections);

            // A chevron drawn: the same press is the chevron's, and selects no tab.
            strip.Chevron = StripChevron.Down;
            strip.PressAt(atTheEdge);
            Assert.Equal(1, chevronPresses);
            Assert.Empty(selections);

            // A press on the tab is still the tab's.
            strip.PressAt(5);
            Assert.Equal(new[] { 0 }, selections);
            Assert.Equal(1, chevronPresses);
            host.Close();
            return Task.CompletedTask;
        });

    [Fact]
    public Task the_work_tabs_strip_draws_no_chevron() =>
        HeadlessShell.RunAsync(() =>
        {
            var window = Window();
            // The work tabs fold nothing; the strips of the two groups that fold carry the
            // control, each pointing the way its body goes next: the open top group's up,
            // the folded report group's up.
            Assert.Equal(StripChevron.None, window.RightTabs.Chevron);
            Assert.Equal(StripChevron.Up, window.TopTabs.Chevron);
            Assert.Equal(StripChevron.Up, window.ReportTabs.Chevron);
            window.Close();
            return Task.CompletedTask;
        });

    [Fact]
    public Task news_arriving_at_an_open_group_leaves_it_at_the_height_the_author_dragged_it_to() =>
        HeadlessShell.RunAsync(async () =>
        {
            var window = Window();
            var rows = RightColumnRows(window);
            window.SetReportGroupOpen(true);
            rows[ReportRow].Height = new GridLength(380, GridUnitType.Pixel);
            window.UpdateLayout();

            // Opening an open group again is not an unfold: it must not put the remembered
            // 300 px back over what the author dragged to.
            window.AddPlayError(GameError());
            await Settle();
            Assert.Equal(ShellWindow.ReportTab.GameErrors, window.SelectedReportTab);
            Assert.Equal(new GridLength(380, GridUnitType.Pixel), rows[ReportRow].Height);

            window.OpenReportGroupOn(ShellWindow.ReportTab.Problems);
            Assert.Equal(ShellWindow.ReportTab.Problems, window.SelectedReportTab);
            Assert.Equal(new GridLength(380, GridUnitType.Pixel), rows[ReportRow].Height);
            Assert.Equal(new GridLength(10, GridUnitType.Pixel), rows[SplitterRow].Height);
            window.Close();
        });

    // ── Jumps into the source band the line they land on (AC-12 correction C-2) ──

    [Fact]
    public Task an_index_row_opens_its_declaration_and_bands_the_line_and_another_file_takes_the_band_away() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var window = Window();
            await window.OpenProjectAsync(Scullery());
            await window.ComposeAsync();
            Assert.Equal("gate-clean", window.BuildPill.Text);
            var editor = window.Editor;
            var spans = window.IndexPane.RowSpans;

            // A row whose declaration is not on the line the caret already sits on.
            var row = spans.ToList().FindIndex(s => s is { Line: > 1 });
            Assert.True(row >= 0, "the Index lists no declaration below the first line");
            var span = spans[row]!.Value;
            editor.CaretOffset = 0;
            Assert.Null(window.Revealed.Line);

            Assert.True(window.IndexPane.ActivateRow(row));
            await Settle();
            Assert.Equal(span.Line, editor.Document.GetLineByOffset(editor.CaretOffset).LineNumber);
            Assert.Equal(span.Line, window.Revealed.Line);
            Assert.Same(editor.Document, window.Revealed.Document);

            // A header and a row the list does not have open nothing and leave the band where it is.
            var header = spans.ToList().FindIndex(s => s is null);
            Assert.True(header >= 0, "the Index has no header row");
            Assert.False(window.IndexPane.ActivateRow(header));
            Assert.False(window.IndexPane.ActivateRow(-1));
            Assert.False(window.IndexPane.ActivateRow(spans.Count));
            await Settle();
            Assert.Equal(span.Line, window.Revealed.Line);

            // Another file in the editor: the band belonged to the document that left.
            var notes = Path.Combine(_scratch, "notes.txt");
            await File.WriteAllTextAsync(notes, "one\ntwo\nthree\n");
            await window.OpenAsync(notes);
            Assert.NotSame(window.Revealed.Document, editor.Document);
            Assert.Null(window.Revealed.Line);
            Assert.Null(window.Revealed.Document);
            window.Close();
        }));

    [Fact]
    public Task a_problem_with_no_range_lands_on_its_line_and_bands_it() =>
        HeadlessShell.RunAsync(async () =>
        {
            var window = Window();
            var scullery = Scullery();
            await window.OpenProjectAsync(scullery);
            var editor = window.Editor;
            editor.CaretOffset = 0;

            await window.RevealRecordAsync(new PaneHost.Protocol.ComposeDiagnosticRecord
            {
                Severity = Enum.GetValues<PaneHost.Protocol.ComposeSeverity>()[0],
                Code = "story.config",
                Message = "A record with a line and no range.",
                File = scullery.StoryFile,
                Line = 4,
            });

            Assert.Equal(4, editor.TextArea.Caret.Line);
            Assert.Equal(1, editor.TextArea.Caret.Column);
            Assert.Equal(string.Empty, editor.SelectedText);
            Assert.Equal(4, window.Revealed.Line);
            window.Close();
        });

    // ── Opening on the news (D10) ───────────────────────────────────────────

    [Fact]
    public Task a_check_that_finds_problems_lists_them_and_opens_the_group_without_moving_the_work_tab() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var window = Window();
            await window.OpenProjectAsync(Scullery());
            window.RightTabs.ActiveIndex = (int)ShellWindow.RightTab.World;
            await window.ShowRightTabAsync(ShellWindow.RightTab.World);
            Assert.False(window.ReportGroupOpen);
            var clean = window.Editor.Document.Text;
            window.Editor.Document.Insert(window.Editor.Document.TextLength, BrokenEdit);
            var brokenLine = window.Editor.Document.LineCount - 1;
            Assert.Equal("  in the Nowhere", window.Editor.Document.GetText(window.Editor.Document.GetLineByNumber(brokenLine)));

            await window.ComposeAsync();

            // The Problems tab holds the check's records, one row each, and the badge is their count.
            Assert.Equal("gate errors", window.BuildPill.Text);
            var problems = window.ProblemRows;
            Assert.NotEmpty(problems);
            Assert.Equal(problems.Count, window.ProblemsList.Children.Count);
            Assert.Equal(problems.Count, window.ReportBadge(ShellWindow.ReportTab.Problems));
            Assert.Contains(problems, record => record.Line == brokenLine);

            // The group opened on Problems (D10), and World is still the work tab in view (AC-5).
            Assert.True(window.ReportGroupOpen);
            Assert.Equal(ShellWindow.ReportTab.Problems, window.SelectedReportTab);
            Assert.True(window.ProblemsScroll.IsVisible);
            Assert.Equal((int)ShellWindow.RightTab.World, window.RightTabs.ActiveIndex);
            Assert.True(window.FindControl<Grid>("WorldPane")!.IsVisible);

            // The same click to the line: a row's double-tap puts the editor on its record.
            var row = problems.ToList().FindIndex(record => record.Line == brokenLine);
            window.Editor.TextArea.Caret.Line = 1;
            await window.ActivateProblemAsync(row);
            Assert.Equal(brokenLine, window.Editor.Document.GetLineByOffset(window.Editor.SelectionStart).LineNumber);
            Assert.Equal(brokenLine, window.Revealed.Line);

            // Folded by the author, the strip still shows the count.
            window.SetReportGroupOpen(false);
            Assert.False(window.ReportGroupOpen);
            Assert.Equal(problems.Count, window.ReportTabs.Badges[0]);

            // A clean check then empties the list and opens nothing.
            window.Editor.Document.Text = clean;
            await window.ComposeAsync();
            Assert.Equal("gate-clean", window.BuildPill.Text);
            Assert.Empty(window.ProblemRows);
            Assert.Equal(0, window.ReportBadge(ShellWindow.ReportTab.Problems));
            Assert.False(window.ReportGroupOpen);
            window.Close();
        }));

    [Fact]
    public Task a_check_that_finds_problems_changes_a_group_open_on_game_errors_to_problems() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var window = Window();
            await window.OpenProjectAsync(Scullery());
            window.AddPlayError(GameError());
            await Settle();
            Assert.True(window.ReportGroupOpen);
            Assert.Equal(ShellWindow.ReportTab.GameErrors, window.SelectedReportTab);
            // Problems, Test run, Game errors: the third tab.
            Assert.Equal(2, window.ReportTabs.ActiveIndex);
            Assert.False(window.ProblemsScroll.IsVisible);
            window.Editor.Document.Insert(window.Editor.Document.TextLength, BrokenEdit);

            await window.ComposeAsync();

            // The group goes to the tab with the news (D10); the game error keeps its tab.
            Assert.Equal("gate errors", window.BuildPill.Text);
            Assert.True(window.ReportGroupOpen);
            Assert.Equal(ShellWindow.ReportTab.Problems, window.SelectedReportTab);
            Assert.Equal(0, window.ReportTabs.ActiveIndex);
            Assert.True(window.ProblemsScroll.IsVisible);
            Assert.False(window.GameErrorsPane.IsVisible);
            Assert.Equal(ProblemsAndGameErrors, window.ReportTabsShown);
            Assert.Equal(1, window.ReportBadge(ShellWindow.ReportTab.GameErrors));
            window.Close();
        }));

    [Fact]
    public Task a_clean_check_opens_nothing_and_folds_nothing() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var window = Window();
            await window.OpenProjectAsync(Scullery());

            await window.ComposeAsync();
            Assert.Equal("gate-clean", window.BuildPill.Text);
            Assert.False(window.ReportGroupOpen);

            // Between builds nothing folds the group but the author: open, it stays open
            // through a clean check.
            window.SetReportGroupOpen(true);
            await window.ComposeAsync();
            Assert.Equal("gate-clean", window.BuildPill.Text);
            Assert.True(window.ReportGroupOpen);
            window.Close();
        }));

    [Fact]
    public Task a_game_error_opens_the_folded_group_on_game_errors() =>
        HeadlessShell.RunAsync(async () =>
        {
            var window = Window();
            await window.ShowRightTabAsync(ShellWindow.RightTab.Build);
            Assert.False(window.ReportGroupOpen);

            window.AddPlayError(GameError());
            await Settle();

            Assert.True(window.ReportGroupOpen);
            Assert.Equal(ProblemsAndGameErrors, window.ReportTabsShown);
            Assert.Equal(ShellWindow.ReportTab.GameErrors, window.SelectedReportTab);
            Assert.True(window.GameErrorsPane.IsVisible);
            Assert.False(window.ProblemsScroll.IsVisible);
            Assert.True(window.BuildLog.IsVisible, "the work tab did not move");
            window.Close();
        });

    [Fact]
    public Task a_game_error_changes_a_group_open_on_problems_to_game_errors() =>
        HeadlessShell.RunAsync(async () =>
        {
            var window = Window();
            window.OpenReportGroupOn(ShellWindow.ReportTab.Problems);
            Assert.True(window.ReportGroupOpen);
            Assert.True(window.ProblemsScroll.IsVisible);

            window.AddPlayError(GameError());
            await Settle();

            Assert.True(window.ReportGroupOpen);
            Assert.Equal(ShellWindow.ReportTab.GameErrors, window.SelectedReportTab);
            // Problems, Test run, Game errors: the third tab.
            Assert.Equal(2, window.ReportTabs.ActiveIndex);
            Assert.True(window.GameErrorsPane.IsVisible);
            Assert.False(window.ProblemsScroll.IsVisible);
            window.Close();
        });

    [Fact]
    public Task opening_on_a_tab_the_strip_does_not_show_is_refused_and_changes_nothing() =>
        HeadlessShell.RunAsync(() =>
        {
            var window = Window();

            var refused = Assert.Throws<InvalidOperationException>(
                () => window.OpenReportGroupOn(ShellWindow.ReportTab.GameErrors));

            Assert.Contains("Game errors", refused.Message);
            Assert.False(window.ReportGroupOpen);
            Assert.Equal(ProblemsOnly, window.ReportTabsShown);
            Assert.Equal(ShellWindow.ReportTab.Problems, window.SelectedReportTab);
            window.Close();
            return Task.CompletedTask;
        });

    // ── Command output ──────────────────────────────────────────────────────

    [Fact]
    public Task a_toolchain_command_opens_no_group_and_its_output_is_in_the_build_tab() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var window = Window();
            await window.OpenProjectAsync(Scullery());

            await window.BuildAsync();

            // The bottom panel used to open for every command, to show its Log tab. The
            // output is the Build tab's now, and a command with nothing to report leaves
            // the report group folded. (A build whose check finds problems opens it on
            // Problems; that is BuildResetRouteTests'.)
            Assert.Equal("built", window.BuildPill.Text);
            Assert.Contains("$ sharpee build", window.BuildLog.Text);
            Assert.Contains("— build exited 0", window.BuildLog.Text);
            Assert.False(window.ReportGroupOpen);
            window.Close();
        }));
}
