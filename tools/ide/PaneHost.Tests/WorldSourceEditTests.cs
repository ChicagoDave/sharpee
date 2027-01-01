// A card's offer becomes text in the author's story, so the text is pinned here: the shape
// of a `create` block, its indentation, and where its aka words sit (on the `create` line,
// ADR-410). Ported from SharpeeIDETests/WorldSourceEditTests.swift case for case, with the
// same fixtures — Fernhill's stopcock block, the Tavern, Shakespeare's topic list — plus
// the case this port found: a host that is the last block in the file.
//
// STUB JUSTIFICATION (rule 13a): none. WorldSourceEdit and the card's offers are pure
// functions of text and rows; the window's application of them runs for real in
// WorldIncompleteRealPathTests and in `--app-exit-state`.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using PaneHost.Shell;

namespace PaneHost.Tests;

public sealed class WorldSourceEditTests
{
    /// <summary>The stopcock's block, as Fernhill writes it.</summary>
    private const string Source =
        "create a doormat aka mat\n" +
        "  a supporter, singular, scenery\n" +
        "  in the Fountain Court\n" +
        "\n" +
        "create a stopcock aka cock, water valve\n" +
        "  a thing, singular, scenery\n" +
        "  in the Boiler Shed\n" +
        "\n" +
        "create the plunger\n" +
        "  a thing, scenery\n" +
        "  in the Boiler Shed";

    private static readonly WorldSourceSpan Span = new(1, 1, 4, 1);

    [Fact]
    public void adding_a_word_extends_the_heads_aka_words()
    {
        var edit = WorldSourceEdit.AddingWord("quarter-turn", "stopcock", Source);
        Assert.NotNull(edit);
        var after = edit!.ApplyTo(Source);

        Assert.Contains("create a stopcock aka cock, water valve, quarter-turn\n  a thing, singular, scenery", after);
        Assert.Contains("create a doormat aka mat\n", after);
        Assert.Equal(5, edit.Line);
        Assert.Equal("add “quarter-turn” to its aka words", edit.Summary);
        Assert.Equal(Source.Split('\n').Length, after.Split('\n').Length);
    }

    [Fact]
    public void adding_a_word_gives_a_head_with_none_its_aka_words()
    {
        var edit = WorldSourceEdit.AddingWord("primer", "plunger", Source);
        Assert.NotNull(edit);
        var after = edit!.ApplyTo(Source);

        Assert.Contains("create the plunger aka primer\n  a thing, scenery\n  in the Boiler Shed", after);
        Assert.DoesNotContain("\n  aka ", after);
        Assert.Equal(9, edit.Line);
        Assert.Equal("give it the aka word “primer”", edit.Summary);
    }

    [Fact]
    public void adding_a_word_to_a_room_writes_it_on_the_head()
    {
        const string tavern = "create the Tavern\n  a room\n  north to the Yard\n  east to Your Lodging";
        var edit = WorldSourceEdit.AddingWord("bankside", "Tavern", tavern);

        Assert.Equal("create the Tavern aka bankside\n  a room\n  north to the Yard\n  east to Your Lodging",
            edit!.ApplyTo(tavern));
    }

    [Fact]
    public void adding_a_word_it_already_answers_to_is_refused()
    {
        Assert.Null(WorldSourceEdit.AddingWord("cock", "stopcock", Source));
        Assert.Null(WorldSourceEdit.AddingWord("WATER", "stopcock", Source));
        Assert.Null(WorldSourceEdit.AddingWord("plunger", "plunger", Source));
    }

    [Fact]
    public void a_head_with_aka_words_is_found_by_its_name()
    {
        var lines = Source.Split('\n');
        Assert.Equal(4, WorldSourceEdit.IndexOfCreateLine("stopcock", lines));
        Assert.Equal(0, WorldSourceEdit.IndexOfCreateLine("doormat", lines));
        Assert.Null(WorldSourceEdit.IndexOfCreateLine("cock", lines));
        foreach (var head in new[] { "the", "a", "an", "some" })
            Assert.Equal(0, WorldSourceEdit.IndexOfCreateLine("awning", new[] { $"create {head} awning aka shade" }));
        Assert.Equal(0, WorldSourceEdit.IndexOfCreateLine("Slate", new[] { "create Slate" }));
    }

