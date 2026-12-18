// The Phrases grid (issue 932; ADR-415 D5): every phrase the story declares in its own
// language, how many places use it, its name and its text, with a last line where the author
// types a new one. One control, hosted as the Phrases work tab and in the Phrases window.
//
// A text is changed in its box: ENTER or "Keep" asks the shell for the change (David,
// 2026-12-17: D-5, D-20). Under the texts the grid shows what the card shows: the line that
// opens the phrase when it says more than the name and the strategy word (a condition, a
// claim) and the things with their own text (D-6). A phrase with another language's text
// carries that language's mark (D-24). A dotted name is not listed (D-23).
//
// SEVERAL TEXTS (David, 2026-12-18: D-15 to D-18). A phrase with several texts lists each in
// its own box under a control that names how they are given out (PhraseStrategyPicker). Texts
// given out in order are numbered and texts picked at random are dotted. The selected row has
// "Add another text", which opens one more box, and "Remove" beside each of several texts.
// A second text brings the control, set to `cycling`. Under `first-time` with two texts no
// further text is offered, and picking `first-time` for three or more texts first says which
// would never be shown and asks.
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
// Public interface: PhraseGridView (Load, Say, Added, Kept, TextAdded, RenameRefused, RenameStands,
// Renamed, Lines, NewName, NewText, AddButton, Message, Notice, RefusedName, Selected,
// KeepRequested, AddRequested, RenameRequested, AddTextRequested, RemoveTextRequested,
// StrategyRequested); PhraseGridLine; PhraseGridText.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using Avalonia;
using Avalonia.Automation;
using Avalonia.Controls;
using Avalonia.Input;
using Avalonia.Layout;
using Avalonia.Media;
using PaneHost.Protocol;
using PaneHost.Theme;

namespace PaneHost.Shell;

/// <summary>One text of a phrase as the grid shows it.</summary>
/// <param name="Box">Where the text is changed.</param>
/// <param name="Keep">The button that keeps what was typed in the box.</param>
/// <param name="Remove">The button that removes this text; null when the phrase has one text.</param>
internal sealed record PhraseGridText(PhraseTextBox Box, Button Keep, Button? Remove)
{
    /// <summary>The number or the dot in front of the text; null while none shows.</summary>
    public string? Mark => MarkBlock.IsVisible ? MarkBlock.Text : null;

    internal required TextBlock MarkBlock { get; init; }
}

/// <summary>One phrase as the grid shows it.</summary>
/// <param name="Row">The phrase.</param>
/// <param name="Box">Where its text is changed; null when it has several.</param>
/// <param name="Keep">The button that keeps a typed text; null when there is no box.</param>
/// <param name="Notes">Every other line of the row, in order.</param>
internal sealed record PhraseGridLine(PhraseRow Row, PhraseTextBox? Box, Button? Keep, IReadOnlyList<string> Notes)
{
    /// <summary>Its texts, in the order written, each in its box.</summary>
    public IReadOnlyList<PhraseGridText> Texts { get; init; } = Array.Empty<PhraseGridText>();

    /// <summary>
    /// The control that names how the texts are given out. It shows for several texts, and
    /// while a second text is being typed. Null for a phrase that cannot have several.
    /// </summary>
    public PhraseStrategyPicker? Strategy { get; init; }

    /// <summary>"Add another text": shows on the selected row; null when the phrase cannot take another.</summary>
    public Button? AddText { get; init; }

    /// <summary>The box another text is typed in, once "Add another text" has opened it.</summary>
    public PhraseTextBox? NewText { get; init; }

    /// <summary>The button that keeps the text typed in <see cref="NewText"/>.</summary>
    public Button? KeepNew { get; init; }

    /// <summary>The button that closes <see cref="NewText"/> and forgets what was typed in it.</summary>
    public Button? CancelNew { get; init; }

    /// <summary>What the row asks before `first-time` is given to three or more texts; null while it is not asking.</summary>
    public string? FirstTimeQuestion => Question is { IsVisible: true } ? QuestionText?.Text : null;

    /// <summary>The button that answers the question with yes.</summary>
    public Button? UseFirstTime { get; init; }

    /// <summary>The button that answers the question with no.</summary>
    public Button? LeaveStrategy { get; init; }

    internal StackPanel? Question { get; init; }

    internal TextBlock? QuestionText { get; init; }

