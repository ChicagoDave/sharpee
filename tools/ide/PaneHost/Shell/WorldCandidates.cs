// Everything the Incomplete view decides, kept out of the control so it can be pinned
// against a real story's analysis with no window running (ADR-321 D5, D6, D12, D21-D26).
//
// Ported from the static halves of SharpeeIDE/World/WorldIncompleteView.swift,
// WorldFindingTable.swift and WorldCandidateCard.swift, wording included: an author reading
// the two heads should not be told the same finding in two different ways.
//
//   - A row per finding, in four classes. Three are read from prose and are question 4's
//     kinds, named as ADR-411 D7 names them: Synonyms (a real thing, called by a word it does
//     not answer to), Ambiguous, and Not in the game. The fourth, Undescribed, is question 3.
//   - Each noun row carries the GROUP its passage belongs to (ADR-411 D7): an item's
//     description, a room's or a piece of scenery's, or text that belongs to no thing. The
//     groups are HEADINGS in one list. They replaced the Story, Tools, Atmosphere tabs; the
//     role band (D12) is still on each row and still ranks it: most urgent first, then by
//     recurrence, then by arrival.
//   - Which group a passage is in comes from the document: a room is its own `room`, and
//     `scenery` is published on each declaration (world-index/5). Nothing is worked out here.
//   - Each card carries its own fix (D23): a button per word the prose used, one to declare
//     a thing nothing answers to, one to show the phrase, one to show the thing, one to
//     dismiss. Fixes come first and the dismissal last.
//   - A card answers for itself between builds (D25): each accepted word leaves it, the last
//     one completes it, and a declared thing turns it into a description card (D26's shape).
//
// The kind tab counts are the document's own `.incomplete.counts`: this head reads the
// analyzer's findings without the macOS head's NLTagger pass (David's Q3 ruling (d)), so the
// list is the document's list and the numbers are the document's numbers.
//
// Public interface: WorldFindingClass, WorldNounGroup, WorldShowing, WorldCandidateOffer,
// WorldCandidateAction, WorldFindingDestination, WorldCandidateRow, WorldCandidates
// (Rows, NounClasses, RemainingCount, KindTitles, CandidateCount, GroupOf, GroupTitle,
// Groups, Title, Placement, Shows, Offers, OfferTitle).
// Owner context: tools/ide — the Avalonia desktop head's shell.

using PaneHost.Protocol;

namespace PaneHost.Shell;

/// <summary>The four classes, in the order the strip shows them.</summary>
internal enum WorldFindingClass
{
    /// <summary>A real thing, named by a word it does not answer to.</summary>
    MissingWord,
    /// <summary>A phrase two or more things answer to.</summary>
    Ambiguous,
    /// <summary>A phrase nothing answers to.</summary>
    NoObject,
    /// <summary>A thing declared and never described (Amendment 3).</summary>
    Undescribed,
}

/// <summary>
/// Where a noun appears: the heading its row sits under in question 4's list (ADR-411 D7).
/// In the order the headings are shown.
/// </summary>
internal enum WorldNounGroup
{
    /// <summary>In the description of a thing that is neither a room nor scenery.</summary>
    Items,
    /// <summary>In the description of a room, or of a thing declared as scenery.</summary>
    RoomsAndScenery,
    /// <summary>In text that belongs to no thing, such as a story-level rule's reply.</summary>
    OtherText,
}

/// <summary>What the list is showing of what it holds.</summary>
internal enum WorldShowing
{
    /// <summary>Every candidate, ignored ones included.</summary>
    All,
    /// <summary>What the author has not dismissed or finished — the working list.</summary>
    Remaining,
    /// <summary>Only what the author dismissed, so a decision can be taken back.</summary>
    Ignored,
}

/// <summary>What a card can offer.</summary>
internal enum WorldCandidateOffer
{
    /// <summary>Teach the matched thing one word the prose already uses for it.</summary>
    AddWord,
    /// <summary>Declare the phrase as scenery, because nothing answers to it.</summary>
    DefineScenery,
    /// <summary>Open the line the thing's description goes on.</summary>
    WriteDescription,
    /// <summary>Stop reporting this phrase.</summary>
    Ignore,
    /// <summary>Take the dismissal back.</summary>
    Unignore,
    /// <summary>Show the phrase where the author wrote it.</summary>
    ShowPhrase,
    /// <summary>Show the thing the phrase matched, where it is declared.</summary>
    ShowTarget,
}

