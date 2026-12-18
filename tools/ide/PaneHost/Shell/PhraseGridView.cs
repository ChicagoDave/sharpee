// The Phrases grid (issue 932; ADR-415 D5): every phrase the story declares in its own
// language, how many places use it, its name and its text, with a last line where the author
// types a new one. One control, hosted as the Phrases work tab and in the Phrases window.
//
// A phrase with one text is changed in its box: ENTER or "Keep" asks the shell for the change
// (David, 2026-12-17: D-5, D-20). Several texts are listed, read-only. Under a text the grid
// shows what the card shows: the line that opens the phrase when it says more than the name
// (a condition, a claim, a strategy word) and the things with their own text (D-6). A phrase
// with another language's text carries that language's mark (D-24). A dotted name is not
// listed (D-23).
//
// A phrase is renamed in its Name box: ENTER or "Rename" asks the shell for the rename, and
// Escape puts the name back. A rename that is refused leaves the typed name in the box with a
// red outline, and a red line under the rows says why and what the phrase is still called
// (David, 2026-12-17: D-10). Typing in that box again clears both.
//
// The grid is refilled after every check. The selected row stays selected, and text the author
// has typed but not kept stays in its box (ADR-411 D13). The grid does not edit the source;
// it asks the window to (ShellWindow.Phrases.cs).
//
// Public interface: PhraseGridView (Load, Say, Added, Kept, RenameRefused, RenameStands, Renamed, Lines,
// NewName, NewText, AddButton, Message, Notice, RefusedName, Selected, KeepRequested,
// AddRequested, RenameRequested); PhraseGridLine.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using Avalonia;
using Avalonia.Controls;
using Avalonia.Input;
using Avalonia.Layout;
using Avalonia.Media;
using PaneHost.Theme;

namespace PaneHost.Shell;

/// <summary>One phrase as the grid shows it.</summary>
/// <param name="Row">The phrase.</param>
/// <param name="Box">Where its text is changed; null when it has several.</param>
/// <param name="Keep">The button that keeps a typed text; null when there is no box.</param>
/// <param name="Notes">Every other line of the row, in order.</param>
internal sealed record PhraseGridLine(PhraseRow Row, PhraseTextBox? Box, Button? Keep, IReadOnlyList<string> Notes)
{
    /// <summary>Where its name is changed; null when its name is not written in the story.</summary>
    public TextBox? NameBox { get; init; }

    /// <summary>The button that asks for the rename; null when there is no name box.</summary>
    public Button? Rename { get; init; }

    /// <summary>True while the name box is outlined in red, after a rename that was refused.</summary>
    public bool NameRefused => ReferenceEquals(NameOutline?.BorderBrush, ThemeTokens.BadgeBackground);

    /// <summary>The outline round the name box.</summary>
    internal Border? NameOutline { get; init; }

    /// <summary>The row's band, which is tinted when the row is selected.</summary>
    internal Border? Band { get; init; }
}

/// <summary>The grid.</summary>
internal sealed class PhraseGridView : DockPanel
{
    /// <summary>The words over the grid (ADR-411 D8).</summary>
    public const string Explainer =
        "These are your story's phrases. Change one here and your source changes too. "
        + "You still need to save your files.";

    private const double UsedWidth = 44;
    private const double NameWidth = 140;

    private readonly ExplainerView _explainer = new() { Body = Explainer };
    private readonly Grid _header = Columns();
    private readonly StackPanel _rows = new() { Spacing = 6, Margin = new Thickness(8, 4) };
    private readonly ScrollViewer _scroll;
    private readonly List<PhraseGridLine> _lines = new();
    /// <summary>The text each box was filled with. If a box differs from this, the author has typed in it.</summary>
    private readonly Dictionary<string, string> _shown = new(StringComparer.Ordinal);
    private readonly TextBlock _message = new() { TextWrapping = TextWrapping.Wrap, IsVisible = false };
    private readonly TextBlock _empty = new() { TextWrapping = TextWrapping.Wrap };
    private readonly TextBlock _noticeText = new() { TextWrapping = TextWrapping.Wrap };
    private readonly Border _notice;
    /// <summary>The rename that was refused: the row, and the name typed for it. Null when none stands.</summary>
    private (string Key, string Typed)? _refused;

