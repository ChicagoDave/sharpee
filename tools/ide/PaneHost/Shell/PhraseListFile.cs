// The file a language package's phrases are exported to and imported from (ADR-422 D9, D10):
// JSON or CSV, one entry for each message of the package, with its name, group, section, the
// package's text and the text the story uses. This class only writes and reads the file; what
// an import does to the story is PhraseImport's.
//
// A FILE IS READ WHOLE OR REFUSED WHOLE. One that is neither format, is for another language,
// or has no `name`, `original` or `text`, gives a reason and no entries. So does one that is not
// UTF-8: a spreadsheet can save a CSV in an older encoding, and its accents would be read wrong.
//
// THE CSV is RFC 4180 with a byte order mark, so that Excel reads the accents. It is read with
// or without the mark, with either line ending, with its columns in any order and with others
// beside them. A row a spreadsheet cut short has empty fields at its end. A row with more fields
// than there are columns refuses the file, because a text in it was split at a comma.
//
// Public interface: PhraseListFormat, PhraseListEntry, PhraseListFile (Entries, Refusal, FormatOf,
// Write, Read).
// Owner context: tools/ide — the Avalonia desktop head's shell.

using System.Text;
using System.Text.Encodings.Web;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace PaneHost.Shell;

/// <summary>The two formats.</summary>
internal enum PhraseListFormat
{
    Csv,
    Json,
}

/// <summary>One phrase in the file.</summary>
/// <param name="Name">The name a story overrides it by, or its id when it has none.</param>
/// <param name="Group">The group the tab lists it under.</param>
/// <param name="Section">The section of the group.</param>
/// <param name="Original">The package's text when the file was written.</param>
/// <param name="Text">The text the story is to use.</param>
internal sealed record PhraseListEntry(
    [property: JsonPropertyName("name")] string Name,
    [property: JsonPropertyName("group")] string Group,
    [property: JsonPropertyName("section")] string Section,
    [property: JsonPropertyName("original")] string Original,
    [property: JsonPropertyName("text")] string Text);

/// <summary>What a file held, or why it cannot be used.</summary>
/// <param name="Entries">The entries, in the file's order; empty when it was refused.</param>
/// <param name="Refusal">Why it cannot be used, as sentences; null when it can.</param>
internal sealed record PhraseListFile(IReadOnlyList<PhraseListEntry> Entries, string? Refusal)
{
    private const string FormatName = "sharpee-phrases";
    private const int Version = 1;
    private static readonly string[] Columns = { "name", "group", "section", "original", "text" };
    private static readonly string[] Needed = { "name", "original", "text" };
    private static readonly JsonSerializerOptions Readable = new()
    {
        WriteIndented = true, Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping,
    };

    private sealed record Document(
        [property: JsonPropertyName("format")] string Format,
        [property: JsonPropertyName("version")] int Version,
        [property: JsonPropertyName("language")] string Language,
        [property: JsonPropertyName("phrases")] IReadOnlyList<PhraseListEntry> Phrases);

    /// <summary>The format a file name asks for: JSON for `.json`, and CSV for any other.</summary>
    public static PhraseListFormat FormatOf(string path) =>
        Path.GetExtension(path).Equals(".json", StringComparison.OrdinalIgnoreCase) ? PhraseListFormat.Json : PhraseListFormat.Csv;

    /// <summary>The bytes of a file holding <paramref name="entries"/>.</summary>
    /// <param name="format">Which format.</param>
    /// <param name="locale">The package's locale, which JSON names.</param>
    /// <param name="entries">The entries, in the order to write them.</param>
    public static byte[] Write(PhraseListFormat format, string locale, IReadOnlyList<PhraseListEntry> entries)
    {
        if (format == PhraseListFormat.Json)
            return Encoding.UTF8.GetBytes(JsonSerializer.Serialize(new Document(FormatName, Version, locale, entries), Readable) + "\n");
        var csv = new StringBuilder();
        foreach (var row in entries.Select(e => new[] { e.Name, e.Group, e.Section, e.Original, e.Text }).Prepend(Columns))
            csv.AppendJoin(',', row.Select(Quoted)).Append("\r\n");
        return Encoding.UTF8.GetPreamble().Concat(Encoding.UTF8.GetBytes(csv.ToString())).ToArray();
    }

    /// <summary>Reads a file of either format; what is in it decides which.</summary>
    /// <param name="bytes">The whole file.</param>
    /// <param name="locale">The package's locale. JSON for another is refused; a CSV names none.</param>
    public static PhraseListFile Read(byte[] bytes, string locale)
    {
        string text;
        try
        {
            text = new UTF8Encoding(false, throwOnInvalidBytes: true).GetString(bytes).TrimStart('\uFEFF');
        }
        catch (DecoderFallbackException)
        {
            return Refused("This file is not saved as UTF-8, so its letters could be read wrong. Save it as UTF-8 and import it again. In Excel, that is “CSV UTF-8”.");
        }
        return text.TrimStart() is ['{' or '[', ..] ? ReadJson(text, locale) : ReadCsv(text);
    }

