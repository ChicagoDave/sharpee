// The phrases an author has told the World tab to stop reporting (ADR-321 D22).
//
// A candidate list read out of prose by heuristic will always name things the author meant
// to leave as words (D6). Saying so once must be permanent, or the list re-accuses on every
// build and the author learns to ignore the whole surface instead of one row of it.
//
// IT LIVES WITH THE STORY, NOT WITH THE WINDOW. `<story>.world-ignore.json` sits beside the
// `.story` file, diffable and committed, so it survives a new machine and travels to whoever
// else opens the project — in either head. Ported from SharpeeIDE/World/WorldIgnoreStore.swift,
// and the file is written byte for byte as that head's JSONEncoder writes it (pretty-printed,
// sorted keys, ` : ` separators, `/` escaped, no trailing newline), so a story edited in both
// heads does not churn the file. ADR-321 D6a's "suppression is source, not sidecar" is the
// stale line #531 names; this follows D22, as the macOS head ships it.
//
// IGNORING IS BY PHRASE, STORY-WIDE, lowercased. A missing or unreadable file is an empty
// list, never an error; an empty list is no file at all.
//
// Public interface: WorldIgnoreStore (ctor, ListPath, Ignored, Contains, Toggle).
// Owner context: tools/ide — the Avalonia desktop head's shell.

using System.Text;
using System.Text.Encodings.Web;
using System.Text.Json;

namespace PaneHost.Shell;

/// <summary>One story's dismissed phrases, read from and written to the file beside it.</summary>
internal sealed class WorldIgnoreStore
{
    private readonly HashSet<string> _ignored;

    /// <summary>Where the list is kept; null when there is no story to keep it beside.</summary>
    public string? Path { get; }

    /// <summary>The dismissed phrases, lowercased.</summary>
    public IReadOnlyCollection<string> Ignored => _ignored;

    /// <summary>Opens the list for one story, reading it if it is there.</summary>
    /// <param name="storyFile">The `.story` file, or null when no story is open.</param>
    public WorldIgnoreStore(string? storyFile)
    {
        Path = storyFile is null ? null : ListPath(storyFile);
        _ignored = new HashSet<string>(StringComparer.Ordinal);
        if (Path is null || !File.Exists(Path)) return;
        try
        {
            using var document = JsonDocument.Parse(File.ReadAllText(Path));
            if (document.RootElement.TryGetProperty("ignored", out var ignored)
                && ignored.ValueKind == JsonValueKind.Array)
            {
                foreach (var phrase in ignored.EnumerateArray())
                    if (phrase.GetString() is { } text) _ignored.Add(text.ToLowerInvariant());
            }
        }
        catch (Exception ex) when (ex is JsonException or IOException or UnauthorizedAccessException)
        {
            // A corrupt list must not take the World tab down with it: it reads as empty.
            _ignored.Clear();
        }
    }

    /// <summary>Where one story's list sits: beside the story, named after it.</summary>
    /// <param name="storyFile">The `.story` file.</param>
    /// <returns>`&lt;folder&gt;/&lt;name&gt;.world-ignore.json`.</returns>
    public static string ListPath(string storyFile) =>
        System.IO.Path.Combine(System.IO.Path.GetDirectoryName(storyFile) ?? "",
            System.IO.Path.GetFileNameWithoutExtension(storyFile) + ".world-ignore.json");

    /// <summary>Whether a phrase has been dismissed.</summary>
    /// <param name="phrase">The phrase as the finding names it.</param>
    /// <returns>True when the author has dismissed it, in any letter case.</returns>
    public bool Contains(string? phrase) => phrase is not null && _ignored.Contains(phrase.ToLowerInvariant());

    /// <summary>
    /// Dismisses a phrase, or takes the dismissal back, and writes the list at once — the
    /// author's next act may be to quit.
    /// </summary>
    /// <param name="phrase">The phrase to toggle.</param>
    /// <returns>True when the phrase is dismissed after the toggle.</returns>
    public bool Toggle(string phrase)
    {
        var key = phrase.ToLowerInvariant();
        var nowIgnored = !_ignored.Remove(key);
        if (nowIgnored) _ignored.Add(key);
        Write();
        return nowIgnored;
    }

    /// <summary>The file's bytes for a set of phrases, as the Swift head's encoder writes them.</summary>
    /// <param name="phrases">The dismissed phrases.</param>
    /// <returns>The JSON text.</returns>
    internal static string Encode(IEnumerable<string> phrases)
    {
        var sorted = phrases.OrderBy(p => p, StringComparer.Ordinal).ToList();
        var text = new StringBuilder("{\n  \"ignored\" : [\n");
        for (var i = 0; i < sorted.Count; i++)
        {
            text.Append("    ").Append(Quote(sorted[i]));
            text.Append(i < sorted.Count - 1 ? ",\n" : "\n");
        }
        text.Append("  ],\n  \"version\" : 1\n}");
        return text.ToString();
    }

    /// <summary>A JSON string literal, escaping as Foundation does: control characters, quotes, backslashes and `/`.</summary>
    private static string Quote(string value) =>
        JsonSerializer.Serialize(value, new JsonSerializerOptions { Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping })
            .Replace("/", "\\/", StringComparison.Ordinal);

    /// <summary>Persists the list, or removes the file when nothing is dismissed.</summary>
    private void Write()
    {
        if (Path is null) return;
        try
        {
            if (_ignored.Count == 0)
            {
                if (File.Exists(Path)) File.Delete(Path);
                return;
            }
            var temporary = Path + ".tmp";
            File.WriteAllText(temporary, Encode(_ignored), new UTF8Encoding(false));
            File.Move(temporary, Path, overwrite: true);
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
        {
            // The Swift head's write is `try?` too: a read-only folder keeps the dismissal for
            // this session and loses it at quit, which the next launch shows plainly.
        }
    }
}
