// What importing a list of phrases does to a story's overrides (ADR-422 D9), worked out before
// anything changes. It builds; the window has the compiler check what is built, shows the
// summary and lands the change.
//
// WHAT AN ENTRY ASKS FOR, in this order:
//   - its text is what an export would write now: nothing;
//   - its text is the entry's own `original`: the package's text, so an override is undone. The
//     file's `original` counts and not the package's text now, which may have changed since;
//   - any other text: an override with that text, new or changed.
// The spaces at the ends of a text are left out of the comparisons, and so is whatever else
// Chord does not keep of a text (OverrideText.Kept).
//
// ONE DRAFT FOR ALL OF THEM. The spans of the last check describe the text before the import, so
// every change is worked out against that text and they are made together. The draft keeps the
// lines each entry was written on, which is how an error of the check is laid at its entry.
//
// Public interface: PhraseImport (Export, Read, Draft, Blame), PhraseImportPlan, PhraseImportWant,
// PhraseImportNote, PhraseImportDraft.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using System.Text;
using PaneHost.Protocol;

namespace PaneHost.Shell;

/// <summary>Something said of one phrase in the file: why it is skipped, or a warning.</summary>
internal sealed record PhraseImportNote(string Name, string Text);

/// <summary>One change an import makes.</summary>
/// <param name="Message">The phrase.</param>
/// <param name="Override">The override there is; null when one is written.</param>
/// <param name="Text">The text wanted; null when the override is undone.</param>
internal sealed record PhraseImportWant(MessageCatalogEntry Message, ComposeOverride? Override, string? Text)
{
    /// <summary>The phrase's name.</summary>
    public string Name => Message.Alias!;
}

/// <summary>What an import changes, and what it leaves out.</summary>
internal sealed record PhraseImportPlan(IReadOnlyList<PhraseImportWant> Wants, IReadOnlyList<PhraseImportNote> Skipped)
{
    /// <summary>What the compiler warns of in the texts written.</summary>
    public IReadOnlyList<PhraseImportNote> Warnings { get; init; } = Array.Empty<PhraseImportNote>();

    /// <summary>How many overrides are new.</summary>
    public int Written => Wants.Count(want => want is { Override: null, Text: not null });

    /// <summary>How many have their text changed.</summary>
    public int Changed => Wants.Count(want => want is { Override: not null, Text: not null });

    /// <summary>How many are undone.</summary>
    public int Undone => Wants.Count(want => want.Text is null);

    /// <summary>The plan without the wants that cannot be met, which are skipped with their reasons.</summary>
    public PhraseImportPlan Without(IReadOnlyDictionary<PhraseImportWant, string> bad) => this with
    {
        Wants = Wants.Where(want => !bad.ContainsKey(want)).ToArray(),
        Skipped = Skipped.Concat(bad.Select(pair => new PhraseImportNote(pair.Key.Name, pair.Value))).ToArray(),
    };
}

/// <summary>The changes a plan makes, ready to be checked and landed.</summary>
/// <param name="Transaction">Every change, as one transaction.</param>
/// <param name="Texts">What each file it touches or creates reads afterwards, by full path.</param>
/// <param name="Expected">The signature of every override afterwards, in any order.</param>
/// <param name="Lines">The lines each text was written on, in <paramref name="Texts"/>.</param>
internal sealed record PhraseImportDraft(
    SourceTransaction Transaction,
    IReadOnlyDictionary<string, string> Texts,
    IReadOnlyList<string> Expected,
    IReadOnlyDictionary<PhraseImportWant, (string Path, int First, int Last)> Lines);

/// <summary>Works an import out.</summary>
internal static class PhraseImport
{
    /// <summary>The list an export writes: every message a story can override, with the text the story uses. One with no name cannot be overridden, so it is left out.</summary>
    /// <param name="package">The package.</param>
    /// <param name="overrides">What the story overrides.</param>
    public static IReadOnlyList<PhraseListEntry> Export(MessageCatalog package, StoryOverrides overrides)
    {
        var by = ByName(package, overrides);
        return package.Messages.Where(m => m.Alias is not null).Select(m => new PhraseListEntry(
            m.Alias!, m.Group, m.Section, m.Template, TextNow(m, by.GetValueOrDefault(m.Alias!)))).ToArray();
    }

