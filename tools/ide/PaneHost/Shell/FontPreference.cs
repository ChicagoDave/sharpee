// The reader-facing type choice for the story pane (the editor) and the panels' text (parity
// row 9): a port of tools/ide/SharpeeIDE/UI/FontPreference.swift. Family Courier / SF Mono
// and the five bundled families, size Small / Medium / Large / Extra Large, persisted in the
// shell's state file, and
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
// registered system-wide on macOS (it ships inside Terminal.app), and neither system family
// is promised on Windows or Linux. A fixed-pitch choice falls back to fixed-pitch faces only.
//
// FIVE FAMILIES ARE BUNDLED, for David's comparison (2026-12-08, AC-12 round 1, C-7: "are
// there any public domain or free use fixed fonts we might compare?"): Courier Prime, iA
// Writer Mono, IBM Plex Mono, Atkinson Hyperlegible Mono and Fira Code. Their files are
// compiled into this assembly from PaneHost/Fonts (see its README for sources, licences and
// the one family whose files are modified), so a bundled family's chain opens with an
// avares:// address and the face is there on every platform. He picks the default and which
// stay.
//
// ONE TABLE, ONE ROW PER FAMILY (Catalog). The menu title, the stored word and the faces
// are that row's data; nothing else in this file branches on a family.
//
// Public interface: FontFamilyChoice, FontScale, BundledFontFamily, FontPreference (Family,
// Scale, Changed, EditorFamily, PanelFamily, PanelMonoFamily, PanelSize, PanelMonoSize,
// PanelRowHeight, FaceChain, PointSize, DisplayName, Families, Bundled, BundledFamily,
// Scales).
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

    /// <summary>Courier Prime, bundled.</summary>
    CourierPrime,

    /// <summary>iA Writer Mono, bundled.</summary>
    IaWriterMono,

    /// <summary>IBM Plex Mono, bundled.</summary>
    IbmPlexMono,

    /// <summary>Atkinson Hyperlegible Mono, bundled.</summary>
    AtkinsonHyperlegibleMono,

    /// <summary>Fira Code with its ligatures removed, bundled.</summary>
    FiraCode,
}

/// <summary>A font family whose files are compiled into this assembly from PaneHost/Fonts.</summary>
/// <param name="Choice">The menu choice that draws with it.</param>
/// <param name="Folder">Its folder below PaneHost/Fonts.</param>
/// <param name="FaceName">The family name inside its font files, which is the name a chain must ask for.</param>
/// <param name="Files">Its font files, by name.</param>
public sealed record BundledFontFamily(FontFamilyChoice Choice, string Folder, string FaceName, IReadOnlyList<string> Files)
{
    /// <summary>The address of the family's folder among this assembly's resources.</summary>
    public Uri FolderUri => new($"avares://PaneHost/Fonts/{Folder}");

    /// <summary>The address of one file in the family's folder: a font file, or its licence.</summary>
    /// <param name="fileName">The file's name.</param>
    public Uri FileUri(string fileName) => new($"avares://PaneHost/Fonts/{Folder}/{fileName}");

    /// <summary>The family as the first entry of a font-family list: its folder's address, then its name.</summary>
    public string Source => $"avares://PaneHost/Fonts/{Folder}#{FaceName}";

    /// <summary>The name of the licence file every bundled family's folder carries.</summary>
    public const string LicenceFile = "OFL.txt";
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

    /// <summary>One family: what the menu calls it, the word stored for it, and what it draws with.</summary>
    /// <param name="Choice">The family.</param>
    /// <param name="Title">Its menu title.</param>
    /// <param name="Stored">The word the state file holds for it.</param>
    /// <param name="SystemFaces">For a system family, the faces tried by name before <see cref="MonoChain"/>; null for a bundled one.</param>
    /// <param name="Bundled">For a bundled family, its files; null for a system one.</param>
    private sealed record Entry(FontFamilyChoice Choice, string Title, string Stored, string? SystemFaces, BundledFontFamily? Bundled);

    private static Entry Installed(FontFamilyChoice choice, string title, string stored, string faces) =>
        new(choice, title, stored, faces, null);

    private static Entry Carried(FontFamilyChoice choice, string title, string stored, string folder, string faceName, params string[] files) =>
        new(choice, title, stored, null, new BundledFontFamily(choice, folder, faceName, files));

