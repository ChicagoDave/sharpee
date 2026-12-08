// The reader-facing type choice for the story pane (the editor) and the panels' text (parity
// row 9): a port of tools/ide/SharpeeIDE/UI/FontPreference.swift. Family Courier / SF Mono,
// size Small / Medium / Large / Extra Large, persisted in the shell's state file, and
// announced through Changed so live surfaces redraw. Code-like identifiers (phrase keys,
// diagnostic codes) stay fixed pitch and only scale with the size.
//
// EVERY FAMILY IS FIXED PITCH, and Courier is the default (David, 2026-12-08, reading the
// 3.0.0 package: "I just switch to Courier and it's 100% better"; on Arial and Georgia,
// "remove them"). The Swift head offered Arial and Georgia and opened in Georgia, on the
// reasoning that Chord is prose; a Chord file's structure is its indentation, and a
// proportional face draws that too narrow to read. A stored choice of either now reads as
// the default.
//
// ONE POINT SIZE PER SCALE, everywhere the IDE speaks (David's ruling in the macOS head): the
// story pane aligns with the other panes, with no per-surface scales.
//
// EACH FAMILY IS A FALLBACK CHAIN, because a named face may be absent: "SF Mono" is not
// registered system-wide on macOS (it ships inside Terminal.app), and none of the four is
// promised on Windows. A fixed-pitch choice falls back to fixed-pitch faces only.
//
// Public interface: FontFamilyChoice, FontScale, FontPreference (Family, Scale, Changed,
// EditorFamily, PanelFamily, PanelMonoFamily, PanelSize, PanelMonoSize, PanelRowHeight,
// FaceChain, PointSize, DisplayName, Families, Scales).
// Owner context: tools/ide — the Avalonia desktop head's shell.

using Avalonia.Media;

namespace PaneHost.Shell;

/// <summary>The View ▸ Font families, in menu order.</summary>
public enum FontFamilyChoice
{
    /// <summary>Courier New.</summary>
    Courier,

    /// <summary>SF Mono, or the platform's fixed-pitch face where it is not installed.</summary>
    SfMono,
}

/// <summary>The View ▸ Font sizes, in menu order.</summary>
public enum FontScale
{
    /// <summary>Small, 11 points.</summary>
    Sm,

    /// <summary>Medium, 13 points.</summary>
    Md,

    /// <summary>Large, 15 points.</summary>
    Lg,

    /// <summary>Extra Large, 17 points.</summary>
    Xl,
}

/// <summary>The stored font choice and the faces and sizes every text surface draws with.</summary>
public static class FontPreference
{
    /// <summary>Raised after the family or the size changes; surfaces re-measure and redraw.</summary>
    public static event Action? Changed;

    /// <summary>The families the Font submenu is built from, in order.</summary>
    public static IReadOnlyList<FontFamilyChoice> Families { get; } =
        new[] { FontFamilyChoice.Courier, FontFamilyChoice.SfMono };

    /// <summary>The sizes the Font submenu is built from, in order.</summary>
    public static IReadOnlyList<FontScale> Scales { get; } =
        new[] { FontScale.Sm, FontScale.Md, FontScale.Lg, FontScale.Xl };

    /// <summary>
    /// The fixed-pitch chain code identifiers are drawn in, whatever the family choice.
    /// One face per platform by name, then the generic family: Menlo (macOS), Consolas
    /// (Windows), then the faces Linux distributions install by default (DejaVu Sans Mono on
    /// Debian and Ubuntu, Liberation Mono and Noto Sans Mono on Fedora). The Linux faces are
    /// named because the generic <c>monospace</c> alone is not resolved there: on Ubuntu
    /// 24.04 with DejaVu Sans Mono installed, "Menlo, Consolas, monospace" drew in
    /// DejaVu Sans, a proportional face (measured 2026-12-02).
    /// </summary>
    public const string MonoChain = "Menlo, Consolas, DejaVu Sans Mono, Liberation Mono, Noto Sans Mono, monospace";

