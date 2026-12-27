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
// EDITING (D4, D5). ENTER or "Keep" asks the window for the change; this view edits no source.
// A phrase the story overrides shows the story's text in its box, marked "overridden", with the
// package's text under it and a button that takes the override out. While the author types, the
// package's answer shows under the box: how the text reads, or why it breaks the contract.
//
// WHAT IS TYPED OUTLIVES ITS BOX. A line scrolled out of view, or drawn again after a check, gets
// a new box, so typed text that is not kept is held in _drafts and put in the new one.
//
// Public interface: LanguageTabView (LoadStory, LoadPackage, LoadOverrides, ShowNoPackage,
// ShowPreviews, ShowNoPreviews, ShowOverridePreviews, ShowTyped, Say, Kept, ShowReport, ForgetStory,
// Refill, Redraw, JumpTo, Package, Voice, Rows, Search, Filter, Jump, Voices, Summary, Check,
// Export, Import, Notice, AddImport, Report, and the events the window answers); LanguageFilter; LanguageText;
// LanguageReportLine; LanguageRow and its kinds.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using Avalonia;
using Avalonia.Automation;
using Avalonia.Collections;
using Avalonia.Controls;
using Avalonia.Controls.Primitives;
using Avalonia.Controls.Templates;
using Avalonia.Layout;
using Avalonia.Media;
using Avalonia.Threading;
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

    /// <summary>The package's that the story overrides.</summary>
    Overridden,
}

/// <summary>One text on the tab: whose it is, and which of its texts.</summary>
/// <param name="Of">A message's id, or a story phrase's key.</param>
/// <param name="IsStorys">True for one of the story's own phrases.</param>
/// <param name="Index">Which of its texts, from 0.</param>
internal sealed record LanguageText(string Of, bool IsStorys, int Index);

