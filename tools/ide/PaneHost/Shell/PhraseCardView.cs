// The card under a line: what the phrase name clicked there stands for. For each phrase it
// shows the line its name is written on, as the author wrote it (so a condition, a claim or a
// strategy word is in the author's words), the texts, the things that have their own text
// under the name, and a button that goes to the text (David, 2026-12-17: D-4, D-6). A phrase
// with one text can be changed here: ENTER or "Keep" asks the shell for the change
// (D-5, D-20). Several texts are read-only.
//
// The window decides what the card shows, where it goes, when it closes, and makes the change
// to the source (ShellWindow.Phrases.cs).
//
// Public interface: PhraseCardView.Load, Say, Lines, Boxes, KeepButtons, GoButtons,
// KeepRequested, GoRequested; PhraseCardSection.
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
    private readonly List<PhraseTextBox> _boxes = new();
    private readonly List<Button> _keeps = new();
    private readonly List<Button> _buttons = new();
    private TextBlock? _message;

    /// <summary>Raised with a section's phrase and the text typed for it.</summary>
    public event Action<PhraseRow, string>? KeepRequested;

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

    /// <summary>The boxes of the texts that can be changed here.</summary>
    public IReadOnlyList<PhraseTextBox> Boxes => _boxes;

    /// <summary>The "Keep" buttons, one per box.</summary>
    public IReadOnlyList<Button> KeepButtons => _keeps;

    /// <summary>The "Go to the text" buttons, one per section.</summary>
    public IReadOnlyList<Button> GoButtons => _buttons;

    /// <summary>Shows the sections, replacing whatever the card showed.</summary>
    /// <param name="sections">One per phrase the clicked name stands for.</param>
    public void Load(IReadOnlyList<PhraseCardSection> sections)
    {
        _body.Children.Clear();
        _lines.Clear();
        _boxes.Clear();
        _keeps.Clear();
        _buttons.Clear();
        _message = null;
        Background = ThemeTokens.PlayBackground;
        BorderBrush = ThemeTokens.Border;
        var size = FontPreference.PanelSize;

        foreach (var section in sections)
        {
            Add(section.Heading, size - 1, ThemeTokens.ForegroundDim, FontPreference.PanelMonoFamily);
            if (section.Where is { } where) Add(where, size - 1, ThemeTokens.ForegroundFaint, FontPreference.PanelFamily);

            var texts = section.Row.Texts;
            var verbatim = section.Row.Entry.Verbatim == true;
            var family = verbatim ? FontPreference.PanelMonoFamily : FontPreference.PanelFamily;
            var row = section.Row;
            PhraseTextBox? box = null;
            Button? keep = null;
            if (texts.Count == 1)
            {
                var shown = PhraseText.ForEditing(texts[0], verbatim);
                _lines.Add(shown);
                box = new PhraseTextBox
                {
                    Text = shown, FontSize = size, FontFamily = family,
                    TextWrapping = verbatim ? TextWrapping.NoWrap : TextWrapping.Wrap,
                };
                var typed = box;
                box.KeepRequested += () => KeepRequested?.Invoke(row, typed.Text ?? "");
                keep = new Button { Content = "Keep", FontSize = size - 1, Padding = new Thickness(8, 1) };
                keep.Click += (_, _) => KeepRequested?.Invoke(row, typed.Text ?? "");
                _boxes.Add(box);
                _keeps.Add(keep);
                _body.Children.Add(box);
            }
            else
            {
                for (var i = 0; i < texts.Count; i++)
                {
                    if (i > 0) Add("or", size - 1, ThemeTokens.ForegroundFaint, FontPreference.PanelFamily);
                    Add(texts[i], size, ThemeTokens.Foreground, family,
                        verbatim ? TextWrapping.NoWrap : TextWrapping.Wrap);
                }
            }

            if (row.ThingsWithOwnText.Count > 0)
                Add($"Its own text on: {string.Join(", ", row.ThingsWithOwnText)}",
                    size - 1, ThemeTokens.ForegroundDim, FontPreference.PanelFamily);

            var go = new Button { Content = "Go to the text", FontSize = size - 1, Padding = new Thickness(8, 1) };
            go.Click += (_, _) => GoRequested?.Invoke(row);
            _buttons.Add(go);

            var buttons = new StackPanel
            {
                Orientation = Orientation.Horizontal, Spacing = 6, HorizontalAlignment = HorizontalAlignment.Left,
            };
            if (keep is not null) buttons.Children.Add(keep);
            buttons.Children.Add(go);
            _body.Children.Add(buttons);
        }
    }

    /// <summary>Says why a change was not made, under the sections.</summary>
    public void Say(string why)
    {
        if (_message is null)
        {
            _message = new TextBlock
            {
                FontSize = FontPreference.PanelSize - 1, FontFamily = FontPreference.PanelFamily,
                Foreground = ThemeTokens.Foreground, TextWrapping = TextWrapping.Wrap,
            };
            _body.Children.Add(_message);
        }
        _message.Text = why;
        _lines.Add(why);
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