    /// <summary>The line holding <see cref="NewText"/> and its buttons.</summary>
    internal Control? NewTextLine { get; init; }

    /// <summary>Tints the row and shows or hides what only the selected row has.</summary>
    internal Action<bool>? ShowSelected { get; init; }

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

    /// <summary>The least the Name column is; it grows to the longest name.</summary>
    private const double NameWidth = 140;

    /// <summary>The group the Name column of every row shares its width through.</summary>
    private const string NameColumn = "PhraseName";

    private readonly ExplainerView _explainer = new() { Body = Explainer };
    private readonly Grid _header = Columns();
    private readonly StackPanel _rows = new() { Spacing = 6, Margin = new Thickness(8, 4) };
    private readonly ScrollViewer _scroll;
    private readonly List<PhraseGridLine> _lines = new();
    /// <summary>The text each box was filled with, by phrase and text. If a box differs from this, the author has typed in it.</summary>
    private readonly Dictionary<(string Key, int Index), string> _shown = new();
    /// <summary>The phrases whose "another text" box is open, and what has been typed in it.</summary>
    private readonly Dictionary<string, string> _adding = new(StringComparer.Ordinal);
    /// <summary>The phrase whose row is asking about `first-time`, or null.</summary>
    private string? _askingFirstTime;
    private readonly TextBlock _message = new() { TextWrapping = TextWrapping.Wrap, IsVisible = false };
    private readonly TextBlock _empty = new() { TextWrapping = TextWrapping.Wrap };
    private readonly TextBlock _noticeText = new() { TextWrapping = TextWrapping.Wrap };
    private readonly Border _notice;
    /// <summary>The rename that was refused: the row, and the name typed for it. Null when none stands.</summary>
    private (string Key, string Typed)? _refused;

    /// <summary>Raised with a phrase, which of its texts (from 0), and the text typed for it.</summary>
    public event Action<PhraseRow, int, string>? KeepRequested;

    /// <summary>Raised with a phrase and another text typed for it.</summary>
    public event Action<PhraseRow, string>? AddTextRequested;

    /// <summary>Raised with a phrase and which of its texts (from 0) to remove.</summary>
    public event Action<PhraseRow, int>? RemoveTextRequested;

    /// <summary>Raised with a phrase and the strategy word picked for it.</summary>
    public event Action<PhraseRow, ComposeStoryIRPhraseStrategy>? StrategyRequested;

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
        // The header, the rows and the new-phrase line are separate grids; this lets their Name columns agree.
        Grid.SetIsSharedSizeScope(this, true);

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
        var typed = new Dictionary<(string Key, int Index), (string Text, string Over)>();
        // The box the author is in: a text by its place, or -1 for the "another text" box.
        (string Key, int Index)? focused = null;
        var caret = 0;
        foreach (var line in _lines)
        {
            for (var i = 0; i < line.Texts.Count; i++)
            {
                var box = line.Texts[i].Box;
                var shown = _shown[(line.Row.Key, i)];
                if (box.Text != shown) typed[(line.Row.Key, i)] = (box.Text ?? "", shown);
                if (box.IsFocused) (focused, caret) = ((line.Row.Key, i), box.CaretIndex);
            }
            if (line.NewText is { IsFocused: true } another) (focused, caret) = ((line.Row.Key, -1), another.CaretIndex);
        }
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
        // So does a text being added, and a question being asked.
        if (book is not null)
        {
            foreach (var gone in _adding.Keys.Where(key => _lines.All(line => line.Row.Key != key)).ToArray()) _adding.Remove(gone);
            if (_askingFirstTime is { } asking && _lines.All(line => line.Row.Key != asking)) _askingFirstTime = null;
        }

        _empty.Text = book is null
            ? "Your phrases will show here once the story has no errors."
            : "Your story has no phrases yet.";
        _empty.Foreground = ThemeTokens.ForegroundDim;
        _empty.FontSize = size;
        if (_lines.Count == 0) _rows.Children.Add(_empty);
        AddButton.IsEnabled = book is not null;

        if (focused is { } was && _lines.FirstOrDefault(line => line.Row.Key == was.Key) is { } same
            && (was.Index >= 0 ? same.Texts.ElementAtOrDefault(was.Index)?.Box
                : _adding.ContainsKey(was.Key) ? same.NewText : null) is { } again)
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
        Select(to);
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