    [Fact]
    public void defining_scenery_lands_after_its_room_and_writes_no_prose()
    {
        const string story = "create the Tavern\n  a room\n  north to the Yard\n\ncreate the Yard\n  a room";
        var edit = WorldSourceEdit.DefiningScenery("bankside sign", new WorldRoomPlacement("Tavern", "Tavern"), story);

        Assert.Equal(
            "create the Tavern\n  a room\n  north to the Yard\n\n" +
            "create a bankside sign\n  a thing, singular, scenery\n  in the Tavern\n\n" +
            "create the Yard\n  a room",
            edit.ApplyTo(story));
        Assert.Equal(5, edit.Line);
        Assert.DoesNotContain(".", edit.Text);
    }

    [Theory]
    [InlineData("rope", "a")]
    [InlineData("iron latch", "an")]
    [InlineData("hourglass", "an")]
    [InlineData("unicorn statue", "a")]
    [InlineData("used towel", "a")]
    [InlineData("uninhabited island", "an")]
    public void declared_scenery_gets_the_article_its_sound_asks_for(string phrase, string article) =>
        Assert.StartsWith($"\ncreate {article} {phrase}\n", WorldSourceEdit.DefiningScenery(phrase, null, "create the Yard\n  a room\n").Text);

    [Fact]
    public void defining_scenery_from_a_topic_lands_beside_the_speaker()
    {
        const string story =
            "create William Shakespeare aka shakespeare, the poet\n" +
            "  a person, cunning\n" +
            "  in the Tiring-House\n" +
            "\n" +
            "  topic quill\n" +
            "    He talks about his pen the way other men talk about money.\n" +
            "  end topic\n" +
            "\n" +
            "define phrase ides-nothing\n" +
            "  Opening night, and you carry nothing.";
        var edit = WorldSourceEdit.DefiningScenery("pen", new WorldRoomPlacement("Tiring-House", "William Shakespeare"), story);
        var after = edit.ApplyTo(story);

        Assert.Equal(
            "create William Shakespeare aka shakespeare, the poet\n" +
            "  a person, cunning\n" +
            "  in the Tiring-House\n" +
            "\n" +
            "  topic quill\n" +
            "    He talks about his pen the way other men talk about money.\n" +
            "  end topic\n" +
            "\n" +
            "create a pen\n" +
            "  a thing, singular, scenery\n" +
            "  in the Tiring-House\n" +
            "\n" +
            "define phrase ides-nothing\n" +
            "  Opening night, and you carry nothing.",
            after);
    }

    [Fact]
    public void a_host_with_no_room_still_anchors_the_block()
    {
        const string story = "create the tiring-house door\n  a door, openable\n\ncreate the Yard\n  a room";
        var edit = WorldSourceEdit.DefiningScenery("iron latch", new WorldRoomPlacement(null, "tiring-house door"), story);

        Assert.Equal(
            "create the tiring-house door\n  a door, openable\n\n" +
            "create an iron latch\n  a thing, singular, scenery\n\n" +
            "create the Yard\n  a room",
            edit.ApplyTo(story));
        Assert.DoesNotContain("in the", edit.Text);
    }

    [Fact]
    public void defining_scenery_without_a_room_omits_the_placement()
    {
        var edit = WorldSourceEdit.DefiningScenery("false modesty", null, Source);
        var after = edit.ApplyTo(Source);

        Assert.DoesNotContain("in the", edit.Text);
        Assert.EndsWith("create a false modesty\n  a thing, singular, scenery\n", after);
        Assert.StartsWith(Source, after);
    }

    [Fact]
    public void a_host_that_is_the_last_block_takes_the_declaration_at_the_end()
    {
        // The case the port found: nothing follows the host, so "the line after its block"
        // is a line past the last. The Swift head measures that as one past the text.
        const string story = "create the Tavern\n  a room\n";
        var edit = WorldSourceEdit.DefiningScenery("long bar", new WorldRoomPlacement("Tavern", "Tavern"), story);

        Assert.Equal("create the Tavern\n  a room\n\ncreate a long bar\n  a thing, singular, scenery\n  in the Tavern\n",
            edit.ApplyTo(story));
        Assert.Equal(4, edit.Line);
        Assert.Equal("declare “long bar” as scenery in the Tavern", edit.Summary);
    }

