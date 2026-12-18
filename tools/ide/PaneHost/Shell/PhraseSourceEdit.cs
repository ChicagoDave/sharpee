// Builds the source changes for the Phrases grid and the card (issue 932; ADR-415 D6,
// ADR-416 D3). Each change is one transaction, built from the positions reported by the last
// check that had no errors. This class does not apply the change. The window applies it, and
// the change is refused if the file's text is different from the text it was built from.
//
// WHERE A NEW PHRASE GOES. After the last entry of the story's `define phrases` section for
// its default locale, the main file's first; with no such section, a new one at the end of
// the main file (David, 2026-12-17: D-11).
//
// A RENAME changes every place the name is written, which is every place the compiler
// reported under that name: the phrase's own name, each use, a thing's own text, a
// phrasebook's entry and another language's entry. It reads no Chord to find them.
//
// SEVERAL TEXTS (David, 2026-12-18: D-14 to D-17). A `define phrases` entry holds one text,
// so a second text moves the phrase to a `define phrase <name>, cycling` block straight after
// the list it left. In a block, a text is added after the last with `or` over it, a text is
// removed with the `or` beside it, and the strategy word is the one after the name in the
// block's first line. Two things of Chord's are read here to do that: which line opens a
// list, and where that word stands in a block's first line.
//
// Public interface: PhraseSourceEdit (ChangeText, AddText, RemoveText, ChangeStrategy, Add,
// Rename, RenameSites, ThingsWithOwnText, TakenNames), PhraseEdit, PhraseSource.
// Owner context: tools/ide — the Avalonia desktop head's shell.

namespace PaneHost.Shell;

/// <summary>A source file and the text a change is built from.</summary>
/// <param name="Path">Its full path.</param>
/// <param name="Text">The text the spans were reported on.</param>
internal sealed record PhraseSource(string Path, string Text);

/// <summary>A transaction, or the reason there isn't one. Both are null when nothing would change.</summary>
internal sealed record PhraseEdit(SourceTransaction? Transaction, string? Refusal)
{
    public static readonly PhraseEdit Nothing = new(null, null);

    public static PhraseEdit Refused(string why) => new(null, why);
}

/// <summary>Builds the changes.</summary>
internal static class PhraseSourceEdit
{
    private const string Indent = "  ";

    /// <summary>Changes a one-text phrase's text where it is written, in whichever file.</summary>
    /// <param name="row">The phrase, from the book of the last clean check.</param>
    /// <param name="typed">The new text, as the author typed it.</param>
    /// <param name="source">The file a span names (null is the main file), or null when it cannot be changed here.</param>
    public static PhraseEdit ChangeText(PhraseRow row, string typed, Func<string?, PhraseSource?> source) =>
        row.Entry.Variants is { Count: 1 }
            ? ChangeText(row, 0, typed, source)
            : PhraseEdit.Refused($"{row.Entry.Name ?? row.Key} has several texts; change them in the Phrases grid.");

