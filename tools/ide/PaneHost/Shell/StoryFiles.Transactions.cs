// Landing a transaction in every file it touches or in none, and taking it back the same way
// (ADR-416 D3, D7; issue 949).
//
// A landed transaction is one step in the undo history of each file it changed, with a step
// of ours pushed beside the text. The editor's library offers no look at a history's latest
// step, so undo runs it and learns from that step being told whether it was a transaction's.
// If it was, it is taken back at once, every file is checked to hold the text the transaction
// left, and only then are they all undone together. Typing is undone by the history as ever.
//
// A file a transaction creates gets the same step in its own history, so undo in it reaches
// the transaction too. Taking the creation back closes the file's tab, and removes the file
// from disk if it has been saved and still reads as the transaction left it.
//
// Everything here runs to its end without waiting, on the thread the editor runs on, so no
// key or click of the author's is taken in between the start of an undo and its finish.
// Nothing is saved.
//
// A caller that keeps something else in step with a transaction (a rename and its test
// claims) can undo, redo or take back that transaction by itself, and an undo or redo from
// the editor says which transaction it moved.
//
// Public interface (internal): Land, Undo, Redo (by file, or by transaction), TakeBack.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using AvaloniaEdit.Document;

namespace PaneHost.Shell;

public sealed partial class StoryFiles
{
    /// <summary>What one file held before a transaction and after it, and the replacements between.</summary>
    private sealed record FileChange(string Before, string After, IReadOnlyList<SourceChange> Changes, bool Created = false)
    {
        /// <summary>For a created file, the folders that were not there for it, deepest first.</summary>
        public IReadOnlyList<string> NewFolders { get; init; } = Array.Empty<string>();
    }

    /// <summary>One landed transaction, and the transaction as it was handed in.</summary>
    private sealed record Applied(string Name, IReadOnlyDictionary<string, FileChange> Files, SourceTransaction Source);

    /// <summary>
    /// Each landed transaction, by the transaction handed in, for a caller that undoes or
    /// redoes one by itself. Held weakly: an entry goes when its transaction does.
    /// </summary>
    private readonly System.Runtime.CompilerServices.ConditionalWeakTable<SourceTransaction, Applied> _landed = new();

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
    /// read, or no longer holds the text the changes were worked out against, or when a file to
    /// be created already exists or is where the story's files are not read from.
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
        foreach (var creation in transaction.Creations)
        {
            var path = System.IO.Path.GetFullPath(creation.Path);
            if (files.ContainsKey(path))
                throw new ArgumentException($"{path} is both created and changed.", nameof(transaction));
            if (!CanHold(path))
                return new TransactionResult.Refused(path, "is not where the story's source files are read from");
            if (Exists(path)) return new TransactionResult.Refused(path, "already exists");
            files[path] = new FileChange(string.Empty, creation.Text,
                new[] { new SourceChange(path, 0, 0, creation.Text) }, Created: true)
            {
                NewFolders = MissingFolders(path),
            };
        }
        if (files.Count == 0) return Nothing;