    /// <summary>Raised with a phrase and the text typed for it.</summary>
    public event Action<PhraseRow, string>? KeepRequested;

    /// <summary>Raised with the name typed (may be empty) and the text of a new phrase.</summary>
    public event Action<string, string>? AddRequested;

    /// <summary>Raised with a phrase and the new name typed for it.</summary>
    public event Action<PhraseRow, string>? RenameRequested;

    public PhraseGridView()
    {
        NewName = new TextBox { PlaceholderText = "from the text", MinHeight = 0, Padding = new Thickness(6, 3) };
        NewText = new PhraseTextBox { PlaceholderText = "New text" };
        AddButton = new Button { Content = "Add", Padding = new Thickness(8, 1), HorizontalAlignment = HorizontalAlignment.Left };
        NewText.KeepRequested += RequestAdd;
        AddButton.Click += (_, _) => RequestAdd();

        _scroll = new ScrollViewer { Content = _rows };

        var add = Columns();
        add.Margin = new Thickness(8, 4);
        var text = new StackPanel { Spacing = 4, Children = { NewText, AddButton, _message } };
        Place(add, NewName, 1);
        Place(add, text, 2);
        NewName.VerticalAlignment = VerticalAlignment.Top;

        _notice = new Border
        {
            Child = _noticeText, IsVisible = false, Margin = new Thickness(8, 4),
            Padding = new Thickness(10, 6), CornerRadius = new CornerRadius(6), BorderThickness = new Thickness(1),
        };

        SetDock(_explainer, Dock.Top);
        SetDock(_header, Dock.Top);
        SetDock(add, Dock.Bottom);
        SetDock(_notice, Dock.Bottom);
        Children.Add(_explainer);
        Children.Add(_header);
        Children.Add(add);
        // Docked after the new-phrase line, so it sits over that line and under the rows.
        Children.Add(_notice);
        Children.Add(_scroll);
    }

    /// <summary>The phrases listed, in order.</summary>
    public IReadOnlyList<PhraseGridLine> Lines => _lines;

    /// <summary>The new phrase's name; left empty, one is made from the text.</summary>
    public TextBox NewName { get; }

    /// <summary>The new phrase's text.</summary>
    public PhraseTextBox NewText { get; }

    public Button AddButton { get; }

    /// <summary>Why the last change was not made, or null.</summary>
    public string? Message => _message.IsVisible ? _message.Text : null;

    /// <summary>The line under the rows: why a rename was refused, or what one changed. Null when none shows.</summary>
    public string? Notice => _notice.IsVisible ? _noticeText.Text : null;

    /// <summary>The name typed for a rename that was refused, while it stands; otherwise null.</summary>
    public string? RefusedName => _refused?.Typed;

    /// <summary>The name of the row the author is on, kept through a refill.</summary>
    public string? Selected { get; private set; }