    [Fact]
    public void the_declaration_takes_only_the_fix_inside_its_own_block()
    {
        const string story = "create the Porch\n  a room\n\ncreate the Hall\n  a room\n";
        var edit = WorldSourceEdit.DefiningScenery("tin roof", new WorldRoomPlacement("Porch", "Porch"), story);
        Assert.Equal(4, edit.Line);

        static PaneHost.Protocol.ComposeDiagnosticRecord Record(int line, string text, string file = "/s.story")
        {
            var json = $$"""
            { "severity": "error", "code": "analysis.singular-plural-unsafe-ending", "message": "m",
              "file": "{{file}}", "line": {{line}},
              "span": { "line": {{line}}, "column": 12, "endLine": {{line}}, "endColumn": 20 },
              "fix": { "label": "Write `{{text}}`",
                       "edits": [ { "span": { "line": {{line}}, "column": 12, "endLine": {{line}}, "endColumn": 20 }, "text": "{{text}}" } ] } }
            """;
            return System.Text.Json.JsonSerializer.Deserialize<PaneHost.Protocol.ComposeDiagnosticRecord>(json)!;
        }
        var elsewhere = Record(8, "plural of house");
        var otherFile = Record(5, "singular of shelves", "/other.story");
        var mine = Record(5, "singular of tin rooves");

        Assert.Same(mine, WorldSourceEdit.DeclarationFix(new[] { elsewhere, otherFile, mine }, edit, "/s.story"));
        Assert.Null(WorldSourceEdit.DeclarationFix(new[] { elsewhere, otherFile }, edit, "/s.story"));
    }

    [Fact]
    public void a_second_offer_lands_correctly_in_an_unsaved_buffer()
    {
        const string onDisk =
            "create the Tavern\n  a room\n\ndefine phrase closing-time\n  The taps run dry and Bankside goes home.";
        var first = WorldSourceEdit.AddingWord("bankside", "Tavern", onDisk);
        var buffer = first!.ApplyTo(onDisk);

        var second = WorldSourceEdit.DefiningScenery("long bar", new WorldRoomPlacement("Tavern", "Tavern"), buffer);
        var after = second.ApplyTo(buffer);

        Assert.Equal(
            "create the Tavern aka bankside\n  a room\n\n" +
            "create a long bar\n  a thing, singular, scenery\n  in the Tavern\n\n" +
            "define phrase closing-time\n  The taps run dry and Bankside goes home.",
            after);
        Assert.DoesNotContain("The taps run dry and Bankside goes home.\ncreate", after);
    }

    [Fact]
    public void a_block_ends_at_the_next_top_level_line()
    {
        var lines = "create the Yard\n  a room\n  north to the Stage\n\n## ---- things ----\ncreate the boards".Split('\n');

        Assert.Equal(0, WorldSourceEdit.IndexOfCreateLine("Yard", lines));
        Assert.Equal(5, WorldSourceEdit.IndexOfCreateLine("boards", lines));
        Assert.Equal(3, WorldSourceEdit.IndexOfBlockEnd(0, lines));
        Assert.Null(WorldSourceEdit.IndexOfCreateLine("tavern", lines));
    }

    [Fact]
    public void opening_a_description_writes_the_blank_line_and_indent_only()
    {
        const string story = "create the bankside sign\n  a thing, scenery\n  in the Tavern\n\ncreate the Yard\n  a room";
        var edit = WorldSourceEdit.OpeningDescription("bankside sign", story);

        Assert.Equal("create the bankside sign\n  a thing, scenery\n  in the Tavern\n\n  \n\ncreate the Yard\n  a room",
            edit!.ApplyTo(story));
        Assert.Equal(5, edit.Line);
        Assert.Equal("\n\n  ", edit.Text);
    }

    [Fact]
    public void an_undescribed_card_offers_only_the_description()
    {
        var row = new WorldCandidateRow
        {
            Class = WorldFindingClass.Undescribed, Title = "bankside sign says nothing",
            Detail = "declared, and never described", Line = 1, Phrase = "bankside sign",
            Passage = new WorldSourceSpan(1, 1, 3, 16), TargetName = "bankside sign", NeedsDescription = true,
        };

        Assert.Equal(new WorldCandidateAction[] { WorldCandidateOffer.WriteDescription, WorldCandidateOffer.Ignore },
            WorldCandidates.Offers(row));
        Assert.False(row.CanDefineScenery);
    }

