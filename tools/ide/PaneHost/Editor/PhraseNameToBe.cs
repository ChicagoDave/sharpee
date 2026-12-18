// The name a phrase will get, shown in the line that uses it while its text is being written
// in the card under that line (issue 932; David, 2026-12-18: D-21). It is drawn in a dashed
// outline where the name will be written, in place of any letters the author typed there.
//
// DRAWN, NOT WRITTEN. The document is not changed: the name is an element of the line as the
// editor lays it out, so the text after it moves along and the source holds nothing new until
// the phrase is kept. Clearing it puts the line back as it was typed.
//
// Public interface: PhraseNameToBe (Show, Clear, Name, Document, Offset, Length); the
// VisualLineElementGenerator and IBackgroundRenderer members AvaloniaEdit calls.
// Owner context: tools/ide — the Avalonia desktop head's editor.

using Avalonia;
using Avalonia.Media;
using AvaloniaEdit.Document;
using AvaloniaEdit.Rendering;
using PaneHost.Theme;

namespace PaneHost.Editor;

/// <summary>Shows a name that is not in the text yet, at one place in one document.</summary>
internal sealed class PhraseNameToBe : VisualLineElementGenerator, IBackgroundRenderer
{
    private static readonly IPen DarkEdge = new Pen(new SolidColorBrush(Color.FromArgb(200, 203, 166, 247)), 1, DashStyle.Dash);
    private static readonly IPen LightEdge = new Pen(new SolidColorBrush(Color.FromArgb(190, 136, 57, 239)), 1, DashStyle.Dash);

    /// <summary>The name shown, or null when none is.</summary>
    public string? Name { get; private set; }

    /// <summary>The document the name is shown in, or null when none is.</summary>
    public TextDocument? Document { get; private set; }

    /// <summary>Where in the document the name is shown.</summary>
    public int Offset { get; private set; }

    /// <summary>How many characters of the document the name is shown in place of.</summary>
    public int Length { get; private set; }

    /// <inheritdoc />
    public KnownLayer Layer => KnownLayer.Selection;

    /// <summary>Shows a name at a place. The caller redraws the view.</summary>
    /// <param name="document">The document.</param>
    /// <param name="offset">Where the name will be written.</param>
    /// <param name="length">How many characters there it will replace; 0 on an empty spot.</param>
    /// <param name="name">The name.</param>
    /// <exception cref="ArgumentOutOfRangeException">The place is not in the document.</exception>
    public void Show(TextDocument document, int offset, int length, string name)
    {
        if (offset < 0 || length < 0 || offset + length > document.TextLength)
            throw new ArgumentOutOfRangeException(nameof(offset), $"{offset}+{length} is not in a document of {document.TextLength}");
        ArgumentException.ThrowIfNullOrEmpty(name);
        (Document, Offset, Length, Name) = (document, offset, length, name);
    }

    /// <summary>Shows nothing. The caller redraws the view.</summary>
    public void Clear() => (Document, Offset, Length, Name) = (null, 0, 0, null);

    /// <summary>Whether the name is shown in the document being laid out, at a place it still has.</summary>
    private bool Shows(TextDocument? document) =>
        Name is not null && ReferenceEquals(document, Document) && Offset + Length <= document!.TextLength;

    /// <inheritdoc />
    public override int GetFirstInterestedOffset(int startOffset) =>
        Shows(CurrentContext.Document) && Offset >= startOffset ? Offset : -1;

    /// <inheritdoc />
    public override VisualLineElement ConstructElement(int offset) =>
        // Null says no element starts here, which the editor allows of every generator.
        Shows(CurrentContext.Document) && offset == Offset ? new NameElement(Name!, Length) : null!;

    /// <inheritdoc />
    public void Draw(TextView textView, DrawingContext drawingContext)
    {
        if (!Shows(textView.Document)) return;
        textView.EnsureVisualLines();
        var edge = ThemeTokens.IsDark ? DarkEdge : LightEdge;
        foreach (var line in textView.VisualLines)
        {
            foreach (var element in line.Elements.OfType<NameElement>())
            {
                var textLine = line.GetTextLine(element.VisualColumn);
                var left = line.GetTextLineVisualXPosition(textLine, element.VisualColumn);
                var right = line.GetTextLineVisualXPosition(textLine, element.VisualColumn + element.VisualLength);
                var top = line.GetTextLineVisualYPosition(textLine, VisualYPosition.LineTop);
                var bottom = line.GetTextLineVisualYPosition(textLine, VisualYPosition.LineBottom);
                var around = new Rect(left - 2, top, right - left + 4, bottom - top).Translate(-textView.ScrollOffset);
                drawingContext.DrawRectangle(null, edge, around, 4, 4);
            }
        }
    }

    /// <summary>The name as one element of a line.</summary>
    internal sealed class NameElement : FormattedTextElement
    {
        public NameElement(string name, int documentLength) : base(name, documentLength) => Name = name;

        /// <summary>The name this element shows.</summary>
        public string Name { get; }
    }
}
