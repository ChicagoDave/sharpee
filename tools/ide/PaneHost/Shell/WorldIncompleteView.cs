// The candidate list behind Research's questions 3 and 4 (ADR-411 D7; ADR-321 D5, D6, D12,
// D21-D26): things the story declares and never describes, and nouns the author's own prose
// uses that the game does not know, as cards the author can act on. It was the World tab's
// Incomplete view; it is no longer a tab.
//
// IT IS A CANDIDATE LIST, NEVER AN ERROR LIST (D6). The wording says where a player will
// reach for something; nothing here blocks a build or claims a defect.
//
// THE LAYOUT IS ADR-411 D7'S, AS THE CANVAS'S CHOSEN BOARD DRAWS IT. ShowClasses says which
// question's list this is:
//   - Question 4 (three kinds): ONE row of tabs, the kinds — Synonyms, Ambiguous, Not in the
//     game — then the All / Remaining / Ignored switch, then one list under headings that say
//     where each noun appears: "In item descriptions", "In room and scenery descriptions",
//     and "In other text" when the story has any (David's ruling, 2026-12-06). The Story,
//     Tools, Atmosphere tabs are gone; a row's role still ranks it inside its heading.
//   - Question 3 (one class, Undescribed): no tabs and no headings, the switch and one list.
//
// WHAT THIS HEAD DOES NOT PORT (David's Q3 ruling (d), 2026-11-29). The macOS head re-reads
// every passage with Apple's NLTagger and unions what it finds with the analyzer's findings
// (D11). There is no cross-platform NLTagger, so this view lists the `sharpee world-index`
// document's findings as they are — they already carry ADR-407's portable `compromise`
// tagger. The macOS head therefore lists more candidates than this one for the same story:
// +97 on fernhill and +11 on lodge, measured in docs/work/avalonia-feature-complete/parity.md.
// Moving the refinement into packages/lang-en-us is a later platform discussion.
//
// THE CARD OFFERS, IT DOES NOT DO. Dismissals are this view's own business (the ignore list
// beside the story, D22). Every other button is an edit to the story or a jump into it, and
// both belong to the window, which owns the editor: they go up through ApplyOffer and
// RevealDestination. The view keeps the session's record of what was done (D25) so a card
// answers for itself until the next build.
//
// Public interface: WorldIncompleteView (Show, ShowEmpty, ShowClasses, Classes, CandidateCount,
// Counts, SelectedClass, Showing, SelectClass, SelectShowing, ListedRows, ListedHeadings,
// ClassTitles, ShowsClassStrip, PlaceholderText, Ignores, PerformAsync, RevealDestination,
// ApplyOffer).
// Owner context: tools/ide — the Avalonia desktop head's shell.

using Avalonia;
using Avalonia.Controls;
using Avalonia.Controls.Primitives;
using Avalonia.Layout;
using Avalonia.Media;
using PaneHost.Protocol;
using PaneHost.Theme;

namespace PaneHost.Shell;

/// <summary>The candidate list behind Research's questions 3 and 4.</summary>
public sealed class WorldIncompleteView : Grid
{
    private readonly TabStripView _classStrip = new();
    private readonly StackPanel _showingSwitch = new() { Orientation = Orientation.Horizontal, Spacing = 2, Margin = new Thickness(0, 0, 8, 0) };
    private readonly ToggleButton[] _showingButtons;
    private readonly StackPanel _cards = new() { Spacing = 6, Margin = new Thickness(8) };
    private readonly ScrollViewer _scroll;
    private readonly TextBlock _placeholder = new()
    {
        FontSize = 11, TextWrapping = TextWrapping.Wrap, TextAlignment = TextAlignment.Center,
        HorizontalAlignment = HorizontalAlignment.Center, VerticalAlignment = VerticalAlignment.Center,
        Margin = new Thickness(16), Foreground = ThemeTokens.ForegroundFaint,
    };

    private WorldIndexDocument? _document;
    private WorldIgnoreStore _ignores = new(null);
    private WorldCandidateSession _session = new();
    private IReadOnlyList<WorldFindingClass> _classes = WorldCandidates.NounClasses;
    private WorldFindingClass _selected = WorldFindingClass.MissingWord;
    private WorldShowing _showing = WorldShowing.Remaining;
    private List<WorldCandidateRow> _listed = new();
    private List<string> _headings = new();

