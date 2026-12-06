// The Test run tab, its strip and the shell's pass-through, on the real window under
// headless Avalonia (ADR-411 D3, D4, D10; AC-4's strip, AC-6's "two tabs with no game error",
// and AC-7's failing-run, passing-run, "open on Test run, changes to Game errors" and
// "between builds nothing folds it" cases).
//
// What is asserted is the state each route leaves: the strip's verdict and button, the
// report group's fold and tab, the selected work tab, the script the log view or the
// Testing view was handed, the files on disk. A route that only "did not throw" is not
// asserted here.
//
// STUB JUSTIFICATION (rule 13a): the pane door is RecordingPaneDoor, scaffolding for
// LoopbackPaneDoor and the web engine, so the two pages are not running: a test posts what
// a page would post and reads the script the shell hands back. The real pages are the
// `--app-exit-state` run's Tests probe (ShellWindow.TestRun.cs, ProbeTestsAsync), judged by
// tools/ide/check-real-pages.sh. Past the door everything is real: the window, the strip's
// own press handling, and for the two run cases the vendored toolchain
// (SHARPEE_IDE_TOOLCHAIN) running `sharpee test --tree --json` on a scratch copy of
// test-stories/scullery, once as it stands and once with a claim planted to fail.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using System.Text.Json;
using System.Text.Json.Nodes;
using Avalonia.Threading;
using PaneHost.Hosting;
using PaneHost.Shell;

namespace PaneHost.Tests;

