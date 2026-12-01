// The text half of File ▸ New Import… and Edit ▸ Extract Selection to Import… (GH #288): what
// a fragment name may be, where its file goes, what the import line reads, and how a
// selection snaps to whole declarations before it moves. Pure functions over strings.
//
// Language facts encoded here so the author never meets them as a diagnostic: the import line
// carries no extension (the compiler appends `.chord`); a path is story-rooted, resolved
// against the `.story` file's folder; a fragment never carries the `story` header; and a
// fragment holds whole declarations only.
//
// Ported from SharpeeIDE/Editor/ImportRefactor.swift, refusal wording included. Lines end at
// `\n` (a `\r\n` ending stays with its line); the Swift head's NSString line splitting also
// breaks at a lone `\r`, which a Chord source does not use.
//
// Public interface: ImportRefusal, ImportExtraction, ImportRefactor (ValidatedName,
// FragmentPath, ImportLine, Extraction).
// Owner context: tools/ide — the Avalonia desktop head's shell (editor commands).

namespace PaneHost.Shell;

/// <summary>Why an import command would not proceed, in the author's words.</summary>
/// <param name="Message">The sentence shown to the author.</param>
public sealed record ImportRefusal(string Message);

/// <summary>A selection snapped to whole declarations, ready to move.</summary>
/// <param name="Offset">Where the moved text starts in the source (UTF-16).</param>
/// <param name="Length">How long it is.</param>
/// <param name="FragmentText">What the new fragment holds: the moved text, newline-terminated.</param>
/// <param name="Replacement">What takes its place: the import line, newline-terminated when the moved text was.</param>
public sealed record ImportExtraction(int Offset, int Length, string FragmentText, string Replacement);

/// <summary>Names, paths and the declaration snap for the import commands.</summary>
public static class ImportRefactor
{
    /// <summary>The import name as typed, cleaned and checked.</summary>
    /// <param name="raw">The prompt's text.</param>
    /// <param name="refusal">Why it was refused, when it was.</param>
    /// <returns>The name to write into <c>import "&lt;name&gt;"</c>, or null with <paramref name="refusal"/> set.</returns>
    public static string? ValidatedName(string raw, out ImportRefusal? refusal)
    {
        refusal = null;
        var name = raw.Trim();
        if (name.EndsWith('/')) name = name[..^1];
        if (name.Length == 0)
            return Refuse("Give the import a name, such as regions/harbor.", out refusal);
        var lower = name.ToLowerInvariant();
        if (lower.EndsWith(".chord", StringComparison.Ordinal) || lower.EndsWith(".story", StringComparison.Ordinal))
            return Refuse("Leave the extension off — the import line names the file without it, and the file is always .chord.", out refusal);
        if (name.StartsWith('/') || name.StartsWith('~'))
            return Refuse("An import name is relative to the story's folder, so it cannot start with / or ~.", out refusal);
        var segments = name.Split('/');
        if (segments.Any(s => s.Length == 0))
            return Refuse("An import name cannot contain an empty folder segment (//).", out refusal);
        if (segments.Any(s => s is "." or ".."))
            return Refuse("An import name cannot step outside the story's folder with . or .. segments.", out refusal);
        if (name.Contains('"') || name.Contains('\\'))
            return Refuse("An import name cannot contain quotes or backslashes.", out refusal);
        return name;
    }

    /// <summary>Where a fragment lives: <c>&lt;story folder&gt;/&lt;name&gt;.chord</c>.</summary>
    /// <param name="name">A validated name.</param>
    /// <param name="storyDirectory">The `.story` file's folder.</param>
    public static string FragmentPath(string name, string storyDirectory) =>
        Path.Combine(storyDirectory, name.Replace('/', Path.DirectorySeparatorChar) + ".chord");

    /// <summary>The line that imports <paramref name="name"/>, without a newline.</summary>
    /// <param name="name">A validated name.</param>
    public static string ImportLine(string name) => $"import \"{name}\"";

