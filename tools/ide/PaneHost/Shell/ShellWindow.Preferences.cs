// View ▸ Font and View ▸ Appearance (parity rows 8 and 9): the two submenus, built from the
// preferences' own cases and checked from what is stored each time they open, and the one
// place the font choice reaches this window's plain controls — the editor, the Build log and
// the Problems rows. The drawn surfaces, a game error's explanation and the Incomplete view
// follow FontPreference.Changed themselves.
//
// Public interface (internal, the tests' seam): FontFamilyItems, FontScaleItems,
// AppearanceItems, RefreshFontMenu, RefreshAppearanceMenu.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using Avalonia.Controls;

namespace PaneHost.Shell;

public partial class ShellWindow
{
    /// <summary>The Font submenu's family items, each with the family it picks.</summary>
    internal List<(NativeMenuItem Item, FontFamilyChoice Family)> FontFamilyItems { get; } = new();

    /// <summary>The Font submenu's size items, each with the size it picks.</summary>
    internal List<(NativeMenuItem Item, FontScale Scale)> FontScaleItems { get; } = new();

    /// <summary>The Appearance submenu's items, each with the choice it makes.</summary>
    internal List<(NativeMenuItem Item, AppearanceChoice Choice)> AppearanceItems { get; } = new();

    /// <summary>View ▸ Font: the families, a separator, the sizes; the stored pair checked.</summary>
    private NativeMenuItem FontMenu()
    {
        var menu = new NativeMenu();
        foreach (var family in FontPreference.Families)
        {
            var item = new NativeMenuItem(FontPreference.DisplayName(family)) { ToggleType = MenuItemToggleType.Radio };
            item.Click += (_, _) => FontPreference.Family = family;
            menu.Add(item);
            FontFamilyItems.Add((item, family));
        }
        menu.Add(new NativeMenuItemSeparator());
        foreach (var scale in FontPreference.Scales)
        {
            var item = new NativeMenuItem(FontPreference.DisplayName(scale)) { ToggleType = MenuItemToggleType.Radio };
            item.Click += (_, _) => FontPreference.Scale = scale;
            menu.Add(item);
            FontScaleItems.Add((item, scale));
        }
        menu.NeedsUpdate += (_, _) => RefreshFontMenu();
        RefreshFontMenu();
        return new NativeMenuItem("Font") { Menu = menu };
    }

    /// <summary>View ▸ Appearance: System, Light, Dark; the stored choice checked.</summary>
    private NativeMenuItem AppearanceMenu()
    {
        var menu = new NativeMenu();
        foreach (var choice in AppearancePreference.All)
        {
            var item = new NativeMenuItem(AppearancePreference.DisplayName(choice)) { ToggleType = MenuItemToggleType.Radio };
            item.Click += (_, _) => AppearancePreference.Choice = choice;
            menu.Add(item);
            AppearanceItems.Add((item, choice));
        }
        menu.NeedsUpdate += (_, _) => RefreshAppearanceMenu();
        RefreshAppearanceMenu();
        return new NativeMenuItem("Appearance") { Menu = menu };
    }

    /// <summary>Checks the Font items for the stored family and size.</summary>
    internal void RefreshFontMenu()
    {
        var family = FontPreference.Family;
        var scale = FontPreference.Scale;
        foreach (var (item, itsFamily) in FontFamilyItems) item.IsChecked = itsFamily == family;
        foreach (var (item, itsScale) in FontScaleItems) item.IsChecked = itsScale == scale;
    }

    /// <summary>Checks the Appearance item for the stored choice.</summary>
    internal void RefreshAppearanceMenu()
    {
        var choice = AppearancePreference.Choice;
        foreach (var (item, its) in AppearanceItems) item.IsChecked = its == choice;
    }

    /// <summary>
    /// Follows the font choice for as long as this window is open, and applies it now: the
    /// editor and the logs take the family and the size, and the Problems rows are redrawn.
    /// </summary>
    private void WireFont()
    {
        FontPreference.Changed += ApplyFont;
        Closed += (_, _) => FontPreference.Changed -= ApplyFont;
        ApplyFont();
    }

    /// <summary>
    /// Logs the face each Font family resolves to on this machine and whether it is fixed
    /// pitch: the check the headless tests cannot make, because they draw with a stand-in
    /// font manager.
    /// </summary>
    private void ReportFonts()
    {
        foreach (var family in FontPreference.Families)
        {
            var chain = FontPreference.FaceChain(family);
            var resolved = Avalonia.Media.FontManager.Current.TryGetGlyphTypeface(
                new Avalonia.Media.Typeface(new Avalonia.Media.FontFamily(chain)), out var face)
                ? $"{face.FamilyName}{(face.Metrics.IsFixedPitch ? ", fixed pitch" : ", proportional")}"
                : "no face";
            _log.Line($"  font {FontPreference.DisplayName(family)}: {resolved} (from {chain})");
        }
        ReportBundledFonts();
    }

    /// <summary>Text drawn to measure a face: narrow letters, wide letters, and the pair Fira Code would join.</summary>
    private const string NarrowSample = "iiii", WideSample = "MMMM", ArrowSample = "->";

