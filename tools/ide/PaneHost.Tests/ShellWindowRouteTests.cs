// The ShellWindow routes that take a pane post to its effect, driven on the real window
// under headless Avalonia (GH #854, #855, #484).
//
// STUB JUSTIFICATION (rule 13a): the pane door is RecordingPaneDoor, scaffolding for
// LoopbackPaneDoor and the web engine behind it. Everything past the door is the real code
// path: ShellWindow.OnPaneMessage, TestingSessionStore writing a real sidecar,
// TestingSurfacePosts.ApplyTreeWrite writing a real tree, the real AvaloniaEdit editor, and
// for the build, check and test cases the real vendored toolchain (SHARPEE_IDE_TOOLCHAIN). The door's real
// path is the `--app-exit-state <story> --then <story>` run, which drives LoopbackPaneDoor.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using Avalonia.Media;
using Avalonia.Threading;
using PaneHost.Hosting;
using PaneHost.Shell;
using PaneHost.Theme;

namespace PaneHost.Tests;

[Collection(AppStateCollection.Name)]
public sealed class ShellWindowRouteTests : IDisposable
{
    /// <summary>This test's own scratch: its stories, its sidecars and its remembered story.</summary>
    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "route-" + Guid.NewGuid().ToString("N"));

    private string ApplicationData => Path.Combine(_scratch, "app-data");

    public ShellWindowRouteTests()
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

    /// <summary>
    /// A story folder in scratch. "Built" is a `dist/web/&lt;id&gt;/` directory, which is all
    /// <see cref="StoryProject.IsBuilt"/> reads; nothing here is served, the door is recording.
    /// </summary>
    private StoryProject Story(string id, bool built, string text = LarderText)
    {
        var folder = Path.Combine(_scratch, id);
        Directory.CreateDirectory(folder);
        File.WriteAllText(Path.Combine(folder, id + ".story"), text);
        if (built)
        {
            Directory.CreateDirectory(Path.Combine(folder, "dist", "web", id));
            File.WriteAllText(Path.Combine(folder, "dist", "web", id, "index.html"), "<!doctype html>");
        }
        return StoryProject.Resolve(Path.Combine(folder, id + ".story"))!;
    }

    private (ShellWindow Window, RecordingPaneDoor Door) Window()
    {
        var door = new RecordingPaneDoor();
        var window = new ShellWindow(door, ApplicationData, runStartup: false);
        window.Show();
        return (window, door);
    }

    private string SidecarFor(StoryProject project) =>
        TestingSessionStore.PathFor(project.Id, project.Folder, ApplicationData);

    /// <summary>Lets fire-and-forget routes the post started run to their end.</summary>
    private static async Task Settle()
    {
        for (var i = 0; i < 3; i++)
            await Dispatcher.UIThread.InvokeAsync(() => { }, DispatcherPriority.Background);
    }

    private static string ViewPost(string active) =>
        "{\"state\":{\"active\":\"" + active + "\",\"dialogs\":[],\"collapsed\":[]}}";

    private const string TreePost = "{\"tree\":{\"written\":{\"abcd1234.json\":\"{}\\n\"},\"removed\":[]}}";

    private const string WhetstonePost = "{\"openSource\":{\"file\":null,\"line\":3,\"column\":7,\"length\":9}}";

    // ── Test ▸ Run Tests (parity row 41) ────────────────────────────────────

    [Fact]
    public Task run_tests_calls_the_testing_pages_own_run_and_leaves_the_work_tab_where_it_was() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            await window.OpenProjectAsync(Story("larder", built: true));
            door.Answer = (view, script) => script == ShellWindow.StartRunScript ? "\"started\"" : null;
            Assert.Equal((int)ShellWindow.RightTab.Play, window.RightTabs.ActiveIndex);

            var started = await window.RunTestsAsync();

            Assert.True(started);
            var call = Assert.Single(door.Scripts, s => s.Script == ShellWindow.StartRunScript);
            Assert.Same(window.TestingWeb, call.View);
            // A run can be started from any tab (ADR-411 D4): Play is still the tab showing.
            Assert.Equal((int)ShellWindow.RightTab.Play, window.RightTabs.ActiveIndex);
            Assert.True(window.PlayWeb.IsVisible);
            Assert.False(window.TestingWeb.IsVisible);
            Assert.DoesNotContain(door.Scripts, s => s.Script.Contains("sharpee test", StringComparison.Ordinal));
            window.Close();
        });

    [Fact]
    public Task run_tests_on_an_unbuilt_story_says_to_build_and_calls_nothing() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            await window.OpenProjectAsync(Story("pantry", built: false));

            var started = await window.RunTestsAsync();

            Assert.False(started);
            Assert.DoesNotContain(door.Scripts, s => s.Script == ShellWindow.StartRunScript);
            Assert.Contains("tests: build the story first", window.BuildLog.Text, StringComparison.Ordinal);
            window.Close();
        });

    [Fact]
    public Task run_tests_on_a_page_that_offers_no_run_reports_it_is_not_ready() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            await window.OpenProjectAsync(Story("larder", built: true));
            door.Answer = (_, script) => script == ShellWindow.StartRunScript ? "\"unavailable\"" : null;

            var started = await window.RunTestsAsync(awaitFinish: true);

            Assert.False(started);
            Assert.Single(door.Scripts, s => s.Script == ShellWindow.StartRunScript);
            Assert.Contains("the Tests page is not ready", window.BuildLog.Text, StringComparison.Ordinal);
            window.Close();
        });

    [Fact]
    public Task run_tests_while_the_page_is_running_or_replaying_says_so_and_starts_nothing() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            await window.OpenProjectAsync(Story("larder", built: true));
            door.Answer = (_, script) => script == ShellWindow.StartRunScript ? "\"busy\"" : null;

            var started = await window.RunTestsAsync(awaitFinish: true);

            Assert.False(started);
            Assert.Contains("a run or a replay is under way", window.BuildLog.Text, StringComparison.Ordinal);
            window.Close();
        });

    // ── the window itself ──────────────────────────────────────────────────

    [Fact]
    public Task the_window_builds_headless_and_configures_its_four_panes_on_the_door() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            await Task.Yield();

            // Play, Tests, Docs, and the Test run log.
            Assert.Equal(4, door.ConfiguredCount);
            window.Close();
        });

    // ── #854: a post from the current page reaches its effect ───────────────

    [Fact]
    public Task a_state_post_from_the_current_page_writes_the_story_sidecar() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            var larder = Story("larder", built: true);
            await window.OpenProjectAsync(larder);
            Assert.False(File.Exists(SidecarFor(larder)));

            door.Post(window.TestingWeb, "testingSurface", ViewPost("ldgmain1"), door.Opened[^1].LoadId);
            await Settle();

            var reread = new TestingSessionStore(SidecarFor(larder));
            Assert.True(reread.Load());
            Assert.Equal("ldgmain1", reread.ViewState!["active"]!.GetValue<string>());
            window.Close();
        });

    [Fact]
    public Task a_tree_post_from_the_current_page_writes_into_the_story_tree() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            var larder = Story("larder", built: true);
            await window.OpenProjectAsync(larder);
            var written = Path.Combine(larder.Folder, "larder.tests", "abcd1234.json");
            Assert.False(File.Exists(written));

            door.Post(window.TestingWeb, "testingSurface", TreePost, door.Opened[^1].LoadId);
            await Settle();

            Assert.Equal("{}\n", File.ReadAllText(written));
            window.Close();
        });

    [Fact]
    public Task a_lens_cards_source_post_selects_its_phrase_in_the_editor() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            await window.OpenProjectAsync(Story("larder", built: true));
            Assert.Equal(string.Empty, window.Editor.SelectedText);

            door.Post(window.TestingWeb, "testingSurface", WhetstonePost, door.Opened[^1].LoadId);
            await Settle();

            Assert.Equal("whetstone", window.Editor.SelectedText);
            Assert.Equal(3, window.Editor.TextArea.Caret.Line);
            window.Close();
        });

    [Fact]
    public Task a_source_post_bands_the_line_it_lands_on_and_keeps_the_phrase_selected() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            await window.OpenProjectAsync(Story("larder", built: true));
            Assert.Null(window.Revealed.Line);

            door.Post(window.TestingWeb, "testingSurface", WhetstonePost, door.Opened[^1].LoadId);
            await Settle();

            // The band is on the phrase's line, and the selection the card asked for is still there.
            Assert.Equal(3, window.Revealed.Line);
            Assert.Same(window.Editor.Document, window.Revealed.Document);
            Assert.Equal("whetstone", window.Editor.SelectedText);

            // The author clicking elsewhere takes the band away.
            window.Editor.CaretOffset = 0;
            Assert.Null(window.Revealed.Line);
            window.Close();
        });

    [Fact]
    public Task a_source_post_for_a_line_the_file_no_longer_has_lands_on_its_last_line() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            await window.OpenProjectAsync(Story("larder", built: true));
            var document = window.Editor.Document;
            Assert.True(document.LineCount < 9999);

            // A place from an older build than the text: far past the end, phrase and all.
            door.Post(window.TestingWeb, "testingSurface",
                "{\"openSource\":{\"file\":null,\"line\":9999,\"column\":999,\"length\":9}}", door.Opened[^1].LoadId);
            await Settle();

            Assert.Equal(document.LineCount, window.Editor.TextArea.Caret.Line);
            Assert.Equal(document.LineCount, window.Revealed.Line);
            Assert.Equal(string.Empty, window.Editor.SelectedText);
            window.Close();
        });

    // ── #855: a post from the previous story's page is refused ─────────────

    [Fact]
    public Task a_late_state_post_from_the_previous_story_leaves_both_sidecars_alone() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            var larder = Story("larder", built: true);
            var pantry = Story("pantry", built: true);
            await window.OpenProjectAsync(larder);
            var larderLoad = door.Opened[^1].LoadId;
            await window.OpenProjectAsync(pantry);
            Assert.NotEqual(larderLoad, door.Opened[^1].LoadId);

            door.Post(window.TestingWeb, "testingSurface", ViewPost("ldgmain1"), larderLoad);
            await Settle();

            Assert.False(File.Exists(SidecarFor(pantry)));
            Assert.False(File.Exists(SidecarFor(larder)));
            Assert.Contains($"testing: refused a testingSurface post from load {larderLoad}",
                File.ReadAllText(HeadlessShell.ShellLog));
            window.Close();
        });

    [Fact]
    public Task a_late_tree_post_from_the_previous_story_writes_into_neither_tree() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            var larder = Story("larder", built: true);
            var pantry = Story("pantry", built: true);
            await window.OpenProjectAsync(larder);
            var larderLoad = door.Opened[^1].LoadId;
            await window.OpenProjectAsync(pantry);

            door.Post(window.TestingWeb, "testingSurface", TreePost, larderLoad);
            await Settle();

            Assert.False(Directory.Exists(Path.Combine(pantry.Folder, "pantry.tests")));
            Assert.False(Directory.Exists(Path.Combine(larder.Folder, "larder.tests")));
            window.Close();
        });

    [Fact]
    public Task a_late_source_post_from_the_previous_story_selects_nothing_in_the_next() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            await window.OpenProjectAsync(Story("larder", built: true));
            var larderLoad = door.Opened[^1].LoadId;
            await window.OpenProjectAsync(Story("pantry", built: true));

            door.Post(window.TestingWeb, "testingSurface", WhetstonePost, larderLoad);
            await Settle();

            Assert.Equal(string.Empty, window.Editor.SelectedText);
            window.Close();
        });

    /// <summary>
    /// Starts opening <paramref name="next"/> and returns while its open is still reading the
    /// story file: the editor's story has moved on, but the testing pane still shows the
    /// previous story's page and its load is still current.
    /// </summary>
    private static Task OpenWithoutServing(ShellWindow window, RecordingPaneDoor door, StoryProject next)
    {
        var served = door.Opened.Count;
        var opening = window.OpenProjectAsync(next);
        Assert.False(opening.IsCompleted, "the open finished synchronously; there is no window to post into");
        Assert.Equal(served, door.Opened.Count);
        return opening;
    }

    [Fact]
    public Task a_tree_post_while_the_next_story_opens_lands_in_the_tree_its_page_was_loaded_for() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            var larder = Story("larder", built: true);
            var pantry = Story("pantry", built: true);
            await window.OpenProjectAsync(larder);
            var larderLoad = door.Opened[^1].LoadId;

            var opening = OpenWithoutServing(window, door, pantry);
            door.Post(window.TestingWeb, "testingSurface", TreePost, larderLoad);
            await opening;

            Assert.Equal("{}\n", File.ReadAllText(Path.Combine(larder.Folder, "larder.tests", "abcd1234.json")));
            Assert.False(Directory.Exists(Path.Combine(pantry.Folder, "pantry.tests")));
            window.Close();
        });

    [Fact]
    public Task a_source_post_while_the_next_story_opens_selects_nothing() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            await window.OpenProjectAsync(Story("larder", built: true));
            var larderLoad = door.Opened[^1].LoadId;

            var opening = OpenWithoutServing(window, door, Story("pantry", built: true));
            door.Post(window.TestingWeb, "testingSurface", WhetstonePost, larderLoad);
            await opening;
            await Settle();

            Assert.Equal(string.Empty, window.Editor.SelectedText);
            Assert.Equal(1, window.Editor.TextArea.Caret.Line);
            window.Close();
        });

    /// <summary>A turn record whose marker shows up in whatever script relays it.</summary>
    private static string TurnRecord(string marker) => "{\"turn\":1,\"output\":\"" + marker + "\"}";

    [Fact]
    public Task a_turn_record_from_the_current_page_is_relayed_back_into_the_testing_pane() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            await window.OpenProjectAsync(Story("larder", built: true));

            door.Post(window.TestingWeb, "turnEvents", TurnRecord("current-record"), door.Opened[^1].LoadId);
            await Settle();

            var relayed = Assert.Single(door.Scripts, s => s.Script.Contains("current-record"));
            Assert.Same(window.TestingWeb, relayed.View);
            window.Close();
        });

    [Fact]
    public Task a_turn_record_from_the_previous_storys_page_is_not_relayed() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            await window.OpenProjectAsync(Story("larder", built: true));
            var larderLoad = door.Opened[^1].LoadId;
            await window.OpenProjectAsync(Story("pantry", built: true));

            door.Post(window.TestingWeb, "turnEvents", TurnRecord("stale-record"), larderLoad);
            await Settle();

            Assert.DoesNotContain(door.Scripts, s => s.Script.Contains("stale-record"));
            window.Close();
        });

    [Fact]
    public Task a_testing_post_that_carries_no_load_is_refused() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            var larder = Story("larder", built: true);
            await window.OpenProjectAsync(larder);

            door.Post(window.TestingWeb, "testingSurface", ViewPost("ldgmain1"), load: null);
            await Settle();

            Assert.False(File.Exists(SidecarFor(larder)));
            Assert.Contains("testing: refused a testingSurface post from load <none>",
                File.ReadAllText(HeadlessShell.ShellLog));
            window.Close();
        });

    [Fact]
    public Task a_post_reaching_an_unbuilt_story_is_refused_because_its_pane_shows_no_page() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            var larder = Story("larder", built: true);
            var pantry = Story("pantry", built: false);
            await window.OpenProjectAsync(larder);
            var larderLoad = door.Opened[^1].LoadId;
            await window.OpenProjectAsync(pantry);

            door.Post(window.TestingWeb, "testingSurface", ViewPost("ldgmain1"), larderLoad);
            await Settle();

            Assert.False(File.Exists(SidecarFor(larder)));
            Assert.Contains("the pane shows no story's page", File.ReadAllText(HeadlessShell.ShellLog));
            window.Close();
        });

    // ── #484: open, save, build, pane switch ───────────────────────────────

    [Fact]
    public Task opening_a_built_story_serves_its_bundle_to_all_four_panes_and_remembers_it() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            var larder = Story("larder", built: true);

            await window.OpenProjectAsync(larder);

            Assert.Single(door.Opened);
            Assert.True(door.IsOpen);
            // The Test run log loads before the Testing page that feeds it.
            Assert.Equal(
                new[]
                {
                    $"{PaneServer.PlayScheme}/index.html",
                    $"{PaneServer.DocsScheme}/index.html",
                    $"{PaneServer.PlayScheme}/{PaneServer.TestRunLogPage}",
                    $"{PaneServer.PlayScheme}/index-testing.html",
                },
                door.Navigations.Select(n => n.Uri.AbsolutePath.TrimStart('/')));
            Assert.Same(window.TestRunWeb, door.Navigations[^2].View);
            Assert.Same(window.TestingWeb, door.Navigations[^1].View);
            Assert.Equal(LarderText, window.Editor.Text);
            Assert.Equal(larder.StoryFile, ShellState.LastStoryFile);
            Assert.True(window.PlayWeb.IsVisible);
            window.Close();
        });

    [Fact]
    public Task opening_an_unbuilt_story_serves_the_docs_pane_and_the_test_run_log_and_no_story_page() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();

            await window.OpenProjectAsync(Story("pantry", built: false));

            // Neither needs the story's bundle: the docs, and the log, which says "not run yet".
            Assert.Equal(
                new[] { $"{PaneServer.DocsScheme}/index.html", $"{PaneServer.PlayScheme}/{PaneServer.TestRunLogPage}" },
                door.Navigations.Select(n => n.Uri.AbsolutePath.TrimStart('/')));
            Assert.Same(window.DocsWeb, door.Navigations[0].View);
            Assert.Same(window.TestRunWeb, door.Navigations[1].View);
            Assert.False(window.TestRunButtonEnabled, "there is no Testing page to run in");
            Assert.True(window.DocsWeb.IsVisible);
            Assert.False(window.TestingWeb.IsVisible);
            Assert.Equal("not built", window.BuildPill.Text);
            window.Close();
        });

    [Fact]
    public Task saving_writes_the_buffer_and_tells_the_testing_pane_its_build_moved() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();
            var larder = Story("larder", built: true);
            await window.OpenProjectAsync(larder);
            window.Editor.Document.Insert(window.Editor.Document.TextLength, "  A crock of salt.\n");

            await window.SaveAsync();

            Assert.Equal(LarderText + "  A crock of salt.\n", File.ReadAllText(larder.StoryFile));
            Assert.Equal("unbuilt changes", window.BuildPill.Text);
            var told = Assert.Single(door.Scripts, s => s.Script.Contains("buildChanged(\""));
            Assert.Same(window.TestingWeb, told.View);
            window.Close();
        });

    [Fact]
    public Task saving_with_nothing_open_writes_nothing_and_says_so() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();

            await window.SaveAsync();

            Assert.Contains("save: nothing is open.", window.BuildLog.Text);
            Assert.Empty(door.Scripts);
            window.Close();
        });

    [Fact]
    public Task building_with_nothing_open_opens_nothing_and_says_so() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, door) = Window();

            await window.BuildAsync();

            Assert.Contains("build: nothing is open.", window.BuildLog.Text);
            Assert.Empty(door.Opened);
            window.Close();
        });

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

    /// <summary>An unbuilt scratch copy of test-stories/scullery: its story and its test tree.</summary>
    private StoryProject Scullery()
    {
        var source = Path.Combine(RepoPaths.RepoRoot, "test-stories", "scullery");
        var folder = Path.Combine(_scratch, "scullery");
        Directory.CreateDirectory(folder);
        File.Copy(Path.Combine(source, "scullery.story"), Path.Combine(folder, "scullery.story"));
        foreach (var file in Directory.GetFiles(Path.Combine(source, "scullery.tests")))
        {
            Directory.CreateDirectory(Path.Combine(folder, "scullery.tests"));
            File.Copy(file, Path.Combine(folder, "scullery.tests", Path.GetFileName(file)));
        }
        return StoryProject.Resolve(Path.Combine(folder, "scullery.story"))!;
    }

    // A story that does not compile is stopped by the build's own check (ADR-411 D13), so
    // `sharpee build` never runs on it.
    [Fact]
    public Task a_build_whose_check_fails_says_so_and_does_not_serve_the_panes_again() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var (window, door) = Window();
            var broken = Story("broken", built: false, text: "this is not a story header\n");
            await window.OpenProjectAsync(broken);
            var served = door.Opened.Count;

            var outcome = await window.BuildAsync();

            Assert.Equal(ShellWindow.BuildOutcome.StoppedAtCheck, outcome);
            Assert.Equal("gate errors", window.BuildPill.Text);
            Assert.Contains("build: the check found errors, so the story was not built.", window.BuildLog.Text);
            Assert.DoesNotContain("$ sharpee build", window.BuildLog.Text);
            Assert.False(broken.IsBuilt);
            Assert.Equal(served, door.Opened.Count);
            Assert.DoesNotContain("✓ Build succeeded.", window.BuildLog.Text);
            window.Close();
        }));

    // The other way a build fails: its check is clean and `sharpee build` itself fails —
    // here because the bundle's output file cannot be written. The game error and the
    // report group are still reset, Problems lists nothing, and the panes keep the last
    // good build.
    [Fact]
    public Task a_build_that_fails_after_a_clean_check_says_so_resets_what_it_can_and_keeps_the_last_good_build() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var (window, door) = Window();
            var project = Scullery();
            await window.OpenProjectAsync(project);
            Assert.True(project.IsBuilt);
            var bundleFile = Path.Combine(project.WebBundle!, "game.js");
            File.Delete(bundleFile);
            Directory.CreateDirectory(bundleFile);
            window.AddPlayError(PlayErrorSymbolicator.Symbolicate("RoomIds is not defined", Path.Combine(_scratch, "no-bundle")));
            await Settle();
            Assert.True(window.ReportGroupOpen);
            var served = door.Opened.Count;
            var rooms = window.WorldMap.RoomCount;

            var outcome = await window.BuildAsync();

            Assert.Equal(ShellWindow.BuildOutcome.Failed, outcome);
            // The Tests page was asked to reset its run before the build was tried.
            Assert.Single(door.Scripts, s => ReferenceEquals(s.View, window.TestingWeb) && s.Script == ShellWindow.ResetRunScript);
            Assert.Equal("build failed", window.BuildPill.Text);
            Assert.Contains("— build exited 1", window.BuildLog.Text);
            Assert.DoesNotContain("build: the check found errors", window.BuildLog.Text);
            Assert.Empty(window.ProblemRows);
            Assert.Equal(0, window.PlayErrorCount);
            Assert.False(window.ReportGroupOpen);
            Assert.Equal(served, door.Opened.Count);
            Assert.True(window.PlayHeader.IsStoryLoaded);
            Assert.Equal(rooms, window.WorldMap.RoomCount);
            window.Close();
        }));

    [Fact]
    public Task a_second_command_while_one_is_running_is_refused() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var (window, door) = Window();
            var project = Scullery();
            await window.OpenProjectAsync(project);

            var first = window.BuildAsync();
            Assert.False(first.IsCompleted, "the build finished before a second command could be tried");
            await window.BuildAsync();
            await window.ComposeAsync();
            await first;

            Assert.Contains("build: another command is already running.", window.BuildLog.Text);
            Assert.Contains("check: another command is already running.", window.BuildLog.Text);
            // Two builds ran: the open's own (ADR-411 D11) and the first one pressed. The
            // second press was refused.
            Assert.Equal(2, window.BuildLog.Text!.Split('\n').Count(l => l.StartsWith("$ sharpee build")));
            Assert.True(project.IsBuilt);
            window.Close();
        }));

    [Fact]
    public Task checking_a_clean_story_reads_gate_clean() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var (window, _) = Window();
            await window.OpenProjectAsync(Scullery());

            await window.ComposeAsync();

            Assert.Equal("gate-clean", window.BuildPill.Text);
            Assert.Equal("check ok", window.StatusText.Text);
            window.Close();
        }));

    [Fact]
    public Task checking_reads_the_unsaved_buffer_not_the_file_on_disk() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var (window, _) = Window();
            var project = Scullery();
            await window.OpenProjectAsync(project);
            var onDisk = File.ReadAllText(project.StoryFile);
            window.Editor.Document.Insert(window.Editor.Document.TextLength, "\nthis line is not chord\n");

            await window.ComposeAsync();

            Assert.Equal("gate errors", window.BuildPill.Text);
            // The open's build checked the clean file; the check asked for here is the last
            // one in the Build tab, and it read the buffer's broken line.
            var lastCheck = window.BuildLog.Text!.Split('\n').Last(line => line.StartsWith("— check exited", StringComparison.Ordinal));
            Assert.DoesNotContain(": 0 problem(s)", lastCheck);
            Assert.NotEmpty(window.ProblemRows);
            Assert.Equal(onDisk, File.ReadAllText(project.StoryFile));
            window.Close();
        }));

    // Row 33's route: a check feeds the Index. A clean compile lists it; a broken edit keeps
    // the last good index, marked stale, while Problems takes the current error; a fix un-stales.
    [Fact]
    public Task a_check_keeps_the_last_good_index_stale_over_a_broken_edit() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var (window, _) = Window();
            await window.OpenProjectAsync(Scullery());
            var clean = window.Editor.Text;

            await window.ComposeAsync();
            Assert.Equal("gate-clean", window.BuildPill.Text);
            Assert.False(window.IndexPane.Stale);
            var rows = window.IndexPane.RowCount;
            Assert.True(rows > 0, "a clean check lists the index");

            window.Editor.Document.Insert(window.Editor.Document.TextLength, "\ncreate the jug\n  a thing\n  in the Nowhere\n");
            await window.ComposeAsync();
            Assert.Equal("gate errors", window.BuildPill.Text);
            Assert.True(window.IndexPane.Stale, "a failed check keeps the last good index, stale");
            Assert.Equal(rows, window.IndexPane.RowCount);
            Assert.NotNull(window.IndexState.Display.Ir);

            window.Editor.Document.Text = clean;
            await window.ComposeAsync();
            Assert.False(window.IndexPane.Stale, "a clean check un-stales it");
            window.Close();
        }));

    // Row 41's real path: Run Tests calls the Testing page's own run; the page posts its run
    // request (the recording door answers the call by posting it, as the page's run does);
    // the real toolchain's `sharpee test … --tree --json` streams into the page line by
    // line, every line whole, closed by `run-end`, and the exit lands behind the stream.
    // A passing run leaves the report group folded (ADR-411 D10).
    [Fact]
    public Task running_a_built_storys_tests_streams_the_tree_run_into_the_testing_page() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var (window, door) = Window();
            await window.OpenProjectAsync(Scullery());
            await window.BuildAsync();
            door.Answer = (view, script) =>
            {
                if (script != ShellWindow.StartRunScript) return null;
                var load = door.Opened[^1].LoadId;
                Dispatcher.UIThread.Post(() => door.Post(window.TestingWeb, "testingSurface", "{\"run\":true}", load));
                return "\"started\"";
            };

            await window.RunTestsAsync(awaitFinish: true);

            Assert.Equal("tests passed", window.StatusText.Text);
            Assert.False(window.ReportGroupOpen, "a passing run opens nothing");
            var lines = door.Scripts
                .Where(s => s.Script.Contains("runLine(l)", StringComparison.Ordinal))
                .SelectMany(s => RunLinesOf(s.Script))
                .ToList();
            Assert.NotEmpty(lines);
            var types = lines.Select(l => System.Text.Json.JsonDocument.Parse(l).RootElement.GetProperty("type").GetString()).ToList();
            Assert.Equal("run-end", types[^1]);
            var exit = door.Scripts.FindIndex(s => s.Script.Contains("runExit(true)", StringComparison.Ordinal));
            var lastBatch = door.Scripts.FindLastIndex(s => s.Script.Contains("runLine(l)", StringComparison.Ordinal));
            Assert.True(exit > lastBatch, "the exit lands behind the stream's last batch");
            Assert.Contains("line(s) streamed into the Tests page", window.BuildLog.Text);
            window.Close();
        }));

    /// <summary>The NDJSON lines one relayed batch carries: the JSON string literals in its array.</summary>
    private static IEnumerable<string> RunLinesOf(string script)
    {
        var start = script.IndexOf('[');
        var end = script.LastIndexOf("])", StringComparison.Ordinal);
        using var array = System.Text.Json.JsonDocument.Parse(script[start..(end + 1)]);
        return array.RootElement.EnumerateArray().Select(e => e.GetString()!).ToList();
    }

    [Fact]
    public Task building_a_story_with_the_real_toolchain_serves_its_fresh_bundle_under_a_new_load() =>
        HeadlessShell.RunAsync(async () =>
        {
            var previous = HostServices.Current;
            HostServices.Current = new NativeHostServices(CapabilityPaths.ToolchainRoot);
            try
            {
                var (window, door) = Window();
                var project = Scullery();
                Assert.False(project.IsBuilt);
                // Opening builds (ADR-411 D11): the open serves the story's first bundle.
                await window.OpenProjectAsync(project);
                Assert.True(project.IsBuilt);
                Assert.Single(door.Opened);
                var firstLoad = door.Opened[^1].LoadId;

                await window.BuildAsync();

                Assert.NotEqual(firstLoad, door.Opened[^1].LoadId);
                Assert.True(project.IsBuilt);
                Assert.Equal("built", window.BuildPill.Text);
                Assert.Contains("✓ Build succeeded.", window.BuildLog.Text);
                Assert.Equal(2, door.Opened.Count);
                Assert.Same(window.TestingWeb, door.Navigations[^1].View);

                // The fresh load is the current one: its post is acted on.
                door.Post(window.TestingWeb, "testingSurface", ViewPost("scl00001"), door.Opened[^1].LoadId);
                await Settle();
                Assert.True(File.Exists(SidecarFor(project)));
                window.Close();
            }
            finally
            {
                HostServices.Current = previous;
            }
        });

    // ── the two shell defects reported 2026-09-18, read back off the laid-out window ──
    // These were the `--shell-probe` run's checks until it was removed (GH #498).

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public Task the_fold_chevrons_ink_differs_from_its_strip_in_either_palette(bool dark) =>
        HeadlessShell.RunAsync(async () =>
        {
            // The rail and its glyph are gone (ADR-411 D2); what shows and hides the project
            // list now is the chevron on the top group's strip, so the defect this guards
            // against (a control drawn in ink that vanishes into its background) is read
            // off that strip.
            var wasDark = ThemeTokens.IsDark;
            try
            {
                var (window, _) = Window();
                ThemeTokens.Apply(dark);
                await Settle();

                Assert.NotEqual(StripChevron.None, window.TopTabs.Chevron);
                var ink = TabStripView.ChevronInk.Color;
                var rail = TabStripView.StripBackground.Color;
                // The probe's threshold: a summed channel distance under 90 read as invisible.
                Assert.True(Math.Abs(ink.R - rail.R) + Math.Abs(ink.G - rail.G) + Math.Abs(ink.B - rail.B) > 90,
                    $"ink {ink} on strip {rail} in the {(dark ? "dark" : "light")} palette");
                window.Close();
            }
            finally
            {
                ThemeTokens.Apply(wasDark);
            }
        });

    [Fact]
    public Task folding_the_top_group_takes_its_row_to_its_strip_and_unfolding_restores_it() =>
        HeadlessShell.RunAsync(async () =>
        {
            // The project list's fold, where it lives now: the top group's row of the right
            // column, measured off the laid-out window, the work tabs taking what it gives up.
            var (window, _) = Window();
            window.UpdateLayout();
            var rows = window.RightColumn.RowDefinitions;
            var shown = rows[0].ActualHeight;
            var workShown = rows[2].ActualHeight;
            Assert.Equal(250, shown);

            window.SetTopGroupOpen(false);
            await Settle();
            window.UpdateLayout();
            Assert.Equal(30, rows[0].ActualHeight);
            Assert.Equal(0, rows[1].ActualHeight);
            Assert.Equal(workShown + (shown - 30) + 10, rows[2].ActualHeight);

            window.SetTopGroupOpen(true);
            await Settle();
            window.UpdateLayout();
            Assert.Equal(shown, rows[0].ActualHeight);
            Assert.Equal(workShown, rows[2].ActualHeight);
            window.Close();
        });

    [Theory]
    [InlineData((int)ShellWindow.RightTab.Build)]
    [InlineData((int)ShellWindow.RightTab.Play)]
    [InlineData((int)ShellWindow.RightTab.Tests)]
    [InlineData((int)ShellWindow.RightTab.Docs)]
    public Task switching_the_right_pane_shows_that_pane_alone(int index) =>
        HeadlessShell.RunAsync(async () =>
        {
            // An int, not the enum: RightTab is internal and a public theory cannot take it.
            var tab = (ShellWindow.RightTab)index;
            var (window, _) = Window();
            await window.OpenProjectAsync(Story("larder", built: true));

            await window.ShowRightTabAsync(tab);

            Assert.Equal(tab == ShellWindow.RightTab.Build, window.BuildLog.IsVisible);
            Assert.Equal(tab == ShellWindow.RightTab.Play, window.PlayWeb.IsVisible);
            Assert.Equal(tab == ShellWindow.RightTab.Tests, window.TestingWeb.IsVisible);
            Assert.Equal(tab == ShellWindow.RightTab.Docs, window.DocsWeb.IsVisible);
            window.Close();
        });
}