    private static PhraseListFile Refused(string why) => new(Array.Empty<PhraseListEntry>(), why);

    // ── JSON ────────────────────────────────────────────────────────────────

    private static PhraseListFile ReadJson(string text, string locale)
    {
        try
        {
            using var document = JsonDocument.Parse(text);
            var root = document.RootElement;
            if (root.ValueKind != JsonValueKind.Object || Field(root, "format") != FormatName)
                return Refused("This JSON file is not a list of phrases that Chord Ava exported.");
            if (!root.TryGetProperty("version", out var version) || version.ValueKind != JsonValueKind.Number
                || !version.TryGetInt32(out var number) || number != Version)
                return Refused($"This list of phrases is not version {Version}, which is the one this Chord Ava reads.");
            if (Field(root, "language") is not { } language) return Refused("This list of phrases does not say which language it is for.");
            if (language != locale) return Refused($"This list of phrases is for {language}, and your story uses {locale}.");
            if (!root.TryGetProperty("phrases", out var phrases) || phrases.ValueKind != JsonValueKind.Array)
                return Refused("This file has no list called “phrases”.");

            var entries = new List<PhraseListEntry>();
            foreach (var phrase in phrases.EnumerateArray())
            {
                if (Needed.FirstOrDefault(field => Field(phrase, field) is null) is { } missing)
                    return Refused($"Phrase {entries.Count + 1} in this file has no “{missing}”.");
                entries.Add(new PhraseListEntry(Field(phrase, "name")!, Field(phrase, "group") ?? "", Field(phrase, "section") ?? "",
                    Field(phrase, "original")!, Field(phrase, "text")!));
            }
            return new PhraseListFile(entries, null);
        }
        catch (Exception ex) when (ex is JsonException or InvalidOperationException)
        {
            // InvalidOperationException: a string with half of a surrogate pair in it.
            return Refused($"This file could not be read as JSON. {ex.Message}");
        }
    }

    private static string? Field(JsonElement of, string name) =>
        of.ValueKind == JsonValueKind.Object && of.TryGetProperty(name, out var value) && value.ValueKind == JsonValueKind.String
            ? value.GetString() : null;

    // ── CSV ─────────────────────────────────────────────────────────────────

    private static string Quoted(string field) =>
        field.AsSpan().IndexOfAny(",\"\r\n") < 0 ? field : $"\"{field.Replace("\"", "\"\"")}\"";

    private static PhraseListFile ReadCsv(string text)
    {
        if (Rows(text) is not { } rows) return Refused("This file could not be read as CSV: a quotation mark is opened and never closed.");
        var header = rows.Count == 0 ? Array.Empty<string>() : rows[0].Select(name => name.Trim().ToLowerInvariant()).ToArray();
        if (Needed.FirstOrDefault(name => !header.Contains(name)) is { } missing)
            return Refused($"This file has no “{missing}” column. A list of phrases has the columns {string.Join(", ", Columns)}, separated by commas.");
        // A comma typed without quotation marks splits a text, and what follows it has no column.
        if (rows.Skip(1).FirstOrDefault(row => row.Skip(header.Length).Any(cell => cell.Length > 0)) is { } split)
            return Refused($"The row that starts with “{split[0]}” has more fields than the first row. A text with a comma in it has to be inside quotation marks.");
        var at = Columns.ToDictionary(name => name, name => Array.IndexOf(header, name));
        return new PhraseListFile(rows.Skip(1).Select(row =>
        {
            string Cell(string name) => row.ElementAtOrDefault(at[name] < 0 ? row.Count : at[name]) ?? "";
            return new PhraseListEntry(Cell("name"), Cell("group"), Cell("section"), Cell("original"), Cell("text"));
        }).ToArray(), null);
    }

    /// <summary>The rows of a CSV, without the empty ones; null when a quoted field never ends.</summary>
    private static IReadOnlyList<IReadOnlyList<string>>? Rows(string text)
    {
        var rows = new List<IReadOnlyList<string>>();
        var row = new List<string>();
        var field = new StringBuilder();
        var quoted = false;

        void EndRow()
        {
            row.Add(field.ToString());
            field.Clear();
            if (row.Any(cell => cell.Length > 0)) rows.Add(row);
            row = new List<string>();
        }

        for (var i = 0; i < text.Length; i++)
        {
            var c = text[i];
            if (quoted)
            {
                if (c != '"') field.Append(c);
                else if (i + 1 < text.Length && text[i + 1] == '"')
                {
                    field.Append('"');
                    i++;
                }
                else quoted = false;
            }
            else if (c == '"' && field.Length == 0) quoted = true;
            else if (c == ',')
            {
                row.Add(field.ToString());
                field.Clear();
            }
            else if (c is '\r' or '\n')
            {
                if (c == '\r' && i + 1 < text.Length && text[i + 1] == '\n') i++;
                EndRow();
            }
            else field.Append(c);
        }
        if (quoted) return null;
        EndRow();
        return rows;
    }
}
