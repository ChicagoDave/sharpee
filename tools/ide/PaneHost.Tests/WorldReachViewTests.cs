// Tests for the findings lists behind Research's questions (ADR-411 D7): the rows
// WorldResearch.Rows derives for questions 1, 2 and 5 to 8, the count each answer is read
// from, and the reader's refusals.
//
// They were the Reach view's tests. Reach is no longer a tab: its sections are the list
// behind question 1, its unnamed-tool section is question 2's list, and its headline is gone
// with the tab (an answer reads "Nothing found" or "Click to see the list." instead).
//
// STUB JUSTIFICATION (rule 13a): none needed for the derivation. Rows is a pure function of
// the document, and the document here is read by the real reader (WorldIndexReader) from a
// whole document in the analyzer's schema (WorldIndexFixture), with the sections under test
// replaced. No test story raises a blocked exit, a broken exit, a stranded thing, an unnamed
// tool or a direction that disagrees (2026-12-06: lodge, scullery and orchard report 0 of
// each), so those rows are shaped here; the lists a real story does fill are pinned against
// real analyses in WorldIncompleteRealPathTests.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using PaneHost.Protocol;
using PaneHost.Shell;

namespace PaneHost.Tests;

public sealed class WorldReachViewTests
{
    private const string Declarations = """
    { "hall": { "name": "Great Hall", "span": { "line": 10, "column": 1, "endLine": 14, "endColumn": 9 }, "room": "hall", "scenery": false },
      "vault": { "name": "Vault", "span": { "line": 20, "column": 1, "endLine": 22, "endColumn": 9 }, "room": "vault", "scenery": false },
      "cellar": { "name": "Wine Cellar", "span": { "line": 30, "column": 1, "endLine": 31, "endColumn": 9 }, "room": "cellar", "scenery": false },
      "alley": { "name": "Alley", "span": null, "room": "alley", "scenery": false },
      "sword": { "name": "rusty sword", "span": { "line": 40, "column": 1, "endLine": 41, "endColumn": 9 }, "room": null, "scenery": false },
      "key": { "name": "iron key", "span": { "line": 50, "column": 1, "endLine": 51, "endColumn": 9 }, "room": "cellar", "scenery": false },
      "grate": { "name": "iron grate", "span": { "line": 60, "column": 1, "endLine": 61, "endColumn": 9 }, "room": "hall", "scenery": true } }
    """;

    private const string Findings = """
    { "start": "hall",
      "rooms": { "total": 4, "reachable": ["hall", "alley"], "unreached": ["cellar"] },
      "blocked": [ { "from": "hall", "to": "vault", "direction": "north", "obstacle": "gate",
                     "reason": "the gate is never unlocked", "line": 88 } ],
      "brokenExits": [ { "from": "alley", "to": "nowhere", "direction": "east", "line": null } ],
      "stranded": [ { "id": "sword", "name": "rusty sword",
                      "reason": "placed nowhere and never moved into play" } ],
      "nothingToRead": [ { "id": "key", "name": "iron key", "room": "cellar" } ],
      "findingCount": 5, "lifted": [], "progression": [] }
    """;

    private static readonly WorldIgnoreStore NoIgnores = new(null);

    private static IReadOnlyList<WorldFindingRow> Rows(WorldQuestion question, params (string, string)[] sections) =>
        WorldResearch.Rows(question, WorldIndexFixture.Document(sections));

    // ── question 1: can the player reach every room and every thing? ───────

    [Fact]
    public void a_clean_story_lists_nothing_and_its_answer_says_nothing_found()
    {
        var document = WorldIndexFixture.Document();

        // Not empty sections — no sections. An author with no broken exits should not be
        // shown a broken-exit heading.
        Assert.All(WorldResearch.Questions.Where(q => !WorldResearch.UsesCandidateList(q)),
            question => Assert.Empty(WorldResearch.Rows(question, document)));
        Assert.All(WorldResearch.Questions, question =>
        {
            Assert.Equal(0, WorldResearch.Count(question, document, NoIgnores));
            Assert.Equal("Nothing found", WorldResearch.Answer(WorldResearch.Count(question, document, NoIgnores)));
        });
    }