    /// <summary>Forgets what was typed in a text that was kept.</summary>
    /// <param name="key">The phrase.</param>
    /// <param name="index">Which of its texts, from 0.</param>
    public void Kept(string key, int index = 0)
    {
        if (_lines.FirstOrDefault(line => line.Row.Key == key)?.Texts.ElementAtOrDefault(index) is { } text)
        {
            _shown[(key, index)] = text.Box.Text ?? "";
            text.Keep.IsVisible = false;
        }
        _message.IsVisible = false;
    }

    /// <summary>Closes a row's "another text" box after its text was added to the story.</summary>
    public void TextAdded(string key)
    {
        _adding.Remove(key);
        if (_lines.FirstOrDefault(line => line.Row.Key == key) is { NewText: { } box, NewTextLine: { } line })
        {
            box.Text = "";
            line.IsVisible = false;
        }
        _message.IsVisible = false;
    }

    /// <summary>Makes a row the selected one: it is tinted, and it alone shows "Add another text" and "Remove".</summary>
    private void Select(string key)
    {
        Selected = key;
        foreach (var line in _lines) line.ShowSelected?.Invoke(line.Row.Key == key);
    }

    private void RequestAdd() => AddRequested?.Invoke((NewName.Text ?? "").Trim(), NewText.Text ?? "");

    private PhraseGridLine Line(PhraseRow row, IReadOnlyList<string> others, string heading, double size,
        Dictionary<(string Key, int Index), (string Text, string Over)> typed, IReadOnlyDictionary<string, string> names)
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
            typedIn.GotFocus += (_, _) => Select(row.Key);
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
        var several = row.Texts.Count > 1;
        // A block with one text may already have its word; with none, a second text brings `cycling`.
        var given = row.GivenOut ?? row.Entry.Strategy ?? ComposeStoryIRPhraseStrategy.Cycling;
        var firstTime = row.Entry.Strategy == ComposeStoryIRPhraseStrategy.FirstTime;
        // Another text can be written for a list's entry and for a block, and never shown under `first-time` past two (D-16).
        var canAdd = !verbatim
            && row.Entry.Written is ComposeStoryIRPhraseWritten.Entry or ComposeStoryIRPhraseWritten.Block
            && !(firstTime && several);
        var adding = canAdd && _adding.ContainsKey(row.Key);

        PhraseStrategyPicker? picker = null;
        StackPanel? question = null;
        TextBlock? questionText = null;
        Button? useFirstTime = null, leaveStrategy = null;
        if (several || canAdd)
        {
            // With one text the word is what a second text will bring, so it cannot be changed yet.
            picker = new PhraseStrategyPicker(given, size) { IsEnabled = several, IsVisible = several || adding };
            var never = row.Texts.Count == 3 ? "The third text" : $"The last {row.Texts.Count - 2} texts";
            questionText = Ink(
                $"first-time shows the first text once and the second ever after. {never} of {row.Key} would never be shown.",
                size - 1, ThemeTokens.Foreground);
            useFirstTime = new Button { Content = "Use first-time", FontSize = size - 1, Padding = new Thickness(8, 1) };
            leaveStrategy = new Button { Content = "Cancel", FontSize = size - 1, Padding = new Thickness(8, 1) };
            question = new StackPanel
            {
                Spacing = 4, IsVisible = _askingFirstTime == row.Key && row.Texts.Count > 2 && !firstTime,
                Children =
                {
                    questionText,
                    new StackPanel { Orientation = Orientation.Horizontal, Spacing = 6, Children = { useFirstTime, leaveStrategy } },
                },
            };
            var asks = question;
            picker.Picked += strategy =>
            {
                Select(row.Key);
                // One question at a time: a pick in this row closes another row's.
                foreach (var other in _lines)
                {
                    if (other.Row.Key != row.Key && other.Question is { } theirs) theirs.IsVisible = false;
                }
                var ask = strategy == ComposeStoryIRPhraseStrategy.FirstTime && row.Texts.Count > 2 && !firstTime;
                _askingFirstTime = ask ? row.Key : null;
                asks.IsVisible = ask;
                if (!ask) StrategyRequested?.Invoke(row, strategy);
            };
            useFirstTime.Click += (_, _) =>
            {
                _askingFirstTime = null;
                asks.IsVisible = false;
                StrategyRequested?.Invoke(row, ComposeStoryIRPhraseStrategy.FirstTime);
            };
            leaveStrategy.Click += (_, _) =>
            {
                _askingFirstTime = null;
                asks.IsVisible = false;
            };
            cell.Children.Add(picker);
            cell.Children.Add(question);
        }

