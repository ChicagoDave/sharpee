// The story's index: every room, region, thing, person, action and phrase the IR
// declares, as rows that carry where they were written.
//
// ONE READER OF THE IR, TWO CONSUMERS. The Index tab lists these rows; the build panel's
// closing banner counts them. They were never allowed to disagree, and the cheapest way to
// keep that true is for the banner to count the rows the Index shows rather than to walk
// the IR a second time with its own copy of the bucketing rules.
//
// The rules are the shipping app's (SharpeeIDE/Compose/StoryIndex.swift):
//   - an entity is counted and listed ONCE, in the first bucket it matches: room, then
//     region, then person (or playable), then thing;
//   - a phrase key containing a dot is a platform id synthesized when prose is lowered, not
//     something an author wrote — an author cannot type a dot in a phrase name — so it is
//     neither listed nor counted;
//   - entities and actions sort by name, case-insensitively; phrases keep the IR's order;
//   - an empty section is omitted rather than shown empty;
//   - a thing's row carries what it answers to: its aka words and the forms the compiler
//     gave it, written or worked out, read off the IR and never worked out here;
//   - a room's row carries the room lens (ADR-360 D8): where its heading and description
//     come from, read off the IR's two text-source fields and never worked out here. A
//     room with no description is marked, because LOOK there shows only its name.
//
//
// READ THROUGH THE GENERATED TYPES (#657, ADR-352). The IR is decoded into
// PaneHost.Protocol.ComposeStoryIR, the projection `./repokit protocol` generates from the
// TypeScript wire contract — the same projection the Swift head decodes. A wire field renamed
// TS-side regenerates that file, and every member this reader names then fails the C# build
// instead of returning null at run time. An IR missing a member the projection requires does
// not decode, and yields no index.
//
// Public interface: StoryIndex.Read, StoryIndex.NamingSummary, StoryIndex.RoomLensOf, RoomLens,
// RoomTextSource, StoryIndexDocument, IndexSection, IndexRow, IndexSpan.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using System.Text.Json;
using PaneHost.Protocol;

namespace PaneHost.Shell;

/// <summary>Where a row was written, for navigate-to-source.</summary>
/// <param name="File">
/// The source file relative to the story folder, or null when the IR names none — which is
/// how it says "the story's own file". A single-file story carries no `file` on any span,
/// so treating its absence as "no location" loses navigation for every declaration in it.
/// </param>
/// <param name="Line">1-based line.</param>
/// <param name="Column">1-based column.</param>
internal readonly record struct IndexSpan(string? File, int Line, int Column);

/// <summary>One listed declaration.</summary>
/// <param name="Title">What the author called it.</param>
/// <param name="Detail">A dim qualifier — its other kinds, "playable", a module path — or null.</param>
/// <param name="IsCode">True for rows that are identifiers rather than prose names.</param>
/// <param name="Span">Where it was written, or null when the IR carries no span.</param>
/// <param name="IsWarning">True when the detail marks something the author still owes: a room with no description.</param>
internal sealed record IndexRow(string Title, string? Detail, bool IsCode, IndexSpan? Span, bool IsWarning = false);

/// <summary>Where one of a room's two texts comes from (ADR-360 D8).</summary>
/// <param name="Kind">Its own block, a region's `rooms` group, or nothing written.</param>
/// <param name="First">The group's first created name; empty unless <paramref name="Kind"/> is a group.</param>
/// <param name="Last">The group's last created name; empty unless <paramref name="Kind"/> is a group.</param>
internal readonly record struct RoomTextSource(ComposeStoryIRTextSourceFrom Kind, string First, string Last);

