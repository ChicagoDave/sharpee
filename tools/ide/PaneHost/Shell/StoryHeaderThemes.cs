// Reads and writes the `themes:` story-header field (ADR-188): the built-in themes the story
// SHIPS, behind Build ▸ Shipped Themes. Classic is the client's `:root` baseline and never in
// the list; an absent field ships no built-ins. The menu is a view over this field, so
// `sharpee build` from a terminal ships the same set.
//
// Ported from SharpeeIDE/Workspace/StoryHeaderThemes.swift: comma-separated ids in the author's
// order; an empty list removes the line; no edit when it already reads so.
//
// Public interface: StoryHeaderThemes (Key, Read, Edit, Toggle).
// Owner context: tools/ide — the Avalonia desktop head's shell (story header edits).

namespace PaneHost.Shell;

/// <summary>The <c>themes:</c> header field.</summary>
public static class StoryHeaderThemes
{
    /// <summary>The field's key.</summary>
    public const string Key = "themes";

    /// <summary>The shipped ids, in the author's order; empty for an absent field or no <c>story</c> block.</summary>
    /// <param name="source">The whole `.story` text.</param>
    public static IReadOnlyList<string> Read(string source) =>
        StoryHeaderLines.Locate(StoryHeaderLines.Split(source), Key) is { } found ? Parse(found.Field.Value) : Array.Empty<string>();

    /// <summary>The edit that sets the shipped list to <paramref name="ids"/>; an empty list removes the line.</summary>
    /// <param name="ids">The ids to ship, in order.</param>
    /// <param name="source">The whole `.story` text.</param>
    /// <returns>The edit, or null with no <c>story</c> block or when the field already reads so.</returns>
    public static StoryHeaderEdit? Edit(IReadOnlyList<string> ids, string source) =>
        StoryHeaderLines.SetField(source, Key, ids.Count == 0 ? null : string.Join(", ", ids),
            existing => Parse(existing).SequenceEqual(ids));

    /// <summary>
    /// The edit that toggles one built-in: an added id appends, a removed one leaves the rest
    /// in place — the author's order, as the macOS head's toggleShippedTheme keeps it.
    /// </summary>
    /// <param name="themeId">The built-in's id (never Classic).</param>
    /// <param name="source">The whole `.story` text.</param>
    public static StoryHeaderEdit? Toggle(string themeId, string source)
    {
        var ids = Read(source).ToList();
        if (!ids.Remove(themeId)) ids.Add(themeId);
        return Edit(ids, source);
    }

    private static IReadOnlyList<string> Parse(string value) =>
        value.Split(',').Select(s => s.Trim(' ', '\t')).Where(s => s.Length != 0).ToList();
}