    /// <summary>Fills the grid from a check's phrase table, keeping the selected row and typed texts.</summary>
    /// <param name="book">The table, or null before a clean check.</param>
    /// <param name="heading">The line a phrase's name is written on.</param>
    public void Load(PhraseBook? book, Func<PhraseRow, string> heading)
    {
        var typed = _lines
            .Where(line => line.Box is not null && line.Box.Text != _shown[line.Row.Key])
            .ToDictionary(line => line.Row.Key, line => (Text: line.Box!.Text ?? "", Over: _shown[line.Row.Key]));
        var focused = _lines.FirstOrDefault(line => line.Box?.IsFocused == true);
        var caret = focused?.Box!.CaretIndex ?? 0;
        var names = _lines
            .Where(line => line.NameBox is not null && line.NameBox.Text != line.Row.Key)
            .ToDictionary(line => line.Row.Key, line => line.NameBox!.Text ?? "");
        var focusedName = _lines.FirstOrDefault(line => line.NameBox?.IsFocused == true);
        var nameCaret = focusedName?.NameBox!.CaretIndex ?? 0;

        _rows.Children.Clear();
        _lines.Clear();
        _shown.Clear();
        var size = FontPreference.PanelSize;
        SetHeader(size);

        foreach (var row in book?.Declared ?? Array.Empty<PhraseRow>())
        {
            var others = book!.Rows
                .Where(r => r.Locale is not null && r.Locale != book.DefaultLocale && r.Phrasebook is null && r.Key == row.Key)
                .Select(r => r.Locale!)
                .ToArray();
            _lines.Add(Line(row, others, heading(row), size, typed, names));
        }
        // A refusal belongs to its row: when the row has gone, so has the refusal.
        if (_refused is { } refused && _lines.All(line => line.Row.Key != refused.Key)) ClearRefusal();

        _empty.Text = book is null
            ? "Your phrases will show here once the story has no errors."
            : "Your story has no phrases yet.";
        _empty.Foreground = ThemeTokens.ForegroundDim;
        _empty.FontSize = size;
        if (_lines.Count == 0) _rows.Children.Add(_empty);
        AddButton.IsEnabled = book is not null;

        if (focused is not null
            && _lines.FirstOrDefault(line => line.Row.Key == focused.Row.Key)?.Box is { } again)
        {
            again.Focus();
            again.CaretIndex = Math.Min(caret, again.Text?.Length ?? 0);
        }
        if (focusedName is not null
            && _lines.FirstOrDefault(line => line.Row.Key == focusedName.Row.Key)?.NameBox is { } nameAgain)
        {
            nameAgain.Focus();
            nameAgain.CaretIndex = Math.Min(nameCaret, nameAgain.Text?.Length ?? 0);
        }
    }

    /// <summary>
    /// Shows a rename that was refused (D-10): the typed name stays in its box, outlined in
    /// red, and a red line under the rows gives the reason and the name the phrase still has.
    /// </summary>
    /// <param name="key">The phrase, by the name it still has.</param>
    /// <param name="typed">The name that was typed for it.</param>
    /// <param name="why">The reason, as a sentence.</param>
    public void RenameRefused(string key, string typed, string why)
    {
        ClearRefusal();
        _refused = (key, typed);
        if (_lines.FirstOrDefault(line => line.Row.Key == key) is { NameBox: { } box, NameOutline: { } outline })
        {
            if (box.Text != typed) box.Text = typed;
            outline.BorderBrush = ThemeTokens.BadgeBackground;
        }
        ShowNotice($"{why} This one is still {key}.", ThemeTokens.BadgeBackground);
    }

    /// <summary>
    /// Shows why a rename that could not be finished is still in the source. A red line under
    /// the rows and no outlined name box: the phrase has the new name now, so there is no old
    /// row for a refusal to belong to, and the line stays through the grid's next refill.
    /// </summary>
    /// <param name="why">What went wrong and what the author can do, as sentences.</param>
    public void RenameStands(string why)
    {
        ClearRefusal();
        ShowNotice(why, ThemeTokens.BadgeBackground);
    }

    /// <summary>Shows what a rename changed, and selects the phrase under its new name.</summary>
    /// <param name="from">The name it had.</param>
    /// <param name="to">The name it has now.</param>
    /// <param name="places">How many places in the source were changed.</param>
    /// <param name="files">How many files those places are in.</param>
    public void Renamed(string from, string to, int places, int files)
    {
        ClearRefusal();
        Selected = to;
        foreach (var line in _lines)
        {
            if (line.Band is { } band)
                band.Background = line.Row.Key == to ? ThemeTokens.ExplainerBackground : Brushes.Transparent;
        }
        var where = places == 1 ? "1 place" : $"{places} places";
        if (files > 1) where += $" in {files} files";
        ShowNotice($"{from} is now {to}, in {where}.", ThemeTokens.Accent);
    }

    /// <summary>Takes away a refusal's outline and line, if one stands.</summary>
    private void ClearRefusal()
    {
        if (_refused is { } refused
            && _lines.FirstOrDefault(line => line.Row.Key == refused.Key)?.NameOutline is { } outline)
            outline.BorderBrush = Brushes.Transparent;
        _refused = null;
        _notice.IsVisible = false;
    }