    /// <summary>Works out what a file's entries ask for, before the compiler has seen any of it.</summary>
    /// <param name="entries">The entries, in the file's order.</param>
    /// <param name="package">The package.</param>
    /// <param name="overrides">What the story overrides.</param>
    /// <param name="source">The file a span names with the text the check read; null when it cannot be changed here.</param>
    public static PhraseImportPlan Read(IReadOnlyList<PhraseListEntry> entries, MessageCatalog package, StoryOverrides overrides,
        Func<string?, PhraseSource?> source)
    {
        var messages = package.Messages.ToDictionary(m => m.Alias ?? m.Id);
        var by = ByName(package, overrides);
        var wants = new List<PhraseImportWant>();
        var skipped = new List<PhraseImportNote>();
        foreach (var named in entries.GroupBy(entry => entry.Name.Trim()))
        {
            var (name, entry) = (named.Key, named.First());
            void Skip(string why) => skipped.Add(new PhraseImportNote(name.Length == 0 ? "(no name)" : name, why));

            if (!messages.TryGetValue(name, out var message))
            {
                Skip($"{package.LanguageName} has no phrase of that name.");
                continue;
            }
            if (named.Count() > 1)
            {
                Skip($"It is in the file {named.Count()} times.");
                continue;
            }
            var of = by.GetValueOrDefault(message.Alias ?? "");
            var verbatim = of?.Verbatim == true;
            if (Same(entry.Text, TextNow(message, of), verbatim)) continue;
            // Before the next rule: a row cut short has no `original` either, and asks for nothing.
            if (string.IsNullOrWhiteSpace(entry.Text))
            {
                Skip("Its text is empty.");
                continue;
            }
            if (Same(entry.Text, entry.Original, verbatim))
            {
                if (of is null) continue;
                if (OverrideSourceEdit.Remove(of, overrides.All, source).Refusal is { } stays) Skip(stays);
                else wants.Add(new PhraseImportWant(message, of, null));
                continue;
            }
            if (message.Alias is null) Skip("Sharpee never prints this phrase, so it cannot be overridden.");
            else if (of is not null && of.Texts.Count != 1) Skip("Your story’s override of it has several texts, and the file holds only one. Change it in the Language tab.");
            else if (of is { Conditional: true }) Skip("Your story’s override of it has a “while”, which the file does not hold. Change it in the Language tab.");
            else if ((of is null ? NewText(entry.Text).Refusal : OverrideSourceEdit.ChangeText(of, 0, entry.Text, source).Refusal) is { } refused) Skip(refused);
            else wants.Add(new PhraseImportWant(message, of, entry.Text));
        }
        return new PhraseImportPlan(wants, skipped);
    }

    /// <summary>Makes every change of a plan, on paper.</summary>
    /// <param name="plan">The plan; it changes something.</param>
    /// <param name="locale">The package's locale.</param>
    /// <param name="overrides">What the story overrides now.</param>
    /// <param name="file">The file new overrides go in. It is imported, or not there.</param>
    /// <param name="story">The story file, with the text the check read.</param>
    /// <param name="source">The file a span names with the text the check read.</param>
    public static PhraseImportDraft Draft(PhraseImportPlan plan, string locale, StoryOverrides overrides, OverrideFile file, PhraseSource story,
        Func<string?, PhraseSource?> source)
    {
        var edits = new List<(SourceChange Change, PhraseImportWant? For)>();
        var before = new Dictionary<string, string>(StringComparer.Ordinal);
        void Take(SourceTransaction made, PhraseImportWant? want)
        {
            edits.AddRange(made.Changes.Select(change => (change, want)));
            foreach (var (path, text) in made.ComputedAgainst) before[path] = text;
        }

        var leaving = plan.Wants.Where(want => want.Text is null).Select(want => want.Override!).ToArray();
        foreach (var removal in OverrideSourceEdit.RemoveAll(leaving, overrides.All, source)) Take(removal, null);
        foreach (var want in plan.Wants.Where(want => want is { Override: not null, Text: not null }))
            if (OverrideSourceEdit.ChangeText(want.Override!, 0, want.Text!, source).Transaction is { } change) Take(change, want);

        var added = plan.Wants.Where(want => want is { Override: null, Text: not null }).ToArray();
        // What goes at the end of a file: the new overrides, and the line that imports them.
        var ends = new Dictionary<string, List<(string Block, PhraseImportWant? For)>>(StringComparer.Ordinal);
        if (added.Length > 0)
        {
            var nl = new PhraseSourceEdit.LineMap(file.Text ?? story.Text).NewLine;
            if (file.Text is { } held) before[file.Path] = held;
            ends[file.Path] = added.Select(want => (OverrideSourceEdit.Block(want.Name, NewText(want.Text!).Line, nl), (PhraseImportWant?)want)).ToList();
            if (!file.Imported)
            {
                before[story.Path] = story.Text;
                ends[story.Path] = new() { (ImportRefactor.ImportLine(file.ImportName) + new PhraseSourceEdit.LineMap(story.Text).NewLine, null) };
            }
        }

        var changes = new List<SourceChange>();
        var creations = new List<SourceCreation>();
        var texts = new Dictionary<string, string>(StringComparer.Ordinal);
        var lines = new Dictionary<PhraseImportWant, (string, int, int)>();
        foreach (var path in before.Keys.Union(ends.Keys).ToArray())
        {
            var old = before.GetValueOrDefault(path, "");
            var its = edits.Where(edit => edit.Change.Path == path).OrderBy(edit => edit.Change.Offset).ToArray();
            var made = new StringBuilder();
            var places = new List<(PhraseImportWant For, int From, int To)>();
            var at = 0;
            foreach (var (change, want) in its)
            {
                made.Append(old, at, change.Offset - at);
                if (want is not null) places.Add((want, made.Length, made.Length + change.Text.Length));
                made.Append(change.Text);
                at = change.Offset + change.Length;
            }
            made.Append(old, at, old.Length - at);

            var end = new StringBuilder();
            var newLine = new PhraseSourceEdit.LineMap(old.Length > 0 ? old : story.Text).NewLine;
            foreach (var (block, want) in ends.GetValueOrDefault(path, new()))
            {
                var gap = OverrideSourceEdit.Gap(end.Length > 0 ? end.ToString() : made.ToString(), newLine);
                if (want is not null) places.Add((want, made.Length + end.Length + gap.Length, made.Length + end.Length + gap.Length + block.Length - 1));
                end.Append(gap).Append(block);
            }

            var text = made.ToString() + end;
            var map = new PhraseSourceEdit.LineMap(text);
            foreach (var (want, from, to) in places) lines[want] = (path, map.LineAt(from), map.LineAt(to));
            texts[path] = text;
            if (!before.ContainsKey(path)) creations.Add(new SourceCreation(path, text));
            else
            {
                changes.AddRange(its.Select(edit => edit.Change));
                if (end.Length > 0) changes.Add(new SourceChange(path, old.Length, 0, end.ToString()));
            }
        }

        var expected = overrides.All
            .Select(o => plan.Wants.FirstOrDefault(want => ReferenceEquals(want.Override, o)) is not { } want ? StoryOverrides.Signature(o)
                : want.Text is null ? null : SignatureOf(want, locale))
            .OfType<string>().Concat(added.Select(want => SignatureOf(want, locale))).ToArray();
        return new PhraseImportDraft(
            new SourceTransaction("import phrases", changes, before) { Creations = creations }, texts, expected, lines);
    }