    /// <summary>
    /// The bundled families on the real font manager (AC-12 round 1, C-7): each one's chain
    /// must draw in the family's own face, not in a fallback, and a face must draw narrow
    /// and wide letters at one width. A chain that asks for a name its files do not carry
    /// falls back to the system's fixed-pitch face without a word, and the menu item then
    /// looks like it works; this is the one place that is read back. Fira Code's ligatures
    /// are read back as well: "->" must shape to the two glyphs the characters map to. The
    /// judgement is also handed two controls it must catch (see below).
    ///
    /// It logs one "fonts: bundled" line, which tools/ide/check-real-pages.sh judges; change
    /// the wording there and here together.
    /// </summary>
    private void ReportBundledFonts()
    {
        var own = new List<string>();
        var wrong = new List<string>();
        foreach (var bundled in FontPreference.Bundled)
        {
            var judged = JudgeFace(FontPreference.DisplayName(bundled.Choice), FontPreference.FaceChain(bundled.Choice), bundled.FaceName);
            if (judged.Own) own.Add(bundled.FaceName);
            else wrong.Add(judged.Says);
        }

        // THE CONTROLS: the same judgement, handed the two defects it exists to catch, in
        // the same run and on the same font manager. A chain that asks for a name Fira
        // Code's files do not carry must be caught as drawn in another face; Inter, the
        // proportional face the app carries for its own chrome, must be caught as not
        // drawing at one width. A judgement that called either one sound would call a
        // broken bundled family sound too.
        var fira = FontPreference.BundledFamily(FontFamilyChoice.FiraCode);
        var misnamed = fira is null
            ? (Own: true, Says: "no Fira Code to misname")
            : JudgeFace("a misnamed chain", $"avares://PaneHost/Fonts/{fira.Folder}#Not {fira.FaceName}, {FontPreference.MonoChain}", fira.FaceName);
        var proportional = JudgeFace("Inter", "fonts:Inter#Inter", "Inter");
        var controls = $"controls: {misnamed.Says}, caught={!misnamed.Own}; {proportional.Says}, caught={!proportional.Own}";

        var arrow = "not measured";
        var ligaturesOff = false;
        if (FontPreference.BundledFamily(FontFamilyChoice.FiraCode) is not null)
        {
            var typeface = new Avalonia.Media.Typeface(new Avalonia.Media.FontFamily(FontPreference.FaceChain(FontFamilyChoice.FiraCode)));
            if (Avalonia.Media.FontManager.Current.TryGetGlyphTypeface(typeface, out var face))
            {
                var shaped = Avalonia.Media.TextFormatting.TextShaper.Current.ShapeText(
                    ArrowSample.AsMemory(), new Avalonia.Media.TextFormatting.TextShaperOptions(face, 13));
                var drawn = shaped.Select(glyph => glyph.GlyphIndex).ToArray();
                var plain = ArrowSample.Select(character => face.CharacterToGlyphMap[character]).ToArray();
                ligaturesOff = drawn.SequenceEqual(plain);
                arrow = $"\"{ArrowSample}\" shaped to glyphs {string.Join(" ", drawn)}, the characters' own are {string.Join(" ", plain)}";
            }
        }

        var all = wrong.Count == 0 && own.Count == FontPreference.Bundled.Count;
        _log.Line($"  fonts: bundled {own.Count} of {FontPreference.Bundled.Count} drawn in their own face at one width"
                  + $" ({string.Join(", ", own)}){(wrong.Count == 0 ? string.Empty : "; " + string.Join("; ", wrong))}; "
                  + $"Fira Code {arrow}; {controls}; all in their own face={all}, Fira Code ligatures off={ligaturesOff}");
    }

    /// <summary>
    /// Judges one font-family list on the real font manager: it is sound when it draws in
    /// the face named <paramref name="faceName"/> and draws narrow and wide letters at one
    /// width.
    /// </summary>
    /// <param name="title">What to call the family in the words returned.</param>
    /// <param name="chain">The font-family list to resolve.</param>
    /// <param name="faceName">The family name the resolved face must carry.</param>
    /// <returns>Whether it is sound, and what it drew in, in words.</returns>
    private static (bool Own, string Says) JudgeFace(string title, string chain, string faceName)
    {
        var typeface = new Avalonia.Media.Typeface(new Avalonia.Media.FontFamily(chain));
        if (!Avalonia.Media.FontManager.Current.TryGetGlyphTypeface(typeface, out var face)) return (false, $"{title} has no face");
        var narrow = DrawnWidth(NarrowSample, typeface);
        var wide = DrawnWidth(WideSample, typeface);
        var oneWidth = Math.Abs(narrow - wide) < 0.01;
        return (face.FamilyName == faceName && oneWidth,
            $"{title} drew in {face.FamilyName} ({NarrowSample} {narrow:0.#} px, {WideSample} {wide:0.#} px)");
    }

    /// <summary>The width <paramref name="text"/> draws at in <paramref name="typeface"/>, at the Medium size.</summary>
    private static double DrawnWidth(string text, Avalonia.Media.Typeface typeface) =>
        new Avalonia.Media.FormattedText(text, System.Globalization.CultureInfo.InvariantCulture,
            Avalonia.Media.FlowDirection.LeftToRight, typeface, 13, Avalonia.Media.Brushes.Black).WidthIncludingTrailingWhitespace;

    private void ApplyFont()
    {
        var family = FontPreference.PanelFamily;
        var size = FontPreference.PanelSize;
        Editor.FontFamily = FontPreference.EditorFamily;
        Editor.FontSize = size;
        BuildLog.FontFamily = family;
        BuildLog.FontSize = size;
        RenderProblems();
        _log.Line($"font: {FontPreference.DisplayName(FontPreference.Family)}, "
                  + $"{FontPreference.DisplayName(FontPreference.Scale)} ({size} pt)");
    }
}