/// <summary>
/// Where one room's heading and description come from (ADR-360 D8). Built from the IR's
/// <c>roomNameSource</c> and <c>descriptionSource</c> fields alone: the analyzer decided these
/// once, and the Index shows them without looking at the phrasebook or the region (ADR-360
/// AC-9). Ported from SharpeeIDE/Compose/StoryIndex.swift's <c>RoomLens</c>, wording included.
/// </summary>
/// <param name="Heading">Where the `room name` heading comes from; nothing written means the room's name is the heading.</param>
/// <param name="Description">Where the description comes from; nothing written means LOOK shows only the name.</param>
internal readonly record struct RoomLens(RoomTextSource Heading, RoomTextSource Description)
{
    /// <summary>True for a room with no description: the case the compiler warns about, which the Index marks.</summary>
    public bool HasNoDescription => Description.Kind == ComposeStoryIRTextSourceFrom.None;

    /// <summary>The one-line reading of both sources, for the row's detail.</summary>
    public string Summary
    {
        get
        {
            const ComposeStoryIRTextSourceFrom own = ComposeStoryIRTextSourceFrom.Own, group = ComposeStoryIRTextSourceFrom.Group;
            if (Heading.Kind == own && Description.Kind == own) return "own heading and description";
            if (Heading.Kind == group && Heading == Description)
                return $"heading and description from {Heading.First} … {Heading.Last}";
            return $"{Phrase(Heading, "heading", "heading from its name")} · {Phrase(Description, "description", "no description")}";
        }
    }

    /// <summary>One source in words: "own heading", "description from the Maze 61 … the Maze 71", or what nothing written means.</summary>
    private static string Phrase(RoomTextSource source, string noun, string whenNothingWritten) => source.Kind switch
    {
        ComposeStoryIRTextSourceFrom.Own => $"own {noun}",
        ComposeStoryIRTextSourceFrom.Group => $"{noun} from {source.First} … {source.Last}",
        ComposeStoryIRTextSourceFrom.None => whenNothingWritten,
        _ => throw new ArgumentOutOfRangeException(nameof(source), source.Kind, "not a text source the IR writes."),
    };
}

/// <summary>The six kinds of thing a story declares, in the order they are shown.</summary>
internal enum IndexSectionKind { Rooms, Regions, Things, People, Actions, Phrases }

/// <summary>One section of the index — never empty; an empty one is omitted instead.</summary>
internal sealed record IndexSection(IndexSectionKind Kind, IReadOnlyList<IndexRow> Rows)
{
    /// <summary>The section's heading.</summary>
    public string Title => Kind switch
    {
        IndexSectionKind.Rooms => "Rooms",
        IndexSectionKind.Regions => "Regions",
        IndexSectionKind.Things => "Things",
        IndexSectionKind.People => "People",
        IndexSectionKind.Actions => "Actions",
        _ => "Phrases",
    };

    /// <summary>The singular noun one row of this section is, for the build banner.</summary>
    public string Singular => Kind switch
    {
        IndexSectionKind.Rooms => "room",
        IndexSectionKind.Regions => "region",
        IndexSectionKind.Things => "thing",
        IndexSectionKind.People => "person",
        IndexSectionKind.Actions => "action",
        _ => "phrase",
    };

    /// <summary>Its plural, which is not always the singular plus an s.</summary>
    public string Plural => Kind == IndexSectionKind.People ? "people" : Singular + "s";
}

/// <summary>A story's index, as read from the IR a build emitted.</summary>
/// <param name="Title">The story's title.</param>
/// <param name="Id">Its id — what the build names its output after.</param>
/// <param name="Version">Its version, or an empty string.</param>
/// <param name="Authors">Its authors, in the order the IR lists them.</param>
/// <param name="Sections">The non-empty sections, in display order.</param>
internal sealed record StoryIndexDocument(
    string Title,
    string Id,
    string Version,
    IReadOnlyList<string> Authors,
    IReadOnlyList<IndexSection> Sections);

