// The window's one way of landing the editor on a place in the open document. Every jump
// into the source ends here — an Index row, a Problems row, a Game error's frame, a card or a
// log row of the Tests views, a Research row, a room of the Map — so they all leave the
// editor the same way: the caret on the place, any phrase or range selected, the line
// scrolled into view, the editor focused, and a band across the line the jump meant.
//
// Each route still resolves its own destination (which file, which line, which range); this
// file only shows it. The band is cleared the next time the caret moves or the text changes,
// since from then on the author is somewhere else.
//
// Public interface (internal, the route tests' seam): Revealed.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using PaneHost.Editor;

namespace PaneHost.Shell;

public partial class ShellWindow
{
    /// <summary>The band across the line the last jump landed on.</summary>
    private readonly RevealedLine _revealed = new();

    /// <summary>The band across the line the last jump landed on, for the route tests to read back.</summary>
    internal RevealedLine Revealed => _revealed;

    /// <summary>Adds the band to the editor and clears it when the author moves on.</summary>
    private void WireReveal()
    {
        Editor.TextArea.TextView.BackgroundRenderers.Add(_revealed);
        Editor.TextArea.Caret.PositionChanged += (_, _) => ClearRevealedLine();
        Editor.TextChanged += (_, _) => ClearRevealedLine();
        Editor.DocumentChanged += (_, _) => ClearRevealedLine();
    }

    /// <summary>Removes the band, if there is one.</summary>
    private void ClearRevealedLine()
    {
        if (_revealed.Line is null) return;
        _revealed.Clear();
        Editor.TextArea.TextView.InvalidateLayer(_revealed.Layer);
    }

    /// <summary>
    /// Lands the editor on one place of the document it is showing: the caret goes to the
    /// place, the selection (when there is one) is made, the line is scrolled into view and
    /// banded, and the editor takes focus. A line or a column the document no longer has is
    /// clamped to it, since a destination can come from an older build than the text.
    /// </summary>
    /// <param name="line">The destination's line, from 1.</param>
    /// <param name="column">The destination's column, from 1.</param>
    /// <param name="selection">A range to select, or null to place the caret only. The band goes on the line the range starts on.</param>
    /// <returns>The line that was banded, from 1.</returns>
    private int ShowRevealed(int line, int column, (int Offset, int Length)? selection = null)
    {
        var document = Editor.Document;
        var at = document.GetLineByNumber(Math.Clamp(line, 1, document.LineCount));
        Editor.CaretOffset = at.Offset + Math.Clamp(column - 1, 0, at.Length);

        if (selection is { } range && range.Length > 0 && range.Offset >= 0
            && range.Offset + range.Length <= document.TextLength)
        {
            Editor.Select(range.Offset, range.Length);
            at = document.GetLineByOffset(range.Offset);
        }

        Editor.ScrollToLine(at.LineNumber);
        Editor.Focus();

        // Last, so that the caret moves above are not what clears it.
        _revealed.Show(document, at.LineNumber);
        Editor.TextArea.TextView.InvalidateLayer(_revealed.Layer);
        return at.LineNumber;
    }
}
