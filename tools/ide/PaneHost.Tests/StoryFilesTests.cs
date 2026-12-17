// The maps of a story's source files and the check that reads them (issue 949; ADR-416):
// which files the maps hold (criterion 1), a file not open read from disk with nothing
// watching it (criterion 2), an unsaved imported file read by the check with its records
// sited in the real file and no copy left behind (criterion 3), and an edit to an imported
// file starting a check (criterion 10).
//
// STUB JUSTIFICATION (rule 13a): the pane door is RecordingPaneDoor, scaffolding for
// LoopbackPaneDoor and the web engine, which nothing here reaches. Everything it does reach is
// real: the folder walk, the AvaloniaEdit documents, the check while typing, and the vendored
// toolchain (SHARPEE_IDE_TOOLCHAIN) composing a scratch copy of test-stories/stationer.
//
// Public interface: xunit test class; StationerCopy, the scratch copy other suites share.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using PaneHost.Hosting;
using PaneHost.Protocol;
using PaneHost.Shell;

namespace PaneHost.Tests;

/// <summary>A scratch copy of test-stories/stationer, the import that lies outside its folder included.</summary>
internal static class StationerCopy
{
    /// <summary>Copies the story into <paramref name="scratch"/>/stationer and its outside import beside it.</summary>
    /// <param name="scratch">A folder of the test's own.</param>
    /// <returns>The copy's project.</returns>
    public static StoryProject Into(string scratch)
    {
        var source = Path.Combine(RepoPaths.RepoRoot, "test-stories");
        var folder = Path.Combine(scratch, "stationer");
        foreach (var file in Directory.GetFiles(Path.Combine(source, "stationer"), "*", SearchOption.AllDirectories))
        {
            var copy = Path.Combine(folder, Path.GetRelativePath(Path.Combine(source, "stationer"), file));
            Directory.CreateDirectory(Path.GetDirectoryName(copy)!);
            File.Copy(file, copy);
        }
        File.Copy(Path.Combine(source, "stationer-outside.chord"), Path.Combine(scratch, "stationer-outside.chord"));
        return StoryProject.Resolve(Path.Combine(folder, "stationer.story"))!;
    }
}

