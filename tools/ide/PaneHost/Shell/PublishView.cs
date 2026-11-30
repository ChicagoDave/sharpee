// The right panel's Publish tab (ADR-284): the finish line for a story. A button that asks
// where the zip goes, the toolchain's own output streamed underneath, and on success the
// artifact's name and size with Reveal.
//
// Deliberately thin, as in the macOS head (SharpeeIDE/Publish/PublishView.swift): the
// preconditions are `sharpee publish`'s to check and report in the output; a second check
// here is the drift ADR-284 D1 exists to prevent. The wording is the macOS head's, the menu
// checkbox and its note included (ADR-290 D6). Reveal reads "Reveal in Finder" on macOS, as
// the macOS head's does, and "Show in Explorer" on Windows, which has no Finder.
//
// Public interface: PublishView (SetStory, Begin, Append, Finish, IncludeMenu, IsRunning,
// CanPublish, ProducedZip, ResultText, Output, CanReveal, PublishRequested, CancelRequested,
// RevealRequested, RequestPublish, RequestReveal).
// Owner context: tools/ide — the Avalonia desktop head's shell (right panel).

using Avalonia;
using Avalonia.Controls;
using Avalonia.Layout;
using Avalonia.Media;
using PaneHost.Theme;

namespace PaneHost.Shell;

/// <summary>The Publish tab.</summary>
public sealed class PublishView : Grid
{
    /// <summary>The story label with nothing open.</summary>
    public const string NoStoryText = "No story open";

    /// <summary>The result line after a failed run.</summary>
    public const string FailedText = "Publish failed — see the output above.";

    private readonly TextBlock _story = new() { Text = NoStoryText, FontSize = 12, FontWeight = FontWeight.Medium };
    private readonly TextBlock _blurb = new()
    {
        Text = "Builds a self-contained browser version of the story and zips it. "
               + "Unzip anywhere and open index.html, or upload the zip to itch.io.",
        FontSize = 11, TextWrapping = TextWrapping.Wrap,
    };
    private readonly CheckBox _menu = new()
    {
        Content = "Include the in-page menu (Save, Restore, Restart, Quit)", FontSize = 11, IsChecked = true,
    };
    private readonly TextBlock _menuNote = new()
    {
        Text = "Off: the page has no Save, Restore, Restart or Quit unless your own page supplies them.",
        FontSize = 11, TextWrapping = TextWrapping.Wrap,
    };
    private readonly Button _publish = new() { Content = "Publish…", FontSize = 11, IsEnabled = false, IsDefault = true };
    private readonly Button _cancel = new() { Content = "Cancel", FontSize = 11, IsVisible = false };
    private readonly Button _reveal = new() { Content = RevealTitle, FontSize = 11, IsVisible = false };

    /// <summary>The Reveal button's title: the macOS head's on macOS, the file manager's own name on Windows.</summary>
    public static string RevealTitle => OperatingSystem.IsWindows() ? "Show in Explorer" : "Reveal in Finder";
    private readonly TextBlock _result = new() { FontSize = 11, VerticalAlignment = VerticalAlignment.Center, TextTrimming = TextTrimming.CharacterEllipsis };
    private readonly TextBox _output = new()
    {
        IsReadOnly = true, AcceptsReturn = true, TextWrapping = TextWrapping.Wrap, BorderThickness = new Thickness(0),
        FontFamily = new FontFamily("Menlo, Consolas, monospace"), FontSize = 11,
    };
    private bool _hasStory;

    /// <summary>The author asked to publish; the window owns the save dialog.</summary>
    public event Action? PublishRequested;

    /// <summary>The author asked to cancel the run.</summary>
    public event Action? CancelRequested;

    /// <summary>The author asked to see the artifact, with its path.</summary>
    public event Action<string>? RevealRequested;

    /// <summary>Whether the next publish keeps the in-page menu.</summary>
    public bool IncludeMenu
    {
        get => _menu.IsChecked == true;
        set => _menu.IsChecked = value;
    }

    /// <summary>True between <see cref="Begin"/> and <see cref="Finish"/>.</summary>
    public bool IsRunning { get; private set; }

    /// <summary>Whether the Publish button is offered: a story is open and no run is going.</summary>
    public bool CanPublish => _publish.IsVisible && _publish.IsEnabled;

    /// <summary>Whether Reveal is offered.</summary>
    public bool CanReveal => _reveal.IsVisible;

