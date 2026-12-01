// View ▸ Font and View ▸ Appearance (parity rows 8 and 9): the two submenus, built from the
// preferences' own cases and checked from what is stored each time they open, and the one
// place the font choice reaches this window's plain controls — the editor, the two logs and
// the Problems rows. The drawn surfaces and the Diagnosis and Incomplete views follow
// FontPreference.Changed themselves.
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
    }

    private void ApplyFont()
    {
        var family = FontPreference.PanelFamily;
        var size = FontPreference.PanelSize;
        Editor.FontFamily = FontPreference.EditorFamily;
        Editor.FontSize = size;
        BuildLog.FontFamily = family;
        BuildLog.FontSize = size;
        BottomText.FontFamily = family;
        BottomText.FontSize = size;
        RenderProblems();
        _log.Line($"font: {FontPreference.DisplayName(FontPreference.Family)}, "
                  + $"{FontPreference.DisplayName(FontPreference.Scale)} ({size} pt)");
    }
}
