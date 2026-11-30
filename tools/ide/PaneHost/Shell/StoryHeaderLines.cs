// The one reader for a Chord story header's line shape (ADR-298): where the `story` block
// opens and which lines after it are `key: value` fields. Every header edit — publish-source,
// themes, auto-assertion, IFID — reads through this, so they cannot disagree on what counts
// as a header field. Also the one edit shape they all produce, so each travels the editor's
// undoable text path rather than rewriting the author's file.
//
// Ported from SharpeeIDE/Workspace/StoryHeaderLines.swift. Offsets are UTF-16 code units,
// which is what a C# string indexes — the Swift head counts `utf16` for the same reason.
//
// Public interface: StoryHeaderEdit (Apply), StoryHeaderField, StoryHeaderLines (Split,
// IsStoryKeyword, Field, IsListItem, Locate, SetField).
// Owner context: tools/ide — the Avalonia desktop head's shell (story header edits).

namespace PaneHost.Shell;

/// <summary>
/// One replacement in the story source, always starting at a line boundary: replace
/// <paramref name="Length"/> characters at <paramref name="Offset"/> with <paramref name="Text"/>.
/// An insertion has length 0.
/// </summary>
/// <param name="Offset">UTF-16 offset into the source.</param>
/// <param name="Length">UTF-16 length replaced; 0 to insert.</param>
/// <param name="Text">The text written, newline included.</param>
public sealed record StoryHeaderEdit(int Offset, int Length, string Text)
{
    /// <summary>The source with this edit applied — the non-editor path, and what tests assert on.</summary>
    /// <param name="source">The whole `.story` text the edit was computed from.</param>
    /// <exception cref="ArgumentOutOfRangeException">The edit does not fit the source.</exception>
    public string Apply(string source)
    {
        ArgumentNullException.ThrowIfNull(source);
        if (Offset < 0 || Length < 0 || Offset + Length > source.Length)
            throw new ArgumentOutOfRangeException(nameof(source), "the edit does not fit this source");
        return string.Concat(source.AsSpan(0, Offset), Text, source.AsSpan(Offset + Length));
    }
}

/// <summary>An indented <c>key: value</c> header line.</summary>
/// <param name="Indent">The line's leading spaces and tabs.</param>
/// <param name="Key">The key, lower-case letters, digits and hyphens.</param>
/// <param name="Value">Everything after the colon, trimmed; empty when the field has no value.</param>
public sealed record StoryHeaderField(string Indent, string Key, string Value);

/// <summary>Reads a story header's lines.</summary>
public static class StoryHeaderLines
{
    /// <summary>
    /// Splits into lines that keep their newline, so offsets summed from line lengths
    /// match the original string exactly.
    /// </summary>
    /// <param name="source">The whole `.story` text.</param>
    public static IReadOnlyList<string> Split(string source)
    {
        var lines = new List<string>();
        var start = 0;
        for (var i = 0; i < source.Length; i++)
        {
            if (source[i] != '\n') continue;
            lines.Add(source.Substring(start, i - start + 1));
            start = i + 1;
        }
        if (start < source.Length) lines.Add(source[start..]);
        return lines;
    }

    /// <summary>The <c>story</c> keyword alone on its line at column 1 — the header block's opener.</summary>
    /// <param name="line">One line, newline included or not.</param>
    public static bool IsStoryKeyword(string line) =>
        line.Length > 0 && !char.IsWhiteSpace(line[0]) && line.Trim() == "story";

    /// <summary>
    /// An indented <c>key: value</c> header field, or null for anything else — a blank line,
    /// a comment, a nested block, the end of the header. Callers stop scanning at the first
    /// null: a key inside a nested block is not a header field.
    /// </summary>
    /// <param name="line">One line.</param>
    public static StoryHeaderField? Field(string line)
    {
        var indentLength = 0;
        while (indentLength < line.Length && line[indentLength] is ' ' or '\t') indentLength++;
        if (indentLength == 0) return null;
        var rest = line[indentLength..];
        var colon = rest.IndexOf(':');
        if (colon < 0) return null;
        var key = rest[..colon];
        if (key.Length == 0 || !key.All(c => char.IsLower(c) || char.IsNumber(c) || c == '-')) return null;
        return new StoryHeaderField(line[..indentLength], key, rest[(colon + 1)..].Trim());
    }

