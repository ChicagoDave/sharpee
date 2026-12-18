// The window's half of writing a phrase where it is used (issue 932; ADR-415 D8, criterion 9;
// David, 2026-12-15, 2026-12-16 and 2026-12-18: D-21).
//
// THE LIST. As the author types in a story file, the completion service is asked whether a
// phrase name may stand at the caret. Where it says yes the list opens under the caret with
// the story's phrase names, narrowed to what is typed, and "Write new text" at its foot. It
// opens from typing and from nothing else: moving the caret closes it. Choosing a name writes
// it at the caret as typing would. With the service stopped, off, or not built, no list opens
// and editing goes on.
//
// WRITING A NEW PHRASE (David, 2026-12-18, after trying it: "I should be able to type the
// key, hit ENTER or TAB and then write the text and not have the key invented. If I just hit
// TAB after a colon, the key is invented from new text"). With the list open:
//   - a new key typed, then ENTER or TAB: the card opens under the line for that key's text,
//     and the key stays as typed;
//   - nothing typed, then TAB: the card opens, and the key is made from the text (D-12) and
//     shown in the card's head and, drawn and not written, in the line (D-21).
// "Write new text" at the list's foot is the same two by mouse. ENTER on an empty spot, and
// either key on a name the story has, stay the editor's. In the card, ENTER or "Keep" lands
// one transaction: the text in the story's `define phrases` list, a new list when there is
// none (D-11), and whatever of the name is not in the line yet (all of a made-up one, the
// `}` of an open marker). One undo takes it back. "Cancel", typing in the editor or a click
// elsewhere closes the card and leaves the line as typed; ENTER and TAB on that key are then
// the editor's again, so the author can leave a key with no text and move on.
//
// THE SERVICE (D-28). One per window, started when the first story opens and stopped when
// the window closes. Why it is off, when it is, is said once in the Build tab's log.
//
// WHAT IS ASKED (D-27). The story file's text and every imported file's, each as the editor
// holds it when it is open and as it is on disk when it is not, and which of them the caret
// is in. The files are the ones in the story's folder and the ones the last check read, so a
// file imported from outside the folder is among them once a check has run.
//
// Public interface (internal, the route tests' seam): TypeAhead, Completion,
// StartCompletionAsync, TypeAheadSettledAsync, NameToBeInLine, WriteNewPhrase.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using Avalonia;
using Avalonia.Controls;
using Avalonia.Input;
using Avalonia.Interactivity;
using Avalonia.Threading;
using Avalonia.VisualTree;
using AvaloniaEdit;
using AvaloniaEdit.Document;
using AvaloniaEdit.Rendering;
using PaneHost.Editor;
using PaneHost.Hosting;

namespace PaneHost.Shell;

public partial class ShellWindow
{
    private const double TypeAheadWidth = 520;
    private const double TypeAheadHeight = 240;

    /// <summary>A place a phrase name may be written.</summary>
    /// <param name="Document">The document.</param>
    /// <param name="From">Where the name starts.</param>
    /// <param name="To">The end of the letters already there, which a name replaces; <paramref name="From"/> on an empty spot.</param>
    /// <param name="Closes">True after an open `{`, where the name is followed by the `}` that closes it.</param>
    /// <param name="Edits">The count of edits when the place was found; it is good only while that has not moved.</param>
    /// <param name="Names">The phrase names the story has, as the compiler gave them for this place.</param>
    private sealed record PhraseSpot(TextDocument Document, int From, int To, bool Closes, int Edits, IReadOnlySet<string> Names);

    private readonly PhraseTypeAhead _typeAhead = new() { IsVisible = false };
    private readonly PhraseNameToBe _nameToBe = new();
    private readonly Dictionary<string, (DateTime Written, long Length, string Text)> _diskTexts = new(StringComparer.Ordinal);

    private ChordCompletionService? _completion;
    private Task? _completionStarted;
    private bool _completionStopped;
    private bool _completionOffSaid;

    /// <summary>The place the open list is for.</summary>
    private PhraseSpot? _typeAheadSpot;

    /// <summary>Where the caret was when the open list was asked for.</summary>
    private int _typeAheadCaret;

    /// <summary>The place a new phrase is being written for, while the card is open for it.</summary>
    private PhraseSpot? _writing;

    /// <summary>Where the caret was when that card opened.</summary>
    private int _writingCaret;

    /// <summary>The key the author typed for the phrase being written; null when the key is to be made from its text.</summary>
    private string? _writingKey;

