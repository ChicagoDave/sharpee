// Where in the source does a World finding's phrase actually sit? (ADR-321 Amendment 2)
//
// A passage is a region, not a line: `stage.description` runs lines 33-37 and the phrase
// *tiring-house door* is on 36. The analyzer publishes the whole span because it cannot know
// which line inside it a reader means — only the text can say, and the head holds the text.
//
// THE PROSE IS NOT THE SOURCE. What the analyzer read is the locale table's value — line
// breaks collapsed, variants joined — so a phrase is found by matching its WORDS against the
// source with any whitespace between them, never by offsetting into the passage text.
// Ported from SharpeeIDE/World/WorldPhraseLocator.swift; columns here count UTF-16 code
// units, which is what this head's editor offsets are.
//
// Public interface: WorldPhraseLocator.Locate.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using System.Text.RegularExpressions;

namespace PaneHost.Shell;

internal static class WorldPhraseLocator
{
    /// <summary>
    /// Finds a phrase inside the passage that reported it, searching only that passage's
    /// span — the same words often appear elsewhere, and a finding that jumps to another
    /// room's description is worse than one that jumps to the top of the right passage.
    /// </summary>
    /// <param name="phrase">The phrase as the finding names it, e.g. `hurricane lamp`.</param>
    /// <param name="source">The whole `.story` text.</param>
    /// <param name="passage">Where the passage sits, from the analyzer.</param>
    /// <returns>
    /// The phrase's own span (1-based, end column exclusive); the passage's first line when
    /// the words cannot be found there; null only when there is no passage.
    /// </returns>
    public static WorldSourceSpan? Locate(string phrase, string source, WorldSourceSpan? passage)
    {
        if (passage is null) return null;
        var fallback = new WorldSourceSpan(passage.Line, 1, passage.Line, 1);

        var lines = source.Split('\n');
        if (passage.Line < 1 || passage.Line > lines.Length) return fallback;
        var last = Math.Min(passage.EndLine, lines.Length);

        // The region as one string, so a phrase broken across lines still matches.
        var region = string.Join("\n", lines[(passage.Line - 1)..last].Select(l => l.TrimEnd('\r')));
        if (Search(phrase, region) is not { } match) return fallback;

        var before = region[..match.Index];
        var inside = match.Value;
        var startLine = passage.Line + before.Count(c => c == '\n');
        var startColumn = match.Index - (before.LastIndexOf('\n') + 1) + 1;
        var endLine = startLine + inside.Count(c => c == '\n');
        var endColumn = endLine == startLine
            ? startColumn + inside.Length
            : inside.Length - (inside.LastIndexOf('\n') + 1) + 1;
        return new WorldSourceSpan(startLine, startColumn, endLine, endColumn);
    }

    /// <summary>
    /// Matches a phrase's words against source text with whitespace of any length between
    /// them and word boundaries on both ends, so *ale* does not match inside *tale*.
    /// </summary>
    private static Match? Search(string phrase, string region)
    {
        var words = phrase.Split(' ', StringSplitOptions.RemoveEmptyEntries).Select(Regex.Escape).ToList();
        if (words.Count == 0) return null;
        var pattern = @"(?<![\w'-])" + string.Join(@"\s+", words) + @"(?![\w'-])";
        var match = Regex.Match(region, pattern, RegexOptions.IgnoreCase | RegexOptions.CultureInvariant);
        return match.Success ? match : null;
    }
}
