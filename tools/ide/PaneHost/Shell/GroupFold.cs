// What folding a right-column group does to the column's grid, as arithmetic rather than
// as property writes on a live window (ADR-411 D2: a group "folds to its strip").
//
// A group is a tab strip over a body, in one grid row with a splitter row beside it. The
// rules worth protecting are that a folded group is exactly its strip and takes its
// splitter away with it (a live grip over a folded group is a band that answers to nothing),
// and that a fold never becomes the height the group reopens at. They are the project
// pane's rules (ProjectPaneLayoutRules) with one difference: a folded group keeps its
// strip, where the collapsed pane keeps nothing.
//
// Public interface: GroupFold, GroupFoldRules.For.
// Owner context: tools/ide — the Avalonia desktop head's shell.

namespace PaneHost.Shell;

/// <summary>A group's grid rows after a fold or an unfold, plus the height to reopen at.</summary>
/// <param name="GroupHeight">Height for the group's own row (its strip and its body), in pixels.</param>
/// <param name="SplitterHeight">Height for the splitter row beside it, in pixels.</param>
/// <param name="RememberedHeight">The height the next unfold should use.</param>
internal readonly record struct GroupFold(
    double GroupHeight,
    double SplitterHeight,
    double RememberedHeight);

/// <summary>A right-column group's fold arithmetic.</summary>
internal static class GroupFoldRules
{
    /// <summary>A folded group's whole height: its tab strip.</summary>
    internal const double StripHeight = TabStripView.BarHeight;

    /// <summary>The splitter row's height while the group is open; the row is the grip.</summary>
    internal const double SplitterHeight = 10;

    /// <summary>The least an open group may measure: its strip and a body tall enough to read a row in.</summary>
    internal const double MinimumOpenHeight = StripHeight + 60;

    /// <summary>Works out the rows for a fold or an unfold.</summary>
    /// <param name="open">true when the group is being unfolded, false when folded.</param>
    /// <param name="rememberedHeight">The open height carried from the last time it was open.</param>
    /// <param name="measuredHeight">
    /// The group row's height as the grid currently measures it: what the author dragged it
    /// to. Ignored when unfolding, and ignored below <see cref="MinimumOpenHeight"/>: a
    /// folded group's own measurement must never become the height it reopens at.
    /// </param>
    /// <returns>The rows to set and the height to remember.</returns>
    /// <exception cref="ArgumentOutOfRangeException">
    /// <paramref name="rememberedHeight"/> is below <see cref="MinimumOpenHeight"/>: no
    /// open group is that short, so the caller is carrying a folded height as an open one.
    /// </exception>
    internal static GroupFold For(bool open, double rememberedHeight, double measuredHeight)
    {
        if (rememberedHeight < MinimumOpenHeight)
            throw new ArgumentOutOfRangeException(nameof(rememberedHeight), rememberedHeight,
                $"an open group is at least {MinimumOpenHeight} px tall.");

        if (open) return new GroupFold(rememberedHeight, SplitterHeight, rememberedHeight);

        var remembered = measuredHeight >= MinimumOpenHeight ? measuredHeight : rememberedHeight;
        return new GroupFold(StripHeight, 0, remembered);
    }
}
