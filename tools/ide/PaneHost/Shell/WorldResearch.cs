// Research: the eight questions an author asks of their story, and the answer to each from
// the last build (ADR-411 D7, D8, D9).
//
// Everything Research decides, kept out of the controls so it can be pinned against a real
// story's analysis with no window running.
//
//   - THE QUESTIONS are D7's eight, in D7's order and D7's words.
//   - ONE COUNTING RULE: an answer counts the rows of the list it opens. Every list is a list
//     `sharpee world-index` publishes; nothing is worked out here, and the analyzer's own
//     `findingCount` is not used. The one filter is the author's own ignore list, for
//     questions 3 and 4 — the author's choice, not analysis.
//   - AN ANSWER READS "Nothing found" at zero and "Click to see the list." otherwise (D7,
//     David's words).
//   - QUESTION 2 lists the things the mechanics need that nothing names, and "nothing to read"
//     is not repeated there (the layout plan's ruling R-6).
//   - NAMES come from the document's `declarations`, and every row jumps to a declaration
//     through it: the finding's own source line when the analyzer gave one, else where the
//     thing or the room it names was declared.
//
// THINGS TO LOOK AT, NEVER ERRORS (ADR-321 D6). Questions 6 to 8 are not findings at all: a
// story with a long "what unlocks what" list is a story with puzzles in it.
//
// Public interface: WorldQuestion, WorldResearch (Questions, Text, Explainer, TabExplainer,
// UsesCandidateList, Rows, Count, Answer, NothingFound, ClickToSee).
// Owner context: tools/ide — the Avalonia desktop head's shell.

using PaneHost.Protocol;

namespace PaneHost.Shell;

/// <summary>Research's eight questions, in the order ADR-411 D7 lists them.</summary>
internal enum WorldQuestion
{
    /// <summary>Can the player reach every room and every thing?</summary>
    Reach,
    /// <summary>Does the story mention everything the player needs?</summary>
    Mentions,
    /// <summary>Does everything have a description?</summary>
    Descriptions,
    /// <summary>Can the player use the nouns in your descriptions?</summary>
    Nouns,
    /// <summary>Do the directions make sense?</summary>
    Directions,
    /// <summary>What unlocks what?</summary>
    Unlocks,
    /// <summary>Which things matter to finishing the story?</summary>
    Progression,
    /// <summary>What can the player call each thing?</summary>
    Names,
}

/// <summary>Research's questions, lists and answers.</summary>
internal static class WorldResearch
{
    /// <summary>What an answer reads when its list is empty (ADR-411 D7).</summary>
    public const string NothingFound = "Nothing found";

    /// <summary>What an answer reads when its list holds something (ADR-411 D7).</summary>
    public const string ClickToSee = "Click to see the list.";

    /// <summary>The Research tab's yellow explainer (ADR-411 D8; the canvas's words).</summary>
    public const string TabExplainer =
        "Questions about your story, checked on the last build. Click one for the details.";

    /// <summary>The questions, in the order they are listed.</summary>
    public static readonly IReadOnlyList<WorldQuestion> Questions = Enum.GetValues<WorldQuestion>();

    /// <summary>A question, in D7's words.</summary>
    /// <param name="question">The question.</param>
    /// <returns>Its text.</returns>
    public static string Text(WorldQuestion question) => question switch
    {
        WorldQuestion.Reach => "Can the player reach every room and every thing?",
        WorldQuestion.Mentions => "Does the story mention everything the player needs?",
        WorldQuestion.Descriptions => "Does everything have a description?",
        WorldQuestion.Nouns => "Can the player use the nouns in your descriptions?",
        WorldQuestion.Directions => "Do the directions make sense?",
        WorldQuestion.Unlocks => "What unlocks what?",
        WorldQuestion.Progression => "Which things matter to finishing the story?",
        _ => "What can the player call each thing?",
    };

