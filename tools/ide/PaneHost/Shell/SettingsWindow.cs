// The app's Settings window (parity row 4; ⌘, on macOS): author-level preferences. Two
// sections: the launch preference "Reopen last story at launch" (David, 2026-08-09), and the
// new-stories folder the Create Story sheet starts in (David, 2026-12-15). Per-project
// options are not here.
//
// ONE WINDOW FOR THE WHOLE APP. Choosing Settings again brings the open one forward and
// refreshes its controls from the store, as SettingsWindowController.shared.show() does.
//
// Public interface: SettingsWindow.ShowShared, ReopenLastStory, StoriesFolder,
// ChooseStoriesFolder, UseDocuments, PickFolder, and the automation ids.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using Avalonia;
using Avalonia.Automation;
using Avalonia.Controls;
using Avalonia.Media;
using Avalonia.Platform.Storage;
using PaneHost.Theme;

namespace PaneHost.Shell;

/// <summary>The Settings window: each control is written to <see cref="ShellState"/> as it changes.</summary>
public sealed class SettingsWindow : Window
{
    /// <summary>The checkbox's automation id, its stable handle for tests and assistive tools.</summary>
    public const string ReopenLastStoryId = "settings.reopen-last-story";

    /// <summary>The new-stories folder field's automation id.</summary>
    public const string StoriesFolderId = "settings.stories-folder";

    /// <summary>The new-stories folder's Choose… button's automation id.</summary>
    public const string ChooseStoriesFolderId = "settings.stories-folder.choose";

    /// <summary>The Use Documents button's automation id.</summary>
    public const string UseDocumentsId = "settings.stories-folder.use-documents";

    private static SettingsWindow? _shared;
    private bool _refreshing;

    /// <summary>The "Reopen last story at launch" checkbox.</summary>
    public CheckBox ReopenLastStory { get; } = new()
    {
        Content = "Reopen last story at launch",
        FontSize = 13,
    };

    /// <summary>
    /// The folder new stories start in, shown with the home directory written `~`. Read-only:
    /// it is changed with <see cref="ChooseStoriesFolder"/> and <see cref="UseDocuments"/>.
    /// </summary>
    public TextBox StoriesFolder { get; } = new() { IsReadOnly = true, FontSize = 13 };

    /// <summary>Picks the folder new stories start in.</summary>
    public Button ChooseStoriesFolder { get; } = new() { Content = "Choose…", Padding = new Thickness(14, 3), Margin = new Thickness(8, 0, 0, 0) };

    /// <summary>Goes back to the Documents folder; disabled while no folder is chosen.</summary>
    public Button UseDocuments { get; } = new() { Content = "Use Documents", Padding = new Thickness(14, 3), Margin = new Thickness(8, 0, 0, 0) };

    /// <summary>
    /// Choose…'s folder dialog: returns the picked folder, or null when backed out of. The
    /// platform's folder picker by default; a test supplies the answer, there being no
    /// headless folder dialog.
    /// </summary>
    internal Func<Task<string?>> PickFolder { get; set; }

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
        Width = 520;
        SizeToContent = SizeToContent.Height;
        CanResize = false;
        WindowStartupLocation = WindowStartupLocation.CenterScreen;
        Background = ThemeTokens.EditorBackground;
        PickFolder = PickFolderWithPlatformDialogAsync;

        ReopenLastStory.Foreground = ThemeTokens.Foreground;
        AutomationProperties.SetAutomationId(ReopenLastStory, ReopenLastStoryId);
        AutomationProperties.SetAutomationId(StoriesFolder, StoriesFolderId);
        AutomationProperties.SetName(StoriesFolder, "New stories folder");
        AutomationProperties.SetAutomationId(ChooseStoriesFolder, ChooseStoriesFolderId);
        AutomationProperties.SetAutomationId(UseDocuments, UseDocumentsId);
        Refresh();
        ReopenLastStory.IsCheckedChanged += (_, _) =>
        {
            if (!_refreshing) ShellState.ReopenLastStory = ReopenLastStory.IsChecked == true;
        };
        ChooseStoriesFolder.Click += async (_, _) => await ChooseStoriesFolderAsync();
        UseDocuments.Click += (_, _) =>
        {
            StoriesFolderPreference.UseDocuments();
            Refresh();
        };

        var folderRow = new DockPanel();
        DockPanel.SetDock(UseDocuments, Dock.Right);
        DockPanel.SetDock(ChooseStoriesFolder, Dock.Right);
        folderRow.Children.Add(UseDocuments);
        folderRow.Children.Add(ChooseStoriesFolder);
        folderRow.Children.Add(StoriesFolder);

        Content = new StackPanel
        {
            Margin = new Thickness(20),
            Spacing = 8,
            Children =
            {
                ReopenLastStory,
                Hint("Skips the launch page and opens the story you last had open. "
                     + "Pane layout, window size, and tab choices are remembered automatically."),
                new TextBlock
                {
                    Text = "New stories folder",
                    FontSize = 13,
                    Foreground = ThemeTokens.Foreground,
                    Margin = new Thickness(0, 10, 0, 0),
                },
                folderRow,
                Hint("Where Create Story starts. Each new story gets its own folder inside this one, "
                     + "and you can still put any one story somewhere else when you create it."),
            },
        };
    }

    private static TextBlock Hint(string text) => new()
    {
        Text = text,
        FontSize = 11,
        Foreground = ThemeTokens.ForegroundDim,
        TextWrapping = TextWrapping.Wrap,
        Margin = new Thickness(18, 0, 0, 0),
    };

    /// <summary>Asks for a folder and stores it as where new stories start; backing out changes nothing.</summary>
    private async Task ChooseStoriesFolderAsync()
    {
        if (await PickFolder() is not { } folder) return;
        StoriesFolderPreference.Choose(folder);
        Refresh();
    }

    private async Task<string?> PickFolderWithPlatformDialogAsync()
    {
        var picked = await StorageProvider.OpenFolderPickerAsync(new FolderPickerOpenOptions
        {
            Title = "Choose the folder to keep new stories in",
            AllowMultiple = false,
        });
        return picked.Count > 0 ? picked[0].TryGetLocalPath() : null;
    }

    /// <summary>Sets every control from its stored preference without writing any back.</summary>
    private void Refresh()
    {
        _refreshing = true;
        try
        {
            ReopenLastStory.IsChecked = ShellState.ReopenLastStory;
            StoriesFolder.Text = HomePath.Abbreviate(StoriesFolderPreference.Folder);
            UseDocuments.IsEnabled = StoriesFolderPreference.Chosen is not null;
        }
        finally { _refreshing = false; }
    }
}