    /// <summary>Shows the line under the rows, edged and tinted with one colour.</summary>
    private void ShowNotice(string text, SolidColorBrush tone)
    {
        _noticeText.Text = text;
        _noticeText.Foreground = ThemeTokens.Foreground;
        _noticeText.FontSize = FontPreference.PanelSize;
        _noticeText.FontFamily = FontPreference.PanelFamily;
        _notice.BorderBrush = tone;
        _notice.Background = new SolidColorBrush(tone.Color, 0.12);
        _notice.IsVisible = true;
    }

    private void RequestRename(PhraseRow row, TextBox box)
    {
        var typed = (box.Text ?? "").Trim();
        if (typed.Length == 0 || typed == row.Key) return;
        RenameRequested?.Invoke(row, typed);
    }

    /// <summary>Says why a change was not made.</summary>
    public void Say(string why)
    {
        _message.Text = why;
        _message.Foreground = ThemeTokens.Foreground;
        _message.IsVisible = true;
    }

    /// <summary>Clears the new-phrase line after its phrase was added, and selects the phrase.</summary>
    public void Added(string name)
    {
        NewName.Text = "";
        NewText.Text = "";
        _message.IsVisible = false;
        Selected = name;
    }

    /// <summary>Forgets what was typed in a row whose text was kept.</summary>
    public void Kept(string key)
    {
        if (_lines.FirstOrDefault(line => line.Row.Key == key) is { Box: { } box, Keep: { } keep })
        {
            _shown[key] = box.Text ?? "";
            keep.IsVisible = false;
        }
        _message.IsVisible = false;
    }

    private void RequestAdd() => AddRequested?.Invoke((NewName.Text ?? "").Trim(), NewText.Text ?? "");

    private PhraseGridLine Line(PhraseRow row, IReadOnlyList<string> others, string heading, double size,
        IReadOnlyDictionary<string, (string Text, string Over)> typed, IReadOnlyDictionary<string, string> names)
    {
        var notes = new List<string>();
        var verbatim = row.Entry.Verbatim == true;
        var family = verbatim ? FontPreference.PanelMonoFamily : FontPreference.PanelFamily;
        var grid = Columns();

        var used = Ink(row.UseCount.ToString(System.Globalization.CultureInfo.InvariantCulture), size, ThemeTokens.ForegroundDim);
        Place(grid, used, 0);

        var name = new StackPanel { Spacing = 2 };
        TextBox? nameBox = null;
        Button? rename = null;
        Border? outline = null;
        if (row.Entry.NameSpan is not null)
        {
            // It reads as plain text until the author is in it.
            nameBox = new TextBox
            {
                // A refused name stays in its box through a refill that came between the
                // rename and its refusal, when the row was listed under the new name.
                Text = names.TryGetValue(row.Key, out var typedName) ? typedName
                    : _refused is { } stands && stands.Key == row.Key ? stands.Typed
                    : row.Key,
                FontSize = size, FontFamily = FontPreference.PanelMonoFamily, Foreground = ThemeTokens.Foreground,
                MinHeight = 0, Padding = new Thickness(4, 2), BorderThickness = new Thickness(0),
                Background = Brushes.Transparent,
            };
            outline = new Border
            {
                Child = nameBox, CornerRadius = new CornerRadius(5), BorderThickness = new Thickness(1.5),
                BorderBrush = _refused is { } refused && refused.Key == row.Key ? ThemeTokens.BadgeBackground : Brushes.Transparent,
            };
            rename = new Button
            {
                Content = "Rename", FontSize = size - 1, Padding = new Thickness(8, 1),
                IsVisible = nameBox.Text != row.Key,
            };
            var (typedIn, button) = (nameBox, rename);
            typedIn.TextChanged += (_, _) =>
            {
                button.IsVisible = typedIn.Text != row.Key;
                // Typing over a refused name is a new try, so the outline and the line go.
                if (_refused is { } was && was.Key == row.Key && typedIn.Text != was.Typed) ClearRefusal();
            };
            typedIn.KeyDown += (_, e) =>
            {
                if (e.Key == Key.Enter) RequestRename(row, typedIn);
                else if (e.Key == Key.Escape) typedIn.Text = row.Key;
                else return;
                e.Handled = true;
            };
            button.Click += (_, _) => RequestRename(row, typedIn);
            typedIn.GotFocus += (_, _) => Selected = row.Key;
            name.Children.Add(outline);
            name.Children.Add(rename);
        }
        else
        {
            name.Children.Add(Ink(row.Key, size, ThemeTokens.Foreground, FontPreference.PanelMonoFamily));
        }
        foreach (var locale in others) name.Children.Add(Note(locale, notes, size));
        Place(grid, name, 1);

        var cell = new StackPanel { Spacing = 2 };
        PhraseTextBox? box = null;
        Button? keep = null;
        if (row.Texts.Count == 1)
        {
            var shown = PhraseText.ForEditing(row.Texts[0], verbatim);
            _shown[row.Key] = shown;
            box = new PhraseTextBox
            {
                Text = typed.TryGetValue(row.Key, out var draft) && draft.Over == shown ? draft.Text : shown,
                FontSize = size, FontFamily = family,
                TextWrapping = verbatim ? TextWrapping.NoWrap : TextWrapping.Wrap,
            };
            keep = new Button
            {
                Content = "Keep", FontSize = size - 1, Padding = new Thickness(8, 1),
                IsVisible = box.Text != shown,
            };
            var (typedIn, button) = (box, keep);
            box.TextChanged += (_, _) => button.IsVisible = typedIn.Text != _shown.GetValueOrDefault(row.Key);
            box.KeepRequested += () => KeepRequested?.Invoke(row, typedIn.Text ?? "");
            keep.Click += (_, _) => KeepRequested?.Invoke(row, typedIn.Text ?? "");
            box.GotFocus += (_, _) => Selected = row.Key;
            cell.Children.Add(box);
            cell.Children.Add(keep);
        }
        else
        {
            foreach (var text in row.Texts) cell.Children.Add(Note(text, notes, size, ThemeTokens.Foreground, family));
        }

        if (SaysMore(heading, row))
            cell.Children.Add(Note(heading, notes, size - 1, ThemeTokens.ForegroundFaint, FontPreference.PanelMonoFamily));
        if (row.ThingsWithOwnText.Count > 0)
            cell.Children.Add(Note($"Its own text on: {string.Join(", ", row.ThingsWithOwnText)}", notes, size - 1));
        Place(grid, cell, 2);

        var band = new Border
        {
            Child = grid,
            Background = row.Key == Selected ? ThemeTokens.ExplainerBackground : Brushes.Transparent,
        };
        band.PointerPressed += (_, _) => Selected = row.Key;
        _rows.Children.Add(band);
        return new PhraseGridLine(row, box, keep, notes) { NameBox = nameBox, Rename = rename, NameOutline = outline, Band = band };
    }