    /// <summary>Changes one text of a phrase where it is written, in whichever file.</summary>
    /// <param name="row">The phrase, from the book of the last clean check.</param>
    /// <param name="index">Which of its texts, from 0 in the order written.</param>
    /// <param name="typed">The new text, as the author typed it.</param>
    /// <param name="source">The file a span names (null is the main file), or null when it cannot be changed here.</param>
    /// <returns>
    /// One transaction; nothing when the typed text writes the lines already there; refused
    /// when the phrase has no such text, the text cannot be written, or its file cannot be
    /// changed here.
    /// </returns>
    public static PhraseEdit ChangeText(PhraseRow row, int index, string typed, Func<string?, PhraseSource?> source)
    {
        var name = row.Entry.Name ?? row.Key;
        var variants = row.Entry.Variants ?? Array.Empty<Protocol.ComposeStoryIRPhraseText>();
        if (index < 0 || index >= variants.Count)
            return PhraseEdit.Refused($"{name} just changed. Try again in a moment.");
        if (variants[index].Span is not { } span) return PhraseEdit.Refused($"{name} has no text in the story.");

        var verbatim = row.Entry.Verbatim == true;
        var (lines, refusal) = PhraseText.ToSourceLines(typed, verbatim);
        if (refusal is not null) return PhraseEdit.Refused(refusal);
        if (StartsABlockText(row) && lines[0] == "or") return PhraseEdit.Refused(OrFirst);
        var (before, _) = PhraseText.ToSourceLines(PhraseText.ForEditing(variants[index].Text, verbatim), verbatim);
        if (lines.SequenceEqual(before)) return PhraseEdit.Nothing;

        if (source(span.File) is not { } file)
            return PhraseEdit.Refused($"{name} is written in a file outside the story’s folder; change it there.");

        var map = new LineMap(file.Text);
        if (span.Line < 1 || span.EndLine > map.Count)
            return PhraseEdit.Refused($"{Path.GetFileName(file.Path)} just changed. Try again in a moment.");

        var written = Enumerable.Range(span.Line, span.EndLine - span.Line + 1).Select(map.Line).ToList();
        var filled = written.Where(line => line.Trim().Length > 0).ToList();
        if (filled.Count == 0)
            return PhraseEdit.Refused($"{Path.GetFileName(file.Path)} just changed. Try again in a moment.");

        // Verbatim keeps the indentation its lines share; prose is indented as its first line is.
        var indent = verbatim
            ? new string(' ', filled.Min(line => line.Length - line.TrimStart(' ').Length))
            : new string(' ', span.Column - 1);
        // A text the author wrapped by hand is wrapped again, to the width it had.
        if (!verbatim && filled.Count > before.Count(line => line.Length > 0))
            lines = PhraseText.Wrap(lines, filled.Max(line => line.Trim().Length));
        // Wrapping can leave `or` alone on the first line, which is checked for again here.
        if (StartsABlockText(row) && lines[0] == "or") return PhraseEdit.Refused(OrFirst);

        var from = map.Start(span.Line);
        var text = string.Join(map.NewLine, lines.Select(line => line.Length == 0 ? string.Empty : indent + line));
        return Transaction($"change {name}", file, from, map.End(span.EndLine) - from, text);
    }

    /// <summary>Adds a phrase with one text.</summary>
    /// <param name="book">The book of the last clean check.</param>
    /// <param name="name">A name not yet taken.</param>
    /// <param name="typed">Its text, as the author typed it.</param>
    /// <param name="source">The file a span names (null is the main file), or null when it cannot be changed here.</param>
    public static PhraseEdit Add(PhraseBook book, string name, string typed, Func<string?, PhraseSource?> source)
    {
        if (!PhraseNaming.IsName(name))
            return PhraseEdit.Refused($"“{name}” cannot be a name: use lower-case letters, digits and hyphens, starting with a letter.");
        if (TakenNames(book).Contains(name)) return PhraseEdit.Refused($"{name} is already taken.");
        var (lines, refusal) = PhraseText.ToSourceLines(typed, verbatim: false);
        if (refusal is not null) return PhraseEdit.Refused(refusal);

        var locale = book.DefaultLocale;
        if (LastEntry(book, locale, source) is { } last)
        {
            var (row, file) = last;
            var map = new LineMap(file.Text);
            var nameIndent = new string(' ', row.Entry.NameSpan!.Column - 1);
            var textIndent = new string(' ', row.Entry.Variants![0].Span!.Column - 1);
            var at = map.End(row.Entry.Span!.EndLine);
            return Transaction($"add {name}", file, at, 0,
                $"{map.NewLine}{nameIndent}{name}:{map.NewLine}{Indented(lines, textIndent, map.NewLine)}");
        }

        if (source(null) is not { } main) return PhraseEdit.Refused("The story file could not be read.");
        var newLine = new LineMap(main.Text).NewLine;
        var gap = main.Text.EndsWith('\n') ? newLine : newLine + newLine;
        return Transaction($"add {name}", main, main.Text.Length, 0,
            $"{gap}define phrases {locale}{newLine}{Indent}{name}:{newLine}{Indented(lines, Indent + Indent, newLine)}{newLine}");
    }