    [Fact]
    public void every_section_that_holds_something_gets_a_header_carrying_its_count()
    {
        var rows = Rows(WorldQuestion.Reach, ("reach", Findings), ("declarations", Declarations));

        Assert.Equal(new[]
        {
            "Rooms the player never reaches · 1",
            "Exits that never open · 1",
            "Exits to nowhere · 1",
            "Things the player can never hold · 1",
        }, rows.Where(r => r.IsHeader).Select(r => r.Title));
        // "Nothing to read" is not a section of question 1, and not of question 2 either (R-6).
        Assert.DoesNotContain(rows, r => r.Title == "iron key");
        Assert.Empty(Rows(WorldQuestion.Mentions, ("reach", Findings), ("declarations", Declarations)));
    }

    [Fact]
    public void an_answer_counts_the_rows_of_its_list_and_not_the_analyzers_finding_count()
    {
        var document = WorldIndexFixture.Document(("reach", Findings), ("declarations", Declarations));

        // Four findings are listed; the headers are not counted. The analyzer's own
        // `findingCount` is 5, because it counts "nothing to read" too, which question 1 does
        // not list: the answer's count is the list's, by the one counting rule.
        Assert.Equal(5, document.Reach.FindingCount);
        Assert.Equal(4, WorldResearch.Count(WorldQuestion.Reach, document, NoIgnores));
        Assert.Equal(WorldResearch.Rows(WorldQuestion.Reach, document).Count(r => !r.IsHeader),
            WorldResearch.Count(WorldQuestion.Reach, document, NoIgnores));
        Assert.Equal("Click to see the list.",
            WorldResearch.Answer(WorldResearch.Count(WorldQuestion.Reach, document, NoIgnores)));
    }

    [Fact]
    public void a_blocked_exit_reads_as_a_direction_between_named_rooms_and_carries_its_reason_and_line()
    {
        var rows = Rows(WorldQuestion.Reach, ("reach", Findings), ("declarations", Declarations));
        var blocked = rows.Single(r => r.Title.Contains("Vault", StringComparison.Ordinal));

        // The rooms are named as the author named them, from `declarations`, not by id.
        Assert.Equal("Great Hall north → Vault", blocked.Title);
        Assert.Equal("the gate is never unlocked", blocked.Detail);
        Assert.True(blocked.Severe);
        // The analyzer gave the blocked line itself, so the row goes there.
        Assert.Equal(new WorldFindingDestination(null, null, null, 88), blocked.Destination);
    }

    [Fact]
    public void an_exit_to_nowhere_keeps_the_destination_as_written_and_a_room_without_a_span_goes_nowhere()
    {
        var rows = Rows(WorldQuestion.Reach, ("reach", Findings), ("declarations", Declarations));
        var broken = rows.Single(r => r.Title.StartsWith("Alley", StringComparison.Ordinal));

        Assert.Equal("Alley east → nowhere", broken.Title);
        Assert.Equal("no room has that name", broken.Detail);
        Assert.True(broken.Severe);
        // No line on the finding and no span on the Alley's declaration: nowhere to jump.
        Assert.Null(broken.Destination);
    }

    [Fact]
    public void a_row_with_no_line_of_its_own_jumps_to_where_its_thing_was_declared()
    {
        var rows = Rows(WorldQuestion.Reach, ("reach", Findings), ("declarations", Declarations));

        var sword = rows.Single(r => r.Title == "rusty sword");
        Assert.Equal("placed nowhere and never moved into play", sword.Detail);
        Assert.False(sword.Severe);
        Assert.True(sword.Destination!.AtDeclaration);
        Assert.Equal(new WorldSourceSpan(40, 1, 41, 9), sword.Destination.Declaration);

        var cellar = rows.Single(r => r.Title == "Wine Cellar");
        Assert.Equal(30, ShellWindow.ResolveWorldDestination(cellar.Destination!, "")!.Line);
    }

    // ── question 2: does the story mention everything the player needs? ────

