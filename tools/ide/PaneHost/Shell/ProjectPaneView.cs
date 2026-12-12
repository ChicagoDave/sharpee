// ProjectArtifacts.swift's typed groups, drawn with a DrawingContext.
//
// The shipping pane groups a story folder into Story, Walkthroughs, Assets, Web
// Template and Other rather than showing a raw directory listing, and indents
// 14 px per level. Fed by fernhill's real folder, read-only.
//
// It is the Project tab of the right column's top group (ADR-411 D2), inside a scroll
// viewer; until 3.0.0 it was a pane of its own on the window's left.
//
// Public interface: ProjectPaneView (Load, FileSelected, FileCount).
// Owner context: tools/ide — the Avalonia desktop head. Ported from the O6
// evaluation spike 2026-09-16; the evidence for its shape is that evaluation's record.

using Avalonia;
using Avalonia.Input;
using Avalonia.Media;
using PaneHost.Theme;

namespace PaneHost.Shell;

/// <summary>One drawn row: a group header or a file.</summary>
internal sealed record PaneRow(string Label, int Level, bool IsHeader, string? Path);

/// <summary>The project pane: typed groups over a real story folder.</summary>
public sealed class ProjectPaneView : DrawnSurface
{
    /// <summary>Tall enough for panel text at the chosen font and size.</summary>
    private static double RowHeight => FontPreference.PanelRowHeight;
    private const double Indent = 14;
    private const double Pad = 10;

    private readonly List<PaneRow> _rows = new();

    /// <summary>The row a single click selected, drawn highlighted; -1 when none.</summary>
    private int _selected = -1;

    public int FileCount => _rows.Count(r => !r.IsHeader);

    /// <summary>
    /// Raised with the absolute path when a file row is DOUBLE-clicked, which is how the
    /// shipping app's project tree opens a file (`outlineView.doubleAction`). A single click
    /// selects the row and nothing more: opening on every click meant a stray click in the
    /// tree replaced what you were editing (GH #489).
    /// </summary>
    public event Action<string>? FileSelected;

    /// <summary>Groups a story folder the way ProjectArtifacts.swift groups it. Read-only.</summary>
    public void Load(string storyFolder)
    {
        _rows.Clear();
        _selected = -1;

        void Group(string title, IEnumerable<string> paths)
        {
            var list = paths.OrderBy(Path.GetFileName, StringComparer.Ordinal).ToList();
            if (list.Count == 0) return;
            _rows.Add(new PaneRow(title, 0, true, null));
            foreach (var path in list) _rows.Add(new PaneRow(Path.GetFileName(path), 1, false, path));
        }

        var top = Directory.Exists(storyFolder)
            ? Directory.GetFiles(storyFolder).Where(f => !Path.GetFileName(f).StartsWith('.')).ToList()
            : new List<string>();

        Group("Story", top.Where(f => f.EndsWith(".story") || f.EndsWith(".config.json")));
        // The test tree is a `<story-id>.tests/` directory (ADR-355), shown in the Testing tab,
        // so it never appears among these top-level files.
        Group("Walkthroughs", top.Where(f => Path.GetFileName(f).StartsWith("WALKTHROUGH")));
        Group("Assets", SafeFiles(Path.Combine(storyFolder, "assets")));
        Group("Web Template", SafeFiles(Path.Combine(storyFolder, "browser")));
        Group("Other", top.Where(f => !f.EndsWith(".story") && !f.EndsWith(".config.json")
                                      && !Path.GetFileName(f).StartsWith("WALKTHROUGH")));

        // The list's height is its row count, and the scroll viewer around it only asks
        // again when told the answer changed.
        InvalidateMeasure();
        InvalidateVisual();
    }

    private static IEnumerable<string> SafeFiles(string directory) =>
        Directory.Exists(directory) ? Directory.GetFiles(directory) : Array.Empty<string>();

    /// <summary>
    /// The rows' own size, and only as tall as the viewport when the viewport has a height
    /// at all. The top group scrolls this list (ADR-411 D2), and a ScrollViewer measures with
    /// infinite height, which must never be returned: Avalonia refuses it with "Invalid size
    /// returned for Measure" and takes the window down (IndexPaneView has the same rule).
    /// </summary>
    protected override Size MeasureOverride(Size availableSize)
    {
        var height = _rows.Count * RowHeight + Pad;
        var width = double.IsInfinity(availableSize.Width) ? 0 : availableSize.Width;
        return new Size(
            width,
            double.IsInfinity(availableSize.Height) ? height : Math.Max(height, availableSize.Height));
    }

    protected override void Draw(DrawingContext context)
    {
        context.FillRectangle(ThemeTokens.ProjectBackground, new Rect(Bounds.Size));

        var y = Pad / 2;
        for (var i = 0; i < _rows.Count; i++)
        {
            var row = _rows[i];
            if (i == _selected)
                context.FillRectangle(ThemeTokens.Border, new Rect(0, y, Bounds.Width, RowHeight));

            var brush = row.IsHeader ? ThemeTokens.ForegroundFaint : ThemeTokens.Foreground;
            var size = FontPreference.PanelSize;
            var text = Text(row.Label, row.IsHeader ? size - 1 : size, brush, bold: row.IsHeader);
            context.DrawText(text, new Point(Pad + row.Level * Indent, y + (RowHeight - text.Height) / 2));
            y += RowHeight;
        }
    }

    /// <summary>
    /// One click selects the row; two open the file. The shipping app's tree behaves this
    /// way, and it is the difference between glancing at the project and losing the
    /// document you were editing to a stray click.
    /// </summary>
    protected override void OnPointerPressed(PointerPressedEventArgs e)
    {
        base.OnPointerPressed(e);
        var index = (int)((e.GetPosition(this).Y - Pad / 2) / RowHeight);
        if (index < 0 || index >= _rows.Count) return;
        if (_rows[index].Path is not { } path) return;

        _selected = index;
        InvalidateVisual();
        if (e.ClickCount >= 2) FileSelected?.Invoke(path);
    }
}