    /// <summary>
    /// Adds another text to a phrase. A `define phrases` entry holds one text, so its phrase
    /// moves to a `define phrase &lt;name&gt;, cycling` block written straight after the list it
    /// left (D-14). A block gets `or` and the text after its last one, and `, cycling` in its
    /// head when this is its second text and it has no word (D-15).
    /// </summary>
    /// <param name="book">The book of the last clean check.</param>
    /// <param name="row">The phrase.</param>
    /// <param name="typed">The new text, as the author typed it.</param>
    /// <param name="source">The file a span names (null is the main file), or null when it cannot be changed here.</param>
    /// <returns>
    /// One transaction in the phrase's own file; refused when the text cannot be written, the
    /// phrase is verbatim, is `first-time` with two texts already (D-16), is written where it
    /// is used, or is in a file that cannot be changed here.
    /// </returns>
    public static PhraseEdit AddText(PhraseBook book, PhraseRow row, string typed, Func<string?, PhraseSource?> source)
    {
        var name = row.Entry.Name ?? row.Key;
        if (row.Entry.Verbatim == true)
            return PhraseEdit.Refused($"{name} is verbatim, and a verbatim phrase has one text.");
        var (lines, refusal) = PhraseText.ToSourceLines(typed, verbatim: false);
        if (refusal is not null) return PhraseEdit.Refused(refusal);
        if (lines[0] == "or") return PhraseEdit.Refused(OrFirst);

        return row.Entry.Written switch
        {
            Protocol.ComposeStoryIRPhraseWritten.Entry => MoveOut(book, row, name, lines, source),
            Protocol.ComposeStoryIRPhraseWritten.Block => Append(row, name, lines, source),
            _ => PhraseEdit.Refused($"{name} is not written in a “define phrases” list or a “define phrase” block. Add another text to it in the source."),
        };
    }

    /// <summary>
    /// Removes one text of a phrase that has several, with the `or` beside it. When one text
    /// is left the phrase stays a block and loses its strategy word (D-17).
    /// </summary>
    /// <param name="row">The phrase.</param>
    /// <param name="index">Which of its texts, from 0 in the order written.</param>
    /// <param name="source">The file a span names (null is the main file), or null when it cannot be changed here.</param>
    /// <returns>One transaction; refused when the phrase has one text, or its file cannot be changed here.</returns>
    public static PhraseEdit RemoveText(PhraseRow row, int index, Func<string?, PhraseSource?> source)
    {
        var name = row.Entry.Name ?? row.Key;
        if (SeveralTexts(row) is not { } block) return PhraseEdit.Refused($"{name} has one text, and a phrase needs one.");
        var (variants, nameSpan) = block;
        if (index < 0 || index >= variants.Count || variants.Any(v => v.Span is null))
            return PhraseEdit.Refused($"{name} just changed. Try again in a moment.");
        if (source(nameSpan.File) is not { } file)
            return PhraseEdit.Refused($"{name} is written in a file outside the story’s folder; change it there.");

        var map = new LineMap(file.Text);
        var changed = PhraseEdit.Refused($"{Path.GetFileName(file.Path)} just changed. Try again in a moment.");
        if (variants.Any(v => v.Span!.Line < 1 || v.Span.EndLine > map.Count)) return changed;

        // The first text goes with the `or` after it; any other goes with the `or` before it.
        var span = variants[index].Span!;
        var (from, to, firstBetween, lastBetween) = index == 0
            ? (map.Start(span.Line), map.Start(variants[1].Span!.Line), span.EndLine + 1, variants[1].Span!.Line - 1)
            : (map.End(variants[index - 1].Span!.EndLine), map.End(span.EndLine), variants[index - 1].Span!.EndLine + 1, span.Line - 1);
        if (!Enumerable.Range(firstBetween, Math.Max(0, lastBetween - firstBetween + 1)).Any(n => map.Line(n).Trim() == "or"))
            return changed;

        var changes = new List<SourceChange> { new(file.Path, from, to - from, string.Empty) };
        if (variants.Count == 2 && row.Entry.Strategy is { } strategy)
        {
            if (StrategyInHead(map, file, nameSpan, name, PhraseStrategies.Word(strategy)) is not { } head) return changed;
            changes.Add(new SourceChange(file.Path, head.Comma, head.End - head.Comma, string.Empty));
        }
        return Transaction($"remove a text from {name}", file, changes);
    }