    /// <summary>True while the phrase being written is landed, so the card closing then is not taken for the author giving up.</summary>
    private bool _keepingPhrase;

    /// <summary>The key, and its place, whose card the author last closed without keeping the phrase.</summary>
    private (TextDocument Document, int From, string Key)? _declinedKey;

    private bool _typeAheadTyped;
    private bool _typeAheadEdited;
    private bool _typeAheadNoted;
    private Task _typeAheadAsk = Task.CompletedTask;

    /// <summary>The list under the caret; hidden when none is open.</summary>
    internal PhraseTypeAhead TypeAhead => _typeAhead;

    /// <summary>The completion service, or null when it has not started or could not.</summary>
    internal ChordCompletionService? Completion => _completion;

    /// <summary>The name drawn in the line for the phrase being written, or null.</summary>
    internal string? NameToBeInLine => _nameToBe.Name;

    /// <summary>Adds the list and the name-to-be to the editor and wires what opens and closes the list.</summary>
    private void WirePhraseTypeAhead()
    {
        var view = Editor.TextArea.TextView;
        view.ElementGenerators.Add(_nameToBe);
        view.BackgroundRenderers.Add(_nameToBe);
        EditorOverlay.Children.Add(_typeAhead);
        _typeAhead.Chosen += ChoosePhraseName;
        _typeAhead.WriteNewRequested += StartWritingPhrase;
        _phraseCard.NewTextChanged += ShowNameToBe;
        _phraseCard.NewKeepRequested += typed => WriteNewPhrase(typed);
        _phraseCard.CancelRequested += () =>
        {
            ClosePhraseCard();
            Editor.TextArea.Focus();
        };

        // Before the editor takes the key: ENTER would break the line and TAB would indent it.
        Editor.TextArea.AddHandler(KeyDownEvent, OnKeyWhereAPhraseGoes, RoutingStrategies.Tunnel);
        Editor.TextArea.TextEntered += (_, _) => NoteForTypeAhead(typed: true);
        Editor.TextArea.Caret.PositionChanged += (_, _) => NoteForTypeAhead(typed: false);
        Editor.TextChanged += (_, _) =>
        {
            _typeAheadEdited = true;
            NoteForTypeAhead(typed: false);
        };
        Editor.DocumentChanged += (_, _) => CloseTypeAhead();
        view.ScrollOffsetChanged += (_, _) => PlaceTypeAhead();
        EditorOverlay.SizeChanged += (_, _) => PlaceTypeAhead();
        // A press anywhere but in the list closes it.
        AddHandler(PointerPressedEvent, (_, e) =>
        {
            if (e.Source is Visual source && (source == _typeAhead || _typeAhead.IsVisualAncestorOf(source))) return;
            CloseTypeAhead();
        }, RoutingStrategies.Tunnel, handledEventsToo: true);
    }

    // ── The service ─────────────────────────────────────────────────────────

    /// <summary>
    /// Starts the completion service, once for the window. When its script has not been built,
    /// or it does not start, the log says so and no list ever opens.
    /// </summary>
    /// <returns>A task that completes when the service is ready or is known not to be.</returns>
    internal Task StartCompletionAsync() => _completionStarted ??= StartCompletionOnceAsync();

    private async Task StartCompletionOnceAsync()
    {
        var script = RepoPaths.CompletionBridge;
        if (!File.Exists(script))
        {
            _log.Line($"editor: no completion service at {script} — phrase names are not offered while typing");
            return;
        }
        // The toolchain's Chord version, when its read is under way; a read that failed leaves none to compare.
        if (_toolchainVersionsRead is { } read) await Task.WhenAny(read);

        var service = new ChordCompletionService(VendoredNode, script, ToolchainVersions.Chord);
        try
        {
            await service.StartAsync();
        }
        catch (InvalidOperationException ex)
        {
            service.Dispose();
            _log.Line($"editor: the completion service did not start — {ex.Message}");
            return;
        }
        if (_completionStopped)
        {
            service.Dispose();
            return;
        }
        _completion = service;
        _log.Line($"editor: completion service ready, Chord {service.ChordVersion}");
        SayCompletionOff(service);
    }

    /// <summary>Stops the completion service with the window.</summary>
    private void StopCompletion()
    {
        _completionStopped = true;
        _completion?.Dispose();
        _completion = null;
    }

    /// <summary>Says once, in the Build tab's log, why phrase names are no longer offered.</summary>
    private void SayCompletionOff(ChordCompletionService service)
    {
        if (_completionOffSaid || service.Off is not { } why) return;
        _completionOffSaid = true;
        Report(why);
    }

