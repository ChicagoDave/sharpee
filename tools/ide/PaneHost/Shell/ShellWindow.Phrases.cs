// The window's half of the phrase pills (issue 932): it hands each new phrase table to the
// pills of the open documents, opens the card under a line when a pill is clicked, and closes
// it when the author types or clicks elsewhere (David, 2026-12-17: D-4).
//
// WHEN PILLS MOVE. Only a new clean compile replaces them; a failed one leaves them on their
// names (ADR-415 D4). A check reads the story's buffer and every other file from disk, so a
// new table is not laid over a story buffer that has moved since, nor over another file with
// unsaved edits: those keep the pills they have.
//
// Public interface (internal, the route tests' seam): Phrases, PhraseCard, PillsInEditor.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using Avalonia;
using Avalonia.Controls;
using Avalonia.Input;
using Avalonia.Interactivity;
using Avalonia.VisualTree;
using AvaloniaEdit.Rendering;
using PaneHost.Editor;
using PaneHost.Protocol;

namespace PaneHost.Shell;

public partial class ShellWindow
{
    private const double PhraseCardWidth = 460;

    private readonly PhrasePills _pills = new();
    private readonly PhraseCardView _phraseCard = new() { IsVisible = false };

    /// <summary>The IR the pills were last laid from, so the same IR is not laid twice.</summary>
    private ComposeStoryIR? _phraseIr;

    /// <summary>The line the open card belongs to, from 1.</summary>
    private int _phraseCardLine;

    /// <summary>The phrase table the pills show, or null before a clean compile.</summary>
    internal PhraseBook? Phrases { get; private set; }

    /// <summary>The card under the line; hidden when none is open.</summary>
    internal PhraseCardView PhraseCard => _phraseCard;

    /// <summary>The pills of the document the editor is showing.</summary>
    internal IReadOnlyList<PillSegment> PillsInEditor => _pills.In(Editor.Document);

    /// <summary>Adds the pills and the card to the editor and wires what opens and closes the card.</summary>
    private void WirePhrases()
    {
        var view = Editor.TextArea.TextView;
        view.BackgroundRenderers.Add(_pills);
        EditorOverlay.Children.Add(_phraseCard);
        _phraseCard.GoRequested += row => _ = GoToPhraseTextAsync(row);

        Editor.TextArea.AddHandler(PointerReleasedEvent, OnEditorClickReleased, RoutingStrategies.Bubble, handledEventsToo: true);
        Editor.TextArea.Caret.PositionChanged += (_, _) => ClosePhraseCard();
        Editor.TextChanged += (_, _) => ClosePhraseCard();
        Editor.DocumentChanged += (_, _) => ClosePhraseCard();
        view.ScrollOffsetChanged += (_, _) => PlacePhraseCard();
        EditorOverlay.SizeChanged += (_, _) => PlacePhraseCard();
        // A press anywhere but in the card closes it; a press on a pill opens it again on release.
        AddHandler(PointerPressedEvent, (_, e) =>
        {
            if (e.Source is Visual source && (source == _phraseCard || _phraseCard.IsVisualAncestorOf(source))) return;
            ClosePhraseCard();
        }, RoutingStrategies.Tunnel, handledEventsToo: true);
    }

    /// <summary>Takes a new clean compile's phrase table, if there is one, and lays its pills.</summary>
    private void ShowPhrases()
    {
        var display = _irTree.Display;
        var ir = display.Ir;
        if (ReferenceEquals(ir, _phraseIr)) return;
        _phraseIr = ir;
        Phrases = ir is null ? null : PhraseBook.From(ir);

        if (Phrases is null) _pills.Clear();
        else
        {
            foreach (var document in _documents)
            {
                var isStory = string.Equals(document.Path, _project?.StoryFile, StringComparison.Ordinal);
                var moved = isStory
                    ? display.SourceText is { } read && !string.Equals(read, document.Document.Text, StringComparison.Ordinal)
                    : document.Dirty;
                if (!moved) LayPills(document);
            }
        }
        Editor.TextArea.TextView.InvalidateLayer(_pills.Layer);
    }

    /// <summary>Lays the current table's pills over one open document.</summary>
    private void LayPills(OpenDocument document)
    {
        if (Phrases is not { } book || _project is not { } project) return;
        _pills.Show(document.Document, book.Sites.Where(site =>
            string.Equals(PhrasePath(project, site.Span.File), Path.GetFullPath(document.Path), StringComparison.Ordinal)));
        Editor.TextArea.TextView.InvalidateLayer(_pills.Layer);
    }

    /// <summary>The full path a span's file names.</summary>
    private static string PhrasePath(StoryProject project, string? file) =>
        Path.GetFullPath(TestingSurfacePosts.ResolvePostedFile(file, project.StoryFile, project.Folder));

    private void OnEditorClickReleased(object? sender, PointerReleasedEventArgs e)
    {
        if (e.InitialPressMouseButton != MouseButton.Left || Editor.SelectionLength > 0) return;
        var view = Editor.TextArea.TextView;
        if (_pills.At(view, e.GetPosition(view)) is { } pill) OpenPhraseCard(pill);
    }

