// Builds the source changes the Language tab makes to a story's overrides (ADR-422 D4, D5).
// Each is one transaction, built from the places the last check reported. This class applies
// nothing: the window lands the change, has the story checked, and takes the change back when
// the compiler does not give back what was written.
//
// WHERE AN OVERRIDE GOES. In the imported file named for the package's locale. The first one
// creates the file and adds the import line at the end of the story file. One the story has
// already is changed where it is, whichever file and whichever form that is.
//
// A LINE BREAK IS `{br}`. Chord joins the lines of a paragraph, so a text is written on one
// line with `{br}` for each break, and shown with the breaks. A verbatim override keeps its
// lines, because it prints `{br}` as typed. The spaces round a break and at the ends of a text
// are not kept: Chord drops them.
//
// Public interface: OverrideText (ForEditing, ToSourceLines, AsSource, Kept), OverrideSourceEdit
// (Write, ChangeText, Remove, RemoveAll, AddImport). PhraseImport.cs shares Block and Gap.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using System.Text.RegularExpressions;
using PaneHost.Protocol;

namespace PaneHost.Shell;

/// <summary>Converts an override's text between editing and source.</summary>
internal static partial class OverrideText
{
    private const string Break = "{br}";

    /// <summary>An override's text as the author edits it: each `{br}` is a line break.</summary>
    /// <param name="text">The text the compiler reported.</param>
    /// <param name="verbatim">True for a verbatim override, whose text is shown as it is.</param>
    public static string ForEditing(string text, bool verbatim) => verbatim ? text : BreakAndSpaces().Replace(text, "\n");

    /// <summary>The source lines, without indentation, that write a text; or why it cannot be written.</summary>
    /// <param name="typed">The text as the author typed it.</param>
    /// <param name="verbatim">True for a verbatim override.</param>
    public static (IReadOnlyList<string> Lines, string? Refusal) ToSourceLines(string typed, bool verbatim)
    {
        if (string.IsNullOrWhiteSpace(typed)) return (Array.Empty<string>(), "An override needs some text.");
        if (verbatim) return PhraseText.ToSourceLines(typed, verbatim: true);
        var line = AsSource(typed);
        return PhraseText.StartsWithEnd(line)
            ? (new[] { line }, "A text cannot start with the word “end”, because Chord reads that as the end of the override.")
            : (new[] { line }, null);
    }

    /// <summary>A text on one line, as prose writes it.</summary>
    public static string AsSource(string typed) => string.Join(Break,
        typed.Replace("\r\n", "\n").Replace('\r', '\n').Replace('\t', ' ').Trim().Split('\n').Select(line => line.Trim(' ')));

    /// <summary>What the author will see once a text is written and read back.</summary>
    public static string Kept(string typed, bool verbatim)
    {
        if (!verbatim) return ForEditing(AsSource(typed), verbatim: false);
        // Chord takes away the indentation the lines share.
        var lines = PhraseText.ToSourceLines(typed, verbatim: true).Lines;
        var shared = lines.Where(line => line.Length > 0).Select(line => line.Length - line.TrimStart(' ').Length).DefaultIfEmpty(0).Min();
        return string.Join('\n', lines.Select(line => line.Length == 0 ? line : line[shared..]));
    }

    [GeneratedRegex(@" *\{br\} *")]
    private static partial Regex BreakAndSpaces();
}

/// <summary>Builds the changes.</summary>
internal static class OverrideSourceEdit
{
    /// <summary>Writes the first override of a message, in the imported file.</summary>
    /// <param name="name">The message's name.</param>
    /// <param name="typed">The text as the author typed it.</param>
    /// <param name="file">The file overrides go in.</param>
    /// <param name="story">The story file, with its text as it is now.</param>
    /// <returns>One transaction; refused when the text cannot be written, or the file is there and not imported.</returns>
    public static PhraseEdit Write(string name, string typed, OverrideFile file, PhraseSource story)
    {
        if (file.Waits) return PhraseEdit.Refused(NotImported(file));
        var (lines, refusal) = OverrideText.ToSourceLines(typed, verbatim: false);
        if (refusal is not null) return PhraseEdit.Refused(refusal);
        if (lines[0] == "or") return PhraseEdit.Refused(PhraseSourceEdit.OrFirst);

        var what = $"override {name}";
        if (file.Text is { } text)
        {
            var nl = new PhraseSourceEdit.LineMap(text).NewLine;
            return One(what, new PhraseSource(file.Path, text), text.Length, 0, Gap(text, nl) + Block(name, lines[0], nl));
        }

        var newLine = new PhraseSourceEdit.LineMap(story.Text).NewLine;
        var creation = new[] { new SourceCreation(file.Path, Block(name, lines[0], newLine)) };
        // The line can be there with no file; a second one would paste the file in twice.
        var import = file.Imported ? new SourceTransaction(what, Array.Empty<SourceChange>(), new Dictionary<string, string>())
            : ImportLine(what, file, story);
        return new PhraseEdit(import with { Creations = creation }, null);
    }

