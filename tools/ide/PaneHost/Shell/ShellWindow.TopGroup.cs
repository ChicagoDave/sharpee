// The window's top group (ADR-411 D2): the project list and the Index as two tabs on one
// strip at the top of the right column. It folds to that strip.
//
// WHO FOLDS IT. Only the author: the strip's chevron and View ▸ Project and Index fold and
// unfold it, and a click on a tab of a folded group opens it on that tab. Whether it is
// open is part of the saved layout and is replayed for the story it was saved with; any
// other story opens with it open (ADR-411 D11; ShellWindow.Layout.cs).
//
// Which of the two tabs is showing is not saved: a window starts on Project.
//
// Public interface (internal, the route tests' seam): TopTab, SelectedTopTab, TopGroupOpen,
// SetTopGroupOpen, ShowTopTab.
// Owner context: tools/ide — the Avalonia desktop head's shell.

namespace PaneHost.Shell;

public partial class ShellWindow
{
    /// <summary>The top group's tabs, in strip order. The strip's titles are these names.</summary>
    internal enum TopTab
    {
        /// <summary>The story folder's files, in typed groups (ProjectPaneView).</summary>
        Project,

        /// <summary>What the story declares, from the last clean check (IndexPaneView).</summary>
        Index,
    }

    /// <summary>The top group's height when open, before the author has dragged it: the layout mocks' 250 px.</summary>
    private const double DefaultTopHeight = 250;

    /// <summary>The top group's open height, kept through a fold and restored when it reopens.</summary>
    private double _topHeight = DefaultTopHeight;

    /// <summary>The tab whose surface the top group's body shows.</summary>
    private TopTab _topTab = TopTab.Project;

    /// <summary>The top group's tab whose surface the body shows.</summary>
    internal TopTab SelectedTopTab => _topTab;

    /// <summary>True while the top group shows its body; false while it is folded to its strip.</summary>
    internal bool TopGroupOpen => TopBody.IsVisible;

    /// <summary>The top group as the column's grid holds it. Its chevron points up while open: a fold takes the body up into the strip.</summary>
    private ColumnGroup TopColumnGroup =>
        new(TopRow, TopSplitterRow, TopBody, TopSplitter, TopTabs, StripChevron.Up, StripChevron.Down);

    /// <summary>Wires the strip to the group and puts the group in its starting state: open, on Project.</summary>
    private void WireTopGroup()
    {
        TopTabs.Tabs = Enum.GetNames<TopTab>();
        // A click on a tab is the author asking to read it, so it also unfolds a folded group.
        TopTabs.Selected += index =>
        {
            ShowTopTab((TopTab)index);
            SetTopGroupOpen(true);
        };
        TopTabs.ChevronPressed += () => SetTopGroupOpen(!TopGroupOpen);
        TopTabs.Chevron = TopColumnGroup.ChevronWhenOpen;
        RightColumn.RowDefinitions[TopRow].MinHeight = GroupFoldRules.MinimumOpenHeight;
        ShowTopTab(TopTab.Project);
    }

    /// <summary>
    /// Unfolds the top group to the height it last had, or folds it to its strip, and saves
    /// the layout with the new fold. Asking for the state it is already in does nothing and
    /// saves nothing.
    /// </summary>
    /// <param name="open">true to show the body, false to fold to the strip.</param>
    internal void SetTopGroupOpen(bool open)
    {
        if (open == TopGroupOpen) return;

        _topHeight = FoldGroup(TopColumnGroup, open, _topHeight);
        _log.Line($"top group: {(open ? $"open at {_topHeight:0}px on {_topTab}" : "folded")}");
        PersistLayout();
    }

    /// <summary>Shows one of the top group's two surfaces and marks its tab active. The fold is not changed.</summary>
    /// <param name="tab">The tab to show.</param>
    /// <exception cref="ArgumentOutOfRangeException"><paramref name="tab"/> is not one of the group's tabs.</exception>
    internal void ShowTopTab(TopTab tab)
    {
        if (!Enum.IsDefined(tab))
            throw new ArgumentOutOfRangeException(nameof(tab), tab, "not one of the top group's tabs.");

        _topTab = tab;
        TopTabs.ActiveIndex = (int)tab;
        ProjectScroll.IsVisible = tab == TopTab.Project;
        IndexScroll.IsVisible = tab == TopTab.Index;
    }
}