    /// <summary>
    /// The texts a check of the draft does not bear out, each with the reason. A text with an
    /// error is named before one that was only read back differently, because one error can
    /// change how its neighbours read.
    /// </summary>
    /// <param name="plan">The plan the draft was made from.</param>
    /// <param name="draft">The draft.</param>
    /// <param name="locale">The package's locale.</param>
    /// <param name="before">The check of the story as it stands.</param>
    /// <param name="after">The check of the draft.</param>
    public static IReadOnlyDictionary<PhraseImportWant, string> Blame(PhraseImportPlan plan, PhraseImportDraft draft, string locale,
        StoryOverrides before, StoryOverrides after)
    {
        var written = plan.Wants.Where(want => want.Text is not null).ToArray();
        var errors = after.NewErrors(before);
        var bad = new Dictionary<PhraseImportWant, string>();
        foreach (var want in written)
        {
            var breaks = after.Of(want.Name, locale)?.Breaks ?? Array.Empty<OverrideProblem>();
            var its = errors.Where(error => draft.Lines.TryGetValue(want, out var at) && Path.GetFullPath(error.File) == at.Path
                                            && error.Line >= at.First && error.Line <= at.Last).ToArray();
            if (breaks.Count > 0)
                bad[want] = string.Join(" ", breaks.Select(problem => problem.Message).Append(LanguageRow.PackagePhrase.Variables(want.Message)));
            else if (its.Length > 0) bad[want] = string.Join(" ", its.Select(error => error.Message));
        }
        if (bad.Count > 0) return bad;
        foreach (var want in written)
        {
            if (after.Of(want.Name, locale) is not { } of || StoryOverrides.Signature(of) != SignatureOf(want, locale))
                bad[want] = "Chord does not read that text back as it is in the file.";
        }
        return bad;
    }

    /// <summary>The overrides the story uses in the package's language, by name.</summary>
    private static IReadOnlyDictionary<string, ComposeOverride> ByName(MessageCatalog package, StoryOverrides overrides) =>
        overrides.In(package.Locale).GroupBy(o => o.Name).ToDictionary(group => group.Key, group => group.First());

    /// <summary>The text an export writes: the package's, or the override's first.</summary>
    private static string TextNow(MessageCatalogEntry message, ComposeOverride? of) =>
        of is null ? message.Template : of.Texts.Count == 0 ? "" : OverrideText.ForEditing(of.Texts[0].Text, of.Verbatim);

    private static bool Same(string one, string other, bool verbatim) =>
        OverrideText.Kept(one, verbatim).Trim() == OverrideText.Kept(other, verbatim).Trim();

    private static string SignatureOf(PhraseImportWant want, string locale) => want.Override is { } of
        ? StoryOverrides.Signature(of, 0, OverrideText.Kept(want.Text!, of.Verbatim))
        : StoryOverrides.Signature(want.Name, locale, null, false, false, new[] { OverrideText.Kept(want.Text!, verbatim: false) });

    /// <summary>The one line that writes a new override's text, or why it cannot be written.</summary>
    private static (string Line, string? Refusal) NewText(string typed)
    {
        var (lines, refusal) = OverrideText.ToSourceLines(typed, verbatim: false);
        if (refusal is not null) return ("", refusal);
        return (lines[0], lines[0] == "or" ? PhraseSourceEdit.OrFirst : null);
    }
}
