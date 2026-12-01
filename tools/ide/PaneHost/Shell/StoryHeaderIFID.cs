// Mints a Treaty of Babel IFID (ADR-074) and works out where it belongs in a Chord story
// header (ADR-298, ADR-309). Since ADR-309 the header's `ifid:` line is the tool's rendering
// of the config sidecar's value, so the save path asks two things of this: what the header
// says now (Read), and what edit makes it say what the config says (Edit).
//
// Ported from SharpeeIDE/Workspace/StoryHeaderIFID.swift: an existing line is replaced in
// place; a missing line goes directly after `id:` (else after the last header field) at that
// field's indent; no edit when the header already reads the value or has no `story` block.
//
// Public interface: StoryHeaderIFID (Mint, HasStoryBlock, Read, Edit).
// Owner context: tools/ide — the Avalonia desktop head's shell (story header edits).

namespace PaneHost.Shell;

/// <summary>The header's <c>ifid:</c> line.</summary>
public static class StoryHeaderIFID
{
    /// <summary>A fresh IFID: an upper-case UUID v4, as `sharpee ifid generate` makes.</summary>
    public static string Mint() => Guid.NewGuid().ToString("D").ToUpperInvariant();

    /// <summary>Whether the source opens a top-level <c>story</c> block — the only kind of file with an identity.</summary>
    /// <param name="source">The whole `.story` text.</param>
    public static bool HasStoryBlock(string source) => StoryHeaderLines.StoryIndex(StoryHeaderLines.Split(source)) >= 0;

    /// <summary>The header's <c>ifid:</c> value, trimmed, or null when it declares none or an empty one.</summary>
    /// <param name="source">The whole `.story` text.</param>
    public static string? Read(string source) =>
        Locate(StoryHeaderLines.Split(source)) is { } found && found.Field.Value.Length != 0 ? found.Field.Value : null;

    /// <summary>The edit that makes the header's <c>ifid:</c> line read <paramref name="ifid"/>.</summary>
    /// <param name="ifid">The config's value.</param>
    /// <param name="source">The whole `.story` text.</param>
    /// <returns>The edit, or null when the header already reads it or there is no <c>story</c> block.</returns>
    public static StoryHeaderEdit? Edit(string ifid, string source)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(ifid);
        var lines = StoryHeaderLines.Split(source);
        var storyIndex = StoryHeaderLines.StoryIndex(lines);
        if (storyIndex < 0) return null;

        if (Locate(lines) is { } found)
        {
            if (found.Field.Value == ifid) return null;
            var newline = lines[found.Index].EndsWith('\n') ? "\n" : string.Empty;
            return new StoryHeaderEdit(StoryHeaderLines.LengthBefore(lines, found.Index), lines[found.Index].Length,
                $"{found.Field.Indent}ifid: {ifid}{newline}");
        }

        int idIndex = -1, lastField = -1;
        string? idIndent = null;
        var lastIndent = "  ";
        var index = storyIndex + 1;
        while (index < lines.Count)
        {
            if (StoryHeaderLines.Field(lines[index]) is not { } field) break;
            if (field.Key == "id" && idIndex < 0)
            {
                idIndex = index;
                idIndent = field.Indent;
            }
            lastField = index;
            lastIndent = field.Indent;
            index++;
            if (field.Value.Length != 0) continue;
            while (index < lines.Count && StoryHeaderLines.IsListItem(lines[index], field.Indent))
            {
                lastField = index;
                index++;
            }
        }
        var insertAfter = idIndex >= 0 ? idIndex : lastField >= 0 ? lastField : storyIndex;
        var indent = idIndent ?? lastIndent;
        var needsBreak = !lines[insertAfter].EndsWith('\n');
        return new StoryHeaderEdit(StoryHeaderLines.LengthBefore(lines, insertAfter + 1), 0,
            $"{(needsBreak ? "\n" : string.Empty)}{indent}ifid: {ifid}\n");
    }

    private sealed record Found(int Index, StoryHeaderField Field);

    private static Found? Locate(IReadOnlyList<string> lines)
    {
        var storyIndex = StoryHeaderLines.StoryIndex(lines);
        if (storyIndex < 0) return null;
        var index = storyIndex + 1;
        while (index < lines.Count)
        {
            if (StoryHeaderLines.Field(lines[index]) is not { } field) return null;
            if (field.Key == "ifid") return new Found(index, field);
            index++;
            if (field.Value.Length != 0) continue;
            while (index < lines.Count && StoryHeaderLines.IsListItem(lines[index], field.Indent)) index++;
        }
        return null;
    }
}
