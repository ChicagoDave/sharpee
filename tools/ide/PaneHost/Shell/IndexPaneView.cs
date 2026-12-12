// The Index tab's surface: the story's declarations, grouped and navigable. It is the
// second tab of the right column's top group, beside the project list (ADR-411 D2).
//
// Drawn rather than composed, like every other custom surface in this shell — the section
// headers carry their counts, a row carries a dim qualifier, and a row that knows where it
// was written opens that spot on a double click. Single click selects, double navigates,
// which is the project tree's contract and the shipping app's (ProjectTreeViewController);
// opening on every click is how a stray click loses the document you were editing.
//
// The rows come from StoryIndex, which is also what the build banner counts, so this tab
// and that banner cannot drift apart.
//
// Public interface: IndexPaneView (Load, Clear, RowActivated, RowCount, RowSpans, ActivateRow).
// Owner context: tools/ide — the Avalonia desktop head's shell.

using Avalonia;
using Avalonia.Input;
using Avalonia.Media;
using PaneHost.Theme;

namespace PaneHost.Shell;

/// <summary>One drawn line: a section header, or one declaration.</summary>
internal sealed record IndexLine(string Label, string? Detail, bool IsHeader, bool IsCode, IndexSpan? Span, bool IsWarning = false);

/// <summary>The Index tab — every room, thing, person, action and phrase the story declares.</summary>
public sealed class IndexPaneView : DrawnSurface
{
    /// <summary>Tall enough for panel text at the chosen font and size.</summary>
    private static double RowHeight => FontPreference.PanelRowHeight;
    private const double Pad = 10;
    private const double Indent = 14;

    private readonly List<IndexLine> _lines = new();
    private int _selected = -1;

    /// <summary>Raised with a row's source location when it is double-clicked.</summary>
    internal event Action<IndexSpan>? RowActivated;

    /// <summary>True when the listed index is the last clean compile's, kept over source that now fails.</summary>
    public bool Stale { get; private set; }

    /// <summary>Why the tab is empty; shown in place of the rows.</summary>
    public string EmptyReason { get; private set; } = IRTreeState.NotYetCheckedReason;

    /// <summary>The line drawn above a stale index (ADR-258 D6's marker).</summary>
    public const string StaleNotice = "Last clean compile — the source has problems";

    /// <summary>Shows the stale marker above the rows, or takes it away.</summary>
    internal void SetStale(bool stale)
    {
        Stale = stale;
        InvalidateMeasure();
        InvalidateVisual();
    }

    /// <summary>Empties the tab and says why.</summary>
    internal void ShowEmpty(string reason)
    {
        EmptyReason = reason;
        Stale = false;
        Clear();
    }

    /// <summary>How many declarations are listed, headers excluded.</summary>
    public int RowCount => _lines.Count(l => !l.IsHeader);

    /// <summary>The listed declarations in drawn order, headers excluded: what each row says and whether its detail is a warning.</summary>
    internal IReadOnlyList<IndexLine> Rows => _lines.Where(l => !l.IsHeader).ToArray();

    /// <summary>Empties the tab — no story open, or one that has not been built.</summary>
    public void Clear()
    {
        _lines.Clear();
        _selected = -1;
        InvalidateVisual();
    }

    /// <summary>Lists an index's sections, each header carrying its count.</summary>
    /// <param name="index">The index read from the story's IR.</param>
    internal void Load(StoryIndexDocument index)
    {
        _lines.Clear();
        _selected = -1;

        foreach (var section in index.Sections)
        {
            _lines.Add(new IndexLine($"{section.Title} · {section.Rows.Count}", null, true, false, null));
            foreach (var row in section.Rows)
                _lines.Add(new IndexLine(row.Title, row.Detail, false, row.IsCode, row.Span, row.IsWarning));
        }

        InvalidateVisual();
    }

