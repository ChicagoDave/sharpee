// The part of `sharpee world-index`'s document the Incomplete view reads, typed.
//
// Ported from SharpeeIDE/World/WorldIndexDocument.swift — only the surfaces Incomplete
// needs: the four finding classes and their counts, the passages they sit in, the role
// table (D12), and every declaration's authored name, span and room (Amendment 2). The Map
// and Reach views read the same document as untyped JSON and are not moved onto this.
//
// THE SAME LENIENCY AS THE SWIFT DECODER, AND THE SAME STRICTNESS. The counts and the three
// prose-finding lists are required: a document without them is not one this view can show.
// `edges` and `undescribed` default to empty, an unknown passage kind reads as a response,
// and an unknown role word ranks as atmosphere — each only decides ranking or wording, and
// refusing a whole document over one of them would blank the tab.
//
// THE PROSE IS NOT RE-READ HERE. The macOS head re-heads every passage with Apple's NLTagger
// and unions what it finds (ADR-321 D11). David's Q3 ruling (d), 2026-11-29: this head shows
// the analyzer's findings as they are — they already carry ADR-407's portable tagger — and
// the measured difference is recorded in WorldIncompleteView's header and PaneHost's README.
//
// Public interface: WorldIndexDocument (Read, Incomplete, Roles, Declarations, RoleAt),
// WorldSourceSpan, WorldEntityDeclaration, WorldProseKind, WorldProseSite, WorldIncomplete,
// WorldIncompleteCounts, WorldMissingWordFinding, WorldAmbiguousFinding,
// WorldNoObjectFinding, WorldMentionRole, WorldMentionRoles.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using System.Text.Json;
using System.Text.Json.Serialization;

namespace PaneHost.Shell;

/// <summary>A region of `.story` source. Lines and columns are 1-based.</summary>
internal sealed record WorldSourceSpan(int Line, int Column, int EndLine, int EndColumn);

/// <summary>What an entity is called, where the author declared it, and the room it starts in.</summary>
/// <param name="Name">The author's own name for it, e.g. `tiring-house door`.</param>
/// <param name="Span">Where its declaration sits, when the IR carried one.</param>
/// <param name="Room">
/// The room it is in at the start — itself when it IS a room; null when nothing places it.
/// </param>
internal sealed record WorldEntityDeclaration(string Name, WorldSourceSpan? Span, string? Room);

/// <summary>What kind of passage a phrase was read from.</summary>
internal enum WorldProseKind { Description, FirstVisit, Response }

/// <summary>Where a passage sits, and what fired it (ADR-321 Amendment 1, D10).</summary>
/// <param name="Key">The locale-table key — always present, and the attribution of record.</param>
/// <param name="Kind">What kind of passage it is.</param>
/// <param name="Owner">The entity it hangs off, when one does.</param>
/// <param name="OwnerName">That entity's display name, when there is one.</param>
/// <param name="FiredBy">The clause or action that fires it, e.g. `on opening`.</param>
/// <param name="Span">Where the WHOLE passage sits (Amendment 2).</param>
/// <param name="Text">The whole passage.</param>
internal sealed record WorldProseSite(
    string Key, WorldProseKind Kind, string? Owner, string? OwnerName, string? FiredBy,
    WorldSourceSpan? Span, string Text)
{
    /// <summary>The passage's first line, for the surfaces that only label a finding.</summary>
    public int? Line => Span?.Line;

    /// <summary>
    /// What to call this passage: the owning entity's name, else the clause that fires it,
    /// else the phrase key. Never empty — a finding the author cannot locate is one they
    /// cannot act on.
    /// </summary>
    public string Label =>
        !string.IsNullOrEmpty(OwnerName) ? OwnerName!
        : !string.IsNullOrEmpty(FiredBy) ? FiredBy!
        : Key;
}

/// <summary>How many of each Incomplete class the story raised.</summary>
internal sealed record WorldIncompleteCounts(int MissingWord, int Ambiguous, int NoObject, int Undescribed);

/// <summary>Prose naming a real thing by a word that thing does not answer to.</summary>
/// <param name="Entity">The one thing the phrase resolves to.</param>
/// <param name="Missing">The words that thing does not answer to.</param>
/// <param name="KnownAs">The words it does answer to.</param>
/// <param name="Matched">The word that reached this target.</param>
internal sealed record WorldMissingWordFinding(
    WorldProseSite Site, string Phrase, string Entity,
    IReadOnlyList<string> Missing, IReadOnlyList<string> KnownAs, string Matched);