    /// <summary>
    /// Snaps a selection to whole top-level declarations and describes the move. A
    /// declaration is a column-0 header line plus every indented, blank or <c>end …</c> line
    /// after it up to the next column-0 header; a run of <c>##</c> lines is one construct.
    /// </summary>
    /// <param name="source">The whole buffer.</param>
    /// <param name="selectionStart">The selection's start (UTF-16).</param>
    /// <param name="selectionLength">Its length.</param>
    /// <param name="name">The validated name.</param>
    /// <param name="refusal">Why it was refused, when it was.</param>
    public static ImportExtraction? Extraction(string source, int selectionStart, int selectionLength, string name, out ImportRefusal? refusal)
    {
        refusal = null;
        if (selectionLength <= 0)
            return RefuseExtraction("Select the declarations to move into the new import.", out refusal);
        if (selectionStart < 0 || selectionStart + selectionLength > source.Length)
            return RefuseExtraction("The selection no longer matches the text.", out refusal);
        var lines = Line.Split(source);
        if (lines.Count == 0)
            return RefuseExtraction("There is nothing to extract.", out refusal);

        var selectionEnd = selectionStart + selectionLength;
        var first = lines.FindIndex(l => l.End > selectionStart);
        var last = lines.FindLastIndex(l => l.Start <= selectionEnd - 1);
        if (first < 0 || last < 0)
            return RefuseExtraction("Select the declarations to move into the new import.", out refusal);

        while (first < lines.Count && lines[first].Kind == LineKind.Blank) first++;
        if (first >= lines.Count || first > last)
            return RefuseExtraction("The selection holds no declaration to extract.", out refusal);
        while (first > 0 && lines[first].Kind != LineKind.Header) first--;
        if (lines[first].Kind != LineKind.Header)
            return RefuseExtraction("The selection starts inside a block with no header above it.", out refusal);

        while (last > first && lines[last].Kind == LineKind.Blank) last--;
        var end = last;
        while (end + 1 < lines.Count && lines[end + 1].Kind != LineKind.Header) end++;
        while (end > first && lines[end].Kind == LineKind.Blank) end--;
        for (var i = first; i <= end; i++)
            if (lines[i].Kind == LineKind.Header && lines[i].IsStoryHeader)
                return RefuseExtraction("The story header stays in the .story file — leave it out of the selection.", out refusal);

        var start = lines[first].Start;
        var stop = lines[end].End;
        var removed = source[start..stop];
        var endedWithNewline = removed.EndsWith('\n');
        if (!endedWithNewline) removed += "\n";
        return new ImportExtraction(start, stop - start, removed, ImportLine(name) + (endedWithNewline ? "\n" : string.Empty));
    }

    private static string? Refuse(string message, out ImportRefusal? refusal)
    {
        refusal = new ImportRefusal(message);
        return null;
    }

    private static ImportExtraction? RefuseExtraction(string message, out ImportRefusal? refusal)
    {
        refusal = new ImportRefusal(message);
        return null;
    }

    private enum LineKind { Blank, Header, Body }

    /// <summary>One line: where it starts and ends (its newline included), and what it is.</summary>
    private sealed record Line(int Start, int End, LineKind Kind, bool IsStoryHeader)
    {
        public static List<Line> Split(string source)
        {
            var lines = new List<Line>();
            var start = 0;
            var previousWasComment = false;
            while (start < source.Length)
            {
                var newline = source.IndexOf('\n', start);
                var end = newline < 0 ? source.Length : newline + 1;
                var text = source[start..end].TrimEnd('\n', '\r');
                var isComment = text.StartsWith("##", StringComparison.Ordinal);
                var kind = isComment && previousWasComment ? LineKind.Body : Classify(text);
                var firstWord = text.Split(new[] { ' ', '\t' }, StringSplitOptions.RemoveEmptyEntries).FirstOrDefault();
                lines.Add(new Line(start, end, kind, firstWord == "story"));
                previousWasComment = isComment;
                start = end;
            }
            return lines;
        }

        private static LineKind Classify(string text)
        {
            if (text.Length == 0 || text.All(c => c is ' ' or '\t')) return LineKind.Blank;
            if (text[0] is ' ' or '\t') return LineKind.Body;
            var firstWord = text.Split(' ', 2)[0];
            return firstWord == "end" ? LineKind.Body : LineKind.Header;
        }
    }
}
