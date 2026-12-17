// Landing a transaction in every file it touches or in none, and taking it back the same way
// (ADR-416 D3, D7; issue 949).
//
// A landed transaction is one step in the undo history of each file it changed, with a step
// of ours pushed beside the text. The editor's library offers no look at a history's latest
// step, so undo runs it and learns from that step being told whether it was a transaction's.
// If it was, it is taken back at once, every file is checked to hold the text the transaction
// left, and only then are they all undone together. Typing is undone by the history as ever.
//
// Everything here runs to its end without waiting, on the thread the editor runs on, so no
// key or click of the author's is taken in between the start of an undo and its finish.
// Nothing is saved.
//
// Public interface (internal): Land, Undo, Redo.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using AvaloniaEdit.Document;

namespace PaneHost.Shell;

public sealed partial class StoryFiles
{
    /// <summary>What one file held before a transaction and after it, and the replacements between.</summary>
    private sealed record FileChange(string Before, string After, IReadOnlyList<SourceChange> Changes);

    /// <summary>One landed transaction.</summary>
    private sealed record Applied(string Name, IReadOnlyDictionary<string, FileChange> Files);

    /// <summary>The step of ours in a file's history: the history tells it when it is undone or redone.</summary>
    private sealed class HistoryStep(StoryFiles owner, Applied transaction) : IUndoableOperation
    {
        public void Undo() => owner._told = transaction;
        public void Redo() => owner._told = transaction;
    }

    /// <summary>The transaction whose step the history last ran.</summary>
    private Applied? _told;

    private static readonly TransactionResult Nothing = new TransactionResult.Landed(Array.Empty<string>());

    /// <summary>
    /// Makes every change of <paramref name="transaction"/>, as unsaved text, opening each file
    /// that is not open; or changes and opens nothing.
    /// </summary>
    /// <returns>
    /// Refused, naming the file, when a file is not one of the story's source files, cannot be
    /// read, or no longer holds the text the changes were worked out against.
    /// </returns>
    /// <exception cref="ArgumentException">A change has no text it was computed against, does not fit it, or overlaps another.</exception>
    /// <exception cref="InvalidOperationException">These maps were built without tabs.</exception>
    internal TransactionResult Land(SourceTransaction transaction)
    {
        var tabs = Tabs();
        var sources = Read().Select(file => file.Path).ToHashSet(StringComparer.Ordinal);
        var computed = transaction.ComputedAgainst.ToDictionary(
            pair => System.IO.Path.GetFullPath(pair.Key), pair => pair.Value, StringComparer.Ordinal);

        var files = new Dictionary<string, FileChange>(StringComparer.Ordinal);
        foreach (var group in transaction.Changes.GroupBy(change => System.IO.Path.GetFullPath(change.Path)))
        {
            var path = group.Key;
            if (!sources.Contains(path))
                return new TransactionResult.Refused(path, "is not one of the story's source files");
            if (!computed.TryGetValue(path, out var against))
                throw new ArgumentException($"No text is given that the changes to {path} were worked out against.", nameof(transaction));
            if (Unchanged(path, against) is { } refused) return refused;

            var changes = group.OrderByDescending(change => change.Offset).ToList();
            var after = new System.Text.StringBuilder(against);
            var limit = against.Length;
            foreach (var change in changes)
            {
                if (change.Offset < 0 || change.Length < 0 || change.Offset + change.Length > limit)
                    throw new ArgumentException($"A change to {path} does not fit its text, or overlaps another.", nameof(transaction));
                after.Remove(change.Offset, change.Length).Insert(change.Offset, change.Text);
                limit = change.Offset;
            }
            files[path] = new FileChange(against, after.ToString(), changes);
        }
        if (files.Count == 0) return Nothing;

        if (Open(tabs, files.Keys, out var opened) is { } unread) return unread;
        var applied = new Applied(transaction.Name, files);
        foreach (var (path, change) in files) Apply(tabs.Document(path)!, applied, change);
        return new TransactionResult.Landed(opened);
    }

    /// <summary>
    /// Undoes the latest step of the file at <paramref name="path"/>: typing alone, or a
    /// transaction in every file it changed, opening again any closed since.
    /// </summary>
    /// <returns>Refused, changing nothing, when one of the transaction's files no longer holds the text it left.</returns>
    internal TransactionResult Undo(string path) => Move(path, undo: true);

    /// <summary>Redoes, by the same rule as <see cref="Undo"/>.</summary>
    internal TransactionResult Redo(string path) => Move(path, undo: false);

