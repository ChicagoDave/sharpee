// TabStripView.swift, drawn with a DrawingContext.
//
// Metrics from the shipping control (as recorded by the OpenSilver spike's
// Phase 4): 30 px on the rail background, 12 px-inset text tabs, the active tab
// on the play background with a 2 px accent bar across its top, red count
// badges 14 px tall with radius 7, a 1 px bottom border.
//
// A STRIP CAN CARRY A FOLD CHEVRON (ADR-411 D2). A right-column group folds to its strip,
// and the control that folds it is on that strip: a 44 px zone at the strip's right edge
// holding a chevron that points the way the body will go. The strip only draws it and
// reports the press; whether the group is open is the window's to know.
//
// A STRIP CAN CARRY A STATUS LINE AND A BUTTON (ADR-411 D4). The report group's strip keeps
// the last test verdict and the Run button, so a run can be started and read with the group
// folded. They sit at the right, left of the chevron, and give way to the tabs when the
// strip is too narrow for both. The strip draws them and reports the press; what the
// verdict says and what Run does are the window's.
//
// Public interface: TabStripView (Tabs, ActiveIndex, Badges, Selected, Chevron,
// ChevronPressed, Status, StatusFailed, ActionLabel, ActionEnabled, ActionPressed,
// ActionBounds, PressAt), StripChevron.
// Owner context: tools/ide — the Avalonia desktop head. Ported from the O6
// evaluation spike 2026-09-16; the evidence for its shape is that evaluation's record.

using Avalonia;
using Avalonia.Input;
using Avalonia.Media;
using PaneHost.Theme;

namespace PaneHost.Shell;

/// <summary>The fold chevron a strip draws at its right edge.</summary>
public enum StripChevron
{
    /// <summary>No chevron: the strip's group does not fold.</summary>
    None,

    /// <summary>A chevron pointing up.</summary>
    Up,

    /// <summary>A chevron pointing down.</summary>
    Down,
}

/// <summary>A row of text tabs with optional count badges and an optional fold chevron.</summary>
public sealed class TabStripView : DrawnSurface
{
    /// <summary>The strip's height, which is also the whole height of a folded group (GroupFoldRules).</summary>
    internal const double BarHeight = 30;

    /// <summary>The width of the chevron's zone at the strip's right edge; the zone is the target.</summary>
    internal const double ChevronZone = 44;

    /// <summary>What the strip is painted on, and the ink its fold chevron is drawn in: the two a chevron must stand out between.</summary>
    internal static ISolidColorBrush StripBackground => ThemeTokens.RailBackground;

    /// <inheritdoc cref="StripBackground"/>
    internal static ISolidColorBrush ChevronInk => ThemeTokens.ForegroundDim;

    private const double Inset = 12;
    private const double AccentBar = 2;
    private const double BadgeHeight = 14;

    /// <summary>The button's height, and the room either side of its label.</summary>
    private const double ActionHeight = 18;
    private const double ActionInset = 10;

    /// <summary>The room between the status line and whatever is on either side of it.</summary>
    private const double StatusGap = 10;
    /// <summary>A point under panel text, as the macOS head's tab strip draws its titles.</summary>
    private static double FontSize => FontPreference.PanelSize - 1;

    public static readonly StyledProperty<int> ActiveIndexProperty =
        AvaloniaProperty.Register<TabStripView, int>(nameof(ActiveIndex));

    /// <summary>Which fold chevron the strip draws.</summary>
    public static readonly StyledProperty<StripChevron> ChevronProperty =
        AvaloniaProperty.Register<TabStripView, StripChevron>(nameof(Chevron));

    /// <summary>The status line at the strip's right.</summary>
    public static readonly StyledProperty<string> StatusProperty =
        AvaloniaProperty.Register<TabStripView, string>(nameof(Status), string.Empty);

    /// <summary>Whether the status line is drawn in the failure ink.</summary>
    public static readonly StyledProperty<bool> StatusFailedProperty =
        AvaloniaProperty.Register<TabStripView, bool>(nameof(StatusFailed));

    /// <summary>The button's label; empty for no button.</summary>
    public static readonly StyledProperty<string> ActionLabelProperty =
        AvaloniaProperty.Register<TabStripView, string>(nameof(ActionLabel), string.Empty);

    /// <summary>Whether the button answers a press.</summary>
    public static readonly StyledProperty<bool> ActionEnabledProperty =
        AvaloniaProperty.Register<TabStripView, bool>(nameof(ActionEnabled), true);

    static TabStripView()
    {
        // The property that changes what is painted must invalidate the paint —
        // Avalonia's equivalent of WPF's FrameworkPropertyMetadata AffectsRender.
        AffectsRender<TabStripView>(ActiveIndexProperty, ChevronProperty,
            StatusProperty, StatusFailedProperty, ActionLabelProperty, ActionEnabledProperty);
    }