    /// <summary>
    /// The content's own size, and only as tall as the viewport when the viewport has a
    /// height at all. A ScrollViewer measures with infinite height, so clamping to
    /// availableSize unconditionally returns infinity — which Avalonia refuses, taking the
    /// whole window down with "Invalid size returned for Measure".
    /// </summary>
    protected override Size MeasureOverride(Size availableSize)
    {
        var height = (_lines.Count + (Stale ? 1 : 0)) * RowHeight + Pad;
        var width = double.IsInfinity(availableSize.Width) ? 0 : availableSize.Width;
        return new Size(
            width,
            double.IsInfinity(availableSize.Height) ? height : Math.Max(height, availableSize.Height));
    }

    protected override void Draw(DrawingContext context)
    {
        context.FillRectangle(ThemeTokens.PlayBackground, new Rect(Bounds.Size));
        var size = FontPreference.PanelSize;

        if (_lines.Count == 0)
        {
            var empty = Text(EmptyReason, size, ThemeTokens.ForegroundFaint);
            context.DrawText(empty, new Point(Pad, Pad));
            return;
        }

        var y = Pad / 2;
        if (Stale)
        {
            var notice = Text(StaleNotice, size - 1, ThemeTokens.ForegroundDim);
            context.DrawText(notice, new Point(Pad, y + (RowHeight - notice.Height) / 2));
            y += RowHeight;
        }
        for (var i = 0; i < _lines.Count; i++)
        {
            var line = _lines[i];
            if (i == _selected)
                context.FillRectangle(ThemeTokens.Border, new Rect(0, y, Bounds.Width, RowHeight));

            if (line.IsHeader)
            {
                var header = Text(line.Label, size - 1, ThemeTokens.ForegroundFaint, bold: true);
                context.DrawText(header, new Point(Pad, y + (RowHeight - header.Height) / 2));
            }
            else
            {
                // A row with no span cannot be navigated to, and is drawn dim to say so
                // rather than accepting a click that would do nothing.
                var ink = line.Span is null ? ThemeTokens.ForegroundDim : ThemeTokens.Foreground;
                // A code identifier (a phrase key) keeps a fixed pitch whatever the family choice.
                var title = line.IsCode
                    ? Text(line.Label, FontPreference.PanelMonoSize, ThemeTokens.TokenKeyword, mono: true)
                    : Text(line.Label, size, ink);
                context.DrawText(title, new Point(Pad + Indent, y + (RowHeight - title.Height) / 2));

                if (line.Detail is { } detail)
                {
                    // A detail that marks something still owed (a room with no description)
                    // is drawn in the warning ink, as the retired head drew it in yellow.
                    var note = Text(detail, size - 1, line.IsWarning ? ThemeTokens.Warning : ThemeTokens.ForegroundFaint);
                    context.DrawText(note,
                        new Point(Pad + Indent + title.Width + 8, y + (RowHeight - note.Height) / 2));
                }
            }
            y += RowHeight;
        }
    }

    /// <summary>One click selects; two navigate to where the declaration was written.</summary>
    protected override void OnPointerPressed(PointerPressedEventArgs e)
    {
        base.OnPointerPressed(e);
        // The stale notice takes the first row's height, so the rows start one row lower.
        var index = (int)((e.GetPosition(this).Y - Pad / 2) / RowHeight) - (Stale ? 1 : 0);
        if (index < 0 || index >= _lines.Count) return;

        var line = _lines[index];
        if (line.IsHeader) return;

        _selected = index;
        InvalidateVisual();
        if (e.ClickCount >= 2) ActivateRow(index);
    }

    /// <summary>Where each row's declaration was written, in row order; null for a header and for a row with no place.</summary>
    internal IReadOnlyList<IndexSpan?> RowSpans => _lines.Select(l => l.IsHeader ? null : l.Span).ToList();

    /// <summary>
    /// Opens where a row's declaration was written, as a double click on the row does. A
    /// header, a row with no place, and an index the list does not have open nothing.
    /// </summary>
    /// <param name="index">The row's index, headers counted.</param>
    /// <returns>True when the row named a place and the request was raised.</returns>
    internal bool ActivateRow(int index)
    {
        if (index < 0 || index >= _lines.Count) return false;
        if (_lines[index] is not { IsHeader: false, Span: { } span }) return false;
        _selected = index;
        InvalidateVisual();
        RowActivated?.Invoke(span);
        return true;
    }
}
