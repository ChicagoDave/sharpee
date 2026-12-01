// ADR-306 D9 / AC-3 in the Avalonia head (parity row 29), both sides: an outside write to a clean
// buffer reloads it silently; a dirty buffer is marked and neither side is clobbered until the
// author chooses. The route cases are SharpeeIDETests/EditorExternalChangeTests.swift's, case for
// case, asserted on buffer content and file content rather than on the mark alone, plus the two
// answers the author can give.
//
// STUB JUSTIFICATION (rule 13a): the pane door is RecordingPaneDoor (the harness's scaffolding;
// its real path is the `--app-exit-state` run). The author's answer to the dialog is supplied
// through AskReloadOverEdits, because the dialog is the author's hand; each case records that it
// was asked and for which file. The files, the FileSystemWatcher and the editor are real.
//
// Public interface: xunit test classes, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using Avalonia.Threading;
using PaneHost.Shell;

namespace PaneHost.Tests;

public sealed class ExternalChangeRuleTests
{
    [Fact]
    public void a_write_identical_to_the_buffer_is_nothing_to_arbitrate()
    {
        Assert.Equal(ExternalChange.Nothing, ExternalChangeRule.Decide("a", dirty: true, "a", known: "o", conflicted: false));
        Assert.Equal(ExternalChange.Nothing, ExternalChangeRule.Decide("a", dirty: false, "a", known: "o", conflicted: false));
    }

    [Fact]
    public void the_editors_own_save_seen_after_more_typing_is_nothing_to_arbitrate() =>
        Assert.Equal(ExternalChange.Nothing, ExternalChangeRule.Decide("saved, then typed", dirty: true, "saved", known: "saved", conflicted: false));

    [Fact]
    public void a_write_that_matches_a_conflicted_buffer_clears_the_conflict() =>
        Assert.Equal(ExternalChange.ClearConflict, ExternalChangeRule.Decide("a", dirty: true, "a", known: "b", conflicted: true));

    [Fact]
    public void a_clean_buffer_reloads() =>
        Assert.Equal(ExternalChange.Reload, ExternalChangeRule.Decide("a", dirty: false, "b", known: "a", conflicted: false));

    [Fact]
    public void a_dirty_buffer_asks_the_author_once()
    {
        Assert.Equal(ExternalChange.AskAuthor, ExternalChangeRule.Decide("a", dirty: true, "b", known: "o", conflicted: false));
        Assert.Equal(ExternalChange.Nothing, ExternalChangeRule.Decide("a", dirty: true, "b", known: "o", conflicted: true));
    }
}

