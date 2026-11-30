// AutoIndenter, case for case with SharpeeIDETests/AutoIndenterTests.swift: the leading
// whitespace carries, an opening bracket adds a level (trailing spaces tolerated), tabs carry,
// a plain line gets nothing, and the indent unit is a parameter.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's editor.

using PaneHost.Editor;

namespace PaneHost.Tests;

public sealed class AutoIndenterTests
{
    [Fact]
    public void carries_leading_whitespace() =>
        Assert.Equal("    ", AutoIndenter.IndentOnNewline("    foo", 7));

    [Fact]
    public void adds_a_level_after_an_opening_brace() =>
        Assert.Equal("  ", AutoIndenter.IndentOnNewline("if (x) {", 8));

    [Fact]
    public void combines_the_leading_whitespace_and_the_brace_level() =>
        Assert.Equal("    ", AutoIndenter.IndentOnNewline("  if {", 6));

    [Fact]
    public void tolerates_a_trailing_space_after_the_bracket() =>
        Assert.Equal("  ", AutoIndenter.IndentOnNewline("{ ", 2));

    [Fact]
    public void carries_tab_indentation() =>
        Assert.Equal("\t", AutoIndenter.IndentOnNewline("\tfoo", 4));

    [Fact]
    public void gives_a_plain_line_no_indent() =>
        Assert.Equal(string.Empty, AutoIndenter.IndentOnNewline("foo", 3));

    [Fact]
    public void respects_a_custom_indent_unit() =>
        Assert.Equal("    ", AutoIndenter.IndentOnNewline("{", 1, indentUnit: "    "));

    // Beyond the Swift cases: the line is the caret's own, not the document's first.
    [Fact]
    public void reads_the_caret_line_of_a_multi_line_text() =>
        Assert.Equal("    ", AutoIndenter.IndentOnNewline("story\n  create\n    the lamp", 26));

    [Fact]
    public void answers_nothing_for_a_caret_outside_the_text()
    {
        Assert.Equal(string.Empty, AutoIndenter.IndentOnNewline("  foo", -1));
        Assert.Equal(string.Empty, AutoIndenter.IndentOnNewline("  foo", 6));
    }
}