/// <summary>What an author asked a card to do; <paramref name="Word"/> is set for AddWord only.</summary>
internal readonly record struct WorldCandidateAction(WorldCandidateOffer Offer, string? Word = null)
{
    /// <summary>The add-a-word offer for one word.</summary>
    public static WorldCandidateAction AddWord(string word) => new(WorldCandidateOffer.AddWord, word);

    /// <summary>An offer that carries no word.</summary>
    public static implicit operator WorldCandidateAction(WorldCandidateOffer offer) => new(offer);
}

/// <summary>Where activating a row takes the reader: its phrase in the prose, or the thing it matched.</summary>
/// <param name="Phrase">The phrase to find inside <paramref name="Passage"/>.</param>
/// <param name="Passage">The passage the phrase sits in.</param>
/// <param name="Declaration">Where the matched thing was declared.</param>
/// <param name="Line">A bare line, when that is all the row names.</param>
/// <param name="AtDeclaration">True when the request is for the declaration rather than the phrase.</param>
internal sealed record WorldFindingDestination(
    string? Phrase, WorldSourceSpan? Passage, WorldSourceSpan? Declaration, int? Line, bool AtDeclaration = false)
{
    /// <summary>The same finding, asking for the declaration instead of the phrase.</summary>
    public WorldFindingDestination ToDeclaration() => this with { AtDeclaration = true };
}

/// <summary>One candidate card: the finding, what it means, and what can be done about it.</summary>
internal sealed record WorldCandidateRow
{
    /// <summary>The headline — the phrase, then where the author will find it.</summary>
    public required string Title { get; init; }
    /// <summary>Supporting text, the short form of <see cref="Explanation"/>.</summary>
    public string? Detail { get; init; }
    /// <summary>Which class this row belongs to.</summary>
    public required WorldFindingClass Class { get; init; }
    /// <summary>The source line the row names, when it names one.</summary>
    public int? Line { get; init; }
    /// <summary>The phrase this row is about — the dismissal key, and what to find in the passage.</summary>
    public string? Phrase { get; init; }
    /// <summary>A sentence saying what this finding means.</summary>
    public string? Explanation { get; init; }
    /// <summary>The author's name for the thing the phrase matched, when it matched one.</summary>
    public string? TargetName { get; init; }
    /// <summary>The role the row ranks by (D12): most urgent first within its group.</summary>
    public MentionRole Band { get; init; } = MentionRole.AtmosphereInfo;
    /// <summary>Where the noun appears: the heading the row sits under in question 4's list.</summary>
    public WorldNounGroup Group { get; init; } = WorldNounGroup.OtherText;
    /// <summary>The words the prose used that the matched thing does not answer to — one button each.</summary>
    public IReadOnlyList<string> UnknownWords { get; init; } = Array.Empty<string>();
    /// <summary>Whether this candidate can be declared into existence as scenery.</summary>
    public bool CanDefineScenery { get; init; }
    /// <summary>Where new scenery goes, when the passage has a host.</summary>
    public WorldRoomPlacement? Room { get; init; }
    /// <summary>Set when the card now asks for a description rather than reporting a phrase.</summary>
    public bool NeedsDescription { get; init; }
    /// <summary>What the author did, when they have finished with the card.</summary>
    public string? DoneNote { get; init; }
    /// <summary>Whether the author has dismissed this phrase.</summary>
    public bool IsIgnored { get; init; }
    /// <summary>Where the passage holding the phrase sits.</summary>
    public WorldSourceSpan? Passage { get; init; }
    /// <summary>Where the thing the phrase matched was declared.</summary>
    public WorldSourceSpan? Declaration { get; init; }

    /// <summary>Whether the author has finished with this card — fixed, not dismissed.</summary>
    public bool IsDone => DoneNote is not null;

    /// <summary>Everywhere this row can take the reader, asking for the phrase.</summary>
    public WorldFindingDestination Destination => new(Phrase, Passage, Declaration, Line);

