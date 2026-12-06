// #390 in the Avalonia head (parity row 31): opening another story swaps the editor's set of
// open files rather than discarding it. The story being left has its unsaved edits saved, as
// closing a tab saves them, and its open files and active tab remembered; reopening it gives
// them back, skipping any file deleted since.
//
// STUB JUSTIFICATION (rule 13a): the pane door is RecordingPaneDoor (the harness's scaffolding;
// its real path is the `--app-exit-state` run). The stories, ShellState's file and the editor are real.
//
// Public interface: xunit test classes, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using PaneHost.Shell;

namespace PaneHost.Tests;

[Collection(AppStateCollection.Name)]
public sealed class StoryOpenFilesTests : IDisposable
{
    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "open-files-" + Guid.NewGuid().ToString("N"));

    public StoryOpenFilesTests()
    {
        Directory.CreateDirectory(_scratch);
        ShellState.DirectoryOverride = Path.Combine(_scratch, "state");
    }

    public void Dispose()
    {
        ShellState.DirectoryOverride = null;
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    /// <summary>A story folder with its `.story` and one `.chord` fragment beside it.</summary>
    private StoryProject Story(string id)
    {
        var folder = Path.Combine(_scratch, id);
        Directory.CreateDirectory(folder);
        File.WriteAllText(Path.Combine(folder, id + ".story"), $"story: {id}\n");
        File.WriteAllText(Path.Combine(folder, "rooms.chord"), "create the hall\n  a room\n");
        return StoryProject.Resolve(Path.Combine(folder, id + ".story"))!;
    }

    private ShellWindow Window()
    {
        var window = new ShellWindow(new RecordingPaneDoor(), Path.Combine(_scratch, "app-data"), runStartup: false);
        window.Show();
        return window;
    }

    private static string Tabs(ShellWindow window) => string.Join(",", window.EditorTabs.Documents);

    [Fact]
    public Task opening_another_story_saves_the_first_storys_edits_and_reopening_it_restores_its_tabs() =>
        HeadlessShell.RunAsync(async () =>
        {
            var window = Window();
            try
            {
                var larder = Story("larder");
                var pantry = Story("pantry");
                var fragment = Path.Combine(larder.Folder, "rooms.chord");

                await window.OpenProjectAsync(larder);
                await window.OpenAsync(fragment);
                window.Editor.Document.Insert(window.Editor.Document.TextLength, "  Dusty.\n");
                Assert.True(window.HasUnsavedChanges(fragment));

                await window.OpenProjectAsync(pantry);
                Assert.Equal("create the hall\n  a room\n  Dusty.\n", File.ReadAllText(fragment));
                Assert.Equal("pantry.story", Tabs(window));
                Assert.Null(window.CurrentText(fragment));

                await window.OpenProjectAsync(larder);
                Assert.Equal("larder.story,rooms.chord", Tabs(window));
                Assert.Equal(1, window.EditorTabs.ActiveIndex);
                Assert.Equal("create the hall\n  a room\n  Dusty.\n", window.Editor.Text);
                Assert.False(window.HasUnsavedChanges(fragment));

                await window.OpenProjectAsync(pantry);
                Assert.Equal("pantry.story", Tabs(window));
            }
            finally
            {
                window.Close();
            }
        });

    [Fact]
    public Task a_remembered_file_deleted_since_is_skipped_and_the_active_tab_is_kept_by_file() =>
        HeadlessShell.RunAsync(async () =>
        {
            var window = Window();
            try
            {
                var larder = Story("larder");
                var fragment = Path.Combine(larder.Folder, "rooms.chord");
                var later = Path.Combine(larder.Folder, "later.chord");
                File.WriteAllText(later, "create the shelf\n  a supporter\n");

                await window.OpenProjectAsync(larder);
                await window.OpenAsync(fragment);
                await window.OpenAsync(later);
                Assert.Equal("larder.story,rooms.chord,later.chord", Tabs(window));

                await window.OpenProjectAsync(Story("pantry"));
                File.Delete(fragment);

                await window.OpenProjectAsync(larder);
                Assert.Equal("larder.story,later.chord", Tabs(window));
                Assert.Equal(1, window.EditorTabs.ActiveIndex);
                Assert.Equal("create the shelf\n  a supporter\n", window.Editor.Text);
            }
            finally
            {
                window.Close();
            }
        });

    [Fact]
    public Task a_new_window_reopening_a_story_restores_the_tabs_it_had_without_a_switch() =>
        HeadlessShell.RunAsync(async () =>
        {
            var larder = Story("larder");
            var fragment = Path.Combine(larder.Folder, "rooms.chord");
            var first = Window();
            await first.OpenProjectAsync(larder);
            await first.OpenAsync(fragment);
            first.EditorTabs.ActiveIndex = 0;
            await first.OpenAsync(larder.StoryFile);   // back to the story's tab
            first.Close();

            var second = Window();
            try
            {
                await second.OpenProjectAsync(larder);
                Assert.Equal("larder.story,rooms.chord", Tabs(second));
                Assert.Equal(0, second.EditorTabs.ActiveIndex);
            }
            finally
            {
                second.Close();
            }
        });

    [Fact]
    public void a_story_never_left_has_nothing_remembered() =>
        Assert.Same(StoryOpenFiles.None, ShellState.OpenFilesOf(Path.Combine(_scratch, "never.story")));

    [Fact]
    public void remembered_files_are_kept_apart_by_story_and_keep_the_other_keys()
    {
        var a = Story("a");
        var b = Story("b");
        ShellState.PlayThemeChoice = "paper";

        ShellState.RememberOpenFiles(a.StoryFile, new[] { a.StoryFile }, 0);
        ShellState.RememberOpenFiles(b.StoryFile, new[] { b.StoryFile, Path.Combine(b.Folder, "rooms.chord") }, 1);

        Assert.Equal(new[] { a.StoryFile }, ShellState.OpenFilesOf(a.StoryFile).Files);
        Assert.Equal(1, ShellState.OpenFilesOf(b.StoryFile).Active);
        Assert.Equal("paper", ShellState.PlayThemeChoice);
    }
}