    /// <summary>
    /// The yellow explainer an opened question shows under its heading (ADR-411 D8). Question
    /// 4's words are the canvas's; the other seven are written in its voice.
    /// </summary>
    /// <param name="question">The question.</param>
    /// <returns>What its list is and what to do with it.</returns>
    public static string Explainer(WorldQuestion question) => question switch
    {
        WorldQuestion.Reach =>
            "Players can only use what they can get to. These are rooms, exits and things the "
            + "story gives them no way to reach. Some may be on purpose. Fix the ones that aren't.",
        WorldQuestion.Mentions =>
            "Players look for what they have read about. The story needs these things, but "
            + "nothing you have written names them. Mention each one where the player will read it.",
        WorldQuestion.Descriptions =>
            "Players examine what they see. These have nothing written, so the game says there "
            + "is nothing special about them. Write a description for the ones that matter and "
            + "ignore the rest.",
        WorldQuestion.Nouns =>
            "Players type the nouns they read. These are in your descriptions, but the game "
            + "doesn't know them. Add the ones that matter as scenery and ignore the rest.",
        WorldQuestion.Directions =>
            "Players build a map in their heads. These are places where your directions don't "
            + "fit together on one. Some may be on purpose. Fix the ones that aren't.",
        WorldQuestion.Unlocks =>
            "These are the locked doors and blocked ways the player can get past, and what "
            + "opens each one. Check that each opens the way you meant.",
        WorldQuestion.Progression =>
            "The player can't finish the story without these. Check that each one can be found "
            + "and that the story mentions it.",
        _ =>
            "These are the words the game understands for each thing. If a player would use a "
            + "word that isn't here, add it.",
    };

    /// <summary>
    /// Whether a question's list is the candidate list — cards with offers and the
    /// All / Remaining / Ignored switch — and not the findings list.
    /// </summary>
    /// <param name="question">The question.</param>
    /// <returns>True for questions 3 and 4.</returns>
    public static bool UsesCandidateList(WorldQuestion question) =>
        question is WorldQuestion.Descriptions or WorldQuestion.Nouns;

    /// <summary>The candidate classes a candidate-list question shows.</summary>
    /// <param name="question">Question 3 or 4.</param>
    /// <returns>Undescribed for question 3; the three classes read from prose for question 4.</returns>
    public static IReadOnlyList<WorldFindingClass> CandidateClasses(WorldQuestion question) =>
        question == WorldQuestion.Descriptions
            ? new[] { WorldFindingClass.Undescribed }
            : WorldCandidates.NounClasses;

    /// <summary>
    /// How many rows a question's list holds: the count its answer is read from. For
    /// questions 3 and 4 it leaves out what the author ignored.
    /// </summary>
    /// <param name="question">The question.</param>
    /// <param name="document">The analysis of the last build.</param>
    /// <param name="ignores">The open story's ignore list.</param>
    /// <returns>The number of rows the author has left to look at.</returns>
    public static int Count(WorldQuestion question, WorldIndexDocument document, WorldIgnoreStore ignores) =>
        UsesCandidateList(question)
            ? WorldCandidates.RemainingCount(document, CandidateClasses(question), ignores)
            : Rows(question, document).Count(r => !r.IsHeader);

    /// <summary>An answer, from its list's count.</summary>
    /// <param name="count">How many rows the list holds.</param>
    /// <returns>"Nothing found" at zero, "Click to see the list." otherwise.</returns>
    public static string Answer(int count) => count == 0 ? NothingFound : ClickToSee;

    /// <summary>
    /// The findings list behind a question, in sections. Questions 3 and 4 have no rows
    /// here: their list is the candidate list.
    /// </summary>
    /// <param name="question">The question.</param>
    /// <param name="document">The analysis of the last build.</param>
    /// <returns>The rows, headers included. A section with nothing in it is left out.</returns>
    public static IReadOnlyList<WorldFindingRow> Rows(WorldQuestion question, WorldIndexDocument document) =>
        question switch
        {
            WorldQuestion.Reach => ReachRows(document),
            WorldQuestion.Mentions => MentionRows(document),
            WorldQuestion.Directions => DirectionRows(document),
            // What it takes is the analyzer's own list (`requires`), named from the declarations;
            // why it opens is the analyzer's own sentence.
            WorldQuestion.Unlocks => document.Reach.Lifted.Select(edge => new WorldFindingRow(
                $"{document.NameOf(edge.From)} {edge.Direction} → {document.NameOf(edge.To)}",
                edge.Requires.Count == 0
                    ? edge.Reason
                    : $"needs {string.Join(", ", edge.Requires.Select(document.NameOf))} · {edge.Reason}",
                false, false,
                AtLine(edge.Line) ?? Declared(document, edge.Door) ?? Declared(document, edge.From))).ToList(),
            WorldQuestion.Progression => document.Reach.Progression.Select(id => new WorldFindingRow(
                document.NameOf(id), PlaceOf(document, id), false, false, Declared(document, id))).ToList(),
            WorldQuestion.Names => document.Vocabulary.WordsOf.Select(entry => new WorldFindingRow(
                document.NameOf(entry.Key), string.Join(", ", entry.Value), false, false,
                Declared(document, entry.Key))).ToList(),
            _ => Array.Empty<WorldFindingRow>(),
        };