    private TransactionResult Move(string path, bool undo)
    {
        var tabs = Tabs();
        var full = System.IO.Path.GetFullPath(path);
        if (tabs.Document(full) is not { } document || !Can(document, undo)) return Nothing;
        // Typing: the history has done all there is to do.
        if (Step(document, undo) is not { } transaction) return Nothing;

        // A transaction's: take it back, so nothing has moved while the files are checked.
        Step(document, !undo);
        tabs.Settle(full);
        foreach (var (file, change) in transaction.Files)
            if (Unchanged(file, undo ? change.After : change.Before) is { } refused) return refused;

        if (Open(tabs, transaction.Files.Keys, out var opened) is { } unread) return unread;
        foreach (var (file, change) in transaction.Files)
        {
            Move(tabs.Document(file)!, transaction, change, undo);
            tabs.Settle(file);
        }
        return new TransactionResult.Landed(opened);
    }

    /// <summary>
    /// Undoes or redoes one transaction in one file that holds the text it should. Steps above
    /// the transaction's are typing that came to nothing, and go with it. A history that no
    /// longer has the step (the file was closed and opened again, or reloaded from disk) is
    /// given it again.
    /// </summary>
    private void Move(TextDocument document, Applied transaction, FileChange change, bool undo)
    {
        var passed = 0;
        while (Can(document, undo))
        {
            var told = Step(document, undo);
            passed++;
            if (ReferenceEquals(told, transaction)) return;
            if (told is not null) break;
        }
        for (; passed > 0; passed--) Step(document, !undo);

        if (!undo)
        {
            Apply(document, transaction, change);
            return;
        }
        Rewrite(document, change.Before);
        document.UndoStack.ClearAll();
        Apply(document, transaction, change);
        Step(document, undo: true);
    }

    private static bool Can(TextDocument document, bool undo) =>
        undo ? document.UndoStack.CanUndo : document.UndoStack.CanRedo;

    /// <summary>Runs one step of a history, and answers the transaction it belonged to, or null for typing.</summary>
    private Applied? Step(TextDocument document, bool undo)
    {
        _told = null;
        if (undo) document.UndoStack.Undo();
        else document.UndoStack.Redo();
        return _told;
    }

    /// <summary>One transaction's changes to one file, as one step of its history, ours pushed last.</summary>
    private void Apply(TextDocument document, Applied transaction, FileChange change)
    {
        using (document.RunUpdate())
        {
            foreach (var replacement in change.Changes)
                document.Replace(replacement.Offset, replacement.Length, replacement.Text);
            document.UndoStack.Push(new HistoryStep(this, transaction));
        }
    }

    /// <summary>Makes a document read <paramref name="text"/>, replacing only what differs, so the caret stays put.</summary>
    private static void Rewrite(TextDocument document, string text)
    {
        var now = document.Text;
        var start = 0;
        while (start < now.Length && start < text.Length && now[start] == text[start]) start++;
        var end = 0;
        while (end < now.Length - start && end < text.Length - start && now[^(end + 1)] == text[^(end + 1)]) end++;
        document.Replace(start, now.Length - start - end, text.Substring(start, text.Length - start - end));
    }

    /// <summary>Refused unless the file, open or on disk, holds <paramref name="expected"/>.</summary>
    private TransactionResult.Refused? Unchanged(string path, string expected)
    {
        var text = Tabs().Document(path)?.Text;
        if (text is null)
        {
            try
            {
                text = File.ReadAllText(path);
            }
            catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
            {
                return new TransactionResult.Refused(path, "could not be read");
            }
        }
        return string.Equals(text, expected, StringComparison.Ordinal)
            ? null
            : new TransactionResult.Refused(path, "has changed since");
    }

    /// <summary>Opens whichever of <paramref name="paths"/> are not open.</summary>
    private static TransactionResult.Refused? Open(ISourceTabs tabs, IEnumerable<string> paths, out List<string> opened)
    {
        opened = new List<string>();
        foreach (var path in paths)
        {
            if (tabs.Document(path) is not null) continue;
            try
            {
                tabs.OpenBehind(path);
            }
            catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
            {
                return new TransactionResult.Refused(path, "could not be opened");
            }
            opened.Add(path);
        }
        return null;
    }

    private ISourceTabs Tabs() =>
        _tabs ?? throw new InvalidOperationException("These maps were built without editor tabs, so nothing can be changed through them.");
}