        var inOrder = PhraseStrategies.InOrder(given);
        var texts = new List<PhraseGridText>();
        for (var i = 0; i < row.Texts.Count; i++)
        {
            var index = i;
            var shown = PhraseText.ForEditing(row.Texts[i], verbatim);
            _shown[(row.Key, i)] = shown;
            var box = new PhraseTextBox
            {
                Text = TypedOver(typed, row.Key, i, shown) ?? shown,
                FontSize = size, FontFamily = family,
                TextWrapping = verbatim ? TextWrapping.NoWrap : TextWrapping.Wrap,
            };
            var keep = new Button
            {
                Content = "Keep", FontSize = size - 1, Padding = new Thickness(8, 1),
                IsVisible = box.Text != shown,
            };
            Button? remove = null;
            if (several)
            {
                remove = new Button { Content = "Remove", FontSize = size - 1, Padding = new Thickness(8, 1), IsVisible = false };
                AutomationProperties.SetName(remove, $"Remove text {i + 1} of {row.Key}");
                remove.Click += (_, _) => RemoveTextRequested?.Invoke(row, index);
            }
            box.TextChanged += (_, _) => keep.IsVisible = box.Text != _shown.GetValueOrDefault((row.Key, index));
            box.KeepRequested += () => KeepRequested?.Invoke(row, index, box.Text ?? "");
            keep.Click += (_, _) => KeepRequested?.Invoke(row, index, box.Text ?? "");
            box.GotFocus += (_, _) => Select(row.Key);
            var mark = Ink(inOrder ? (i + 1).ToString(System.Globalization.CultureInfo.InvariantCulture) : "•", size - 1, ThemeTokens.ForegroundDim);
            mark.IsVisible = several || adding;
            texts.Add(new PhraseGridText(box, keep, remove) { MarkBlock = mark });
            cell.Children.Add(TextLine(mark, box, keep, remove));
        }

        PhraseTextBox? newText = null;
        Button? keepNew = null, cancelNew = null, addText = null;
        Control? newLine = null;
        if (canAdd && picker is not null)
        {
            newText = new PhraseTextBox
            {
                Text = _adding.GetValueOrDefault(row.Key, ""), PlaceholderText = "Another text",
                FontSize = size, FontFamily = family,
            };
            keepNew = new Button { Content = "Keep", FontSize = size - 1, Padding = new Thickness(8, 1) };
            cancelNew = new Button { Content = "Cancel", FontSize = size - 1, Padding = new Thickness(8, 1) };
            addText = new Button
            {
                Content = "Add another text", FontSize = size - 1, Padding = new Thickness(8, 1),
                HorizontalAlignment = HorizontalAlignment.Left, IsVisible = false,
            };
            var nextMark = Ink(inOrder ? (row.Texts.Count + 1).ToString(System.Globalization.CultureInfo.InvariantCulture) : "•",
                size - 1, ThemeTokens.ForegroundDim);
            newLine = TextLine(nextMark, newText, keepNew, cancelNew);
            newLine.IsVisible = adding;

            var (typedIn, line, add, control) = (newText, newLine, addText, picker);
            // Opening or closing the box shows or hides what a second text brings: the control and the numbers.
            void Open(bool open)
            {
                line.IsVisible = open;
                control.IsVisible = several || open;
                foreach (var text in texts) text.MarkBlock.IsVisible = several || open;
                add.IsVisible = !open && row.Key == Selected;
            }
            addText.Click += (_, _) =>
            {
                _adding[row.Key] = typedIn.Text ?? "";
                Open(true);
                typedIn.Focus();
            };
            cancelNew.Click += (_, _) =>
            {
                _adding.Remove(row.Key);
                typedIn.Text = "";
                Open(false);
            };
            typedIn.TextChanged += (_, _) =>
            {
                if (_adding.ContainsKey(row.Key)) _adding[row.Key] = typedIn.Text ?? "";
            };
            typedIn.KeepRequested += () => AddTextRequested?.Invoke(row, typedIn.Text ?? "");
            keepNew.Click += (_, _) => AddTextRequested?.Invoke(row, typedIn.Text ?? "");
            typedIn.GotFocus += (_, _) => Select(row.Key);
            cell.Children.Add(newLine);
            cell.Children.Add(addText);
        }