    /// <summary>The same row with fewer words left to add, and whether that finished it.</summary>
    /// <param name="words">The words still unaccepted.</param>
    /// <param name="done">Whether the card is finished.</param>
    public WorldCandidateRow WithUnknownWords(IReadOnlyList<string> words, bool done) =>
        this with { UnknownWords = words, DoneNote = done ? "added — rebuild to confirm" : null };

    /// <summary>
    /// The same row, now a declared thing that still says nothing. The card does not vanish:
    /// declaring answers one question and raises the next (David's ruling).
    /// </summary>
    /// <param name="line">Where the declaration landed — where the description button goes.</param>
    public WorldCandidateRow DeclaredAwaitingDescription(int line) => this with
    {
        Title = $"“{Phrase ?? Title}” is declared, and says nothing",
        Detail = "scenery with no description reads as “You see nothing special.”",
        Line = line,
        Passage = null,
        Declaration = null,
        Explanation = $"You declared “{Phrase ?? "it"}” as scenery. A player who examines it is told there is "
            + "nothing special about it until you write its description — which is the line this button goes to.",
        TargetName = Phrase ?? TargetName,
        UnknownWords = Array.Empty<string>(),
        CanDefineScenery = false,
        NeedsDescription = true,
    };
}

/// <summary>The Incomplete view's derivations.</summary>
internal static class WorldCandidates
{
    /// <summary>
    /// Question 4's kind tabs, in D7's words, each carrying its count from the document.
    /// </summary>
    /// <param name="counts">The document's `.incomplete.counts`.</param>
    /// <returns>One title per kind, in <see cref="NounClasses"/> order.</returns>
    public static IReadOnlyList<string> KindTitles(IncompleteResultCounts counts) => new[]
    {
        $"Synonyms · {counts.MissingWord}",
        $"Ambiguous · {counts.Ambiguous}",
        $"Not in the game · {counts.NoObject}",
    };

    /// <summary>The headings of question 4's list, in the order they are shown.</summary>
    public static readonly IReadOnlyList<WorldNounGroup> Groups = Enum.GetValues<WorldNounGroup>();

    /// <summary>A group's heading. The first two are ADR-411 D7's words.</summary>
    /// <param name="group">The group.</param>
    /// <returns>Its heading.</returns>
    public static string GroupTitle(WorldNounGroup group) => group switch
    {
        WorldNounGroup.Items => "In item descriptions",
        WorldNounGroup.RoomsAndScenery => "In room and scenery descriptions",
        _ => "In other text",
    };

    /// <summary>
    /// Which heading a noun sits under: the group of the passage it was read from. A passage
    /// that belongs to a room (its `room` is itself) or to a thing declared as scenery is the
    /// second group; one that belongs to any other declared thing is the first; one that
    /// belongs to no declared thing is the third.
    /// </summary>
    /// <param name="site">The passage the noun was read from.</param>
    /// <param name="document">The analysis, for the owner's declaration.</param>
    /// <returns>The group.</returns>
    public static WorldNounGroup GroupOf(ProseSite site, WorldIndexDocument document)
    {
        if (site.Owner is not { } owner || !document.Declarations.TryGetValue(owner, out var declared))
            return WorldNounGroup.OtherText;
        return declared.Room == owner || declared.Scenery ? WorldNounGroup.RoomsAndScenery : WorldNounGroup.Items;
    }

    /// <summary>
    /// How many nouns the document counts: the three kinds read from prose together.
    /// Undescribed is read from declarations, not prose, and is question 3's.
    /// </summary>
    public static int CandidateCount(IncompleteResultCounts counts) =>
        counts.MissingWord + counts.Ambiguous + counts.NoObject;

    /// <summary>The three classes read from prose: the list behind Research's question 4.</summary>
    public static readonly IReadOnlyList<WorldFindingClass> NounClasses = new[]
    {
        WorldFindingClass.MissingWord, WorldFindingClass.Ambiguous, WorldFindingClass.NoObject,
    };

    /// <summary>
    /// How many cards of these classes the author has not ignored: the count a Research
    /// answer is read from (ADR-411 D7 — an ignored item does not count toward an answer).
    /// </summary>
    /// <param name="document">The analysis.</param>
    /// <param name="classes">The classes the question lists.</param>
    /// <param name="ignores">The story's ignore list.</param>
    /// <returns>The rows left once ignored phrases are taken out.</returns>
    public static int RemainingCount(
        WorldIndexDocument document, IEnumerable<WorldFindingClass> classes, WorldIgnoreStore ignores) =>
        classes.Sum(c => Rows(document, c).Count(r => !ignores.Contains(r.Phrase)));