    /// <summary>
    /// Takes the editor to a card's phrase, or to the thing it matched. Set by the window,
    /// which owns the editor; awaited, so whoever pressed the button sees where it landed.
    /// </summary>
    internal Func<WorldFindingDestination, Task>? RevealDestination { get; set; }

    /// <summary>
    /// Applies an offer that changes the story source, returning the 1-based line the edit
    /// landed on, or null when it was refused. Set by the window, which owns the editor.
    /// </summary>
    internal Func<WorldCandidateAction, WorldCandidateRow, Task<int?>>? ApplyOffer { get; set; }

    /// <summary>The analysis shown; null before one.</summary>
    internal WorldIndexDocument? Document => _document;

    /// <summary>The document's class counts; null before an analysis.</summary>
    internal IncompleteResultCounts? Counts => _document?.Incomplete.Counts;

    /// <summary>The number the World strip badges: the three prose classes together.</summary>
    public int CandidateCount => Counts is { } counts ? WorldCandidates.CandidateCount(counts) : 0;

    /// <summary>The classes this list holds: one for question 3, three for question 4.</summary>
    internal IReadOnlyList<WorldFindingClass> Classes => _classes;

    /// <summary>Whether the list has kinds to pick from and headings to sit under, as question 4's has.</summary>
    private bool IsGrouped => _classes.Count > 1;

    /// <summary>Whether the kind tabs are drawn: only for a list of several classes.</summary>
    internal bool ShowsClassStrip => _classStrip.IsVisible;

    /// <summary>What the list says in place of its cards, or null while it has cards to show.</summary>
    internal string? PlaceholderText => _placeholder.IsVisible ? _placeholder.Text : null;

    /// <summary>The class shown.</summary>
    internal WorldFindingClass SelectedClass => _selected;

    /// <summary>Which list is shown.</summary>
    internal WorldShowing Showing => _showing;

    /// <summary>The rows the cards are showing now, in the order they are drawn.</summary>
    internal IReadOnlyList<WorldCandidateRow> ListedRows => _listed;

    /// <summary>
    /// The headings drawn in the list, top to bottom, each with its count ("In item
    /// descriptions · 4"). Empty for a list with no headings, and a heading with nothing
    /// under it is not drawn.
    /// </summary>
    internal IReadOnlyList<string> ListedHeadings => _headings;

    /// <summary>The open story's dismissals.</summary>
    internal WorldIgnoreStore Ignores => _ignores;

    /// <summary>The kind tabs' titles, each with its count.</summary>
    internal IReadOnlyList<string> ClassTitles => _classStrip.Tabs;

    public WorldIncompleteView()
    {
        RowDefinitions = new RowDefinitions("Auto,30,*");

        _classStrip.Selected += index => SelectClass(_classes[index]);
        Children.Add(_classStrip);

        // The switch's own row. The Story, Tools, Atmosphere tabs used to share it.
        var bandRow = new Grid { ColumnDefinitions = new ColumnDefinitions("*,Auto"), Background = ThemeTokens.RailBackground };
        _showingButtons = new[] { "All", "Remaining", "Ignored" }.Select((label, index) =>
        {
            var button = new ToggleButton { Content = label, FontSize = 10.5, Padding = new Thickness(7, 1), VerticalAlignment = VerticalAlignment.Center };
            button.Click += (_, _) => SelectShowing((WorldShowing)index);
            _showingSwitch.Children.Add(button);
            return button;
        }).ToArray();
        Grid.SetColumn(_showingSwitch, 1);
        bandRow.Children.Add(_showingSwitch);
        Grid.SetRow(bandRow, 1);
        Children.Add(bandRow);

        _scroll = new ScrollViewer
        {
            Content = _cards,
            HorizontalScrollBarVisibility = ScrollBarVisibility.Disabled,
            VerticalScrollBarVisibility = ScrollBarVisibility.Auto,
        };
        Grid.SetRow(_scroll, 2);
        Children.Add(_scroll);
        Grid.SetRow(_placeholder, 2);
        Children.Add(_placeholder);

        ThemeTokens.Changed += Render;
        // The cards are panel text in the author's font and size.
        FontPreference.Changed += Render;
        Render();
    }

