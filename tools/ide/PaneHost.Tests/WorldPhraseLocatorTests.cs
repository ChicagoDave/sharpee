// A finding points at its phrase, not at the top of the passage that holds it (ADR-321
// Amendment 2). Ported from SharpeeIDETests/WorldPhraseLocatorTests.swift: the Ides of March
// stage description as fixture, and the real story on disk for the case that made this
// necessary — *tiring-house door* on line 36 of a passage that starts on 33.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using PaneHost.Hosting;
using PaneHost.Shell;

namespace PaneHost.Tests;

public sealed class WorldPhraseLocatorTests
{
    private const string Source =
        "## rooms\n" +
        "\n" +
        "create the Stage\n" +
        "  a room\n" +
        "\n" +
        "  The stage of the new Globe, raw oak still pale from the saw. Two\n" +
        "  pillars painted like marble hold up the heavens, and the house's\n" +
        "  first play is chalked on the plot-board: JULIUS CAESAR. The\n" +
        "  tiring-house door stands west; the yard is south, over the lip of\n" +
        "  the boards.";

    /// <summary>The passage occupies lines 6-10 of the fixture.</summary>
    private static readonly WorldSourceSpan Passage = new(6, 3, 10, 14);

    [Fact]
    public void finds_the_phrase_inside_its_passage()
    {
        var located = WorldPhraseLocator.Locate("tiring-house door", Source, Passage);
        Assert.NotNull(located);
        Assert.Equal(9, located!.Line);
        Assert.Equal(9, located.EndLine);
        var text = Source.Split('\n')[located.Line - 1];
        Assert.Equal("tiring-house door", text[(located.Column - 1)..(located.EndColumn - 1)]);
    }

    [Fact]
    public void finds_a_phrase_broken_across_two_lines()
    {
        var located = WorldPhraseLocator.Locate("first play", Source, Passage);
        Assert.Equal(8, located!.Line);
    }

    [Fact]
    public void a_phrase_broken_across_lines_ends_where_its_last_word_ends()
    {
        // "Two" ends line 6 and "pillars" opens line 7 after its indent: the span runs from
        // line 6 to line 7, and its end column brackets "pillars" on line 7.
        var located = WorldPhraseLocator.Locate("two pillars", Source, Passage);
        Assert.Equal(new WorldSourceSpan(6, 64, 7, 10), located);
        var line7 = Source.Split('\n')[6];
        Assert.Equal("pillars", line7[2..(located!.EndColumn - 1)]);
        Assert.Equal("Two", Source.Split('\n')[5][(located.Column - 1)..]);
    }

    [Fact]
    public void does_not_match_inside_another_word()
    {
        var located = WorldPhraseLocator.Locate("oak", Source, Passage);
        Assert.Equal(6, located!.Line);
    }

    [Fact]
    public void stays_inside_the_passage_and_falls_back_to_its_first_line()
    {
        var located = WorldPhraseLocator.Locate("tiring-house door", Source, new WorldSourceSpan(3, 1, 4, 9));
        Assert.Equal(new WorldSourceSpan(3, 1, 3, 1), located);
    }

    [Fact]
    public void no_passage_is_no_destination()
    {
        Assert.Null(WorldPhraseLocator.Locate("anything", Source, null));
    }

    [Fact]
    public void locates_the_real_ides_of_march_phrase()
    {
        var story = Path.Combine(RepoPaths.RepoRoot, "branch-stories", "ides-of-march", "ides-of-march.story");
        Assert.True(File.Exists(story), $"the ides-of-march story is missing at {story}");

        var located = WorldPhraseLocator.Locate("tiring-house door", File.ReadAllText(story), new WorldSourceSpan(33, 3, 37, 14));
        Assert.Equal(36, located!.Line);
    }
}