    [Fact]
    public void a_thing_the_story_cannot_be_finished_without_says_so_and_reads_as_severe()
    {
        // The role word is the analyzer's own, `progression-info`. The untyped read this
        // replaced compared it with `progressionInfo`, so this row never read as severe.
        var rows = Rows(WorldQuestion.Mentions, ("declarations", Declarations), ("unnamedTools", """
            [ { "id": "key", "name": "iron key", "role": "progression-info", "room": "cellar", "vocabulary": ["key"] },
              { "id": "sword", "name": "rusty sword", "role": "tool", "room": null, "vocabulary": ["sword"] } ]
            """));

        Assert.Equal(2, rows.Count);
        Assert.DoesNotContain(rows, r => r.IsHeader);
        var key = rows.Single(r => r.Title == "iron key");
        Assert.Equal("in Wine Cellar · the story can't be finished without it", key.Detail);
        Assert.True(key.Severe);
        Assert.Equal(50, key.Destination!.Declaration!.Line);

        var sword = rows.Single(r => r.Title == "rusty sword");
        Assert.Equal("not in any room", sword.Detail);
        Assert.False(sword.Severe);
    }

    // ── question 5: do the directions make sense? ──────────────────────────

    [Fact]
    public void directions_that_do_not_fit_are_listed_in_three_sections()
    {
        var rows = Rows(WorldQuestion.Directions, ("declarations", Declarations), ("map", """
            { "start": "hall", "positions": [], "connections": [],
              "unplaced": ["cellar"],
              "collisions": [ { "room": "vault", "heldBy": "alley", "wanted": { "x": 1, "y": 0, "z": 0 },
                                "placed": { "x": 2, "y": 0, "z": 0 }, "from": "hall", "direction": "east" } ],
              "skews": [ { "room": "hall", "sits": { "x": 0, "y": 0, "z": 0 }, "wanted": { "x": 0, "y": 1, "z": 0 },
                           "from": "vault", "direction": "south" } ] }
            """));

        Assert.Equal(new[] { "Directions that disagree · 1", "Rooms in the same spot · 1", "Rooms not on the map · 1" },
            rows.Where(r => r.IsHeader).Select(r => r.Title));

        var skew = rows.Single(r => r.Title == "Vault south → Great Hall");
        Assert.Equal("Great Hall is already somewhere else on the map", skew.Detail);
        Assert.Equal(20, skew.Destination!.Declaration!.Line);

        var collision = rows.Single(r => r.Title == "Vault and Alley");
        Assert.Equal("east of Great Hall is where Alley already is", collision.Detail);

        var unplaced = rows.Single(r => r.Title == "Wine Cellar");
        Assert.Equal("no exit connects it to the others", unplaced.Detail);
        Assert.All(rows, r => Assert.False(r.Severe));
    }

    // ── questions 6 to 8: lists that are not findings ──────────────────────

    [Fact]
    public void what_unlocks_what_names_the_way_and_what_it_takes()
    {
        const string reach = """
            { "start": "hall", "rooms": { "total": 2, "reachable": ["hall", "vault"], "unreached": [] },
              "blocked": [], "stranded": [], "brokenExits": [], "nothingToRead": [], "findingCount": 0,
              "lifted": [ { "from": "hall", "to": "vault", "direction": "north", "obstacle": "lock",
                            "door": "grate", "key": "key", "keyRoom": "cellar",
                            "reason": "the key can be reached first", "pass": 1, "requires": ["key", "grate"] },
                          { "from": "vault", "to": "hall", "direction": "south", "obstacle": "gate",
                            "reason": "nothing holds it shut", "line": 77, "pass": 2, "requires": [] } ],
              "progression": ["grate", "key", "hall"] }
            """;

        var unlocks = Rows(WorldQuestion.Unlocks, ("reach", reach), ("declarations", Declarations));
        Assert.Equal(new[] { "Great Hall north → Vault", "Vault south → Great Hall" }, unlocks.Select(r => r.Title));
        // The inherited fields (`from`, `to`, `reason`, `door`) arrive with the fields the
        // loop adds (`requires`): a lifted obstacle is one flat record on the wire.
        Assert.Equal("needs iron key, iron grate · the key can be reached first", unlocks[0].Detail);
        Assert.Equal(60, unlocks[0].Destination!.Declaration!.Line);
        Assert.Equal("nothing holds it shut", unlocks[1].Detail);
        Assert.Equal(77, unlocks[1].Destination!.Line);
        Assert.All(unlocks, r => Assert.False(r.Severe));

        var progression = Rows(WorldQuestion.Progression, ("reach", reach), ("declarations", Declarations));
        Assert.Equal(new[] { "iron grate", "iron key", "Great Hall" }, progression.Select(r => r.Title));
        // A thing says where it is; a room is its own room and says nothing.
        Assert.Equal(new[] { "in Great Hall", "in Wine Cellar", null }, progression.Select(r => r.Detail));
    }

