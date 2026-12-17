// The Publish tab (ADR-284, parity row 42) and the `publish-source:` header field it reads.
// Ported from SharpeeIDETests/PublishTabTests.swift and StoryHeaderPublishSourceTests.swift.
//
// REAL PATH (rule 13a). The macOS head's controller tests run a fixture script in place of
// `sharpee`. Here the success and refusal cases run the real vendored toolchain
// (SHARPEE_IDE_TOOLCHAIN) on scratch copies of a test story — a real zip, a real compile
// refusal. Two cases keep fixture scripts, scaffolding for outcomes the real toolchain will
// not produce on demand — a zero exit that wrote no zip, and a run slow enough to refuse a
// second and cancel; the success case is their real-path backing.
//
// NOT DRIVEN HERE: Build ▸ Publish…'s save dialog. The headless platform has no storage
// provider to answer it, so ShellWindow.PublishAsync's picker half is reached only by hand;
// everything after the pick is PublishToAsync, which these cases and the `--app-exit-state`
// probe drive.
//
// Public interface: xunit test classes, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using PaneHost.Hosting;
using PaneHost.Shell;

namespace PaneHost.Tests;

public sealed class StoryHeaderPublishSourceTests
{
    private const string Header =
        "story\n" +
        "  title: The Folly at Fernhill\n" +
        "  authors: The Sharpee Project\n" +
        "  id: fernhill\n" +
        "  ifid: 8221EC69-3D96-4F60-A057-99D1FE72000F\n" +
        "\n" +
        "define room hall\n" +
        "end room\n" +
        "\n";

    private static string? Writing(bool value, string source) =>
        StoryHeaderPublishSource.Edit(value, source)?.Apply(source);

    [Fact]
    public void an_absent_field_reads_as_off() => Assert.False(StoryHeaderPublishSource.Read(Header));

    [Theory]
    [InlineData("yes", true)]
    [InlineData("true", true)]
    [InlineData("YES", true)]
    [InlineData("True", true)]
    [InlineData("no", false)]
    [InlineData("false", false)]
    [InlineData("NO", false)]
    [InlineData("False", false)]
    [InlineData("maybe", false)]
    public void each_spelling_reads_as_the_compiler_would(string word, bool expected)
    {
        var source = Header.Replace("  id: fernhill", "  id: fernhill\n  publish-source: " + word);
        Assert.Equal(expected, StoryHeaderPublishSource.Read(source));
    }

    [Fact]
    public void a_key_inside_a_nested_block_is_not_the_header_field()
    {
        const string source = "story\n  title: T\n  authors: N\n\ndefine room hall\n  publish-source: yes\nend room\n\n";
        Assert.False(StoryHeaderPublishSource.Read(source));
    }

    [Fact]
    public void the_field_goes_after_the_last_header_field_at_its_indent()
    {
        var written = Writing(true, Header)!;
        Assert.Contains("  ifid: 8221EC69-3D96-4F60-A057-99D1FE72000F\n  publish-source: yes\n", written);
        Assert.Contains("define room hall", written);
        Assert.Contains("  title: The Folly at Fernhill", written);
        Assert.True(StoryHeaderPublishSource.Read(written));
    }

    [Fact]
    public void an_existing_line_is_replaced_where_it_stands()
    {
        var source = Header.Replace("  id: fernhill", "  publish-source: yes\n  id: fernhill");
        var written = Writing(false, source)!;
        Assert.Contains("  publish-source: no\n  id: fernhill", written);
        Assert.Equal(1, written.Split("publish-source:").Length - 1);
        Assert.False(StoryHeaderPublishSource.Read(written));
    }

    [Fact]
    public void toggling_twice_leaves_one_field_reading_off()
    {
        var on = Writing(true, Header)!;
        Assert.Contains("publish-source: yes", on);
        var off = Writing(false, on)!;
        Assert.Contains("publish-source: no", off);
        Assert.False(StoryHeaderPublishSource.Read(off));
        Assert.Equal(1, off.Split("publish-source:").Length - 1);
    }

    [Fact]
    public void a_header_without_a_trailing_newline_does_not_splice_onto_its_last_field()
    {
        Assert.Equal("story\n  title: T\n  authors: N\n  publish-source: yes\n",
            Writing(true, "story\n  title: T\n  authors: N"));
    }

    [Fact]
    public void the_field_goes_after_a_list_valued_fields_items_not_inside_them()
    {
        const string source = "story\n  title: T\n  authors:\n    Ann\n    Bo\n\ndefine room hall\nend room\n";
        Assert.Equal("story\n  title: T\n  authors:\n    Ann\n    Bo\n  publish-source: yes\n\ndefine room hall\nend room\n",
            Writing(true, source));
    }

