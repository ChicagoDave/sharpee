// The author's appearance override for the IDE chrome (parity row 8; GH #129 item 3): a port
// of tools/ide/SharpeeIDE/UI/AppearancePreference.swift. System follows the OS, Light and
// Dark pin the app. Persisted in the shell's state file.
//
// TWO THINGS MOVE TOGETHER. The framework's own controls follow the application's requested
// theme variant; the drawn surfaces follow ThemeTokens. Apply sets both, so a pinned app is
// never half light and half dark.
//
// Public interface: AppearanceChoice, AppearancePreference (Choice, Apply, DisplayName, All).
// Owner context: tools/ide — the Avalonia desktop head's shell.

using Avalonia;
using Avalonia.Styling;
using PaneHost.Theme;

namespace PaneHost.Shell;

/// <summary>The View ▸ Appearance cases, in menu order.</summary>
public enum AppearanceChoice
{
    /// <summary>Follow the operating system.</summary>
    System,

    /// <summary>Pin the light palette.</summary>
    Light,

    /// <summary>Pin the dark palette.</summary>
    Dark,
}

/// <summary>The stored appearance choice and the one place it is applied.</summary>
public static class AppearancePreference
{
    private static Application? _followed;

    /// <summary>The cases the Appearance submenu is built from, in order.</summary>
    public static IReadOnlyList<AppearanceChoice> All { get; } =
        new[] { AppearanceChoice.System, AppearanceChoice.Light, AppearanceChoice.Dark };

    /// <summary>The menu title of <paramref name="choice"/>.</summary>
    public static string DisplayName(AppearanceChoice choice) => choice.ToString();

    /// <summary>
    /// The chosen appearance; System when nothing, or nothing readable, is stored. Setting
    /// persists and applies: a stored choice that showed only on relaunch would read as a
    /// broken menu.
    /// </summary>
    public static AppearanceChoice Choice
    {
        get => ShellState.Appearance switch
        {
            "light" => AppearanceChoice.Light,
            "dark" => AppearanceChoice.Dark,
            _ => AppearanceChoice.System,
        };
        set
        {
            ShellState.Appearance = value.ToString().ToLowerInvariant();
            Apply();
        }
    }

    /// <summary>
    /// Pins the app to the stored choice, or releases it to follow the system. Called once at
    /// launch and again by the setter; while the choice is System, a change of the system's
    /// appearance repaints the tokens too.
    /// </summary>
    public static void Apply()
    {
        if (Application.Current is not { } app) return;
        if (!ReferenceEquals(_followed, app))
        {
            _followed = app;
            app.ActualThemeVariantChanged += (_, _) =>
            {
                if (Choice == AppearanceChoice.System) ThemeTokens.Apply(IsDark(app));
            };
        }

        app.RequestedThemeVariant = Choice switch
        {
            AppearanceChoice.Light => ThemeVariant.Light,
            AppearanceChoice.Dark => ThemeVariant.Dark,
            _ => ThemeVariant.Default,
        };
        ThemeTokens.Apply(IsDark(app));
    }

    private static bool IsDark(Application app) => app.ActualThemeVariant == ThemeVariant.Dark;
}