    /// <summary>Opens the card for one pill, under the pill's line.</summary>
    private void OpenPhraseCard(PillSegment pill)
    {
        _phraseCard.Load(pill.Site.Shows.Select(SectionFor).ToArray());
        _phraseCardLine = Editor.Document.GetLineByOffset(pill.StartOffset).LineNumber;
        _phraseCard.IsVisible = true;
        PlacePhraseCard();
    }

    /// <summary>Hides the card, if one is open.</summary>
    private void ClosePhraseCard() => _phraseCard.IsVisible = false;

    /// <summary>
    /// Puts the card under its line, or over it when there is more room there; it never covers
    /// the line. Closes it when the line is scrolled out of view.
    /// </summary>
    private void PlacePhraseCard()
    {
        if (!_phraseCard.IsVisible) return;
        var view = Editor.TextArea.TextView;
        if (_phraseCardLine > Editor.Document.LineCount)
        {
            ClosePhraseCard();
            return;
        }
        // The line's place comes from the view's height index, which is right even between a
        // scroll and the redraw that follows it; the drawn lines are not.
        var lineTop = view.GetVisualTopByDocumentLine(_phraseCardLine);
        var lineHeight = (_phraseCardLine < Editor.Document.LineCount
            ? view.GetVisualTopByDocumentLine(_phraseCardLine + 1)
            : view.DocumentHeight) - lineTop;
        var inView = lineTop - view.ScrollOffset.Y;
        if (inView + lineHeight <= 0 || inView >= view.Bounds.Height
            || view.TranslatePoint(new Point(0, inView), EditorOverlay) is not { } top)
        {
            ClosePhraseCard();
            return;
        }

        var below = EditorOverlay.Bounds.Height - (top.Y + lineHeight) - 4;
        var above = top.Y - 4;
        _phraseCard.Width = Math.Min(PhraseCardWidth, Math.Max(0, EditorOverlay.Bounds.Width - top.X - 8));
        _phraseCard.MaxHeight = double.PositiveInfinity;
        _phraseCard.Measure(new Size(_phraseCard.Width, double.PositiveInfinity));
        var wanted = _phraseCard.DesiredSize.Height;
        var goesBelow = wanted <= below || below >= above;
        var room = Math.Max(0, goesBelow ? below : above);
        _phraseCard.MaxHeight = room;

        Canvas.SetLeft(_phraseCard, top.X);
        Canvas.SetTop(_phraseCard, goesBelow ? top.Y + lineHeight + 2 : top.Y - 2 - Math.Min(wanted, room));
    }

    /// <summary>What the card shows for one phrase: the line its name is on, and whose text it is.</summary>
    private PhraseCardSection SectionFor(PhraseRow row)
    {
        var defaultLocale = _phraseIr?.Phrases?.DefaultLocale;
        var where = new List<string>();
        if (row.ThingName is { } thing) where.Add($"{thing}'s own text");
        if (row.Phrasebook is { } book) where.Add($"phrasebook {book}");
        if (row.Locale is { } locale && locale != defaultLocale) where.Add(locale);
        if (row.Entry.NameSpan?.File is { } file) where.Add(file);
        return new PhraseCardSection(row, HeadingFor(row), where.Count == 0 ? null : string.Join(" · ", where));
    }

    /// <summary>
    /// The line a phrase's name is written on, as the author wrote it: from the open buffer,
    /// else from disk. The name alone when the line no longer holds it.
    /// </summary>
    private string HeadingFor(PhraseRow row)
    {
        var name = row.Entry.Name ?? row.Key;
        if (row.Entry.NameSpan is not { } span || _project is not { } project) return name;

        var path = PhrasePath(project, span.File);
        var open = _documents.FirstOrDefault(d => string.Equals(Path.GetFullPath(d.Path), path, StringComparison.Ordinal));
        if (open is not null)
        {
            // The pill of the definition has moved with the text; the reported line may not have.
            var pill = _pills.In(open.Document).FirstOrDefault(p => p.Site.IsDefinition && ReferenceEquals(p.Site.Shows[0], row));
            var number = pill is null ? span.Line : open.Document.GetLineByOffset(pill.StartOffset).LineNumber;
            if (number > open.Document.LineCount) return name;
            var line = open.Document.GetText(open.Document.GetLineByNumber(number)).Trim();
            return line.Contains(name, StringComparison.Ordinal) ? line : name;
        }

        if (!File.Exists(path)) return name;
        var onDisk = File.ReadLines(path).Skip(span.Line - 1).FirstOrDefault()?.Trim();
        return onDisk is not null && onDisk.Contains(name, StringComparison.Ordinal) ? onDisk : name;
    }

    /// <summary>Goes to where a phrase's name is written, as the Index's row does.</summary>
    private Task GoToPhraseTextAsync(PhraseRow row)
    {
        ClosePhraseCard();
        return row.Entry.NameSpan is { } span
            ? RevealAsync(new IndexSpan(span.File, span.Line, span.Column))
            : Task.CompletedTask;
    }
}
