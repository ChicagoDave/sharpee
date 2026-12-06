// The window's report group (ADR-411 D2, D5, D6, D10): the strip and body at the bottom of
// the right column that hold Problems and, only while there is one, Game errors. It folds
// to its strip, and it opens by itself on the tab that has the news.
//
// THE TABS ARE DATA, DERIVED FROM WHAT THERE IS TO REPORT. Which tabs the strip shows and
// what each badge counts are worked out in one place (RefreshReportTabs) from the last
// check's records and the listed game errors, every time either changes. Nothing sets a
// tab or a badge piecemeal, so a tab cannot be shown empty and a redraw of one list cannot
// lose the other's count.
//
// WHO FOLDS IT. Between builds only the author does: the chevron folds and unfolds, and a
// click on a tab of a folded group opens it there. The shell only ever opens it
// (OpenReportGroupOn), on a check that finds problems and on a game error. Whether the
// group is open is not stored: a story opens with it folded (ADR-411 D11).
//
// Test run joins this strip, between Problems and Game errors, with the log that fills it.
//
// Public interface (internal, the route tests' seam): ReportTab, ReportTabsShown,
// SelectedReportTab, ReportGroupOpen, ReportBadge, SetReportGroupOpen, OpenReportGroupOn.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using Avalonia.Controls;

namespace PaneHost.Shell;

public partial class ShellWindow
{
    /// <summary>The report group's tabs, in strip order. A tab is in the strip only while it has something to hold.</summary>
    internal enum ReportTab
    {
        /// <summary>The last check's diagnostics. Always in the strip.</summary>
        Problems,

        /// <summary>The running story's errors. In the strip only while at least one is listed.</summary>
        GameErrors,
    }

    /// <summary>The right column's rows: the work tabs' panes, the report group's splitter, the report group.</summary>
    private const int WorkRow = 1, ReportSplitterRow = 2, ReportRow = 3;

    /// <summary>The least the work tabs' panes keep when the report group's splitter is dragged up.</summary>
    private const double MinimumWorkHeight = 120;

    /// <summary>The report group's height when open, before the author has dragged it: the layout mocks' 300 px.</summary>
    private const double DefaultReportHeight = 300;

    /// <summary>The report group's open height, kept through a fold and restored when it reopens.</summary>
    private double _reportHeight = DefaultReportHeight;

    /// <summary>The tabs in the strip now, in strip order.</summary>
    private IReadOnlyList<ReportTab> _reportTabs = new[] { ReportTab.Problems };

    /// <summary>The tab whose surface the body shows.</summary>
    private ReportTab _reportTab = ReportTab.Problems;

    /// <summary>The tabs the report group's strip shows now, in strip order.</summary>
    internal IReadOnlyList<ReportTab> ReportTabsShown => _reportTabs;

    /// <summary>The report tab whose surface the body shows.</summary>
    internal ReportTab SelectedReportTab => _reportTab;

    /// <summary>True while the report group shows its body; false while it is folded to its strip.</summary>
    internal bool ReportGroupOpen => ReportBody.IsVisible;

    /// <summary>The badge the strip draws on a report tab; 0 when the tab is not in the strip or draws none.</summary>
    /// <param name="tab">The report tab.</param>
    internal int ReportBadge(ReportTab tab)
    {
        var index = IndexOfReportTab(tab);
        return index < 0 ? 0 : ReportTabs.Badges.GetValueOrDefault(index);
    }

    /// <summary>A report tab's title on the strip, in sentence case (ADR-411 D6).</summary>
    private static string ReportTabTitle(ReportTab tab) => tab switch
    {
        ReportTab.Problems => "Problems",
        ReportTab.GameErrors => "Game errors",
        _ => throw new ArgumentOutOfRangeException(nameof(tab), tab, "not a report tab."),
    };

    /// <summary>What a report tab holds now: its badge, and for Game errors whether it is in the strip at all.</summary>
    private int ReportCount(ReportTab tab) => tab switch
    {
        ReportTab.Problems => _composeRun?.Records.Count ?? 0,
        ReportTab.GameErrors => GameErrors.ErrorCount,
        _ => throw new ArgumentOutOfRangeException(nameof(tab), tab, "not a report tab."),
    };

    /// <summary>A report tab's position in the strip, or -1 when it is not there.</summary>
    private int IndexOfReportTab(ReportTab tab)
    {
        for (var i = 0; i < _reportTabs.Count; i++)
            if (_reportTabs[i] == tab) return i;
        return -1;
    }

