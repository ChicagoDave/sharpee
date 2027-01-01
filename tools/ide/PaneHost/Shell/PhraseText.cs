// Converts a phrase's text (issue 932): into what the author edits in the card and the grid,
// and back into the lines written in the source.
//
// SHIFT-ENTER (David, 2026-12-17: D-20). In prose, one line break typed by the author is
// written as `[br]` at the end of a source line, and a blank line is a new paragraph; in a
// verbatim phrase a line break is a line break. Editing shows a `[br]` as the line break it
// is. A `[br]` with no words on one side of it stays as typed, so it is not lost.
//
// A text block ends at a line starting with the word `end`, so no line written here starts
// with it: the words are kept on the line before, and a paragraph that would start with it
// is refused.
//
// Public interface: PhraseText (ForEditing, ToSourceLines, Wrap, IsEndLine).
// Owner context: tools/ide — the Avalonia desktop head's shell.

using System.Text;

namespace PaneHost.Shell;

/// <summary>Converts a phrase's text between editing and source.</summary>
internal static class PhraseText
{
    private const string Break = "[br]";

    /// <summary>A phrase's text as the author edits it: each `[br]` between words shown as a line break.</summary>
    /// <param name="text">The text the compiler reported.</param>
    /// <param name="verbatim">True for a verbatim phrase, whose text is shown as it is.</param>
    public static string ForEditing(string text, bool verbatim)
    {
        if (verbatim) return text;
        return string.Join("\n\n", text.Split("\n\n").Select(paragraph =>
        {
            var pieces = paragraph.Split(Break);
            var shown = new StringBuilder(pieces[0]);
            for (var i = 1; i < pieces.Length; i++)
            {
                if (!string.IsNullOrWhiteSpace(pieces[i - 1]) && !string.IsNullOrWhiteSpace(pieces[i]))
                {
                    while (shown.Length > 0 && shown[^1] == ' ') shown.Length--;
                    shown.Append('\n').Append(pieces[i].TrimStart(' '));
                }
                else shown.Append(Break).Append(pieces[i]);
            }
            return shown.ToString();
        }));
    }

    /// <summary>
    /// The source lines, without indentation, that write <paramref name="typed"/>; an empty
    /// string is a blank line.
    /// </summary>
    /// <param name="typed">The text as the author typed it.</param>
    /// <param name="verbatim">True for a verbatim phrase.</param>
    /// <returns>The lines, or why the text cannot be written.</returns>
    public static (IReadOnlyList<string> Lines, string? Refusal) ToSourceLines(string typed, bool verbatim)
    {
        var lines = typed.Replace("\r\n", "\n").Replace('\r', '\n').Split('\n')
            .Select(line => verbatim ? line.TrimEnd() : line.Replace('\t', ' ').Trim())
            .ToList();
        while (lines.Count > 0 && lines[0].Length == 0) lines.RemoveAt(0);
        while (lines.Count > 0 && lines[^1].Length == 0) lines.RemoveAt(lines.Count - 1);
        if (lines.Count == 0) return (lines, "A phrase needs some text.");

        var written = new List<string>();
        var blank = false;
        foreach (var line in lines)
        {
            if (line.Length == 0) { blank = true; continue; }
            if (blank) written.Add(string.Empty);
            var continues = !blank && written.Count > 0;
            blank = false;

            if (verbatim) written.Add(line);
            else if (IsEndLine(line))
            {
                if (!continues) return (written, $"A paragraph cannot be only “{line}”, because Chord refuses that line: it used to close a block.");
                written[^1] += Break + line;
            }
            else
            {
                if (continues) written[^1] += Break;
                written.Add(line);
            }
        }
        return (written, null);
    }

    /// <summary>
    /// Breaks prose lines longer than <paramref name="width"/> at spaces, for a text the
    /// author had wrapped by hand: a single line break in prose reads as a space. No new line
    /// is one that Chord refuses.
    /// </summary>
    public static IReadOnlyList<string> Wrap(IReadOnlyList<string> lines, int width)
    {
        var wrapped = new List<string>();
        foreach (var line in lines)
        {
            var rest = line;
            while (rest.Length > width)
            {
                var at = rest.LastIndexOf(' ', width);
                while (at > 0 && IsEndLine(rest[(at + 1)..])) at = rest.LastIndexOf(' ', at - 1);
                if (at <= 0) break;
                wrapped.Add(rest[..at].TrimEnd());
                rest = rest[(at + 1)..].TrimStart();
            }
            wrapped.Add(rest);
        }
        return wrapped;
    }

    /// <summary>
    /// Whether a line is `end` and one more lowercase word, as `end phrase` is. Chord refuses
    /// the ones that used to close a block; which words those are is the compiler's to know.
    /// </summary>
    internal static bool IsEndLine(string line)
    {
        var words = line.Split(' ', StringSplitOptions.RemoveEmptyEntries);
        return words.Length == 2 && words[0] == "end" && words[1].All(char.IsAsciiLetterLower);
    }
}
