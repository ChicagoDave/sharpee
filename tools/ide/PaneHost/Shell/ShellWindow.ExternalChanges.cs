// ShellWindow's external-change watching (parity row 29; ADR-306 D9, AC-3): every open document's
// file is watched, and a write from outside the editor goes through ExternalChangeRule — a clean
// buffer reloads silently with its caret kept, a dirty one is marked and the author chooses.
//
// The watcher watches the file's folder for the file's name, not the file itself, so an atomic
// replace (a new file renamed over the old one, which is how most tools write) is still seen,
// and every later write after it: the macOS head re-arms its vnode watcher for the same reason.
// One write raises several events (created, renamed, changed), so a burst settles for
// SettleMilliseconds and is decided once: otherwise an author who answered the first ask
// quickly would be asked again by the same write's later events.
//
// Public interface (internal, for the route tests): AskReloadOverEdits, IsConflicted,
// HasUnsavedChanges, CurrentText.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using Avalonia.Threading;

namespace PaneHost.Shell;

public partial class ShellWindow
{
    /// <summary>True while a reload replaces a buffer, so the edit it makes does not mark it dirty.</summary>
    private bool _reloading;

    /// <summary>How long a burst of watcher events for one file settles before it is decided.</summary>
    private const int SettleMilliseconds = 75;

    /// <summary>
    /// Asks the author whether to reload a file that changed on disk under their unsaved edits;
    /// true means reload. The dialog by default; the route tests answer it themselves.
    /// </summary>
    internal Func<string, Task<bool>> AskReloadOverEdits { get; set; }

    /// <summary>Whether <paramref name="path"/> is open with an outside change awaiting the author's choice.</summary>
    internal bool IsConflicted(string path) =>
        _documents.Any(d => d.Conflicted && string.Equals(d.Path, path, StringComparison.Ordinal));

    /// <summary>Whether <paramref name="path"/> is open with edits the author has not saved.</summary>
    internal bool HasUnsavedChanges(string path) =>
        _documents.Any(d => d.Dirty && string.Equals(d.Path, path, StringComparison.Ordinal));

    /// <summary>The editor's text for <paramref name="path"/>, or null when it is not open.</summary>
    internal string? CurrentText(string path) =>
        _documents.FirstOrDefault(d => string.Equals(d.Path, path, StringComparison.Ordinal))?.Document.Text;

    /// <summary>Starts watching <paramref name="document"/>'s file for writes from outside the editor.</summary>
    private void StartWatching(OpenDocument document)
    {
        StopWatching(document);
        var folder = Path.GetDirectoryName(document.Path);
        if (folder is null || !Directory.Exists(folder)) return;

        var watcher = new FileSystemWatcher(folder, Path.GetFileName(document.Path))
        {
            NotifyFilter = NotifyFilters.LastWrite | NotifyFilters.Size | NotifyFilters.FileName | NotifyFilters.CreationTime,
            IncludeSubdirectories = false,
        };
        // Raised on a pool thread; the rule runs on the UI thread, where the documents live.
        void Changed(object? sender, FileSystemEventArgs e) =>
            Dispatcher.UIThread.Post(() => _ = SettleThenHandleAsync(document));
        watcher.Changed += Changed;
        watcher.Created += Changed;
        watcher.Renamed += (sender, e) => Changed(sender, e);
        watcher.EnableRaisingEvents = true;
        document.Watcher = watcher;
    }

    /// <summary>Stops watching <paramref name="document"/>'s file.</summary>
    private static void StopWatching(OpenDocument document)
    {
        document.Watcher?.Dispose();
        document.Watcher = null;
    }

    /// <summary>Collapses one write's burst of events into a single decision, made once it settles.</summary>
    private async Task SettleThenHandleAsync(OpenDocument document)
    {
        if (document.ChangeSettling) return;
        document.ChangeSettling = true;
        try
        {
            await Task.Delay(SettleMilliseconds);
        }
        finally
        {
            document.ChangeSettling = false;
        }
        await HandleExternalChangeAsync(document);
    }

    /// <summary>Applies the D9 rule to one change the watcher saw.</summary>
    private async Task HandleExternalChangeAsync(OpenDocument document)
    {
        if (!_documents.Contains(document)) return;
        var disk = await ReadOrNullAsync(document.Path);
        if (disk is null || !_documents.Contains(document)) return;

        switch (ExternalChangeRule.Decide(document.Document.Text, document.Dirty, disk, document.KnownDiskText, document.Conflicted))
        {
            case ExternalChange.Nothing:
                return;
            case ExternalChange.ClearConflict:
                document.Conflicted = false;
                RefreshEditorTabs();
                return;
            case ExternalChange.Reload:
                Reload(document, disk);
                _log.Line($"editor: {Path.GetFileName(document.Path)} changed on disk — reloaded");
                return;
            case ExternalChange.AskAuthor:
                // Asked once per outside text: keeping their version must not re-ask for it.
                document.KnownDiskText = disk;
                document.Conflicted = true;
                RefreshEditorTabs();
                _log.Line($"editor: {Path.GetFileName(document.Path)} changed on disk under unsaved edits — asking");
                var reload = await AskReloadOverEdits(Path.GetFileName(document.Path));
                document.Conflicted = false;
                // Reload from the disk as it stands when the author answers, not when they were asked.
                if (reload && _documents.Contains(document) && await ReadOrNullAsync(document.Path) is { } now)
                    Reload(document, now);
                RefreshEditorTabs();
                return;
        }
    }

    /// <summary>The file's text, or null when it cannot be read now (deleted, or mid-replace).</summary>
    private static async Task<string?> ReadOrNullAsync(string path)
    {
        try
        {
            return await File.ReadAllTextAsync(path);
        }
        catch (Exception error) when (error is IOException or UnauthorizedAccessException)
        {
            return null;
        }
    }

    /// <summary>
    /// Replaces <paramref name="document"/>'s text with <paramref name="text"/> and leaves it clean,
    /// keeping the caret and scroll where the new text allows. The undo history goes with the
    /// old text: the macOS head reloads into a fresh document, which has none.
    /// </summary>
    private void Reload(OpenDocument document, string text)
    {
        var active = _activeDocument >= 0 && _activeDocument < _documents.Count
                     && ReferenceEquals(_documents[_activeDocument], document);
        var caret = active ? Editor.CaretOffset : document.CaretOffset;
        var scroll = Editor.VerticalOffset;

        _reloading = true;
        try
        {
            document.Document.Text = text;
            document.Document.UndoStack.ClearAll();
            document.KnownDiskText = text;
            document.NeverSaved = false;
        }
        finally
        {
            _reloading = false;
        }
        document.Dirty = false;
        document.CaretOffset = Math.Min(caret, text.Length);
        if (active)
        {
            Editor.CaretOffset = document.CaretOffset;
            Editor.ScrollToVerticalOffset(scroll);
        }
        RefreshEditorTabs();
    }
}