    /// <summary>Changes how a phrase with several texts gives them out, by rewriting the word in its block's head.</summary>
    /// <param name="row">The phrase.</param>
    /// <param name="strategy">The word the author picked.</param>
    /// <param name="source">The file a span names (null is the main file), or null when it cannot be changed here.</param>
    /// <returns>
    /// One transaction; nothing when the head already has the word; refused when the phrase
    /// has one text, or its file cannot be changed here. A phrase written with no word gets
    /// the word written, `cycling` included (D-15).
    /// </returns>
    public static PhraseEdit ChangeStrategy(PhraseRow row, Protocol.ComposeStoryIRPhraseStrategy strategy, Func<string?, PhraseSource?> source)
    {
        var name = row.Entry.Name ?? row.Key;
        if (SeveralTexts(row) is not { } block)
            return PhraseEdit.Refused($"{name} has one text, so there is nothing to choose.");
        if (row.Entry.Strategy == strategy) return PhraseEdit.Nothing;
        if (source(block.NameSpan.File) is not { } file)
            return PhraseEdit.Refused($"{name} is written in a file outside the story’s folder; change it there.");

        var map = new LineMap(file.Text);
        var word = PhraseStrategies.Word(strategy);
        var written = row.Entry.Strategy is { } has ? PhraseStrategies.Word(has) : null;
        if (StrategyInHead(map, file, block.NameSpan, name, written) is not { } head)
            return PhraseEdit.Refused($"{Path.GetFileName(file.Path)} just changed. Try again in a moment.");
        return written is null
            ? Transaction($"change {name} to {word}", file, head.End, 0, ", " + word)
            : Transaction($"change {name} to {word}", file, head.Word, head.End - head.Word, word);
    }

    private const string OrFirst =
        "A text cannot start with a line that says only “or”, because Chord reads that as the start of the next text.";

    /// <summary>Whether a text of this phrase follows an `or` line or a block's head, where a first line of `or` would be read as Chord's.</summary>
    private static bool StartsABlockText(PhraseRow row) =>
        row.Entry.Written == Protocol.ComposeStoryIRPhraseWritten.Block && row.Entry.Verbatim != true;

    /// <summary>The texts and the name's place of a `define phrase` block with two or more texts; null for anything else.</summary>
    private static (IReadOnlyList<Protocol.ComposeStoryIRPhraseText> Variants, Protocol.DiagnosticSpan NameSpan)? SeveralTexts(PhraseRow row) =>
        row.Entry is { Written: Protocol.ComposeStoryIRPhraseWritten.Block, Variants: { Count: > 1 } variants, NameSpan: { } nameSpan }
            ? (variants, nameSpan)
            : null;

    /// <summary>Adds a text to a `define phrase` block: `or` and the text after its last one.</summary>
    private static PhraseEdit Append(PhraseRow row, string name, IReadOnlyList<string> lines, Func<string?, PhraseSource?> source)
    {
        if (row.Entry is not { NameSpan: { } nameSpan, Variants: { Count: > 0 } variants } || variants[^1].Span is not { } last)
            return PhraseEdit.Refused($"{name} has no text in the story.");
        if (row.Entry.Strategy == Protocol.ComposeStoryIRPhraseStrategy.FirstTime && variants.Count >= 2)
            return PhraseEdit.Refused($"{name} is first-time, which shows its first text once and its second ever after. Another text would never be shown.");
        if (source(nameSpan.File) is not { } file)
            return PhraseEdit.Refused($"{name} is written in a file outside the story’s folder; change it there.");

        var map = new LineMap(file.Text);
        var changed = PhraseEdit.Refused($"{Path.GetFileName(file.Path)} just changed. Try again in a moment.");
        if (nameSpan.Line < 1 || last.EndLine > map.Count || last.EndLine < nameSpan.Line) return changed;

        var changes = new List<SourceChange>();
        // The second text of a block with no word brings `cycling` with it.
        if (variants.Count == 1 && row.Entry.Strategy is null)
        {
            if (StrategyInHead(map, file, nameSpan, name, null) is not { } head) return changed;
            changes.Add(new SourceChange(file.Path, head.End, 0, ", cycling"));
        }
        var headLine = map.Line(nameSpan.Line);
        var headIndent = headLine[..(headLine.Length - headLine.TrimStart(' ').Length)];
        var textIndent = new string(' ', last.Column - 1);
        changes.Add(new SourceChange(file.Path, map.End(last.EndLine), 0,
            $"{map.NewLine}{headIndent}or{map.NewLine}{Indented(lines, textIndent, map.NewLine)}"));
        return Transaction($"add a text to {name}", file, changes);
    }

