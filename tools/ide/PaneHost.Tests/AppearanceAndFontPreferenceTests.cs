// View ▸ Appearance and View ▸ Font (parity rows 8 and 9), ported from
// AppearancePreferenceTests.swift and FontFamilyTests.swift: each choice persists in the
// shell's state file and is applied at once — the appearance to the application's theme
// variant and the theme tokens, the font to the editor, the logs and the drawn panels — and
// the menus are built from the preferences' own cases with the stored one checked.
//
// STUB JUSTIFICATION (rule 13a): the headless platform draws with a stand-in font manager, so
// "this family resolves to a real, fixed-pitch face" cannot be asserted here. That real path
// is the running app's boot log, which names the face each family resolved to; these cases
// pin the fallback chains that resolution walks. The state file is the real one, in scratch.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using System.Text.Json.Nodes;
using Avalonia;
using Avalonia.Controls;
using Avalonia.Styling;
using PaneHost.Shell;
using PaneHost.Theme;

namespace PaneHost.Tests;

[Collection(AppStateCollection.Name)]
public sealed class AppearanceAndFontPreferenceTests : IDisposable
{
    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "prefs-" + Guid.NewGuid().ToString("N"));
    private readonly string _state;

    public AppearanceAndFontPreferenceTests()
    {
        _state = Path.Combine(_scratch, "state");
        Directory.CreateDirectory(_state);
        ShellState.DirectoryOverride = _state;
    }

    public void Dispose()
    {
        ShellState.DirectoryOverride = null;
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    private string StateFile => Path.Combine(_state, "shell-state.json");

    private JsonObject Stored() => (JsonObject)JsonNode.Parse(File.ReadAllText(StateFile))!;

    private void Store(string key, string value) => File.WriteAllText(StateFile, new JsonObject { [key] = value }.ToJsonString());

    private ShellWindow Window()
    {
        var window = new ShellWindow(new RecordingPaneDoor(), Path.Combine(_scratch, "app-data"), runStartup: false);
        window.Show();
        return window;
    }

    /// <summary>Runs <paramref name="body"/> on the UI thread and puts the app's appearance back afterwards.</summary>
    private static Task WithAppearanceRestored(Action body) =>
        HeadlessShell.RunAsync(() =>
        {
            var app = Application.Current!;
            var variant = app.RequestedThemeVariant;
            var wasDark = ThemeTokens.IsDark;
            try { body(); }
            finally
            {
                app.RequestedThemeVariant = variant;
                ThemeTokens.Apply(wasDark);
            }
            return Task.CompletedTask;
        });

    // ── Appearance (AppearancePreferenceTests.swift) ────────────────────────

    [Fact]
    public void the_default_choice_is_system_with_nothing_stored() =>
        Assert.Equal(AppearanceChoice.System, AppearancePreference.Choice);

    [Fact]
    public void a_corrupt_stored_value_falls_back_to_system()
    {
        Store("appearance", "sepia");
        Assert.Equal(AppearanceChoice.System, AppearancePreference.Choice);
    }

    [Fact]
    public Task setting_dark_persists_and_pins_the_app() =>
        WithAppearanceRestored(() =>
        {
            ThemeTokens.Apply(dark: false);

            AppearancePreference.Choice = AppearanceChoice.Dark;

            Assert.Equal("dark", Stored()["appearance"]!.GetValue<string>());
            Assert.Equal(ThemeVariant.Dark, Application.Current!.RequestedThemeVariant);
            Assert.True(ThemeTokens.IsDark, "the tokens must flip at once, not on relaunch");
        });

    [Fact]
    public Task setting_light_persists_and_pins_the_app() =>
        WithAppearanceRestored(() =>
        {
            ThemeTokens.Apply(dark: true);

            AppearancePreference.Choice = AppearanceChoice.Light;

            Assert.Equal("light", Stored()["appearance"]!.GetValue<string>());
            Assert.Equal(ThemeVariant.Light, Application.Current!.RequestedThemeVariant);
            Assert.False(ThemeTokens.IsDark);
        });

    [Fact]
    public Task setting_system_releases_the_pin() =>
        WithAppearanceRestored(() =>
        {
            AppearancePreference.Choice = AppearanceChoice.Dark;
            AppearancePreference.Choice = AppearanceChoice.System;

            Assert.Equal("system", Stored()["appearance"]!.GetValue<string>());
            var app = Application.Current!;
            Assert.Equal(ThemeVariant.Default, app.RequestedThemeVariant);
            // Released, the tokens follow whatever the platform reports, not the last pin.
            Assert.Equal(app.ActualThemeVariant == ThemeVariant.Dark, ThemeTokens.IsDark);
        });

    [Fact]
    public Task apply_at_launch_pins_from_the_stored_choice() =>
        WithAppearanceRestored(() =>
        {
            ThemeTokens.Apply(dark: false);
            Store("appearance", "dark");

            AppearancePreference.Apply();

            Assert.Equal(ThemeVariant.Dark, Application.Current!.RequestedThemeVariant);
            Assert.True(ThemeTokens.IsDark);
        });

    [Fact]
    public void the_appearance_cases_drive_the_menu_in_order()
    {
        Assert.Equal(new[] { AppearanceChoice.System, AppearanceChoice.Light, AppearanceChoice.Dark }, AppearancePreference.All);
        Assert.Equal(new[] { "System", "Light", "Dark" }, AppearancePreference.All.Select(AppearancePreference.DisplayName));
    }

    [Fact]
    public Task the_appearance_menu_checks_the_stored_choice_and_choosing_an_item_sets_it() =>
        WithAppearanceRestored(() =>
        {
            var window = Window();
            Assert.Equal(new[] { "System", "Light", "Dark" }, window.AppearanceItems.Select(i => i.Item.Header));
            Assert.Equal(new[] { true, false, false }, window.AppearanceItems.Select(i => i.Item.IsChecked));

            AppearancePreference.Choice = AppearanceChoice.Dark;
            window.RefreshAppearanceMenu();
            Assert.Equal(new[] { false, false, true }, window.AppearanceItems.Select(i => i.Item.IsChecked));

            // The band's Light button makes the same choice the menu does.
            window.FindControl<Button>("LightButton")!.RaiseEvent(new Avalonia.Interactivity.RoutedEventArgs(Button.ClickEvent));
            Assert.Equal(AppearanceChoice.Light, AppearancePreference.Choice);
            Assert.False(ThemeTokens.IsDark);
            window.RefreshAppearanceMenu();
            Assert.Equal(new[] { false, true, false }, window.AppearanceItems.Select(i => i.Item.IsChecked));
            window.Close();
        });

    // ── Font (FontFamilyTests.swift, FontPreference.swift) ──────────────────

    /// <summary>The Font menu's families, in order: the two system ones, then the five bundled for David's comparison.</summary>
    private static readonly string[] FamilyTitles =
    {
        "Courier", "SF Mono", "Courier Prime", "iA Writer Mono", "IBM Plex Mono", "Atkinson Hyperlegible Mono", "Fira Code",
    };

    /// <summary>The family items' check marks when the one at <paramref name="index"/> is the stored family.</summary>
    private static bool[] CheckedAt(int index) => FamilyTitles.Select((_, at) => at == index).ToArray();

    [Fact]
    public void the_families_and_sizes_drive_the_menu_in_order()
    {
        Assert.Equal(FamilyTitles, FontPreference.Families.Select(FontPreference.DisplayName));
        Assert.Equal(new[] { "Small", "Medium", "Large", "Extra Large" }, FontPreference.Scales.Select(FontPreference.DisplayName));
        Assert.Equal(new double[] { 11, 13, 15, 17 }, FontPreference.Scales.Select(FontPreference.PointSize));
    }

    [Fact]
    public void the_default_is_courier_at_medium_and_corrupt_values_fall_back_to_it()
    {
        Assert.Equal(FontFamilyChoice.Courier, FontPreference.Family);
        Assert.Equal(FontScale.Md, FontPreference.Scale);

        // A stored SF Mono first, so that falling back to Courier is a change and not the starting state.
        File.WriteAllText(StateFile, new JsonObject { ["fontFamily"] = "sfMono" }.ToJsonString());
        Assert.Equal(FontFamilyChoice.SfMono, FontPreference.Family);

        File.WriteAllText(StateFile, new JsonObject { ["fontFamily"] = "papyrus", ["fontScale"] = "huge" }.ToJsonString());
        Assert.Equal(FontFamilyChoice.Courier, FontPreference.Family);
        Assert.Equal(FontScale.Md, FontPreference.Scale);
        Assert.Equal(13, FontPreference.PanelSize);
    }

    [Theory]
    [InlineData("georgia")]
    [InlineData("arial")]
    public void a_stored_proportional_family_this_head_no_longer_offers_reads_as_courier(string retired)
    {
        File.WriteAllText(StateFile, new JsonObject { ["fontFamily"] = retired }.ToJsonString());

        Assert.Equal(FontFamilyChoice.Courier, FontPreference.Family);
        Assert.StartsWith("Courier New, ", FontPreference.FaceChain(FontPreference.Family));
    }

    [Fact]
    public Task every_family_and_size_survives_a_write_and_a_read_and_announces_the_change() =>
        // On the UI thread: open windows follow the announcement and touch their controls.
        HeadlessShell.RunAsync(() =>
        {
            var announced = 0;
            void Count() => announced++;
            FontPreference.Changed += Count;
            try
            {
            foreach (var family in FontPreference.Families)
            {
                FontPreference.Family = family;
                Assert.Equal(family, FontPreference.Family);
            }
            foreach (var scale in FontPreference.Scales)
            {
                FontPreference.Scale = scale;
                Assert.Equal(scale, FontPreference.Scale);
                Assert.Equal(FontPreference.PointSize(scale), FontPreference.PanelSize);
            }
            Assert.Equal(FontPreference.Families.Count + FontPreference.Scales.Count, announced);
            Assert.Equal("firaCode", Stored()["fontFamily"]!.GetValue<string>());
            Assert.Equal("xl", Stored()["fontScale"]!.GetValue<string>());

            FontPreference.Family = FontFamilyChoice.Courier;
            Assert.Equal("courier", Stored()["fontFamily"]!.GetValue<string>());
            }
            finally
            {
                FontPreference.Changed -= Count;
            }
            return Task.CompletedTask;
        });

    // The words are written out here, not read from the table: a typo in the table would
    // otherwise be written and read back by the same typo.
    [Theory]
    [InlineData(FontFamilyChoice.Courier, "courier")]
    [InlineData(FontFamilyChoice.SfMono, "sfMono")]
    [InlineData(FontFamilyChoice.CourierPrime, "courierPrime")]
    [InlineData(FontFamilyChoice.IaWriterMono, "iaWriterMono")]
    [InlineData(FontFamilyChoice.IbmPlexMono, "ibmPlexMono")]
    [InlineData(FontFamilyChoice.AtkinsonHyperlegibleMono, "atkinsonHyperlegibleMono")]
    [InlineData(FontFamilyChoice.FiraCode, "firaCode")]
    public Task each_family_is_stored_under_its_own_word_and_that_word_reads_back_as_it(FontFamilyChoice family, string word) =>
        HeadlessShell.RunAsync(() =>
        {
            // Another family first, so the write under test changes the file.
            var other = family == FontFamilyChoice.SfMono ? FontFamilyChoice.Courier : FontFamilyChoice.SfMono;
            FontPreference.Family = other;
            Assert.NotEqual(word, Stored()["fontFamily"]!.GetValue<string>());

            FontPreference.Family = family;
            Assert.Equal(word, Stored()["fontFamily"]!.GetValue<string>());

            // The word alone, as a file written by an earlier launch holds it.
            Store("fontFamily", word);
            Assert.Equal(family, FontPreference.Family);
            return Task.CompletedTask;
        });

    [Fact]
    public void the_family_table_is_sound_and_a_table_with_a_fault_is_named()
    {
        var sound = Enum.GetValues<FontFamilyChoice>().Select(choice => (choice, choice.ToString())).ToArray();
        Assert.Null(FontPreference.CatalogProblem(sound));

        // A choice with no row: it could be picked and never drawn.
        var missing = sound.Where(row => row.choice != FontFamilyChoice.FiraCode);
        Assert.Equal("FontPreference.Catalog must hold exactly one row for FiraCode; it holds 0.", FontPreference.CatalogProblem(missing));

        // A choice with two rows.
        var twice = sound.Append((FontFamilyChoice.Courier, "courierAgain"));
        Assert.Equal("FontPreference.Catalog must hold exactly one row for Courier; it holds 2.", FontPreference.CatalogProblem(twice));

        // Two families under one word: the second would read back as the first.
        var shared = sound.Select(row => row.choice == FontFamilyChoice.SfMono ? (row.choice, "Courier") : row);
        Assert.Equal("FontPreference.Catalog stores two families under the word \"Courier\".", FontPreference.CatalogProblem(shared));
    }

    /// <summary>A control's font family as the comma-separated chain it was built from.</summary>
    private static string Chain(Avalonia.Media.FontFamily family) => string.Join(", ", family.FamilyNames);

    [Fact]
    public void every_family_falls_back_to_fixed_pitch_faces_only()
    {
        // SF Mono is not registered system-wide on macOS, so its chain must not end in a
        // proportional face; nor may Courier's. Every family the menu offers is held to it.
        foreach (var family in FontPreference.Families)
        {
            var chain = FontPreference.FaceChain(family);
            Assert.EndsWith(FontPreference.MonoChain, chain);
            Assert.DoesNotContain("serif", chain.Replace("monospace", ""));
            Assert.DoesNotContain("Arial", chain);
            Assert.DoesNotContain("Georgia", chain);
        }
        Assert.StartsWith("SF Mono, ", FontPreference.FaceChain(FontFamilyChoice.SfMono));
        Assert.StartsWith("Courier New, ", FontPreference.FaceChain(FontFamilyChoice.Courier));
    }

    [Fact]
    public Task a_list_row_grows_with_the_size_so_text_never_collides() =>
        HeadlessShell.RunAsync(() =>
        {
            var heights = new List<double>();
            foreach (var scale in FontPreference.Scales)
            {
                FontPreference.Scale = scale;
                heights.Add(FontPreference.PanelRowHeight);
                Assert.True(FontPreference.PanelRowHeight > FontPreference.PanelSize,
                    $"a {FontPreference.PanelSize} pt line does not fit a {FontPreference.PanelRowHeight} row");
            }
            Assert.Equal(heights.OrderBy(h => h), heights);
            Assert.True(heights[^1] > heights[0]);
            return Task.CompletedTask;
        });

    [Fact]
    public Task the_window_opens_in_the_stored_font_and_a_choice_reaches_the_editor_and_the_build_log() =>
        HeadlessShell.RunAsync(() =>
        {
            FontPreference.Family = FontFamilyChoice.SfMono;
            FontPreference.Scale = FontScale.Lg;
            var window = Window();
            try
            {
                Assert.Equal(FontPreference.FaceChain(FontFamilyChoice.SfMono), Chain(window.Editor.FontFamily));
                Assert.Equal(15, window.Editor.FontSize);

                FontPreference.Family = FontFamilyChoice.Courier;
                FontPreference.Scale = FontScale.Xl;

                var courier = FontPreference.FaceChain(FontFamilyChoice.Courier);
                Assert.Equal(courier, Chain(window.Editor.FontFamily));
                Assert.Equal(17, window.Editor.FontSize);
                Assert.Equal(courier, Chain(window.BuildLog.FontFamily));
                Assert.Equal(17, window.BuildLog.FontSize);
            }
            finally
            {
                window.Close();
            }

            // A closed window no longer follows the choice.
            FontPreference.Scale = FontScale.Sm;
            Assert.Equal(17, window.Editor.FontSize);
            return Task.CompletedTask;
        });

    [Fact]
    public Task the_font_menu_checks_the_stored_family_and_size() =>
        HeadlessShell.RunAsync(() =>
        {
            var window = Window();
            Assert.Equal(FamilyTitles, window.FontFamilyItems.Select(i => i.Item.Header));
            Assert.Equal(new[] { "Small", "Medium", "Large", "Extra Large" }, window.FontScaleItems.Select(i => i.Item.Header));
            Assert.Equal(CheckedAt(0), window.FontFamilyItems.Select(i => i.Item.IsChecked));
            Assert.Equal(new[] { false, true, false, false }, window.FontScaleItems.Select(i => i.Item.IsChecked));

            FontPreference.Family = FontFamilyChoice.SfMono;
            FontPreference.Scale = FontScale.Sm;
            window.RefreshFontMenu();

            Assert.Equal(CheckedAt(1), window.FontFamilyItems.Select(i => i.Item.IsChecked));
            Assert.Equal(new[] { true, false, false, false }, window.FontScaleItems.Select(i => i.Item.IsChecked));

            // A bundled family, picked through its own menu item, is the one checked.
            var fira = window.FontFamilyItems.Single(i => i.Family == FontFamilyChoice.FiraCode);
            FontPreference.Family = fira.Family;
            window.RefreshFontMenu();
            Assert.Equal(CheckedAt(FamilyTitles.Length - 1), window.FontFamilyItems.Select(i => i.Item.IsChecked));
            window.Close();
            return Task.CompletedTask;
        });

    [Fact]
    public Task the_project_pane_re_measures_its_rows_when_the_size_changes() =>
        HeadlessShell.RunAsync(() =>
        {
            var folder = Directory.CreateDirectory(Path.Combine(_scratch, "larder")).FullName;
            File.WriteAllText(Path.Combine(folder, "larder.story"), "story\n  title: Larder\n");
            FontPreference.Scale = FontScale.Sm;
            var window = Window();
            window.ProjectPane.Load(folder);
            window.UpdateLayout();
            Assert.True(window.ProjectPane.FileCount > 0);
            Assert.True(window.ProjectPane.IsMeasureValid, "the pane is laid out before the change");
            var small = FontPreference.PanelRowHeight;

            // The change itself must invalidate the pane's measure; nothing here asks for it.
            FontPreference.Scale = FontScale.Xl;

            Assert.False(window.ProjectPane.IsMeasureValid, "a size change must send the pane back to measure its rows");
            Assert.True(FontPreference.PanelRowHeight > small);
            window.UpdateLayout();
            Assert.True(window.ProjectPane.IsMeasureValid);
            window.Close();
            return Task.CompletedTask;
        });
}
