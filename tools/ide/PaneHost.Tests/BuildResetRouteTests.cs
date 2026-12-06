// What a build does to the right column, on the real window under headless Avalonia
// (ADR-411 D13 and the parts of D11 it settles; AC-13, and AC-11's "folded after a clean
// build, and on open"). Every build checks first, empties what the column showed of the
// last build, fills it again from itself, and leaves the author where they were. Opening a
// story builds it.
//
// What is asserted is the state each build leaves: the Problems list, the strip's tabs, the
// report group's fold and tab, the test run's verdict, the work tab, the divide, the top
// group's fold, the open Research question, the map's rooms, the loads the panes were
// served, and the session the Tests page was handed.
//
// STUB JUSTIFICATION (rule 13a): the pane door is RecordingPaneDoor, scaffolding for
// LoopbackPaneDoor and the web engine, so the Tests page is not running. Where a case needs
// the page's answer to the reset, the door answers as the page does (`reset`, then the
// empty snapshot it posts) and the case asserts what the shell made of it; where a case is
// about the shell's own half, the door answers `busy` and posts nothing. The real page's
// reset under a real build is the `--app-exit-state` run's Tests probe
// (ShellWindow.TestRun.cs, ProbeTestRunLogAsync), judged by tools/ide/check-real-pages.sh.
// Past the door everything is real: the window, the vendored toolchain
// (SHARPEE_IDE_TOOLCHAIN) running `sharpee compose`, `sharpee build` and
// `sharpee world-index` on a scratch copy of test-stories/scullery, and the sidecar on disk.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using System.Text.Json.Nodes;
using Avalonia.Controls;
using Avalonia.Threading;
using PaneHost.Hosting;
using PaneHost.Shell;

namespace PaneHost.Tests;

