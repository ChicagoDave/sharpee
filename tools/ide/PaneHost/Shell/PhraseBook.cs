// The one reader of the phrase table a check returns (ADR-415 D3): every phrase the story
// writes, with its texts, its use count and the things that have their own text for it; and
// every place a phrase name is written, which the editor draws as a pill.
//
// ONE READER, SEVERAL CONSUMERS. The pills, the card under the line and the Index's Phrases
// section all read these rows, so they cannot disagree about what a phrase is.
//
// IT HOLDS NOTHING OF CHORD'S. No pattern, table or parser: a name is where the compiler says
// it is (the spans), a phrase is what the compiler says it is (the table), and a use is what
// the compiler reports. The use count is ADR-415 D5's: the uses whose `phrase` is the
// phrase's own key, so a thing's own text and a phrasebook entry add nothing to the
// story-wide phrase's count.
//
// Public interface: PhraseBook.From, Rows, Sites, Declared, DefaultLocale; PhraseRow; PhraseSite;
// PhraseStrategies (All, Word, Says, InOrder).
// Owner context: tools/ide — the Avalonia desktop head's shell.

using PaneHost.Protocol;

namespace PaneHost.Shell;

/// <summary>One phrase as it is written: in a locale's table, or in a phrasebook.</summary>
/// <param name="Key">Its key: the name, or `thing.name` for a thing's own text.</param>
/// <param name="Locale">The locale whose table holds it; null for a phrasebook's entry.</param>
/// <param name="Phrasebook">The phrasebook that holds it; null for a locale's phrase.</param>
/// <param name="Entry">The phrase as the compiler reported it.</param>
/// <param name="ThingName">The thing whose own text this is, by the name the author gave it; otherwise null.</param>
/// <param name="UseCount">How many places print this phrase's text (default locale only).</param>
/// <param name="ThingsWithOwnText">On a story-wide phrase of the default locale, the things that have their own text under its name.</param>
internal sealed record PhraseRow(
    string Key,
    string? Locale,
    string? Phrasebook,
    ComposeStoryIRPhraseEntry Entry,
    string? ThingName,
    int UseCount,
    IReadOnlyList<string> ThingsWithOwnText)
{
    /// <summary>Its texts, in the order written.</summary>
    public IReadOnlyList<string> Texts =>
        (Entry.Variants ?? Array.Empty<ComposeStoryIRPhraseText>()).Select(v => v.Text).ToArray();

    /// <summary>
    /// How its texts are given out: the word written, or `cycling` for several texts with no
    /// word, which is what the runtime does with them (David, 2026-12-18: D-15). Null for a
    /// phrase with one text.
    /// </summary>
    public ComposeStoryIRPhraseStrategy? GivenOut =>
        Texts.Count > 1 ? Entry.Strategy ?? ComposeStoryIRPhraseStrategy.Cycling : null;
}

/// <summary>Chord's five strategy words, and what the grid says beside each (David, 2026-12-18: D-18).</summary>
internal static class PhraseStrategies
{
    /// <summary>The five, in the order the grid's menu lists them.</summary>
    public static readonly IReadOnlyList<ComposeStoryIRPhraseStrategy> All = new[]
    {
        ComposeStoryIRPhraseStrategy.Cycling, ComposeStoryIRPhraseStrategy.Stopping,
        ComposeStoryIRPhraseStrategy.FirstTime, ComposeStoryIRPhraseStrategy.Randomly,
        ComposeStoryIRPhraseStrategy.Sticky,
    };

    /// <summary>The word as Chord writes it.</summary>
    /// <exception cref="ArgumentOutOfRangeException">The value is not one of the five.</exception>
    public static string Word(ComposeStoryIRPhraseStrategy strategy) => strategy switch
    {
        ComposeStoryIRPhraseStrategy.Cycling => "cycling",
        ComposeStoryIRPhraseStrategy.Stopping => "stopping",
        ComposeStoryIRPhraseStrategy.FirstTime => "first-time",
        ComposeStoryIRPhraseStrategy.Randomly => "randomly",
        ComposeStoryIRPhraseStrategy.Sticky => "sticky",
        _ => throw new ArgumentOutOfRangeException(nameof(strategy), strategy, "not a strategy word"),
    };

    /// <summary>What the word does, in plain words.</summary>
    /// <exception cref="ArgumentOutOfRangeException">The value is not one of the five.</exception>
    public static string Says(ComposeStoryIRPhraseStrategy strategy) => strategy switch
    {
        ComposeStoryIRPhraseStrategy.Cycling => "in turn, then round again",
        ComposeStoryIRPhraseStrategy.Stopping => "in turn, then the last one stays",
        ComposeStoryIRPhraseStrategy.FirstTime => "the first once, the second ever after",
        ComposeStoryIRPhraseStrategy.Randomly => "any one, picked fresh each time",
        ComposeStoryIRPhraseStrategy.Sticky => "one picked at random, and kept",
        _ => throw new ArgumentOutOfRangeException(nameof(strategy), strategy, "not a strategy word"),
    };

    /// <summary>True when the texts are given out in the order written, so the grid numbers them; false when one is picked at random, so it dots them.</summary>
    public static bool InOrder(ComposeStoryIRPhraseStrategy strategy) =>
        strategy is not (ComposeStoryIRPhraseStrategy.Randomly or ComposeStoryIRPhraseStrategy.Sticky);
}

