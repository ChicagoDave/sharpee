// The Create Story sheet (parity row 12): a title and a location, where the location
// defaults to `<root>/<title>` and follows the title until the author types a location of
// their own. Choose… picks the folder the story's own folder goes in: it replaces the root,
// and the location follows the title under it. Begun as a port of
// CreateStoryViewController.swift, whose Choose… took the pick as the story folder itself.
// It collects the request only: StoryScaffold does the writing, so a cancelled sheet has
// touched nothing on disk.
//
// Public interface: CreateStoryDialog(root), Request, AskAsync, Finished, IsMirroringLocation,
// PickFolder, TitleField, LocationField, CreateButton, and the automation ids.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using Avalonia;
using Avalonia.Automation;
using Avalonia.Controls;
using Avalonia.Layout;
using Avalonia.Media;
using Avalonia.Platform.Storage;
using PaneHost.Theme;

namespace PaneHost.Shell;

/// <summary>Asks for a new story's title and where to create it.</summary>
public sealed class CreateStoryDialog : Window
{
    /// <summary>What the author asked to create.</summary>
    /// <param name="Title">The title as typed, trimmed but unsanitised; it goes into the story source.</param>
    /// <param name="Directory">The folder to create the story in.</param>
    public sealed record Request(string Title, string Directory);

    /// <summary>The title field's automation id.</summary>
    public const string TitleFieldId = "createStory.title";

    /// <summary>The location field's automation id.</summary>
    public const string LocationFieldId = "createStory.location";

    /// <summary>The Choose… button's automation id.</summary>
    public const string ChooseId = "createStory.choose";

    /// <summary>The Create button's automation id.</summary>
    public const string CreateId = "createStory.create";

    /// <summary>The Cancel button's automation id.</summary>
    public const string CancelId = "createStory.cancel";

    private readonly StoryLocationMirror _mirror;
    private readonly TaskCompletionSource<Request?> _finished = new(TaskCreationOptions.RunContinuationsAsynchronously);

    /// <summary>
    /// What the sheet itself last wrote into the location field. A change notice for that
    /// text is the sheet's own and not the author's. It is compared and not flagged around
    /// the write, because the field raises its change notice after the write has returned.
    /// </summary>
    private string _sheetWroteLocation = string.Empty;

    /// <summary>The title field.</summary>
    public TextBox TitleField { get; } = new() { PlaceholderText = "My Adventure" };

    /// <summary>The location field.</summary>
    public TextBox LocationField { get; } = new();

    /// <summary>The Create button, disabled until there is a title.</summary>
    public Button CreateButton { get; } = new() { Content = "Create", IsDefault = true, IsEnabled = false, Padding = new Thickness(14, 3) };

    /// <summary>True while the location field still follows the title.</summary>
    public bool IsMirroringLocation => _mirror.IsMirroring;

    /// <summary>
    /// Completes once: with the request, or with null when the author cancelled or the
    /// sheet was closed.
    /// </summary>
    public Task<Request?> Finished => _finished.Task;

    /// <summary>
    /// Choose…'s folder dialog: returns the picked folder, or null when backed out of. The
    /// platform's folder picker by default; a test supplies the answer, there being no
    /// headless folder dialog.
    /// </summary>
    internal Func<Task<string?>> PickFolder { get; set; }

