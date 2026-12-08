// The band the editor draws across a line a jump has just landed on. Every route into the
// editor — the Index, Problems, Game errors, the test log and cards, Research and the Map —
// ends on one line, and a caret alone is hard to find on a full page; the band says which
// line the jump meant.
//
// It draws, and decides nothing: the shell shows it at the end of a reveal and clears it the
// next time the caret moves or the text changes, since from then on the author is somewhere
// else (ShellWindow.Reveal.cs).
//
// Public interface: RevealedLine.Show, Clear, Document, Line; the IBackgroundRenderer members
// AvaloniaEdit calls.
// Owner context: tools/ide — the Avalonia desktop head's editor.

using Avalonia;
using Avalonia.Media;
using AvaloniaEdit.Document;
using AvaloniaEdit.Rendering;
using PaneHost.Theme;

namespace PaneHost.Editor;

/// <summary>Draws a translucent accent band across the whole of one line, wrapped rows included.</summary>
public sealed class RevealedLine : IBackgroundRenderer
{
    // The bracket mark's two accents (BracketMatcher.cs), lighter: a band is a whole line wide.
    private static readonly IBrush Dark = new SolidColorBrush(Color.FromArgb(46, 138, 179, 250));
    private static readonly IBrush Light = new SolidColorBrush(Color.FromArgb(31, 31, 102, 245));

    /// <summary>The document the banded line is in; null when no line is banded.</summary>
    public TextDocument? Document { get; private set; }

    /// <summary>The banded line's number, from 1; null when no line is banded.</summary>
    public int? Line { get; private set; }

    /// <inheritdoc />
    public KnownLayer Layer => KnownLayer.Background;

    /// <summary>Bands one line of <paramref name="document"/>, replacing any earlier band.</summary>
    /// <param name="document">The editor's document.</param>
    /// <param name="line">The line's number, from 1.</param>
    /// <exception cref="ArgumentOutOfRangeException">The document has no such line.</exception>
    public void Show(TextDocument document, int line)
    {
        if (line < 1 || line > document.LineCount)
            throw new ArgumentOutOfRangeException(nameof(line), line, $"the document has {document.LineCount} line(s)");
        Document = document;
        Line = line;
    }

    /// <summary>Removes the band.</summary>
    public void Clear()
    {
        Document = null;
        Line = null;
    }

    /// <inheritdoc />
    public void Draw(TextView textView, DrawingContext drawingContext)
    {
        if (Line is not { } line || Document is null || !ReferenceEquals(textView.Document, Document)) return;
        if (line > Document.LineCount) return;
        textView.EnsureVisualLines();
        // Null when the line is scrolled out of view: there is nothing to draw on.
        if (textView.GetVisualLine(line) is not { } visual) return;
        var top = visual.VisualTop - textView.ScrollOffset.Y;
        drawingContext.FillRectangle(ThemeTokens.IsDark ? Dark : Light,
            new Rect(0, top, textView.Bounds.Width, visual.Height));
    }
}