    // ── When the list opens and closes ──────────────────────────────────────

    /// <summary>
    /// Notes that the author typed, edited or moved the caret. What follows is decided once,
    /// after the event that brought it has finished, so the caret and the text are settled.
    /// </summary>
    private void NoteForTypeAhead(bool typed)
    {
        _typeAheadTyped |= typed;
        if (_typeAheadNoted) return;
        _typeAheadNoted = true;
        Dispatcher.UIThread.Post(RefreshTypeAhead, DispatcherPriority.Background);
    }

    /// <summary>Asks again after typing, and after an edit while the list is open; closes the list when the caret has only moved.</summary>
    private void RefreshTypeAhead()
    {
        _typeAheadNoted = false;
        var (typed, edited) = (_typeAheadTyped, _typeAheadEdited);
        (_typeAheadTyped, _typeAheadEdited) = (false, false);
        var open = _typeAhead.IsVisible;

        if (typed || (open && edited)) _typeAheadAsk = AskTypeAheadAsync();
        else if (open && (Editor.CaretOffset != _typeAheadCaret || !ReferenceEquals(Editor.Document, _typeAheadSpot?.Document)))
            CloseTypeAhead();
    }

    /// <summary>Waits until no typing is waiting to be asked about and no ask is under way.</summary>
    internal async Task TypeAheadSettledAsync()
    {
        while (_typeAheadNoted || !_typeAheadAsk.IsCompleted)
        {
            if (_typeAheadNoted) await Dispatcher.UIThread.InvokeAsync(() => { }, DispatcherPriority.Background);
            else await _typeAheadAsk;
        }
    }

    /// <summary>
    /// Asks the completion service about the caret and opens the list where it says a phrase
    /// name may stand; closes it anywhere else. An answer the author has typed past is dropped.
    /// </summary>
    private async Task AskTypeAheadAsync()
    {
        if (_completion is not { } service || _project is not { } project
            || _activeDocument < 0 || _activeDocument >= _documents.Count
            || Path.GetExtension(_documents[_activeDocument].Path) is not (".story" or ".chord"))
        {
            CloseTypeAhead();
            return;
        }
        var active = _documents[_activeDocument];
        var document = active.Document;
        var caretOffset = Math.Min(Editor.CaretOffset, document.TextLength);
        var edits = _edits;
        var location = document.GetLocation(caretOffset);
        if (CaretForCompletion(project, active, location.Line, location.Column) is not { } caret)
        {
            CloseTypeAhead();
            return;
        }

        var answer = await service.CompleteAsync(caret);
        SayCompletionOff(service);
        // Typed past, moved away or switched file while the service worked: this answer is of a text that is gone.
        if (_edits != edits || Editor.CaretOffset != caretOffset || !ReferenceEquals(Editor.Document, document)) return;
        if (answer is not { Quiet: false, Replace: { } replace } || replace.Line != location.Line)
        {
            CloseTypeAhead();
            return;
        }

        var line = document.GetLineByNumber(replace.Line);
        var from = line.Offset + replace.Column - 1;
        var to = line.Offset + replace.EndColumn - 1;
        if (from < line.Offset || from > caretOffset || to < caretOffset || to > line.EndOffset)
        {
            CloseTypeAhead();
            return;
        }
        // After an open `{` a name needs the `}` that closes it, as the entries' own text has it.
        var closes = from > line.Offset && document.GetCharAt(from - 1) == '{'
                     && (to >= line.EndOffset || document.GetCharAt(to) != '}');

        _typeAheadSpot = new PhraseSpot(document, from, to, closes, edits,
            answer.Entries.Select(entry => entry.Label).ToHashSet(StringComparer.Ordinal));
        _typeAheadCaret = caretOffset;
        _typeAhead.Load(PhraseTypeAhead.Narrow(answer.Entries, document.GetText(from, caretOffset - from)));
        _typeAhead.IsVisible = true;
        PlaceTypeAhead();
    }

