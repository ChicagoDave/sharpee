// The Play pane's header bar: a status dot (green when a story is loaded), Restart, the theme
// picker (IDE chrome over the play surface, never what the story ships), and "Play after
// build". That is the whole header. A pure view — the window owns what each control does.
//
// Ported from SharpeeIDE/Play/PlayHeaderView.swift: the same controls in the same order, the
// same "Story Default" first entry, the same tooltips, Restart disabled while nothing is loaded,
// and an id no longer in the catalog selecting Story Default.
//
// Public interface: PlayHeaderView (BarHeight, StoryDefaultTitle, SetLoaded, IsStoryLoaded,
// SetPlayAfterBuild, PlayAfterBuild, SetThemes, ThemeTitles, SelectedThemeId, SelectTheme,
// CanRestart, RequestRestart, RestartRequested, PlayAfterBuildToggled, ThemeSelected).
// Owner context: tools/ide — the Avalonia desktop head's shell (Play).

using Avalonia;
using Avalonia.Controls;
using Avalonia.Controls.Shapes;
using Avalonia.Layout;
using Avalonia.Media;
using PaneHost.Theme;

namespace PaneHost.Shell;

/// <summary>The Play pane's header.</summary>
public sealed class PlayHeaderView : DockPanel
{
    /// <summary>The bar's height.</summary>
    public const double BarHeight = 30;

    /// <summary>The picker's first entry: the story wears whatever its own build wired.</summary>
    public const string StoryDefaultTitle = "Story Default";

    private readonly Ellipse _dot = new() { Width = 8, Height = 8, Margin = new Thickness(12, 0, 10, 0), VerticalAlignment = VerticalAlignment.Center };
    private readonly Button _restart = new()
    {
        Content = "Restart", FontSize = 11, Padding = new Thickness(8, 1), VerticalAlignment = VerticalAlignment.Center,
    };
    private readonly ComboBox _themes = new() { FontSize = 11, MinWidth = 140, Margin = new Thickness(10, 0, 0, 0), VerticalAlignment = VerticalAlignment.Center };
    private readonly CheckBox _playAfterBuild = new()
    {
        Content = "Play after build", FontSize = 11, Margin = new Thickness(0, 0, 12, 0), VerticalAlignment = VerticalAlignment.Center,
    };
    private IReadOnlyList<PlayTheme> _catalog = Array.Empty<PlayTheme>();
    private bool _quiet;

    /// <summary>Restart was asked for.</summary>
    public event Action? RestartRequested;

    /// <summary>"Play after build" was toggled, with its new value.</summary>
    public event Action<bool>? PlayAfterBuildToggled;

    /// <summary>A theme was picked: its id, or null for Story Default.</summary>
    public event Action<string?>? ThemeSelected;

    /// <summary>Builds the bar: nothing loaded, Restart disabled, Play after build on.</summary>
    public PlayHeaderView()
    {
        Height = BarHeight;
        ToolTip.SetTip(_restart, "Restart from the story's beginning — a fresh boot at the pinned seed");
        ToolTip.SetTip(_themes, "Preview theme — IDE-only, never changes what the story ships");
        SetDock(_dot, Dock.Left);
        SetDock(_restart, Dock.Left);
        SetDock(_themes, Dock.Left);
        SetDock(_playAfterBuild, Dock.Right);
        Children.Add(_dot);
        Children.Add(_restart);
        Children.Add(_themes);
        Children.Add(_playAfterBuild);
        Children.Add(new Panel());

        _restart.Click += (_, _) => RequestRestart();
        _playAfterBuild.IsCheckedChanged += (_, _) =>
        {
            if (!_quiet) PlayAfterBuildToggled?.Invoke(PlayAfterBuild);
        };
        _themes.SelectionChanged += (_, _) =>
        {
            if (!_quiet) ThemeSelected?.Invoke(SelectedThemeId);
        };
        SetPlayAfterBuild(true);
        SetLoaded(false);
        ThemeTokens.Changed += () => SetLoaded(IsStoryLoaded);
    }

    /// <summary>Whether a story is loaded: the dot is green and Restart enabled.</summary>
    public bool IsStoryLoaded { get; private set; }

    /// <summary>Whether Restart is offered.</summary>
    public bool CanRestart => _restart.IsEnabled;

    /// <summary>The toggle's state.</summary>
    public bool PlayAfterBuild => _playAfterBuild.IsChecked == true;

    /// <summary>The picker's labels, in order, Story Default first.</summary>
    public IReadOnlyList<string> ThemeTitles => new[] { StoryDefaultTitle }.Concat(_catalog.Select(t => t.Name)).ToList();

    /// <summary>The picked theme's id, or null for Story Default.</summary>
    public string? SelectedThemeId => _themes.SelectedIndex > 0 ? _catalog[_themes.SelectedIndex - 1].Id : null;

    /// <summary>Green dot and enabled Restart when loaded; dim and disabled otherwise.</summary>
    /// <param name="loaded">Whether a story is loaded in the Play pane.</param>
    public void SetLoaded(bool loaded)
    {
        IsStoryLoaded = loaded;
        _dot.Fill = loaded ? Brushes.LimeGreen : ThemeTokens.ForegroundFaint;
        _restart.IsEnabled = loaded;
        Background = ThemeTokens.RailBackground;
        _playAfterBuild.Foreground = ThemeTokens.ForegroundDim;
    }

    /// <summary>Shows a remembered toggle value without reporting it as a toggle.</summary>
    /// <param name="on">The value.</param>
    public void SetPlayAfterBuild(bool on)
    {
        _quiet = true;
        _playAfterBuild.IsChecked = on;
        _quiet = false;
    }

    /// <summary>
    /// Fills the picker — Story Default, then the catalog — and selects the theme whose id
    /// matches, or Story Default for null or an id no longer in the catalog. Not reported as a pick.
    /// </summary>
    /// <param name="themes">The catalog.</param>
    /// <param name="selectedThemeId">The remembered pick.</param>
    public void SetThemes(IReadOnlyList<PlayTheme> themes, string? selectedThemeId)
    {
        _quiet = true;
        _catalog = themes;
        _themes.ItemsSource = ThemeTitles;
        var match = themes.Select((t, i) => (t, i)).FirstOrDefault(x => x.t.Id == selectedThemeId);
        _themes.SelectedIndex = selectedThemeId is not null && match.t is not null ? match.i + 1 : 0;
        _quiet = false;
    }

    /// <summary>The picker's action: picks a theme by id, or Story Default for null.</summary>
    /// <param name="themeId">A catalog id, or null.</param>
    public void SelectTheme(string? themeId)
    {
        var index = themeId is null ? -1 : _catalog.Select(t => t.Id).ToList().IndexOf(themeId);
        _themes.SelectedIndex = index + 1;
    }

    /// <summary>Restart's action; does nothing while nothing is loaded.</summary>
    public void RequestRestart()
    {
        if (CanRestart) RestartRequested?.Invoke();
    }
}
