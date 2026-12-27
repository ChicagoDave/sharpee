// The window's half of the phrase pills (issue 932): it hands each new phrase table to the
// pills of the open documents, opens the card under a line when a pill is clicked, and closes
// it when the author types or clicks elsewhere (David, 2026-12-17: D-4). It also fills the
// Phrases grid, in its tab and its window, and lands the changes the grid and the card ask
// for, each a transaction worked out by PhraseSourceEdit.
//
// WHEN PILLS MOVE. Only a new clean compile replaces them; a failed one leaves them on their
// names (ADR-415 D4). A new table is not laid over a buffer that has moved since the check
// read it, nor over a file the check did not compose that has unsaved edits: those keep the
// pills they have.
//
// Public interface (internal, the route tests' seam): Phrases, PhraseCard, PillsInEditor,
// PhrasesDialog, OpenPhrasesWindow, KeepPhraseTextAsync, ChangePhraseAsync, AddPhraseAsync.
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

    /// <summary>The grid in the Phrases work tab.</summary>
    internal PhraseGridView PhrasesPane { get; } = new();

    /// <summary>The open Phrases window, or null.</summary>
    private PhrasesWindow? _phrasesWindow;

    /// <summary>The Phrases window while it is open.</summary>
    internal PhrasesWindow? PhrasesDialog => _phrasesWindow;

    /// <summary>Wires a grid's two requests, and refills it when the author's font changes.</summary>
    private void WirePhraseGrid(PhraseGridView grid)
    {
        grid.KeepRequested += (row, index, typed) =>
            _ = KeepPhraseTextAsync(row, typed, grid.Say, () => grid.Kept(row.Key, index), index);
        grid.AddTextRequested += (row, typed) => _ = ChangePhraseAsync(row, grid.Say, () => grid.TextAdded(row.Key),
            (book, current) => PhraseSourceEdit.AddText(book, current, typed, PhraseSourceOf));
        grid.RemoveTextRequested += (row, index) => _ = ChangePhraseAsync(row, grid.Say, () => { },
            (_, current) => TextMoved(row, current, index) ?? PhraseSourceEdit.RemoveText(current, index, PhraseSourceOf));
        grid.StrategyRequested += (row, strategy) => _ = ChangePhraseAsync(row, grid.Say, () => { },
            (_, current) => PhraseSourceEdit.ChangeStrategy(current, strategy, PhraseSourceOf));
        grid.AddRequested += (name, typed) => _ = AddPhraseAsync(grid, name, typed);
        grid.RenameRequested += (row, typed) => _ = RenamePhraseAsync(grid, row, typed);
    }

    /// <summary>Opens the Phrases grid in a window over the right column.</summary>
    internal void OpenPhrasesWindow()
    {
        if (_phrasesWindow is { } open)
        {
            open.Activate();
            return;
        }
        var dialog = new PhrasesWindow
        {
            Width = Math.Max(420, RightColumn.Bounds.Width),
            Height = Math.Max(360, RightColumn.Bounds.Height),
        };
        if (IsVisible) dialog.Position = RightColumn.PointToScreen(new Point(0, 0));
        WirePhraseGrid(dialog.Phrases);
        dialog.Closed += (_, _) => _phrasesWindow = null;
        _phrasesWindow = dialog;
        dialog.Phrases.Load(Phrases, HeadingFor);
        _ = dialog.ShowDialog(this);
    }

    /// <summary>Refills the grid in the tab and in the window.</summary>
    private void FillPhraseGrids()
    {
        PhrasesPane.Load(Phrases, HeadingFor);
        _phrasesWindow?.Phrases.Load(Phrases, HeadingFor);
        LanguagePane.LoadStory(Phrases);
    }

    private const string FixErrorsFirst = "Fix the errors in your story first.";

    /// <summary>
    /// Waits for any check in progress, and checks now if the phrase table came from a build.
    /// A build's table does not keep the text its line numbers belong to, so a change made
    /// from it could land on the wrong lines.
    /// </summary>
    /// <returns>True when there is a table from a check, so a change can be made from it.</returns>
    private async Task<bool> CheckedPhrasesAsync()
    {
        await EditCheckSettledAsync();
        if (_irTree.Display.SourceTexts is null && _project is { } project)
        {
            _editCheck.NoteEdit(stop => CheckWhileTypingAsync(project, stop));
            await EditCheckSettledAsync();
        }
        return Phrases is not null && _irTree.Display.SourceTexts is not null;
    }

    /// <summary>A file a span names, with the text the spans were reported on; null when it is not one of the story's.</summary>
    private PhraseSource? PhraseSourceOf(string? file)
    {
        if (_project is not { } project) return null;
        var path = PhrasePath(project, file);
        if (!FilesOf(project).Holds(path)) return null;
        return _irTree.Display.SourceTexts is { } texts && texts.TryGetValue(path, out var checkedText)
            ? new PhraseSource(path, checkedText)
            : null;
    }

    /// <summary>Changes a text of a phrase where it is written, as one transaction.</summary>
    /// <param name="row">The phrase.</param>
    /// <param name="typed">The text as typed.</param>
    /// <param name="say">Shows why nothing was changed, where the author typed.</param>
    /// <param name="kept">Called when the story holds the typed text.</param>
    /// <param name="index">Which of its texts, from 0; null for the only text of a phrase that has one.</param>
    internal Task<bool> KeepPhraseTextAsync(PhraseRow row, string typed, Action<string> say, Action kept, int? index = null) =>
        ChangePhraseAsync(row, say, kept, (_, current) => index is { } at
            ? TextMoved(row, current, at) ?? PhraseSourceEdit.ChangeText(current, at, typed, PhraseSourceOf)
            : PhraseSourceEdit.ChangeText(current, typed, PhraseSourceOf));

    /// <summary>
    /// Makes one change to a phrase as one transaction: waits for the check, finds the phrase
    /// as the check now has it, works the change out against that, and lands it.
    /// </summary>
    /// <param name="row">The phrase, as the author saw it.</param>
    /// <param name="say">Shows why nothing was changed, where the author asked.</param>
    /// <param name="done">Called when the story holds the change.</param>
    /// <param name="change">Works the change out from the current table and the phrase as it is in it.</param>
    /// <returns>True when the story holds the change; false when it was refused, and <paramref name="say"/> was told why.</returns>
    internal async Task<bool> ChangePhraseAsync(PhraseRow row, Action<string> say, Action done,
        Func<PhraseBook, PhraseRow, PhraseEdit> change)
    {
        if (!await CheckedPhrasesAsync())
        {
            say(FixErrorsFirst);
            return false;
        }
        var book = Phrases!;
        var current = book.Rows.FirstOrDefault(r =>
            r.Key == row.Key && r.Locale == row.Locale && r.Phrasebook == row.Phrasebook);
        if (current is null)
        {
            say($"{row.Key} is no longer in the story.");
            return false;
        }
        if (!LandPhraseEdit(change(book, current), say)) return false;
        done();
        return true;
    }

    /// <summary>
    /// A refusal when the text at a place is no longer the one the author was looking at, so
    /// a change by place would land on another text; otherwise null.
    /// </summary>
    private static PhraseEdit? TextMoved(PhraseRow seen, PhraseRow current, int index) =>
        seen.Texts.ElementAtOrDefault(index) is { } text && current.Texts.ElementAtOrDefault(index) == text
            ? null
            : PhraseEdit.Refused($"{seen.Key} just changed. Try again in a moment.");

    /// <summary>Adds the phrase a grid's last line holds, making a name from the text when none is typed.</summary>
    internal async Task<bool> AddPhraseAsync(PhraseGridView grid, string name, string typed)
    {
        if (!await CheckedPhrasesAsync())
        {
            grid.Say(FixErrorsFirst);
            return false;
        }
        var book = Phrases!;
        if (string.IsNullOrWhiteSpace(typed))
        {
            grid.Say("A phrase needs some text.");
            return false;
        }
        if (name.Length == 0)
        {
            var taken = PhraseSourceEdit.TakenNames(book);
            if (PhraseNaming.FromText(typed, taken.Contains) is not { } made)
            {
                grid.Say("I couldn’t make a new name from that text. Type one.");
                return false;
            }
            name = made;
        }
        var edit = PhraseSourceEdit.Add(book, name, typed, PhraseSourceOf);
        if (!LandPhraseEdit(edit, grid.Say)) return false;
        grid.Added(name);
        return true;
    }

    /// <summary>Lands a change. True when the story now holds it, a change of nothing included.</summary>
    private bool LandPhraseEdit(PhraseEdit edit, Action<string> say)
    {
        if (edit.Refusal is { } refusal)
        {
            say(refusal);
            return false;
        }
        if (edit.Transaction is not { } transaction) return true;
        if (Land(transaction) is TransactionResult.Refused refused)
        {
            // With errors, the line numbers are from before them, so a changed file is refused.
            say(_irTree.Display.Stale
                ? "Your story has errors. Fix them, or undo, before changing this here."
                : $"{Path.GetFileName(refused.File)} {refused.Reason}, so nothing was changed.");
            return false;
        }
        ClosePhraseCard();
        return true;
    }

    /// <summary>Adds the pills and the card to the editor and wires what opens and closes the card.</summary>
    private void WirePhrases()
    {
        var view = Editor.TextArea.TextView;
        view.BackgroundRenderers.Add(_pills);
        EditorOverlay.Children.Add(_phraseCard);
        _phraseCard.GoRequested += row => _ = GoToPhraseTextAsync(row);
        _phraseCard.KeepRequested += (row, typed) =>
            _ = KeepPhraseTextAsync(row, typed, _phraseCard.Say, ClosePhraseCard);
        PhrasesHost.Children.Add(PhrasesPane);
        WirePhraseGrid(PhrasesPane);
        PhrasesPane.Load(null, HeadingFor);
        FontPreference.Changed += FillPhraseGrids;
        Closed += (_, _) => FontPreference.Changed -= FillPhraseGrids;

        Editor.TextArea.AddHandler(PointerReleasedEvent, OnEditorClickReleased, RoutingStrategies.Bubble, handledEventsToo: true);
        Editor.TextArea.Caret.PositionChanged += (_, _) =>
        {
            if (!WritingPhraseAtCaret) ClosePhraseCard();
        };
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
                var moved = display.SourceTexts is { } texts && texts.TryGetValue(Path.GetFullPath(document.Path), out var read)
                    ? !string.Equals(read, document.Document.Text, StringComparison.Ordinal)
                    : document.Dirty;
                if (!moved) LayPills(document);
            }
        }
        Editor.TextArea.TextView.InvalidateLayer(_pills.Layer);
        FillPhraseGrids();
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
        EndWritingPhrase();
        _phraseCard.Load(pill.Site.Shows.Select(SectionFor).ToArray());
        _phraseCardLine = Editor.Document.GetLineByOffset(pill.StartOffset).LineNumber;
        _phraseCard.IsVisible = true;
        PlacePhraseCard();
    }

    /// <summary>Hides the card, if one is open, and with it the name drawn in the line for a phrase being written.</summary>
    private void ClosePhraseCard()
    {
        _phraseCard.IsVisible = false;
        EndWritingPhrase();
    }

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