    /// <summary>
    /// Moves a `define phrases` entry to its own `define phrase &lt;name&gt;, cycling` block with
    /// a second text, written straight after the list it left (D-14). When it was the list's
    /// only entry, the block takes the list's place.
    /// </summary>
    private static PhraseEdit MoveOut(PhraseBook book, PhraseRow row, string name, IReadOnlyList<string> lines,
        Func<string?, PhraseSource?> source)
    {
        if (row.Entry is not { NameSpan: { } nameSpan, Span: { } span, Variants: { Count: 1 } one } || one[0].Span is not { } textSpan)
            return PhraseEdit.Refused($"{name} has no text in the story.");
        if (source(nameSpan.File) is not { } file)
            return PhraseEdit.Refused($"{name} is written in a file outside the story’s folder; change it there.");

        var map = new LineMap(file.Text);
        var changed = PhraseEdit.Refused($"{Path.GetFileName(file.Path)} just changed. Try again in a moment.");
        if (nameSpan.Line < 2 || span.EndLine > map.Count || textSpan.Line <= nameSpan.Line || textSpan.EndLine > span.EndLine) return changed;
        if (StrategyInHead(map, file, nameSpan, name, null) is null) return changed;

        var header = HeaderLine(map, nameSpan.Line);
        if (header < 1 || row.Locale is null || !string.Equals(map.Line(header).TrimEnd(), $"define phrases {row.Locale}", StringComparison.Ordinal))
            return PhraseEdit.Refused($"{name} is in a “phrases” list inside something else, where a phrase has one text. Add another text to it in the source.");

        // The list's own entries: the ones in this file under the same `define phrases` line.
        var section = book.Rows
            .Where(r => r.Locale == row.Locale && r.Phrasebook is null
                        && r.Entry is { Written: Protocol.ComposeStoryIRPhraseWritten.Entry, NameSpan: not null, Span: not null }
                        && r.Entry.NameSpan!.File == nameSpan.File && r.Entry.Span!.EndLine <= map.Count
                        && HeaderLine(map, r.Entry.NameSpan.Line) == header)
            .ToList();
        var sectionEnd = section.Max(r => r.Entry.Span!.EndLine);
        var onlyEntry = section.All(r => r.Entry.NameSpan!.Line == nameSpan.Line);

        var strip = textSpan.Column - 1;
        var first = Enumerable.Range(textSpan.Line, textSpan.EndLine - textSpan.Line + 1)
            .Select(map.Line)
            .Select(line => line.Trim().Length == 0 ? string.Empty
                : line.Length > strip && line[..strip].All(c => c == ' ') ? line[strip..]
                : line.TrimStart(' '))
            .ToList();
        if (first.Count == 0) return changed;
        if (first[0] == "or")
            return PhraseEdit.Refused($"The text of {name} starts with a line that says only “or”, which a block reads as the start of the next text. Add another text to it in the source.");

        var nl = map.NewLine;
        var block = $"define phrase {name}, cycling{nl}{Indented(first, Indent, nl)}{nl}or{nl}{Indented(lines, Indent, nl)}{nl}end phrase";
        var what = $"add a text to {name}";

        if (onlyEntry)
            return Transaction(what, file, map.Start(header), map.End(span.EndLine) - map.Start(header), block);

        if (span.EndLine == sectionEnd)
        {
            // The last entry: it goes with the blank lines over it, and the block follows the entry before.
            var cut = nameSpan.Line;
            while (cut - 1 > header && map.Line(cut - 1).Trim().Length == 0) cut--;
            var from = map.End(cut - 1);
            return Transaction(what, file, from, map.End(span.EndLine) - from, nl + nl + block);
        }

        // An entry in the middle goes with the blank lines under it, so the gap it had over it is the only one left.
        var next = span.EndLine + 1;
        while (next < sectionEnd && map.Line(next).Trim().Length == 0) next++;
        return Transaction(what, file, new[]
        {
            new SourceChange(file.Path, map.Start(nameSpan.Line), map.Start(next) - map.Start(nameSpan.Line), string.Empty),
            new SourceChange(file.Path, map.End(sectionEnd), 0, nl + nl + block),
        });
    }