    [Fact]
    public void a_source_with_no_story_block_gets_no_edit() =>
        Assert.Null(StoryHeaderPublishSource.Edit(true, "define room hall\nend room\n"));

    [Fact]
    public void no_edit_when_the_field_already_says_so()
    {
        var on = Writing(true, Header)!;
        Assert.Null(StoryHeaderPublishSource.Edit(true, on));
        Assert.Null(StoryHeaderPublishSource.Edit(false, Header));
    }
}

[Collection(AppStateCollection.Name)]
public sealed class PublishTabTests : IDisposable
{
    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "publish-" + Guid.NewGuid().ToString("N"));

    public PublishTabTests() => Directory.CreateDirectory(_scratch);

    public void Dispose()
    {
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    [Fact]
    public void the_menu_defaults_on_and_only_off_passes_no_menu()
    {
        Assert.Equal(new[] { "publish", "/s/fernhill.story", "--out", "/o/fernhill.zip" },
            PublishController.Arguments("/s/fernhill.story", "/o/fernhill.zip", includeMenu: true));
        Assert.Equal(new[] { "publish", "/s/fernhill.story", "--out", "/o/fernhill.zip", "--no-menu" },
            PublishController.Arguments("/s/fernhill.story", "/o/fernhill.zip", includeMenu: false));
    }

    [Fact]
    public Task publish_is_refused_until_a_story_is_open() =>
        HeadlessShell.RunAsync(() =>
        {
            var view = new PublishView();
            Assert.True(view.IncludeMenu);
            Assert.False(view.CanPublish);
            var asked = 0;
            view.PublishRequested += () => asked++;
            view.RequestPublish();
            Assert.Equal(0, asked);

            view.SetStory(Path.Combine(_scratch, "fernhill.story"));
            Assert.True(view.CanPublish);
            view.RequestPublish();
            Assert.Equal(1, asked);

            view.SetStory(null);
            Assert.False(view.CanPublish);
            return Task.CompletedTask;
        });

    [Fact]
    public Task a_successful_run_offers_the_artifact_with_its_size() =>
        HeadlessShell.RunAsync(() =>
        {
            var view = new PublishView();
            view.SetStory(Path.Combine(_scratch, "fernhill.story"));
            var zip = Path.Combine(_scratch, "fernhill.zip");
            File.WriteAllBytes(zip, new byte[2_097_152]);

            view.Begin();
            Assert.False(view.CanPublish);
            view.Append("building…");
            view.Finish(true, zip);

            Assert.True(view.CanReveal);
            Assert.Equal("fernhill.zip (2.0 MB)", view.ResultText);
            var revealed = new List<string>();
            view.RevealRequested += revealed.Add;
            view.RequestReveal();
            Assert.Equal(new[] { zip }, revealed);
            Assert.True(view.CanPublish);
            return Task.CompletedTask;
        });

    [Fact]
    public Task a_failed_run_offers_nothing_and_points_at_the_output() =>
        HeadlessShell.RunAsync(() =>
        {
            var view = new PublishView();
            view.SetStory(Path.Combine(_scratch, "fernhill.story"));
            view.Begin();
            view.Append("publish: fernhill.story has no `ifid:`");
            view.Finish(false, null);

            Assert.False(view.CanReveal);
            Assert.Equal(PublishView.FailedText, view.ResultText);
            Assert.Contains("has no `ifid:`", view.Output);
            var revealed = 0;
            view.RevealRequested += _ => revealed++;
            view.RequestReveal();
            Assert.Equal(0, revealed);
            Assert.True(view.CanPublish);
            return Task.CompletedTask;
        });

    [Fact]
    public Task an_earlier_result_is_cleared_when_the_next_run_starts() =>
        HeadlessShell.RunAsync(() =>
        {
            var view = new PublishView();
            view.SetStory(Path.Combine(_scratch, "fernhill.story"));
            var zip = Path.Combine(_scratch, "fernhill.zip");
            File.WriteAllBytes(zip, new byte[] { 0 });
            view.Begin();
            view.Finish(true, zip);
            Assert.True(view.CanReveal);

            view.Begin();
            Assert.False(view.CanReveal);
            Assert.Null(view.ProducedZip);
            Assert.Equal(string.Empty, view.ResultText);
            return Task.CompletedTask;
        });

    // ── the controller, on the real toolchain ──────────────────────────────

    private string CopyStory(string id, string? text = null)
    {
        var folder = Path.Combine(_scratch, id);
        Directory.CreateDirectory(folder);
        var story = Path.Combine(folder, id + ".story");
        if (text is null) File.Copy(Path.Combine(RepoPaths.RepoRoot, "test-stories", id, id + ".story"), story);
        else File.WriteAllText(story, text);
        return story;
    }

    [Fact]
    public async Task the_real_toolchain_publishes_a_zip_and_its_words_reach_the_output()
    {
        var host = new NativeHostServices(CapabilityPaths.ToolchainRoot);
        var story = CopyStory("lodge");
        // A story gets its identity (the config sidecar) from its first build (ADR-309);
        // publish refuses one without, so this copy is built first, as an author's would be.
        var buildErrors = new List<string>();
        Assert.Equal(0, await host.RunAsync(host.ToolchainShim!, new[] { "build", story }, Path.GetDirectoryName(story),
            _ => { }, buildErrors.Add, CancellationToken.None));
        var zip = Path.Combine(_scratch, "out", "lodge.zip");
        Directory.CreateDirectory(Path.GetDirectoryName(zip)!);
        var output = new List<string>();

        var result = await new PublishController(host).PublishAsync(host.ToolchainShim!, story, zip, includeMenu: false,
            line => { lock (output) output.Add(line); });

        Assert.True(result.Succeeded, "publish failed:\n" + string.Join('\n', output));
        Assert.Equal(zip, result.Zip);
        Assert.Equal(0, result.ExitCode);
        Assert.True(new FileInfo(zip).Length > 0);
        // A zip, by its own magic number, not just a file.
        var head = new byte[2];
        using (var stream = File.OpenRead(zip)) Assert.Equal(2, stream.Read(head, 0, 2));
        Assert.Equal(new byte[] { (byte)'P', (byte)'K' }, head);
        Assert.NotEmpty(output);
    }

    [Fact]
    public async Task a_story_the_toolchain_refuses_publishes_nothing_and_says_why()
    {
        var host = new NativeHostServices(CapabilityPaths.ToolchainRoot);
        var story = CopyStory("broken", "story\n  title: Broken\n\ncreate the\n");
        var zip = Path.Combine(_scratch, "broken.zip");
        var output = new List<string>();

        var result = await new PublishController(host).PublishAsync(host.ToolchainShim!, story, zip, includeMenu: true,
            line => { lock (output) output.Add(line); });

        Assert.False(result.Succeeded);
        Assert.Null(result.Zip);
        Assert.NotEqual(0, result.ExitCode);
        Assert.False(File.Exists(zip));
        Assert.NotEmpty(output);
    }

    [Fact]
    public async Task a_zero_exit_that_wrote_nothing_is_not_a_success()
    {
        if (OperatingSystem.IsWindows()) return; // the fixture is a POSIX script
        var script = Path.Combine(_scratch, "fake-sharpee.sh");
        File.WriteAllText(script, "#!/bin/bash\nexit 0\n");
        File.SetUnixFileMode(script, UnixFileMode.UserRead | UnixFileMode.UserWrite | UnixFileMode.UserExecute);
        var host = new NativeHostServices(CapabilityPaths.ToolchainRoot);

        var result = await new PublishController(host).PublishAsync(script, Path.Combine(_scratch, "story.story"),
            Path.Combine(_scratch, "out.zip"), includeMenu: true, _ => { });

        Assert.False(result.Succeeded);
        Assert.Null(result.Zip);
        Assert.Equal(0, result.ExitCode);
    }

    /// <summary>A fixture `sharpee` that runs until killed — scaffolding for an in-flight run, which the real toolchain finishes too fast to catch.</summary>
    [System.Runtime.Versioning.UnsupportedOSPlatform("windows")]
    private string SlowScript()
    {
        var script = Path.Combine(_scratch, "slow-sharpee.sh");
        File.WriteAllText(script, "#!/bin/bash\necho started\nsleep 30\n");
        File.SetUnixFileMode(script, UnixFileMode.UserRead | UnixFileMode.UserWrite | UnixFileMode.UserExecute);
        return script;
    }

    [Fact]
    public async Task a_second_publish_while_one_runs_is_refused_and_cancel_ends_the_first()
    {
        if (OperatingSystem.IsWindows()) return; // the fixture is a POSIX script
        var controller = new PublishController(new NativeHostServices(CapabilityPaths.ToolchainRoot));
        var zip = Path.Combine(_scratch, "slow.zip");
        var started = new TaskCompletionSource();
        var first = controller.PublishAsync(SlowScript(), Path.Combine(_scratch, "story.story"), zip, true,
            line => { if (line == "started") started.TrySetResult(); });
        await started.Task.WaitAsync(TimeSpan.FromSeconds(10));
        Assert.True(controller.IsPublishing);

        var second = await controller.PublishAsync(SlowScript(), Path.Combine(_scratch, "story.story"),
            Path.Combine(_scratch, "second.zip"), true, _ => { });
        Assert.Equal(new PublishResult(false, null, -1), second);
        Assert.True(controller.IsPublishing);

        controller.Cancel();
        var result = await first.WaitAsync(TimeSpan.FromSeconds(10));
        Assert.False(result.Succeeded);
        Assert.Null(result.Zip);
        Assert.Equal(-1, result.ExitCode);
        Assert.False(controller.IsPublishing);
        Assert.False(File.Exists(zip));
    }
}