/// <summary>One place a phrase name is written.</summary>
/// <param name="Name">The name as the author wrote it there.</param>
/// <param name="Span">The span of the name itself.</param>
/// <param name="IsDefinition">True where the name's text is written; false where the name is used.</param>
/// <param name="Shows">The phrases this place stands for: one, or every phrasebook's entry when only phrasebooks supply a used name.</param>
internal sealed record PhraseSite(string Name, DiagnosticSpan Span, bool IsDefinition, IReadOnlyList<PhraseRow> Shows);

/// <summary>The phrase table of one story IR, read once.</summary>
internal sealed class PhraseBook
{
    /// <summary>Every phrase: the default locale's first, then other locales', then phrasebooks' entries.</summary>
    public IReadOnlyList<PhraseRow> Rows { get; }

    /// <summary>Every place a name is written: each named phrase's own name, and each use.</summary>
    public IReadOnlyList<PhraseSite> Sites { get; }

    /// <summary>
    /// The phrases the Index lists: the default locale's, without dotted keys (a thing's own
    /// text, and the ids Chord makes for prose).
    /// </summary>
    public IReadOnlyList<PhraseRow> Declared { get; }

    /// <summary>The story's default locale; "en-US" when the IR names none.</summary>
    public string DefaultLocale { get; }

    private PhraseBook(string defaultLocale, IReadOnlyList<PhraseRow> rows, IReadOnlyList<PhraseSite> sites,
        IReadOnlyList<PhraseRow> declared)
    {
        DefaultLocale = defaultLocale;
        Rows = rows;
        Sites = sites;
        Declared = declared;
    }

    /// <summary>Reads the phrase table and the phrasebooks of an IR; an IR with neither gives an empty book.</summary>
    /// <param name="ir">The decoded IR of a clean compile.</param>
    /// <returns>The book.</returns>
    public static PhraseBook From(ComposeStoryIR ir)
    {
        var things = (ir.Entities ?? Array.Empty<ComposeStoryIREntity>()).ToDictionary(e => e.Id, e => e.Name);
        var defaultLocale = ir.Phrases?.DefaultLocale;
        var uses = ir.Phrases?.Uses ?? Array.Empty<ComposeStoryIRPhraseUse>();
        var counts = uses.Where(u => u.Phrase is not null)
            .GroupBy(u => u.Phrase!)
            .ToDictionary(g => g.Key, g => g.Count());

        string? ThingName(string? id) => id is null ? null : things.GetValueOrDefault(id, id);

        var rows = new List<PhraseRow>();
        var locales = ir.Phrases?.Locales
            .OrderByDescending(l => l.Key == defaultLocale)
            .ToArray() ?? Array.Empty<KeyValuePair<string, IReadOnlyDictionary<string, ComposeStoryIRPhraseEntry>>>();

        foreach (var (locale, table) in locales)
        {
            var isDefault = locale == defaultLocale;
            var ownTexts = table.Values.Where(e => e.Thing is not null && e.Name is not null)
                .ToLookup(e => e.Name!, e => ThingName(e.Thing)!);

            foreach (var (key, entry) in table)
                rows.Add(new PhraseRow(key, locale, null, entry, ThingName(entry.Thing),
                    isDefault ? counts.GetValueOrDefault(key) : 0,
                    isDefault && entry.Thing is null && entry.Name is { } name
                        ? ownTexts[name].ToArray()
                        : Array.Empty<string>()));
        }

        foreach (var book in ir.Phrasebooks ?? Array.Empty<ComposeStoryIRPhrasebook>())
        foreach (var (key, entry) in book.Entries ?? new Dictionary<string, ComposeStoryIRPhraseEntry>())
            rows.Add(new PhraseRow(key, null, book.Name, entry, null, 0, Array.Empty<string>()));

        var sites = new List<PhraseSite>();
        foreach (var row in rows)
        {
            if (row.Entry is { NameSpan: { } span, Name: { } name })
                sites.Add(new PhraseSite(name, span, IsDefinition: true, new[] { row }));
        }

        var byKey = rows.Where(r => r.Locale == defaultLocale && r.Phrasebook is null).ToDictionary(r => r.Key);
        var inBooks = rows.Where(r => r.Phrasebook is not null).ToLookup(r => r.Key);
        // A `phrase <name>` line with its text under it is reported both as written and as used.
        // It is one name on the page, so it is one place: where the text is written.
        var written = sites.Select(s => At(s.Span)).ToHashSet();
        foreach (var use in uses)
        {
            if (written.Contains(At(use.Span))) continue;
            var shows = use.Phrase is { } key
                ? byKey.TryGetValue(key, out var row) ? new[] { row } : Array.Empty<PhraseRow>()
                : inBooks[use.Name].ToArray();
            if (shows.Length > 0) sites.Add(new PhraseSite(use.Name, use.Span, IsDefinition: false, shows));
        }

        var declared = rows.Where(r => r.Locale == defaultLocale && r.Phrasebook is null && !r.Key.Contains('.')).ToArray();
        return new PhraseBook(defaultLocale ?? "en-US", rows, sites, declared);
    }

    /// <summary>Where a name starts, for telling whether two reports are of the same word.</summary>
    private static (string? File, int Line, int Column) At(DiagnosticSpan span) => (span.File, span.Line, span.Column);
}