    [Fact]
    public void what_the_player_can_call_each_thing_lists_the_parsers_words_for_it()
    {
        var document = WorldIndexFixture.Document(("declarations", Declarations), ("vocabulary", """
            { "wordsOf": { "key": ["key", "keys", "iron"], "hall": ["hall"] }, "exactForms": {} }
            """));
        var rows = WorldResearch.Rows(WorldQuestion.Names, document);

        Assert.Equal(new[] { "iron key", "Great Hall" }, rows.Select(r => r.Title));
        Assert.Equal("key, keys, iron", rows[0].Detail);
        Assert.Equal(50, rows[0].Destination!.Declaration!.Line);
        Assert.Equal(2, WorldResearch.Count(WorldQuestion.Names, document, NoIgnores));
    }

    // ── the questions themselves ───────────────────────────────────────────

    [Fact]
    public void research_asks_d7s_eight_questions_in_d7s_order_and_words()
    {
        Assert.Equal(new[]
        {
            "Can the player reach every room and every thing?",
            "Does the story mention everything the player needs?",
            "Does everything have a description?",
            "Can the player use the nouns in your descriptions?",
            "Do the directions make sense?",
            "What unlocks what?",
            "Which things matter to finishing the story?",
            "What can the player call each thing?",
        }, WorldResearch.Questions.Select(WorldResearch.Text));

        // Question 4's explainer is the canvas's own words; every question has one.
        Assert.Equal("Players type the nouns they read. These are in your descriptions, but the game doesn't know "
            + "them. Add the ones that matter as scenery and ignore the rest.", WorldResearch.Explainer(WorldQuestion.Nouns));
        Assert.Equal(8, WorldResearch.Questions.Select(WorldResearch.Explainer).Distinct().Count());
        Assert.Equal(new[] { WorldQuestion.Descriptions, WorldQuestion.Nouns },
            WorldResearch.Questions.Where(WorldResearch.UsesCandidateList));
    }

    // ── the reader ─────────────────────────────────────────────────────────

    [Fact]
    public void the_analyzers_failure_document_is_read_as_a_failure_carrying_its_cause_and_sentence()
    {
        var json = $$"""
            { "schema": "{{WorldIndexSchema.Current}}", "analyzerVersion": "0.0.0", "ok": false,
              "failure": { "cause": "malformed-ir", "message": "The file is not a Story IR.", "path": "x.json" } }
            """;

        var failed = Assert.Throws<WorldIndexFailedException>(() => WorldIndexReader.Read(json));
        Assert.Equal(FailureCause.MalformedIr, failed.Cause);
        Assert.Equal("The file is not a Story IR.", failed.Message);
    }

    [Fact]
    public void a_document_that_breaks_the_schemas_promise_is_refused_whole()
    {
        // A field the contract requires is missing.
        var missing = System.Text.Json.Nodes.JsonNode.Parse(WorldIndexFixture.Json())!.AsObject();
        missing.Remove("unnamedTools");
        Assert.Throws<System.Text.Json.JsonException>(() => WorldIndexReader.Read(missing.ToJsonString()));

        // A role word the contract does not list. The hand-typed reader ranked it as
        // atmosphere; under one schema name it is a broken contract.
        Assert.Throws<System.Text.Json.JsonException>(() =>
            WorldIndexFixture.Document(("roles", """{ "hall": "decoration" }""")));

        // A role word it does list is read, hyphen and all.
        Assert.Equal(MentionRole.ProgressionInfo,
            WorldIndexFixture.Document(("roles", """{ "hall": "progression-info" }""")).Roles["hall"]);
    }
}
