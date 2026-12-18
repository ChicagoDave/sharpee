// The window's half of transactions (ADR-416 D3, D7; issue 949): its tabs as landing needs
// them, and undo and redo, which all go through the story's files. The Edit menu calls
// UndoInEditor and RedoInEditor, and the editor's own undo and redo keys are bound to the
// same two, so no path reaches a file's history around them. A refusal is said in the Build
// tab's log.
//
// Public interface (internal, the route tests' seam): Land, UndoInEditor, RedoInEditor,
// OpenDocumentIndex.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using Avalonia.Input;
using AvaloniaEdit;
using AvaloniaEdit.Document;

namespace PaneHost.Shell;

public partial class ShellWindow : ISourceTabs
{
    TextDocument? ISourceTabs.Document(string path) => DocumentAt(path)?.Document;

    TextDocument ISourceTabs.OpenBehind(string path)
    {
        var opened = AddDocument(path, File.ReadAllText(path));
        if (_activeDocument < 0) SwitchToDocument(_documents.Count - 1);
        else
        {
            RefreshEditorTabs();
            RememberOpenFiles();
        }
        return opened.Document;
    }

    IReadOnlyList<string> ISourceTabs.NeverSaved() =>
        _documents.Where(d => d.NeverSaved).Select(d => Path.GetFullPath(d.Path)).ToList();

    TextDocument ISourceTabs.OpenNew(string path)
    {
        var opened = AddDocument(path, string.Empty);
        opened.NeverSaved = true;
        opened.Dirty = true;
        if (_activeDocument < 0) SwitchToDocument(_documents.Count - 1);
        else
        {
            RefreshEditorTabs();
            RememberOpenFiles();
        }
        return opened.Document;
    }

    void ISourceTabs.Discard(string path)
    {
        if (DocumentAt(path) is { } open) RemoveDocument(_documents.IndexOf(open));
        if (_project is { } project) ProjectPane.Load(project.Folder);
    }

    void ISourceTabs.Settle(string path)
    {
        if (DocumentAt(path) is not { Dirty: true, NeverSaved: false } open
            || !string.Equals(open.Document.Text, open.KnownDiskText, StringComparison.Ordinal)) return;
        open.Dirty = false;
        RefreshEditorTabs();
    }

    /// <summary>The tab a file is open in, from 0, or -1.</summary>
    internal int OpenDocumentIndex(string path) =>
        DocumentAt(path) is { } open ? _documents.IndexOf(open) : -1;

    /// <summary>The open document of a file, or null.</summary>
    private OpenDocument? DocumentAt(string path)
    {
        var full = Path.GetFullPath(path);
        return _documents.FirstOrDefault(d => string.Equals(Path.GetFullPath(d.Path), full, StringComparison.Ordinal));
    }

    /// <summary>Takes over the editor's undo and redo keys.</summary>
    private void WireHistory()
    {
        var bindings = Editor.TextArea.DefaultInputHandler.CommandBindings;
        // Whether there is anything to undo is the history's answer: the editor's own
        // CanUndo and CanRedo are asked through these bindings.
        foreach (var (command, run, has) in new (RoutedCommand, Action, Func<UndoStack, bool>)[]
                 {
                     (ApplicationCommands.Undo, UndoInEditor, history => history.CanUndo),
                     (ApplicationCommands.Redo, RedoInEditor, history => history.CanRedo),
                 })
        {
            foreach (var theirs in bindings.Where(binding => ReferenceEquals(binding.Command, command)).ToList())
                bindings.Remove(theirs);
            bindings.Add(new RoutedCommandBinding(command,
                (_, e) => { run(); e.Handled = true; },
                (_, e) => { e.CanExecute = has(Editor.Document.UndoStack); e.Handled = true; }));
        }
    }

    /// <summary>Lands a transaction on the open story's files, saying why when it is refused.</summary>
    /// <exception cref="InvalidOperationException">No story is open.</exception>
    internal TransactionResult Land(SourceTransaction transaction)
    {
        var project = _project ?? throw new InvalidOperationException("No story is open, so there is nothing to change.");
        var result = FilesOf(project).Land(transaction);
        SayRefusal(transaction.Name, result);
        return result;
    }

    /// <summary>Undoes the latest step of the file in view.</summary>
    internal void UndoInEditor() => MoveHistory(undo: true);

    /// <summary>Redoes in the file in view.</summary>
    internal void RedoInEditor() => MoveHistory(undo: false);

    private void MoveHistory(bool undo)
    {
        if (_activeDocument < 0 || _activeDocument >= _documents.Count) return;
        if (_project is not { } project)
        {
            // The history itself: Editor.Undo asks for the Undo command, which lands here again.
            var history = Editor.Document.UndoStack;
            if (undo && history.CanUndo) history.Undo();
            else if (!undo && history.CanRedo) history.Redo();
            return;
        }

        var files = FilesOf(project);
        var path = _documents[_activeDocument].Path;
        var (selectionStart, selectionLength, caret) = (Editor.SelectionStart, Editor.SelectionLength, Editor.CaretOffset);
        var result = undo ? files.Undo(path) : files.Redo(path);
        if (result is TransactionResult.Refused)
        {
            // The step was run and taken back to learn what it was; put the author back too.
            Editor.Select(selectionStart, selectionLength);
            Editor.CaretOffset = caret;
        }
        SayRefusal(undo ? "undo" : "redo", result);
        // A rename's test claims follow its source (ShellWindow.PhraseRename.cs).
        FollowPhraseRename(result);
        Editor.TextArea.Caret.BringCaretToView();
    }

    private void SayRefusal(string what, TransactionResult result)
    {
        if (result is TransactionResult.Refused refused)
            Report($"{what}: {Path.GetFileName(refused.File)} {refused.Reason}, so nothing was changed.");
    }
}
