// The card under a line: what the phrase name clicked there stands for. Read-only. For each
// phrase it shows the line its name is written on, as the author wrote it (so a condition, a
// claim or a strategy word is in the author's words), the texts, the things that have their
// own text under the name, and a button that goes to the text (David, 2026-12-17: D-4, D-6).
//
// It draws what it is handed and decides nothing: the shell composes the sections, places the
// card and closes it (ShellWindow.Phrases.cs).
//
// Public interface: PhraseCardView.Load, Lines, GoButtons, GoRequested; PhraseCardSection.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using Avalonia;
using Avalonia.Controls;
using Avalonia.Layout;
using Avalonia.Media;
using PaneHost.Theme;

namespace PaneHost.Shell;

/// <summary>What the card shows for one phrase.</summary>
/// <param name="Row">The phrase.</param>
/// <param name="Heading">The line its name is written on, trimmed; the name when that line cannot be read.</param>
/// <param name="Where">Whose text it is when not the story-wide phrase: a thing, a phrasebook, a locale, a file.</param>
internal sealed record PhraseCardSection(PhraseRow Row, string Heading, string? Where);

/// <summary>The card itself.</summary>
internal sealed class PhraseCardView : Border
{
    private readonly StackPanel _body = new() { Spacing = 4 };
    private readonly List<string> _lines = new();
    private readonly List<Button> _buttons = new();

    /// <summary>Raised with a section's phrase when its button is pressed.</summary>
    public event Action<PhraseRow>? GoRequested;

    public PhraseCardView()
    {
        BorderThickness = new Thickness(1);
        CornerRadius = new CornerRadius(6);
        Padding = new Thickness(10, 8);
        Child = new ScrollViewer { Content = _body };
    }

    /// <summary>Every line of text the card shows, in order.</summary>
    public IReadOnlyList<string> Lines => _lines;

    /// <summary>The "Go to the text" buttons, one per section.</summary>
    public IReadOnlyList<Button> GoButtons => _buttons;

    /// <summary>Shows the sections, replacing whatever the card showed.</summary>
    /// <param name="sections">One per phrase the clicked name stands for.</param>
    public void Load(IReadOnlyList<PhraseCardSection> sections)
    {
        _body.Children.Clear();
        _lines.Clear();
        _buttons.Clear();
        Background = ThemeTokens.PlayBackground;
        BorderBrush = ThemeTokens.Border;
        var size = FontPreference.PanelSize;

        foreach (var section in sections)
        {
            Add(section.Heading, size - 1, ThemeTokens.ForegroundDim, FontPreference.PanelMonoFamily);
            if (section.Where is { } where) Add(where, size - 1, ThemeTokens.ForegroundFaint, FontPreference.PanelFamily);

            var texts = section.Row.Texts;
            var verbatim = section.Row.Entry.Verbatim == true;
            for (var i = 0; i < texts.Count; i++)
            {
                if (i > 0) Add("or", size - 1, ThemeTokens.ForegroundFaint, FontPreference.PanelFamily);
                Add(texts[i], size, ThemeTokens.Foreground,
                    verbatim ? FontPreference.PanelMonoFamily : FontPreference.PanelFamily,
                    verbatim ? TextWrapping.NoWrap : TextWrapping.Wrap);
            }

            if (section.Row.ThingsWithOwnText.Count > 0)
                Add($"Its own text on: {string.Join(", ", section.Row.ThingsWithOwnText)}",
                    size - 1, ThemeTokens.ForegroundDim, FontPreference.PanelFamily);

            var go = new Button
            {
                Content = "Go to the text", FontSize = size - 1, Padding = new Thickness(8, 1),
                HorizontalAlignment = HorizontalAlignment.Left,
            };
            var row = section.Row;
            go.Click += (_, _) => GoRequested?.Invoke(row);
            _buttons.Add(go);
            _body.Children.Add(go);
        }
    }

    private void Add(string text, double size, IBrush ink, FontFamily family, TextWrapping wrapping = TextWrapping.Wrap)
    {
        _lines.Add(text);
        _body.Children.Add(new TextBlock
        {
            Text = text, FontSize = size, Foreground = ink, FontFamily = family, TextWrapping = wrapping,
        });
    }
}