    /// <summary>Question 1: rooms never reached, exits that never open, exits to nowhere, things never held.</summary>
    private static IReadOnlyList<WorldFindingRow> ReachRows(WorldIndexDocument document)
    {
        var reach = document.Reach;
        var rows = new List<WorldFindingRow>();

        Section(rows, "Rooms the player never reaches", reach.Rooms.Unreached.Select(room =>
            new WorldFindingRow(document.NameOf(room), null, false, false, Declared(document, room))));
        Section(rows, "Exits that never open", reach.Blocked.Select(edge => new WorldFindingRow(
            $"{document.NameOf(edge.From)} {edge.Direction} → {document.NameOf(edge.To)}",
            edge.Reason, false, true,
            AtLine(edge.Line) ?? Declared(document, edge.Door) ?? Declared(document, edge.From))));
        // `to` is the destination as the author wrote it, and it names no room: there is no
        // declared name to give it.
        Section(rows, "Exits to nowhere", reach.BrokenExits.Select(exit => new WorldFindingRow(
            $"{document.NameOf(exit.From)} {exit.Direction} → {exit.To}",
            "no room has that name", false, true,
            AtLine(exit.Line) ?? Declared(document, exit.From))));
        Section(rows, "Things the player can never hold", reach.Stranded.Select(thing =>
            new WorldFindingRow(thing.Name, thing.Reason, false, false, Declared(document, thing.Id))));
        return rows;
    }

    /// <summary>Question 2: things the mechanics need that nothing the author wrote names (R-6).</summary>
    private static IReadOnlyList<WorldFindingRow> MentionRows(WorldIndexDocument document) =>
        document.UnnamedTools.Select(thing =>
        {
            var place = thing.Room is { } room ? $"in {document.NameOf(room)}" : "not in any room";
            var needed = thing.Role == UnnamedToolRole.ProgressionInfo;
            return new WorldFindingRow(
                thing.Name,
                needed ? $"{place} · the story can't be finished without it" : place,
                false, needed, Declared(document, thing.Id));
        }).ToList();

    /// <summary>Question 5: directions that disagree, rooms sharing a spot, rooms off the map.</summary>
    private static IReadOnlyList<WorldFindingRow> DirectionRows(WorldIndexDocument document)
    {
        var map = document.Map;
        var rows = new List<WorldFindingRow>();

        Section(rows, "Directions that disagree", map.Skews.Select(skew => new WorldFindingRow(
            $"{document.NameOf(skew.From)} {skew.Direction} → {document.NameOf(skew.Room)}",
            $"{document.NameOf(skew.Room)} is already somewhere else on the map",
            false, false, Declared(document, skew.From))));
        Section(rows, "Rooms in the same spot", map.Collisions.Select(collision => new WorldFindingRow(
            $"{document.NameOf(collision.Room)} and {document.NameOf(collision.HeldBy)}",
            $"{collision.Direction} of {document.NameOf(collision.From)} is where "
            + $"{document.NameOf(collision.HeldBy)} already is",
            false, false, Declared(document, collision.From))));
        Section(rows, "Rooms not on the map", map.Unplaced.Select(room => new WorldFindingRow(
            document.NameOf(room), "no exit connects it to the others", false, false,
            Declared(document, room))));
        return rows;
    }

    /// <summary>Adds one section — its heading carrying its count — when it holds something.</summary>
    private static void Section(List<WorldFindingRow> rows, string title, IEnumerable<WorldFindingRow> findings)
    {
        var listed = findings.ToList();
        if (listed.Count == 0) return;
        rows.Add(new WorldFindingRow($"{title} · {listed.Count}", null, true, false, null));
        rows.AddRange(listed);
    }

    /// <summary>The room a thing starts in, as words; null for a room, or a thing placed nowhere.</summary>
    private static string? PlaceOf(WorldIndexDocument document, string id) =>
        document.Declarations.TryGetValue(id, out var declared) && declared.Room is { } room && room != id
            ? $"in {document.NameOf(room)}"
            : null;

    /// <summary>Where an entity was declared, as a place to jump to; null when the document has no span for it.</summary>
    internal static WorldFindingDestination? Declared(WorldIndexDocument document, string? id) =>
        id is not null && document.Declarations.TryGetValue(id, out var declared) && declared.Span is { } span
            ? new WorldFindingDestination(null, null, span.ToWorldSpan(), null, AtDeclaration: true)
            : null;

    /// <summary>A finding's own source line, as a place to jump to.</summary>
    private static WorldFindingDestination? AtLine(int? line) =>
        line is { } at ? new WorldFindingDestination(null, null, null, at) : null;
}
