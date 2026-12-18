// The control at the top of a Phrases grid row that has several texts (issue 932; David,
// 2026-12-18: D-18): a button showing the Chord word for how the texts are given out, with
// what the word does in plain words beside it. The button opens a menu of Chord's five words,
// each with its plain words, and the word in use is ticked.
//
// The picker changes nothing. It says which word was picked, and shows the word it was told
// to show, so a pick that is refused or waits for an answer leaves the old word in view.
//
// Public interface: PhraseStrategyPicker (Shown, Word, Says, Choices, Show, Picked).
// Owner context: tools/ide — the Avalonia desktop head's shell.

using Avalonia;
using Avalonia.Automation;
using Avalonia.Controls;
using Avalonia.Layout;
using Avalonia.Media;
using PaneHost.Protocol;
using PaneHost.Theme;

namespace PaneHost.Shell;

/// <summary>The word button, its menu, and the plain words beside it.</summary>
internal sealed class PhraseStrategyPicker : StackPanel
{
    private readonly TextBlock _says;

    /// <summary>Raised with the word the author picked in the menu, the one in use included.</summary>
    public event Action<ComposeStoryIRPhraseStrategy>? Picked;

    /// <summary>Makes the picker showing one word.</summary>
    /// <param name="shown">The word in use.</param>
    /// <param name="size">The panel's font size.</param>
    public PhraseStrategyPicker(ComposeStoryIRPhraseStrategy shown, double size)
    {
        Orientation = Orientation.Horizontal;
        Spacing = 8;

        Word = new Button
        {
            FontSize = size - 1, Padding = new Thickness(8, 1), CornerRadius = new CornerRadius(9),
            VerticalAlignment = VerticalAlignment.Center,
        };
        _says = new TextBlock
        {
            FontSize = size - 1, Foreground = ThemeTokens.ForegroundDim, FontFamily = FontPreference.PanelFamily,
            VerticalAlignment = VerticalAlignment.Center, TextWrapping = TextWrapping.Wrap,
        };

        var choices = new List<MenuItem>();
        foreach (var strategy in PhraseStrategies.All)
        {
            var item = new MenuItem
            {
                Header = $"{PhraseStrategies.Word(strategy)}: {PhraseStrategies.Says(strategy)}",
                ToggleType = MenuItemToggleType.Radio,
                GroupName = "strategy",
                Tag = strategy,
            };
            item.Click += (_, _) =>
            {
                Picked?.Invoke(strategy);
                // The menu ticks what was clicked. The tick goes back to the word in use
                // until the story has the new one and the row is filled again.
                Show(Shown);
            };
            choices.Add(item);
        }
        Choices = choices;
        Word.Flyout = new MenuFlyout { ItemsSource = choices };

        Children.Add(Word);
        Children.Add(_says);
        Show(shown);
    }

    /// <summary>The word in use.</summary>
    public ComposeStoryIRPhraseStrategy Shown { get; private set; }

    /// <summary>The button that shows the word and opens the menu.</summary>
    public Button Word { get; }

    /// <summary>The plain words beside the button.</summary>
    public string Says => _says.Text ?? string.Empty;

    /// <summary>The menu's five items, in the order of <see cref="PhraseStrategies.All"/>; each one's Tag is its word.</summary>
    public IReadOnlyList<MenuItem> Choices { get; }

    /// <summary>Shows a word as the one in use: on the button, beside it, and ticked in the menu.</summary>
    public void Show(ComposeStoryIRPhraseStrategy strategy)
    {
        Shown = strategy;
        var word = PhraseStrategies.Word(strategy);
        Word.Content = word + " ▾";
        AutomationProperties.SetName(Word, $"How the texts are given out: {word}");
        _says.Text = PhraseStrategies.Says(strategy);
        foreach (var item in Choices) item.IsChecked = item.Tag is ComposeStoryIRPhraseStrategy its && its == strategy;
    }
}