    [Fact]
    public void a_card_offers_its_fixes_before_its_dismissal()
    {
        var row = Door();

        Assert.Equal(new[]
        {
            WorldCandidateAction.AddWord("stout"), WorldCandidateAction.AddWord("oak"),
            WorldCandidateOffer.ShowPhrase, WorldCandidateOffer.ShowTarget, WorldCandidateOffer.Ignore,
        }, WorldCandidates.Offers(row));
        Assert.Equal("+ stout", WorldCandidates.OfferTitle(WorldCandidateAction.AddWord("stout"), row));
        Assert.Equal("Show tiring-house door", WorldCandidates.OfferTitle(WorldCandidateOffer.ShowTarget, row));

        Assert.Equal(new WorldCandidateAction[] { WorldCandidateOffer.ShowPhrase, WorldCandidateOffer.ShowTarget, WorldCandidateOffer.Unignore },
            WorldCandidates.Offers(row with { IsIgnored = true }));
    }

    [Fact]
    public void accepting_the_last_word_completes_the_card_rather_than_ignoring_it()
    {
        var card = Door();
        var session = new WorldCandidateSession();

        Assert.False(session.Accept(card, "stout"));
        var oneLeft = session.Advance(card);
        Assert.False(oneLeft.IsDone);
        Assert.Equal(new[] { "oak" }, oneLeft.UnknownWords);
        Assert.Equal(WorldCandidateAction.AddWord("oak"), WorldCandidates.Offers(oneLeft)[0]);

        Assert.True(session.Accept(card, "oak"));
        var fixedCard = session.Advance(card);
        Assert.True(fixedCard.IsDone);
        Assert.Equal("added — rebuild to confirm", fixedCard.DoneNote);
        Assert.False(fixedCard.IsIgnored);
        Assert.Empty(WorldCandidates.Offers(fixedCard));
        var ignores = new WorldIgnoreStore(null);
        Assert.False(WorldCandidates.Shows(fixedCard, WorldShowing.Remaining, ignores));
        Assert.True(WorldCandidates.Shows(fixedCard, WorldShowing.All, ignores));
    }

    [Fact]
    public void defining_scenery_turns_the_card_into_a_description_card()
    {
        var card = new WorldCandidateRow
        {
            Class = WorldFindingClass.NoObject, Title = "“bankside sign” in Tavern", Phrase = "bankside sign",
            Passage = Span, CanDefineScenery = true, Room = new WorldRoomPlacement("Tavern", "Tavern"),
        };
        var session = new WorldCandidateSession();
        session.Declare("bankside sign", 42);

        var next = session.Advance(card);
        Assert.True(next.NeedsDescription);
        Assert.Equal(42, next.Line);
        Assert.Equal(new WorldCandidateAction[] { WorldCandidateOffer.WriteDescription, WorldCandidateOffer.Ignore },
            WorldCandidates.Offers(next));
        Assert.Equal("Write the description", WorldCandidates.OfferTitle(WorldCandidateOffer.WriteDescription, next));
        Assert.Contains("says nothing", next.Title);
        Assert.False(next.CanDefineScenery);
        // The thing it now asks about is the one just declared, so the description button has
        // a block to open. (A no-object row matched nothing; the Swift head leaves this nil.)
        Assert.Equal("bankside sign", next.TargetName);
    }

    [Fact]
    public void a_no_object_card_offers_to_declare_it()
    {
        var row = new WorldCandidateRow
        {
            Class = WorldFindingClass.NoObject, Title = "“bankside tavern” in Tavern", Phrase = "bankside tavern",
            Passage = Span, CanDefineScenery = true, Room = new WorldRoomPlacement("Tavern", "Tavern"),
        };

        Assert.Equal(new WorldCandidateAction[] { WorldCandidateOffer.DefineScenery, WorldCandidateOffer.ShowPhrase, WorldCandidateOffer.Ignore },
            WorldCandidates.Offers(row));
    }

    private static WorldCandidateRow Door() => new()
    {
        Class = WorldFindingClass.MissingWord, Title = "“stout oak door” in tiring-house door",
        Phrase = "stout oak door", Passage = Span, Declaration = Span, TargetName = "tiring-house door",
        UnknownWords = new[] { "stout", "oak" },
    };
}
