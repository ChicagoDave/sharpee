// Where the end of a line is in a text the author has edited since the place was worked out
// (PhraseSourceEdit.Moved; issue 932). A phrase written where it is used is placed on the
// text the phrase table was read from, and the story has changed since by at least the line
// the author is typing on.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using PaneHost.Shell;

namespace PaneHost.Tests;

public sealed class PhraseSourceEditMovedTests
{
    private const string Before = "list\n  one:\n    First.\n\nroom\n  A room.\n";

    /// <summary>The end of the line "    First.", where a new entry goes.</summary>
    private static readonly int Place = Before.IndexOf("First.", StringComparison.Ordinal) + "First.".Length;

    /// <summary>The text with something put in at a place, and where the end of "    First." is in it.</summary>
    private static (string After, int Expected) With(string at, string added)
    {
        var offset = Before.IndexOf(at, StringComparison.Ordinal) + at.Length;
        var after = Before[..offset] + added + Before[offset..];
        return (after, after.IndexOf("First.", StringComparison.Ordinal) + "First.".Length);
    }

    [Fact]
    public void a_text_that_has_not_changed_keeps_the_place()
    {
        Assert.Equal(Place, PhraseSourceEdit.Moved(Before, Before, Place));
    }

    [Fact]
    public void typing_under_the_place_leaves_it_where_it_was()
    {
        var (after, expected) = With("  A room.", "\n  phrase dr");

        Assert.Equal(Place, expected);
        Assert.Equal(expected, PhraseSourceEdit.Moved(Before, after, Place));
    }

    [Fact]
    public void typing_over_the_place_moves_it_along_by_what_was_typed()
    {
        var (after, expected) = With("list", "\n  zero:\n    {");

        Assert.Equal(Place + "\n  zero:\n    {".Length, expected);
        Assert.Equal(expected, PhraseSourceEdit.Moved(Before, after, Place));
    }

    [Fact]
    public void a_new_line_typed_straight_under_the_place_leaves_it_at_the_end_of_its_own_line()
    {
        var (after, expected) = With("First.", "\n  two:\n    {");

        Assert.Equal(Place, expected);
        Assert.Equal(expected, PhraseSourceEdit.Moved(Before, after, Place));
    }

    [Fact]
    public void typing_at_the_end_of_the_places_own_line_puts_it_after_what_was_typed()
    {
        var (after, _) = With("First.", " {");

        Assert.Equal(Place + " {".Length, PhraseSourceEdit.Moved(Before, after, Place));
        Assert.Equal('\n', after[Place + " {".Length]);
    }

    [Fact]
    public void typing_earlier_in_the_places_own_line_puts_it_at_the_lines_new_end()
    {
        var (after, expected) = With("    ", "Very ");

        Assert.Equal(Place + "Very ".Length, expected);
        Assert.Equal(expected, PhraseSourceEdit.Moved(Before, after, Place));
    }

    [Fact]
    public void at_the_end_of_a_file_with_no_last_line_break_typing_on_stays_on_the_line_and_a_new_line_does_not()
    {
        const string before = "list\n  one:\n    First.";

        Assert.Equal(before.Length + " {".Length, PhraseSourceEdit.Moved(before, before + " {", before.Length));
        Assert.Equal(before.Length, PhraseSourceEdit.Moved(before, before + "\n\nroom\n  {", before.Length));
        // A carriage return ends a line too.
        Assert.Equal(before.Length, PhraseSourceEdit.Moved(before, before + "\r\nroom", before.Length));
    }

    [Fact]
    public void a_place_inside_what_changed_cannot_be_found()
    {
        // The line break after "First." is gone, so that line no longer ends there.
        var joined = Before.Replace("First.\n\nroom", "First. room");
        Assert.Null(PhraseSourceEdit.Moved(Before, joined, Place));

        // The lines around the place were rewritten.
        var rewritten = Before.Replace("  one:\n    First.\n\nroom", "  uno:\n    Primero y\n    segundo.\n\nsala");
        Assert.Null(PhraseSourceEdit.Moved(Before, rewritten, Place));
    }

    [Fact]
    public void a_place_that_is_not_in_the_text_cannot_be_found()
    {
        Assert.Null(PhraseSourceEdit.Moved(Before, Before, -1));
        Assert.Null(PhraseSourceEdit.Moved(Before, Before, Before.Length + 1));
    }
}