    /// <summary>
    /// Where a block's head line holds its strategy word: the comma before it, the word's
    /// start and its end. With no word to look for, all three are the end of the name, where
    /// a word would be written. Null when the name is not where the check reported it, or the
    /// word is not after it.
    /// </summary>
    private static (int Comma, int Word, int End)? StrategyInHead(
        LineMap map, PhraseSource file, Protocol.DiagnosticSpan nameSpan, string name, string? word)
    {
        if (nameSpan.Line < 1 || nameSpan.Line > map.Count) return null;
        var at = map.Start(nameSpan.Line) + nameSpan.Column - 1;
        var lineEnd = map.End(nameSpan.Line);
        if (at + name.Length > lineEnd || string.CompareOrdinal(file.Text, at, name, 0, name.Length) != 0) return null;
        var nameEnd = at + name.Length;
        if (word is null) return (nameEnd, nameEnd, nameEnd);

        for (var comma = file.Text.IndexOf(',', nameEnd, lineEnd - nameEnd);
             comma >= 0;
             comma = file.Text.IndexOf(',', comma + 1, lineEnd - comma - 1))
        {
            var start = comma + 1;
            while (start < lineEnd && file.Text[start] == ' ') start++;
            var end = start + word.Length;
            if (end <= lineEnd && string.CompareOrdinal(file.Text, start, word, 0, word.Length) == 0
                && (end == lineEnd || file.Text[end] is ' ' or ','))
                return (comma, start, end);
        }
        return null;
    }

    /// <summary>
    /// Renames a phrase everywhere its name is written: where it is defined, every use, a
    /// thing's own text under the name, a phrasebook's entry and another language's entry,
    /// in whichever files (ADR-415 D6).
    /// </summary>
    /// <param name="book">The book of the last clean check.</param>
    /// <param name="row">The story-wide phrase to rename.</param>
    /// <param name="newName">The name typed for it.</param>
    /// <param name="source">The file a span names (null is the main file), or null when it cannot be changed here.</param>
    /// <returns>
    /// One transaction over every file the name is in; nothing when the name is the one it
    /// has; refused when the new name cannot be a name or is taken, or a place is in a file
    /// that cannot be changed here.
    /// </returns>
    public static PhraseEdit Rename(PhraseBook book, PhraseRow row, string newName, Func<string?, PhraseSource?> source)
    {
        var name = row.Entry.Name ?? row.Key;
        if (newName == name) return PhraseEdit.Nothing;
        if (!PhraseNaming.IsName(newName))
            return PhraseEdit.Refused($"“{newName}” cannot be a name: use lower-case letters, digits and hyphens, starting with a letter.");
        if (TakenNames(book).Contains(newName)) return PhraseEdit.Refused($"{newName} is already a phrase.");

        var files = new Dictionary<string, PhraseSource>(StringComparer.Ordinal);
        var places = new HashSet<(string Path, int Offset)>();
        foreach (var site in RenameSites(book, name))
        {
            if (source(site.Span.File) is not { } file)
                return PhraseEdit.Refused($"{name} is used in a file outside the story’s folder; rename it there.");
            files.TryAdd(file.Path, file);
            var map = new LineMap(file.Text);
            var offset = site.Span.Line >= 1 && site.Span.Line <= map.Count
                ? map.Start(site.Span.Line) + site.Span.Column - 1
                : -1;
            // The check read this text, so its places hold the name; anything else is not renamed over.
            if (offset < 0 || offset + name.Length > file.Text.Length
                || string.CompareOrdinal(file.Text, offset, name, 0, name.Length) != 0)
                return PhraseEdit.Refused($"{Path.GetFileName(file.Path)} just changed. Try again in a moment.");
            places.Add((file.Path, offset));
        }
        if (places.Count == 0) return PhraseEdit.Refused($"{name} has no name in the story to change.");

        var changes = places
            .OrderBy(place => place.Path, StringComparer.Ordinal).ThenBy(place => place.Offset)
            .Select(place => new SourceChange(place.Path, place.Offset, name.Length, newName))
            .ToList();
        return new PhraseEdit(new SourceTransaction($"rename {name} to {newName}", changes,
            files.ToDictionary(pair => pair.Key, pair => pair.Value.Text, StringComparer.Ordinal)), null);
    }

    /// <summary>Every place a rename of <paramref name="name"/> changes: each place the name is written or used.</summary>
    public static IReadOnlyList<PhraseSite> RenameSites(PhraseBook book, string name) =>
        book.Sites.Where(site => site.Name == name).ToList();

    /// <summary>
    /// The things that have their own text under <paramref name="name"/>, as a test claim
    /// writes them in front of it (`thing.name`).
    /// </summary>
    public static IReadOnlyList<string> ThingsWithOwnText(PhraseBook book, string name) =>
        book.Rows
            .Where(row => row.Entry.Thing is not null && row.Entry.Name == name && row.Key.EndsWith("." + name, StringComparison.Ordinal))
            .Select(row => row.Key[..^(name.Length + 1)])
            .Distinct(StringComparer.Ordinal)
            .ToList();