[Collection(AppStateCollection.Name)]
public sealed class ExternalChangeRouteTests : IDisposable
{
    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "external-" + Guid.NewGuid().ToString("N"));

    public ExternalChangeRouteTests()
    {
        Directory.CreateDirectory(_scratch);
        ShellState.DirectoryOverride = Path.Combine(_scratch, "state");
    }

    public void Dispose()
    {
        ShellState.DirectoryOverride = null;
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    private string MakeFile(string name, string contents)
    {
        var path = Path.Combine(_scratch, name);
        File.WriteAllText(path, contents);
        return path;
    }

    /// <summary>An atomic replace, as most tools write: a new file renamed over the old one.</summary>
    private static void WriteAtomically(string path, string contents)
    {
        var temporary = path + "." + Guid.NewGuid().ToString("N") + ".tmp";
        File.WriteAllText(temporary, contents);
        File.Move(temporary, path, overwrite: true);
    }

    private ShellWindow Window(List<string> asked, bool reload, Func<ShellWindow, Task>? whileAsked = null)
    {
        var window = new ShellWindow(new RecordingPaneDoor(), Path.Combine(_scratch, "app-data"), runStartup: false);
        window.AskReloadOverEdits = async name =>
        {
            asked.Add(name);
            if (whileAsked is not null) await whileAsked(window);
            return reload;
        };
        window.Show();
        return window;
    }

    /// <summary>Gives the watcher time to deliver anything still coming.</summary>
    private static async Task Quiet()
    {
        for (var i = 0; i < 25; i++)
        {
            await Dispatcher.UIThread.InvokeAsync(() => { }, DispatcherPriority.Background);
            await Task.Delay(20);
        }
    }

    /// <summary>Yields to the UI thread, where the watcher delivers, until <paramref name="done"/> holds.</summary>
    private static async Task WaitUntil(string what, Func<bool> done)
    {
        for (var i = 0; i < 250; i++)
        {
            if (done()) return;
            await Dispatcher.UIThread.InvokeAsync(() => { }, DispatcherPriority.Background);
            await Task.Delay(20);
        }
        Assert.Fail($"timed out waiting for {what}");
    }

    [Fact]
    public Task a_clean_buffer_reloads_silently_on_an_outside_write() =>
        HeadlessShell.RunAsync(async () =>
        {
            var asked = new List<string>();
            var window = Window(asked, reload: false);
            try
            {
                var file = MakeFile("clean.story", "title: original\n");
                await window.OpenAsync(file);

                WriteAtomically(file, "title: rewritten\n");

                await WaitUntil("the silent reload", () => window.CurrentText(file) == "title: rewritten\n");
                Assert.Equal("title: rewritten\n", window.Editor.Text);
                Assert.False(window.HasUnsavedChanges(file), "a silent reload leaves the buffer clean");
                Assert.False(window.IsConflicted(file), "clean reloads are not conflicts");
                Assert.Empty(asked);
                Assert.Equal("title: rewritten\n", File.ReadAllText(file));
            }
            finally
            {
                window.Close();
            }
        });

    [Fact]
    public Task the_reloaded_active_tab_keeps_its_caret_and_a_switch_does_not_undo_the_reload() =>
        HeadlessShell.RunAsync(async () =>
        {
            var window = Window(new List<string>(), reload: false);
            try
            {
                var file = MakeFile("active.story", "title: original\n");
                await window.OpenAsync(file);
                window.Editor.CaretOffset = 7;

                WriteAtomically(file, "title: rewritten\n");
                await WaitUntil("the reload of the active buffer", () => window.CurrentText(file) == "title: rewritten\n");
                Assert.Equal(7, window.Editor.CaretOffset);

                var other = MakeFile("other.story", "other\n");
                await window.OpenAsync(other);
                Assert.Equal("title: rewritten\n", window.CurrentText(file));
                Assert.False(window.HasUnsavedChanges(file));
            }
            finally
            {
                window.Close();
            }
        });

    [Fact]
    public Task a_dirty_buffer_is_marked_and_neither_side_is_clobbered_when_the_author_keeps_theirs() =>
        HeadlessShell.RunAsync(async () =>
        {
            var asked = new List<string>();
            var markedWhileAsked = new List<bool>();
            var file = MakeFile("dirty.story", "title: original\n");
            var window = Window(asked, reload: false, w =>
            {
                markedWhileAsked.Add(w.IsConflicted(file));
                return Task.CompletedTask;
            });
            try
            {
                await window.OpenAsync(file);
                window.Editor.Document.Text = "title: my unsaved edits\n";
                Assert.True(window.HasUnsavedChanges(file));

                WriteAtomically(file, "title: tool wrote this\n");

                await WaitUntil("the author to be asked", () => asked.Count > 0);
                await Quiet();
                Assert.Equal("dirty.story", Assert.Single(asked));
                Assert.Equal(new[] { true }, markedWhileAsked);
                Assert.Equal("title: my unsaved edits\n", window.CurrentText(file));
                Assert.Equal("title: tool wrote this\n", File.ReadAllText(file));
                Assert.True(window.HasUnsavedChanges(file), "keeping their version leaves the buffer dirty");
                Assert.False(window.IsConflicted(file), "the author has answered");
            }
            finally
            {
                window.Close();
            }
        });

    [Fact]
    public Task a_dirty_buffer_takes_the_disk_when_the_author_chooses_reload() =>
        HeadlessShell.RunAsync(async () =>
        {
            var asked = new List<string>();
            var window = Window(asked, reload: true);
            try
            {
                var file = MakeFile("choose.story", "title: original\n");
                await window.OpenAsync(file);
                window.Editor.Document.Text = "title: my unsaved edits\n";

                WriteAtomically(file, "title: tool wrote this\n");

                await WaitUntil("the reload the author chose", () => window.CurrentText(file) == "title: tool wrote this\n");
                Assert.Single(asked);
                Assert.False(window.HasUnsavedChanges(file));
                Assert.False(window.Editor.CanUndo, "the reloaded buffer starts a fresh history");
                Assert.Equal("title: tool wrote this\n", File.ReadAllText(file));
            }
            finally
            {
                window.Close();
            }
        });

    [Fact]
    public Task a_write_identical_to_the_buffer_is_never_a_conflict() =>
        HeadlessShell.RunAsync(async () =>
        {
            var asked = new List<string>();
            var window = Window(asked, reload: false);
            try
            {
                var file = MakeFile("same.story", "title: same\n");
                await window.OpenAsync(file);
                window.Editor.Document.Text = "title: same but dirty\n";

                WriteAtomically(file, "title: same but dirty\n");

                // Give the watcher time to see it, then assert nothing was asked.
                for (var i = 0; i < 25; i++)
                {
                    await Dispatcher.UIThread.InvokeAsync(() => { }, DispatcherPriority.Background);
                    await Task.Delay(20);
                }
                Assert.Empty(asked);
                Assert.False(window.IsConflicted(file));
                Assert.Equal("title: same but dirty\n", window.CurrentText(file));
            }
            finally
            {
                window.Close();
            }
        });

    [Fact]
    public Task the_watcher_survives_a_chain_of_atomic_replaces() =>
        HeadlessShell.RunAsync(async () =>
        {
            var window = Window(new List<string>(), reload: false);
            try
            {
                var file = MakeFile("chain.story", "v1\n");
                await window.OpenAsync(file);

                WriteAtomically(file, "v2\n");
                await WaitUntil("the first reload", () => window.CurrentText(file) == "v2\n");
                WriteAtomically(file, "v3\n");
                await WaitUntil("the second reload", () => window.CurrentText(file) == "v3\n");
            }
            finally
            {
                window.Close();
            }
        });

    [Fact]
    public Task a_closed_document_is_no_longer_watched() =>
        HeadlessShell.RunAsync(async () =>
        {
            var asked = new List<string>();
            var window = Window(asked, reload: false);
            try
            {
                var file = MakeFile("closed.story", "v1\n");
                await window.OpenAsync(file);
                await window.CloseDocumentAsync(0);

                WriteAtomically(file, "v2\n");
                for (var i = 0; i < 25; i++)
                {
                    await Dispatcher.UIThread.InvokeAsync(() => { }, DispatcherPriority.Background);
                    await Task.Delay(20);
                }
                Assert.Null(window.CurrentText(file));
                Assert.Empty(asked);
            }
            finally
            {
                window.Close();
            }
        });

    [Fact]
    public Task saving_then_typing_on_is_not_an_outside_change() =>
        HeadlessShell.RunAsync(async () =>
        {
            var asked = new List<string>();
            var window = Window(asked, reload: true);
            try
            {
                var file = MakeFile("typing.story", "title: one\n");
                await window.OpenAsync(file);
                window.Editor.Document.Text = "title: two\n";
                await window.SaveAsync();
                // Inside the settle window, before the save's own events are decided.
                window.Editor.Document.Insert(window.Editor.Document.TextLength, "more\n");

                for (var i = 0; i < 25; i++)
                {
                    await Dispatcher.UIThread.InvokeAsync(() => { }, DispatcherPriority.Background);
                    await Task.Delay(20);
                }
                Assert.Empty(asked);
                Assert.Equal("title: two\nmore\n", window.CurrentText(file));
                Assert.True(window.HasUnsavedChanges(file));
                Assert.Equal("title: two\n", File.ReadAllText(file));
            }
            finally
            {
                window.Close();
            }
        });

    [Fact]
    public Task a_disk_that_comes_to_match_the_buffer_while_the_author_is_asked_clears_the_conflict() =>
        HeadlessShell.RunAsync(async () =>
        {
            var asked = new List<string>();
            var file = MakeFile("settles.story", "title: original\n");
            var clearedWhileAsked = false;
            var window = Window(asked, reload: false, async w =>
            {
                // While the dialog is up, something writes exactly the author's text.
                WriteAtomically(file, "title: mine\n");
                await WaitUntil("the conflict to clear", () => !w.IsConflicted(file));
                clearedWhileAsked = true;
            });
            try
            {
                await window.OpenAsync(file);
                window.Editor.Document.Text = "title: mine\n";
                WriteAtomically(file, "title: theirs\n");

                await WaitUntil("the author to be asked", () => asked.Count > 0);
                await WaitUntil("the answer", () => clearedWhileAsked);
                Assert.Equal("title: mine\n", window.CurrentText(file));
                Assert.False(window.IsConflicted(file));
            }
            finally
            {
                window.Close();
            }
        });

    [Fact]
    public Task a_closed_window_watches_nothing() =>
        HeadlessShell.RunAsync(async () =>
        {
            var asked = new List<string>();
            var window = Window(asked, reload: false);
            var file = MakeFile("window.story", "v1\n");
            await window.OpenAsync(file);
            window.Editor.Document.Text = "dirty\n";
            window.Close();

            WriteAtomically(file, "v2\n");
            await Quiet();
            Assert.Empty(asked);
            Assert.Null(window.CurrentText(file));
        });
}
