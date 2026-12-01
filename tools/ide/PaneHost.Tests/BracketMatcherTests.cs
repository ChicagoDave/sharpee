// BracketMatcher, case for case with SharpeeIDETests/BracketMatcherTests.swift: the bracket
// before the caret is preferred, the scan runs forward or backward, nesting is respected, mixed
// bracket kinds pair correctly, and a caret beside no bracket or an unbalanced one matches nothing.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's editor.

using PaneHost.Editor;

namespace PaneHost.Tests;

public sealed class BracketMatcherTests
{
    [Fact]
    public void matches_forward_from_an_open_bracket_before_the_caret() =>
        Assert.Equal((0, 2), BracketMatcher.Match("(a)", 1));

    [Fact]
    public void matches_backward_from_a_close_bracket_before_the_caret() =>
        Assert.Equal((2, 0), BracketMatcher.Match("(a)", 3));

    [Fact]
    public void matches_the_bracket_at_the_caret_when_none_is_before_it() =>
        Assert.Equal((0, 1), BracketMatcher.Match("()", 0));

    [Fact]
    public void respects_nesting() =>
        Assert.Equal((0, 4), BracketMatcher.Match("((x))", 1));

    [Fact]
    public void matches_mixed_bracket_kinds() =>
        Assert.Equal((0, 6), BracketMatcher.Match("{ [a] }", 1));

    [Fact]
    public void matches_nothing_when_the_caret_is_beside_no_bracket() =>
        Assert.Null(BracketMatcher.Match("abc", 1));

    [Fact]
    public void matches_nothing_for_an_unbalanced_bracket()
    {
        Assert.Null(BracketMatcher.Match("(a", 1));
        Assert.Null(BracketMatcher.Match("a)", 0));
    }
}