    /// <summary>
    /// Renders one story's candidate list, keeping the selected class and list. A new
    /// analysis knows what the author did, so the session's own record is cleared.
    /// </summary>
    /// <param name="document">The analysis.</param>
    /// <param name="storyFile">The story it is of, for the dismissals kept beside it.</param>
    internal void Show(WorldIndexDocument document, string? storyFile)
    {
        _document = document;
        _ignores = new WorldIgnoreStore(storyFile);
        _session = new WorldCandidateSession();
        Render();
    }

    /// <summary>Shows no analysis, and why.</summary>
    internal void ShowEmpty()
    {
        _document = null;
        _ignores = new WorldIgnoreStore(null);
        _session = new WorldCandidateSession();
        Render();
    }

    /// <summary>
    /// Sets which classes this list holds — the list behind one Research question. One class
    /// is shown as a single ranked list; several are shown as kind tabs over a list with
    /// headings. The class shown is kept when the new list still holds it.
    /// </summary>
    /// <param name="classes">The classes, in strip order; at least one.</param>
    internal void ShowClasses(IReadOnlyList<WorldFindingClass> classes)
    {
        if (classes.Count == 0) throw new ArgumentException("a candidate list holds at least one class", nameof(classes));
        _classes = classes;
        if (!_classes.Contains(_selected)) _selected = _classes[0];
        Render();
    }

    /// <summary>Shows one class; one this list does not hold is ignored.</summary>
    internal void SelectClass(WorldFindingClass findingClass)
    {
        if (!_classes.Contains(findingClass)) return;
        _selected = findingClass;
        Render();
    }

    /// <summary>Shows all, the remaining, or the dismissed candidates.</summary>
    internal void SelectShowing(WorldShowing showing)
    {
        _showing = showing;
        Render();
    }

    /// <summary>
    /// Carries out what a card's button asked for: a dismissal here, a jump or an edit
    /// through the window. After an accepted word it asks whether the card is finished
    /// (D25); after a declaration the card becomes the next question (D26).
    /// </summary>
    /// <param name="action">What the author pressed.</param>
    /// <param name="row">The card it belongs to.</param>
    internal async Task PerformAsync(WorldCandidateAction action, WorldCandidateRow row)
    {
        switch (action.Offer)
        {
            case WorldCandidateOffer.Ignore:
            case WorldCandidateOffer.Unignore:
                if (row.Phrase is { } phrase) _ignores.Toggle(phrase);
                Render();
                return;
            case WorldCandidateOffer.ShowPhrase:
                if (RevealDestination is not null) await RevealDestination(row.Destination);
                return;
            case WorldCandidateOffer.ShowTarget:
                if (RevealDestination is not null) await RevealDestination(row.Destination.ToDeclaration());
                return;
            case WorldCandidateOffer.AddWord:
                if (ApplyOffer is null || action.Word is not { } word) return;
                if (await ApplyOffer(action, row) is null) return;
                _session.Accept(row, word);
                Render();
                return;
            case WorldCandidateOffer.DefineScenery:
                if (ApplyOffer is null || row.Phrase is not { } declared) return;
                if (await ApplyOffer(action, row) is not { } line) return;
                _session.Declare(declared, line);
                Render();
                return;
            case WorldCandidateOffer.WriteDescription:
                if (ApplyOffer is not null) await ApplyOffer(action, row);
                return;
        }
    }