    /// <summary>The rows for one class, each in its band, ranked.</summary>
    /// <param name="document">The analysis.</param>
    /// <param name="findingClass">Which class to list.</param>
    /// <returns>The rows, ranked by band, then recurrence, then arrival.</returns>
    public static IReadOnlyList<WorldCandidateRow> Rows(WorldIndexDocument document, WorldFindingClass findingClass)
    {
        var incomplete = document.Incomplete;
        string NameOf(string id) => document.NameOf(id);
        EntityDeclaration? Declared(string id) => document.Declarations.GetValueOrDefault(id);

        switch (findingClass)
        {
            case WorldFindingClass.MissingWord:
                return Banded(incomplete.MissingWord,
                    f => document.Roles.TryGetValue(f.Entity, out var role) ? role : document.RoleAt(f.Site),
                    _ => 1,
                    f =>
                    {
                        var missing = string.Join(", ", f.Missing.Select(w => $"“{w}”"));
                        var known = string.Join(", ", f.KnownAs);
                        var target = Declared(f.Entity);
                        var name = target?.Name ?? f.Entity;
                        return new WorldCandidateRow
                        {
                            Class = findingClass,
                            Group = GroupOf(f.Site, document),
                            Title = Title(f.Phrase, f.Site),
                            Detail = $"a player typing it reaches nothing — {name} answers to {known}, not {missing} "
                                + $"(matched on “{f.Matched}”)",
                            Line = f.Site.Line(),
                            Phrase = f.Phrase,
                            Passage = f.Site.Span?.ToWorldSpan(),
                            Declaration = target?.Span?.ToWorldSpan(),
                            Explanation = $"Your prose calls it “{f.Phrase}”. That matched {name} on the word “{f.Matched}”, "
                                + $"but the thing does not answer to {missing} — so a player typing “{f.Phrase}” reaches "
                                + $"nothing. It answers to {known}.",
                            TargetName = name,
                            UnknownWords = target?.Span is null ? Array.Empty<string>() : f.Missing,
                        };
                    });

            case WorldFindingClass.Ambiguous:
                return Banded(incomplete.Ambiguous, f => document.RoleAt(f.Site), _ => 1, f =>
                {
                    var names = string.Join(", ", f.Candidates.Select(NameOf));
                    var first = f.Candidates.FirstOrDefault();
                    return new WorldCandidateRow
                    {
                        Class = findingClass,
                        Group = GroupOf(f.Site, document),
                        Title = Title(f.Phrase, f.Site),
                        Detail = $"a player typing it is asked which one — {names} all answer to “{f.Matched}”",
                        Line = f.Site.Line(),
                        Phrase = f.Phrase,
                        Passage = f.Site.Span?.ToWorldSpan(),
                        Declaration = first is null ? null : Declared(first)?.Span?.ToWorldSpan(),
                        Explanation = $"“{f.Phrase}” reaches {f.Candidates.Count} things — {names} — which all answer to "
                            + $"“{f.Matched}”. A player typing it is asked which one they mean.",
                        TargetName = first is null ? null : Declared(first)?.Name,
                    };
                });

            case WorldFindingClass.Undescribed:
                // Not read from prose: things the story DECLARES and never describes, ranked by
                // role like everything else, with one offer — the line their description goes on.
                return Banded(incomplete.Undescribed,
                    id => document.Roles.TryGetValue(id, out var role) ? role : MentionRole.AtmosphereInfo,
                    _ => 1,
                    id =>
                    {
                        var thing = Declared(id);
                        var name = thing?.Name ?? id;
                        return new WorldCandidateRow
                        {
                            Class = findingClass,
                            Title = $"{name} says nothing",
                            Detail = "declared, and never described",
                            Line = thing?.Span?.Line,
                            Phrase = name,
                            Passage = thing?.Span?.ToWorldSpan(),
                            Explanation = $"A player who examines {name} is told there is nothing special about it. "
                                + "That is a fine answer for a thing that exists to be mentioned — ignore this if you "
                                + "meant it — and a hole for anything else.",
                            TargetName = name,
                            NeedsDescription = true,
                        };
                    });

            default:
                // The only class with no target to rank by, and the largest by far — so it ranks
                // by how often the prose says the phrase (a candidate named five times is a
                // better candidate).
                var occurrences = incomplete.NoObject.GroupBy(f => f.Phrase, StringComparer.Ordinal)
                    .ToDictionary(g => g.Key, g => g.Count(), StringComparer.Ordinal);
                return Banded(incomplete.NoObject, f => document.RoleAt(f.Site), f => occurrences[f.Phrase], f =>
                    new WorldCandidateRow
                    {
                        Class = findingClass,
                        Group = GroupOf(f.Site, document),
                        Title = Title(f.Phrase, f.Site),
                        Detail = occurrences[f.Phrase] > 1
                            ? $"named {occurrences[f.Phrase]} times — no thing in the story answers to it"
                            : "no thing in the story answers to it — a player typing it is told so",
                        Line = f.Site.Line(),
                        Phrase = f.Phrase,
                        Passage = f.Site.Span?.ToWorldSpan(),
                        Explanation = $"Nothing in the story answers to “{f.Phrase}”. A player typing it is told so. "
                            + "If it is scenery you meant to leave as words, ignore it; if it is a thing, declaring it "
                            + "here writes the create block and leaves you the description.",
                        CanDefineScenery = true,
                        Room = Placement(f.Site, document),
                    });
        }
    }

