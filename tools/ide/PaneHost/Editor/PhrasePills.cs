// The pills the editor draws behind phrase names (ADR-415 D3, D4): one behind each name the
// compiler reported, filled where the name is used and outlined where its text is written.
// The name stays ordinary text the author edits.
//
// ANCHORED, NOT RE-FOUND. Each reported span becomes a segment of its document that moves
// with the text, so a pill stays on its name while the author types, through a check that is
// not clean (David, 2026-12-16). Nothing here looks for a name: a name typed since the last
// clean check is not a pill until the next one.
//
// A span is taken only where the document still reads the reported name at it, so a span from
// text the document no longer holds draws nothing rather than a pill on the wrong words.
//
// Public interface: PhrasePills.Show, Forget, Clear, In, At; PillSegment; the
// IBackgroundRenderer members AvaloniaEdit calls.
// Owner context: tools/ide — the Avalonia desktop head's editor.

using Avalonia;
using Avalonia.Media;
using AvaloniaEdit.Document;
using AvaloniaEdit.Rendering;
using PaneHost.Protocol;
using PaneHost.Shell;
using PaneHost.Theme;

namespace PaneHost.Editor;

/// <summary>One pill: where the name is in its document, and which phrase place it is.</summary>
internal sealed class PillSegment : TextSegment
{
    /// <summary>The place the compiler reported.</summary>
    public required PhraseSite Site { get; init; }
}

/// <summary>Draws the pills of each open document.</summary>
internal sealed class PhrasePills : IBackgroundRenderer
{
    private static readonly IBrush DarkFill = new SolidColorBrush(Color.FromArgb(56, 203, 166, 247));
    private static readonly IBrush LightFill = new SolidColorBrush(Color.FromArgb(40, 136, 57, 239));
    private static readonly IPen DarkEdge = new Pen(new SolidColorBrush(Color.FromArgb(170, 203, 166, 247)), 1);
    private static readonly IPen LightEdge = new Pen(new SolidColorBrush(Color.FromArgb(150, 136, 57, 239)), 1);

    private readonly Dictionary<TextDocument, TextSegmentCollection<PillSegment>> _documents =
        new(ReferenceEqualityComparer.Instance);

    /// <inheritdoc />
    public KnownLayer Layer => KnownLayer.Background;

    /// <summary>Replaces one document's pills with the places given that its text still holds.</summary>
    /// <param name="document">The document the places' file is open as.</param>
    /// <param name="sites">The places reported in that file.</param>
    public void Show(TextDocument document, IEnumerable<PhraseSite> sites)
    {
        Forget(document);
        var pills = new TextSegmentCollection<PillSegment>(document);
        foreach (var site in sites)
        {
            if (Locate(document, site.Span, site.Name) is not { } at) continue;
            pills.Add(new PillSegment { StartOffset = at.Offset, Length = at.Length, Site = site });
        }
        _documents[document] = pills;
    }

    /// <summary>Drops one document's pills.</summary>
    /// <param name="document">The document.</param>
    public void Forget(TextDocument document)
    {
        if (_documents.Remove(document, out var pills)) pills.Disconnect(document);
    }

    /// <summary>Drops every pill.</summary>
    public void Clear()
    {
        foreach (var document in _documents.Keys.ToArray()) Forget(document);
    }

    /// <summary>A document's pills, in the order they stand; a pill whose name was deleted is not among them.</summary>
    /// <param name="document">The document.</param>
    public IReadOnlyList<PillSegment> In(TextDocument document) =>
        _documents.TryGetValue(document, out var pills)
            ? pills.Where(p => p.Length > 0).ToArray()
            : Array.Empty<PillSegment>();

    /// <summary>The pill drawn under a point of the text view, or null.</summary>
    /// <param name="textView">The view showing the document.</param>
    /// <param name="point">A point in the view's own coordinates.</param>
    public PillSegment? At(TextView textView, Point point)
    {
        if (textView.Document is not { } document) return null;
        textView.EnsureVisualLines();
        return In(document).FirstOrDefault(pill =>
            BackgroundGeometryBuilder.GetRectsForSegment(textView, pill).Any(rect => rect.Contains(point)));
    }

    /// <summary>Where a reported span falls in a document, or null when the document does not read the name there.</summary>
    private static (int Offset, int Length)? Locate(TextDocument document, DiagnosticSpan span, string name)
    {
        if (span.Line < 1 || span.Line > document.LineCount || span.EndLine != span.Line) return null;
        var line = document.GetLineByNumber(span.Line);
        var start = span.Column - 1;
        var length = span.EndColumn - span.Column;
        if (start < 0 || length <= 0 || start + length > line.Length) return null;
        var offset = line.Offset + start;
        return string.Equals(document.GetText(offset, length), name, StringComparison.Ordinal) ? (offset, length) : null;
    }

    /// <inheritdoc />
    public void Draw(TextView textView, DrawingContext drawingContext)
    {
        if (textView.Document is not { } document) return;
        textView.EnsureVisualLines();
        var fill = ThemeTokens.IsDark ? DarkFill : LightFill;
        var edge = ThemeTokens.IsDark ? DarkEdge : LightEdge;
        foreach (var pill in In(document))
        {
            foreach (var rect in BackgroundGeometryBuilder.GetRectsForSegment(textView, pill))
            {
                var around = new Rect(rect.X - 2, rect.Y, rect.Width + 4, rect.Height);
                if (pill.Site.IsDefinition) drawingContext.DrawRectangle(null, edge, around, 4, 4);
                else drawingContext.DrawRectangle(fill, null, around, 4, 4);
            }
        }
    }
}
