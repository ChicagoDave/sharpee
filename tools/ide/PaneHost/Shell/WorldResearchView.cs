// The World tab's Research sub-pane (ADR-411 D7, D8, D9): the questions an author asks of
// their story, each answered from the last build, and the list behind the one that is open.
//
// TWO STATES, ONE VIEW. With no question open it lists the eight questions, each with its
// answer — "Nothing found", or "Click to see the list." — under the tab's yellow explainer.
// A click opens a question: the explainer becomes that question's heading and words, and its
// list takes the place of the questions, with a way back above it. A question with nothing
// found still opens, so what the author ignored can be seen and brought back.
//
// THE LISTS ARE THE TWO VIEWS THAT ALREADY EXISTED, not new ones: the findings list
// (WorldReachView) for questions 1, 2 and 5 to 8, and the candidate list (WorldIncompleteView,
// cards with offers and the All / Remaining / Ignored switch) for questions 3 and 4.
//
// THE OPEN QUESTION IS KEPT. Switching tabs hides this view and does not touch it, and a new
// analysis (Show) re-reads the lists and leaves the open question open — a build must not
// close what the author is reading.
//
// What every question, answer and row says is decided in WorldResearch; this view places it.
//
// WITH NO ANALYSIS NOTHING OPENS. Open is refused until a build has been analysed. An
// analysis that cannot be read (ShowEmpty) hides the open question without forgetting it, so
// the next good build shows the author the list they were reading.
//
// Public interface: WorldResearchView (Show, ShowEmpty, Open, Close, OpenQuestion, Answers,
// DrawnAnswers, ShowsPlaceholder, Document, Findings, Candidates, ExplainerHeading,
// ExplainerBody), WorldResearchAnswer.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using Avalonia;
using Avalonia.Controls;
using Avalonia.Controls.Primitives;
using Avalonia.Layout;
using Avalonia.Media;
using PaneHost.Protocol;
using PaneHost.Theme;

namespace PaneHost.Shell;

/// <summary>One question as Research lists it.</summary>
/// <param name="Question">Which question.</param>
/// <param name="Text">The question, in D7's words.</param>
/// <param name="Count">How many rows its list holds, ignored ones left out.</param>
/// <param name="Answer">"Nothing found", or "Click to see the list."</param>
internal sealed record WorldResearchAnswer(WorldQuestion Question, string Text, int Count, string Answer);

/// <summary>The World pane's Research sub-pane.</summary>
public sealed class WorldResearchView : Grid
{
    private readonly ExplainerView _explainer = new();
    private readonly Button _back = new()
    {
        Content = "‹ All questions", FontSize = 11, Padding = new Thickness(8, 2),
        Margin = new Thickness(8, 5, 8, 4), HorizontalAlignment = HorizontalAlignment.Left,
    };
    private readonly StackPanel _questions = new() { Spacing = 4, Margin = new Thickness(8) };
    private readonly ScrollViewer _questionScroll;
    private readonly ScrollViewer _findingScroll;
    private readonly TextBlock _placeholder = new()
    {
        FontSize = 11, TextWrapping = TextWrapping.Wrap, TextAlignment = TextAlignment.Center,
        HorizontalAlignment = HorizontalAlignment.Center, VerticalAlignment = VerticalAlignment.Center,
        Margin = new Thickness(16), Foreground = ThemeTokens.ForegroundFaint,
        Text = "Build the story to answer these questions.",
    };

    private WorldIndexDocument? _document;
    private WorldQuestion? _open;

    /// <summary>The findings list: what questions 1, 2 and 5 to 8 open.</summary>
    public WorldReachView Findings { get; } = new();

    /// <summary>The candidate list: what questions 3 and 4 open.</summary>
    public WorldIncompleteView Candidates { get; } = new();

    /// <summary>The analysis the answers are read from; null before one.</summary>
    internal WorldIndexDocument? Document => _document;

    /// <summary>
    /// The question whose list is showing; null when the questions are, and null while there
    /// is no analysis to show a list from.
    /// </summary>
    internal WorldQuestion? OpenQuestion => _document is null ? null : _open;

    /// <summary>Whether the view is saying there is no analysis yet.</summary>
    internal bool ShowsPlaceholder => _placeholder.IsVisible;

    /// <summary>The answer each question row is drawn with, in order, as the author reads them.</summary>
    internal IReadOnlyList<string> DrawnAnswers => QuestionButtons
        .Select(row => ((StackPanel)row.Content!).Children.OfType<TextBlock>().Last().Text ?? "")
        .ToList();

    /// <summary>The question rows as drawn, in order: a click on one opens its question.</summary>
    internal IReadOnlyList<Button> QuestionButtons => _questions.Children.OfType<Button>().ToList();

    /// <summary>The way back from an open question to the questions.</summary>
    internal Button BackButton => _back;

    /// <summary>The explainer's heading: the open question, or null on the question list.</summary>
    public string? ExplainerHeading => _explainer.Heading;

    /// <summary>The explainer's words.</summary>
    public string ExplainerBody => _explainer.Body;