    /// <summary>Every name a new phrase may not take: every phrase's, in any table, and every used one.</summary>
    public static IReadOnlySet<string> TakenNames(PhraseBook book) =>
        book.Rows.SelectMany(row => new[] { row.Key, row.Entry.Name })
            .Concat(book.Sites.Select(site => (string?)site.Name))
            .OfType<string>()
            .ToHashSet(StringComparer.Ordinal);

    private static PhraseEdit Transaction(string what, PhraseSource file, int offset, int length, string text) =>
        Transaction(what, file, new[] { new SourceChange(file.Path, offset, length, text) });

    /// <summary>One transaction of several changes in one file, in the order they stand in it.</summary>
    private static PhraseEdit Transaction(string what, PhraseSource file, IEnumerable<SourceChange> changes) =>
        new(new SourceTransaction(what, changes.OrderBy(change => change.Offset).ToList(),
            new Dictionary<string, string> { [file.Path] = file.Text }), null);

    private static string Indented(IReadOnlyList<string> lines, string indent, string newLine) =>
        string.Join(newLine, lines.Select(line => line.Length == 0 ? string.Empty : indent + line));

    /// <summary>
    /// The last entry of a `define phrases` section for <paramref name="locale"/>, the main
    /// file's first. An entry of a trait's or an action's own `phrases` block is not one.
    /// </summary>
    private static (PhraseRow Row, PhraseSource File)? LastEntry(
        PhraseBook book, string locale, Func<string?, PhraseSource?> source)
    {
        var entries = book.Rows
            .Where(row => row.Locale == locale && row.Phrasebook is null
                          && row.Entry is { Written: Protocol.ComposeStoryIRPhraseWritten.Entry, Span: not null, NameSpan: not null }
                          && row.Entry.Variants is { Count: > 0 } texts && texts[0].Span is not null)
            .GroupBy(row => row.Entry.NameSpan!.File)
            // The main file is the one with no name.
            .OrderBy(group => group.Key is not null)
            .ThenBy(group => group.Key, StringComparer.Ordinal);

        foreach (var group in entries)
        {
            if (source(group.Key) is not { } file) continue;
            var map = new LineMap(file.Text);
            var inSection = group
                .Where(row => row.Entry.Span!.EndLine <= map.Count && UnderDefinePhrases(map, row.Entry.NameSpan!.Line, locale))
                .OrderByDescending(row => row.Entry.Span!.EndLine)
                .FirstOrDefault();
            if (inSection is not null) return (inSection, file);
        }
        return null;
    }

    /// <summary>Whether the block holding a line is opened by `define phrases &lt;locale&gt;`.</summary>
    private static bool UnderDefinePhrases(LineMap map, int line, string locale) =>
        HeaderLine(map, line) is var header and > 0
        && string.Equals(map.Line(header).TrimEnd(), $"define phrases {locale}", StringComparison.Ordinal);

    /// <summary>The line that opens the block holding a line: the nearest line over it that is not indented. 0 when there is none.</summary>
    private static int HeaderLine(LineMap map, int line)
    {
        for (var n = Math.Min(line, map.Count) - 1; n >= 1; n--)
        {
            var text = map.Line(n);
            if (text.Length == 0 || text[0] is ' ' or '#') continue;
            return n;
        }
        return 0;
    }

    /// <summary>The lines of a text and where each starts and ends, counted from 1.</summary>
    private sealed class LineMap
    {
        private readonly string _text;
        private readonly List<int> _starts = new() { 0 };

        public LineMap(string text)
        {
            _text = text;
            for (var i = 0; i < text.Length; i++)
                if (text[i] == '\n') _starts.Add(i + 1);
        }

        public int Count => _starts.Count;

        public string NewLine => _text.Contains("\r\n", StringComparison.Ordinal) ? "\r\n" : "\n";

        public int Start(int line) => _starts[line - 1];

        public int End(int line)
        {
            var end = line < _starts.Count ? _starts[line] - 1 : _text.Length;
            return end > Start(line) && _text[end - 1] == '\r' ? end - 1 : end;
        }

        public string Line(int line) => _text[Start(line)..End(line)];
    }
}