    /// <summary>The artifact the last run produced, or null.</summary>
    public string? ProducedZip { get; private set; }

    /// <summary>The result line: the zip's name and size, the failure line, or empty.</summary>
    public string ResultText => _result.Text ?? string.Empty;

    /// <summary>The streamed output so far.</summary>
    public string Output => _output.Text ?? string.Empty;

    /// <summary>Builds the tab, Publish disabled until a story is open.</summary>
    public PublishView()
    {
        var buttons = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 8 };
        buttons.Children.Add(_publish);
        buttons.Children.Add(_cancel);
        buttons.Children.Add(_reveal);
        buttons.Children.Add(_result);

        var top = new StackPanel { Spacing = 10, Margin = new Thickness(14, 14, 14, 10) };
        top.Children.Add(_story);
        top.Children.Add(_blurb);
        top.Children.Add(_menu);
        top.Children.Add(_menuNote);
        top.Children.Add(buttons);

        RowDefinitions = new RowDefinitions("Auto,*");
        Children.Add(top);
        var scroll = new ScrollViewer { Content = _output, Margin = new Thickness(14, 0, 14, 14) };
        SetRow(scroll, 1);
        Children.Add(scroll);

        _publish.Click += (_, _) => RequestPublish();
        _cancel.Click += (_, _) => CancelRequested?.Invoke();
        _reveal.Click += (_, _) => RequestReveal();
        Paint();
        ThemeTokens.Changed += Paint;
    }

    /// <summary>The story Publish would act on, or null when none is open — which disables it.</summary>
    /// <param name="storyFile">The open story's file, or null.</param>
    public void SetStory(string? storyFile)
    {
        _hasStory = storyFile is not null;
        _story.Text = storyFile is null ? NoStoryText : Path.GetFileName(storyFile);
        _publish.IsEnabled = _hasStory && !IsRunning;
    }

    /// <summary>A run started: clears the last result and swaps Publish for Cancel.</summary>
    public void Begin()
    {
        IsRunning = true;
        ProducedZip = null;
        _output.Text = string.Empty;
        _result.Text = string.Empty;
        _reveal.IsVisible = false;
        _publish.IsVisible = false;
        _cancel.IsVisible = true;
    }

    /// <summary>Appends one line of the toolchain's output, following the tail.</summary>
    /// <param name="line">The line, without its newline.</param>
    public void Append(string line)
    {
        _output.Text = (_output.Text ?? string.Empty) + line + "\n";
        _output.CaretIndex = _output.Text.Length;
    }

    /// <summary>
    /// The run ended. On success the artifact is offered with its size; on failure the
    /// output above is the explanation and nothing is invented.
    /// </summary>
    /// <param name="succeeded">Whether the run produced its zip.</param>
    /// <param name="zip">The zip's path on success.</param>
    public void Finish(bool succeeded, string? zip)
    {
        IsRunning = false;
        _publish.IsVisible = true;
        _publish.IsEnabled = _hasStory;
        _cancel.IsVisible = false;
        ProducedZip = succeeded ? zip : null;

        if (succeeded && zip is not null)
        {
            var size = File.Exists(zip) ? $" ({new FileInfo(zip).Length / 1_048_576.0:0.0} MB)" : string.Empty;
            _result.Text = Path.GetFileName(zip) + size;
            _reveal.IsVisible = true;
        }
        else
        {
            _result.Text = FailedText;
            _reveal.IsVisible = false;
        }
    }

    /// <summary>The Publish button's action; does nothing while it is not offered.</summary>
    public void RequestPublish()
    {
        if (CanPublish) PublishRequested?.Invoke();
    }

    /// <summary>The Reveal button's action; does nothing while there is no artifact to show.</summary>
    public void RequestReveal()
    {
        if (CanReveal && ProducedZip is { } zip) RevealRequested?.Invoke(zip);
    }

    private void Paint()
    {
        Background = ThemeTokens.EditorBackground;
        _story.Foreground = ThemeTokens.Foreground;
        _blurb.Foreground = ThemeTokens.ForegroundDim;
        _menuNote.Foreground = ThemeTokens.ForegroundDim;
        _result.Foreground = ThemeTokens.ForegroundDim;
        _output.Foreground = ThemeTokens.ForegroundDim;
        _output.Background = Brushes.Transparent;
    }
}
