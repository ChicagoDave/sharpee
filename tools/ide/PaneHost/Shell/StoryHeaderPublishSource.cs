// Reads and writes the `publish-source:` story-header field (ADR-284): whether
// `sharpee publish` ships the story's source beside the artifact. The field lives in the
// story, not in an app preference, so a terminal author and an IDE author get the same
// artifact (ADR-284 D1).
//
// Ported from SharpeeIDE/Workspace/StoryHeaderPublishSource.swift: absent means no; only
// yes/true (any case) read as on; a value is written as yes or no; an existing line is
// replaced in place; a new one goes after the header's last field at its indent; no edit is
// offered when the field already says so, or when the source has no `story` block.
//
// Public interface: StoryHeaderPublishSource (Key, Read, Edit).
// Owner context: tools/ide — the Avalonia desktop head's shell (story header edits).

namespace PaneHost.Shell;

/// <summary>The <c>publish-source:</c> header field.</summary>
public static class StoryHeaderPublishSource
{
    /// <summary>The field's key, as the Chord parser spells it.</summary>
    public const string Key = "publish-source";

    /// <summary>
    /// Whether the header asks for the source to be published. False for <c>no</c>/<c>false</c>,
    /// for an absent field, and for a value the compiler would reject.
    /// </summary>
    /// <param name="source">The whole `.story` text.</param>
    public static bool Read(string source)
    {
        if (Locate(StoryHeaderLines.Split(source)) is not { } found) return false;
        var value = found.Field.Value.ToLowerInvariant();
        return value is "yes" or "true";
    }

    /// <summary>The edit that sets the field to <paramref name="value"/>.</summary>
    /// <param name="value">True to ship the source with the artifact.</param>
    /// <param name="source">The whole `.story` text.</param>
    /// <returns>
    /// The edit, or null when the source has no top-level <c>story</c> block (there is no
    /// header to write into) or the field already reads as <paramref name="value"/> (no
    /// edit means no spurious undo entry and no dirty tab).
    /// </returns>
    public static StoryHeaderEdit? Edit(bool value, string source)
    {
        var lines = StoryHeaderLines.Split(source);
        var storyIndex = StoryHeaderLines.StoryIndex(lines);
        if (storyIndex < 0) return null;
        var word = value ? "yes" : "no";

        if (Locate(lines) is { } found)
        {
            if (found.Field.Value.ToLowerInvariant() == word) return null;
            var newline = lines[found.Index].EndsWith('\n') ? "\n" : string.Empty;
            return new StoryHeaderEdit(StoryHeaderLines.LengthBefore(lines, found.Index), lines[found.Index].Length,
                $"{found.Field.Indent}{Key}: {word}{newline}");
        }

        // Absent already means no; writing it would edit the header to say what it says.
        if (!value) return null;

        // After the header's last simple field, at its indent; the scan stops at the first
        // non-field line, so the insert never lands inside a nested block.
        var lastField = -1;
        var indent = "  ";
        var index = storyIndex + 1;
        while (index < lines.Count)
        {
            if (StoryHeaderLines.Field(lines[index]) is not { } field) break;
            lastField = index;
            indent = field.Indent;
            index++;
            if (field.Value.Length != 0) continue;
            // Step over a list-valued field's items (`authors:` and its authors).
            while (index < lines.Count && StoryHeaderLines.IsListItem(lines[index], field.Indent))
            {
                lastField = index;
                index++;
            }
        }
        var insertAfter = lastField >= 0 ? lastField : storyIndex;
        // A header whose last line has no newline would splice the field onto it.
        var needsBreak = !lines[insertAfter].EndsWith('\n');
        return new StoryHeaderEdit(StoryHeaderLines.LengthBefore(lines, insertAfter + 1), 0,
            $"{(needsBreak ? "\n" : string.Empty)}{indent}{Key}: {word}\n");
    }

    private sealed record Found(int Index, StoryHeaderField Field);

    /// <summary>The field's line within the story header, if the header has one.</summary>
    private static Found? Locate(IReadOnlyList<string> lines)
    {
        var storyIndex = StoryHeaderLines.StoryIndex(lines);
        if (storyIndex < 0) return null;
        var index = storyIndex + 1;
        while (index < lines.Count)
        {
            if (StoryHeaderLines.Field(lines[index]) is not { } field) return null;
            if (field.Key == Key) return new Found(index, field);
            index++;
            if (field.Value.Length != 0) continue;
            while (index < lines.Count && StoryHeaderLines.IsListItem(lines[index], field.Indent)) index++;
        }
        return null;
    }
}