        if (SaysMore(heading, row))
            cell.Children.Add(Note(heading, notes, size - 1, ThemeTokens.ForegroundFaint, FontPreference.PanelMonoFamily));
        if (row.ThingsWithOwnText.Count > 0)
            cell.Children.Add(Note($"Its own text on: {string.Join(", ", row.ThingsWithOwnText)}", notes, size - 1));
        Place(grid, cell, 2);

        var band = new Border { Child = grid };
        void ShowSelected(bool selected)
        {
            band.Background = selected ? ThemeTokens.ExplainerBackground : Brushes.Transparent;
            foreach (var text in texts)
            {
                if (text.Remove is { } remove) remove.IsVisible = selected;
            }
            if (addText is not null) addText.IsVisible = selected && !_adding.ContainsKey(row.Key);
        }
        ShowSelected(row.Key == Selected);
        band.PointerPressed += (_, _) => Select(row.Key);
        _rows.Children.Add(band);
        return new PhraseGridLine(row, several ? null : texts.FirstOrDefault()?.Box, several ? null : texts.FirstOrDefault()?.Keep, notes)
        {
            NameBox = nameBox, Rename = rename, NameOutline = outline, Band = band,
            Texts = texts, Strategy = picker, AddText = addText, NewText = newText, KeepNew = keepNew, CancelNew = cancelNew,
            Question = question, QuestionText = questionText, UseFirstTime = useFirstTime, LeaveStrategy = leaveStrategy,
            NewTextLine = newLine, ShowSelected = ShowSelected,
        };
    }

    /// <summary>
    /// What the author had typed over a text and not kept, taken out of <paramref name="typed"/>
    /// so it fills one box; null when nothing was typed over it. The typing belongs to the text
    /// it was typed over, so when a text before it was removed it is found at its old place.
    /// </summary>
    private static string? TypedOver(Dictionary<(string Key, int Index), (string Text, string Over)> typed,
        string key, int index, string shown)
    {
        var at = typed.TryGetValue((key, index), out var here) && here.Over == shown
            ? (key, index)
            : typed.Where(pair => pair.Key.Key == key && pair.Value.Over == shown)
                .Select(pair => ((string Key, int Index)?)pair.Key)
                .OrderBy(found => found!.Value.Index)
                .FirstOrDefault();
        if (at is not { } place) return null;
        var text = typed[place].Text;
        typed.Remove(place);
        return text;
    }

    /// <summary>One text's line: its number or dot, its box, and its buttons under the box.</summary>
    private static Grid TextLine(TextBlock mark, PhraseTextBox box, Button first, Button? second)
    {
        var buttons = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 6, Children = { first } };
        if (second is not null) buttons.Children.Add(second);
        var under = new StackPanel { Spacing = 2, Children = { box, buttons } };
        mark.Margin = new Thickness(0, 4, 6, 0);
        var line = new Grid { ColumnDefinitions = new ColumnDefinitions("Auto,*") };
        Place(line, mark, 0);
        Place(line, under, 1);
        return line;
    }

    /// <summary>
    /// Whether the line that opens a phrase says more than its name and its strategy word,
    /// which the row already shows.
    /// </summary>
    private static bool SaysMore(string heading, PhraseRow row)
    {
        var name = row.Entry.Name ?? row.Key;
        if (heading == name || heading == name + ":" || heading == "define phrase " + name) return false;
        return row.Entry.Strategy is not { } strategy
            || heading != $"define phrase {name}, {PhraseStrategies.Word(strategy)}";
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

    /// <summary>
    /// The three columns of the header, of every row and of the new-phrase line. Name is as
    /// wide as the longest name in any of them, so every name is read in full, and Text has
    /// what is left (David, 2026-12-18: "the Name has to be displayed in full ... you can
    /// shorten the Text to make it work").
    /// </summary>
    private static Grid Columns() => new()
    {
        ColumnSpacing = 6,
        ColumnDefinitions =
        {
            new ColumnDefinition(UsedWidth, GridUnitType.Pixel),
            new ColumnDefinition(GridLength.Auto) { SharedSizeGroup = NameColumn, MinWidth = NameWidth },
            new ColumnDefinition(1, GridUnitType.Star),
        },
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