    /// <summary>Changes one text of an override where it is written; its other texts, its strategy and its condition stay.</summary>
    /// <param name="of">The override, from the last check.</param>
    /// <param name="index">Which of its texts, from 0.</param>
    /// <param name="typed">The new text as the author typed it.</param>
    /// <param name="source">The file a span names with the text the check read; null when it cannot be changed here.</param>
    /// <returns>One transaction; nothing when the text is the one there is; refused when it cannot be written.</returns>
    public static PhraseEdit ChangeText(ComposeOverride of, int index, string typed, Func<string?, PhraseSource?> source)
    {
        var (lines, refusal) = OverrideText.ToSourceLines(typed, of.Verbatim);
        if (refusal is not null) return PhraseEdit.Refused(refusal);
        if (of.Written == OverrideWritten.Block && !of.Verbatim && lines[0] == "or") return PhraseEdit.Refused(PhraseSourceEdit.OrFirst);
        if (of.Texts.ElementAtOrDefault(index) is not { Span: var span } text)
            return PhraseEdit.Refused($"{of.Name} just changed. Try again in a moment.");
        if (OverrideText.Kept(typed, of.Verbatim) == OverrideText.ForEditing(text.Text, of.Verbatim)) return PhraseEdit.Nothing;
        if (source(span.File) is not { } file) return PhraseEdit.Refused(Outside(of));

        var map = new PhraseSourceEdit.LineMap(file.Text);
        if (span.Line < 1 || span.EndLine > map.Count) return PhraseEdit.Refused(JustChanged(file));
        var filled = Enumerable.Range(span.Line, span.EndLine - span.Line + 1).Select(map.Line).Where(line => line.Trim().Length > 0).ToArray();
        if (filled.Length == 0) return PhraseEdit.Refused(JustChanged(file));

        // Verbatim keeps the indentation its lines share; prose is indented as its first line is.
        var indent = of.Verbatim ? filled.Min(line => line.Length - line.TrimStart(' ').Length) : span.Column - 1;
        // A text the author wrapped by hand is wrapped again, to the width it had.
        if (!of.Verbatim && filled.Length > text.Text.Split("\n\n").Length)
        {
            lines = PhraseText.Wrap(lines, filled.Max(line => line.Trim().Length));
            if (of.Written == OverrideWritten.Block && lines[0] == "or") return PhraseEdit.Refused(PhraseSourceEdit.OrFirst);
        }
        var from = map.Start(span.Line);
        return One($"change {of.Name}", file, from, map.End(span.EndLine) - from,
            string.Join(map.NewLine, lines.Select(line => line.Length == 0 ? "" : new string(' ', indent) + line)));
    }

    /// <summary>
    /// Takes an override out of the file it is written in. A line of an `override messages`
    /// block leaves the block, and the block goes with its last line.
    /// </summary>
    /// <param name="of">The override, from the last check.</param>
    /// <param name="all">Every override of that check, whatever its locale.</param>
    /// <param name="source">The file a span names with the text the check read; null when it cannot be changed here.</param>
    /// <returns>One transaction; refused when the file cannot be changed here.</returns>
    public static PhraseEdit Remove(ComposeOverride of, IReadOnlyList<ComposeOverride> all, Func<string?, PhraseSource?> source)
    {
        if (source(of.Span.File) is not { } file) return PhraseEdit.Refused(Outside(of));
        return RemoveAll(new[] { of }, all, source) is [var removal]
            ? new PhraseEdit(removal with { Name = $"undo the override of {of.Name}" }, null)
            : PhraseEdit.Refused(JustChanged(file));
    }

