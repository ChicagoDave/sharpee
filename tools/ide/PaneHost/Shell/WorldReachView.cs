// The findings list behind a Research question (ADR-411 D7; ADR-321 D4, D6).
//
// It was the World tab's Reach sub-pane, with a headline of its own and a derivation of its
// own over untyped JSON. Reach is no longer a tab: what it showed is the list behind
// Research's first question, and the same list view now sits behind every question whose
// answer is a list of things to look at (questions 1, 2 and 5 to 8). The class keeps its
// name; the rows come from WorldResearch.Rows, which reads the one typed document.
//
// The view renders; it derives nothing. A section appears only when it holds something — a
// story with no broken exits should not be shown a broken-exit heading with nothing under it.
//
// A LIST OF THINGS TO LOOK AT, NEVER A LIST OF ERRORS (ADR-321 D6). An unreached room can be
// deliberate; nothing here blocks a build.
//
// Public interface: WorldReachView (Show, Rows, RowCount, EmptyText, ActivateRow,
// FindingActivated), WorldFindingRow.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using Avalonia;
using Avalonia.Input;
using Avalonia.Media;
using PaneHost.Theme;

namespace PaneHost.Shell;

/// <summary>One row of a findings list: a section header, or one finding.</summary>
/// <param name="Title">The finding, or the section's heading.</param>
/// <param name="Detail">Why it is listed, or null.</param>
/// <param name="IsHeader">True for a section heading.</param>
/// <param name="Severe">True to tint it as a blocker rather than a note.</param>
/// <param name="Destination">Where in the story it takes the reader, or null when it names nowhere.</param>
internal sealed record WorldFindingRow(
    string Title, string? Detail, bool IsHeader, bool Severe, WorldFindingDestination? Destination);

/// <summary>The list of findings behind one Research question.</summary>
public sealed class WorldReachView : DrawnSurface
{
    /// <summary>Tall enough for panel text at the chosen font and size.</summary>
    private static double RowHeight => FontPreference.PanelRowHeight;
    private const double Pad = 10;
    private const double Indent = 14;
    private const double TopPad = 6;

    private readonly List<WorldFindingRow> _rows = new();
    private string _emptyText = "";

    /// <summary>Raised with a finding's destination when a finding that names one is double-clicked.</summary>
    internal event Action<WorldFindingDestination>? FindingActivated;

    /// <summary>The rows shown, headers included, in order.</summary>
    internal IReadOnlyList<WorldFindingRow> Rows => _rows;

    /// <summary>How many findings are listed, headers excluded.</summary>
    public int RowCount => _rows.Count(r => !r.IsHeader);

    /// <summary>What the list says when it holds nothing.</summary>
    public string EmptyText => _emptyText;

    /// <summary>Shows one question's list.</summary>
    /// <param name="rows">The rows, headers included, in order.</param>
    /// <param name="emptyText">What to say when there are none.</param>
    internal void Show(IReadOnlyList<WorldFindingRow> rows, string emptyText)
    {
        _rows.Clear();
        _rows.AddRange(rows);
        _emptyText = emptyText;
        InvalidateMeasure();
        InvalidateVisual();
    }

    /// <summary>
    /// Opens the place a row names, as a double click on it does. A header, or a finding that
    /// names nowhere, opens nothing.
    /// </summary>
    /// <param name="index">The row's index in <see cref="Rows"/>.</param>
    /// <returns>True when the row named a place and the request was raised.</returns>
    internal bool ActivateRow(int index)
    {
        if (index < 0 || index >= _rows.Count) return false;
        if (_rows[index] is not { IsHeader: false, Destination: { } destination }) return false;
        FindingActivated?.Invoke(destination);
        return true;
    }

    /// <summary>
    /// The content's own size, and only as tall as the viewport when the viewport has a
    /// height at all. A ScrollViewer measures with infinite height, so clamping to
    /// availableSize unconditionally returns infinity — which Avalonia refuses, taking the
    /// whole window down with "Invalid size returned for Measure".
    /// </summary>
    protected override Size MeasureOverride(Size availableSize)
    {
        var height = TopPad + Math.Max(_rows.Count, 1) * RowHeight + Pad;
        var width = double.IsInfinity(availableSize.Width) ? 0 : availableSize.Width;
        return new Size(
            width,
            double.IsInfinity(availableSize.Height) ? height : Math.Max(height, availableSize.Height));
    }

    protected override void Draw(DrawingContext context)
    {
        context.FillRectangle(ThemeTokens.PlayBackground, new Rect(Bounds.Size));

        var size = FontPreference.PanelSize;
        if (_rows.Count == 0)
        {
            var empty = Text(_emptyText, size - 1, ThemeTokens.ForegroundFaint);
            context.DrawText(empty, new Point(Pad, TopPad + 4));
            return;
        }

        var y = TopPad;
        foreach (var row in _rows)
        {
            if (row.IsHeader)
            {
                var header = Text(row.Title, size - 1, ThemeTokens.ForegroundFaint, bold: true);
                context.DrawText(header, new Point(Pad, y + (RowHeight - header.Height) / 2));
            }
            else
            {
                var ink = row.Severe ? ThemeTokens.WorldSealed : ThemeTokens.WorldUnreached;
                var title = Text(row.Title, size, ink);
                context.DrawText(title, new Point(Pad + Indent, y + (RowHeight - title.Height) / 2));

                if (row.Detail is { } detail)
                {
                    var note = Text(detail, size - 1, ThemeTokens.ForegroundFaint);
                    context.DrawText(note,
                        new Point(Pad + Indent + title.Width + 8, y + (RowHeight - note.Height) / 2));
                }
            }
            y += RowHeight;
        }
    }

    /// <summary>A double click on a finding that names a place opens that place.</summary>
    protected override void OnPointerPressed(PointerPressedEventArgs e)
    {
        base.OnPointerPressed(e);
        if (e.ClickCount < 2) return;
        ActivateRow((int)((e.GetPosition(this).Y - TopPad) / RowHeight));
    }
}
