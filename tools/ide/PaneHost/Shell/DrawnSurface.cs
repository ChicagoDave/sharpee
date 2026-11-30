// The base every custom-drawn surface in this spike derives from, and the
// instrument that answers Phase 4's central question.
//
// The question is whether Avalonia's Render(DrawingContext) is genuinely
// immediate-mode in WPF's sense — a method the framework calls to RE-RECORD a
// surface when it is invalidated — or retained composition wearing WPF's method
// name. A counter on every Render call, plus the ability to force one with
// InvalidateVisual, settles it by observation rather than by reading docs.
//
// Public interface: DrawnSurface (RenderCount, ResetRenderCount, Draw).
// Owner context: tools/ide — the Avalonia desktop head. Ported from the O6
// evaluation spike 2026-09-16; the evidence for its shape is that evaluation's record.

using Avalonia.Controls;
using Avalonia.Media;

namespace PaneHost.Shell;

/// <summary>A control that paints itself with a DrawingContext and counts how often it is asked to.</summary>
public abstract class DrawnSurface : Control
{
    private int _renderCount;

    /// <summary>How many times the framework has called Render on this instance.</summary>
    public int RenderCount => _renderCount;

    public void ResetRenderCount() => _renderCount = 0;

    /// <summary>Framework entry point. Counts the call, then hands off to <see cref="Draw"/>.</summary>
    public sealed override void Render(DrawingContext context)
    {
        _renderCount++;
        Draw(context);
    }

    /// <summary>Paint the surface. Called on first layout and on every invalidation.</summary>
    protected abstract void Draw(DrawingContext context);

    /// <summary>
    /// Shared text-shaping helper: the author's font family (<see cref="FontPreference"/>) for
    /// the whole shell, or the fixed-pitch family for a code identifier.
    /// </summary>
    /// <param name="text">The text to shape.</param>
    /// <param name="size">The point size; surfaces derive it from <see cref="FontPreference.PanelSize"/>.</param>
    /// <param name="brush">The ink.</param>
    /// <param name="bold">True for the bold weight.</param>
    /// <param name="mono">True for a code identifier, which keeps a fixed pitch whatever the family choice.</param>
    protected static FormattedText Text(string text, double size, IBrush brush, bool bold = false, bool mono = false) =>
        new(text, System.Globalization.CultureInfo.CurrentCulture, Avalonia.Media.FlowDirection.LeftToRight,
            new Typeface(mono ? FontPreference.PanelMonoFamily : FontPreference.PanelFamily,
                weight: bold ? FontWeight.Bold : FontWeight.Normal), size, brush);

    /// <summary>Row heights and text sizes follow the font choice, so a change re-measures and repaints.</summary>
    private void OnFontChanged()
    {
        InvalidateMeasure();
        InvalidateVisual();
    }

    /// <inheritdoc />
    protected override void OnAttachedToVisualTree(Avalonia.VisualTreeAttachmentEventArgs e)
    {
        base.OnAttachedToVisualTree(e);
        FontPreference.Changed += OnFontChanged;
        OnFontChanged(); // the choice may have changed while this surface was detached
    }

    /// <inheritdoc />
    protected override void OnDetachedFromVisualTree(Avalonia.VisualTreeAttachmentEventArgs e)
    {
        FontPreference.Changed -= OnFontChanged;
        base.OnDetachedFromVisualTree(e);
    }
}
