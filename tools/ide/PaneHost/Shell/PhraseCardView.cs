// The card under a line: what the phrase name clicked there stands for. For each phrase it
// shows the line its name is written on, as the author wrote it (so a condition, a claim or a
// strategy word is in the author's words), the texts, the things that have their own text
// under the name, and a button that goes to the text (David, 2026-12-17: D-4, D-6). A phrase
// with one text can be changed here: ENTER or "Keep" asks the shell for the change
// (D-5, D-20). Several texts are read-only.
//
// The same card is where a new phrase is written from the line that uses it (David,
// 2026-12-16: way 3): LoadNew shows a heading with the name the phrase will get, an empty box,
// "Keep" and "Cancel".
//
// The window decides what the card shows, where it goes, when it closes, and makes the change
// to the source (ShellWindow.Phrases.cs, ShellWindow.PhraseTypeAhead.cs).
//
// Public interface: PhraseCardView.Load, Say, Lines, Boxes, KeepButtons, GoButtons,
// KeepRequested, GoRequested; LoadNew, ShowNewName, NewBox, NewKeepButton, CancelButton,
// NewName, NewKeepRequested, NewTextChanged, CancelRequested; PhraseCardSection.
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

    /// <summary>The box a new phrase's text is typed in; null unless the card is for writing one.</summary>
    public PhraseTextBox? NewBox { get; private set; }

    /// <summary>The "Keep" button beside a new phrase's box; null unless the card is for writing one.</summary>
    public Button? NewKeepButton { get; private set; }

    /// <summary>The "Cancel" button of a new phrase; null unless the card is for writing one.</summary>
    public Button? CancelButton { get; private set; }

    /// <summary>The name the card says a new phrase will get; null when it has none yet.</summary>
    public string? NewName { get; private set; }

    /// <summary>Raised with the text typed for a new phrase, by ENTER or "Keep".</summary>
    public event Action<string>? NewKeepRequested;

    /// <summary>Raised with a new phrase's text each time it changes.</summary>
    public event Action<string>? NewTextChanged;

    /// <summary>Raised when "Cancel" is pressed.</summary>
    public event Action? CancelRequested;

    /// <summary>Empties the card.</summary>
    private void Reset()
    {
        _body.Children.Clear();
        _lines.Clear();
        _boxes.Clear();
        _keeps.Clear();
        _buttons.Clear();
        _message = null;
        _newName = null;
        (NewBox, NewKeepButton, CancelButton, NewName) = (null, null, null, null);
        Background = ThemeTokens.PlayBackground;
        BorderBrush = ThemeTokens.Border;
    }

    /// <summary>
    /// Shows the card for writing a new phrase (David, 2026-12-16: way 3): a heading with the
    /// name the phrase will get, an empty box for its text, "Keep" and "Cancel", and a line
    /// saying what ENTER and SHIFT-ENTER do. It replaces whatever the card showed.
    /// </summary>
    public void LoadNew()
    {
        Reset();
        var size = FontPreference.PanelSize;

        _lines.Add(NewHeading);
        _newName = new TextBlock
        {
            FontSize = size - 1, FontFamily = FontPreference.PanelMonoFamily, Foreground = ThemeTokens.ForegroundDim,
            VerticalAlignment = VerticalAlignment.Center,
        };
        _body.Children.Add(new StackPanel
        {
            Orientation = Orientation.Horizontal, Spacing = 10,
            Children =
            {
                new TextBlock
                {
                    Text = NewHeading, FontSize = size - 1, FontWeight = FontWeight.SemiBold,
                    FontFamily = FontPreference.PanelFamily, Foreground = ThemeTokens.Foreground,
                },
                _newName,
            },
        });

        var box = new PhraseTextBox { FontSize = size, FontFamily = FontPreference.PanelFamily, TextWrapping = TextWrapping.Wrap };
        box.KeepRequested += () => NewKeepRequested?.Invoke(box.Text ?? "");
        box.TextChanged += (_, _) => NewTextChanged?.Invoke(box.Text ?? "");
        NewBox = box;
        _body.Children.Add(box);

        NewKeepButton = new Button { Content = "Keep", FontSize = size - 1, Padding = new Thickness(8, 1) };
        NewKeepButton.Click += (_, _) => NewKeepRequested?.Invoke(box.Text ?? "");
        CancelButton = new Button { Content = "Cancel", FontSize = size - 1, Padding = new Thickness(8, 1) };
        CancelButton.Click += (_, _) => CancelRequested?.Invoke();
        _body.Children.Add(new StackPanel
        {
            Orientation = Orientation.Horizontal, Spacing = 6, HorizontalAlignment = HorizontalAlignment.Left,
            Children = { NewKeepButton, CancelButton },
        });

        Add(NewHint, size - 1, ThemeTokens.ForegroundDim, FontPreference.PanelFamily);
    }

    /// <summary>Says which name the new phrase will get, beside the heading; null when its text gives none yet.</summary>
    public void ShowNewName(string? name)
    {
        NewName = name;
        if (_newName is not null) _newName.Text = name ?? string.Empty;
    }

    /// <summary>The heading of the card when it is for writing a new phrase.</summary>
    public const string NewHeading = "New phrase";

    /// <summary>What the card says about the two keys while a new phrase is written.</summary>
    public const string NewHint = "Enter keeps it. Shift+Enter starts a new line.";

    private TextBlock? _newName;

    /// <summary>Shows the sections, replacing whatever the card showed.</summary>
    /// <param name="sections">One per phrase the clicked name stands for.</param>
    public void Load(IReadOnlyList<PhraseCardSection> sections)
    {
        Reset();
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
