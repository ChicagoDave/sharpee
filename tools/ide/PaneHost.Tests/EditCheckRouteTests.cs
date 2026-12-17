// The check that runs while the author types, on the real window under headless Avalonia
// (ADR-258 D5; ADR-411's AC-12 round 1, correction C-3, and David's ruling of 2026-12-10:
// "yes, keep it closed and update the count"). A pause after an edit to the story checks its
// unsaved text, changes the count on the Problems tab and leaves the report group as it is;
// it gives way to every command and never leaves its snapshot in the story's folder.
//
// STUB JUSTIFICATION (rule 13a): the pane door is RecordingPaneDoor, scaffolding for
// LoopbackPaneDoor and the web engine, which this check never reaches. Everything it does
// reach is real: the AvaloniaEdit document the edits are made to, the window's own
// TextChanged route, real time for the pause, and the real vendored toolchain
// (SHARPEE_IDE_TOOLCHAIN) composing a scratch copy of test-stories/scullery.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using PaneHost.Hosting;
using PaneHost.Shell;

namespace PaneHost.Tests;

[Collection(AppStateCollection.Name)]
public sealed class EditCheckRouteTests : IDisposable
{
    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "edit-check-" + Guid.NewGuid().ToString("N"));

    public EditCheckRouteTests()
    {
        Directory.CreateDirectory(_scratch);
        ShellState.DirectoryOverride = Path.Combine(_scratch, "state");
    }

    public void Dispose()
    {
        ShellState.DirectoryOverride = null;
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    /// <summary>A thing placed in a room the story does not have: the check reports it, at its last line.</summary>
    private const string BrokenEdit = "\ncreate the jug\n  a thing\n  in the Nowhere\n";

    /// <summary>A pause short enough to keep the suite quick and long enough to be a pause.</summary>
    private static readonly TimeSpan ShortPause = TimeSpan.FromMilliseconds(40);

    private ShellWindow Window() => WindowAndDoor().Window;

    private (ShellWindow Window, RecordingPaneDoor Door) WindowAndDoor()
    {
        var door = new RecordingPaneDoor();
        var window = new ShellWindow(door, Path.Combine(_scratch, "app-data"), runStartup: false);
        window.Show();
        window.UpdateLayout();
        window.EditCheckDelay = ShortPause;
        return (window, door);
    }

    /// <summary>A pause no test waits out: a check waiting on it is still waiting unless something stopped it.</summary>
    private static readonly TimeSpan NeverInATest = TimeSpan.FromSeconds(60);

    /// <summary>The shell log's lines that say the check while typing did something, for this test's window.</summary>
    private static int ShellLogCount(string text) =>
        File.ReadAllLines(HeadlessShell.ShellLog).Count(line => line.Contains(text, StringComparison.Ordinal));

    /// <summary>
    /// Runs <paramref name="body"/> with the real vendored toolchain as the host
    /// (SHARPEE_IDE_TOOLCHAIN), putting the previous host back afterwards.
    /// </summary>
    private static async Task WithToolchain(Func<Task> body)
    {
        var previous = HostServices.Current;
        HostServices.Current = new NativeHostServices(CapabilityPaths.ToolchainRoot);
        try { await body(); }
        finally { HostServices.Current = previous; }
    }

    /// <summary>An unbuilt scratch copy of test-stories/scullery: its story file and its test tree.</summary>
    /// <param name="folderName">The scratch folder's name, "scullery" unless a test needs another.</param>
    private StoryProject Scullery(string folderName = "scullery")
    {
        var source = Path.Combine(RepoPaths.RepoRoot, "test-stories", "scullery");
        var folder = Path.Combine(_scratch, folderName);
        Directory.CreateDirectory(Path.Combine(folder, "scullery.tests"));
        File.Copy(Path.Combine(source, "scullery.story"), Path.Combine(folder, "scullery.story"));
        foreach (var file in Directory.GetFiles(Path.Combine(source, "scullery.tests")))
            File.Copy(file, Path.Combine(folder, "scullery.tests", Path.GetFileName(file)));
        return StoryProject.Resolve(Path.Combine(folder, "scullery.story"))!;
    }

    /// <summary>The story file alone, holding <paramref name="text"/> unsaved.</summary>
    private static SourceFile[] Unsaved(StoryProject project, string text) =>
        new[] { new SourceFile(project.StoryFile, null, text) };

    /// <summary>Whether a check's hidden copy of the story's files stands beside the story's folder now.</summary>
    private static bool CopyExists(StoryProject project) => Directory.GetDirectories(
        Path.GetDirectoryName(project.Folder)!, ComposeCheck.CopyPrefix + Path.GetFileName(project.Folder) + "-*").Length > 0;

    private static int Count(string? log, string lineStart) =>
        (log ?? string.Empty).Split('\n').Count(line => line.StartsWith(lineStart, StringComparison.Ordinal));

    // ── What a pause in typing shows, and what it leaves alone ──────────────

    [Fact]
    public Task a_pause_after_a_broken_edit_counts_its_problems_and_leaves_the_group_folded() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var window = Window();
            var project = Scullery();
            await window.OpenProjectAsync(project);
            var onDisk = File.ReadAllText(project.StoryFile);
            var clean = window.Editor.Document.Text;
            // The open's build checked a clean story: nothing listed, the group folded.
            Assert.Equal(0, window.ReportBadge(ShellWindow.ReportTab.Problems));
            Assert.False(window.ReportGroupOpen);
            Assert.False(window.EditCheckInHand);
            var checksInBuildTab = Count(window.BuildLog.Text, "$ sharpee compose");
            var buildTab = window.BuildLog.Text;

            window.Editor.Document.Insert(window.Editor.Document.TextLength, BrokenEdit);
            var brokenLine = window.Editor.Document.LineCount - 1;

            // Nothing is checked at the keystroke: the pause comes first.
            Assert.True(window.EditCheckInHand);
            Assert.Equal(0, window.ReportBadge(ShellWindow.ReportTab.Problems));
            Assert.Equal(0, window.UnderlineCount);

            await window.EditCheckSettledAsync();

            // The unsaved text was checked: its problems are listed, counted and underlined.
            Assert.False(window.EditCheckInHand);
            var problems = window.ProblemRows;
            Assert.NotEmpty(problems);
            Assert.Contains(problems, record => record.Line == brokenLine);
            Assert.All(problems, record => Assert.Equal(project.StoryFile, record.File));
            Assert.Equal(problems.Count, window.ReportBadge(ShellWindow.ReportTab.Problems));
            Assert.Equal(problems.Count, window.ProblemsList.Children.Count);
            Assert.True(window.UnderlineCount > 0, "the check while typing underlined nothing");
            Assert.Equal("gate errors", window.BuildPill.Text);
            Assert.StartsWith("check failed (", window.StatusText.Text);
            Assert.True(window.IndexPane.Stale, "a failed check keeps the last good index, stale");
            Assert.Equal(1, ShellLogCount("check while typing: — check exited"));

            // The ruling: the group stays folded, and the Build tab is told nothing.
            Assert.False(window.ReportGroupOpen);
            Assert.Equal(checksInBuildTab, Count(window.BuildLog.Text, "$ sharpee compose"));
            Assert.Equal(buildTab, window.BuildLog.Text);

            // The story file is as it was and the snapshot the check read is gone.
            Assert.Equal(onDisk, File.ReadAllText(project.StoryFile));
            Assert.False(CopyExists(project));

            // Typing the fix takes the count back to nothing, the group still folded.
            window.Editor.Document.Text = clean;
            await window.EditCheckSettledAsync();
            Assert.Empty(window.ProblemRows);
            Assert.Equal(0, window.ReportBadge(ShellWindow.ReportTab.Problems));
            Assert.Equal(0, window.UnderlineCount);
            Assert.Equal("gate-clean", window.BuildPill.Text);
            Assert.Equal("check ok", window.StatusText.Text);
            Assert.False(window.IndexPane.Stale);
            Assert.False(window.ReportGroupOpen);
            Assert.Equal(buildTab, window.BuildLog.Text);
            Assert.Equal(2, ShellLogCount("check while typing: — check exited"));
            window.Close();
        }));

    [Fact]
    public Task a_pause_in_typing_leaves_an_open_group_on_the_tab_the_author_has() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var window = Window();
            await window.OpenProjectAsync(Scullery());
            window.OpenReportGroupOn(ShellWindow.ReportTab.TestRun);
            Assert.True(window.ReportGroupOpen);

            window.Editor.Document.Insert(window.Editor.Document.TextLength, BrokenEdit);
            await window.EditCheckSettledAsync();

            // The count is on the Problems tab; the author is still reading Test run.
            Assert.NotEmpty(window.ProblemRows);
            Assert.Equal(window.ProblemRows.Count, window.ReportBadge(ShellWindow.ReportTab.Problems));
            Assert.True(window.ReportGroupOpen);
            Assert.Equal(ShellWindow.ReportTab.TestRun, window.SelectedReportTab);
            Assert.False(window.ProblemsScroll.IsVisible);
            window.Close();
        }));

    [Fact]
    public Task an_edit_to_a_file_that_is_not_the_story_starts_no_check() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var window = Window();
            await window.OpenProjectAsync(Scullery());
            var notes = Path.Combine(_scratch, "scullery", "notes.txt");
            await File.WriteAllTextAsync(notes, "one\ntwo\n");
            await window.OpenAsync(notes);
            var pill = window.BuildPill.Text;
            var status = window.StatusText.Text;

            window.Editor.Document.Insert(0, "not chord at all\n");

            Assert.False(window.EditCheckInHand);
            // Well past the pause: nothing was checked, so nothing a check sets has moved.
            await Task.Delay(ShortPause * 5);
            await window.EditCheckSettledAsync();
            Assert.Equal(0, window.ReportBadge(ShellWindow.ReportTab.Problems));
            Assert.Equal(pill, window.BuildPill.Text);
            Assert.Equal(status, window.StatusText.Text);
            window.Close();
        }));

    // ── It gives way to every command ───────────────────────────────────────

    [Fact]
    public Task a_check_asked_for_during_the_pause_is_not_refused_and_is_the_only_one_that_runs() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var window = Window();
            window.EditCheckDelay = TimeSpan.FromSeconds(30);
            await window.OpenProjectAsync(Scullery());
            var checksInBuildTab = Count(window.BuildLog.Text, "$ sharpee compose");

            window.Editor.Document.Insert(window.Editor.Document.TextLength, BrokenEdit);
            Assert.True(window.EditCheckInHand);
            await window.ComposeAsync();

            // The check the author asked for ran, and the wait behind the edit was dropped.
            Assert.DoesNotContain("another command is already running", window.BuildLog.Text);
            Assert.Equal(checksInBuildTab + 1, Count(window.BuildLog.Text, "$ sharpee compose"));
            Assert.False(window.EditCheckInHand);
            Assert.NotEmpty(window.ProblemRows);
            // Asked for, it opens the group on what it found (ADR-411 D10).
            Assert.True(window.ReportGroupOpen);
            Assert.Equal(ShellWindow.ReportTab.Problems, window.SelectedReportTab);
            window.Close();
        }));

    [Fact]
    public Task a_build_asked_for_while_the_check_is_running_stops_it_and_is_not_refused() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var window = Window();
            var project = Scullery();
            await window.OpenProjectAsync(project);
            var builds = Count(window.BuildLog.Text, "$ sharpee build");

            // An edit that compiles: the build saves it before it checks (ADR-416 D3).
            window.Editor.Document.Insert(window.Editor.Document.TextLength, "\n\n## a note\n\n");
            // The snapshot is in the folder exactly while the check's compose is running.
            var waited = System.Diagnostics.Stopwatch.StartNew();
            while (!CopyExists(project))
            {
                Assert.True(window.EditCheckInHand, "the check while typing ended before it could be caught running");
                Assert.True(waited.Elapsed < TimeSpan.FromSeconds(20), "the check while typing never started");
                await Task.Delay(2);
            }

            var building = window.BuildAsync();

            // Asking for the build stopped the check there and then: it is out of hand before
            // the build has done anything, and the build waits for its compose to be gone.
            Assert.False(window.EditCheckInHand);
            Assert.False(building.IsCompleted);
            var outcome = await building;

            // The build ran alone, on the file as it saved it, which is clean.
            Assert.Equal(ShellWindow.BuildOutcome.Built, outcome);
            Assert.DoesNotContain("another command is already running", window.BuildLog.Text);
            Assert.Equal(builds + 1, Count(window.BuildLog.Text, "$ sharpee build"));
            Assert.False(CopyExists(project));
            // The check it stopped showed nothing, then or later: Problems holds the build's own check.
            Assert.Equal(0, ShellLogCount("check while typing: — check exited"));
            Assert.False(window.EditCheckInHand);
            Assert.Empty(window.ProblemRows);
            Assert.Equal(0, window.ReportBadge(ShellWindow.ReportTab.Problems));
            window.Close();
        }));

    [Fact]
    public Task an_edit_made_while_a_build_runs_is_checked_when_the_build_has_ended() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var window = Window();
            var project = Scullery();
            await window.OpenProjectAsync(project);
            var buildsEnded = Count(window.BuildLog.Text, "— build exited");

            var build = window.BuildAsync();
            Assert.False(build.IsCompleted, "the build finished before an edit could be made under it");
            window.Editor.Document.Insert(window.Editor.Document.TextLength, BrokenEdit);
            var brokenLine = window.Editor.Document.LineCount - 1;

            // The edit's check does not cut in on the build. Its snapshot is in the folder
            // exactly while its compose runs (the build's own check reads the saved file and
            // writes none), so it must not be seen before the build command has ended.
            while (!build.IsCompleted)
            {
                if (CopyExists(project))
                    Assert.Equal(buildsEnded + 1, Count(window.BuildLog.Text, "— build exited"));
                await Task.Delay(2);
            }
            Assert.Equal(ShellWindow.BuildOutcome.Built, await build);

            await window.EditCheckSettledAsync();

            // Then the buffer's own problems are counted, with the group as the build left it.
            Assert.Contains(window.ProblemRows, record => record.Line == brokenLine);
            Assert.Equal(window.ProblemRows.Count, window.ReportBadge(ShellWindow.ReportTab.Problems));
            Assert.False(window.ReportGroupOpen);
            window.Close();
        }));

    // A test run and a lock save first and check nothing themselves; each still stops the
    // check so it runs alone. The pause here is one no test waits out, so a check still in
    // hand after the command was not stopped by it.
    [Fact]
    public Task a_test_run_stops_the_check_that_was_waiting() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var (window, door) = WindowAndDoor();
            await window.OpenProjectAsync(Scullery());
            door.Answer = (_, script) =>
            {
                if (script != ShellWindow.StartRunScript) return null;
                var load = door.Opened[^1].LoadId;
                Avalonia.Threading.Dispatcher.UIThread.Post(() => door.Post(window.TestingWeb, "testingSurface", "{\"run\":true}", load));
                return "\"started\"";
            };
            window.EditCheckDelay = NeverInATest;
            // A blank line: the story the run saves and reads is still a good one.
            window.Editor.Document.Insert(window.Editor.Document.TextLength, "\n");
            Assert.True(window.EditCheckInHand);

            await window.RunTestsAsync(awaitFinish: true);

            Assert.Equal("tests passed", window.StatusText.Text);
            Assert.False(window.EditCheckInHand);
            Assert.Equal(0, ShellLogCount("check while typing:"));
            window.Close();
        }));

    [Fact]
    public Task a_lock_stops_the_check_that_was_waiting() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var (window, door) = WindowAndDoor();
            await window.OpenProjectAsync(Scullery());
            window.EditCheckDelay = NeverInATest;
            window.Editor.Document.Insert(window.Editor.Document.TextLength, "\n");
            Assert.True(window.EditCheckInHand);

            door.Post(window.TestingWeb, "testingSurface", "{\"lock\":{\"args\":[\"claim\",\"--offer\"]}}", door.Opened[^1].LoadId);
            var waited = System.Diagnostics.Stopwatch.StartNew();
            while (!door.Scripts.Any(s => s.Script.Contains("lockResult", StringComparison.Ordinal)))
            {
                Assert.True(waited.Elapsed < TimeSpan.FromSeconds(60), "the lock never handed its result back");
                await Task.Delay(5);
            }

            Assert.False(window.EditCheckInHand);
            Assert.Equal(0, ShellLogCount("check while typing:"));
            window.Close();
        }));

    // ── When it cannot check ────────────────────────────────────────────────

    [Fact]
    public Task with_no_toolchain_a_pause_in_typing_checks_nothing_and_changes_nothing() =>
        HeadlessShell.RunAsync(async () =>
        {
            // The default host carries no toolchain.
            Assert.Null(HostServices.Current.ToolchainShim);
            var window = Window();
            await window.OpenProjectAsync(Scullery());
            var pill = window.BuildPill.Text;
            var status = window.StatusText.Text;

            window.Editor.Document.Insert(window.Editor.Document.TextLength, BrokenEdit);
            Assert.True(window.EditCheckInHand);
            await window.EditCheckSettledAsync();

            Assert.False(window.EditCheckInHand);
            Assert.Empty(window.ProblemRows);
            Assert.Equal(0, window.ReportBadge(ShellWindow.ReportTab.Problems));
            Assert.Equal(pill, window.BuildPill.Text);
            Assert.Equal(status, window.StatusText.Text);
            Assert.Equal(0, ShellLogCount("check while typing:"));
            window.Close();
        });

    [Fact]
    public Task a_check_that_cannot_run_says_so_in_the_shell_log_and_leaves_problems_as_they_were() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var window = Window();
            // A folder name so long that the copy's, which adds to it, is one the file system
            // refuses: the unsaved text then cannot be written for the compose.
            var project = Scullery(new string('s', 240));
            await window.OpenProjectAsync(project);
            // Problems holds a real list first, so "as they were" is not "empty". The edit is
            // saved inside the pause, so this check reads the file itself and needs no copy.
            window.Editor.Document.Insert(window.Editor.Document.TextLength, BrokenEdit);
            await window.SaveAsync();
            await window.EditCheckSettledAsync();
            var listed = window.ProblemRows.ToList();
            Assert.NotEmpty(listed);
            var pill = window.BuildPill.Text;
            var buildTab = window.BuildLog.Text;

            // Unsaved again, so the next check has to write the copy, and cannot.
            window.Editor.Document.Insert(window.Editor.Document.TextLength, "\n");
            await window.EditCheckSettledAsync();

            Assert.Equal(1, ShellLogCount("check while typing: could not run"));
            Assert.Equal(0, ShellLogCount("check while typing: failed"));
            Assert.Equal(listed, window.ProblemRows);
            Assert.Equal(listed.Count, window.ReportBadge(ShellWindow.ReportTab.Problems));
            Assert.Equal(pill, window.BuildPill.Text);
            Assert.Equal(buildTab, window.BuildLog.Text);
            Assert.False(window.ReportGroupOpen);
            Assert.False(window.EditCheckInHand);
            window.Close();
        }));

    // ── Leaving the story ───────────────────────────────────────────────────

    [Fact]
    public Task leaving_the_story_drops_the_check_that_was_waiting_on_its_edit() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var window = Window();
            var project = Scullery();
            await window.OpenProjectAsync(project);
            window.Editor.Document.Insert(window.Editor.Document.TextLength, BrokenEdit);
            Assert.True(window.EditCheckInHand);

            window.ShowEmptyState();

            Assert.False(window.EditCheckInHand);
            // Well past the pause: the dropped wait never became a check.
            await Task.Delay(ShortPause * 5);
            await window.EditCheckSettledAsync();
            Assert.False(CopyExists(project));
            Assert.Equal(0, window.ReportBadge(ShellWindow.ReportTab.Problems));
            window.Close();
        }));

    // ── The snapshot ────────────────────────────────────────────────────────

    [Fact]
    public async Task a_check_stopped_while_its_compose_runs_takes_its_snapshot_away()
    {
        var project = Scullery();
        var host = new NativeHostServices(CapabilityPaths.ToolchainRoot);
        var unsaved = File.ReadAllText(project.StoryFile) + BrokenEdit;
        using var stop = new CancellationTokenSource();

        var check = ComposeCheck.RunAsync(host, host.ToolchainShim!, Array.Empty<string>(), project.StoryFile, Unsaved(project, unsaved), _ => { }, stop.Token);
        var waited = System.Diagnostics.Stopwatch.StartNew();
        while (!CopyExists(project))
        {
            Assert.False(check.IsCompleted, "the compose ended before it could be stopped");
            Assert.True(waited.Elapsed < TimeSpan.FromSeconds(20), "the compose never wrote its snapshot");
            await Task.Delay(2);
        }
        stop.Cancel();

        await Assert.ThrowsAnyAsync<OperationCanceledException>(() => check);
        Assert.False(CopyExists(project));
    }

    // The same, stopped earlier: the unsaved text is large enough that writing the snapshot
    // takes a while, and the check is stopped at the first sight of the file, which is most
    // often while it is still being written. Stopped there or a moment later, in the
    // compose, the file must be gone. (A check that left it when stopped mid-write fails
    // here most runs, not every run: where the stop lands is the machine's to say.)
    [Fact]
    public async Task a_check_stopped_while_its_snapshot_is_being_written_takes_it_away()
    {
        var project = Scullery();
        var host = new NativeHostServices(CapabilityPaths.ToolchainRoot);
        var unsaved = File.ReadAllText(project.StoryFile)
            + string.Concat(Enumerable.Repeat("\n  A line of prose that is only here to make the buffer long.", 300_000));
        using var stop = new CancellationTokenSource();

        var check = Task.Run(() => ComposeCheck.RunAsync(host, host.ToolchainShim!, Array.Empty<string>(), project.StoryFile, Unsaved(project, unsaved), _ => { }, stop.Token));
        var waited = System.Diagnostics.Stopwatch.StartNew();
        while (!CopyExists(project))
        {
            Assert.False(check.IsCompleted, "the compose ended before it could be stopped");
            Assert.True(waited.Elapsed < TimeSpan.FromSeconds(20), "the compose never wrote its snapshot");
        }
        stop.Cancel();

        await Assert.ThrowsAnyAsync<OperationCanceledException>(() => check);
        Assert.False(CopyExists(project));
    }
}