[Collection(AppStateCollection.Name)]
public sealed class BuildResetRouteTests : IDisposable
{
    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "build-reset-" + Guid.NewGuid().ToString("N"));

    private string ApplicationData => Path.Combine(_scratch, "app-data");

    public BuildResetRouteTests()
    {
        Directory.CreateDirectory(_scratch);
        ShellState.DirectoryOverride = Path.Combine(_scratch, "state");
    }

    public void Dispose()
    {
        ShellState.DirectoryOverride = null;
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    private static readonly ShellWindow.ReportTab[] ProblemsAndTestRun = { ShellWindow.ReportTab.Problems, ShellWindow.ReportTab.TestRun };

    /// <summary>An edit the check refuses: a thing put in a room the story never creates.</summary>
    private const string BrokenEdit = "\ncreate the jug\n  a thing\n  in the Nowhere\n";

    /// <summary>
    /// The story with one more room, joined to the Larder so the map can place it: an edit
    /// the check passes.
    /// </summary>
    /// <param name="story">The scullery story's text.</param>
    private static string WithAPantry(string story)
    {
        const string larderExit = "  south to the Scullery\n";
        Assert.Contains(larderExit, story);
        return story.Replace(larderExit, larderExit + "  east to the Pantry\n", StringComparison.Ordinal)
               + "\ncreate the Pantry\n  a room\n  west to the Larder\n\n  Bare shelves.\n";
    }

    /// <summary>The line the author picked in Tests: not the tree's first.</summary>
    private const string PickedLine = "sclside2";

    private (ShellWindow Window, RecordingPaneDoor Door) Window()
    {
        var door = new RecordingPaneDoor();
        var window = new ShellWindow(door, ApplicationData, runStartup: false);
        window.Show();
        window.UpdateLayout();
        return (window, door);
    }

    /// <summary>Runs <paramref name="body"/> with the real vendored toolchain as the host, putting the previous host back afterwards.</summary>
    private static async Task WithToolchain(Func<Task> body)
    {
        var previous = HostServices.Current;
        HostServices.Current = new NativeHostServices(CapabilityPaths.ToolchainRoot);
        try { await body(); }
        finally { HostServices.Current = previous; }
    }

    /// <summary>An unbuilt scratch copy of test-stories/scullery: its story and its test tree.</summary>
    private StoryProject Scullery(string name = "scullery")
    {
        var source = Path.Combine(RepoPaths.RepoRoot, "test-stories", "scullery");
        var folder = Path.Combine(_scratch, name);
        Directory.CreateDirectory(Path.Combine(folder, "scullery.tests"));
        File.Copy(Path.Combine(source, "scullery.story"), Path.Combine(folder, "scullery.story"));
        foreach (var file in Directory.GetFiles(Path.Combine(source, "scullery.tests")))
            File.Copy(file, Path.Combine(folder, "scullery.tests", Path.GetFileName(file)));
        return StoryProject.Resolve(Path.Combine(folder, "scullery.story"))!;
    }

    /// <summary>A story folder in scratch whose "build" is a bare `dist/web/&lt;id&gt;/`, which is all the shell reads to call it built.</summary>
    private StoryProject HandBuiltStory(string id)
    {
        var folder = Path.Combine(_scratch, id);
        Directory.CreateDirectory(Path.Combine(folder, "dist", "web", id));
        File.WriteAllText(Path.Combine(folder, id + ".story"), "story: " + id + "\n");
        File.WriteAllText(Path.Combine(folder, "dist", "web", id, "index.html"), "<!doctype html><html><head></head><body></body></html>");
        return StoryProject.Resolve(Path.Combine(folder, id + ".story"))!;
    }

    private static async Task Settle()
    {
        for (var i = 0; i < 3; i++)
            await Dispatcher.UIThread.InvokeAsync(() => { }, DispatcherPriority.Background);
    }

    private string SidecarFor(StoryProject project) =>
        TestingSessionStore.PathFor(project.Id, project.Folder, ApplicationData);

    /// <summary>The view state in a story's sidecar, read from disk.</summary>
    private JsonObject SidecarView(StoryProject project) =>
        (JsonObject)JsonNode.Parse(File.ReadAllText(SidecarFor(project)))!["view"]!;

    /// <summary>A view-state post as the Tests page makes one: the picked line, and the last finished run when it has one saved.</summary>
    private static string ViewPost(bool withLastRun)
    {
        var state = new JsonObject { ["active"] = PickedLine, ["dialogs"] = new JsonArray(), ["collapsed"] = new JsonArray() };
        if (withLastRun) state[TestingSession.LastRunKey] = new JsonObject { ["marker"] = "the run before this build" };
        return new JsonObject { ["state"] = state }.ToJsonString();
    }

    /// <summary>A snapshot post as the Tests page makes one; an empty verdict is the page with no run.</summary>
    private static string SnapshotPost(string verdict, string tone, string marker) =>
        new JsonObject
        {
            ["runLog"] = new JsonObject
            {
                ["version"] = 1,
                ["marker"] = marker,
                ["verdict"] = new JsonObject { ["text"] = verdict.Length > 0 ? verdict : "not run yet", ["tone"] = tone, ["detail"] = "" },
                ["strip"] = new JsonObject { ["verdict"] = verdict, ["tone"] = tone, ["inFlight"] = false },
            },
        }.ToJsonString();

    /// <summary>The Tests page's side of a reset, as web/testing-surface/src/main.ts clearRun does it: it answers `reset` and posts its view without the run and its empty snapshot.</summary>
    private static void AnswerResetAsThePageDoes(ShellWindow window, RecordingPaneDoor door) =>
        door.Answer = (view, script) =>
        {
            if (script != ShellWindow.ResetRunScript || !ReferenceEquals(view, window.TestingWeb)) return null;
            var load = door.Opened[^1].LoadId;
            door.Post(window.TestingWeb, "testingSurface", ViewPost(withLastRun: false), load);
            door.Post(window.TestingWeb, "testingSurface", SnapshotPost(string.Empty, "none", "after the reset"), load);
            return "\"reset\"";
        };

    /// <summary>The marker of the last snapshot the shell handed the log view, or null when it was handed none.</summary>
    private static string? LastSnapshotHandedToTheLog(ShellWindow window, RecordingPaneDoor door)
    {
        const string call = ".runSnapshot(";
        string? marker = null;
        foreach (var (view, script) in door.Scripts)
        {
            if (!ReferenceEquals(view, window.TestRunWeb)) continue;
            var at = script.LastIndexOf(call, StringComparison.Ordinal);
            if (at < 0) continue;
            var literal = script[(at + call.Length)..script.LastIndexOf(')')];
            marker = JsonNode.Parse(System.Text.Json.JsonSerializer.Deserialize<string>(literal)!)!["marker"]!.GetValue<string>();
        }
        return marker;
    }

    private static int Count(RecordingPaneDoor door, NativeWebView view, string script) =>
        door.Scripts.Count(s => ReferenceEquals(s.View, view) && s.Script == script);

    private static int Navigations(RecordingPaneDoor door, NativeWebView view) =>
        door.Navigations.Count(n => ReferenceEquals(n.View, view));

    private static int Lines(ShellWindow window, string start) =>
        window.BuildLog.Text!.Split('\n').Count(line => line.StartsWith(start, StringComparison.Ordinal));

    private static JsonObject SessionOf(PaneServer server) => (JsonObject)JsonNode.Parse(server.SessionJson)!;

    /// <summary>Saves <paramref name="text"/> as the open story's source, the way an author's edit and Save do.</summary>
    private static async Task WriteSourceAsync(ShellWindow window, string text)
    {
        window.Editor.Document.Text = text;
        await window.SaveAsync();
    }

    /// <summary>Research's eight answers in one line, for comparing one build's with another's.</summary>
    private static string Answers(ShellWindow window) =>
        string.Join(" | ", window.WorldResearch.Answers.Select(answer => $"{answer.Question}={answer.Answer}({answer.Count})"));

    /// <summary>Everything the column shows that a build fills, in one line.</summary>
    private static string Column(ShellWindow window) =>
        string.Join("; ",
            $"pill {window.BuildPill.Text}",
            $"report group {(window.ReportGroupOpen ? "open" : "folded")} on {window.SelectedReportTab}",
            $"tabs {string.Join(",", window.ReportTabsShown)}",
            $"problems {window.ProblemRows.Count}",
            $"game errors {window.PlayErrorCount}",
            $"verdict \"{window.TestRunVerdict}\"",
            $"play loaded {window.PlayHeader.IsStoryLoaded}",
            $"index rows {window.IndexPane.RowCount}",
            $"map {window.WorldMap.RoomCount} room(s), {window.WorldMap.ConnectionCount} connection(s)",
            $"research {Answers(window)}",
            $"work tab {window.RightTabs.ActiveIndex}");

    /// <summary>
    /// Leaves the window as AC-13 starts: Tests selected, a line other than the first picked,
    /// a Research question open, the divide moved, the top group folded, a game error listed
    /// and a test run shown and saved.
    /// </summary>
    private async Task ArrangeTheAuthorsPlaceAsync(ShellWindow window, RecordingPaneDoor door)
    {
        window.RightTabs.ActiveIndex = (int)ShellWindow.RightTab.Tests;
        await window.ShowRightTabAsync(ShellWindow.RightTab.Tests);
        Assert.True(window.WorldResearch.Open(WorldQuestion.Descriptions), "the open's build left an analysis to open a question on");
        var columns = window.Body.ColumnDefinitions;
        columns[0].Width = new GridLength(3, GridUnitType.Star);
        columns[2].Width = new GridLength(1, GridUnitType.Star);
        window.SetTopGroupOpen(false);
        window.UpdateLayout();

        var load = door.Opened[^1].LoadId;
        door.Post(window.TestingWeb, "testingSurface", ViewPost(withLastRun: true), load);
        door.Post(window.TestingWeb, "testingSurface", SnapshotPost("✗ 1 of 1 lines fail", "fail", "the run before this build"), load);
        window.AddPlayError(PlayErrorSymbolicator.Symbolicate("RoomIds is not defined", Path.Combine(_scratch, "no-bundle")));
        await Settle();

        Assert.Equal("✗ 1 of 1 lines fail", window.TestRunVerdict);
        Assert.Equal(1, window.PlayErrorCount);
        Assert.True(window.ReportGroupOpen);
        Assert.Equal(ShellWindow.ReportTab.GameErrors, window.SelectedReportTab);
    }

    /// <summary>Asserts the four things AC-13 says a build leaves as they were, and the top group's fold with them.</summary>
    private static void AssertTheAuthorsPlaceIsKept(ShellWindow window)
    {
        Assert.Equal((int)ShellWindow.RightTab.Tests, window.RightTabs.ActiveIndex);
        Assert.True(window.TestingWeb.IsVisible);
        Assert.False(window.PlayWeb.IsVisible);
        Assert.Equal(WorldQuestion.Descriptions, window.WorldResearch.OpenQuestion);
        Assert.Equal(0.75, window.Divide, 0.001);
        Assert.False(window.TopGroupOpen);
    }

    // ── AC-13 ───────────────────────────────────────────────────────────────

    [Fact]
    public Task a_build_whose_check_finds_an_error_stops_empties_the_column_and_leaves_the_author_where_they_were() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var (window, door) = Window();
            var project = Scullery();
            await window.OpenProjectAsync(project);
            Assert.True(project.IsBuilt, "the open built the story");
            AnswerResetAsThePageDoes(window, door);
            await ArrangeTheAuthorsPlaceAsync(window, door);
            Assert.NotNull(SidecarView(project)[TestingSession.LastRunKey]);
            var served = door.Opened.Count;
            var playLoads = Navigations(door, window.PlayWeb);
            var rooms = window.WorldMap.RoomCount;
            var answers = Answers(window);
            var clean = window.Editor.Document.Text;
            await WriteSourceAsync(window, clean + BrokenEdit);
            var brokenLine = window.Editor.Document.LineCount - 1;

            var outcome = await window.BuildAsync();
            await Settle();

            // The build stopped at its own check. The Check button was never pressed: the two
            // checks in the Build tab are the open's and this build's.
            Assert.Equal(ShellWindow.BuildOutcome.StoppedAtCheck, outcome);
            Assert.Equal("gate errors", window.BuildPill.Text);
            Assert.Equal(2, Lines(window, "$ sharpee compose"));
            Assert.Equal(1, Lines(window, "$ sharpee build"));
            Assert.Contains("build: the check found errors, so the story was not built.", window.BuildLog.Text);

            // That check's problems, with the report group open on them.
            Assert.NotEmpty(window.ProblemRows);
            Assert.Contains(window.ProblemRows, record => record.Line == brokenLine);
            Assert.Equal(window.ProblemRows.Count, window.ReportBadge(ShellWindow.ReportTab.Problems));
            Assert.True(window.ReportGroupOpen);
            Assert.Equal(ShellWindow.ReportTab.Problems, window.SelectedReportTab);
            Assert.True(window.ProblemsScroll.IsVisible);

            // The game error's tab is gone, and the run is emptied by the page that owns it:
            // asked once, in the Tests view, and the strip, the log and the sidecar follow
            // what it posted back.
            Assert.Equal(0, window.PlayErrorCount);
            Assert.Equal(ProblemsAndTestRun, window.ReportTabsShown);
            Assert.Equal(1, Count(door, window.TestingWeb, ShellWindow.ResetRunScript));
            Assert.Equal("reset", window.LastRunResetAnswer);
            Assert.Equal(string.Empty, window.TestRunVerdict);
            Assert.False(window.TestRunFailed);
            Assert.Equal("after the reset", LastSnapshotHandedToTheLog(window, door));
            Assert.Null(SidecarView(project)[TestingSession.LastRunKey]);

            // Play, Tests, Research and the Map still show the last good build: nothing was
            // served again, and the analysis is the one the open made.
            Assert.Equal(served, door.Opened.Count);
            Assert.Equal(playLoads, Navigations(door, window.PlayWeb));
            Assert.True(window.PlayHeader.IsStoryLoaded);
            Assert.Equal(rooms, window.WorldMap.RoomCount);
            Assert.Equal(answers, Answers(window));

            AssertTheAuthorsPlaceIsKept(window);
            Assert.Equal(PickedLine, SidecarView(project)["active"]!.GetValue<string>());
            window.Close();
        }));

    [Fact]
    public Task a_clean_build_folds_the_group_loads_the_new_build_everywhere_and_leaves_the_author_where_they_were() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var (window, door) = Window();
            var project = Scullery();
            await window.OpenProjectAsync(project);
            // The shell's own half: the page is busy and resets nothing, so its sidecar
            // still holds the run when the new page is served.
            door.Answer = (view, script) => script == ShellWindow.ResetRunScript ? "\"busy\"" : null;
            await ArrangeTheAuthorsPlaceAsync(window, door);
            var served = door.Opened.Count;
            var playLoads = Navigations(door, window.PlayWeb);
            var testsLoads = Navigations(door, window.TestingWeb);
            var rooms = window.WorldMap.RoomCount;
            await WriteSourceAsync(window, WithAPantry(window.Editor.Document.Text));

            var outcome = await window.BuildAsync();
            await Settle();

            Assert.Equal(ShellWindow.BuildOutcome.Built, outcome);
            Assert.Equal("built", window.BuildPill.Text);

            // Folded, with Problems empty and the game error's tab gone.
            Assert.False(window.ReportGroupOpen);
            Assert.Empty(window.ProblemRows);
            Assert.Equal(0, window.ReportBadge(ShellWindow.ReportTab.Problems));
            Assert.Equal(0, window.PlayErrorCount);
            Assert.Equal(ProblemsAndTestRun, window.ReportTabsShown);

            // Play and Tests load the new build, under a new load.
            Assert.Equal(served + 1, door.Opened.Count);
            Assert.Equal(playLoads + 1, Navigations(door, window.PlayWeb));
            Assert.Equal(testsLoads + 1, Navigations(door, window.TestingWeb));
            Assert.True(window.PlayHeader.IsStoryLoaded);

            // The new Tests page is handed the author's line and no last run, though the
            // sidecar still holds one; and the strip shows no verdict until a run is made.
            Assert.Equal("busy", window.LastRunResetAnswer);
            Assert.NotNull(SidecarView(project)[TestingSession.LastRunKey]);
            var view = (JsonObject)SessionOf(door.Opened[^1])["view"]!;
            Assert.Equal(PickedLine, view["active"]!.GetValue<string>());
            Assert.False(view.ContainsKey(TestingSession.LastRunKey));
            Assert.Equal(string.Empty, window.TestRunVerdict);

            // Research and the Map were worked out again: the new room is on the map.
            Assert.Equal(rooms + 1, window.WorldMap.RoomCount);

            AssertTheAuthorsPlaceIsKept(window);
            window.Close();
        }));

    [Fact]
    public Task building_the_same_source_twice_leaves_the_column_showing_the_same_thing_and_play_the_new_build_each_time() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var (window, door) = Window();
            await window.OpenProjectAsync(Scullery());
            AnswerResetAsThePageDoes(window, door);

            Assert.Equal(ShellWindow.BuildOutcome.Built, await window.BuildAsync());
            await Settle();
            var first = Column(window);
            var loads = Navigations(door, window.PlayWeb);
            var load = door.Opened[^1].LoadId;

            // Between the two builds the column fills up with things a build empties.
            door.Post(window.TestingWeb, "testingSurface", SnapshotPost("✓ All 1 lines pass", "pass", "between the builds"), load);
            window.AddPlayError(PlayErrorSymbolicator.Symbolicate("RoomIds is not defined", Path.Combine(_scratch, "no-bundle")));
            await Settle();
            Assert.NotEqual(first, Column(window));

            Assert.Equal(ShellWindow.BuildOutcome.Built, await window.BuildAsync());
            await Settle();

            Assert.Equal(first, Column(window));
            Assert.Equal(loads + 1, Navigations(door, window.PlayWeb));
            Assert.NotEqual(load, door.Opened[^1].LoadId);
            Assert.Contains("problems 0", first);
            Assert.Contains("report group folded", first);
            Assert.Contains("verdict \"\"", first);
            window.Close();
        }));

    [Fact]
    public Task a_build_refused_because_a_command_is_running_resets_nothing() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var (window, door) = Window();
            await window.OpenProjectAsync(Scullery());
            AnswerResetAsThePageDoes(window, door);
            var load = door.Opened[^1].LoadId;

            var first = window.BuildAsync();
            Assert.False(first.IsCompleted, "the build finished before a second could be tried");
            var resets = Count(door, window.TestingWeb, ShellWindow.ResetRunScript);
            door.Post(window.TestingWeb, "testingSurface", SnapshotPost("✓ All 1 lines pass", "pass", "while the first build runs"), load);
            window.AddPlayError(PlayErrorSymbolicator.Symbolicate("RoomIds is not defined", Path.Combine(_scratch, "no-bundle")));

            var second = await window.BuildAsync();

            Assert.Equal(ShellWindow.BuildOutcome.NotRun, second);
            Assert.Contains("build: another command is already running.", window.BuildLog.Text);
            Assert.Equal(resets, Count(door, window.TestingWeb, ShellWindow.ResetRunScript));
            Assert.Equal(1, window.PlayErrorCount);
            Assert.Equal("✓ All 1 lines pass", window.TestRunVerdict);
            Assert.Equal(ShellWindow.BuildOutcome.Built, await first);
            window.Close();
        }));

    // A build builds the saved file, so its check reads the saved file: an unsaved edit is
    // neither checked nor built by it.
    [Fact]
    public Task a_builds_check_reads_the_file_on_disk_and_not_the_unsaved_buffer() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var (window, door) = Window();
            var project = Scullery();
            await window.OpenProjectAsync(project);
            var onDisk = File.ReadAllText(project.StoryFile);
            var logLoads = Navigations(door, window.TestRunWeb);
            window.Editor.Document.Insert(window.Editor.Document.TextLength, BrokenEdit);
            Assert.True(window.IsDirty(project.StoryFile));

            var outcome = await window.BuildAsync();

            Assert.Equal(ShellWindow.BuildOutcome.Built, outcome);
            Assert.Empty(window.ProblemRows);
            Assert.False(window.ReportGroupOpen);
            Assert.Equal(onDisk, File.ReadAllText(project.StoryFile));
            Assert.True(window.IsDirty(project.StoryFile), "the build did not save the buffer");
            // The Test run log's page is loaded again with the build, so it shows no run.
            Assert.Equal(logLoads + 1, Navigations(door, window.TestRunWeb));
            window.Close();
        }));

    // NOT ASSERTED HERE: a build whose check cannot run (it stops, and Problems is emptied so
    // nothing older is listed). A build's check reads the saved file, so it writes no
    // snapshot to block, and no real input makes `sharpee compose` print an unreadable
    // payload on demand; the case would need a stand-in for the toolchain.

    [Fact]
    public Task a_build_pressed_on_a_host_with_no_toolchain_says_so_and_resets_nothing() =>
        HeadlessShell.RunAsync(async () =>
        {
            Assert.Null(HostServices.Current.ToolchainShim);
            var (window, door) = Window();
            await window.OpenProjectAsync(HandBuiltStory("larder"));
            door.Post(window.TestingWeb, "testingSurface", SnapshotPost("✓ All 1 lines pass", "pass", "before the press"), door.Opened[^1].LoadId);
            window.AddPlayError(PlayErrorSymbolicator.Symbolicate("RoomIds is not defined", Path.Combine(_scratch, "no-bundle")));
            await Settle();

            var outcome = await window.BuildAsync();

            Assert.Equal(ShellWindow.BuildOutcome.NotRun, outcome);
            Assert.Contains("build: this build carries no toolchain, so it cannot run `sharpee`.", window.BuildLog.Text);
            Assert.Equal(1, window.PlayErrorCount);
            Assert.Equal("✓ All 1 lines pass", window.TestRunVerdict);
            Assert.Equal(0, Count(door, window.TestingWeb, ShellWindow.ResetRunScript));
            Assert.Single(door.Opened);
            window.Close();
        });

    // A Tests page that never answers must not hold a build for ever.
    [Fact]
    public Task a_build_goes_on_when_the_tests_page_does_not_answer_its_reset() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var limit = ShellWindow.ResetAnswerLimit;
            ShellWindow.ResetAnswerLimit = TimeSpan.FromMilliseconds(200);
            try
            {
                var door = new SilentOnResetDoor();
                var window = new ShellWindow(door, ApplicationData, runStartup: false);
                window.Show();
                await window.OpenProjectAsync(Scullery());

                var outcome = await window.BuildAsync();

                Assert.Equal(ShellWindow.BuildOutcome.Built, outcome);
                Assert.Equal(ShellWindow.NoResetAnswer, window.LastRunResetAnswer);
                Assert.Equal(1, door.ResetsAsked);
                window.Close();
            }
            finally
            {
                ShellWindow.ResetAnswerLimit = limit;
            }
        }));

    /// <summary>A pane door whose Tests page never answers a reset: the call's task does not complete.</summary>
    private sealed class SilentOnResetDoor : IPaneDoor
    {
        private readonly RecordingPaneDoor _inner = new();

        /// <summary>How many times the shell asked the page to reset.</summary>
        public int ResetsAsked { get; private set; }

        public string Mechanism => _inner.Mechanism;
        public bool IsOpen => _inner.IsOpen;
        public event EventHandler<PaneMessage>? MessageReceived { add => _inner.MessageReceived += value; remove => _inner.MessageReceived -= value; }
        public void Configure(NativeWebView view) => _inner.Configure(view);
        public void Open(PaneServer panes) => _inner.Open(panes);
        public void Close() => _inner.Close();
        public Uri PaneUri(string scheme, string page) => _inner.PaneUri(scheme, page);
        public Task<bool> NavigateAsync(NativeWebView view, Uri uri, TimeSpan timeout) => _inner.NavigateAsync(view, uri, timeout);
        public void Dispose() => _inner.Dispose();

        public Task<string?> EvaluateAsync(NativeWebView view, string script)
        {
            if (script != ShellWindow.ResetRunScript) return _inner.EvaluateAsync(view, script);
            ResetsAsked++;
            return new TaskCompletionSource<string?>().Task;
        }
    }

    // ── Another story opened while one builds ───────────────────────────────

    [Fact]
    public Task a_build_that_finishes_after_its_story_was_left_shows_nothing_in_the_next_storys_window() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var (window, door) = Window();
            var scullery = Scullery();
            await window.OpenProjectAsync(scullery);
            AnswerResetAsThePageDoes(window, door);
            var larder = HandBuiltStory("larder");

            var building = window.BuildAsync();
            Assert.False(building.IsCompleted, "the build finished before another story could be opened");
            await window.OpenProjectAsync(larder);
            var served = door.Opened.Count;
            var outcome = await building;
            await Settle();

            // The build ran to its end and none of it reached the window that now holds larder.
            Assert.Equal(ShellWindow.BuildOutcome.Abandoned, outcome);
            // Only the open's build succeeded in this window; the pressed one stopped at the
            // first step that found the story gone.
            Assert.Equal(1, Lines(window, "✓ Build succeeded."));
            Assert.Equal(served, door.Opened.Count);
            Assert.Equal(larder.StoryFile, window.IndexState.StoryFile);
            window.Close();
        }));

    [Fact]
    public Task opening_another_story_never_asks_the_story_being_left_to_reset_its_run() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var (window, door) = Window();
            await window.OpenProjectAsync(Scullery());
            AnswerResetAsThePageDoes(window, door);

            await window.OpenProjectAsync(Scullery("second"));

            Assert.Equal(0, Count(door, window.TestingWeb, ShellWindow.ResetRunScript));
            Assert.Null(window.LastRunResetAnswer);
            Assert.Equal("built", window.BuildPill.Text);
            window.Close();
        }));

    // ── A check by itself is not a build ────────────────────────────────────

    [Fact]
    public Task a_check_by_itself_refills_problems_and_resets_nothing_else() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var (window, door) = Window();
            var project = Scullery();
            await window.OpenProjectAsync(project);
            AnswerResetAsThePageDoes(window, door);
            await ArrangeTheAuthorsPlaceAsync(window, door);
            var served = door.Opened.Count;
            window.Editor.Document.Insert(window.Editor.Document.TextLength, BrokenEdit);

            await window.ComposeAsync();
            await Settle();

            Assert.Equal("gate errors", window.BuildPill.Text);
            Assert.NotEmpty(window.ProblemRows);
            Assert.Equal(ShellWindow.ReportTab.Problems, window.SelectedReportTab);
            // The game error keeps its tab, the run its verdict and its saved copy, and the
            // page was never asked to reset.
            Assert.Equal(1, window.PlayErrorCount);
            Assert.Contains(ShellWindow.ReportTab.GameErrors, window.ReportTabsShown);
            Assert.Equal("✗ 1 of 1 lines fail", window.TestRunVerdict);
            Assert.NotNull(SidecarView(project)[TestingSession.LastRunKey]);
            Assert.Equal(0, Count(door, window.TestingWeb, ShellWindow.ResetRunScript));
            Assert.Equal(served, door.Opened.Count);
            AssertTheAuthorsPlaceIsKept(window);
            window.Close();
        }));

    // ── Opening a story builds it (D11; R-2) ────────────────────────────────

    [Fact]
    public Task opening_an_unbuilt_story_builds_it_and_opens_on_play_with_the_group_folded() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var (window, door) = Window();
            var project = Scullery();
            Assert.False(project.IsBuilt);

            await window.OpenProjectAsync(project);

            Assert.True(project.IsBuilt);
            Assert.Equal("built", window.BuildPill.Text);
            Assert.Equal(1, Lines(window, "$ sharpee compose"));
            Assert.Equal(1, Lines(window, "$ sharpee build"));
            // Served once, by the build: the open did not serve the panes a second time.
            Assert.Single(door.Opened);
            Assert.Equal(1, Navigations(door, window.PlayWeb));
            Assert.True(window.PlayHeader.IsStoryLoaded);
            Assert.Equal((int)ShellWindow.RightTab.Play, window.RightTabs.ActiveIndex);
            Assert.True(window.PlayWeb.IsVisible);
            // AC-11's remaining clause: folded after the open's clean build.
            Assert.False(window.ReportGroupOpen);
            Assert.Empty(window.ProblemRows);
            Assert.True(window.TopGroupOpen);
            Assert.True(window.WorldMap.RoomCount > 0, "Research and the Map come from the open's build");
            window.Close();
        }));

    [Fact]
    public Task opening_a_story_whose_check_finds_errors_opens_the_group_on_problems_and_keeps_the_last_good_build() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            // Built once, then broken on disk before it is opened again.
            var project = Scullery();
            var (builder, _) = Window();
            await builder.OpenProjectAsync(project);
            Assert.True(project.IsBuilt);
            builder.Close();
            new TestingSessionStore(SidecarFor(project)).UpdateViewState(
                (JsonObject)JsonNode.Parse(ViewPost(withLastRun: true))!["state"]!);
            File.AppendAllText(project.StoryFile, BrokenEdit);

            var (window, door) = Window();
            await window.OpenProjectAsync(project);

            // The open's build stopped at its check: Problems holds the list, open.
            Assert.Equal("gate errors", window.BuildPill.Text);
            Assert.NotEmpty(window.ProblemRows);
            Assert.True(window.ReportGroupOpen);
            Assert.Equal(ShellWindow.ReportTab.Problems, window.SelectedReportTab);
            Assert.Equal(0, Lines(window, "$ sharpee build"));
            // The panes show the last good build, on Play, and the Tests page is handed no
            // last run: a build ran, and what it could reset it did.
            Assert.Single(door.Opened);
            Assert.True(window.PlayHeader.IsStoryLoaded);
            Assert.Equal((int)ShellWindow.RightTab.Play, window.RightTabs.ActiveIndex);
            var view = (JsonObject)SessionOf(door.Opened[^1])["view"]!;
            Assert.Equal(PickedLine, view["active"]!.GetValue<string>());
            Assert.False(view.ContainsKey(TestingSession.LastRunKey));
            Assert.True(window.WorldMap.RoomCount > 0, "the Map is the last good build's");
            window.Close();
        }));

    [Fact]
    public Task with_no_toolchain_a_story_opens_on_the_build_it_has_and_its_last_run_is_restored() =>
        HeadlessShell.RunAsync(async () =>
        {
            Assert.Null(HostServices.Current.ToolchainShim);
            var project = HandBuiltStory("larder");
            new TestingSessionStore(SidecarFor(project)).UpdateViewState(
                (JsonObject)JsonNode.Parse(ViewPost(withLastRun: true))!["state"]!);
            var (window, door) = Window();

            await window.OpenProjectAsync(project);

            // No build ran, so nothing was reset and the Build tab was told nothing.
            Assert.DoesNotContain("toolchain", window.BuildLog.Text ?? string.Empty, StringComparison.Ordinal);
            Assert.DoesNotContain("$ sharpee", window.BuildLog.Text ?? string.Empty, StringComparison.Ordinal);
            Assert.Single(door.Opened);
            Assert.Equal((int)ShellWindow.RightTab.Play, window.RightTabs.ActiveIndex);
            var view = (JsonObject)SessionOf(door.Opened[^1])["view"]!;
            Assert.Equal("the run before this build", view[TestingSession.LastRunKey]!["marker"]!.GetValue<string>());
            window.Close();
        });

    // A first build writes the IFID into a story that has none. Left to the CLI, that changed
    // the file under the editor at every first open; the shell does it first, as a save does.
    [Fact]
    public Task opening_a_story_with_no_ifid_gives_it_one_before_the_build_so_the_build_leaves_the_file_alone() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var project = Scullery();
            var original = File.ReadAllText(project.StoryFile);
            Assert.DoesNotContain("ifid:", original);
            var (window, _) = Window();

            await window.OpenProjectAsync(project);

            // The file carries the identity its config holds, in the form a save writes: so
            // the build that followed found it there and changed nothing.
            var onDisk = File.ReadAllText(project.StoryFile);
            Assert.True(File.Exists(StoryConfigStore.PathFor(project.StoryFile)));
            Assert.Single(onDisk.Split('\n'), line => line.TrimStart().StartsWith("ifid:", StringComparison.Ordinal));
            Assert.Equal(StoryIdentity.Reconcile(original, project.StoryFile).Source, onDisk);
            // The editor holds what is on disk, with nothing unsaved and nothing to undo.
            Assert.Equal(onDisk, window.Editor.Document.Text);
            Assert.False(window.IsDirty(project.StoryFile));
            Assert.False(window.Editor.Document.UndoStack.CanUndo);
            Assert.Equal("built", window.BuildPill.Text);
            window.Close();
        }));

    [Fact]
    public Task a_story_whose_own_tab_was_closed_is_given_its_ifid_on_disk_all_the_same() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var project = Scullery();
            var notes = Path.Combine(project.Folder, "notes.chord");
            File.WriteAllText(notes, "## notes\n");
            ShellState.RememberOpenFiles(project.StoryFile, new[] { notes }, 0);
            var original = File.ReadAllText(project.StoryFile);
            var (window, _) = Window();

            await window.OpenProjectAsync(project);

            Assert.Equal(new[] { "notes.chord" }, window.EditorTabs.Documents);
            var onDisk = File.ReadAllText(project.StoryFile);
            Assert.NotEqual(original, onDisk);
            Assert.Equal(StoryIdentity.Reconcile(original, project.StoryFile).Source, onDisk);
            Assert.Equal("built", window.BuildPill.Text);
            window.Close();
        }));

    [Fact]
    public Task a_story_with_a_broken_config_opens_unchanged_and_the_build_tab_is_not_told_of_a_save() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var project = Scullery();
            File.WriteAllText(StoryConfigStore.PathFor(project.StoryFile), "{ not json");
            var original = File.ReadAllText(project.StoryFile);
            var (window, _) = Window();

            await window.OpenProjectAsync(project);

            Assert.Equal(original, window.Editor.Document.Text);
            Assert.False(window.IsDirty(project.StoryFile));
            Assert.DoesNotContain("saved without reconciling", window.BuildLog.Text ?? string.Empty, StringComparison.Ordinal);
            Assert.Equal("{ not json", File.ReadAllText(StoryConfigStore.PathFor(project.StoryFile)));
            window.Close();
        }));

    // An unbuilt story whose open's build stops has nothing to play: it opens on Docs, with
    // the report group open on what stopped it.
    [Fact]
    public Task opening_an_unbuilt_story_whose_check_finds_errors_opens_on_docs_with_problems_open() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var project = Scullery();
            File.AppendAllText(project.StoryFile, BrokenEdit);
            var (window, door) = Window();

            await window.OpenProjectAsync(project);

            Assert.False(project.IsBuilt);
            Assert.Equal("gate errors", window.BuildPill.Text);
            Assert.Equal((int)ShellWindow.RightTab.Docs, window.RightTabs.ActiveIndex);
            Assert.True(window.DocsWeb.IsVisible);
            Assert.False(window.PlayHeader.IsStoryLoaded);
            Assert.True(window.ReportGroupOpen);
            Assert.Equal(ShellWindow.ReportTab.Problems, window.SelectedReportTab);
            Assert.NotEmpty(window.ProblemRows);
            Assert.Single(door.Opened);
            window.Close();
        }));

    // While the next story builds, the story being left is still on screen. Its Play page's
    // errors are not the next story's.
    [Fact]
    public Task a_game_error_from_the_story_being_left_is_refused_while_the_next_story_opens() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            await window.OpenProjectAsync(HandBuiltStory("larder"));
            var larderLoad = door.Opened[^1].LoadId;
            var served = door.Opened.Count;

            var opening = window.OpenProjectAsync(HandBuiltStory("pantry"));
            Assert.False(opening.IsCompleted, "the open finished synchronously; there is no window to post into");
            Assert.Equal(served, door.Opened.Count);
            Assert.False(window.PlayHeader.IsStoryLoaded);
            door.Post(window.PlayWeb, PaneServer.PlayConsoleHandler, "RoomIds is not defined", larderLoad);
            await opening;
            await Settle();

            Assert.Equal(0, window.PlayErrorCount);
            Assert.Equal(ProblemsAndTestRun, window.ReportTabsShown);
            // The same post from the page now showing is listed: the refusal was the load's.
            door.Post(window.PlayWeb, PaneServer.PlayConsoleHandler, "RoomIds is not defined", door.Opened[^1].LoadId);
            await Settle();
            Assert.Equal(1, window.PlayErrorCount);
            window.Close();
        });

    // ── The button (R-3) ────────────────────────────────────────────────────

    [Fact]
    public Task the_button_that_checks_reads_check() =>
        HeadlessShell.RunAsync(() =>
        {
            var (window, _) = Window();

            Assert.Equal("Check", window.FindControl<Button>("CheckButton")!.Content);
            Assert.Null(window.FindControl<Button>("ComposeButton"));
            window.Close();
            return Task.CompletedTask;
        });
}