/// <summary>Reads a story IR into its index.</summary>
internal static class StoryIndex
{
    /// <summary>
    /// Decodes a story IR through the generated projection, or returns null when it is not
    /// JSON or lacks a member the projection requires.
    /// </summary>
    /// <param name="irJson">The contents of a build's `dist/&lt;id&gt;.ir.json`.</param>
    /// <returns>The decoded IR, or null.</returns>
    internal static ComposeStoryIR? Decode(string irJson)
    {
        try { return JsonSerializer.Deserialize<ComposeStoryIR>(irJson); }
        catch (JsonException) { return null; }
    }

    /// <summary>
    /// Reads the index from a story IR, or returns null when the IR does not decode —
    /// a missing index is a quiet omission, never a failed build.
    /// </summary>
    /// <param name="irJson">The contents of a build's `dist/&lt;id&gt;.ir.json`.</param>
    internal static StoryIndexDocument? Read(string irJson) =>
        Decode(irJson) is { } ir ? Read(ir) : null;

    /// <summary>Reads the index from an already-decoded story IR.</summary>
    /// <param name="ir">The decoded IR.</param>
    internal static StoryIndexDocument Read(ComposeStoryIR ir)
    {
        var fields = ir.Meta.Fields;
        var authors = fields.Authors.Where(a => !string.IsNullOrWhiteSpace(a)).ToArray();

        List<IndexRow> rooms = new(), regions = new(), things = new(), people = new();

        var entities = (ir.Entities ?? Array.Empty<ComposeStoryIREntity>())
            .OrderBy(e => e.Name, StringComparer.OrdinalIgnoreCase);

        foreach (var entity in entities)
        {
            var kinds = entity.Kinds.Select(k => k.Name).Where(k => !string.IsNullOrEmpty(k)).ToArray();
            var playable = entity.IsPlayable;
            var name = entity.Name;
            var span = SpanOf(entity.Span);

            if (kinds.Contains("room"))
            {
                var extra = string.Join(", ", kinds.Where(k => k != "room"));
                var lens = RoomLensOf(entity);
                var parts = new[] { extra.Length == 0 ? null : extra, lens?.Summary }
                    .Where(p => p is not null)
                    .ToArray();
                rooms.Add(new IndexRow(name, parts.Length == 0 ? null : string.Join(" · ", parts), false, span,
                    IsWarning: lens?.HasNoDescription ?? false));
            }
            else if (kinds.Contains("region"))
            {
                regions.Add(new IndexRow(name, null, false, span));
            }
            else if (kinds.Contains("person") || playable)
            {
                people.Add(new IndexRow(name, playable ? "playable" : null, false, span));
            }
            else
            {
                var every = string.Join(", ", kinds);
                var parts = new[] { every.Length == 0 ? null : every, NamingSummary(entity) }
                    .Where(p => p is not null)
                    .ToArray();
                things.Add(new IndexRow(name, parts.Length == 0 ? null : string.Join(" · ", parts), false, span));
            }
        }

        var actions = (ir.Actions ?? Array.Empty<ComposeStoryIRActionDef>())
            .OrderBy(a => a.Name, StringComparer.OrdinalIgnoreCase)
            .Select(a => new IndexRow(a.Name, null, false, SpanOf(a.Span)))
            .ToArray();

        var phrases = AuthoredPhrases(ir).ToArray();

        var all = new (IndexSectionKind Kind, IReadOnlyList<IndexRow> Rows)[]
        {
            (IndexSectionKind.Rooms, rooms),
            (IndexSectionKind.Regions, regions),
            (IndexSectionKind.Things, things),
            (IndexSectionKind.People, people),
            (IndexSectionKind.Actions, actions),
            (IndexSectionKind.Phrases, phrases),
        };

        return new StoryIndexDocument(
            ir.Meta.Title,
            fields.Id ?? "story",
            fields.StoryVersion ?? string.Empty,
            authors,
            all.Where(s => s.Rows.Count > 0)
               .Select(s => new IndexSection(s.Kind, s.Rows))
               .ToArray());
    }