/// <summary>Prose naming something two or more things answer to.</summary>
/// <param name="Candidates">Everything the phrase reaches.</param>
/// <param name="Matched">The word or phrase that reached them all.</param>
internal sealed record WorldAmbiguousFinding(
    WorldProseSite Site, string Phrase, IReadOnlyList<string> Candidates, string Matched);

/// <summary>Prose naming something that does not exist.</summary>
internal sealed record WorldNoObjectFinding(WorldProseSite Site, string Phrase);

/// <summary>A candidate list, never an error list (ADR-321 D6).</summary>
/// <param name="Undescribed">Things the story declares and never describes, by id (Amendment 3).</param>
internal sealed record WorldIncomplete(
    WorldIncompleteCounts Counts,
    IReadOnlyList<WorldMissingWordFinding> MissingWord,
    IReadOnlyList<WorldAmbiguousFinding> Ambiguous,
    IReadOnlyList<WorldNoObjectFinding> NoObject,
    IReadOnlyList<string> Undescribed);

/// <summary>Where a mention sits on the story's spine (D12).</summary>
internal enum WorldMentionRole { ProgressionInfo, Tool, AtmosphereInfo }

/// <summary>The role bands' order and wire words.</summary>
internal static class WorldMentionRoles
{
    /// <summary>The bands in display order, most urgent first.</summary>
    public static readonly IReadOnlyList<WorldMentionRole> Bands =
        new[] { WorldMentionRole.ProgressionInfo, WorldMentionRole.Tool, WorldMentionRole.AtmosphereInfo };

    /// <summary>How high a role sorts — lower is more urgent.</summary>
    /// <param name="role">The role.</param>
    /// <returns>0 for progression, 1 for tools, 2 for atmosphere.</returns>
    public static int Rank(this WorldMentionRole role) => (int)role;

    /// <summary>A wire role word, with an unknown word ranked as atmosphere (the Swift rule).</summary>
    /// <param name="word">The role word the analyzer wrote.</param>
    /// <returns>The role.</returns>
    public static WorldMentionRole Parse(string? word) => word switch
    {
        "progression-info" => WorldMentionRole.ProgressionInfo,
        "tool" => WorldMentionRole.Tool,
        _ => WorldMentionRole.AtmosphereInfo,
    };
}

/// <summary>One story's analysis, as far as the Incomplete view reads it.</summary>
internal sealed class WorldIndexDocument
{
    /// <summary>The candidate list the analyzer derived.</summary>
    public required WorldIncomplete Incomplete { get; init; }

    /// <summary>Every entity's role, by id; an entity absent from the table has none.</summary>
    public required IReadOnlyDictionary<string, WorldMentionRole> Roles { get; init; }

    /// <summary>Every declared entity: its authored name, where it was declared, its room.</summary>
    public required IReadOnlyDictionary<string, WorldEntityDeclaration> Declarations { get; init; }

    /// <summary>
    /// What a phrase found in this passage is worth, for ranking: the passage owner's role,
    /// or atmosphere when the passage has no owner or the owner has no role — sorted last,
    /// never hidden.
    /// </summary>
    /// <param name="site">The passage the phrase sits in.</param>
    /// <returns>The role to rank by.</returns>
    public WorldMentionRole RoleAt(WorldProseSite site) =>
        site.Owner is { } owner && Roles.TryGetValue(owner, out var role) ? role : WorldMentionRole.AtmosphereInfo;

