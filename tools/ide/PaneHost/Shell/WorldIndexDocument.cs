// Reading the document `sharpee world-index` writes.
//
// THE DOCUMENT'S SHAPE IS GENERATED, NOT WRITTEN HERE. PaneHost.Protocol.WorldIndexDocument and
// every record under it come from packages/world-index/src/document.ts through `repokit
// protocol` (Generated/SharpeeProtocol.cs; ADR-352, ADR-411's plan ruling R-9). This file used
// to carry a hand-typed copy of part of that shape, and the Map and Reach views read the rest
// as untyped JSON. Both are gone: Map and Research read the one typed document.
//
// WHAT IS HAND-WRITTEN, AND WHY IT STAYS SO:
//   - the read itself: the schema gate, then the choice between the two outcomes the analyzer
//     writes. A union of records has no native form, so the reader looks at `ok` first.
//   - the reading conveniences the views share: what to call a passage, how a role ranks, and
//     a span as the region of source the shell reveals.
//
// THE READ IS STRICT. The schema names the shape: a document of the schema this head reads
// that lacks a field, or carries a role or passage kind the contract does not list, is
// refused whole (JsonException). The hand-typed reader let some of those through with a
// default; under one schema name they are a broken contract, not a variation.
//
// Public interface: WorldIndexReader (Read), WorldIndexFailedException, WorldSourceSpan,
// WorldMentionRoles (Bands, Rank), WorldIndexReading (RoleAt, Label, Line, ToWorldSpan, NameOf).
// Owner context: tools/ide — the Avalonia desktop head's shell.

using System.Text.Json;
using PaneHost.Protocol;

namespace PaneHost.Shell;

/// <summary>A region of `.story` source the shell reveals. Lines and columns are 1-based.</summary>
internal sealed record WorldSourceSpan(int Line, int Column, int EndLine, int EndColumn);

/// <summary>The analyzer answered with its failure document: there is no analysis to show.</summary>
internal sealed class WorldIndexFailedException : IOException
{
    /// <summary>The cause, as the word the analyzer wrote.</summary>
    public FailureCause Cause { get; }

    /// <param name="cause">The cause the failure document names.</param>
    /// <param name="message">The analyzer's own sentence, fit to show the author.</param>
    public WorldIndexFailedException(FailureCause cause, string message) : base(message) => Cause = cause;
}

/// <summary>Reads a world-index document.</summary>
internal static class WorldIndexReader
{
    /// <summary>Reads the analysis `sharpee world-index` printed.</summary>
    /// <param name="json">The whole JSON document.</param>
    /// <returns>The analysis.</returns>
    /// <exception cref="WorldIndexSchemaException">The document speaks another schema, or none.</exception>
    /// <exception cref="WorldIndexFailedException">The analyzer wrote its failure document.</exception>
    /// <exception cref="JsonException">The text is not JSON, or does not hold what the schema promises.</exception>
    public static WorldIndexDocument Read(string json)
    {
        using var parsed = JsonDocument.Parse(json);
        var root = parsed.RootElement;
        WorldIndexSchema.Require(root);
        if (root.TryGetProperty("ok", out var ok) && ok.ValueKind == JsonValueKind.False)
        {
            var failed = root.Deserialize<WorldIndexFailure>()
                         ?? throw new JsonException("the world-index failure document is empty");
            throw new WorldIndexFailedException(failed.Failure.Cause, failed.Failure.Message);
        }
        return root.Deserialize<WorldIndexDocument>()
               ?? throw new JsonException("the world-index document is empty");
    }
}

/// <summary>The role bands' order.</summary>
internal static class WorldMentionRoles
{
    /// <summary>The bands in display order, most urgent first.</summary>
    public static readonly IReadOnlyList<MentionRole> Bands =
        new[] { MentionRole.ProgressionInfo, MentionRole.Tool, MentionRole.AtmosphereInfo };

    /// <summary>How high a role sorts — lower is more urgent.</summary>
    /// <param name="role">The role.</param>
    /// <returns>0 for progression, 1 for tools, 2 for atmosphere.</returns>
    public static int Rank(this MentionRole role) => role switch
    {
        MentionRole.ProgressionInfo => 0,
        MentionRole.Tool => 1,
        _ => 2,
    };
}

/// <summary>What the World views ask of the generated document, beyond its fields.</summary>
internal static class WorldIndexReading
{
    /// <summary>
    /// What a phrase found in this passage is worth, for ranking: the passage owner's role,
    /// or atmosphere when the passage has no owner or the owner has no role — sorted last,
    /// never hidden.
    /// </summary>
    /// <param name="document">The analysis.</param>
    /// <param name="site">The passage the phrase sits in.</param>
    /// <returns>The role to rank by.</returns>
    public static MentionRole RoleAt(this WorldIndexDocument document, ProseSite site) =>
        site.Owner is { } owner && document.Roles.TryGetValue(owner, out var role) ? role : MentionRole.AtmosphereInfo;

    /// <summary>The author's own name for a thing or a room; its id when nothing declares it.</summary>
    /// <param name="document">The analysis.</param>
    /// <param name="id">The entity id a record names.</param>
    /// <returns>The declared name, or the id.</returns>
    public static string NameOf(this WorldIndexDocument document, string id) =>
        document.Declarations.TryGetValue(id, out var declared) ? declared.Name : id;

    /// <summary>
    /// What to call a passage: the owning entity's name, else the clause that fires it, else
    /// the phrase key. Never empty — a finding the author cannot locate is one they cannot
    /// act on.
    /// </summary>
    /// <param name="site">The passage.</param>
    /// <returns>Its label.</returns>
    public static string Label(this ProseSite site) =>
        !string.IsNullOrEmpty(site.OwnerName) ? site.OwnerName!
        : !string.IsNullOrEmpty(site.FiredBy) ? site.FiredBy!
        : site.Key;

    /// <summary>The passage's first line, for the surfaces that only label a finding.</summary>
    /// <param name="site">The passage.</param>
    /// <returns>Its first line, or null when the document carries no span for it.</returns>
    public static int? Line(this ProseSite site) => site.Span?.Line;

    /// <summary>A wire span as the region of source the shell reveals.</summary>
    /// <param name="span">The span the document carries.</param>
    /// <returns>The same region.</returns>
    public static WorldSourceSpan ToWorldSpan(this DiagnosticSpan span) =>
        new(span.Line, span.Column, span.EndLine, span.EndColumn);
}
