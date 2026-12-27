// The Language tab (ADR-422 D1 to D3): the story's own phrases, then every phrase of the
// language package the story plays in, by group and section, each with its name, its text and
// how it reads to a player. After the mock "D: a second tab, Language".
//
// IT NAMES NO LANGUAGE. The language's name, the groups, the sections, the voices and the
// sample values in the previews all come from the package (D1), so a second package needs no
// change here.
//
// A LONG LIST. The package has over a thousand phrases, so the list draws only the rows in
// view, and a section shows its phrases once it is opened. A search opens every section that
// has a match. All the words typed must be in one of a phrase's name, id, text or preview.
//
// ONLY THE LINES THAT DIFFER ARE CHANGED. The list guesses the height of a line it has not
// drawn, and guesses again when it is given a new list, which moves everything under the
// author's eyes. So a section that opens adds its lines to the list there is (Change).
//
// Texts are shown and not yet changed: editing is the next phase of the plan, and until then
// the boxes are read-only.
//
// Public interface: LanguageTabView (LoadStory, LoadPackage, ShowNoPackage, ShowPreviews,
// ShowNoPreviews, Refill, Redraw, JumpTo, Package, Voice, VoicePicked, Rows, Search, Filter, Jump,
// Voices, Summary); LanguageFilter; LanguageRow and its kinds.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using Avalonia;
using Avalonia.Automation;
using Avalonia.Collections;
using Avalonia.Controls;
using Avalonia.Controls.Primitives;
using Avalonia.Controls.Templates;
using Avalonia.Layout;
using Avalonia.Media;
using PaneHost.Hosting;
using PaneHost.Protocol;
using PaneHost.Theme;

namespace PaneHost.Shell;

/// <summary>Which phrases the tab lists.</summary>
internal enum LanguageFilter
{
    /// <summary>The story's and all of the package's.</summary>
    All,

    /// <summary>The package's that Sharpee prints.</summary>
    Prints,

    /// <summary>The package's that Sharpee never prints.</summary>
    NeverPrints,
}

/// <summary>One line of the tab's list.</summary>
internal abstract record LanguageRow
{
    /// <summary>The bar over the story's phrases, or over the package's.</summary>
    public sealed record Heading(string Title, int Count, string? Note) : LanguageRow;

    /// <summary>The bar over one of the package's groups.</summary>
    public sealed record Group(string Title, int Count) : LanguageRow;

    /// <summary>The line that opens and closes a section of a group.</summary>
    public sealed record Section(string InGroup, string Title, int Count, bool IsOpen) : LanguageRow;

    /// <summary>One of the story's own phrases.</summary>
    public sealed record StoryPhrase(PhraseRow Phrase) : LanguageRow;

    /// <summary>One of the package's phrases.</summary>
    /// <param name="Message">The message, as the package lists it.</param>
    /// <param name="Preview">How it reads in the voice picked; null until the package has said.</param>
    /// <param name="SameWords">For a phrase that never prints, the names of those that print and have the same text.</param>
    public sealed record PackagePhrase(MessageCatalogEntry Message, PhrasePreview? Preview, IReadOnlyList<string> SameWords) : LanguageRow
    {
        /// <summary>The name a story overrides it by, or its id when it has none.</summary>
        public string Name => Message.Alias ?? Message.Id;

        /// <summary>The lines under its text, in order.</summary>
        public IReadOnlyList<string> Notes
        {
            get
            {
                var notes = new List<string>();
                if (Preview?.Problem is { } problem) notes.Add($"No preview: {problem}");
                else if (Preview?.Text is { } text && text != Message.Template) notes.Add($"Reads: {text}");
                if (Message.NeverPrints == true)
                {
                    notes.Add("Sharpee never prints this phrase, so changing it would do nothing."
                        + (SameWords.Count == 0 ? "" : $" Printed with the same words: {string.Join(", ", SameWords)}."));
                }
                return notes;
            }
        }
    }

    /// <summary>A line of plain words, where there is nothing to list.</summary>
    public sealed record Words(string Text) : LanguageRow;
}

/// <summary>The tab.</summary>
internal sealed class LanguageTabView : DockPanel
{
    /// <summary>The heading over the story's phrases, and its place in the jump list.</summary>
    public const string YourStory = "Your story";

    private const double NameWidth = 170;