    /// <summary>Whether the line that opens a phrase says more than its name.</summary>
    private static bool SaysMore(string heading, PhraseRow row)
    {
        var name = row.Entry.Name ?? row.Key;
        return heading != name && heading != name + ":" && heading != "define phrase " + name;
    }

    private void SetHeader(double size)
    {
        _header.Children.Clear();
        _header.Margin = new Thickness(8, 6, 8, 2);
        foreach (var (title, column) in new[] { ("Used", 0), ("Name", 1), ("Text", 2) })
        {
            var label = Ink(title, size - 1, ThemeTokens.ForegroundDim);
            label.FontWeight = FontWeight.SemiBold;
            Place(_header, label, column);
        }
    }

    private static Grid Columns() => new()
    {
        ColumnDefinitions = new ColumnDefinitions($"{UsedWidth},{NameWidth},*"), ColumnSpacing = 6,
    };

    private static void Place(Grid grid, Control control, int column)
    {
        Grid.SetColumn(control, column);
        grid.Children.Add(control);
    }

    private static TextBlock Ink(string text, double size, IBrush ink, FontFamily? family = null) => new()
    {
        Text = text, FontSize = size, Foreground = ink,
        FontFamily = family ?? FontPreference.PanelFamily, TextWrapping = TextWrapping.Wrap,
    };

    private static TextBlock Note(string text, List<string> notes, double size, IBrush? ink = null, FontFamily? family = null)
    {
        notes.Add(text);
        return Ink(text, size, ink ?? ThemeTokens.ForegroundDim, family);
    }
}
