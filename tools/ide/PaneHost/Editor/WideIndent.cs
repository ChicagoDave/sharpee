// How the editor draws a line's indentation: every leading space is drawn as wide as
// WidthFactor spaces, so one two-space level of a Chord file reads as wide as a tab stop
// (four characters). The file is untouched — Chord takes spaces only in indentation and a
// story's levels stay two spaces — and so is the caret's arithmetic: each leading space is
// still one character, one caret stop and one column.
//
// Why draw it at all: a Chord file's structure is its indentation, and two characters of it
// are easy to misread as one (David, 2026-12-08, reading the 3.0.0 package: "the source is
// showing one space for indentation - wouldn't it be 4 spaces like a tab?"; ruled "draw it at
// tab-stop width, files stay spaces").
//
// Public interface: WideIndent (WidthFactor, LevelSize, LeadingSpaces); WideIndentGenerator,
// the VisualLineElementGenerator AvaloniaEdit calls.
// Owner context: tools/ide — the Avalonia desktop head's editor.

using AvaloniaEdit.Document;
using AvaloniaEdit.Rendering;

namespace PaneHost.Editor;

/// <summary>The indentation's numbers, and the one measurement the generator needs.</summary>
public static class WideIndent
{
    /// <summary>How many spaces wide one leading space is drawn.</summary>
    public const int WidthFactor = 2;

    /// <summary>The spaces in one indent level of a story, which is what the Tab key inserts.</summary>
    public const int LevelSize = 2;

    /// <summary>How many spaces a line starts with. A tab ends the run: Chord refuses one in indentation, so it is left looking wrong.</summary>
    /// <param name="document">The editor's document.</param>
    /// <param name="line">One of its lines.</param>
    /// <returns>The count of leading spaces, from 0 to the line's length.</returns>
    public static int LeadingSpaces(TextDocument document, DocumentLine line)
    {
        var count = 0;
        while (count < line.Length && document.GetCharAt(line.Offset + count) == ' ') count++;
        return count;
    }
}

/// <summary>
/// Replaces each leading space of a line with an element that is one character long in the
/// document and <see cref="WideIndent.WidthFactor"/> spaces wide on screen.
/// </summary>
public sealed class WideIndentGenerator : VisualLineElementGenerator
{
    private static readonly string Drawn = new(' ', WideIndent.WidthFactor);

    /// <summary>The next leading space at or after <paramref name="startOffset"/> on its line, or -1 when the indentation is behind it.</summary>
    public override int GetFirstInterestedOffset(int startOffset)
    {
        var document = CurrentContext.Document;
        var line = document.GetLineByOffset(startOffset);
        return startOffset < line.Offset + WideIndent.LeadingSpaces(document, line) ? startOffset : -1;
    }

    /// <summary>One leading space, drawn wide.</summary>
    public override VisualLineElement ConstructElement(int offset) => new FormattedTextElement(Drawn, 1);
}
