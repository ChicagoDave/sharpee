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
// Public interface: PhraseSourceEdit (ChangeText, Add, Rename, RenameSites, ThingsWithOwnText,
// TakenNames), PhraseEdit, PhraseSource.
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
    public static PhraseEdit ChangeText(PhraseRow row, string typed, Func<string?, PhraseSource?> source)
    {
        var name = row.Entry.Name ?? row.Key;
        if (row.Entry.Variants is not { Count: 1 } variants)
            return PhraseEdit.Refused($"{name} has several texts; change them in the source.");
        if (variants[0].Span is not { } span) return PhraseEdit.Refused($"{name} has no text in the story.");

        var verbatim = row.Entry.Verbatim == true;
        var (lines, refusal) = PhraseText.ToSourceLines(typed, verbatim);
        if (refusal is not null) return PhraseEdit.Refused(refusal);
        var (before, _) = PhraseText.ToSourceLines(PhraseText.ForEditing(variants[0].Text, verbatim), verbatim);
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
        new(new SourceTransaction(what, new[] { new SourceChange(file.Path, offset, length, text) },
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
    private static bool UnderDefinePhrases(LineMap map, int line, string locale)
    {
        for (var n = Math.Min(line, map.Count) - 1; n >= 1; n--)
        {
            var text = map.Line(n);
            if (text.Length == 0 || text[0] is ' ' or '#') continue;
            return string.Equals(text.TrimEnd(), $"define phrases {locale}", StringComparison.Ordinal);
        }
        return false;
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
