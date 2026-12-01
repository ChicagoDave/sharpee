// A minimal, self-contained Source Map (v3) consumer — enough to map a generated
// (line, column) in the story's browser bundle back to its original source, so a Play
// runtime stack frame becomes a place the editor can open. Decodes base64-VLQ mappings
// itself; no Node, no package.
//
// Ported from SharpeeIDE/Play/SourceMap.swift: the same lookup (the largest segment at or
// before the column), the same carry of source, line and column across segments and lines,
// and the same refusal of a map without `sources` or `mappings`. One deliberate difference:
// a one-value segment ends the mapping before it (the v3 spec's unmapped run), where the
// Swift decoder skips it and lets the previous mapping run on. Node's decoder agrees with
// this one (PaneHost.Tests SourceMapRealPathTests).
//
// Public interface: SourceMap (Parse, Sources, OriginalPosition), SourceMapPosition.
// Owner context: tools/ide — the Avalonia desktop head's shell (Play errors).

using System.Text.Json;

namespace PaneHost.Shell;

/// <summary>Where a generated position came from: the map's source path, a 1-based line and a 0-based column.</summary>
/// <param name="Source">The source path as the map lists it, relative to the map's own directory.</param>
/// <param name="Line">The original line, 1-based.</param>
/// <param name="Column">The original column, 0-based.</param>
public readonly record struct SourceMapPosition(string Source, int Line, int Column);

/// <summary>A decoded v3 source map: its sources and one sorted segment list per generated line.</summary>
public sealed class SourceMap
{
    /// <summary>The source index of a segment that marks unmapped code.</summary>
    private const int Unmapped = -1;

    /// <summary>One segment: where it starts on its generated line, and what it maps to (0-based), or <see cref="Unmapped"/>.</summary>
    private readonly record struct Segment(int GeneratedColumn, int SourceIndex, int OriginalLine, int OriginalColumn);

    /// <summary>One entry per generated line (0-based); each list ascends by generated column.</summary>
    private readonly IReadOnlyList<IReadOnlyList<Segment>> _lines;

    /// <summary>The source paths as the map lists them, relative to the map file's directory.</summary>
    public IReadOnlyList<string> Sources { get; }

    private SourceMap(IReadOnlyList<string> sources, IReadOnlyList<IReadOnlyList<Segment>> lines)
    {
        Sources = sources;
        _lines = lines;
    }

    /// <summary>
    /// Decodes a source map's JSON text.
    /// </summary>
    /// <param name="json">The map file's text.</param>
    /// <returns>The map, or null when the text is not JSON or lacks a string <c>sources</c> array or a <c>mappings</c> string.</returns>
    public static SourceMap? Parse(string json)
    {
        try
        {
            using var document = JsonDocument.Parse(json);
            var root = document.RootElement;
            if (root.ValueKind != JsonValueKind.Object
                || !root.TryGetProperty("sources", out var sourcesElement)
                || sourcesElement.ValueKind != JsonValueKind.Array
                || !root.TryGetProperty("mappings", out var mappingsElement)
                || mappingsElement.ValueKind != JsonValueKind.String)
                return null;

            var sources = new List<string>();
            foreach (var item in sourcesElement.EnumerateArray())
            {
                // Swift's `as? [String]` refuses a mixed array; so does this.
                if (item.ValueKind != JsonValueKind.String) return null;
                sources.Add(item.GetString()!);
            }
            return new SourceMap(sources, DecodeMappings(mappingsElement.GetString()!));
        }
        catch (JsonException)
        {
            return null;
        }
    }

    /// <summary>
    /// Maps a generated position back to the original source.
    /// </summary>
    /// <param name="generatedLine">The generated line, 1-based (as a stack frame gives it).</param>
    /// <param name="generatedColumn">The generated column, 0-based.</param>
    /// <returns>The original position, or null when the line is out of range or no segment starts at or before the column.</returns>
    public SourceMapPosition? OriginalPosition(int generatedLine, int generatedColumn)
    {
        var mapLine = generatedLine - 1;
        if (mapLine < 0 || mapLine >= _lines.Count) return null;

        Segment? match = null;
        foreach (var segment in _lines[mapLine])
        {
            if (segment.GeneratedColumn <= generatedColumn) match = segment;
            else break;
        }
        if (match is not { } found || found.SourceIndex < 0 || found.SourceIndex >= Sources.Count) return null;
        return new SourceMapPosition(Sources[found.SourceIndex], found.OriginalLine + 1, found.OriginalColumn);
    }

    /// <summary>
    /// Decodes the <c>mappings</c> field. Source index, original line and original column
    /// carry across segments AND across generated lines (the v3 spec); only the generated
    /// column resets to 0 at the start of each line.
    /// </summary>
    private static IReadOnlyList<IReadOnlyList<Segment>> DecodeMappings(string mappings)
    {
        var result = new List<IReadOnlyList<Segment>>();
        int sourceIndex = 0, originalLine = 0, originalColumn = 0;

        foreach (var lineField in mappings.Split(';'))
        {
            var generatedColumn = 0;
            var segments = new List<Segment>();
            foreach (var segmentField in lineField.Split(','))
            {
                if (segmentField.Length == 0) continue;
                var values = DecodeVlq(segmentField);
                if (values.Count == 0) continue;
                generatedColumn += values[0];
                if (values.Count >= 4)
                {
                    sourceIndex += values[1];
                    originalLine += values[2];
                    originalColumn += values[3];
                    segments.Add(new Segment(generatedColumn, sourceIndex, originalLine, originalColumn));
                }
                else
                {
                    // A segment with no source (one value) marks the generated code from its
                    // column on as unmapped: the mapping before it ends here. It is kept as a
                    // marker, so a column inside that run maps nowhere rather than to the
                    // previous segment's place. The macOS head drops it, and answers the
                    // previous segment instead; Node's own decoder agrees with this one.
                    segments.Add(new Segment(generatedColumn, Unmapped, 0, 0));
                }
            }
            result.Add(segments);
        }
        return result;
    }

    /// <summary>Base64 character → its 6-bit value, indexed by ASCII code; -1 for a non-digit.</summary>
    private static readonly int[] Base64Table = BuildBase64Table();

    private static int[] BuildBase64Table()
    {
        var table = Enumerable.Repeat(-1, 128).ToArray();
        const string alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
        for (var i = 0; i < alphabet.Length; i++) table[alphabet[i]] = i;
        return table;
    }

    /// <summary>Decodes one segment's base64-VLQ values; characters outside the alphabet are skipped.</summary>
    private static List<int> DecodeVlq(string field)
    {
        var values = new List<int>();
        int shift = 0, accumulator = 0;
        foreach (var character in field)
        {
            if (character >= 128) continue;
            var digit = Base64Table[character];
            if (digit < 0) continue;
            accumulator += (digit & 0x1F) << shift;
            if ((digit & 0x20) != 0)
            {
                shift += 5;
            }
            else
            {
                var magnitude = accumulator >> 1;
                values.Add((accumulator & 1) != 0 ? -magnitude : magnitude);
                accumulator = 0;
                shift = 0;
            }
        }
        return values;
    }
}
