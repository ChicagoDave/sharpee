// Transactions on the real window (issue 949; ADR-416 D3, D7): a change to three files that
// lands as unsaved text and opens the one that was closed (criterion 4), a change worked out
// against text a file no longer has (5), one undo and one redo from any of the files, a closed
// one included (6), the undo of typing beside them (7), a change outside the story's folder
// (12), the undo key, and that nothing the author does gets in while an undo is running.
//
// STUB JUSTIFICATION (rule 13a): the pane door is RecordingPaneDoor, scaffolding for
// LoopbackPaneDoor and the web engine, which nothing here reaches. Everything it does reach is
// real: the folder walk, the AvaloniaEdit documents and their histories, the keys and text
// input sent to the window, and the files of a scratch copy of test-stories/stationer. No
// toolchain is needed: the check while typing is not what is under test, and its pause is set
// past the end of each test.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using Avalonia.Headless;
using Avalonia.Input;
using Avalonia.Threading;
using PaneHost.Shell;

namespace PaneHost.Tests;

[Collection(AppStateCollection.Name)]
public sealed class TransactionRouteTests : IDisposable
{
    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "txn-" + Guid.NewGuid().ToString("N"));

    public TransactionRouteTests()
    {
        Directory.CreateDirectory(_scratch);
        ShellState.DirectoryOverride = Path.Combine(_scratch, "state");
    }

    public void Dispose()
    {
        ShellState.DirectoryOverride = null;
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    /// <summary>The window with the stationer open: the story in view, back-shelf in a tab, the ledger closed.</summary>
    private sealed class Scene
    {
        public required ShellWindow Window { get; init; }
        public required string Story { get; init; }
        public required string Shelf { get; init; }
        public required string Ledger { get; init; }

        public string[] Files => new[] { Story, Shelf, Ledger };

        /// <summary>Each file's text: the editor's when it is open, else the disk's.</summary>
        public string[] Texts() => Files.Select(file => Window.CurrentText(file) ?? File.ReadAllText(file)).ToArray();

        public byte[][] Bytes() => Files.Select(File.ReadAllBytes).ToArray();

        /// <summary>A change to one line of each of the three files, worked out against them as they stand.</summary>
        public SourceTransaction Rename()
        {
            var texts = Texts();
            var lines = new[] { "You feel like a clerk.", "A box furred with dust.", "A long narrow account book." };
            var changes = Files.Select((file, i) => new SourceChange(
                file, texts[i].IndexOf(lines[i], StringComparison.Ordinal), lines[i].Length, "Changed line " + i + ".")).ToArray();
            Assert.All(changes, change => Assert.True(change.Offset >= 0, $"{change.Path} does not hold its line"));
            return new SourceTransaction("Rename", changes, Files.Zip(texts).ToDictionary(pair => pair.First, pair => pair.Second));
        }

        public async Task Show(string file) => await Window.OpenAsync(file);

        /// <summary>Types at the end of the file in view, as the keyboard would.</summary>
        public void Type(string text)
        {
            Window.Editor.TextArea.Focus();
            Window.Editor.CaretOffset = Window.Editor.Document.TextLength;
            Window.KeyTextInput(text);
        }
    }

    private Task With(Func<Scene, Task> body) => HeadlessShell.RunAsync(async () =>
    {
        var window = new ShellWindow(new RecordingPaneDoor(), Path.Combine(_scratch, "app-data"), runStartup: false);
        window.Show();
        window.UpdateLayout();
        window.EditCheckDelay = TimeSpan.FromMinutes(10);
        var project = StationerCopy.Into(_scratch);
        // The app gives a story its identity as it opens it, when it has a toolchain to build
        // with; this window has none, so the scratch story is given it here. Without it, the
        // first save of the story file would add the header's ifid line.
        var identity = StoryIdentity.Reconcile(File.ReadAllText(project.StoryFile), project.StoryFile);
        File.WriteAllText(project.StoryFile, identity.Source);
        await window.OpenProjectAsync(project);
        var scene = new Scene
        {
            Window = window,
            Story = Path.GetFullPath(project.StoryFile),
            Shelf = Path.GetFullPath(Path.Combine(project.Folder, "back-shelf.chord")),
            Ledger = Path.GetFullPath(Path.Combine(project.Folder, "stockroom", "ledger.chord")),
        };
        await window.OpenAsync(scene.Shelf);
        await window.OpenAsync(scene.Story);
        try { await body(scene); }
        finally { window.Close(); }
    });

    [Fact]
    public Task a_change_to_three_files_is_unsaved_text_and_opens_the_closed_one() => With(scene =>
    {
        var bytes = scene.Bytes();
        var inView = scene.Window.Editor.Document;
        Assert.Null(scene.Window.CurrentText(scene.Ledger));

        var result = scene.Window.Land(scene.Rename());

        Assert.Equal(new[] { scene.Ledger }, Assert.IsType<TransactionResult.Landed>(result).Opened);
        var texts = scene.Texts();
        for (var i = 0; i < 3; i++)
        {
            Assert.Contains("Changed line " + i + ".", texts[i]);
            Assert.True(scene.Window.HasUnsavedChanges(scene.Files[i]), $"{scene.Files[i]} is not marked unsaved");
        }
        Assert.NotNull(scene.Window.CurrentText(scene.Ledger));
        // Opened behind the file in view, and nothing saved.
        Assert.Same(inView, scene.Window.Editor.Document);
        Assert.Equal(bytes, scene.Bytes());
        return Task.CompletedTask;
    });

    [Fact]
    public Task a_change_worked_out_against_text_a_file_no_longer_has_is_refused() => With(async scene =>
    {
        var transaction = scene.Rename();
        await scene.Show(scene.Shelf);
        scene.Type("\n");
        var before = scene.Texts();

        var result = scene.Window.Land(transaction);

        Assert.Equal(scene.Shelf, Assert.IsType<TransactionResult.Refused>(result).File);
        Assert.Equal(before, scene.Texts());
        Assert.Null(scene.Window.CurrentText(scene.Ledger));
        Assert.Contains("back-shelf.chord has changed since", scene.Window.BuildLog.Text);
    });

    [Theory]
    [InlineData(0)]
    [InlineData(1)]
    [InlineData(2)]
    public Task one_undo_and_one_redo_from_any_of_the_files_move_all_three(int from) => With(async scene =>
    {
        var before = scene.Texts();
        var bytes = scene.Bytes();
        scene.Window.Land(scene.Rename());
        var after = scene.Texts();
        await scene.Show(scene.Files[from]);

        scene.Window.UndoInEditor();
        // Neither landing nor taking back saves anything.
        Assert.Equal(bytes, scene.Bytes());

        Assert.Equal(before, scene.Texts());
        Assert.NotNull(scene.Window.CurrentText(scene.Ledger));
        // Back to what is saved, so no file is marked unsaved.
        Assert.All(scene.Files, file => Assert.False(scene.Window.HasUnsavedChanges(file)));

        scene.Window.RedoInEditor();

        Assert.Equal(after, scene.Texts());
        Assert.All(scene.Files, file => Assert.True(scene.Window.HasUnsavedChanges(file), $"{file} lost its unsaved mark"));
    });

    [Theory]
    [InlineData(1, 0)]
    [InlineData(2, 0)]
    [InlineData(0, 2)]
    public Task undo_opens_again_a_file_closed_since_and_returns_all_three(int closed, int from) => With(async scene =>
    {
        var before = scene.Texts();
        scene.Window.Land(scene.Rename());
        var after = scene.Texts();
        await scene.Show(scene.Files[closed]);
        await scene.Window.CloseDocumentAsync(scene.Window.OpenDocumentIndex(scene.Files[closed]));
        Assert.Null(scene.Window.CurrentText(scene.Files[closed]));
        Assert.Equal(after[closed], File.ReadAllText(scene.Files[closed]));
        await scene.Show(scene.Files[from]);

        scene.Window.UndoInEditor();

        Assert.Equal(before, scene.Texts());
        Assert.NotNull(scene.Window.CurrentText(scene.Files[closed]));
        // The reopened file's history holds the change again: redo from it moves all three.
        await scene.Show(scene.Files[closed]);
        scene.Window.RedoInEditor();
        Assert.Equal(after, scene.Texts());
        scene.Window.UndoInEditor();
        Assert.Equal(before, scene.Texts());
    });

    [Fact]
    public Task undo_takes_back_typing_alone_and_then_the_change_in_every_file() => With(async scene =>
    {
        var before = scene.Texts();
        scene.Window.Land(scene.Rename());
        var after = scene.Texts();
        await scene.Show(scene.Shelf);
        scene.Type("typed");

        scene.Window.UndoInEditor();

        Assert.Equal(after, scene.Texts());

        scene.Window.UndoInEditor();

        Assert.Equal(before, scene.Texts());
    });

    [Fact]
    public Task undo_is_refused_while_another_of_the_files_has_been_typed_in() => With(async scene =>
    {
        scene.Window.Land(scene.Rename());
        await scene.Show(scene.Shelf);
        scene.Type("typed");
        var texts = scene.Texts();
        await scene.Show(scene.Story);

        scene.Window.UndoInEditor();

        Assert.Equal(texts, scene.Texts());
        Assert.Contains("undo: back-shelf.chord has changed since, so nothing was changed.", scene.Window.BuildLog.Text);
        // The history is as it was: the typing is still the shelf's latest step.
        await scene.Show(scene.Shelf);
        scene.Window.UndoInEditor();
        await scene.Show(scene.Story);
        scene.Window.UndoInEditor();
        Assert.DoesNotContain("Changed line", string.Concat(scene.Texts()));
    });

    [Fact]
    public Task redo_is_refused_while_another_of_the_files_has_been_typed_in() => With(async scene =>
    {
        scene.Window.Land(scene.Rename());
        scene.Window.UndoInEditor();
        await scene.Show(scene.Ledger);
        scene.Type("typed");
        var texts = scene.Texts();
        await scene.Show(scene.Story);

        scene.Window.RedoInEditor();

        Assert.Equal(texts, scene.Texts());
        Assert.Contains("redo: ledger.chord has changed since", scene.Window.BuildLog.Text);
    });

    [Fact]
    public Task typing_that_came_to_nothing_does_not_stop_an_undo() => With(async scene =>
    {
        var before = scene.Texts();
        scene.Window.Land(scene.Rename());
        var after = scene.Texts();
        await scene.Show(scene.Shelf);
        scene.Type("x");
        scene.Window.Editor.Document.Remove(scene.Window.Editor.Document.TextLength - 1, 1);
        await scene.Show(scene.Story);

        scene.Window.UndoInEditor();

        Assert.Equal(before, scene.Texts());
        scene.Window.RedoInEditor();
        Assert.Equal(after, scene.Texts());
    });

    [Fact]
    public Task redo_opens_again_a_file_closed_after_the_undo() => With(async scene =>
    {
        scene.Window.Land(scene.Rename());
        var after = scene.Texts();
        scene.Window.UndoInEditor();
        await scene.Window.CloseDocumentAsync(scene.Window.OpenDocumentIndex(scene.Shelf));
        await scene.Show(scene.Story);

        scene.Window.RedoInEditor();

        Assert.Equal(after, scene.Texts());
        Assert.NotNull(scene.Window.CurrentText(scene.Shelf));
    });

    [Fact]
    public Task a_later_change_that_came_to_nothing_does_not_stop_an_undo() => With(async scene =>
    {
        var before = scene.Texts();
        scene.Window.Land(scene.Rename());
        // Two further changes to one file, the second undoing what the first did.
        var shelf = scene.Window.CurrentText(scene.Shelf)!;
        var against = new Dictionary<string, string> { [scene.Shelf] = shelf };
        scene.Window.Land(new SourceTransaction("Add", new[] { new SourceChange(scene.Shelf, 0, 0, "#") }, against));
        scene.Window.Land(new SourceTransaction("Remove", new[] { new SourceChange(scene.Shelf, 0, 1, "") },
            new Dictionary<string, string> { [scene.Shelf] = "#" + shelf }));
        await scene.Show(scene.Story);

        scene.Window.UndoInEditor();

        Assert.Equal(before, scene.Texts());
    });

    [Fact]
    public Task a_refused_undo_leaves_a_saved_file_saved_and_the_caret_where_it_was() => With(async scene =>
    {
        scene.Window.Land(scene.Rename());
        await scene.Window.SaveAsync();
        await scene.Show(scene.Shelf);
        scene.Type("typed");
        await scene.Show(scene.Story);
        scene.Window.Editor.CaretOffset = 3;

        scene.Window.UndoInEditor();

        Assert.False(scene.Window.HasUnsavedChanges(scene.Story));
        Assert.Equal(3, scene.Window.Editor.CaretOffset);
        Assert.Contains("undo: back-shelf.chord has changed since", scene.Window.BuildLog.Text);
    });

    [Fact]
    public Task closing_a_tab_saves_it_before_anything_else_can_run() => With(scene =>
    {
        scene.Window.Land(scene.Rename());
        var after = scene.Texts();

        var closing = scene.Window.CloseDocumentAsync(scene.Window.OpenDocumentIndex(scene.Shelf));

        Assert.True(closing.IsCompletedSuccessfully, "the close left a gap an undo could land in");
        Assert.Equal(after[1], File.ReadAllText(scene.Shelf));
        Assert.Null(scene.Window.CurrentText(scene.Shelf));
        return Task.CompletedTask;
    });

    [Fact]
    public Task undo_and_redo_work_in_a_tab_with_no_story_open() => HeadlessShell.RunAsync(async () =>
    {
        var window = new ShellWindow(new RecordingPaneDoor(), Path.Combine(_scratch, "app-data"), runStartup: false);
        window.Show();
        try
        {
            var file = Path.Combine(_scratch, "loose.chord");
            File.WriteAllText(file, "as saved\n");
            await window.OpenAsync(file);
            window.Editor.TextArea.Focus();
            window.Editor.CaretOffset = 0;
            window.KeyTextInput("x");

            window.UndoInEditor();
            Assert.Equal("as saved\n", window.Editor.Document.Text);
            Assert.True(window.Editor.Redo());
            Assert.Equal("xas saved\n", window.Editor.Document.Text);
            Press(window, AvaloniaEdit.ApplicationCommands.Undo.Gesture!, PhysicalKey.Z);
            Assert.Equal("as saved\n", window.Editor.Document.Text);
        }
        finally { window.Close(); }
    });

    [Fact]
    public Task a_change_to_a_file_outside_the_folder_is_refused_whole() => With(scene =>
    {
        var outside = Path.GetFullPath(Path.Combine(_scratch, "stationer-outside.chord"));
        var rename = scene.Rename();
        var withOutside = rename with
        {
            Changes = rename.Changes.Append(new SourceChange(outside, 0, 0, "## Added.\n")).ToArray(),
            ComputedAgainst = rename.ComputedAgainst.Append(new(outside, File.ReadAllText(outside)))
                .ToDictionary(pair => pair.Key, pair => pair.Value),
        };
        var before = scene.Texts();
        var outsideText = File.ReadAllText(outside);

        var result = scene.Window.Land(withOutside);

        Assert.Equal(outside, Assert.IsType<TransactionResult.Refused>(result).File);
        Assert.Equal(before, scene.Texts());
        Assert.Equal(outsideText, File.ReadAllText(outside));
        Assert.Null(scene.Window.CurrentText(scene.Ledger));
        Assert.Null(scene.Window.CurrentText(outside));
        return Task.CompletedTask;
    });

    [Fact]
    public Task the_undo_and_redo_keys_move_every_file_of_a_change() => With(scene =>
    {
        var before = scene.Texts();
        scene.Window.Land(scene.Rename());
        var after = scene.Texts();
        scene.Window.Editor.TextArea.Focus();

        Press(scene.Window, AvaloniaEdit.ApplicationCommands.Undo.Gesture!, PhysicalKey.Z);
        Assert.Equal(before, scene.Texts());

        Press(scene.Window, AvaloniaEdit.ApplicationCommands.Redo.Gesture!, PhysicalKey.Y);
        Assert.Equal(after, scene.Texts());
        return Task.CompletedTask;
    });

    [Fact]
    public Task nothing_the_author_does_gets_in_before_an_undo_has_finished() => With(scene =>
    {
        var before = scene.Texts();
        scene.Window.Land(scene.Rename());
        Dispatcher.UIThread.RunJobs();
        // Stands for a key or a click already waiting when the undo starts.
        var waitingRan = false;
        Dispatcher.UIThread.Post(() => waitingRan = true, DispatcherPriority.Input);

        scene.Window.UndoInEditor();

        Assert.False(waitingRan, "something waiting ran in the middle of the undo");
        Assert.Equal(before, scene.Texts());
        Dispatcher.UIThread.RunJobs();
        Assert.True(waitingRan);
        return Task.CompletedTask;
    });

    private static void Press(ShellWindow window, KeyGesture gesture, PhysicalKey key) =>
        window.KeyPress(gesture.Key, (RawInputModifiers)gesture.KeyModifiers, key, key == PhysicalKey.Z ? "z" : "y");
}
