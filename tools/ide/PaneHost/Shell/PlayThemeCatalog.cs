// The built-in theme set the Play header offers as IDE chrome: Classic (the client's `:root`
// baseline, no CSS file) plus every theme in the vendored platform-browser mirror
// (`play-themes/manifest.json`). It is what the story COULD wear, not what it ships — the
// picker deliberately ignores the story's own `themes:` list.
//
// Ported from SharpeeIDE/Play/PlayThemeCatalog.swift: Classic first, the built-ins sorted by
// name (JSON object order is not a contract), and a missing or unreadable manifest degrading
// to Classic alone rather than throwing.
//
// Public interface: PlayTheme, PlayThemeCatalog (Classic, StoryDefaultFallbackThemeId,
// Themes, StylesheetPaths).
// Owner context: tools/ide — the Avalonia desktop head's shell (Play).

using System.Text.Json;

namespace PaneHost.Shell;

/// <summary>One pickable Play theme.</summary>
/// <param name="Id">The <c>data-theme</c> value the client's CSS scopes by.</param>
/// <param name="Name">The picker's label.</param>
public sealed record PlayTheme(string Id, string Name);

/// <summary>The themes the Play header offers.</summary>
public static class PlayThemeCatalog
{
    /// <summary>The client's <c>:root</c> baseline — always offered, never in the manifest.</summary>
    public static readonly PlayTheme Classic = new("classic", "Classic");

    /// <summary>
    /// What Story Default shows when the story wears no theme of its own. Never Classic,
    /// the engine's white-on-blue baseline; the macOS head's choice, kept identical.
    /// </summary>
    public const string StoryDefaultFallbackThemeId = "paper";

    /// <summary>Classic, then the vendored built-ins by name.</summary>
    /// <param name="themesDirectory">The `play-themes` directory, or null.</param>
    public static IReadOnlyList<PlayTheme> Themes(string? themesDirectory) =>
        new[] { Classic }
            .Concat(Entries(themesDirectory)
                .Where(e => e.Id != Classic.Id)
                .Select(e => new PlayTheme(e.Id, e.Name))
                .OrderBy(t => t.Name, StringComparer.Ordinal))
            .ToList();

    /// <summary>
    /// The stylesheet hrefs (relative to the Play page: <c>themes/&lt;file&gt;</c>) the page links so
    /// every catalog theme has its CSS whether or not the story shipped it; sorted.
    /// </summary>
    /// <param name="themesDirectory">The `play-themes` directory, or null.</param>
    public static IReadOnlyList<string> StylesheetPaths(string? themesDirectory) =>
        Entries(themesDirectory)
            .Where(e => e.Id != Classic.Id && e.Css is not null)
            .Select(e => e.Css!)
            .OrderBy(css => css, StringComparer.Ordinal)
            .Select(css => "themes/" + css)
            .ToList();

    private sealed record Entry(string Id, string Name, string? Css);

    private static IReadOnlyList<Entry> Entries(string? themesDirectory)
    {
        if (themesDirectory is null) return Array.Empty<Entry>();
        try
        {
            using var document = JsonDocument.Parse(File.ReadAllText(Path.Combine(themesDirectory, "manifest.json")));
            if (!document.RootElement.TryGetProperty("themes", out var themes) || themes.ValueKind != JsonValueKind.Object)
                return Array.Empty<Entry>();
            var entries = new List<Entry>();
            foreach (var theme in themes.EnumerateObject())
            {
                // Swift decodes the whole manifest or none of it; an entry without a name fails it.
                if (theme.Value.ValueKind != JsonValueKind.Object
                    || !theme.Value.TryGetProperty("name", out var name) || name.ValueKind != JsonValueKind.String)
                    return Array.Empty<Entry>();
                var css = theme.Value.TryGetProperty("css", out var file) && file.ValueKind == JsonValueKind.String
                    ? file.GetString() : null;
                entries.Add(new Entry(theme.Name, name.GetString()!, css));
            }
            return entries;
        }
        catch (Exception error) when (error is IOException or UnauthorizedAccessException or JsonException)
        {
            return Array.Empty<Entry>();
        }
    }
}
