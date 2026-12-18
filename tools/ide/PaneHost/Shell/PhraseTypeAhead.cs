// The list that opens under the caret where a phrase name may be written (issue 932;
// ADR-415 D8): the story's phrase names, narrowed to those that start with what the author
// has typed, each with its first text beside it, and "Write new text" at its foot.
//
// The names and the place are the compiler's, through the completion service; this list keeps
// no rule of Chord's. "Write new text" is Chord Ava's own row, not an entry the compiler
// returns.
//
// It is worked with the mouse, and by typing in the editor, which narrows it. It takes no
// key and never takes the keyboard from the editor: the keys for moving through it and
// choosing from it belong to the accessibility record (issue 897).
//
// The window decides when the list opens and closes, where it goes, and what a choice writes
// (ShellWindow.PhraseTypeAhead.cs).
//
// Public interface: PhraseTypeAhead (Load, Narrow, Shown, NameButtons, WriteNewButton,
// Chosen, WriteNewRequested).
// Owner context: tools/ide — the Avalonia desktop head's shell.

using Avalonia;
using Avalonia.Controls;
using Avalonia.Layout;
using Avalonia.Media;
using PaneHost.Hosting;
using PaneHost.Theme;

namespace PaneHost.Shell;

/// <summary>The list of phrase names under the caret.</summary>
internal sealed class PhraseTypeAhead : Border
{
    /// <summary>The words of the row at the list's foot.</summary>
    public const string WriteNewText = "Write new text";

    private const double NameColumn = 170;

    private readonly StackPanel _names = new();
    private readonly List<CompletionEntry> _shown = new();
    private readonly List<Button> _nameButtons = new();

    /// <summary>Raised with the entry of the name the author chose.</summary>
    public event Action<CompletionEntry>? Chosen;

    /// <summary>Raised when the author chooses "Write new text".</summary>
    public event Action? WriteNewRequested;

    public PhraseTypeAhead()
    {
        BorderThickness = new Thickness(1);
        CornerRadius = new CornerRadius(6);
        Padding = new Thickness(4);
        WriteNewButton = Row(new TextBlock { Text = "+  " + WriteNewText, FontWeight = FontWeight.Medium });
        WriteNewButton.Click += (_, _) => WriteNewRequested?.Invoke();

        var rows = new DockPanel();
        DockPanel.SetDock(WriteNewButton, Dock.Bottom);
        rows.Children.Add(WriteNewButton);
        rows.Children.Add(new ScrollViewer { Content = _names });
        Child = rows;
    }

    /// <summary>The entries listed, in order.</summary>
    public IReadOnlyList<CompletionEntry> Shown => _shown;

    /// <summary>The rows of the names, one per entry listed.</summary>
    public IReadOnlyList<Button> NameButtons => _nameButtons;

    /// <summary>The "Write new text" row.</summary>
    public Button WriteNewButton { get; }

    /// <summary>The entries whose name starts with what the author has typed; all of them when nothing is typed.</summary>
    /// <param name="entries">The names the compiler returned.</param>
    /// <param name="typed">The part of a name before the caret.</param>
    public static IReadOnlyList<CompletionEntry> Narrow(IReadOnlyList<CompletionEntry> entries, string typed) =>
        typed.Length == 0
            ? entries
            : entries.Where(entry => entry.Label.StartsWith(typed, StringComparison.OrdinalIgnoreCase)).ToList();

    /// <summary>Lists the entries, replacing whatever the list showed.</summary>
    /// <param name="entries">The names to list, already narrowed.</param>
    public void Load(IReadOnlyList<CompletionEntry> entries)
    {
        _names.Children.Clear();
        _shown.Clear();
        _nameButtons.Clear();
        Background = ThemeTokens.PlayBackground;
        BorderBrush = ThemeTokens.Border;
        var size = FontPreference.PanelSize;
        WriteNewButton.FontSize = size - 1;
        WriteNewButton.Foreground = ThemeTokens.Foreground;

        foreach (var entry in entries)
        {
            var line = new DockPanel();
            var name = new TextBlock
            {
                Text = entry.Label, Width = NameColumn, FontSize = size - 1, FontFamily = FontPreference.PanelMonoFamily,
                Foreground = ThemeTokens.Foreground, TextTrimming = TextTrimming.CharacterEllipsis,
            };
            DockPanel.SetDock(name, Dock.Left);
            line.Children.Add(name);
            line.Children.Add(new TextBlock
            {
                Text = entry.Detail ?? string.Empty, FontSize = size - 1, FontFamily = FontPreference.PanelFamily,
                Foreground = ThemeTokens.ForegroundDim, TextTrimming = TextTrimming.CharacterEllipsis,
                Margin = new Thickness(10, 0, 0, 0),
            });

            var button = Row(line);
            var chosen = entry;
            button.Click += (_, _) => Chosen?.Invoke(chosen);
            _shown.Add(entry);
            _nameButtons.Add(button);
            _names.Children.Add(button);
        }
    }

    /// <summary>One row: a button that leaves the keyboard with the editor.</summary>
    private static Button Row(Control content) => new()
    {
        Content = content, Focusable = false, Padding = new Thickness(8, 2),
        HorizontalAlignment = HorizontalAlignment.Stretch, HorizontalContentAlignment = HorizontalAlignment.Left,
        Background = Brushes.Transparent, BorderThickness = new Thickness(0),
    };
}