    /// <summary>Redraws the kind tabs, the headings and the cards from the document and the session.</summary>
    private void Render()
    {
        Avalonia.Controls.Documents.TextElement.SetFontFamily(_cards, FontPreference.PanelFamily);
        _listed = new List<WorldCandidateRow>();
        _headings = new List<string>();
        _cards.Children.Clear();
        if (_document is not { } document)
        {
            _classStrip.Tabs = Array.Empty<string>();
            _classStrip.IsVisible = false;
            _showingSwitch.IsVisible = false;
            _scroll.IsVisible = false;
            _placeholder.Text = "Build the story to answer these questions.";
            _placeholder.IsVisible = true;
            return;
        }

        // The kind tabs, for a list with kinds to pick from. The titles are in NounClasses order.
        var titles = WorldCandidates.KindTitles(document.Incomplete.Counts);
        _classStrip.Tabs = IsGrouped
            ? _classes.Select(c => titles[WorldCandidates.NounClasses.ToList().IndexOf(c)]).ToList()
            : Array.Empty<string>();
        _classStrip.ActiveIndex = Math.Max(0, _classes.ToList().IndexOf(_selected));
        _classStrip.IsVisible = IsGrouped;
        _classStrip.InvalidateVisual();
        _showingSwitch.IsVisible = true;
        for (var i = 0; i < _showingButtons.Length; i++) _showingButtons[i].IsChecked = i == (int)_showing;

        // The rows arrive ranked (most urgent role first, then recurrence, then arrival), and
        // keep that order inside each heading.
        var shown = WorldCandidates.Rows(document, _selected)
            .Select(_session.Advance)
            .Where(r => WorldCandidates.Shows(r, _showing, _ignores))
            .Select(r => r with { IsIgnored = _ignores.Contains(r.Phrase) })
            .ToList();
        if (IsGrouped)
        {
            foreach (var group in WorldCandidates.Groups)
            {
                var under = shown.Where(r => r.Group == group).ToList();
                if (under.Count == 0) continue;
                var heading = $"{WorldCandidates.GroupTitle(group)} · {under.Count}";
                _headings.Add(heading);
                _cards.Children.Add(Heading(heading));
                foreach (var row in under) _cards.Children.Add(Card(row));
                _listed.AddRange(under);
            }
        }
        else
        {
            foreach (var row in shown) _cards.Children.Add(Card(row));
            _listed.AddRange(shown);
        }

        _scroll.IsVisible = _listed.Count > 0;
        _placeholder.Text = _showing == WorldShowing.Ignored ? "Nothing has been ignored." : WorldResearch.NothingFound;
        _placeholder.IsVisible = _listed.Count == 0;
    }

    /// <summary>One heading in the list: where the nouns under it appear, and how many there are.</summary>
    private static TextBlock Heading(string text) => new()
    {
        Text = text,
        FontSize = FontPreference.PanelSize - 1,
        FontWeight = FontWeight.SemiBold,
        Foreground = ThemeTokens.ForegroundDim,
        Margin = new Thickness(2, 6, 2, 0),
    };

    /// <summary>
    /// One card: the headline (struck through when dismissed, faint when spent), the sentence
    /// saying what it means or what was done, and its offers as buttons.
    /// </summary>
    private Border Card(WorldCandidateRow row)
    {
        var spent = row.IsIgnored || row.IsDone;
        var faint = ThemeTokens.ForegroundFaint.Color;
        var body = new StackPanel { Spacing = 3 };
        body.Children.Add(new TextBlock
        {
            Text = row.Title,
            FontSize = FontPreference.PanelSize,
            TextTrimming = TextTrimming.CharacterEllipsis,
            Foreground = spent ? ThemeTokens.ForegroundFaint : ThemeTokens.Foreground,
            TextDecorations = row.IsIgnored ? TextDecorations.Strikethrough : null,
        });
        body.Children.Add(new TextBlock
        {
            Text = row.DoneNote is { } note ? $"✓ {note}" : row.Explanation ?? row.Detail ?? "",
            FontSize = FontPreference.PanelSize - 1,
            TextWrapping = TextWrapping.Wrap,
            MaxLines = 3,
            TextTrimming = TextTrimming.CharacterEllipsis,
            Foreground = ThemeTokens.ForegroundFaint,
        });
        var offers = new WrapPanel { Orientation = Orientation.Horizontal, Margin = new Thickness(0, 3, 0, 0) };
        foreach (var offer in WorldCandidates.Offers(row))
        {
            var button = new Button
            {
                Content = WorldCandidates.OfferTitle(offer, row),
                FontSize = 11, Padding = new Thickness(6, 1), Margin = new Thickness(0, 0, 6, 0),
            };
            button.Click += (_, _) => _ = PerformAsync(offer, row);
            offers.Children.Add(button);
        }
        if (offers.Children.Count > 0) body.Children.Add(offers);

        return new Border
        {
            CornerRadius = new CornerRadius(6),
            Padding = new Thickness(12, 8, 12, 9),
            Background = new SolidColorBrush(faint, row.IsIgnored ? 0.06 : 0.11),
            Child = body,
        };
    }
}
