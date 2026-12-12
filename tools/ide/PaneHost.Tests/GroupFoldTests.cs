// Tests for a right-column group's fold arithmetic (ADR-411 D2): a folded group is exactly
// its strip and takes its splitter with it, and a fold never becomes the height the group
// reopens at.
//
// No stub and no real-path caveat (rule 13a): GroupFoldRules owns no dependency. Its binding
// to the live grid is exercised by ReportGroupRouteTests, which reads the rows back off the
// laid-out window under headless Avalonia.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using PaneHost.Shell;

namespace PaneHost.Tests;

public sealed class GroupFoldTests
{
    [Fact]
    public void folding_takes_the_group_to_its_strip_and_the_splitter_to_nothing()
    {
        var fold = GroupFoldRules.For(open: false, rememberedHeight: 300, measuredHeight: 300);

        // The strip is 30 px tall, and that is all a folded group is.
        Assert.Equal(30, fold.GroupHeight);
        Assert.Equal(0, fold.SplitterHeight);
    }

    [Fact]
    public void folding_remembers_the_height_the_author_dragged_to()
    {
        var fold = GroupFoldRules.For(open: false, rememberedHeight: 300, measuredHeight: 412);

        Assert.Equal(412, fold.RememberedHeight);
    }

    [Theory]
    [InlineData(30)]   // a second fold, measured after the row is already the strip
    [InlineData(0)]    // measured before the window was ever laid out
    [InlineData(89)]   // one pixel under the least an open group can be
    public void a_folded_measurement_never_becomes_the_reopen_height(double measured)
    {
        var fold = GroupFoldRules.For(open: false, rememberedHeight: 412, measuredHeight: measured);

        Assert.Equal(412, fold.RememberedHeight);
        Assert.Equal(30, fold.GroupHeight);
    }

    [Fact]
    public void unfolding_restores_the_remembered_height_and_the_splitter()
    {
        var fold = GroupFoldRules.For(open: true, rememberedHeight: 412, measuredHeight: 30);

        Assert.Equal(412, fold.GroupHeight);
        // The grip is the row, so the row has to be big enough to catch: 10 px.
        Assert.Equal(10, fold.SplitterHeight);
        Assert.Equal(412, fold.RememberedHeight);
    }

    [Fact]
    public void a_dragged_height_survives_a_fold_and_an_unfold()
    {
        // The round trip as the shell drives it: fold carrying the measured height, then
        // unfold carrying whatever the fold chose to remember.
        var folded = GroupFoldRules.For(open: false, rememberedHeight: 300, measuredHeight: 412);
        var unfolded = GroupFoldRules.For(open: true, folded.RememberedHeight, measuredHeight: folded.GroupHeight);

        Assert.Equal(412, unfolded.GroupHeight);
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public void a_remembered_height_no_open_group_could_have_is_refused(bool open)
    {
        // A caller carrying the strip's own height as the open one would reopen the group
        // as a sliver; the rule refuses it and names the argument.
        var refused = Assert.Throws<ArgumentOutOfRangeException>(
            () => GroupFoldRules.For(open, rememberedHeight: GroupFoldRules.MinimumOpenHeight - 1, measuredHeight: 300));

        Assert.Equal("rememberedHeight", refused.ParamName);
    }
}