    private readonly TextBlock _summary = new() { VerticalAlignment = VerticalAlignment.Center };
    private readonly ItemsControl _list;
    private readonly ScrollViewer _scroll;
    private readonly HashSet<(string Group, string Section)> _open = new();
    private IReadOnlyDictionary<string, PhrasePreview> _previews = new Dictionary<string, PhrasePreview>();
    /// <summary>For each message that never prints, the names of those that print and have the same text.</summary>
    private IReadOnlyDictionary<string, IReadOnlyList<string>> _sameWords = new Dictionary<string, IReadOnlyList<string>>();
    private readonly AvaloniaList<LanguageRow> _rows = new();
    private PhraseBook? _story;
    private string? _noPackage;
    private string? _noPreviews;
    /// <summary>True while the pickers are filled by code, when a change in them is not the author's.</summary>
    private bool _filling;

    /// <summary>Raised when the author picks another voice; <see cref="Voice"/> has it.</summary>
    public event Action? VoicePicked;

    public LanguageTabView()
    {
        Search = new TextBox { PlaceholderText = "Find a phrase", MinHeight = 0, Padding = new Thickness(8, 4) };
        AutomationProperties.SetName(Search, "Find a phrase");
        Filter = Picker("Which phrases to list");
        Filter.ItemsSource = new[] { "All phrases", "Phrases that print", "Phrases that never print" };
        Filter.SelectedIndex = 0;
        Jump = Picker("Go to a group");
        Jump.PlaceholderText = "Go to…";
        Voices = Picker("Who is acting in the previews");

        Search.TextChanged += (_, _) => { Refill(); _scroll!.Offset = default; };
        Filter.SelectionChanged += (_, _) => { Refill(); _scroll!.Offset = default; };
        Jump.SelectionChanged += (_, _) =>
        {
            if (_filling || Jump.SelectedItem is not string title) return;
            JumpTo(title);
            // Left empty, so the same group can be picked again.
            _filling = true;
            Jump.SelectedIndex = -1;
            _filling = false;
        };
        Voices.SelectionChanged += (_, _) =>
        {
            if (!_filling && Voice is not null) VoicePicked?.Invoke();
        };

        var top = new DockPanel { Margin = new Thickness(8, 6, 8, 2) };
        SetDock(_summary, Dock.Right);
        _summary.Margin = new Thickness(10, 0, 0, 0);
        top.Children.Add(_summary);
        top.Children.Add(Search);
        var pickers = new WrapPanel { Margin = new Thickness(8, 2, 8, 6), Children = { Filter, Jump, Voices } };

        _list = new ItemsControl
        {
            ItemsPanel = new FuncTemplate<Panel?>(() => new VirtualizingStackPanel()),
            ItemsSource = _rows,
            ItemTemplate = new FuncDataTemplate<LanguageRow>((row, _) => row is null ? null : Draw(row)),
        };
        _scroll = new ScrollViewer { Content = _list, HorizontalScrollBarVisibility = ScrollBarVisibility.Disabled };

        SetDock(top, Dock.Top);
        SetDock(pickers, Dock.Top);
        Children.Add(top);
        Children.Add(pickers);
        Children.Add(_scroll);
        Refill();
    }

    /// <summary>The box words are searched for in.</summary>
    public TextBox Search { get; }

    /// <summary>The picker of <see cref="LanguageFilter"/>, in its order.</summary>
    public ComboBox Filter { get; }

    /// <summary>The picker that goes to the story's phrases or to a group.</summary>
    public ComboBox Jump { get; }

    /// <summary>The picker of the package's voices.</summary>
    public ComboBox Voices { get; }

    /// <summary>The language's name and how many phrases it has, beside the search box.</summary>
    public string Summary => _summary.Text ?? "";

    /// <summary>The package listed; null before it is read and when it could not be.</summary>
    public MessageCatalog? Package { get; private set; }

    /// <summary>The voice the previews are asked for in; null when there is no package.</summary>
    public PreviewVoice? Voice => Package?.Voices.ElementAtOrDefault(Voices.SelectedIndex);

    /// <summary>Every line of the list, in view or not.</summary>
    public IReadOnlyList<LanguageRow> Rows => _rows;

    /// <summary>How far down the list is scrolled.</summary>
    internal double ScrolledTo => _scroll.Offset.Y;

    /// <summary>Takes the story's phrases from a check.</summary>
    /// <param name="book">The phrase table, or null before a clean check.</param>
    public void LoadStory(PhraseBook? book)
    {
        _story = book;
        Refill();
    }