    /// <summary>
    /// Attaches each finding's band and puts the list in reading order: band rank, then
    /// recurrence (most-named first), then the order the findings arrived.
    /// </summary>
    private static IReadOnlyList<WorldCandidateRow> Banded<TFinding>(
        IReadOnlyList<TFinding> findings, Func<TFinding, MentionRole> role,
        Func<TFinding, int> occurrences, Func<TFinding, WorldCandidateRow> make) =>
        findings.Select((finding, offset) => (finding, offset, role: role(finding), count: occurrences(finding)))
            .OrderBy(x => x.role.Rank())
            .ThenByDescending(x => x.count)
            .ThenBy(x => x.offset)
            .Select(x => make(x.finding) with { Band = x.role })
            .ToList();

    /// <summary>
    /// Where a new thing read out of this passage should live: beside the passage's owner in
    /// the file, and in that owner's room. A passage owned by nothing has no placement.
    /// </summary>
    /// <param name="site">The passage the phrase came from.</param>
    /// <param name="document">The analysis, for the owner's name and room.</param>
    /// <returns>The placement, or null when the passage has no declared owner.</returns>
    public static WorldRoomPlacement? Placement(ProseSite site, WorldIndexDocument document)
    {
        if (site.Owner is not { } owner || !document.Declarations.TryGetValue(owner, out var host)) return null;
        var room = host.Room is { } id && document.Declarations.TryGetValue(id, out var r) ? r.Name : null;
        return new WorldRoomPlacement(room, host.Name);
    }

    /// <summary>
    /// A finding's headline: the phrase, then where the author will find it — response prose
    /// says what fires it as well, because "in Mrs Kettle" and "in Mrs Kettle · on talking"
    /// are different lines of the same entity (Amendment 1, D10).
    /// </summary>
    public static string Title(string phrase, ProseSite site)
    {
        var where = site.Label();
        if (site.Kind == ProseKind.Response && site.FiredBy is { } firedBy && firedBy != where)
            where += $" · {firedBy}";
        return $"“{phrase}” in {where}";
    }

    /// <summary>Whether one row belongs in the list the author asked for.</summary>
    /// <param name="row">The row, brought up to date with the session.</param>
    /// <param name="showing">Which list the author asked for.</param>
    /// <param name="ignores">The story's dismissals.</param>
    public static bool Shows(WorldCandidateRow row, WorldShowing showing, WorldIgnoreStore ignores)
    {
        var dismissed = ignores.Contains(row.Phrase);
        return showing switch
        {
            WorldShowing.All => true,
            // A completed card leaves the working list as a dismissed one does, for the
            // opposite reason: there is nothing left to do about it.
            WorldShowing.Remaining => !dismissed && !row.IsDone,
            _ => dismissed,
        };
    }

