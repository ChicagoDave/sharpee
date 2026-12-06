// The right column's grid, shared by its groups (ADR-411 D2): which row is whose, and the
// one place a fold is bound to that grid.
//
// The column is five rows, top to bottom: the top group (Project and Index), its splitter,
// the work tabs, the report group's splitter, the report group. The top and report groups
// fold to their strips; the work tabs take what is left and never fold.
//
// ONE BINDING FOR BOTH FOLDS. What a fold does to a group's rows is GroupFoldRules'
// arithmetic; writing the answer to the live grid is FoldGroup, here, for the top group
// (ShellWindow.TopGroup.cs) and the report group (ShellWindow.ReportGroup.cs) alike. The
// two differ only in which rows they are and which way their chevrons point.
//
// Public interface: none beyond ShellWindow.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using Avalonia.Controls;

namespace PaneHost.Shell;

public partial class ShellWindow
{
    /// <summary>The right column's rows, top to bottom.</summary>
    private const int TopRow = 0, TopSplitterRow = 1, WorkRow = 2, ReportSplitterRow = 3, ReportRow = 4;

    /// <summary>The least the work tabs keep, strip and pane together, when a group's splitter is dragged toward them.</summary>
    private const double MinimumWorkHeight = 150;

    /// <summary>One foldable group of the right column, as the column's grid holds it.</summary>
    /// <param name="Row">The group's own row: its strip and its body.</param>
    /// <param name="SplitterRow">The row of the splitter between the group and the work tabs.</param>
    /// <param name="Body">What the strip folds away.</param>
    /// <param name="Splitter">The grip in <paramref name="SplitterRow"/>.</param>
    /// <param name="Strip">The group's tab strip, which draws the fold chevron.</param>
    /// <param name="ChevronWhenOpen">The chevron while the body shows: the way a fold takes it.</param>
    /// <param name="ChevronWhenFolded">The chevron while folded: the way an unfold brings it back.</param>
    private readonly record struct ColumnGroup(
        int Row,
        int SplitterRow,
        Control Body,
        GridSplitter Splitter,
        TabStripView Strip,
        StripChevron ChevronWhenOpen,
        StripChevron ChevronWhenFolded);

    /// <summary>Wires the column's groups and gives the work tabs their floor.</summary>
    private void WireRightColumn()
    {
        RightColumn.RowDefinitions[WorkRow].MinHeight = MinimumWorkHeight;
        WireTopGroup();
        WireReportGroup();
    }

    /// <summary>
    /// Folds a group to its strip or unfolds it to the height it last had. The group's row
    /// and its splitter's row move together, so the grip is never live over a folded group,
    /// and the height the group reopens at is never the folded one (GroupFoldRules).
    /// </summary>
    /// <param name="group">The group to fold or unfold.</param>
    /// <param name="open">true to show the body, false to fold to the strip.</param>
    /// <param name="rememberedHeight">The open height carried from the last time it was open.</param>
    /// <returns>The height the next unfold should use.</returns>
    private double FoldGroup(ColumnGroup group, bool open, double rememberedHeight)
    {
        var rows = RightColumn.RowDefinitions;
        var fold = GroupFoldRules.For(open, rememberedHeight, rows[group.Row].ActualHeight);

        group.Body.IsVisible = open;
        group.Splitter.IsVisible = open;
        rows[group.Row].MinHeight = open ? GroupFoldRules.MinimumOpenHeight : GroupFoldRules.StripHeight;
        rows[group.Row].Height = new GridLength(fold.GroupHeight, GridUnitType.Pixel);
        rows[group.SplitterRow].Height = new GridLength(fold.SplitterHeight, GridUnitType.Pixel);
        group.Strip.Chevron = open ? group.ChevronWhenOpen : group.ChevronWhenFolded;
        return fold.RememberedHeight;
    }
}
