// The editor's newline indent: given the text and the offset where Return was pressed, the
// whitespace the new line starts with. A port of tools/ide/SharpeeIDE/Editor/AutoIndenter.swift,
// rule for rule, so Return indents alike in both heads; ChordIndentationStrategy hands it to
// AvaloniaEdit, which calls it as Return is pressed.
//
// Public interface: AutoIndenter.IndentOnNewline; ChordIndentationStrategy.
// Owner context: tools/ide — the Avalonia desktop head's editor.

using AvaloniaEdit.Document;
using AvaloniaEdit.Indentation;

namespace PaneHost.Editor;

/// <summary>The pure indent computation, the same one the macOS head runs.</summary>
public static class AutoIndenter
{
    /// <summary>
    /// The whitespace to insert after a newline at <paramref name="caret"/>: the current line's
    /// leading whitespace (spaces and tabs, bounded by the caret), plus one
    /// <paramref name="indentUnit"/> when the last non-whitespace character before the caret
    /// opens a bracket — <c>(</c>, <c>[</c> or <c>{</c>.
    /// </summary>
    /// <param name="text">The document text, before the newline is inserted.</param>
    /// <param name="caret">The UTF-16 offset Return was pressed at.</param>
    /// <param name="indentUnit">One indent level; two spaces, as the macOS head's default.</param>
    /// <returns>The new line's leading whitespace; empty when the caret is out of range.</returns>
    public static string IndentOnNewline(string text, int caret, string indentUnit = "  ")
    {
        if (caret < 0 || caret > text.Length) return string.Empty;

        // The current line starts after the last line break before the caret (\n, \r or \r\n),
        // as NSString.lineRange(for:) finds it.
        var lineStart = caret;
        while (lineStart > 0 && text[lineStart - 1] is not ('\n' or '\r')) lineStart--;

        var i = lineStart;
        while (i < caret && text[i] is ' ' or '\t') i++;
        var indent = text[lineStart..i];

        var j = caret - 1;
        while (j >= 0 && text[j] is ' ' or '\t') j--;
        if (j >= 0 && text[j] is '(' or '[' or '{') indent += indentUnit;

        return indent;
    }
}

/// <summary>
/// AvaloniaEdit's hook for Return: after the newline goes in, the new line is given
/// <see cref="AutoIndenter.IndentOnNewline"/>'s whitespace, computed against the line it was
/// split from. The new line's own text is kept as it was, as the macOS head's
/// <c>insertText("\n" + indent)</c> keeps it, and the newline and indent undo as one edit.
/// </summary>
public sealed class ChordIndentationStrategy : IIndentationStrategy
{
    /// <summary>Indents <paramref name="line"/>, the line a Return just created.</summary>
    /// <param name="document">The document Return was pressed in.</param>
    /// <param name="line">The new line; the line before it is the one Return split.</param>
    public void IndentLine(TextDocument document, DocumentLine line)
    {
        if (line.PreviousLine is not { } previous) return;
        // The split line ends where the caret was, so its own text is all the rule reads.
        var before = document.GetText(previous.Offset, previous.Length);
        var indent = AutoIndenter.IndentOnNewline(before, before.Length);
        if (indent.Length > 0) document.Insert(line.Offset, indent);
    }

    /// <summary>Re-indents a range of lines — not a Chord Writer command; nothing is changed.</summary>
    public void IndentLines(TextDocument document, int beginLine, int endLine)
    {
    }
}