    /// <summary>Takes the package's messages, with its first voice picked.</summary>
    public void LoadPackage(MessageCatalog package)
    {
        Package = package;
        _noPackage = null;
        _previews = new Dictionary<string, PhrasePreview>();
        var printed = package.Messages.Where(m => m.NeverPrints != true).ToLookup(m => m.Template, m => m.Alias ?? m.Id);
        _sameWords = package.Messages.Where(m => m.NeverPrints == true)
            .ToDictionary(m => m.Id, m => (IReadOnlyList<string>)printed[m.Template].ToArray());
        _filling = true;
        Voices.ItemsSource = package.Voices.Select(voice => voice.Label).ToArray();
        Voices.SelectedIndex = package.Voices.Count > 0 ? 0 : -1;
        _filling = false;
        Refill();
    }

    /// <summary>Says why no phrases of a package are listed.</summary>
    public void ShowNoPackage(string why)
    {
        Package = null;
        _noPackage = why;
        Refill();
    }

    /// <summary>Takes the previews of every message, unless the author has picked another voice since.</summary>
    /// <param name="voice">The voice they were asked for in.</param>
    /// <param name="previews">Each message's preview, by its id.</param>
    public void ShowPreviews(PreviewVoice voice, IReadOnlyDictionary<string, PhrasePreview> previews)
    {
        if (voice != Voice) return;
        _previews = previews;
        _noPreviews = null;
        Refill();
    }

    /// <summary>Says why the phrases have no previews.</summary>
    public void ShowNoPreviews(string why)
    {
        _previews = new Dictionary<string, PhrasePreview>();
        _noPreviews = why;
        Refill();
    }

    /// <summary>Scrolls to the story's phrases or to one of the package's groups.</summary>
    /// <param name="title">The heading's or the group's title, as <see cref="Jump"/> lists it.</param>
    public void JumpTo(string title)
    {
        var index = Rows.ToList().FindIndex(row => TitleOf(row) == title);
        if (index < 0) return;
        _list.ScrollIntoView(index);
        UpdateLayout();
        // Scrolling into view stops as soon as the line shows, which may be at the bottom.
        if (_list.ContainerFromIndex(index)?.TranslatePoint(default, _list) is { } at)
            _scroll.Offset = new Vector(0, at.Y);
    }

    /// <summary>A line's title when it is one the author can jump to.</summary>
    private static string? TitleOf(LanguageRow row) => row switch
    {
        LanguageRow.Heading { Title: YourStory } => YourStory,
        LanguageRow.Group group => group.Title,
        _ => null,
    };

    /// <summary>Draws every line again, in the author's font.</summary>
    public void Redraw()
    {
        var place = _scroll.Offset;
        _rows.Clear();
        Refill();
        _scroll.Offset = place;
    }

    /// <summary>
    /// Changes the list into <paramref name="wanted"/>, leaving every line before the first
    /// that differs and after the last as it is.
    /// </summary>
    private void Change(IReadOnlyList<LanguageRow> wanted)
    {
        var start = 0;
        while (start < _rows.Count && start < wanted.Count && _rows[start] == wanted[start]) start++;
        var after = 0;
        while (after < _rows.Count - start && after < wanted.Count - start && _rows[^(after + 1)] == wanted[^(after + 1)]) after++;

        var (had, has) = (_rows.Count - start - after, wanted.Count - start - after);
        // The lines both have, one for one: a section's own line, or phrases with new previews.
        for (var i = start; i < start + Math.Min(had, has); i++)
        {
            if (_rows[i] != wanted[i]) _rows[i] = wanted[i];
        }
        if (had > has) _rows.RemoveRange(start + has, had - has);
        else if (has > had) _rows.InsertRange(start + had, wanted.Skip(start + had).Take(has - had).ToArray());
    }

    /// <summary>Works the list out again and draws the lines that changed.</summary>
    public void Refill()
    {
        var size = FontPreference.PanelSize;
        foreach (var control in new TemplatedControl[] { Search, Filter, Jump, Voices })
        {
            control.FontSize = size;
            control.FontFamily = FontPreference.PanelFamily;
        }
        _summary.FontSize = size - 1;
        _summary.FontFamily = FontPreference.PanelFamily;
        _summary.Foreground = ThemeTokens.ForegroundDim;
        _summary.Text = Package is { } package ? $"{package.LanguageName}, {package.Messages.Count:N0} phrases" : "";
        Voices.IsVisible = Package?.Voices.Count > 0;

        Change(WorkOut());

        var titles = Rows.Select(TitleOf).OfType<string>().ToArray();
        if (Jump.ItemsSource is not string[] shown || !shown.SequenceEqual(titles))
        {
            _filling = true;
            Jump.ItemsSource = titles;
            Jump.SelectedIndex = -1;
            _filling = false;
        }
    }