    /// <summary>
    /// Takes several overrides out together. A block of `override messages` goes when every one
    /// of its lines does. An override in a file that cannot be changed here, or whose place is
    /// not in the file's text, is left where it is.
    /// </summary>
    /// <param name="leaving">The overrides, from the last check.</param>
    /// <param name="all">Every override of that check, whatever its locale.</param>
    /// <param name="source">The file a span names with the text the check read; null when it cannot be changed here.</param>
    /// <returns>One transaction for each file that changes.</returns>
    public static IReadOnlyList<SourceTransaction> RemoveAll(IReadOnlyList<ComposeOverride> leaving, IReadOnlyList<ComposeOverride> all,
        Func<string?, PhraseSource?> source)
    {
        var made = new List<SourceTransaction>();
        foreach (var its in leaving.GroupBy(o => o.Span.File))
        {
            if (source(its.Key) is not { } file) continue;
            var map = new PhraseSourceEdit.LineMap(file.Text);
            var going = its.ToHashSet(ReferenceEqualityComparer.Instance);
            bool Blank(int line) => map.Line(line).Trim().Length == 0;

            // The lines that go. Two overrides with only blank lines between them go as one.
            var runs = new List<(int First, int Last)>();
            foreach (var of in its.OrderBy(o => o.Span.Line))
            {
                var (first, last) = (of.Span.Line, of.Span.EndLine);
                if (first < 1 || last > map.Count) continue;
                if (of.Written == OverrideWritten.Entry)
                {
                    var header = PhraseSourceEdit.HeaderLine(map, first);
                    if (header < 1) continue;
                    var stays = all.Any(o => !going.Contains(o) && o.Written == OverrideWritten.Entry && o.Span.File == its.Key
                                             && PhraseSourceEdit.HeaderLine(map, o.Span.Line) == header);
                    if (!stays) first = header;
                }
                if (runs.Count > 0 && Enumerable.Range(runs[^1].Last + 1, Math.Max(0, first - runs[^1].Last - 1)).All(Blank))
                    runs[^1] = (Math.Min(runs[^1].First, first), last);
                else runs.Add((first, last));
            }
            if (runs.Count == 0) continue;

            // Each goes with the blank lines on one side of it, so one gap is left where there were two.
            var changes = runs.Select(run =>
            {
                var (above, below) = (run.First - 1, run.Last + 1);
                while (above >= 1 && Blank(above)) above--;
                while (below <= map.Count && Blank(below)) below++;
                var from = below > map.Count && above >= 1 ? map.Start(above + 1) : map.Start(run.First);
                var to = below > map.Count ? file.Text.Length
                    : above == 0 || above < run.First - 1 ? map.Start(below)
                    : map.Start(run.Last + 1);
                return new SourceChange(file.Path, from, to - from, "");
            }).ToArray();
            made.Add(new SourceTransaction("undo overrides", changes, new Dictionary<string, string> { [file.Path] = file.Text }));
        }
        return made;
    }

    /// <summary>Adds the line that imports the file at the end of the story file.</summary>
    /// <param name="file">The file, which is there and not imported.</param>
    /// <param name="story">The story file, with its text as it is now.</param>
    /// <returns>One transaction; nothing when the story imports the file already.</returns>
    public static PhraseEdit AddImport(OverrideFile file, PhraseSource story) =>
        file.Imported ? PhraseEdit.Nothing : new PhraseEdit(ImportLine($"import {file.ImportName}", file, story), null);

    /// <summary>Why no override can be written, when the file is there and nothing imports it.</summary>
    public static string NotImported(OverrideFile file) =>
        $"Your story has a file {Path.GetFileName(file.Path)} but does not import it, so nothing in it is used. "
        + "Add the import line before you change these phrases.";

    private static SourceTransaction ImportLine(string what, OverrideFile file, PhraseSource story)
    {
        var nl = new PhraseSourceEdit.LineMap(story.Text).NewLine;
        var line = Gap(story.Text, nl) + ImportRefactor.ImportLine(file.ImportName) + nl;
        return One(what, story, story.Text.Length, 0, line).Transaction!;
    }

    /// <summary>An `override message` block of one text.</summary>
    internal static string Block(string name, string text, string nl) => $"override message {name}{nl}  {text}{nl}end override{nl}";

    /// <summary>What goes between a file's last line and a declaration written after it: one blank line.</summary>
    internal static string Gap(string text, string nl) =>
        text.Length == 0 || text.EndsWith("\n\n", StringComparison.Ordinal) || text.EndsWith("\n\r\n", StringComparison.Ordinal) ? ""
        : text.EndsWith('\n') ? nl
        : nl + nl;

    private static string Outside(ComposeOverride of) =>
        $"{of.Name} is overridden in a file outside the story’s folder; change it there.";

    private static string JustChanged(PhraseSource file) => $"{Path.GetFileName(file.Path)} just changed. Try again in a moment.";

    private static PhraseEdit One(string what, PhraseSource file, int offset, int length, string text) => new(
        new SourceTransaction(what, new[] { new SourceChange(file.Path, offset, length, text) },
            new Dictionary<string, string> { [file.Path] = file.Text }), null);
}