    /// <summary>
    /// True when <paramref name="line"/> is an item of a list-valued field opened at
    /// <paramref name="indent"/>: a non-blank line indented deeper with no <c>key:</c> of its
    /// own. Every header walk steps over these, or it stops in the middle of the header and
    /// a write splits the list from its items.
    /// </summary>
    /// <param name="line">The line after a field with an empty value.</param>
    /// <param name="indent">That field's indent.</param>
    public static bool IsListItem(string line, string indent)
    {
        if (Field(line) is not null) return false;
        var itemIndent = 0;
        while (itemIndent < line.Length && line[itemIndent] is ' ' or '\t') itemIndent++;
        return line.Trim().Length != 0 && itemIndent > indent.Length;
    }

    /// <summary>The index and contents of the header field <paramref name="key"/>, or null when the header has none.</summary>
    /// <param name="lines">The source's lines (<see cref="Split"/>).</param>
    /// <param name="key">The field's key.</param>
    public static (int Index, StoryHeaderField Field)? Locate(IReadOnlyList<string> lines, string key)
    {
        var storyIndex = StoryIndex(lines);
        if (storyIndex < 0) return null;
        var index = storyIndex + 1;
        while (index < lines.Count)
        {
            if (Field(lines[index]) is not { } field) return null;
            if (field.Key == key) return (index, field);
            index++;
            if (field.Value.Length != 0) continue;
            while (index < lines.Count && IsListItem(lines[index], field.Indent)) index++;
        }
        return null;
    }

    /// <summary>
    /// The edit that makes the header field <paramref name="key"/> read <paramref name="value"/>,
    /// or removes its line when <paramref name="value"/> is null — the shape the themes and
    /// auto-assertion edits share with the macOS head's. An existing line is replaced in place;
    /// a new one goes after the header's last field (stepping over a list's items) at its indent.
    /// </summary>
    /// <param name="source">The whole `.story` text.</param>
    /// <param name="key">The field's key.</param>
    /// <param name="value">The value to write, or null to remove the field.</param>
    /// <param name="alreadyReads">Whether an existing line's value already means <paramref name="value"/>.</param>
    /// <returns>The edit, or null when there is no <c>story</c> block or nothing would change.</returns>
    public static StoryHeaderEdit? SetField(string source, string key, string? value, Func<string, bool> alreadyReads)
    {
        var lines = Split(source);
        var storyIndex = StoryIndex(lines);
        if (storyIndex < 0) return null;

        if (Locate(lines, key) is { } found)
        {
            if (alreadyReads(found.Field.Value)) return null;
            var offset = LengthBefore(lines, found.Index);
            if (value is null) return new StoryHeaderEdit(offset, lines[found.Index].Length, string.Empty);
            var newline = lines[found.Index].EndsWith('\n') ? "\n" : string.Empty;
            return new StoryHeaderEdit(offset, lines[found.Index].Length, $"{found.Field.Indent}{key}: {value}{newline}");
        }

        // Absent already means "nothing"; removing it is nothing to write.
        if (value is null) return null;

        var lastField = -1;
        var indent = "  ";
        var index = storyIndex + 1;
        while (index < lines.Count)
        {
            if (Field(lines[index]) is not { } field) break;
            lastField = index;
            indent = field.Indent;
            index++;
            if (field.Value.Length != 0) continue;
            while (index < lines.Count && IsListItem(lines[index], field.Indent))
            {
                lastField = index;
                index++;
            }
        }
        var insertAfter = lastField >= 0 ? lastField : storyIndex;
        var needsBreak = !lines[insertAfter].EndsWith('\n');
        return new StoryHeaderEdit(LengthBefore(lines, insertAfter + 1), 0,
            $"{(needsBreak ? "\n" : string.Empty)}{indent}{key}: {value}\n");
    }

    /// <summary>The UTF-16 length of the lines before <paramref name="count"/>.</summary>
    internal static int LengthBefore(IReadOnlyList<string> lines, int count)
    {
        var total = 0;
        for (var i = 0; i < count; i++) total += lines[i].Length;
        return total;
    }

    /// <summary>The index of the header's opening <c>story</c> line, or -1 when the source has none.</summary>
    internal static int StoryIndex(IReadOnlyList<string> lines)
    {
        for (var i = 0; i < lines.Count; i++)
            if (IsStoryKeyword(lines[i])) return i;
        return -1;
    }
}