    /// <summary>
    /// Every family, in menu order; the first is the default. iA Writer Mono's files name
    /// their family "iA Writer Mono S", which is what its chain must ask for. A bundled
    /// family carries its Regular and Bold faces only: no surface draws italic text, and
    /// Courier Prime's italic faces join "fi" and "fl" into one glyph each.
    /// </summary>
    private static readonly Entry[] Catalog =
    {
        Installed(FontFamilyChoice.Courier, "Courier", "courier", "Courier New, Courier"),
        Installed(FontFamilyChoice.SfMono, "SF Mono", "sfMono", "SF Mono"),
        Carried(FontFamilyChoice.CourierPrime, "Courier Prime", "courierPrime", "CourierPrime", "Courier Prime",
            "CourierPrime-Regular.ttf", "CourierPrime-Bold.ttf"),
        Carried(FontFamilyChoice.IaWriterMono, "iA Writer Mono", "iaWriterMono", "IAWriterMono", "iA Writer Mono S",
            "iAWriterMonoS-Regular.ttf", "iAWriterMonoS-Bold.ttf"),
        Carried(FontFamilyChoice.IbmPlexMono, "IBM Plex Mono", "ibmPlexMono", "IBMPlexMono", "IBM Plex Mono",
            "IBMPlexMono-Regular.ttf", "IBMPlexMono-Bold.ttf"),
        Carried(FontFamilyChoice.AtkinsonHyperlegibleMono, "Atkinson Hyperlegible Mono", "atkinsonHyperlegibleMono",
            "AtkinsonHyperlegibleMono", "Atkinson Hyperlegible Mono",
            "AtkinsonHyperlegibleMono-Regular.ttf", "AtkinsonHyperlegibleMono-Bold.ttf"),
        Carried(FontFamilyChoice.FiraCode, "Fira Code", "firaCode", "FiraCode", "Fira Code",
            "FiraCode-Regular.ttf", "FiraCode-Bold.ttf"),
    };

    static FontPreference()
    {
        if (CatalogProblem(Catalog.Select(entry => (entry.Choice, entry.Stored))) is { } problem)
            throw new InvalidOperationException(problem);
    }

    /// <summary>
    /// What is wrong with a table of families, or null when nothing is. Every choice has
    /// exactly one row, and no two rows share a stored word: a choice with no row could be
    /// picked and never drawn, and a shared word would read back as the wrong family. The
    /// type refuses to load on a table this faults; it is internal so the tests can hand
    /// it tables that have each fault.
    /// </summary>
    /// <param name="rows">Each row's family and the word stored for it.</param>
    /// <returns>The first fault found, in words; null for a sound table.</returns>
    internal static string? CatalogProblem(IEnumerable<(FontFamilyChoice Choice, string Stored)> rows)
    {
        var table = rows.ToArray();
        foreach (var choice in Enum.GetValues<FontFamilyChoice>())
        {
            var count = table.Count(row => row.Choice == choice);
            if (count != 1) return $"FontPreference.Catalog must hold exactly one row for {choice}; it holds {count}.";
        }
        var shared = table.GroupBy(row => row.Stored, StringComparer.Ordinal).FirstOrDefault(group => group.Count() > 1);
        return shared is null ? null : $"FontPreference.Catalog stores two families under the word \"{shared.Key}\".";
    }

    private static Entry EntryOf(FontFamilyChoice family) => Catalog.First(entry => entry.Choice == family);

    /// <summary>The families the Font submenu is built from, in order.</summary>
    public static IReadOnlyList<FontFamilyChoice> Families { get; } =
        Catalog.Select(entry => entry.Choice).ToArray();

    /// <summary>The families whose files this assembly carries, in menu order.</summary>
    public static IReadOnlyList<BundledFontFamily> Bundled { get; } =
        Catalog.Where(entry => entry.Bundled is not null).Select(entry => entry.Bundled!).ToArray();

    /// <summary>The files of <paramref name="family"/> when it is bundled; null for a system family.</summary>
    public static BundledFontFamily? BundledFamily(FontFamilyChoice family) => EntryOf(family).Bundled;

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
    public static string DisplayName(FontFamilyChoice family) => EntryOf(family).Title;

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
    /// A bundled family's first entry is the address of its own files. Every family names
    /// only fixed-pitch fallbacks.
    /// </summary>
    public static string FaceChain(FontFamilyChoice family)
    {
        var entry = EntryOf(family);
        return (entry.Bundled?.Source ?? entry.SystemFaces) + ", " + MonoChain;
    }

    /// <summary>
    /// The chosen family; Courier when nothing readable is stored. A value this head no
    /// longer offers ("arial", "georgia") is not readable, so it reads as Courier too.
    /// </summary>
    public static FontFamilyChoice Family
    {
        get
        {
            var stored = ShellState.FontFamily;
            return (Catalog.FirstOrDefault(entry => string.Equals(entry.Stored, stored, StringComparison.Ordinal)) ?? Catalog[0]).Choice;
        }
        set
        {
            ShellState.FontFamily = EntryOf(value).Stored;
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
