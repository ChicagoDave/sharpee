// The name made for a phrase from its text (issue 932; David, 2026-12-17: D-12): its first
// three words that are not "a", "an" or "the", lower-cased, letters and digits only, joined
// by hyphens. While that name is taken the next word is added. A name starts with a letter,
// so leading words that start with a digit are skipped.
//
// Public interface: PhraseNaming (FromText, IsName).
// Owner context: tools/ide — the Avalonia desktop head's shell.

using System.Globalization;
using System.Text;
using System.Text.RegularExpressions;

namespace PaneHost.Shell;

/// <summary>Names for phrases.</summary>
internal static partial class PhraseNaming
{
    private const int WordsInName = 3;

    /// <summary>A free name for <paramref name="text"/>.</summary>
    /// <param name="text">The phrase's text.</param>
    /// <param name="taken">Whether a name is already in use.</param>
    /// <returns>The name, or null when the text runs out of words before one is free.</returns>
    public static string? FromText(string text, Func<string, bool> taken)
    {
        var words = Words(text);
        if (words.Count == 0) return null;
        for (var count = Math.Min(WordsInName, words.Count); count <= words.Count; count++)
        {
            var name = string.Join('-', words.Take(count));
            if (IsName(name) && !taken(name)) return name;
        }
        return null;
    }

    /// <summary>
    /// Whether <paramref name="name"/> can name a phrase of the story's own: lower-case
    /// letters, digits and hyphens, starting with a letter, and not `br`. A dot is a platform
    /// message's and is refused (D-23).
    /// </summary>
    public static bool IsName(string name) => name != "br" && Shape().IsMatch(name);

    /// <summary>The words of a text that may go into a name.</summary>
    private static IReadOnlyList<string> Words(string text)
    {
        // Brackets and `{name}` markers are not words the player reads.
        var plain = Markup().Replace(text, " ").Replace("'", string.Empty).Replace("’", string.Empty);
        var letters = new StringBuilder();
        foreach (var c in plain.Normalize(NormalizationForm.FormD))
        {
            if (CharUnicodeInfo.GetUnicodeCategory(c) == UnicodeCategory.NonSpacingMark) continue;
            letters.Append(char.IsAsciiLetterOrDigit(c) ? char.ToLowerInvariant(c) : ' ');
        }
        return letters.ToString()
            .Split(' ', StringSplitOptions.RemoveEmptyEntries)
            .Where(word => word is not ("a" or "an" or "the"))
            .SkipWhile(word => char.IsAsciiDigit(word[0]))
            .ToList();
    }

    [GeneratedRegex(@"\[(br|p)\]|\[[^\[\]:]*:|\]|\{[^{}]*\}")]
    private static partial Regex Markup();

    [GeneratedRegex("^[a-z][a-z0-9-]*$")]
    private static partial Regex Shape();
}