[Collection(AppStateCollection.Name)]
public sealed class TestRunRouteTests : IDisposable
{
    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "test-run-" + Guid.NewGuid().ToString("N"));

    private string ApplicationData => Path.Combine(_scratch, "app-data");

    public TestRunRouteTests()
    {
        Directory.CreateDirectory(_scratch);
        ShellState.DirectoryOverride = Path.Combine(_scratch, "state");
    }

    public void Dispose()
    {
        ShellState.DirectoryOverride = null;
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    /// <summary>Three lines; "whetstone" sits at line 3, column 7, nine long.</summary>
    private const string LarderText = "story: Larder\n\n  The whetstone rests here.\n";

    private const string WhetstonePost = "{\"openSource\":{\"file\":null,\"line\":3,\"column\":7,\"length\":9}}";

    private (ShellWindow Window, RecordingPaneDoor Door) Window()
    {
        var door = new RecordingPaneDoor();
        var window = new ShellWindow(door, ApplicationData, runStartup: false);
        window.Show();
        window.UpdateLayout();
        return (window, door);
    }

    /// <summary>A story folder in scratch; "built" is a `dist/web/&lt;id&gt;/` directory, which is all the shell reads.</summary>
    private StoryProject Story(string id, bool built = true)
    {
        var folder = Path.Combine(_scratch, id);
        Directory.CreateDirectory(folder);
        File.WriteAllText(Path.Combine(folder, id + ".story"), LarderText);
        if (built)
        {
            Directory.CreateDirectory(Path.Combine(folder, "dist", "web", id));
            File.WriteAllText(Path.Combine(folder, "dist", "web", id, "index.html"), "<!doctype html>");
        }
        return StoryProject.Resolve(Path.Combine(folder, id + ".story"))!;
    }

    /// <summary>
    /// An unbuilt scratch copy of test-stories/scullery, its story and its test tree. With
    /// <paramref name="plantFailure"/> the tree's one turn claims a room the story never
    /// prints, so the real run fails on that card.
    /// </summary>
    private StoryProject Scullery(bool plantFailure)
    {
        var source = Path.Combine(RepoPaths.RepoRoot, "test-stories", "scullery");
        var folder = Path.Combine(_scratch, "scullery-" + (plantFailure ? "failing" : "passing"));
        Directory.CreateDirectory(Path.Combine(folder, "scullery.tests"));
        File.Copy(Path.Combine(source, "scullery.story"), Path.Combine(folder, "scullery.story"));
        foreach (var file in Directory.GetFiles(Path.Combine(source, "scullery.tests")))
        {
            var text = File.ReadAllText(file);
            if (plantFailure && Path.GetFileName(file) == "sclmain1.json")
            {
                Assert.Contains("\"Larder\"", text);
                text = text.Replace("\"Larder\"", "\"a room this story never prints\"", StringComparison.Ordinal);
            }
            File.WriteAllText(Path.Combine(folder, "scullery.tests", Path.GetFileName(file)), text);
        }
        return StoryProject.Resolve(Path.Combine(folder, "scullery.story"))!;
    }

    /// <summary>Runs <paramref name="body"/> with the real vendored toolchain as the host, putting the previous host back afterwards.</summary>
    private static async Task WithToolchain(Func<Task> body)
    {
        var previous = HostServices.Current;
        HostServices.Current = new NativeHostServices(CapabilityPaths.ToolchainRoot);
        try { await body(); }
        finally { HostServices.Current = previous; }
    }

    private static async Task Settle()
    {
        for (var i = 0; i < 3; i++)
            await Dispatcher.UIThread.InvokeAsync(() => { }, DispatcherPriority.Background);
    }

    /// <summary>
    /// A snapshot post as the Testing page makes one. The shell reads the strip and nothing
    /// else, so the rest is a marker a test can find again in what the log view was handed.
    /// </summary>
    private static string SnapshotPost(string verdict, string tone = "none", bool inFlight = false, string marker = "m1") =>
        new JsonObject
        {
            ["runLog"] = new JsonObject
            {
                ["version"] = 1,
                ["marker"] = marker,
                ["verdict"] = new JsonObject { ["text"] = verdict.Length > 0 ? verdict : "not run yet", ["tone"] = tone, ["detail"] = "" },
                ["strip"] = new JsonObject { ["verdict"] = verdict, ["tone"] = tone, ["inFlight"] = inFlight },
            },
        }.ToJsonString();

    /// <summary>The snapshots the shell handed the log view, oldest first: each script's one argument, read back as JSON.</summary>
    private static List<JsonObject> SnapshotsHandedToTheLog(ShellWindow window, RecordingPaneDoor door)
    {
        const string call = ".runSnapshot(";
        var handed = new List<JsonObject>();
        foreach (var (view, script) in door.Scripts)
        {
            if (!ReferenceEquals(view, window.TestRunWeb)) continue;
            var at = script.LastIndexOf(call, StringComparison.Ordinal);
            if (at < 0) continue;
            var literal = script[(at + call.Length)..script.LastIndexOf(')')];
            handed.Add((JsonObject)JsonNode.Parse(JsonSerializer.Deserialize<string>(literal)!)!);
        }
        return handed;
    }

    /// <summary>Presses the strip's Run button where it is drawn, as a pointer press does.</summary>
    private static void PressRun(ShellWindow window)
    {
        window.UpdateLayout();
        var button = window.ReportTabs.ActionBounds;
        Assert.NotNull(button);
        window.ReportTabs.PressAt(button!.Value.Center.X);
    }

    // ── The strip: a verdict and a Run button, folded or not ────────────────

    [Fact]
    public Task the_strip_carries_a_run_button_and_no_verdict_and_the_button_is_off_until_a_storys_page_is_loaded() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, _) = Window();

            Assert.False(window.ReportGroupOpen);
            Assert.Equal("Run", window.TestRunButtonLabel);
            Assert.Equal(string.Empty, window.TestRunVerdict);
            Assert.False(window.TestRunButtonEnabled, "nothing is open");
            Assert.NotNull(window.ReportTabs.ActionBounds);

            await window.OpenProjectAsync(Story("larder"));

            Assert.True(window.TestRunButtonEnabled);
            Assert.Equal(string.Empty, window.TestRunVerdict);
            // AC-6: with no game error the report group has two tabs.
            Assert.Equal(new[] { "Problems", "Test run" }, window.ReportTabs.Tabs);
            window.Close();
        });

    [Fact]
    public Task a_snapshot_from_the_testing_page_sets_the_strips_verdict_and_reaches_the_log_as_it_was_posted() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            await window.OpenProjectAsync(Story("larder"));
            var post = SnapshotPost("✓ All 3 lines pass", tone: "pass");

            door.Post(window.TestingWeb, "testingSurface", post, door.Opened[^1].LoadId);
            await Settle();

            Assert.Equal("✓ All 3 lines pass", window.TestRunVerdict);
            Assert.False(window.TestRunFailed);
            Assert.Equal("Run", window.TestRunButtonLabel);
            Assert.True(window.TestRunButtonEnabled);
            // The log view was handed the snapshot whole, and the Testing view was not.
            var handed = Assert.Single(SnapshotsHandedToTheLog(window, door));
            Assert.True(JsonNode.DeepEquals(JsonNode.Parse(post)!["runLog"], handed));
            Assert.DoesNotContain(door.Scripts, s => ReferenceEquals(s.View, window.TestingWeb) && s.Script.Contains("runSnapshot", StringComparison.Ordinal));
            // The verdict is news only when the run fails; a snapshot by itself opens nothing.
            Assert.False(window.ReportGroupOpen);
            window.Close();
        });

    [Fact]
    public Task a_second_runs_snapshot_replaces_the_first_on_the_strip_and_in_the_log() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            await window.OpenProjectAsync(Story("larder"));
            var load = door.Opened[^1].LoadId;

            door.Post(window.TestingWeb, "testingSurface", SnapshotPost("✗ 1 of 3 lines fails", tone: "fail", marker: "first"), load);
            await Settle();
            Assert.Equal("✗ 1 of 3 lines fails", window.TestRunVerdict);
            Assert.True(window.TestRunFailed);

            door.Post(window.TestingWeb, "testingSurface", SnapshotPost("✓ All 3 lines pass", tone: "pass", marker: "second"), load);
            await Settle();

            Assert.Equal("✓ All 3 lines pass", window.TestRunVerdict);
            Assert.False(window.TestRunFailed);
            var handed = SnapshotsHandedToTheLog(window, door);
            Assert.Equal("second", handed[^1]["marker"]!.GetValue<string>());
            window.Close();
        });

    // Snapshots replace each other, so when several are waiting only the newest is handed
    // over: an older one delivered after it would leave the log showing a run that is gone.
    [Fact]
    public Task snapshots_that_queue_up_together_reach_the_log_as_the_newest_alone() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            await window.OpenProjectAsync(Story("larder"));
            var load = door.Opened[^1].LoadId;

            // Three posts in one turn of the UI thread: the relay has not drained between them.
            door.Post(window.TestingWeb, "testingSurface", SnapshotPost("running…", inFlight: true, marker: "first"), load);
            door.Post(window.TestingWeb, "testingSurface", SnapshotPost("running…", inFlight: true, marker: "second"), load);
            door.Post(window.TestingWeb, "testingSurface", SnapshotPost("✓ All 3 lines pass", tone: "pass", marker: "third"), load);
            await Settle();

            var handed = Assert.Single(SnapshotsHandedToTheLog(window, door));
            Assert.Equal("third", handed["marker"]!.GetValue<string>());
            Assert.Equal("✓ All 3 lines pass", window.TestRunVerdict);
            window.Close();
        });

    [Fact]
    public Task while_a_run_is_in_flight_the_button_reads_running_and_a_press_starts_nothing() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            await window.OpenProjectAsync(Story("larder"));
            door.Answer = (_, script) => script == ShellWindow.StartRunScript ? "\"started\"" : null;

            door.Post(window.TestingWeb, "testingSurface", SnapshotPost("running…", inFlight: true), door.Opened[^1].LoadId);
            await Settle();
            Assert.Equal("Running…", window.TestRunButtonLabel);
            Assert.False(window.TestRunButtonEnabled);
            Assert.Equal("running…", window.TestRunVerdict);

            PressRun(window);
            await Settle();
            Assert.False(await window.PressTestRunButton());

            Assert.DoesNotContain(door.Scripts, s => s.Script == ShellWindow.StartRunScript);

            // The run ends: the page says so, and the button is Run again.
            door.Post(window.TestingWeb, "testingSurface", SnapshotPost("✓ All 3 lines pass", tone: "pass", marker: "done"), door.Opened[^1].LoadId);
            await Settle();
            Assert.Equal("Run", window.TestRunButtonLabel);
            Assert.True(window.TestRunButtonEnabled);
            window.Close();
        });

    [Theory]
    [InlineData(ShellWindow.RightTab.Play)]
    [InlineData(ShellWindow.RightTab.World)]
    [InlineData(ShellWindow.RightTab.Build)]
    public Task the_folded_strips_run_button_starts_a_run_and_leaves_the_work_tab_showing(object selected) =>
        HeadlessShell.RunAsync(async () =>
        {
            var tab = (ShellWindow.RightTab)selected;
            var (window, door) = Window();
            await window.OpenProjectAsync(Story("larder"));
            door.Answer = (_, script) => script == ShellWindow.StartRunScript ? "\"started\"" : null;
            window.RightTabs.ActiveIndex = (int)tab;
            await window.ShowRightTabAsync(tab);
            Assert.False(window.ReportGroupOpen);

            PressRun(window);
            await Settle();

            var call = Assert.Single(door.Scripts, s => s.Script == ShellWindow.StartRunScript);
            Assert.Same(window.TestingWeb, call.View);
            Assert.Equal((int)tab, window.RightTabs.ActiveIndex);
            Assert.False(window.TestingWeb.IsVisible, "the run started without the Tests tab coming forward");
            // The press was the button's: no tab was selected and the group did not unfold.
            Assert.False(window.ReportGroupOpen);
            Assert.Equal(ShellWindow.ReportTab.Problems, window.SelectedReportTab);
            window.Close();
        });

    [Fact]
    public Task a_press_beside_the_button_is_not_the_buttons_and_a_tab_press_still_selects_its_tab() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            await window.OpenProjectAsync(Story("larder"));
            door.Answer = (_, script) => script == ShellWindow.StartRunScript ? "\"started\"" : null;
            window.UpdateLayout();
            var button = window.ReportTabs.ActionBounds!.Value;

            // Just left of the button: nothing there to press.
            window.ReportTabs.PressAt(button.Left - 4);
            await Settle();
            Assert.DoesNotContain(door.Scripts, s => s.Script == ShellWindow.StartRunScript);
            Assert.False(window.ReportGroupOpen);

            // The chevron's zone is still the chevron's.
            window.ReportTabs.PressAt(window.ReportTabs.Bounds.Width - 5);
            Assert.True(window.ReportGroupOpen);
            Assert.DoesNotContain(door.Scripts, s => s.Script == ShellWindow.StartRunScript);

            // And a tab is still a tab: the second one is Test run.
            window.SetReportGroupOpen(false);
            for (var x = 5.0; x < button.Left && window.SelectedReportTab != ShellWindow.ReportTab.TestRun; x += 5)
                window.ReportTabs.PressAt(x);
            Assert.Equal(ShellWindow.ReportTab.TestRun, window.SelectedReportTab);
            Assert.True(window.ReportGroupOpen);
            Assert.True(window.TestRunWeb.IsVisible);
            window.Close();
        });

    // The button gives way to the tabs: on a strip too narrow for both, a press where the
    // button would be is the tab's, and nothing starts a run. On a wide strip it is the button's.
    [Fact]
    public Task on_a_strip_too_narrow_for_both_the_button_gives_way_to_the_tabs() =>
        HeadlessShell.RunAsync(() =>
        {
            TabStripView Strip(double width)
            {
                var strip = new TabStripView
                {
                    Tabs = new[] { "Problems", "Test run", "Game errors" },
                    ActionLabel = "Run",
                    Chevron = StripChevron.Up,
                };
                strip.Measure(new Avalonia.Size(width, TabStripView.BarHeight));
                strip.Arrange(new Avalonia.Rect(0, 0, width, TabStripView.BarHeight));
                return strip;
            }

            var wide = Strip(900);
            int widePressed = 0, wideSelected = -1;
            wide.ActionPressed += () => widePressed++;
            wide.Selected += index => wideSelected = index;
            wide.PressAt(wide.ActionBounds!.Value.Center.X);
            Assert.Equal(1, widePressed);
            Assert.Equal(-1, wideSelected);

            // Narrow enough that the button's place is under the tabs: found, not assumed.
            var narrow = Strip(wide.ActionBounds!.Value.Width + TabStripView.ChevronZone + 40);
            int narrowPressed = 0, narrowSelected = -1;
            narrow.ActionPressed += () => narrowPressed++;
            narrow.Selected += index => narrowSelected = index;
            narrow.PressAt(narrow.ActionBounds!.Value.Center.X);
            Assert.Equal(0, narrowPressed);
            Assert.InRange(narrowSelected, 0, 2);

            // The chevron's zone stays the chevron's on the narrow strip.
            var chevrons = 0;
            narrow.ChevronPressed += () => chevrons++;
            narrow.PressAt(narrow.Bounds.Width - 5);
            Assert.Equal(1, chevrons);
            Assert.Equal(0, narrowPressed);
            return Task.CompletedTask;
        });

    // ── Whose posts are acted on ────────────────────────────────────────────

    [Fact]
    public Task a_snapshot_from_a_stale_load_or_from_the_log_view_changes_nothing() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            await window.OpenProjectAsync(Story("larder"));
            var load = door.Opened[^1].LoadId;

            door.Post(window.TestingWeb, "testingSurface", SnapshotPost("✗ 9 of 9 lines fail", tone: "fail"), new string('0', 32));
            door.Post(window.TestRunWeb, "testingSurface", SnapshotPost("✗ 9 of 9 lines fail", tone: "fail"), load);
            await Settle();

            Assert.Equal(string.Empty, window.TestRunVerdict);
            Assert.False(window.TestRunFailed);
            Assert.Empty(SnapshotsHandedToTheLog(window, door));
            window.Close();
        });

    [Fact]
    public Task a_snapshot_with_no_strip_is_not_a_snapshot() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            await window.OpenProjectAsync(Story("larder"));
            var load = door.Opened[^1].LoadId;
            door.Post(window.TestingWeb, "testingSurface", SnapshotPost("✓ All 3 lines pass", tone: "pass"), load);
            await Settle();

            door.Post(window.TestingWeb, "testingSurface", "{\"runLog\":{\"version\":1}}", load);
            door.Post(window.TestingWeb, "testingSurface", "{\"runLog\":{\"strip\":{\"verdict\":7,\"tone\":\"fail\",\"inFlight\":false}}}", load);
            await Settle();

            Assert.Equal("✓ All 3 lines pass", window.TestRunVerdict);
            Assert.Single(SnapshotsHandedToTheLog(window, door));
            window.Close();
        });

    [Fact]
    public Task the_log_view_cannot_write_the_tree_or_the_sidecar_or_ask_for_a_run() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            var larder = Story("larder");
            await window.OpenProjectAsync(larder);
            var load = door.Opened[^1].LoadId;
            var sidecar = TestingSessionStore.PathFor(larder.Id, larder.Folder, ApplicationData);

            door.Post(window.TestRunWeb, "testingSurface", "{\"tree\":{\"written\":{\"abcd1234.json\":\"{}\\n\"},\"removed\":[]}}", load);
            door.Post(window.TestRunWeb, "testingSurface", "{\"state\":{\"active\":\"abcd1234\",\"dialogs\":[],\"collapsed\":[]}}", load);
            door.Post(window.TestRunWeb, "testingSurface", "{\"run\":true}", load);
            door.Post(window.TestRunWeb, "testingSurface", "{\"lock\":{\"args\":[\"claim\",\"--offer\"]}}", load);
            await Settle();

            Assert.False(Directory.Exists(larder.TestsTreeTarget), "the log's tree post wrote a tree");
            Assert.False(File.Exists(sidecar), "the log's state post wrote a sidecar");
            Assert.DoesNotContain(door.Scripts, s => s.Script.Contains("runExit", StringComparison.Ordinal));
            Assert.DoesNotContain(door.Scripts, s => s.Script.Contains("lockResult", StringComparison.Ordinal));
            Assert.False(window.ReportGroupOpen);

            // The same four from the Testing page are acted on: the tree and the sidecar land.
            door.Post(window.TestingWeb, "testingSurface", "{\"tree\":{\"written\":{\"abcd1234.json\":\"{}\\n\"},\"removed\":[]}}", load);
            door.Post(window.TestingWeb, "testingSurface", "{\"state\":{\"active\":\"abcd1234\",\"dialogs\":[],\"collapsed\":[]}}", load);
            await Settle();
            Assert.True(File.Exists(Path.Combine(larder.TestsTreeTarget, "abcd1234.json")));
            Assert.True(File.Exists(sidecar));
            window.Close();
        });

    // ── What the author does in the log ─────────────────────────────────────

    [Theory]
    [InlineData("{\"visit\":{\"lineId\":\"side\",\"cardId\":\"s1\"}}")]
    [InlineData("{\"step\":1}")]
    public Task a_row_or_a_step_in_the_log_reaches_the_testing_page_by_id_and_brings_tests_forward(string gesture) =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            await window.OpenProjectAsync(Story("larder"));
            Assert.Equal((int)ShellWindow.RightTab.Play, window.RightTabs.ActiveIndex);

            door.Post(window.TestRunWeb, "testingSurface", "{\"logGesture\":" + gesture + "}", door.Opened[^1].LoadId);
            await Settle();

            var call = Assert.Single(door.Scripts, s => s.Script.Contains(".logGesture(", StringComparison.Ordinal));
            Assert.Same(window.TestingWeb, call.View);
            var literal = call.Script[(call.Script.LastIndexOf(".logGesture(", StringComparison.Ordinal) + ".logGesture(".Length)..call.Script.LastIndexOf(')')];
            Assert.True(JsonNode.DeepEquals(JsonNode.Parse(gesture), JsonNode.Parse(JsonSerializer.Deserialize<string>(literal)!)));
            Assert.Equal((int)ShellWindow.RightTab.Tests, window.RightTabs.ActiveIndex);
            Assert.True(window.TestingWeb.IsVisible);
            window.Close();
        });

    [Theory]
    [InlineData("{\"failuresOnly\":true}")]
    [InlineData("{\"failureFilter\":\"door\"}")]
    public Task the_switch_and_its_filter_reach_the_testing_page_and_leave_the_work_tab_alone(string gesture) =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            await window.OpenProjectAsync(Story("larder"));

            door.Post(window.TestRunWeb, "testingSurface", "{\"logGesture\":" + gesture + "}", door.Opened[^1].LoadId);
            await Settle();

            var call = Assert.Single(door.Scripts, s => s.Script.Contains(".logGesture(", StringComparison.Ordinal));
            Assert.Same(window.TestingWeb, call.View);
            Assert.Equal((int)ShellWindow.RightTab.Play, window.RightTabs.ActiveIndex);
            Assert.False(window.TestingWeb.IsVisible);
            window.Close();
        });

    [Fact]
    public Task a_gesture_from_a_stale_load_reaches_no_page() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            await window.OpenProjectAsync(Story("larder"));

            door.Post(window.TestRunWeb, "testingSurface", "{\"logGesture\":{\"step\":1}}", new string('0', 32));
            // A gesture is the log's to make: the Testing page posting one is not routed either.
            door.Post(window.TestingWeb, "testingSurface", "{\"logGesture\":{\"step\":1}}", door.Opened[^1].LoadId);
            await Settle();

            Assert.DoesNotContain(door.Scripts, s => s.Script.Contains(".logGesture(", StringComparison.Ordinal));
            Assert.Equal((int)ShellWindow.RightTab.Play, window.RightTabs.ActiveIndex);
            window.Close();
        });

    [Fact]
    public Task a_source_link_in_the_log_selects_its_phrase_in_the_editor() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            await window.OpenProjectAsync(Story("larder"));
            Assert.Equal(string.Empty, window.Editor.SelectedText);

            door.Post(window.TestRunWeb, "testingSurface", WhetstonePost, door.Opened[^1].LoadId);
            await Settle();

            Assert.Equal("whetstone", window.Editor.SelectedText);
            Assert.Equal(3, window.Editor.TextArea.Caret.Line);
            window.Close();
        });

    [Fact]
    public Task a_lens_edit_chosen_in_the_log_is_applied_to_the_story_source() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            await window.OpenProjectAsync(Story("larder"));
            Assert.Contains("The whetstone rests here.", window.Editor.Text, StringComparison.Ordinal);
            // "whetstone" is line 3, columns 7 to 16 (end exclusive).
            const string edit = "{\"applyFix\":{\"label\":\"Write `grindstone`\",\"edits\":[{\"span\":"
                + "{\"line\":3,\"column\":7,\"endLine\":3,\"endColumn\":16},\"text\":\"grindstone\"}]}}";

            door.Post(window.TestRunWeb, "testingSurface", edit, door.Opened[^1].LoadId);
            await Settle();

            Assert.Contains("The grindstone rests here.", window.Editor.Text, StringComparison.Ordinal);
            Assert.DoesNotContain("whetstone", window.Editor.Text, StringComparison.Ordinal);
            Assert.Contains("fix: Write `grindstone`", window.BuildLog.Text, StringComparison.Ordinal);
            window.Close();
        });

    // ── AC-7: what a run's outcome does to the group ────────────────────────

    // The real path: the vendored toolchain runs the tree with a claim planted to fail, the
    // CLI exits non-zero, and that outcome — the host's own — opens the group on Test run.
    [Fact]
    public Task a_failing_run_opens_the_folded_group_on_test_run() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var (window, door) = Window();
            await window.OpenProjectAsync(Scullery(plantFailure: true));
            await window.BuildAsync();
            Assert.False(window.ReportGroupOpen);
            door.Answer = (_, script) =>
            {
                if (script != ShellWindow.StartRunScript) return null;
                var load = door.Opened[^1].LoadId;
                Dispatcher.UIThread.Post(() => door.Post(window.TestingWeb, "testingSurface", "{\"run\":true}", load));
                return "\"started\"";
            };
            var tab = window.RightTabs.ActiveIndex;

            await window.RunTestsAsync(awaitFinish: true);
            await Settle();

            Assert.Equal("tests failed", window.StatusText.Text);
            Assert.True(window.ReportGroupOpen);
            Assert.Equal(ShellWindow.ReportTab.TestRun, window.SelectedReportTab);
            Assert.True(window.TestRunWeb.IsVisible);
            Assert.False(window.ProblemsScroll.IsVisible);
            Assert.Equal(tab, window.RightTabs.ActiveIndex);
            // The stream reached the Testing page whole, and the page was told the run failed.
            Assert.Contains(door.Scripts, s => ReferenceEquals(s.View, window.TestingWeb) && s.Script.Contains("runExit(false)", StringComparison.Ordinal));
            window.Close();
        }));

    [Fact]
    public Task a_passing_run_opens_nothing() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var (window, door) = Window();
            await window.OpenProjectAsync(Scullery(plantFailure: false));
            await window.BuildAsync();
            door.Answer = (_, script) =>
            {
                if (script != ShellWindow.StartRunScript) return null;
                var load = door.Opened[^1].LoadId;
                Dispatcher.UIThread.Post(() => door.Post(window.TestingWeb, "testingSurface", "{\"run\":true}", load));
                return "\"started\"";
            };

            await window.RunTestsAsync(awaitFinish: true);
            await Settle();

            Assert.Equal("tests passed", window.StatusText.Text);
            Assert.Contains(door.Scripts, s => ReferenceEquals(s.View, window.TestingWeb) && s.Script.Contains("runExit(true)", StringComparison.Ordinal));
            Assert.False(window.ReportGroupOpen);
            Assert.Equal(ShellWindow.ReportTab.Problems, window.SelectedReportTab);
            window.Close();
        }));

    [Fact]
    public Task a_run_that_cannot_start_is_a_failing_run_and_says_why_to_the_page() =>
        HeadlessShell.RunAsync(async () =>
        {
            // The default host carries no toolchain, so the page's request cannot be met.
            var (window, door) = Window();
            await window.OpenProjectAsync(Story("larder"));
            Assert.Null(HostServices.Current.ToolchainShim);

            door.Post(window.TestingWeb, "testingSurface", "{\"run\":true}", door.Opened[^1].LoadId);
            await Settle();

            Assert.True(window.ReportGroupOpen);
            Assert.Equal(ShellWindow.ReportTab.TestRun, window.SelectedReportTab);
            Assert.Contains(door.Scripts, s => ReferenceEquals(s.View, window.TestingWeb)
                && s.Script.Contains("runExit(false, \"This build carries no toolchain", StringComparison.Ordinal));
            window.Close();
        });

    [Fact]
    public Task a_failing_run_changes_a_group_open_on_problems_to_test_run_at_the_height_it_had() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, _) = Window();
            await window.OpenProjectAsync(Story("larder"));
            window.OpenReportGroupOn(ShellWindow.ReportTab.Problems);
            window.UpdateLayout();
            var height = window.ReportGroup.Bounds.Height;
            Assert.True(height > 100);

            await window.FinishSurfaceRunAsync(ok: false);
            window.UpdateLayout();

            Assert.True(window.ReportGroupOpen);
            Assert.Equal(ShellWindow.ReportTab.TestRun, window.SelectedReportTab);
            Assert.Equal(1, window.ReportTabs.ActiveIndex);
            Assert.Equal(height, window.ReportGroup.Bounds.Height);
            window.Close();
        });

    [Fact]
    public Task open_on_test_run_the_group_changes_to_game_errors_when_a_game_error_arrives() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, _) = Window();
            await window.OpenProjectAsync(Story("larder"));
            await window.FinishSurfaceRunAsync(ok: false);
            Assert.Equal(ShellWindow.ReportTab.TestRun, window.SelectedReportTab);

            window.AddPlayError(PlayErrorSymbolicator.Symbolicate("RoomIds is not defined", Path.Combine(_scratch, "no-bundle")));
            await Settle();

            Assert.True(window.ReportGroupOpen);
            Assert.Equal(ShellWindow.ReportTab.GameErrors, window.SelectedReportTab);
            Assert.Equal(new[] { "Problems", "Test run", "Game errors" }, window.ReportTabs.Tabs);
            Assert.Equal(2, window.ReportTabs.ActiveIndex);
            Assert.True(window.GameErrorsPane.IsVisible);
            Assert.False(window.TestRunWeb.IsVisible);
            window.Close();
        });

    [Fact]
    public Task between_builds_a_passing_run_does_not_fold_a_group_a_failing_run_opened() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            await window.OpenProjectAsync(Story("larder"));
            var load = door.Opened[^1].LoadId;
            await window.FinishSurfaceRunAsync(ok: false);
            Assert.True(window.ReportGroupOpen);

            // The next run passes: its verdict replaces the last, and the group stays as the author has it.
            door.Post(window.TestingWeb, "testingSurface", SnapshotPost("✓ All 3 lines pass", tone: "pass"), load);
            await window.FinishSurfaceRunAsync(ok: true);
            await Settle();

            Assert.True(window.ReportGroupOpen);
            Assert.Equal(ShellWindow.ReportTab.TestRun, window.SelectedReportTab);
            Assert.Equal("✓ All 3 lines pass", window.TestRunVerdict);

            // Only the author folds it, and a passing run does not unfold it again.
            window.SetReportGroupOpen(false);
            await window.FinishSurfaceRunAsync(ok: true);
            Assert.False(window.ReportGroupOpen);
            window.Close();
        });

    // ── The run belongs to its page ─────────────────────────────────────────

    [Fact]
    public Task opening_another_story_forgets_the_last_storys_verdict_and_its_snapshot() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            await window.OpenProjectAsync(Story("larder"));
            door.Post(window.TestingWeb, "testingSurface", SnapshotPost("✗ 1 of 3 lines fails", tone: "fail", marker: "larder"), door.Opened[^1].LoadId);
            await Settle();
            Assert.Equal("✗ 1 of 3 lines fails", window.TestRunVerdict);
            var handedBefore = SnapshotsHandedToTheLog(window, door).Count;

            await window.OpenProjectAsync(Story("pantry"));
            await Settle();

            Assert.Equal(string.Empty, window.TestRunVerdict);
            Assert.False(window.TestRunFailed);
            Assert.Equal("Run", window.TestRunButtonLabel);
            Assert.True(window.TestRunButtonEnabled);
            // The new story's log is a fresh page, and it is not handed the old story's run.
            Assert.Same(window.TestRunWeb, door.Navigations[^2].View);
            Assert.Equal(handedBefore, SnapshotsHandedToTheLog(window, door).Count);
            window.Close();
        });
}