    /// <summary>
    /// The phrases an author actually wrote, in the default locale. A dotted key is a
    /// platform id from lowering prose (`hall.description`), not an authored name.
    /// </summary>
    private static IEnumerable<IndexRow> AuthoredPhrases(ComposeStoryIR ir)
    {
        if (ir.Phrases is not { } phrases
            || !phrases.Locales.TryGetValue(phrases.DefaultLocale, out var book))
            yield break;

        foreach (var entry in book)
        {
            if (entry.Key.Contains('.')) continue;
            // A phrase without a span is still a phrase the author wrote, just one this
            // reader cannot locate.
            yield return new IndexRow(entry.Key, null, true, SpanOf(entry.Value.Span));
        }
    }

    /// <summary>
    /// What a thing answers to besides its name: its aka words, and the forms the compiler
    /// gave it, each marked written or worked out (ADR-409 D7.3). Ported from
    /// SharpeeIDE/Compose/StoryIndex.swift's <c>namingSummary(of:)</c>, wording included.
    /// </summary>
    /// <remarks>
    /// Read off the IR's <c>aka</c> and <c>forms</c> alone; nothing is worked out here. The
    /// name's other form is whichever of <c>forms.singular</c> and <c>forms.plural</c> the name
    /// is not, and it carries <c>forms.origin</c>; an aka word's form is always worked out.
    /// Forms whose name is neither their singular nor their plural (an IR the loader refuses)
    /// are left out rather than guessed at.
    /// </remarks>
    /// <param name="entity">An IR entity.</param>
    /// <returns>
    /// e.g. <c>aka crocks · also answers to jar (worked out), crock (worked out)</c>, or null
    /// when the entity has no aka and no forms.
    /// </returns>
    internal static string? NamingSummary(ComposeStoryIREntity entity)
    {
        var parts = new List<string>();
        var aka = entity.Aka.Where(a => !string.IsNullOrEmpty(a)).ToArray();
        if (aka.Length > 0) parts.Add("aka " + string.Join(", ", aka));

        var name = entity.Name;
        if (entity.Forms is { } forms && (name == forms.Singular || name == forms.Plural))
        {
            var other = name == forms.Plural ? forms.Singular : forms.Plural;
            var written = forms.Origin == ComposeStoryIREntityFormsOrigin.Written;
            var answers = new List<string>();
            if (other != name) answers.Add($"{other} ({(written ? "written" : "worked out")})");
            foreach (var akaForm in forms.Aka) answers.Add($"{akaForm.Form} (worked out)");
            if (answers.Count > 0) parts.Add("also answers to " + string.Join(", ", answers));
        }
        return parts.Count == 0 ? null : string.Join(" · ", parts);
    }

    /// <summary>The room lens for an entity, read off its two text-source fields (ADR-360 D8).</summary>
    /// <param name="entity">An IR entity; rooms carry both fields.</param>
    /// <returns>The lens, or null when the IR carries neither field or only one of them (a non-room).</returns>
    internal static RoomLens? RoomLensOf(ComposeStoryIREntity entity) =>
        entity.RoomNameSource is { } heading && entity.DescriptionSource is { } description
            ? new RoomLens(SourceOf(heading), SourceOf(description))
            : null;

    /// <summary>
    /// One text source off the wire. The analyzer writes the group's two names whenever
    /// `from` is 'group'; a short list is a wire defect, shown as a group with a name
    /// missing rather than hidden.
    /// </summary>
    private static RoomTextSource SourceOf(ComposeStoryIRTextSource wire)
    {
        if (wire.From != ComposeStoryIRTextSourceFrom.Group) return new RoomTextSource(wire.From, string.Empty, string.Empty);

        var names = wire.Group ?? Array.Empty<string>();
        return new RoomTextSource(wire.From, names.Count > 0 ? names[0] : string.Empty, names.Count > 0 ? names[^1] : string.Empty);
    }

    /// <summary>A row's location, from the IR's span.</summary>
    private static IndexSpan? SpanOf(DiagnosticSpan? span) =>
        span is null ? null : new IndexSpan(span.File, span.Line, span.Column);
}