    /// <summary>
    /// Wires the strip to the group and puts the group in its starting state: folded, with
    /// Problems its only tab.
    /// </summary>
    private void WireReportGroup()
    {
        // A click on a tab is the author asking to read it, so it also unfolds a folded group.
        ReportTabs.Selected += index => OpenReportGroupOn(_reportTabs[index]);
        ReportTabs.ChevronPressed += () => SetReportGroupOpen(!ReportGroupOpen);
        ReportTabs.Chevron = StripChevron.Up;
        RightColumn.RowDefinitions[WorkRow].MinHeight = MinimumWorkHeight;
        RightColumn.RowDefinitions[ReportRow].MinHeight = GroupFoldRules.StripHeight;
        RefreshReportTabs();
    }

    /// <summary>
    /// Unfolds the report group to the height it last had, or folds it to its strip. The
    /// row and its splitter's row move together, so the grip is never live over a folded
    /// group, and the height the group reopens at is never the folded one (GroupFoldRules).
    /// The chevron points the way the body will go next: down while open, up while folded.
    /// </summary>
    /// <param name="open">true to show the body, false to fold to the strip.</param>
    internal void SetReportGroupOpen(bool open)
    {
        if (open == ReportGroupOpen) return;

        var rows = RightColumn.RowDefinitions;
        var fold = GroupFoldRules.For(open, _reportHeight, rows[ReportRow].ActualHeight);
        _reportHeight = fold.RememberedHeight;

        ReportBody.IsVisible = open;
        ReportSplitter.IsVisible = open;
        rows[ReportRow].MinHeight = open ? GroupFoldRules.MinimumOpenHeight : GroupFoldRules.StripHeight;
        rows[ReportRow].Height = new GridLength(fold.GroupHeight, GridUnitType.Pixel);
        rows[ReportSplitterRow].Height = new GridLength(fold.SplitterHeight, GridUnitType.Pixel);
        ReportTabs.Chevron = open ? StripChevron.Down : StripChevron.Up;
        _log.Line($"report group: {(open ? $"open at {_reportHeight:0}px on {ReportTabTitle(_reportTab)}" : "folded")}");
    }

    /// <summary>
    /// Opens the report group on one tab: the tab with the news (ADR-411 D10), or the one
    /// the author clicked. A group already open on another tab changes to this one. The
    /// selected work tab is not touched.
    /// </summary>
    /// <param name="tab">The tab to show; it must be in the strip.</param>
    /// <exception cref="InvalidOperationException">The strip does not show <paramref name="tab"/>: there is nothing in it to open on.</exception>
    internal void OpenReportGroupOn(ReportTab tab)
    {
        if (IndexOfReportTab(tab) < 0)
            throw new InvalidOperationException($"the report group has no {ReportTabTitle(tab)} tab to open on.");

        SelectReportTab(tab);
        SetReportGroupOpen(true);
    }

    /// <summary>Shows one report tab's surface and hides the other's, and marks it active on the strip.</summary>
    /// <param name="tab">The tab to show; the caller has checked it is in the strip.</param>
    private void SelectReportTab(ReportTab tab)
    {
        _reportTab = tab;
        ReportTabs.ActiveIndex = IndexOfReportTab(tab);
        ProblemsScroll.IsVisible = tab == ReportTab.Problems;
        GameErrorsPane.IsVisible = tab == ReportTab.GameErrors;
    }

    /// <summary>
    /// Works the strip out again from what there is to report: Problems always, Game errors
    /// only while an error is listed, each badge its tab's count. When the selected tab has
    /// left the strip the selection falls to Problems. The group's fold is not changed.
    /// </summary>
    private void RefreshReportTabs()
    {
        var tabs = new List<ReportTab> { ReportTab.Problems };
        if (ReportCount(ReportTab.GameErrors) > 0) tabs.Add(ReportTab.GameErrors);
        _reportTabs = tabs;

        var badges = new Dictionary<int, int>();
        for (var i = 0; i < tabs.Count; i++) badges[i] = ReportCount(tabs[i]);
        ReportTabs.Tabs = tabs.Select(ReportTabTitle).ToArray();
        ReportTabs.Badges = badges;

        SelectReportTab(tabs.Contains(_reportTab) ? _reportTab : ReportTab.Problems);
        ReportTabs.InvalidateVisual();
    }
}