    /// <summary>Reads a world-index document's Incomplete surfaces.</summary>
    /// <param name="json">The whole JSON `sharpee world-index` printed.</param>
    /// <returns>The document.</returns>
    /// <exception cref="WorldIndexSchemaException">The document speaks another schema, or none.</exception>
    /// <exception cref="JsonException">
    /// The text is not JSON, or lacks the counts or one of the three prose-finding lists.
    /// </exception>
    public static WorldIndexDocument Read(string json)
    {
        using var parsed = JsonDocument.Parse(json);
        WorldIndexSchema.Require(parsed.RootElement);
        var wire = parsed.RootElement.Deserialize<WireDocument>(Options)
                   ?? throw new JsonException("the world-index document is empty");
        var incomplete = wire.Incomplete;
        return new WorldIndexDocument
        {
            Incomplete = new WorldIncomplete(
                new WorldIncompleteCounts(incomplete.Counts.MissingWord, incomplete.Counts.Ambiguous,
                    incomplete.Counts.NoObject, incomplete.Counts.Undescribed),
                incomplete.MissingWord.Select(f => new WorldMissingWordFinding(
                    Site(f.Site), f.Phrase, f.Entity, f.Missing, f.KnownAs, f.Matched)).ToList(),
                incomplete.Ambiguous.Select(f => new WorldAmbiguousFinding(
                    Site(f.Site), f.Phrase, f.Candidates, f.Matched)).ToList(),
                incomplete.NoObject.Select(f => new WorldNoObjectFinding(Site(f.Site), f.Phrase)).ToList(),
                incomplete.Undescribed ?? new List<string>()),
            Roles = (wire.Roles ?? new Dictionary<string, string>())
                .ToDictionary(r => r.Key, r => WorldMentionRoles.Parse(r.Value)),
            Declarations = (wire.Declarations ?? new Dictionary<string, WireDeclaration>())
                .ToDictionary(d => d.Key, d => new WorldEntityDeclaration(d.Value.Name, d.Value.Span, d.Value.Room)),
        };
    }

    private static readonly JsonSerializerOptions Options = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
    };

    /// <summary>A wire site, with an unknown or absent kind read as a response.</summary>
    private static WorldProseSite Site(WireSite site) => new(
        site.Key,
        site.Kind switch
        {
            "description" => WorldProseKind.Description,
            "first-visit" => WorldProseKind.FirstVisit,
            _ => WorldProseKind.Response,
        },
        site.Owner, site.OwnerName, site.FiredBy, site.Span, site.Text);

    // The wire shapes. `required` makes the decoder refuse a document missing what the
    // view cannot do without; everything else is optional on purpose (see the header).

    private sealed class WireDocument
    {
        [JsonRequired] public WireIncomplete Incomplete { get; set; } = null!;
        public Dictionary<string, string>? Roles { get; set; }
        public Dictionary<string, WireDeclaration>? Declarations { get; set; }
    }

    private sealed class WireIncomplete
    {
        [JsonRequired] public WireCounts Counts { get; set; } = null!;
        [JsonRequired] public List<WireMissingWord> MissingWord { get; set; } = null!;
        [JsonRequired] public List<WireAmbiguous> Ambiguous { get; set; } = null!;
        [JsonRequired] public List<WireNoObject> NoObject { get; set; } = null!;
        public List<string>? Undescribed { get; set; }
    }

    private sealed class WireCounts
    {
        [JsonRequired] public int MissingWord { get; set; }
        [JsonRequired] public int Ambiguous { get; set; }
        [JsonRequired] public int NoObject { get; set; }
        [JsonRequired] public int Undescribed { get; set; }
    }

    private sealed class WireSite
    {
        [JsonRequired] public string Key { get; set; } = "";
        public string? Kind { get; set; }
        public string? Owner { get; set; }
        public string? OwnerName { get; set; }
        public string? FiredBy { get; set; }
        public WorldSourceSpan? Span { get; set; }
        [JsonRequired] public string Text { get; set; } = "";
    }

    private sealed class WireMissingWord
    {
        [JsonRequired] public WireSite Site { get; set; } = null!;
        [JsonRequired] public string Phrase { get; set; } = "";
        [JsonRequired] public string Entity { get; set; } = "";
        [JsonRequired] public List<string> Missing { get; set; } = null!;
        [JsonRequired] public List<string> KnownAs { get; set; } = null!;
        [JsonRequired] public string Matched { get; set; } = "";
    }

    private sealed class WireAmbiguous
    {
        [JsonRequired] public WireSite Site { get; set; } = null!;
        [JsonRequired] public string Phrase { get; set; } = "";
        [JsonRequired] public List<string> Candidates { get; set; } = null!;
        [JsonRequired] public string Matched { get; set; } = "";
    }

    private sealed class WireNoObject
    {
        [JsonRequired] public WireSite Site { get; set; } = null!;
        [JsonRequired] public string Phrase { get; set; } = "";
    }

    private sealed class WireDeclaration
    {
        [JsonRequired] public string Name { get; set; } = "";
        public WorldSourceSpan? Span { get; set; }
        public string? Room { get; set; }
    }
}