    /// <summary>One tab as it is laid out: where it starts, how wide it is, its shaped title and its badge count.</summary>
    private readonly record struct TabBox(double Left, double Width, FormattedText Label, int Badge);

    public IReadOnlyList<string> Tabs { get; set; } = Array.Empty<string>();

    /// <summary>Tab index → count; absent or zero draws no badge.</summary>
    public IReadOnlyDictionary<int, int> Badges { get; set; } = new Dictionary<int, int>();

    public int ActiveIndex
    {
        get => GetValue(ActiveIndexProperty);
        set => SetValue(ActiveIndexProperty, value);
    }

    /// <summary>The fold chevron drawn at the right edge; <see cref="StripChevron.None"/> draws none.</summary>
    public StripChevron Chevron
    {
        get => GetValue(ChevronProperty);
        set => SetValue(ChevronProperty, value);
    }

    /// <summary>Raised with the tab index when one is clicked.</summary>
    public event Action<int>? Selected;

    /// <summary>Raised when the chevron's zone is clicked while a chevron is drawn.</summary>
    public event Action? ChevronPressed;

    /// <summary>
    /// A line of status drawn at the strip's right, left of its button and chevron: the
    /// report group's last test verdict (ADR-411 D4). Empty draws nothing.
    /// </summary>
    public string Status
    {
        get => GetValue(StatusProperty);
        set => SetValue(StatusProperty, value);
    }

    /// <summary>True to draw <see cref="Status"/> in the failure ink; false for the strip's own text ink.</summary>
    public bool StatusFailed
    {
        get => GetValue(StatusFailedProperty);
        set => SetValue(StatusFailedProperty, value);
    }

    /// <summary>
    /// The label of a button drawn at the strip's right, left of the chevron: the report
    /// group's Run (ADR-411 D4). Empty draws no button.
    /// </summary>
    public string ActionLabel
    {
        get => GetValue(ActionLabelProperty);
        set => SetValue(ActionLabelProperty, value);
    }

    /// <summary>False draws the button dimmed, and a press on it does nothing.</summary>
    public bool ActionEnabled
    {
        get => GetValue(ActionEnabledProperty);
        set => SetValue(ActionEnabledProperty, value);
    }

    /// <summary>Raised when the button is pressed while it is drawn and enabled.</summary>
    public event Action? ActionPressed;

    /// <summary>
    /// Where the button lies on the strip as it is now, in the strip's own coordinates; null
    /// when no button is drawn. The paint and the press both read it.
    /// </summary>
    internal Rect? ActionBounds
    {
        get
        {
            if (string.IsNullOrEmpty(ActionLabel)) return null;
            var label = Text(ActionLabel, FontSize, ThemeTokens.StatusBarText);
            var width = ActionInset + label.Width + ActionInset;
            var right = Bounds.Width - (Chevron != StripChevron.None ? ChevronZone : Inset);
            return new Rect(right - width, (BarHeight - ActionHeight) / 2, width, ActionHeight);
        }
    }

    public TabStripView() => MinHeight = BarHeight;

    protected override Size MeasureOverride(Size availableSize) => new(availableSize.Width, BarHeight);

    /// <summary>
    /// Lays the tabs out left to right from the strip's current tabs, badges and active
    /// index. The paint and the press both read this, each time, so a press always lands on
    /// the tabs as they are now and never on the ones the last paint happened to draw — a
    /// strip whose tabs come and go (the report group's) is pressed between paints.
    /// </summary>
    private List<TabBox> LayOutTabs()
    {
        var boxes = new List<TabBox>(Tabs.Count);
        var x = 0.0;
        for (var i = 0; i < Tabs.Count; i++)
        {
            var label = Text(Tabs[i], FontSize, i == ActiveIndex ? ThemeTokens.Foreground : ThemeTokens.ForegroundDim);
            var badge = Badges.TryGetValue(i, out var count) && count > 0 ? count : 0;
            var badgeWidth = badge > 0 ? BadgeWidth(badge) + 6 : 0;
            var tabWidth = Inset + label.Width + badgeWidth + Inset;
            boxes.Add(new TabBox(x, tabWidth, label, badge));
            x += tabWidth;
        }
        return boxes;
    }