[Collection(AppStateCollection.Name)]
public sealed class StoryFilesTests : IDisposable
{
    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "files-" + Guid.NewGuid().ToString("N"));

    public StoryFilesTests()
    {
        Directory.CreateDirectory(_scratch);
        ShellState.DirectoryOverride = Path.Combine(_scratch, "state");
    }

    public void Dispose()
    {
        ShellState.DirectoryOverride = null;
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    private static string In(StoryProject project, string relative) =>
        Path.GetFullPath(Path.Combine(project.Folder, relative.Replace('/', Path.DirectorySeparatorChar)));

    private static IReadOnlyList<ComposeDiagnosticRecord> Errors(ShellWindow window) =>
        window.ProblemRows.Where(record => record.Severity == ComposeSeverity.Error).ToList();

    private string[] CopiesLeft() => Directory.GetDirectories(_scratch, ComposeCheck.CopyPrefix + "*");

    // ── Which files the maps hold ───────────────────────────────────────────

    [Fact]
    public void the_maps_hold_the_story_file_and_the_chord_files_of_its_folder_and_nothing_else()
    {
        var project = StationerCopy.Into(_scratch);
        // Things a story folder also holds, none of which is one of its source files.
        File.WriteAllText(In(project, "stationer.config.json"), "{}");
        File.WriteAllText(In(project, "stationer.css"), "");
        File.WriteAllText(In(project, "stationer.tests/inside-the-tree.chord"), "");
        Directory.CreateDirectory(In(project, ".hidden"));
        File.WriteAllText(In(project, ".hidden/old.chord"), "");
        File.WriteAllText(In(project, "second.story"), "");

        var paths = new StoryFiles(project.StoryFile, _ => null).Read().Select(file => file.Path).ToList();

        Assert.Equal(Path.GetFullPath(project.StoryFile), paths[0]);
        Assert.Equal(
            new[]
            {
                In(project, "back-shelf.chord"), In(project, "spare.chord"),
                In(project, "stationer.claims.chord"), In(project, "stockroom/ledger.chord"),
            }.Order(StringComparer.Ordinal),
            paths.Skip(1).Order(StringComparer.Ordinal));
    }

    [Fact]
    public void an_open_file_carries_both_maps_and_is_unsaved_only_when_they_differ()
    {
        var project = StationerCopy.Into(_scratch);
        var shelf = In(project, "back-shelf.chord");
        var ledger = In(project, "stockroom/ledger.chord");
        var maps = new StoryFiles(project.StoryFile, path =>
            path == shelf ? ("as saved", "typed since")
            : path == ledger ? ("as saved", "as saved")
            : null);

        var files = maps.Read().ToDictionary(file => file.Path);

        Assert.Equal(new SourceFile(shelf, "as saved", "typed since"), files[shelf]);
        Assert.True(files[shelf].Unsaved);
        Assert.False(files[ledger].Unsaved);
        Assert.Null(files[In(project, "spare.chord")].OpenText);
        Assert.Null(files[In(project, "spare.chord")].DiskText);
    }

    [Fact]
    public void a_file_added_since_the_list_was_read_is_found_and_one_outside_the_folder_is_not()
    {
        var project = StationerCopy.Into(_scratch);
        var maps = new StoryFiles(project.StoryFile, _ => null);
        maps.Read();
        File.WriteAllText(In(project, "added.chord"), "");

        Assert.True(maps.Holds(In(project, "added.chord")));
        Assert.True(maps.Holds(In(project, "stockroom/ledger.chord")));
        Assert.False(maps.Holds(Path.Combine(_scratch, "stationer-outside.chord")));
        Assert.False(maps.Holds(In(project, "stationer.tests/manifest.json")));
    }

    [Fact]
    public void a_fix_in_an_imported_file_is_current_while_the_file_holds_what_was_composed()
    {
        var composed = new Dictionary<string, string> { ["/s/probe.story"] = "story", ["/s/pier.chord"] = "composed" };
        var run = new ComposeRun("/s/probe.story", composed, Array.Empty<ComposeDiagnosticRecord>());

        // Unsaved, but it is the text the check read.
        Assert.True(ComposeProblems.IsUnchangedSince(run, "/s/pier.chord", _ => "composed", _ => true));
        // Saved, but not the text the check read.
        Assert.False(ComposeProblems.IsUnchangedSince(run, "/s/pier.chord", _ => "edited since", _ => false));
    }

    // ── The check, in the window ────────────────────────────────────────────

    /// <summary>Opens the story in a window, with the vendored toolchain as the host, and runs the body.</summary>
    private Task WithStory(Func<ShellWindow, StoryProject, Task> body) => HeadlessShell.RunAsync(async () =>
    {
        var previous = HostServices.Current;
        HostServices.Current = new NativeHostServices(CapabilityPaths.ToolchainRoot);
        try
        {
            var window = new ShellWindow(new RecordingPaneDoor(), Path.Combine(_scratch, "app-data"), runStartup: false);
            window.Show();
            window.UpdateLayout();
            window.EditCheckDelay = TimeSpan.FromMilliseconds(40);
            var project = StationerCopy.Into(_scratch);
            await window.OpenProjectAsync(project);
            await window.OpenAsync(project.StoryFile);
            await window.EditCheckSettledAsync();
            await body(window, project);
            window.Close();
        }
        finally { HostServices.Current = previous; }
    });

    /// <summary>Replaces one line's text in the document the editor shows, as an edit does.</summary>
    private static void Retype(ShellWindow window, string from, string to)
    {
        var offset = window.Editor.Document.Text.IndexOf(from, StringComparison.Ordinal);
        Assert.True(offset >= 0, $"the file in view holds no '{from}'");
        window.Editor.Document.Replace(offset, from.Length, to);
    }

    [Fact]
    public Task typing_into_an_imported_file_checks_it_unsaved_and_leaves_no_copy() =>
        WithStory(async (window, project) =>
        {
            var shelf = In(project, "back-shelf.chord");
            var onDisk = File.ReadAllText(shelf);
            await window.ComposeAsync();
            Assert.Empty(Errors(window));

            await window.OpenAsync(shelf);
            Retype(window, "phrase dusty-label", "phrase no-such-note");

            Assert.True(window.EditCheckInHand, "an edit to an imported file started no check");
            await window.EditCheckSettledAsync();

            // Only the new error: the import from outside the folder still resolves from the copy.
            var error = Assert.Single(Errors(window));
            Assert.Equal(shelf, error.File);
            Assert.Contains("no-such-note", error.Message);
            Assert.DoesNotContain(window.ProblemRows, record => record.File.Contains(ComposeCheck.CopyPrefix));
            Assert.Empty(CopiesLeft());
            Assert.Equal(onDisk, File.ReadAllText(shelf));
        });

    [Fact]
    public Task a_file_that_is_not_open_is_read_from_disk_by_the_next_check_and_is_not_watched() =>
        WithStory(async (window, project) =>
        {
            var shelf = In(project, "back-shelf.chord");
            await window.ComposeAsync();
            Assert.Empty(Errors(window));

            File.WriteAllText(shelf, File.ReadAllText(shelf).Replace("phrase dusty-label", "phrase no-such-note"));
            await Task.Delay(400);

            // Nothing noticed the write: no check was started and Problems is as it was.
            Assert.False(window.EditCheckInHand);
            Assert.Empty(Errors(window));

            // With something else unsaved, so the check composes a copy and has to read this one.
            window.Editor.Document.Insert(window.Editor.Document.TextLength, "\n");
            await window.EditCheckSettledAsync();

            Assert.Equal(shelf, Assert.Single(Errors(window)).File);
            Assert.Empty(CopiesLeft());
        });

    [Fact]
    public Task an_edit_to_a_file_outside_the_folder_starts_no_check() =>
        WithStory(async (window, project) =>
        {
            await window.OpenAsync(Path.Combine(_scratch, "stationer-outside.chord"));
            await window.EditCheckSettledAsync();

            window.Editor.Document.Insert(window.Editor.Document.TextLength, "\n");

            Assert.False(window.EditCheckInHand);
        });

    [Fact]
    public Task a_phrase_written_into_an_unsaved_imported_file_gets_its_pill() =>
        WithStory(async (window, project) =>
        {
            await window.OpenAsync(In(project, "back-shelf.chord"));
            await window.EditCheckSettledAsync();

            window.Editor.Document.Insert(window.Editor.Document.TextLength,
                "\ndefine phrase brand-new\n  Fresh.\nend phrase\n");
            await window.EditCheckSettledAsync();

            Assert.Contains(window.PillsInEditor, pill => pill.Site.Shows.Any(row => row.Key == "brand-new"));
        });
}