    /// <summary>
    /// The eight questions with their answers, read now from the analysis and the ignore
    /// list. Empty before an analysis.
    /// </summary>
    internal IReadOnlyList<WorldResearchAnswer> Answers =>
        _document is not { } document
            ? Array.Empty<WorldResearchAnswer>()
            : WorldResearch.Questions.Select(question =>
            {
                var count = WorldResearch.Count(question, document, Candidates.Ignores);
                return new WorldResearchAnswer(question, WorldResearch.Text(question), count, WorldResearch.Answer(count));
            }).ToList();

    public WorldResearchView()
    {
        RowDefinitions = new RowDefinitions("Auto,Auto,*");
        Background = ThemeTokens.PlayBackground;

        Children.Add(_explainer);

        _back.Click += (_, _) => Close();
        Grid.SetRow(_back, 1);
        Children.Add(_back);

        _questionScroll = new ScrollViewer
        {
            Content = _questions,
            HorizontalScrollBarVisibility = ScrollBarVisibility.Disabled,
            VerticalScrollBarVisibility = ScrollBarVisibility.Auto,
        };
        _findingScroll = new ScrollViewer
        {
            Content = Findings,
            HorizontalScrollBarVisibility = ScrollBarVisibility.Disabled,
            VerticalScrollBarVisibility = ScrollBarVisibility.Auto,
        };
        foreach (var body in new Control[] { _questionScroll, _findingScroll, Candidates, _placeholder })
        {
            Grid.SetRow(body, 2);
            Children.Add(body);
        }

        ThemeTokens.Changed += Render;
        FontPreference.Changed += Render;
        Render();
    }

    /// <summary>
    /// Answers the questions from one analysis. The open question, if any, stays open and
    /// its list is read again.
    /// </summary>
    /// <param name="document">The analysis of the last build.</param>
    /// <param name="storyFile">The story it is of, for the ignore list kept beside it.</param>
    internal void Show(WorldIndexDocument document, string? storyFile)
    {
        _document = document;
        Candidates.Show(document, storyFile);
        Render();
    }

    /// <summary>
    /// Shows no analysis: the questions cannot be answered until the story is built. The open
    /// question is hidden, not forgotten.
    /// </summary>
    internal void ShowEmpty()
    {
        _document = null;
        Candidates.ShowEmpty();
        Render();
    }

    /// <summary>
    /// Opens one question's list in place of the questions. Refused while there is no
    /// analysis: there is no list to open, and a question remembered from then would spring
    /// open on the next build.
    /// </summary>
    /// <param name="question">The question to open.</param>
    /// <returns>True when the list opened; false when there is no analysis.</returns>
    internal bool Open(WorldQuestion question)
    {
        if (_document is null) return false;
        _open = question;
        Render();
        return true;
    }

    /// <summary>Goes back to the questions; the answers are read again, so a change made in a list shows.</summary>
    internal void Close()
    {
        _open = null;
        Render();
    }

    /// <summary>Places the explainer, and either the questions or the open question's list.</summary>
    private void Render()
    {
        var open = _document is null ? null : _open;
        _explainer.Heading = open is { } heading ? WorldResearch.Text(heading) : null;
        _explainer.Body = open is { } explained ? WorldResearch.Explainer(explained) : WorldResearch.TabExplainer;
        _back.IsVisible = open is not null;

        var candidates = open is { } question && WorldResearch.UsesCandidateList(question);
        _placeholder.IsVisible = _document is null;
        _questionScroll.IsVisible = _document is not null && open is null;
        _findingScroll.IsVisible = open is not null && !candidates;
        Candidates.IsVisible = candidates;

        if (_document is not { } document) return;
        if (open is not { } shown)
        {
            _questions.Children.Clear();
            foreach (var answer in Answers) _questions.Children.Add(QuestionRow(answer));
            return;
        }

        if (candidates) Candidates.ShowClasses(WorldResearch.CandidateClasses(shown));
        else Findings.Show(WorldResearch.Rows(shown, document), WorldResearch.NothingFound);
    }

    /// <summary>One question and its answer, as a row that opens the question's list.</summary>
    private Button QuestionRow(WorldResearchAnswer answer)
    {
        var body = new StackPanel { Spacing = 2 };
        body.Children.Add(new TextBlock
        {
            Text = answer.Text, FontFamily = FontPreference.PanelFamily, FontSize = FontPreference.PanelSize,
            TextWrapping = TextWrapping.Wrap, Foreground = ThemeTokens.Foreground,
        });
        body.Children.Add(new TextBlock
        {
            Text = answer.Answer, FontFamily = FontPreference.PanelFamily, FontSize = FontPreference.PanelSize - 1,
            Foreground = ThemeTokens.ForegroundFaint,
        });
        var row = new Button
        {
            Content = body, Padding = new Thickness(12, 8, 12, 9),
            HorizontalAlignment = HorizontalAlignment.Stretch, HorizontalContentAlignment = HorizontalAlignment.Left,
        };
        row.Click += (_, _) => _ = Open(answer.Question);
        return row;
    }
}