    /// <summary>What a card offers, in the order an author reaches for them: fixes first, dismissal last.</summary>
    /// <param name="row">The candidate row.</param>
    /// <returns>The offers, left to right.</returns>
    public static IReadOnlyList<WorldCandidateAction> Offers(WorldCandidateRow row)
    {
        // A card that has become a question about a description asks only that.
        if (row.NeedsDescription)
            return row.IsIgnored
                ? new WorldCandidateAction[] { WorldCandidateOffer.Unignore }
                : new WorldCandidateAction[] { WorldCandidateOffer.WriteDescription, WorldCandidateOffer.Ignore };
        // A finished card offers nothing: it shows what the author did, and the next build takes it away.
        if (row.IsDone) return Array.Empty<WorldCandidateAction>();

        var offers = new List<WorldCandidateAction>();
        if (!row.IsIgnored)
        {
            offers.AddRange(row.UnknownWords.Select(WorldCandidateAction.AddWord));
            if (row.CanDefineScenery) offers.Add(WorldCandidateOffer.DefineScenery);
        }
        if (row.Passage is not null) offers.Add(WorldCandidateOffer.ShowPhrase);
        if (row.Declaration is not null) offers.Add(WorldCandidateOffer.ShowTarget);
        offers.Add(row.IsIgnored ? WorldCandidateOffer.Unignore : WorldCandidateOffer.Ignore);
        return offers;
    }

    /// <summary>What an offer's button says.</summary>
    public static string OfferTitle(WorldCandidateAction action, WorldCandidateRow row) => action.Offer switch
    {
        WorldCandidateOffer.AddWord => $"+ {action.Word}",
        WorldCandidateOffer.DefineScenery => "Add as scenery",
        WorldCandidateOffer.Ignore => "Ignore",
        WorldCandidateOffer.Unignore => "Stop ignoring",
        WorldCandidateOffer.ShowPhrase => "In prose",
        WorldCandidateOffer.ShowTarget => $"Show {row.TargetName ?? "the match"}",
        _ => "Write the description",
    };
}

/// <summary>
/// What the author has done to the cards since the last analysis (D25). The analysis
/// describes the story as it was BUILT and keeps reporting a finding the author has just
/// fixed; this record lets each card answer for itself until the next build replaces it.
/// Kept apart from the ignore list on purpose: a dismissal is a decision about the story
/// that outlives the session, while this is a fact about a build that is already stale.
/// </summary>
internal sealed class WorldCandidateSession
{
    private readonly Dictionary<string, HashSet<string>> _accepted = new(StringComparer.Ordinal);
    private readonly HashSet<string> _completed = new(StringComparer.Ordinal);
    private readonly Dictionary<string, int> _declared = new(StringComparer.Ordinal);

    /// <summary>
    /// Records an accepted word, then asks THE RECURRING CHECK (David's ruling): is this card
    /// done? The last word completes it — fixed, not tolerated, so it must not need dismissing.
    /// </summary>
    /// <param name="row">The card the word was accepted on.</param>
    /// <param name="word">The word added.</param>
    /// <returns>True when that word finished the card.</returns>
    public bool Accept(WorldCandidateRow row, string word)
    {
        if (row.Phrase is not { } phrase) return false;
        if (!_accepted.TryGetValue(phrase, out var taken)) _accepted[phrase] = taken = new HashSet<string>(StringComparer.Ordinal);
        taken.Add(word);
        if (row.UnknownWords.All(taken.Contains)) _completed.Add(phrase);
        return _completed.Contains(phrase);
    }

    /// <summary>Records a phrase declared into existence, and the line its declaration landed on.</summary>
    public void Declare(string phrase, int line) => _declared[phrase] = line;

    /// <summary>One row, brought up to date with what the author has done since the build.</summary>
    /// <param name="row">The row as the analysis reported it.</param>
    /// <returns>The row the author should see now.</returns>
    public WorldCandidateRow Advance(WorldCandidateRow row)
    {
        if (row.Phrase is not { } phrase) return row;
        if (_declared.TryGetValue(phrase, out var line)) return row.DeclaredAwaitingDescription(line);
        if (!_accepted.TryGetValue(phrase, out var taken) || taken.Count == 0) return row;
        var left = row.UnknownWords.Where(w => !taken.Contains(w)).ToList();
        return row.WithUnknownWords(left, left.Count == 0 || _completed.Contains(phrase));
    }
}