    private List<LanguageRow> WorkOut()
    {
        var words = Plain(Search.Text ?? "").Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries);
        bool Found(params string?[] fields) =>
            words.Length == 0 || fields.Any(field => field is not null && Plain(field) is var plain && words.All(plain.Contains));
        var filter = (LanguageFilter)Math.Max(0, Filter.SelectedIndex);
        var rows = new List<LanguageRow>();

        if (filter == LanguageFilter.All)
        {
            var phrases = (_story?.Declared ?? Array.Empty<PhraseRow>())
                .Where(row => Found(row.Texts.Prepend(row.Key).ToArray())).ToArray();
            if (words.Length == 0 || phrases.Length > 0)
            {
                rows.Add(new LanguageRow.Heading(YourStory, phrases.Length, "also in Phrases"));
                if (_story is null) rows.Add(new LanguageRow.Words("Your phrases will show here once the story has no errors."));
                else if (phrases.Length == 0) rows.Add(new LanguageRow.Words("Your story has no phrases yet."));
                rows.AddRange(phrases.Select(row => new LanguageRow.StoryPhrase(row)));
            }
        }

        if (Package is not { } package)
        {
            rows.Add(new LanguageRow.Words(_noPackage ?? "Reading the list of phrases…"));
            return rows;
        }

