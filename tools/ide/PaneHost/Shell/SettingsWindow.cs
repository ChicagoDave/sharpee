// The app's Settings window (parity row 4; ⌘, on macOS): author-level preferences. It holds
// the macOS head's one section, the launch preference "Reopen last story at launch"
// (David, 2026-08-09). Per-project options are not here.
//
// ONE WINDOW FOR THE WHOLE APP. Choosing Settings again brings the open one forward and
// refreshes its controls from the store, as SettingsWindowController.shared.show() does.
//
// Public interface: SettingsWindow.ShowShared, SettingsWindow.ReopenLastStory,
// SettingsWindow.ReopenLastStoryId.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using Avalonia;
using Avalonia.Automation;
using Avalonia.Controls;
using Avalonia.Media;
using PaneHost.Theme;

namespace PaneHost.Shell;

/// <summary>The Settings window: one checkbox, written to <see cref="ShellState"/> as it changes.</summary>
public sealed class SettingsWindow : Window
{
    /// <summary>The checkbox's automation id, its stable handle for tests and assistive tools.</summary>
    public const string ReopenLastStoryId = "settings.reopen-last-story";

    private static SettingsWindow? _shared;
    private bool _refreshing;

    /// <summary>The "Reopen last story at launch" checkbox.</summary>
    public CheckBox ReopenLastStory { get; } = new()
    {
        Content = "Reopen last story at launch",
        FontSize = 13,
    };

    /// <summary>
    /// Shows the app's one Settings window, bringing the open one forward if there is one,
    /// with every control read from its stored preference.
    /// </summary>
    /// <returns>The Settings window shown.</returns>
    public static SettingsWindow ShowShared()
    {
        if (_shared is { } open)
        {
            open.Refresh();
            open.Activate();
            return open;
        }
        var settings = new SettingsWindow();
        settings.Closed += (_, _) => _shared = null;
        _shared = settings;
        settings.Show();
        return settings;
    }

    private SettingsWindow()
    {
        Title = "Settings";
        Width = 460;
        SizeToContent = SizeToContent.Height;
        CanResize = false;
        WindowStartupLocation = WindowStartupLocation.CenterScreen;
        Background = ThemeTokens.EditorBackground;

        ReopenLastStory.Foreground = ThemeTokens.Foreground;
        AutomationProperties.SetAutomationId(ReopenLastStory, ReopenLastStoryId);
        Refresh();
        ReopenLastStory.IsCheckedChanged += (_, _) =>
        {
            if (!_refreshing) ShellState.ReopenLastStory = ReopenLastStory.IsChecked == true;
        };

        Content = new StackPanel
        {
            Margin = new Thickness(20),
            Spacing = 8,
            Children =
            {
                ReopenLastStory,
                new TextBlock
                {
                    Text = "Skips the launch page and opens the story you last had open. "
                           + "Pane layout, window size, and tab choices are remembered automatically.",
                    FontSize = 11,
                    Foreground = ThemeTokens.ForegroundDim,
                    TextWrapping = TextWrapping.Wrap,
                    Margin = new Thickness(18, 0, 0, 0),
                },
            },
        };
    }

    /// <summary>Sets the checkbox from the stored preference without writing it back.</summary>
    private void Refresh()
    {
        _refreshing = true;
        try { ReopenLastStory.IsChecked = ShellState.ReopenLastStory; }
        finally { _refreshing = false; }
    }
}