/// <summary>One line of what Check Overrides found.</summary>
/// <param name="Text">What it says.</param>
/// <param name="Open">Opens the override it is about; null when it is about none.</param>
internal sealed record LanguageReportLine(string Text, Action? Open = null);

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
        /// <summary>The story's override of it; null when the story has none.</summary>
        public ComposeOverride? Override { get; init; }

        /// <summary>How each of the override's texts reads; null until the package has said.</summary>
        public IReadOnlyList<PhrasePreview>? OverridePreviews { get; init; }

        /// <summary>The package's language, which names its text beside an override.</summary>
        public string Language { get; init; } = "";

        /// <summary>False when no text of it can be changed: it has no name, or the overrides file is not imported.</summary>
        public bool CanEdit { get; init; }

        /// <summary>The texts in its boxes: the override's, or else the package's one.</summary>
        public IReadOnlyList<string> Texts => Override is { } of
            ? of.Texts.Select(text => OverrideText.ForEditing(text.Text, of.Verbatim)).ToArray()
            : new[] { Message.Template };

        /// <summary>The lines under one of its boxes.</summary>
        public IReadOnlyList<string> NotesUnder(int index)
        {
            var preview = Override is null ? Preview : OverridePreviews?.ElementAtOrDefault(index);
            return Says(preview, Texts[index], Message);
        }

        /// <summary>The variables a text of the message can use, and those it must.</summary>
        public static string Variables(MessageCatalogEntry message)
        {
            var must = message.Variables.Where(v => v.Required).Select(v => v.Name).ToArray();
            var may = message.Variables.Where(v => !v.Required).Select(v => v.Name).ToArray();
            if (must.Length + may.Length == 0) return "This phrase has no variables.";
            return string.Join(" ", new[]
            {
                must.Length == 0 ? null : $"Every text must use: {string.Join(", ", must)}.",
                may.Length == 0 ? null : $"A text can use: {string.Join(", ", may)}.",
            }.OfType<string>());
        }

        /// <summary>What a preview says of a text, as lines: what is wrong with it, or how it reads when that is not the text itself.</summary>
        public static IReadOnlyList<string> Says(PhrasePreview? preview, string text, MessageCatalogEntry message)
        {
            if (preview is null) return Array.Empty<string>();
            if (preview.Problem is { } problem) return new[] { $"This text can’t be used: {problem}", Variables(message) };
            return preview.Warnings.Concat(preview.Text is { } reads && reads != text ? new[] { $"Reads: {reads}" } : Array.Empty<string>()).ToArray();
        }

        /// <summary>The name a story overrides it by, or its id when it has none.</summary>
        public string Name => Message.Alias ?? Message.Id;

        /// <summary>The lines under its texts, in order: each text's own, then the phrase's.</summary>
        public IReadOnlyList<string> Notes
        {
            get
            {
                var notes = Enumerable.Range(0, Texts.Count).SelectMany(NotesUnder).ToList();
                notes.AddRange(PhraseNotes);
                return notes;
            }
        }

        /// <summary>The lines about the phrase as a whole.</summary>
        public IReadOnlyList<string> PhraseNotes
        {
            get
            {
                var notes = new List<string>();
                if (Override is { } of)
                {
                    notes.Add($"{Language}: {Message.Template}");
                    if (of.Strategy is { } strategy && of.Texts.Count > 1)
                    {
                        var says = PhraseStrategies.All.Where(s => PhraseStrategies.Word(s) == strategy).Select(PhraseStrategies.Says).FirstOrDefault();
                        notes.Add($"Its texts are given out {strategy}{(says is null ? "" : $": {says}")}.");
                    }
                    if (of.Verbatim)
                    {
                        notes.Add("This override is verbatim: it prints exactly as it is typed, braces and all.");
                        notes.AddRange(of.Breaks.Select(problem => $"This text can’t be used: {problem.Message}"));
                        if (of.Breaks.Count > 0) notes.Add(Variables(Message));
                    }
                    if (of.Conditional) notes.Add($"It has a “while” in {Path.GetFileName(of.File)}, line {of.Line}, and is used only when that is true.");
                }
                if (Message.Template != Message.Template.Trim(' '))
                    notes.Add("This phrase starts or ends with a space. Chord drops that space, so an override prints without it.");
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
    private IReadOnlyDictionary<string, ComposeOverride> _overrides = new Dictionary<string, ComposeOverride>();
    private IReadOnlyDictionary<string, IReadOnlyList<PhrasePreview>> _overridePreviews = new Dictionary<string, IReadOnlyList<PhrasePreview>>();
    private bool _canEdit;
    /// <summary>What the author has typed and not kept.</summary>
    private readonly Dictionary<LanguageText, Draft> _drafts = new();
    /// <summary>The box last drawn for each text.</summary>
    private readonly Dictionary<LanguageText, TextEditor> _editors = new();
    private readonly TextBlock _noticeText = new() { TextWrapping = TextWrapping.Wrap };
    private readonly Border _notice;
    private readonly StackPanel _reportLines = new() { Spacing = 4 };
    private readonly Border _report;
    private IReadOnlyList<LanguageReportLine> _reported = Array.Empty<LanguageReportLine>();

    /// <summary>A text typed and not kept.</summary>
    private sealed class Draft
    {
        public required string Text { get; set; }

        /// <summary>What the package says of it; null until it has.</summary>
        public PhrasePreview? Preview { get; set; }

        /// <summary>Why it was not kept; null when that has not been tried.</summary>
        public string? Refusal { get; set; }
    }

    /// <summary>One text's box on screen, and what changes with it.</summary>
    /// <param name="Box">The box.</param>
    /// <param name="Show">Shows what the draft, or its absence, calls for under the box.</param>
    internal sealed record TextEditor(PhraseTextBox Box, Button Keep, StackPanel Under, Action Show);

    /// <summary>Raised when the author picks another voice; <see cref="Voice"/> has it.</summary>
    public event Action? VoicePicked;

    /// <summary>Raised as a package phrase's text is typed, with the text.</summary>
    public event Action<MessageCatalogEntry, LanguageText, string>? Typed;

    /// <summary>Raised to keep a package phrase's text: its row, which text, and what was typed.</summary>
    public event Action<LanguageRow.PackagePhrase, LanguageText, string>? KeepRequested;

    /// <summary>Raised to keep a text of one of the story's own phrases.</summary>
    public event Action<PhraseRow, LanguageText, string>? KeepStoryRequested;

    /// <summary>Raised to take out a phrase's override.</summary>
    public event Action<LanguageRow.PackagePhrase>? UndoRequested;

    public LanguageTabView()
    {
        Search = new TextBox { PlaceholderText = "Find a phrase", MinHeight = 0, Padding = new Thickness(8, 4) };
        AutomationProperties.SetName(Search, "Find a phrase");
        Filter = Picker("Which phrases to list");
        Filter.ItemsSource = new[] { "All phrases", "Phrases that print", "Phrases that never print", "Overridden phrases" };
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

        Check = Pushable("Check Overrides");
        ToolTip.SetTip(Check, "Test the overrides in your saved files");
        Export = Pushable("Export…");
        ToolTip.SetTip(Export, "Write every phrase you can override to a CSV or JSON file");
        AutomationProperties.SetName(Export, "Export the list of phrases");
        Import = Pushable("Import…");
        ToolTip.SetTip(Import, "Change your story’s overrides to match a file you exported and edited");
        AutomationProperties.SetName(Import, "Import a list of phrases");
        AddImport = Pushable("Add the Import Line");
        _notice = new Border
        {
            IsVisible = false, Margin = new Thickness(8, 2, 8, 6), Padding = new Thickness(10, 6), CornerRadius = new CornerRadius(6),
            BorderThickness = new Thickness(1), BorderBrush = ThemeTokens.Warning,
            Child = new StackPanel { Spacing = 6, Children = { _noticeText, AddImport } },
        };
        var close = Pushable("Close");
        close.Click += (_, _) => ShowReport(Array.Empty<LanguageReportLine>());
        _report = new Border
        {
            IsVisible = false, Margin = new Thickness(8, 2, 8, 6), Padding = new Thickness(10, 6), CornerRadius = new CornerRadius(6),
            BorderThickness = new Thickness(1), BorderBrush = ThemeTokens.Border,
            Child = new StackPanel
            {
                Spacing = 6, Children = { new ScrollViewer { MaxHeight = 220, Content = _reportLines }, close },
            },
        };

        var top = new DockPanel { Margin = new Thickness(8, 6, 8, 2) };
        SetDock(_summary, Dock.Right);
        _summary.Margin = new Thickness(10, 0, 0, 0);
        top.Children.Add(_summary);
        top.Children.Add(Search);
        var pickers = new WrapPanel { Margin = new Thickness(8, 2, 8, 6), Children = { Filter, Jump, Voices, Check, Export, Import } };

        _list = new ItemsControl
        {
            ItemsPanel = new FuncTemplate<Panel?>(() => new VirtualizingStackPanel()),
            ItemsSource = _rows,
            ItemTemplate = new FuncDataTemplate<LanguageRow>((row, _) => row is null ? null : Draw(row)),
        };
        _scroll = new ScrollViewer { Content = _list, HorizontalScrollBarVisibility = ScrollBarVisibility.Disabled };

        SetDock(top, Dock.Top);
        SetDock(pickers, Dock.Top);
        SetDock(_notice, Dock.Top);
        SetDock(_report, Dock.Top);
        Children.Add(top);
        Children.Add(pickers);
        Children.Add(_notice);
        Children.Add(_report);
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

    /// <summary>The button that tests the saved overrides.</summary>
    public Button Check { get; }

    /// <summary>The button that writes the whole list to a file.</summary>
    public Button Export { get; }

    /// <summary>The button that makes the story's overrides match a file.</summary>
    public Button Import { get; }

    /// <summary>The button that adds the import line; it shows with <see cref="Notice"/>.</summary>
    public Button AddImport { get; }

    /// <summary>Why the package's phrases cannot be changed yet; null when nothing stops it.</summary>
    public string? Notice => _notice.IsVisible ? _noticeText.Text : null;

    /// <summary>What Check Overrides last found; empty when it is closed.</summary>
    public IReadOnlyList<LanguageReportLine> Report => _reported;

    /// <summary>The box, button and lines drawn for a text; null while it is not in view.</summary>
    internal TextEditor? EditorOf(LanguageText text) =>
        _editors.TryGetValue(text, out var editor) && TopLevel.GetTopLevel(editor.Box) is not null ? editor : null;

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

    /// <summary>Forgets what was typed and what Check Overrides found, because another story is open.</summary>
    public void ForgetStory()
    {
        _drafts.Clear();
        ShowReport(Array.Empty<LanguageReportLine>());
        Redraw();
    }

    /// <summary>Takes the story's overrides from a check.</summary>
    /// <param name="overrides">Those for the package's locale.</param>
    /// <param name="notice">Why none may be written yet; null when they may.</param>
    public void LoadOverrides(IReadOnlyList<ComposeOverride> overrides, string? notice)
    {
        var had = _overrides;
        _overrides = overrides.GroupBy(o => o.Name).ToDictionary(group => group.Key, group => group.First());
        // The previews belong to the texts they were made of.
        _overridePreviews = _overridePreviews
            .Where(pair => had.TryGetValue(pair.Key, out var old) && _overrides.TryGetValue(pair.Key, out var now)
                           && StoryOverrides.Signature(old) == StoryOverrides.Signature(now))
            .ToDictionary(pair => pair.Key, pair => pair.Value);
        _canEdit = notice is null;
        _noticeText.Text = notice;
        _notice.IsVisible = notice is not null;
        Refill();
    }

    /// <summary>Takes how the overrides' texts read, unless the author has picked another voice since.</summary>
    /// <param name="voice">The voice they were asked for in.</param>
    /// <param name="previews">Each override's previews, one for each text, by the message's name.</param>
    public void ShowOverridePreviews(PreviewVoice voice, IReadOnlyDictionary<string, IReadOnlyList<PhrasePreview>> previews)
    {
        if (voice != Voice) return;
        _overridePreviews = previews;
        Refill();
    }

    /// <summary>Takes what the package says of a text being typed, unless it has been typed over since.</summary>
    public void ShowTyped(LanguageText of, string text, PhrasePreview preview)
    {
        if (!_drafts.TryGetValue(of, out var draft) || draft.Text != text) return;
        draft.Preview = preview;
        EditorOf(of)?.Show();
    }

    /// <summary>Says why a text was not kept, under its box. What was typed stays in the box.</summary>
    /// <param name="of">The text.</param>
    /// <param name="typed">What was typed.</param>
    /// <param name="why">The reason, as sentences.</param>
    public void Say(LanguageText of, string typed, string why)
    {
        if (!_drafts.TryGetValue(of, out var draft)) _drafts[of] = draft = new Draft { Text = typed };
        // Typed over while it was being tried: the reason is about a text that has gone.
        if (draft.Text != typed) return;
        draft.Refusal = why;
        EditorOf(of)?.Show();
    }

    /// <summary>Forgets what was typed in a box, because the story holds it now.</summary>
    public void Kept(LanguageText of, string typed)
    {
        if (!_drafts.TryGetValue(of, out var draft) || draft.Text != typed) return;
        _drafts.Remove(of);
        EditorOf(of)?.Show();
    }

    /// <summary>Shows what Check Overrides found, or a reason something else was not done; no lines closes it.</summary>
    public void ShowReport(IReadOnlyList<LanguageReportLine> lines)
    {
        _reported = lines;
        _report.IsVisible = lines.Count > 0;
        DrawReport();
    }

    private void DrawReport()
    {
        _reportLines.Children.Clear();
        foreach (var line in _reported)
        {
            var said = Ink(line.Text, FontPreference.PanelSize);
            if (line.Open is not { } open)
            {
                _reportLines.Children.Add(said);
                continue;
            }
            var button = new Button
            {
                Content = said, HorizontalAlignment = HorizontalAlignment.Stretch, HorizontalContentAlignment = HorizontalAlignment.Left,
                Padding = new Thickness(6, 3),
            };
            AutomationProperties.SetName(button, $"Open: {line.Text}");
            button.Click += (_, _) => open();
            _reportLines.Children.Add(button);
        }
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
        DrawReport();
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
        foreach (var control in new TemplatedControl[] { Search, Filter, Jump, Voices, Check, Export, Import, AddImport })
        {
            control.FontSize = size;
            control.FontFamily = FontPreference.PanelFamily;
        }
        _summary.FontSize = size - 1;
        _summary.FontFamily = FontPreference.PanelFamily;
        _summary.Foreground = ThemeTokens.ForegroundDim;
        _summary.Text = Package is { } package ? $"{package.LanguageName}, {package.Messages.Count:N0} phrases" : "";
        Voices.IsVisible = Package?.Voices.Count > 0;
        Check.IsVisible = Export.IsVisible = Import.IsVisible = Package is not null;
        _noticeText.FontSize = size;
        _noticeText.FontFamily = FontPreference.PanelFamily;
        _noticeText.Foreground = ThemeTokens.Foreground;

        var writing = _editors.FirstOrDefault(pair => pair.Value.Box.IsFocused);
        var caret = writing.Value?.Box.CaretIndex ?? 0;
        Change(WorkOut());
        // A line drawn again has a new box, so the author is put back in it once it is drawn.
        if (writing.Key is { } text)
        {
            Dispatcher.UIThread.Post(() =>
            {
                if (EditorOf(text) is not { Box: var box } || ReferenceEquals(box, writing.Value!.Box)) return;
                box.Focus();
                box.CaretIndex = Math.Min(caret, box.Text?.Length ?? 0);
            }, DispatcherPriority.Background);
        }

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
            .Where(m => filter switch
            {
                LanguageFilter.All => true,
                LanguageFilter.Overridden => m.Alias is { } alias && _overrides.ContainsKey(alias),
                _ => (m.NeverPrints == true) == (filter == LanguageFilter.NeverPrints),
            })
            .Select(m => new LanguageRow.PackagePhrase(m, _previews.GetValueOrDefault(m.Id),
                _sameWords.GetValueOrDefault(m.Id, Array.Empty<string>()))
            {
                Override = _overrides.GetValueOrDefault(m.Alias ?? ""),
                OverridePreviews = _overridePreviews.GetValueOrDefault(m.Alias ?? ""),
                Language = package.LanguageName,
                CanEdit = _canEdit && m.Alias is not null,
            })
            .Where(row => Found(row.Texts.Concat(row.OverridePreviews?.Select(p => p.Text) ?? Array.Empty<string?>())
                .Concat(new[] { row.Message.Alias, row.Message.Id, row.Message.Template, row.Preview?.Text }).ToArray()))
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
        if (rows.Count == 0)
            rows.Add(new LanguageRow.Words(words.Length == 0 && filter == LanguageFilter.Overridden
                ? "Your story overrides no phrases." : "No phrase has those words."));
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
                var cell = new StackPanel { Spacing = 3 };
                for (var i = 0; i < phrase.Texts.Count; i++)
                {
                    var text = new LanguageText(phrase.Key, IsStorys: true, i);
                    cell.Children.Add(Editor(text, phrase.Key, PhraseText.ForEditing(phrase.Texts[i], verbatim), true, size,
                        _ => Array.Empty<string>(), typed => KeepStoryRequested?.Invoke(phrase, text, typed), null));
                }
                cell.Children.Add(Note(places, size));
                return Phrase(NameCell(phrase.Key, null, false, size), cell);
            }

            case LanguageRow.PackagePhrase phrase:
            {
                var cell = new StackPanel { Spacing = 3 };
                for (var i = 0; i < phrase.Texts.Count; i++)
                {
                    var (index, text) = (i, new LanguageText(phrase.Message.Id, IsStorys: false, i));
                    cell.Children.Add(Editor(text, phrase.Name, phrase.Texts[i], phrase.CanEdit, size,
                        draft => draft is null ? phrase.NotesUnder(index) : LanguageRow.PackagePhrase.Says(draft.Preview, draft.Text, phrase.Message),
                        typed => KeepRequested?.Invoke(phrase, text, typed),
                        // The package previews prose; a verbatim text prints as it is typed.
                        phrase.Override?.Verbatim == true ? null : typed => Typed?.Invoke(phrase.Message, text, typed)));
                }
                foreach (var said in phrase.PhraseNotes) cell.Children.Add(Note(said, size));
                if (phrase.Override is not null)
                {
                    var undo = Pushable("Undo Override");
                    undo.FontSize = size - 1;
                    undo.FontFamily = FontPreference.PanelFamily;
                    AutomationProperties.SetName(undo, $"Undo Override of {phrase.Name}");
                    undo.Click += (_, _) => UndoRequested?.Invoke(phrase);
                    cell.Children.Add(undo);
                }
                return Phrase(NameCell(phrase.Name, phrase.Message.Id, phrase.Override is not null, size), cell);
            }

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

    /// <summary>A text's box, with "Keep" and what is said of the text under it.</summary>
    /// <param name="of">The text.</param>
    /// <param name="name">The phrase's name, which the box is read out by.</param>
    /// <param name="shown">The text as the story or the package has it.</param>
    /// <param name="canEdit">False for a box that only shows the text.</param>
    /// <param name="size">The author's text size.</param>
    /// <param name="notes">The lines under the box, for what is typed or, given null, for the text as it is.</param>
    /// <param name="keep">Asks for what was typed to be kept.</param>
    /// <param name="typing">Told of each text typed; null when nobody asks.</param>
    private Control Editor(LanguageText of, string name, string shown, bool canEdit, double size,
        Func<Draft?, IReadOnlyList<string>> notes, Action<string> keep, Action<string>? typing)
    {
        // Typed back to what it was, or kept: there is nothing left to hold. A refused text is held
        // all the same: the story still has it until it is taken back, and the line can be drawn then.
        if (_drafts.TryGetValue(of, out var held) && held.Text == shown && held.Refusal is null) _drafts.Remove(of);
        var box = new PhraseTextBox
        {
            Text = _drafts.TryGetValue(of, out held) ? held.Text : shown, IsReadOnly = !canEdit, AcceptsReturn = true,
            FontSize = size, FontFamily = FontPreference.PanelFamily,
        };
        AutomationProperties.SetName(box, name);
        var button = new Button { Content = "Keep", FontSize = size - 1, Padding = new Thickness(8, 1) };
        AutomationProperties.SetName(button, $"Keep the text of {name}");
        var under = new StackPanel { Spacing = 2 };

        void Show()
        {
            var draft = _drafts.GetValueOrDefault(of);
            button.IsVisible = draft is not null;
            under.Children.Clear();
            if (draft?.Refusal is { } refusal)
            {
                var why = Note(refusal, size);
                why.Foreground = ThemeTokens.BadgeBackground;
                under.Children.Add(why);
            }
            foreach (var note in notes(draft)) under.Children.Add(Note(note, size));
        }

        box.TextChanged += (_, _) =>
        {
            var text = box.Text ?? "";
            // Filling the box says so too.
            if (text == (_drafts.GetValueOrDefault(of)?.Text ?? shown)) return;
            if (text == shown) _drafts.Remove(of);
            else
            {
                _drafts[of] = new Draft { Text = text };
                typing?.Invoke(text);
            }
            Show();
        };
        void Ask()
        {
            if (canEdit && _drafts.TryGetValue(of, out var draft)) keep(draft.Text);
        }
        box.KeepRequested += Ask;
        button.Click += (_, _) => Ask();

        _editors[of] = new TextEditor(box, button, under, Show);
        Show();
        return new StackPanel { Spacing = 3, Children = { box, button, under } };
    }

    /// <summary>A phrase's name, with "overridden" under it when the story overrides it.</summary>
    private static Control NameCell(string name, string? id, bool overridden, double size)
    {
        var label = Ink(name, size - 1, family: FontPreference.PanelMonoFamily);
        if (id is not null) ToolTip.SetTip(label, id);
        var cell = new StackPanel { Spacing = 4, Margin = new Thickness(0, 4, 0, 0), Children = { label } };
        if (overridden)
        {
            var mark = Ink("overridden", size - 2);
            mark.Foreground = ThemeTokens.Accent;
            cell.Children.Add(new Border
            {
                Child = mark, HorizontalAlignment = HorizontalAlignment.Left, Padding = new Thickness(6, 1),
                CornerRadius = new CornerRadius(8), BorderThickness = new Thickness(1), BorderBrush = ThemeTokens.Accent,
            });
        }
        return cell;
    }

    /// <summary>A phrase's line: its name at the left, its texts at the right.</summary>
    private static Grid Phrase(Control name, Control texts)
    {
        var grid = new Grid
        {
            Margin = new Thickness(14, 5), ColumnSpacing = 10,
            ColumnDefinitions = { new ColumnDefinition(NameWidth, GridUnitType.Pixel), new ColumnDefinition(1, GridUnitType.Star) },
        };
        Grid.SetColumn(texts, 1);
        grid.Children.Add(name);
        grid.Children.Add(texts);
        return grid;
    }

    private static TextBlock Note(string text, double size)
    {
        var line = Ink(text, size - 1, dim: true);
        line.Margin = new Thickness(7, 0, 0, 0);
        return line;
    }

    /// <summary>A button that looks like one: it has a border and a fill (David, 2026-12-26).</summary>
    private static Button Pushable(string label) => new()
    {
        Content = label, HorizontalAlignment = HorizontalAlignment.Left, MinHeight = 0, Padding = new Thickness(10, 3),
        Margin = new Thickness(0, 0, 6, 4), Background = ThemeTokens.RailBackground,
        BorderBrush = ThemeTokens.Border, BorderThickness = new Thickness(1), CornerRadius = new CornerRadius(4),
    };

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