/// <summary>Build ▸ Publish… through the real window: the tab comes forward and a real run lands in it.</summary>
[Collection(AppStateCollection.Name)]
public sealed class PublishRouteTests : IDisposable
{
    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "publish-route-" + Guid.NewGuid().ToString("N"));

    public PublishRouteTests()
    {
        Directory.CreateDirectory(_scratch);
        ShellState.DirectoryOverride = Path.Combine(_scratch, "state");
    }

    public void Dispose()
    {
        ShellState.DirectoryOverride = null;
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    [Fact]
    public Task publishing_from_the_window_shows_the_tab_and_offers_the_real_artifact() =>
        HeadlessShell.RunAsync(async () =>
        {
            var folder = Path.Combine(_scratch, "lodge");
            Directory.CreateDirectory(folder);
            var story = Path.Combine(folder, "lodge.story");
            File.Copy(Path.Combine(RepoPaths.RepoRoot, "test-stories", "lodge", "lodge.story"), story);
            var previous = HostServices.Current;
            HostServices.Current = new NativeHostServices(CapabilityPaths.ToolchainRoot);
            try
            {
                var window = new ShellWindow(new RecordingPaneDoor(), Path.Combine(_scratch, "app-data"), runStartup: false);
                window.Show();
                await window.OpenProjectAsync(StoryProject.Resolve(story)!);
                // The first build mints the identity publish needs (ADR-309).
                await window.BuildAsync();
                Assert.True(window.PublishPane.CanPublish);
                Assert.Contains("Publish", window.RightTabs.Tabs);
                // Seven work tabs: Phrases is the seventh (ADR-415 D5). The Diagnosis tab went
                // with ADR-411 D6, and the Index is in the top group (D2).
                Assert.Equal(7, window.RightTabs.Tabs.Count);

                var zip = Path.Combine(_scratch, "lodge.zip");
                await window.ShowRightTabAsync(ShellWindow.RightTab.Publish);
                var result = await window.PublishToAsync(zip);

                Assert.True(result?.Succeeded, "publish failed:\n" + window.PublishPane.Output);
                Assert.Same(result, window.LastPublishResult);
                Assert.True(window.PublishPane.IsVisible);
                Assert.True(window.PublishPane.CanReveal);
                Assert.StartsWith("lodge.zip (", window.PublishPane.ResultText);
                Assert.Contains("$ sharpee publish", window.PublishPane.Output);
                Assert.True(File.Exists(zip));

                // Closing the story leaves nothing to publish.
                window.ShowEmptyState();
                Assert.False(window.PublishPane.CanPublish);
                window.Close();
            }
            finally
            {
                HostServices.Current = previous;
            }
        });

    [Fact]
    public Task with_no_toolchain_the_tab_says_so_and_offers_nothing() =>
        HeadlessShell.RunAsync(async () =>
        {
            var folder = Path.Combine(_scratch, "bare");
            Directory.CreateDirectory(folder);
            File.WriteAllText(Path.Combine(folder, "bare.story"), "story\n  title: Bare\n  id: bare\n");
            var previous = HostServices.Current;
            HostServices.Current = new NativeHostServices(Path.Combine(_scratch, "no-toolchain-here"));
            try
            {
                var window = new ShellWindow(new RecordingPaneDoor(), Path.Combine(_scratch, "app-data"), runStartup: false);
                window.Show();
                await window.OpenProjectAsync(StoryProject.Resolve(Path.Combine(folder, "bare.story"))!);

                var result = await window.PublishToAsync(Path.Combine(_scratch, "bare.zip"));

                Assert.Null(result);
                Assert.Contains("carries no toolchain", window.PublishPane.Output);
                Assert.Equal(PublishView.FailedText, window.PublishPane.ResultText);
                Assert.False(window.PublishPane.CanReveal);
                Assert.False(File.Exists(Path.Combine(_scratch, "bare.zip")));
                window.Close();
            }
            finally
            {
                HostServices.Current = previous;
            }
        });
}