    /// <summary>The menu title of <paramref name="family"/>.</summary>
    public static string DisplayName(FontFamilyChoice family) => family switch
    {
        FontFamilyChoice.SfMono => "SF Mono",
        _ => "Courier",
    };

    /// <summary>The menu title of <paramref name="scale"/>.</summary>
    public static string DisplayName(FontScale scale) => scale switch
    {
        FontScale.Sm => "Small",
        FontScale.Md => "Medium",
        FontScale.Lg => "Large",
        _ => "Extra Large",
    };

    /// <summary>The one point size <paramref name="scale"/> means, on every surface.</summary>
    public static double PointSize(FontScale scale) => scale switch
    {
        FontScale.Sm => 11,
        FontScale.Md => 13,
        FontScale.Lg => 15,
        _ => 17,
    };

    /// <summary>
    /// The faces tried for <paramref name="family"/>, first to last, as a font-family list.
    /// Every family names only fixed-pitch fallbacks.
    /// </summary>
    public static string FaceChain(FontFamilyChoice family) => family switch
    {
        FontFamilyChoice.SfMono => "SF Mono, " + MonoChain,
        _ => "Courier New, Courier, " + MonoChain,
    };

    /// <summary>
    /// The chosen family; Courier when nothing readable is stored. A value this head no
    /// longer offers ("arial", "georgia") is not readable, so it reads as Courier too.
    /// </summary>
    public static FontFamilyChoice Family
    {
        get => ShellState.FontFamily switch
        {
            "sfMono" => FontFamilyChoice.SfMono,
            _ => FontFamilyChoice.Courier,
        };
        set
        {
            ShellState.FontFamily = value switch
            {
                FontFamilyChoice.SfMono => "sfMono",
                _ => "courier",
            };
            Changed?.Invoke();
        }
    }

    /// <summary>The chosen size; Medium when nothing readable is stored.</summary>
    public static FontScale Scale
    {
        get => ShellState.FontScale switch
        {
            "sm" => FontScale.Sm,
            "lg" => FontScale.Lg,
            "xl" => FontScale.Xl,
            _ => FontScale.Md,
        };
        set
        {
            ShellState.FontScale = value.ToString().ToLowerInvariant();
            Changed?.Invoke();
        }
    }

    /// <summary>The story pane's (editor's) family.</summary>
    public static FontFamily EditorFamily => new(FaceChain(Family));

    /// <summary>The panels' text family: the project tree, Build output, Index rows, a game error's explanation.</summary>
    public static FontFamily PanelFamily => new(FaceChain(Family));

    /// <summary>The fixed-pitch family for code identifiers.</summary>
    public static FontFamily PanelMonoFamily => new(MonoChain);

    /// <summary>The point size of the editor and of panel text.</summary>
    public static double PanelSize => PointSize(Scale);

    /// <summary>The point size of code identifiers, a touch under the text beside them.</summary>
    public static double PanelMonoSize => PanelSize - 0.5;

    /// <summary>
    /// The height one list row needs to hold panel text without colliding with its
    /// neighbours: the chosen face's own line height plus the air a row reads with. A fixed
    /// row height is only ever right at one scale.
    /// </summary>
    public static double PanelRowHeight
    {
        get
        {
            // Read on every row of every paint, so measured once per (family, size).
            var key = (Family, Scale);
            if (_rowHeightFor == key) return _rowHeight;
            var line = new FormattedText("Ag", System.Globalization.CultureInfo.InvariantCulture,
                FlowDirection.LeftToRight, new Typeface(PanelFamily), PanelSize, Brushes.Black);
            _rowHeight = Math.Ceiling(line.Height) + 5;
            _rowHeightFor = key;
            return _rowHeight;
        }
    }

    private static (FontFamilyChoice, FontScale)? _rowHeightFor;
    private static double _rowHeight;
}