        var listed = package.Messages
            .Where(m => filter == LanguageFilter.All || (m.NeverPrints == true) == (filter == LanguageFilter.NeverPrints))
            .Select(m => new LanguageRow.PackagePhrase(m, _previews.GetValueOrDefault(m.Id),
                _sameWords.GetValueOrDefault(m.Id, Array.Empty<string>())))
            .Where(row => Found(row.Message.Alias, row.Message.Id, row.Message.Template, row.Preview?.Text))
            .ToArray();
        if (listed.Length > 0) rows.Add(new LanguageRow.Heading(package.LanguageName, listed.Length, null));
        if (_noPreviews is { } why) rows.Add(new LanguageRow.Words(why));
        // GroupBy keeps the order each group and section is first met in, which is the package's.
        foreach (var group in listed.GroupBy(row => row.Message.Group))
        {
            rows.Add(new LanguageRow.Group(group.Key, group.Count()));
            foreach (var section in group.GroupBy(row => row.Message.Section))
            {
                var open = words.Length > 0 || _open.Contains((group.Key, section.Key));
                rows.Add(new LanguageRow.Section(group.Key, section.Key, section.Count(), open));
                if (open) rows.AddRange(section);
            }
        }
        if (rows.Count == 0) rows.Add(new LanguageRow.Words("No phrase has those words."));
        return rows;
    }

    /// <summary>A text as it is searched: lower case, with straight quotation marks for curly ones.</summary>
    private static string Plain(string text) => text.ToLowerInvariant()
        .Replace('’', '\'').Replace('‘', '\'').Replace('“', '"').Replace('”', '"');

    /// <summary>Opens a section, or closes it. A search keeps every section it lists open.</summary>
    internal void Toggle(LanguageRow.Section section)
    {
        if (!_open.Remove((section.InGroup, section.Title))) _open.Add((section.InGroup, section.Title));
        Refill();
    }

    // ── Drawing a line ──────────────────────────────────────────────────────

    private Control Draw(LanguageRow row)
    {
        var size = FontPreference.PanelSize;
        switch (row)
        {
            case LanguageRow.Heading heading:
                return Bar(ThemeTokens.RailBackground, Ink(heading.Title, size, bold: true), Ink($"{heading.Count:N0}", size - 1, dim: true),
                    heading.Note is { } note ? Ink(note, size - 1, dim: true) : null);

            case LanguageRow.Group group:
                return Bar(ThemeTokens.ProjectBackground, Ink(group.Title, size, bold: true), Ink($"{group.Count:N0}", size - 1, dim: true), null);

            case LanguageRow.Section section:
            {
                var fold = new Button
                {
                    HorizontalAlignment = HorizontalAlignment.Stretch, HorizontalContentAlignment = HorizontalAlignment.Left,
                    Background = Brushes.Transparent, Padding = new Thickness(14, 4),
                    Content = new StackPanel
                    {
                        Orientation = Orientation.Horizontal, Spacing = 8,
                        Children = { Ink(section.IsOpen ? "▾" : "▸", size), Ink(section.Title, size), Ink($"{section.Count:N0}", size - 1, dim: true) },
                    },
                };
                AutomationProperties.SetName(fold, $"{section.Title}, {section.Count} phrases, {(section.IsOpen ? "open" : "closed")}");
                fold.Click += (_, _) => Toggle(section);
                return fold;
            }

            case LanguageRow.StoryPhrase { Phrase: var phrase }:
            {
                var verbatim = phrase.Entry.Verbatim == true;
                var places = phrase.UseCount == 1 ? "used in 1 place" : $"used in {phrase.UseCount} places";
                return Phrase(phrase.Key, null, phrase.Texts.Select(text => PhraseText.ForEditing(text, verbatim)), new[] { places }, size);
            }

            case LanguageRow.PackagePhrase phrase:
                return Phrase(phrase.Name, phrase.Message.Id, new[] { phrase.Message.Template }, phrase.Notes, size);

            case LanguageRow.Words words:
            {
                var said = Ink(words.Text, size, dim: true);
                said.Margin = new Thickness(14, 8);
                return said;
            }

            default:
                throw new ArgumentOutOfRangeException(nameof(row), row, "not a line of the Language tab");
        }
    }

    /// <summary>A phrase's line: its name at the left; its texts, each in a box, with its notes under them.</summary>
    private static Control Phrase(string name, string? id, IEnumerable<string> texts, IEnumerable<string> notes, double size)
    {
        var label = Ink(name, size - 1, family: FontPreference.PanelMonoFamily);
        label.Margin = new Thickness(0, 4, 0, 0);
        if (id is not null) ToolTip.SetTip(label, id);

        var cell = new StackPanel { Spacing = 3 };
        foreach (var text in texts)
        {
            var box = new TextBox
            {
                Text = text, IsReadOnly = true, AcceptsReturn = true, TextWrapping = TextWrapping.Wrap,
                MinHeight = 0, Padding = new Thickness(6, 3), FontSize = size, FontFamily = FontPreference.PanelFamily,
            };
            AutomationProperties.SetName(box, name);
            cell.Children.Add(box);
        }
        foreach (var note in notes)
        {
            var line = Ink(note, size - 1, dim: true);
            line.Margin = new Thickness(7, 0, 0, 0);
            cell.Children.Add(line);
        }

        var grid = new Grid
        {
            Margin = new Thickness(14, 5), ColumnSpacing = 10,
            ColumnDefinitions = { new ColumnDefinition(NameWidth, GridUnitType.Pixel), new ColumnDefinition(1, GridUnitType.Star) },
        };
        Grid.SetColumn(cell, 1);
        grid.Children.Add(label);
        grid.Children.Add(cell);
        return grid;
    }

    private static Border Bar(IBrush background, TextBlock title, TextBlock count, TextBlock? note)
    {
        var line = new DockPanel();
        if (note is not null)
        {
            SetDock(note, Dock.Right);
            line.Children.Add(note);
        }
        line.Children.Add(new StackPanel { Orientation = Orientation.Horizontal, Spacing = 10, Children = { title, count } });
        return new Border { Background = background, Padding = new Thickness(14, 6), Child = line };
    }

    private static ComboBox Picker(string name)
    {
        var picker = new ComboBox { MinHeight = 0, Padding = new Thickness(8, 3), Margin = new Thickness(0, 0, 6, 4) };
        AutomationProperties.SetName(picker, name);
        ToolTip.SetTip(picker, name);
        return picker;
    }

    private static TextBlock Ink(string text, double size, bool bold = false, bool dim = false, FontFamily? family = null) => new()
    {
        Text = text, FontSize = size, TextWrapping = TextWrapping.Wrap,
        FontWeight = bold ? FontWeight.SemiBold : FontWeight.Normal,
        Foreground = dim ? ThemeTokens.ForegroundDim : ThemeTokens.Foreground,
        FontFamily = family ?? FontPreference.PanelFamily,
    };
}