    /// <summary>Builds the sheet.</summary>
    /// <param name="root">
    /// Where mirrored locations are rooted; null for <see cref="StoryHome.DefaultRoot"/>. Tests
    /// pass a scratch directory so no run proposes a path inside the developer's Documents.
    /// </param>
    public CreateStoryDialog(string? root = null)
    {
        _mirror = new StoryLocationMirror(root);
        PickFolder = PickFolderWithPlatformDialogAsync;

        Title = "Create Story";
        Width = 520;
        SizeToContent = SizeToContent.Height;
        CanResize = false;
        ShowInTaskbar = false;
        WindowStartupLocation = WindowStartupLocation.CenterOwner;
        Background = ThemeTokens.EditorBackground;

        AutomationProperties.SetAutomationId(TitleField, TitleFieldId);
        AutomationProperties.SetAutomationId(LocationField, LocationFieldId);
        AutomationProperties.SetAutomationId(CreateButton, CreateId);
        WriteLocation(_mirror.Root);

        TitleField.TextChanged += (_, _) => TitleChanged();
        // Only an edit the author made stops mirroring; the sheet's own write does not.
        LocationField.TextChanged += (_, _) =>
        {
            if ((LocationField.Text ?? string.Empty) != _sheetWroteLocation) _mirror.AuthorEditedLocation();
        };

        var choose = new Button { Content = "Choose…", Padding = new Thickness(14, 3), Margin = new Thickness(8, 0, 0, 0) };
        AutomationProperties.SetAutomationId(choose, ChooseId);
        choose.Click += async (_, _) => await ChooseAsync();

        var cancel = new Button { Content = "Cancel", IsCancel = true, Padding = new Thickness(14, 3) };
        AutomationProperties.SetAutomationId(cancel, CancelId);
        cancel.Click += (_, _) => Finish(null);
        CreateButton.Click += (_, _) => Create();

        var locationRow = new DockPanel();
        DockPanel.SetDock(choose, Dock.Right);
        locationRow.Children.Add(choose);
        locationRow.Children.Add(LocationField);

        var grid = new Grid
        {
            ColumnDefinitions = new ColumnDefinitions("Auto,*"),
            RowDefinitions = new RowDefinitions("Auto,Auto"),
        };
        void Place(Control control, int row, int column)
        {
            Grid.SetRow(control, row);
            Grid.SetColumn(control, column);
            if (row > 0) control.Margin = new Thickness(control.Margin.Left, 10, control.Margin.Right, 0);
            grid.Children.Add(control);
        }
        Place(Label("Title:"), 0, 0);
        Place(TitleField, 0, 1);
        Place(Label("Location:"), 1, 0);
        Place(locationRow, 1, 1);

        Content = new StackPanel
        {
            Margin = new Thickness(24, 24, 24, 20),
            Spacing = 14,
            Children =
            {
                new TextBlock { Text = "Create Story", FontSize = 15, FontWeight = FontWeight.SemiBold, Foreground = ThemeTokens.Foreground },
                grid,
                new TextBlock
                {
                    Text = "A new folder for the story is created at this location; Choose… picks the "
                           + "folder it goes in. Keep stories wherever you like — the app does not "
                           + "require a folder of its own.",
                    FontSize = 11,
                    Foreground = ThemeTokens.ForegroundDim,
                    TextWrapping = TextWrapping.Wrap,
                },
                new StackPanel
                {
                    Orientation = Orientation.Horizontal,
                    HorizontalAlignment = HorizontalAlignment.Right,
                    Spacing = 10,
                    Children = { cancel, CreateButton },
                },
            },
        };

        Opened += (_, _) => TitleField.Focus();
        Closed += (_, _) => _finished.TrySetResult(null);
    }

    /// <summary>Shows the sheet over <paramref name="owner"/> and waits for the author.</summary>
    /// <param name="owner">The window the sheet belongs to.</param>
    /// <returns>The request, or null when cancelled.</returns>
    public async Task<Request?> AskAsync(Window owner)
    {
        await ShowDialog(owner);
        return await Finished;
    }

    private static TextBlock Label(string text) => new()
    {
        Text = text,
        FontSize = 12,
        Foreground = ThemeTokens.Foreground,
        HorizontalAlignment = HorizontalAlignment.Right,
        VerticalAlignment = VerticalAlignment.Center,
        Margin = new Thickness(0, 0, 8, 0),
    };

    private string TrimmedTitle => (TitleField.Text ?? string.Empty).Trim();

    private void TitleChanged()
    {
        CreateButton.IsEnabled = TrimmedTitle.Length > 0;
        MirrorTitleIntoLocation();
    }

    /// <summary>
    /// Writes the location the title asks for, under the mirror's root, unless the author
    /// has typed a location of their own.
    /// </summary>
    private void MirrorTitleIntoLocation()
    {
        if (!_mirror.IsMirroring) return;
        // An empty title shows the bare root: proposing `<root>/My Story` before the author
        // has named anything reads as a story they did not ask for. The fallback name is
        // for a title that sanitises away, not for no title.
        var location = TrimmedTitle.Length > 0 ? _mirror.MirroredLocation(TitleField.Text ?? string.Empty) : null;
        WriteLocation(location ?? _mirror.Root);
    }

    private void WriteLocation(string path)
    {
        _sheetWroteLocation = HomePath.Abbreviate(path);
        LocationField.Text = _sheetWroteLocation;
    }

    private async Task ChooseAsync()
    {
        if (await PickFolder() is not { } folder) return;
        // The picked folder is where the story's own folder goes, not the story folder: an
        // author's stories folder already holds stories, and writing into it would be
        // refused as occupied. The location follows the title again, under the pick.
        _mirror.ChooseRoot(folder);
        MirrorTitleIntoLocation();
    }

    private async Task<string?> PickFolderWithPlatformDialogAsync()
    {
        var picked = await StorageProvider.OpenFolderPickerAsync(new FolderPickerOpenOptions
        {
            Title = "Choose the folder to keep the story in",
            AllowMultiple = false,
        });
        return picked.Count > 0 ? picked[0].TryGetLocalPath() : null;
    }

    /// <summary>
    /// The location field as a folder, `~` written out; the mirrored default when the
    /// author has emptied the field.
    /// </summary>
    private string ChosenDirectory
    {
        get
        {
            var text = (LocationField.Text ?? string.Empty).Trim();
            return text.Length == 0
                ? Path.Combine(_mirror.Root, StoryLocationMirror.FolderName(TrimmedTitle))
                : Path.GetFullPath(HomePath.Expand(text));
        }
    }

    private void Create()
    {
        var title = TrimmedTitle;
        if (title.Length == 0) return;
        Finish(new Request(title, ChosenDirectory));
    }

    private void Finish(Request? request)
    {
        if (!_finished.TrySetResult(request)) return;
        Close();
    }
}