    /// <summary>The story's texts and the caret, as the completion service is asked; null when they cannot be read.</summary>
    private CompletionCaret? CaretForCompletion(StoryProject project, OpenDocument active, int line, int column)
    {
        var files = FilesOf(project);
        IEnumerable<string> paths;
        try
        {
            paths = files.Read().Select(file => file.Path).ToList();
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
        {
            return null;
        }
        if (_irTree.Display.SourceTexts is { } read) paths = paths.Concat(read.Keys.Select(Path.GetFullPath));

        var imports = new Dictionary<string, string>(StringComparer.Ordinal);
        foreach (var path in paths.Distinct(StringComparer.Ordinal))
        {
            if (string.Equals(path, files.StoryFile, StringComparison.Ordinal)
                || !path.EndsWith(".chord", StringComparison.Ordinal)) continue;
            if (SourceTextNow(path) is { } text) imports[ImportName(files.Folder, path)] = text;
        }
        if (SourceTextNow(files.StoryFile) is not { } story) return null;

        var activePath = Path.GetFullPath(active.Path);
        var file = string.Equals(activePath, files.StoryFile, StringComparison.Ordinal)
            ? null
            : ImportName(files.Folder, activePath);
        if (file is not null && !imports.ContainsKey(file)) return null;
        return new CompletionCaret(story, imports, file, line, column);
    }

    /// <summary>The name the compiler asks for an imported file by: its path from the story's folder, with `/` between folders.</summary>
    private static string ImportName(string folder, string path) =>
        Path.GetRelativePath(folder, path).Replace(Path.DirectorySeparatorChar, '/');

    /// <summary>
    /// A source file's text as it is now: the editor's when the file is open, otherwise what
    /// is on disk, read again only when the file has been written since. Null when it cannot be read.
    /// </summary>
    private string? SourceTextNow(string path)
    {
        if (DocumentAt(path) is { } open) return open.Document.Text;
        try
        {
            var info = new FileInfo(path);
            if (!info.Exists) return null;
            if (_diskTexts.TryGetValue(path, out var held) && held.Written == info.LastWriteTimeUtc && held.Length == info.Length)
                return held.Text;
            var text = File.ReadAllText(path);
            _diskTexts[path] = (info.LastWriteTimeUtc, info.Length, text);
            return text;
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
        {
            return null;
        }
    }

    /// <summary>Hides the list, if it is open.</summary>
    private void CloseTypeAhead()
    {
        _typeAhead.IsVisible = false;
        _typeAheadSpot = null;
    }

    /// <summary>Puts the list under the place a name goes, or over it when there is more room there.</summary>
    private void PlaceTypeAhead()
    {
        if (!_typeAhead.IsVisible || _typeAheadSpot is not { } spot) return;
        if (!ReferenceEquals(Editor.Document, spot.Document) || spot.From > spot.Document.TextLength)
        {
            CloseTypeAhead();
            return;
        }
        var view = Editor.TextArea.TextView;
        var location = spot.Document.GetLocation(spot.From);
        view.EnsureVisualLines();
        var lineTop = view.GetVisualTopByDocumentLine(location.Line);
        var lineHeight = (location.Line < spot.Document.LineCount
            ? view.GetVisualTopByDocumentLine(location.Line + 1)
            : view.DocumentHeight) - lineTop;
        var left = view.GetVisualPosition(new TextViewPosition(location.Line, location.Column), VisualYPosition.LineTop).X
                   - view.ScrollOffset.X;
        var inView = lineTop - view.ScrollOffset.Y;
        if (inView + lineHeight <= 0 || inView >= view.Bounds.Height
            || view.TranslatePoint(new Point(left, inView), EditorOverlay) is not { } top)
        {
            CloseTypeAhead();
            return;
        }

        var below = EditorOverlay.Bounds.Height - (top.Y + lineHeight) - 4;
        var above = top.Y - 4;
        _typeAhead.Width = Math.Min(TypeAheadWidth, Math.Max(0, EditorOverlay.Bounds.Width - 8));
        _typeAhead.MaxHeight = TypeAheadHeight;
        _typeAhead.Measure(new Size(_typeAhead.Width, TypeAheadHeight));
        var wanted = _typeAhead.DesiredSize.Height;
        var goesBelow = wanted <= below || below >= above;
        var room = Math.Max(0, goesBelow ? below : above);
        _typeAhead.MaxHeight = Math.Min(TypeAheadHeight, room);

        Canvas.SetLeft(_typeAhead, Math.Max(0, Math.Min(top.X, EditorOverlay.Bounds.Width - _typeAhead.Width - 4)));
        Canvas.SetTop(_typeAhead, goesBelow ? top.Y + lineHeight + 2 : top.Y - 2 - Math.Min(wanted, room));
    }

    // ── What a choice does ──────────────────────────────────────────────────

    /// <summary>Writes the chosen name at the caret, in place of the letters typed there, as typing it would.</summary>
    private void ChoosePhraseName(CompletionEntry entry)
    {
        if (_typeAheadSpot is not { } spot || spot.Edits != _edits || !ReferenceEquals(Editor.Document, spot.Document)) return;
        CloseTypeAhead();
        spot.Document.Replace(spot.From, spot.To - spot.From, entry.Insert);
        Editor.CaretOffset = spot.From + entry.Insert.Length;
        Editor.TextArea.Focus();
    }

    /// <summary>
    /// ENTER and TAB in the editor, where the open list says a phrase name goes (David,
    /// 2026-12-18). With a new key typed there, either opens the card for its text. With
    /// nothing typed, TAB opens the card and the key is made from the text. Every other case
    /// is left to the editor: ENTER on an empty spot is a new line, and so is either key on a
    /// name the story already has, on a word that cannot be a name, and on a key whose card
    /// the author has just closed without keeping it.
    /// </summary>
    private void OnKeyWhereAPhraseGoes(object? sender, KeyEventArgs e)
    {
        if (e.Key is not (Key.Enter or Key.Tab) || e.KeyModifiers != KeyModifiers.None) return;
        if (!_typeAhead.IsVisible || _typeAheadSpot is not { } spot || spot.Edits != _edits
            || !ReferenceEquals(Editor.Document, spot.Document) || Editor.CaretOffset != _typeAheadCaret) return;

        var key = spot.Document.GetText(spot.From, spot.To - spot.From);
        if (key.Length == 0)
        {
            if (e.Key != Key.Tab) return;
        }
        else if (!PhraseNaming.IsName(key) || spot.Names.Contains(key)
                 || (_declinedKey is { } declined && ReferenceEquals(declined.Document, spot.Document)
                     && declined.From == spot.From && declined.Key == key))
        {
            return;
        }
        e.Handled = true;
        StartWritingPhrase();
    }

    /// <summary>
    /// Opens the card under the line for writing a new phrase at the list's place. Letters
    /// typed there are the phrase's key, kept as typed; with none, the key is made from the text.
    /// </summary>
    private void StartWritingPhrase()
    {
        if (_typeAheadSpot is not { } spot || spot.Edits != _edits || !ReferenceEquals(Editor.Document, spot.Document)) return;
        CloseTypeAhead();
        _phraseCard.LoadNew();
        var typed = spot.Document.GetText(spot.From, spot.To - spot.From);
        _writing = spot;
        _writingKey = typed.Length > 0 ? typed : null;
        _writingCaret = Editor.CaretOffset;
        _phraseCardLine = spot.Document.GetLineByOffset(spot.From).LineNumber;
        _phraseCard.IsVisible = true;
        PlacePhraseCard();
        // The line can be out of view, and then the card has closed again.
        if (!_phraseCard.IsVisible) return;
        if (_writingKey is { } key) _phraseCard.ShowNewName(key);
        // With no phrase table there is nowhere to work the text's place out from; say so
        // before the author writes. So too when the key typed cannot name a new phrase.
        if (Phrases is not { } book) _phraseCard.Say(FixErrorsFirst);
        else if (_writingKey is { } named && PhraseSourceEdit.NameRefusal(book, named) is { } why) _phraseCard.Say(why);
        _phraseCard.NewBox?.Focus();
    }

    /// <summary>
    /// Shows the name the text being typed will get, in the card's head and in the line
    /// (D-21). A text that gives no name yet shows none, and the line reads as it was typed.
    /// A key the author typed is in the line already and is not made from the text.
    /// </summary>
    private void ShowNameToBe(string typed)
    {
        if (_writing is not { } spot || _writingKey is not null) return;
        var taken = Phrases is { } book ? PhraseSourceEdit.TakenNames(book) : null;
        var name = PhraseNaming.FromText(typed, candidate => taken?.Contains(candidate) == true);
        _phraseCard.ShowNewName(name);
        if (name is null) _nameToBe.Clear();
        else _nameToBe.Show(spot.Document, spot.From, spot.To - spot.From, name);
        Editor.TextArea.TextView.Redraw();
    }

    /// <summary>Stops showing a name-to-be, and forgets the place it was for.</summary>
    private void EndWritingPhrase()
    {
        if (_writing is null && _nameToBe.Name is null) return;
        // A key whose card closed without its phrase being kept: ENTER and TAB there are the editor's again.
        _declinedKey = _writing is { } spot && _writingKey is { } key && !_keepingPhrase ? (spot.Document, spot.From, key) : null;
        _writing = null;
        _writingKey = null;
        _nameToBe.Clear();
        Editor.TextArea.TextView.Redraw();
    }

    /// <summary>
    /// True while the card is open for writing and the caret is where it was when the card
    /// opened. Drawing the name in the line lays the line out again, which can tell the caret
    /// its place has changed when it has not moved; the card stays open through that.
    /// </summary>
    private bool WritingPhraseAtCaret => _writing is not null && Editor.CaretOffset == _writingCaret;

    /// <summary>
    /// Keeps the phrase being written: one transaction that writes its text where a new
    /// phrase's goes and its name in the line, in place of any letters typed there.
    /// </summary>
    /// <param name="typed">The text as typed in the card.</param>
    /// <returns>
    /// True when the story holds both; false when nothing was changed, and the card says why:
    /// no phrase table yet, no text, no name to be made from it, or a file that has changed
    /// or cannot be changed here.
    /// </returns>
    internal bool WriteNewPhrase(string typed)
    {
        if (_writing is not { } spot || _project is not { } project) return false;
        if (spot.Edits != _edits || DocumentPathOf(spot.Document) is not { } path)
        {
            ClosePhraseCard();
            return false;
        }
        if (Phrases is not { } book)
        {
            _phraseCard.Say(FixErrorsFirst);
            return false;
        }
        if (string.IsNullOrWhiteSpace(typed))
        {
            _phraseCard.Say("A phrase needs some text.");
            return false;
        }
        // A key the author typed is in the line already: only the `}` of an open marker is left
        // to write there. With no key, the name is made from the text and written at the place.
        string name;
        SourceChange? use;
        if (_writingKey is { } key)
        {
            name = key;
            use = spot.Closes ? new SourceChange(path, spot.To, 0, "}") : null;
        }
        else if (PhraseNaming.FromText(typed, PhraseSourceEdit.TakenNames(book).Contains) is { } made)
        {
            name = made;
            use = new SourceChange(path, spot.From, spot.To - spot.From, made + (spot.Closes ? "}" : string.Empty));
        }
        else
        {
            _phraseCard.Say("I couldn’t make a new name from that text. Add a word to it, or type a key in the line first.");
            return false;
        }

        var edit = PhraseSourceEdit.AddWhereUsed(book, name, typed, WrittenSourceOf, SourceTextNow, use);
        if (edit.Refusal is { } refusal)
        {
            _phraseCard.Say(refusal);
            return false;
        }
        var transaction = edit.Transaction!;
        _keepingPhrase = true;
        try
        {
            if (FilesOf(project).Land(transaction) is TransactionResult.Refused refused)
            {
                _phraseCard.Say($"{Path.GetFileName(refused.File)} {refused.Reason}, so nothing was changed.");
                return false;
            }
            ClosePhraseCard();
        }
        finally
        {
            _keepingPhrase = false;
        }

        if (ReferenceEquals(Editor.Document, spot.Document))
        {
            // The caret goes after the name, which has moved along by whatever was written before it.
            var nameEnd = use is null ? spot.To : use.Offset;
            var before = transaction.Changes
                .Where(change => !ReferenceEquals(change, use) && change.Offset < nameEnd
                                 && string.Equals(change.Path, path, StringComparison.Ordinal))
                .Sum(change => change.Text.Length - change.Length);
            Editor.CaretOffset = nameEnd + before + (use?.Text.Length ?? 0);
            Editor.TextArea.Focus();
        }
        return true;
    }

    /// <summary>The full path of the file an open document is, or null when it is not open.</summary>
    private string? DocumentPathOf(TextDocument document) =>
        _documents.FirstOrDefault(open => ReferenceEquals(open.Document, document)) is { } found
            ? Path.GetFullPath(found.Path)
            : null;

    /// <summary>
    /// A file a span names, with the text the phrase table's spans were reported on: the text
    /// the check read, or for a build's table, which keeps none, the text last read from or
    /// written to disk, which is what a build compiles. Null when it is not one of the story's.
    /// </summary>
    private PhraseSource? WrittenSourceOf(string? file)
    {
        if (_irTree.Display.SourceTexts is not null) return PhraseSourceOf(file);
        if (_project is not { } project) return null;
        var path = PhrasePath(project, file);
        if (!FilesOf(project).Holds(path)) return null;
        var onDisk = DocumentAt(path) is { } open ? open.KnownDiskText : SourceTextNow(path);
        return onDisk is null ? null : new PhraseSource(path, onDisk);
    }
}