    protected override void Draw(DrawingContext context)
    {
        var width = Bounds.Width;
        context.FillRectangle(StripBackground, new Rect(0, 0, width, BarHeight));

        var boxes = LayOutTabs();
        for (var i = 0; i < boxes.Count; i++)
        {
            var (x, tabWidth, label, badge) = boxes[i];

            if (i == ActiveIndex)
            {
                context.FillRectangle(ThemeTokens.PlayBackground, new Rect(x, 0, tabWidth, BarHeight));
                context.FillRectangle(ThemeTokens.Accent, new Rect(x, 0, tabWidth, AccentBar));
            }

            context.DrawText(label, new Point(x + Inset, (BarHeight - label.Height) / 2));

            if (badge > 0)
            {
                var badgeText = Text(badge.ToString(), 9.5, ThemeTokens.StatusBarText, bold: true);
                var bw = BadgeWidth(badge);
                var bx = x + Inset + label.Width + 6;
                var by = (BarHeight - BadgeHeight) / 2;
                context.DrawRectangle(ThemeTokens.BadgeBackground, null,
                    new RoundedRect(new Rect(bx, by, bw, BadgeHeight), BadgeHeight / 2));
                context.DrawText(badgeText, new Point(bx + (bw - badgeText.Width) / 2, by + (BadgeHeight - badgeText.Height) / 2));
            }
        }

        var tabsEnd = boxes.Count > 0 ? boxes[^1].Left + boxes[^1].Width : 0;
        DrawStatusAndAction(context, tabsEnd);

        if (Chevron != StripChevron.None) DrawChevron(context, width);

        context.FillRectangle(ThemeTokens.Border, new Rect(0, BarHeight - 1, width, 1));
    }

    /// <summary>
    /// Draws the button and, to its left, the status line. Both give way to the tabs: a
    /// status line that would run into the last tab is not drawn, and neither is a button
    /// that would, because a tab the author cannot read or press is the worse loss.
    /// </summary>
    /// <param name="tabsEnd">Where the last tab ends.</param>
    private void DrawStatusAndAction(DrawingContext context, double tabsEnd)
    {
        var statusRight = Bounds.Width - (Chevron != StripChevron.None ? ChevronZone : Inset);
        if (ActionBounds is { } button)
        {
            if (button.Left < tabsEnd + StatusGap) return;
            var label = Text(ActionLabel, FontSize, ThemeTokens.StatusBarText);
            using (context.PushOpacity(ActionEnabled ? 1 : 0.45))
            {
                context.DrawRectangle(ThemeTokens.Accent, null, new RoundedRect(button, 4));
                context.DrawText(label, new Point(button.Left + ActionInset, button.Top + (button.Height - label.Height) / 2));
            }
            statusRight = button.Left - StatusGap;
        }

        if (string.IsNullOrEmpty(Status)) return;
        var status = Text(Status, FontSize, StatusFailed ? ThemeTokens.BadgeBackground : ThemeTokens.ForegroundDim);
        var left = statusRight - status.Width;
        if (left < tabsEnd + StatusGap) return;
        context.DrawText(status, new Point(left, (BarHeight - status.Height) / 2));
    }

    /// <summary>Draws the chevron centred in its zone: an 8 by 4 px open angle, as the layout mocks draw it.</summary>
    private void DrawChevron(DrawingContext context, double width)
    {
        var centreX = width - ChevronZone / 2;
        var centreY = BarHeight / 2;
        // The angle's point is below its ends when it points down, above them when up.
        var point = Chevron == StripChevron.Down ? 2 : -2;
        var pen = new Pen(ChevronInk, 1.6, lineCap: PenLineCap.Round, lineJoin: PenLineJoin.Round);
        context.DrawLine(pen, new Point(centreX - 4, centreY - point), new Point(centreX, centreY + point));
        context.DrawLine(pen, new Point(centreX, centreY + point), new Point(centreX + 4, centreY - point));
    }

    private static double BadgeWidth(int count) => Math.Max(BadgeHeight, 8 + count.ToString().Length * 6);

    protected override void OnPointerPressed(PointerPressedEventArgs e)
    {
        base.OnPointerPressed(e);
        PressAt(e.GetPosition(this).X);
    }

    /// <summary>
    /// Acts on a press at a horizontal position: the chevron's zone, when a chevron is drawn,
    /// raises <see cref="ChevronPressed"/>; a tab becomes active and raises
    /// <see cref="Selected"/>; anywhere else does nothing. The pointer handler's whole
    /// decision, reachable without a pointer.
    /// </summary>
    /// <param name="x">The press, in the strip's own coordinates.</param>
    internal void PressAt(double x)
    {
        // The zone wins over a tab drawn under it: a strip too narrow for its tabs must
        // still be able to fold and unfold its group.
        if (Chevron != StripChevron.None && x >= Bounds.Width - ChevronZone)
        {
            ChevronPressed?.Invoke();
            return;
        }

        // The button, where it is drawn: a press on it is never a press on a tab, and a
        // button drawn dimmed swallows the press without raising anything.
        var boxes = LayOutTabs();
        var tabsEnd = boxes.Count > 0 ? boxes[^1].Left + boxes[^1].Width : 0;
        if (ActionBounds is { } button && button.Left >= tabsEnd + StatusGap && x >= button.Left && x <= button.Right)
        {
            if (ActionEnabled) ActionPressed?.Invoke();
            return;
        }

        for (var i = 0; i < boxes.Count; i++)
        {
            if (x > boxes[i].Left + boxes[i].Width) continue;
            ActiveIndex = i;
            Selected?.Invoke(i);
            return;
        }
    }
}