        if (Open(tabs, Existing(files), out var opened) is { } unread) return unread;
        var applied = new Applied(transaction.Name, files, transaction);
        foreach (var (path, change) in files)
        {
            if (change.Created) opened.Add(path);
            Apply(change.Created ? tabs.OpenNew(path) : tabs.Document(path)!, applied, change);
        }
        _landed.AddOrUpdate(transaction, applied);
        return new TransactionResult.Landed(opened);
    }

    /// <summary>
    /// Undoes one landed transaction in every file it changed, wherever its step sits in each
    /// file's history, opening again any file closed since.
    /// </summary>
    /// <returns>Refused, changing nothing, when one of its files no longer holds the text it left.</returns>
    /// <exception cref="ArgumentException">The transaction was not landed through these files.</exception>
    internal TransactionResult Undo(SourceTransaction transaction) => MoveAll(Tabs(), LandedAs(transaction), undo: true);

    /// <summary>Makes an undone transaction's changes again, by the same rule as <see cref="Undo(SourceTransaction)"/>.</summary>
    /// <returns>Refused, changing nothing, when one of its files no longer holds the text it had before.</returns>
    /// <exception cref="ArgumentException">The transaction was not landed through these files.</exception>
    internal TransactionResult Redo(SourceTransaction transaction) => MoveAll(Tabs(), LandedAs(transaction), undo: false);

    /// <summary>
    /// Undoes a landed transaction that turned out wrong and leaves nothing to redo in the
    /// files it changed, so the author cannot bring it back.
    /// </summary>
    /// <returns>Refused, changing nothing, when one of its files no longer holds the text it left.</returns>
    /// <exception cref="ArgumentException">The transaction was not landed through these files.</exception>
    internal TransactionResult TakeBack(SourceTransaction transaction)
    {
        var tabs = Tabs();
        var applied = LandedAs(transaction);
        var result = MoveAll(tabs, applied, undo: true);
        if (result is not TransactionResult.Landed) return result;
        foreach (var file in applied.Files.Keys) tabs.Document(file)?.UndoStack.ClearRedoStack();
        return result;
    }

    private Applied LandedAs(SourceTransaction transaction) =>
        _landed.TryGetValue(transaction, out var applied)
            ? applied
            : throw new ArgumentException($"\"{transaction.Name}\" was not landed through these files.", nameof(transaction));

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
        return MoveAll(tabs, transaction, undo);
    }

    /// <summary>
    /// Undoes or redoes one transaction in every file it changed, or changes nothing. The
    /// answer names the transaction, so a caller that keeps something else in step with it
    /// (a rename's test claims) knows which one moved.
    /// </summary>
    private TransactionResult MoveAll(ISourceTabs tabs, Applied transaction, bool undo)
    {
        foreach (var (file, change) in transaction.Files)
        {
            var refused = !change.Created ? Unchanged(file, undo ? change.After : change.Before)
                : undo ? Removable(file, change.After)
                : Exists(file) ? new TransactionResult.Refused(file, "already exists")
                : null;
            if (refused is not null) return refused;
        }

        if (Open(tabs, Existing(transaction.Files), out var opened) is { } unread) return unread;
        // The disk first: a file that cannot be removed stops the undo with nothing changed.
        if (undo && Remove(transaction.Files) is { } kept) return kept;
        foreach (var (file, change) in transaction.Files)
        {
            if (change.Created && undo)
            {
                tabs.Discard(file);
                continue;
            }
            if (change.Created)
            {
                opened.Add(file);
                Apply(tabs.OpenNew(file), transaction, change);
                continue;
            }
            Move(tabs.Document(file)!, transaction, change, undo);
            tabs.Settle(file);
        }
        return new TransactionResult.Landed(opened) { Moved = transaction.Source, Undone = undo };
    }

    private static IEnumerable<string> Existing(IReadOnlyDictionary<string, FileChange> files) =>
        files.Where(pair => !pair.Value.Created).Select(pair => pair.Key);

    /// <summary>Whether there is a file at <paramref name="path"/>, on disk or waiting in a tab to be saved.</summary>
    private bool Exists(string path) =>
        File.Exists(path) || Directory.Exists(path) || Tabs().Document(path) is not null;

    /// <summary>
    /// Refused unless a created file can be taken away again: every text it has, in its tab and
    /// on disk, is what the transaction gave it, and it has at least one.
    /// </summary>
    private TransactionResult.Refused? Removable(string path, string expected)
    {
        var open = Tabs().Document(path)?.Text;
        string? disk = null;
        try
        {
            if (File.Exists(path)) disk = File.ReadAllText(path);
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
        {
            return new TransactionResult.Refused(path, "could not be read");
        }
        var held = new[] { open, disk }.OfType<string>().ToList();
        return held.Count > 0 && held.All(text => string.Equals(text, expected, StringComparison.Ordinal))
            ? null
            : new TransactionResult.Refused(path, "has changed since");
    }

    /// <summary>
    /// Takes the created files off the disk, all of them or none: when one cannot be removed,
    /// those already removed are written back. Then the folders made for them go, if empty.
    /// </summary>
    private static TransactionResult.Refused? Remove(IReadOnlyDictionary<string, FileChange> files)
    {
        var removed = new List<(string Path, byte[] Bytes)>();
        foreach (var (path, change) in files)
        {
            if (!change.Created || !File.Exists(path)) continue;
            try
            {
                var bytes = File.ReadAllBytes(path);
                File.Delete(path);
                removed.Add((path, bytes));
            }
            catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
            {
                foreach (var (taken, bytes) in removed) File.WriteAllBytes(taken, bytes);
                return new TransactionResult.Refused(path, "could not be removed");
            }
        }
        foreach (var folder in files.Values.SelectMany(change => change.NewFolders))
        {
            // A folder that holds something else by now, or cannot be removed, is left.
            try { if (Directory.Exists(folder) && !Directory.EnumerateFileSystemEntries(folder).Any()) Directory.Delete(folder); }
            catch (Exception ex) when (ex is IOException or UnauthorizedAccessException) { }
        }
        return null;
    }

    /// <summary>The folders above <paramref name="path"/> that are not there yet, deepest first.</summary>
    private static IReadOnlyList<string> MissingFolders(string path)
    {
        var missing = new List<string>();
        for (var folder = System.IO.Path.GetDirectoryName(path);
             folder is not null && !Directory.Exists(folder);
             folder = System.IO.Path.GetDirectoryName(folder))
        {
            missing.Add(folder);
        }
        return missing;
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
