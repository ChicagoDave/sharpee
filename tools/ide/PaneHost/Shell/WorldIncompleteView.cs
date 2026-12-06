// The World tab's Incomplete view (ADR-321 D5, D6, D12, D21-D26): phrases the author's own
// prose names that the parser cannot resolve, as cards the author can act on.
//
// IT IS A CANDIDATE LIST, NEVER AN ERROR LIST (D6). The wording says where a player will
// reach for something; nothing here blocks a build or claims a defect.
//
// THE LAYOUT IS THE MACOS HEAD'S (SharpeeIDE/World/WorldIncompleteView.swift): a strip of
// the four classes with their counts, a strip of the three role bands beside an
// All / Remaining / Ignored switch, and the cards. The bands are tabs, not headings (D21,
// David's ruling) — being able to not read a band is the point of the split.
//
// WHAT THIS HEAD DOES NOT PORT (David's Q3 ruling (d), 2026-11-29). The macOS head re-reads
// every passage with Apple's NLTagger and unions what it finds with the analyzer's findings
// (D11). There is no cross-platform NLTagger, so this view lists the `sharpee world-index`
// document's findings as they are — they already carry ADR-407's portable `compromise`
// tagger. The macOS head therefore lists more candidates than this one for the same story:
// +97 on fernhill and +11 on lodge, measured in docs/work/avalonia-feature-complete/parity.md.
// The role bands (D12) do not depend on the tagger — they come from the document's role
// table — so they are ported whole. Moving the refinement into packages/lang-en-us, where
// both heads would get it, is a later platform discussion.
//
// THE CARD OFFERS, IT DOES NOT DO. Dismissals are this view's own business (the ignore list
// beside the story, D22). Every other button is an edit to the story or a jump into it, and
// both belong to the window, which owns the editor: they go up through ApplyOffer and
// RevealDestination. The view keeps the session's record of what was done (D25) so a card
// answers for itself until the next build.
//
// IT IS NO LONGER A TAB (ADR-411 D7). It is the candidate list behind two Research questions,
// and ShowClasses says which: question 3 lists the undescribed things as one ranked list with
// no class strip and no band tabs, its final form; question 4 lists the three classes read
// from prose, with the class strip and the band tabs it has always had, until the layout
// plan's Phase 7 gives it D7's words and headings.
//
// Public interface: WorldIncompleteView (Show, ShowEmpty, ShowClasses, Classes, CandidateCount,
// Counts, SelectedClass, SelectedBand, Showing, SelectClass, SelectBand, SelectShowing,
// ListedRows, Ignores, PerformAsync, RevealDestination, ApplyOffer).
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
    private readonly TabStripView _bandStrip = new();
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
    private MentionRole _band = MentionRole.Tool;
    private WorldShowing _showing = WorldShowing.Remaining;
    private List<WorldCandidateRow> _listed = new();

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

    /// <summary>Whether the list is split by class and by band, as question 4's is.</summary>
    private bool IsBanded => _classes.Count > 1;

    /// <summary>Whether the class strip is drawn: only for a list of several classes.</summary>
    internal bool ShowsClassStrip => _classStrip.IsVisible;

    /// <summary>Whether the band tabs are drawn: only for a list of several classes.</summary>
    internal bool ShowsBandStrip => _bandStrip.IsVisible;

    /// <summary>What the list says in place of its cards, or null while it has cards to show.</summary>
    internal string? PlaceholderText => _placeholder.IsVisible ? _placeholder.Text : null;

    /// <summary>The class shown.</summary>
    internal WorldFindingClass SelectedClass => _selected;

    /// <summary>The band shown.</summary>
    internal MentionRole SelectedBand => _band;

    /// <summary>Which list is shown.</summary>
    internal WorldShowing Showing => _showing;

    /// <summary>The rows the cards are showing now, in order.</summary>
    internal IReadOnlyList<WorldCandidateRow> ListedRows => _listed;

    /// <summary>The open story's dismissals.</summary>
    internal WorldIgnoreStore Ignores => _ignores;

    /// <summary>The class strip's titles, for the probe to log.</summary>
    internal IReadOnlyList<string> ClassTitles => _classStrip.Tabs;

    /// <summary>The band strip's titles, for the probe to log.</summary>
    internal IReadOnlyList<string> BandTitles => _bandStrip.Tabs;

    public WorldIncompleteView()
    {
        RowDefinitions = new RowDefinitions("Auto,30,*");

        _classStrip.Selected += index => SelectClass(_classes[index]);
        _bandStrip.Selected += index => SelectBand(WorldMentionRoles.Bands[index]);
        Children.Add(_classStrip);

        var bandRow = new Grid { ColumnDefinitions = new ColumnDefinitions("*,Auto"), Background = ThemeTokens.RailBackground };
        bandRow.Children.Add(_bandStrip);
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
    /// Renders one story's candidate list, keeping the selected class, band and list. A new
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
    /// is shown as a single ranked list; several are shown with the class strip and band tabs.
    /// The class shown is kept when the new list still holds it.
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

    /// <summary>Shows one role band.</summary>
    internal void SelectBand(MentionRole band)
    {
        _band = band;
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

    /// <summary>Redraws the strips and the cards from the document and the session.</summary>
    private void Render()
    {
        Avalonia.Controls.Documents.TextElement.SetFontFamily(_cards, FontPreference.PanelFamily);
        if (_document is not { } document)
        {
            _classStrip.Tabs = Array.Empty<string>();
            _bandStrip.Tabs = Array.Empty<string>();
            _classStrip.InvalidateVisual();
            _bandStrip.InvalidateVisual();
            _showingSwitch.IsVisible = false;
            _listed = new List<WorldCandidateRow>();
            _cards.Children.Clear();
            _scroll.IsVisible = false;
            _placeholder.Text = "Build the story to derive its candidate list.";
            _placeholder.IsVisible = true;
            return;
        }

        var titles = WorldCandidates.TabTitles(document.Incomplete.Counts);
        _classStrip.Tabs = _classes.Select(c => titles[(int)c]).ToList();
        _classStrip.ActiveIndex = _classes.ToList().IndexOf(_selected);
        _classStrip.IsVisible = IsBanded;
        _bandStrip.IsVisible = IsBanded;
        _classStrip.InvalidateVisual();
        _showingSwitch.IsVisible = true;
        for (var i = 0; i < _showingButtons.Length; i++) _showingButtons[i].IsChecked = i == (int)_showing;

        var shown = WorldCandidates.Rows(document, _selected)
            .Select(_session.Advance)
            .Where(r => WorldCandidates.Shows(r, _showing, _ignores))
            .ToList();
        _bandStrip.Tabs = WorldMentionRoles.Bands
            .Select(band => $"{WorldCandidates.BandTitle(band)} · {shown.Count(r => r.Band == band)}")
            .ToList();
        _bandStrip.ActiveIndex = WorldMentionRoles.Bands.ToList().IndexOf(_band);
        _bandStrip.InvalidateVisual();

        // One class is one list, every band in it, ranked as the rows arrive (most urgent first).
        _listed = shown.Where(r => !IsBanded || r.Band == _band)
            .Select(r => r with { IsIgnored = _ignores.Contains(r.Phrase) })
            .ToList();
        _cards.Children.Clear();
        foreach (var row in _listed) _cards.Children.Add(Card(row));
        _scroll.IsVisible = _listed.Count > 0;
        _placeholder.Text = IsBanded
            ? WorldCandidates.EmptyMessage(_selected, _showing)
            : _showing == WorldShowing.Ignored ? "Nothing has been ignored." : WorldResearch.NothingFound;
        _placeholder.IsVisible = _listed.Count == 0;
    }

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
