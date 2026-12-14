// The story's identity (ADR-309, parity row 44): the IFID header edit, the config sidecar,
// and the save that reconciles one to the other. Ported from SharpeeIDETests/
// StoryHeaderIFIDTests.swift and StoryIdentityTests.swift, plus the window's save on the real
// editor and the real toolchain reading the identity that save wrote.
//
// Public interface: xunit test classes, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using PaneHost.Hosting;
using PaneHost.Shell;

namespace PaneHost.Tests;

public sealed class StoryHeaderIFIDTests
{
    private const string Fernhill =
        "## The Folly at Fernhill — one winter night to find the deed.\n\n" +
        "story\n" +
        "  title: The Folly at Fernhill\n" +
        "  authors: The Sharpee Project\n" +
        "  id: fernhill\n" +
        "  story-version: 0.3.0\n" +
        "  description: One cold winter night to find the deed.\n" +
        "  states: evening, midnight\n" +
        "  use state-machines\n" +
        "  use scoring\n" +
        "    rank \"Trespasser\" at 0\n\n" +
        "  on every turn while one chance in 12\n" +
        "    phrase distant-bell\n" +
        "  end on\n\n" +
        "create the Grounds\n" +
        "  a region\n\n";

    [Fact]
    public void a_hand_edited_value_is_overwritten_in_place()
    {
        const string source = "story\n  title: Harbor\n  id: harbor\n  ifid: HAND-EDITED\n  story-version: 0.1.0\n";
        var result = StoryHeaderIFID.Edit("CANON-1234", source)!.Apply(source);
        var lines = result.Split('\n');
        Assert.Equal("  ifid: CANON-1234", lines[3]);
        Assert.Equal("  story-version: 0.1.0", lines[4]);
        Assert.DoesNotContain("HAND-EDITED", result);
    }

    [Fact]
    public void a_missing_line_goes_after_id()
    {
        const string source = "story\n  title: Harbor\n  id: harbor\n  story-version: 0.1.0\n";
        Assert.Equal("story\n  title: Harbor\n  id: harbor\n  ifid: NEW-5678\n  story-version: 0.1.0\n",
            StoryHeaderIFID.Edit("NEW-5678", source)!.Apply(source));
    }

    [Fact]
    public void no_edit_when_the_header_already_reads_the_value() =>
        Assert.Null(StoryHeaderIFID.Edit("SAME-9999", "story\n  id: harbor\n  ifid: SAME-9999\n"));

    [Fact]
    public void the_edit_never_reaches_into_a_nested_block()
    {
        var result = StoryHeaderIFID.Edit("FERN-0001", Fernhill)!.Apply(Fernhill);
        var lines = result.Split('\n').ToList();
        Assert.Equal("  ifid: FERN-0001", lines[lines.IndexOf("  id: fernhill") + 1]);
        Assert.Contains("  use state-machines", result);
    }

    [Fact]
    public void read_takes_the_header_value_and_ignores_nested_fields()
    {
        Assert.Equal("READ-ME", StoryHeaderIFID.Read("story\n  id: h\n  ifid: READ-ME\n"));
        Assert.Null(StoryHeaderIFID.Read(Fernhill));
        Assert.Null(StoryHeaderIFID.Read("story\n  id: h\n  ifid:\n"));
    }

    [Fact]
    public void minted_ifids_meet_the_treaty_of_babel_shape_and_are_distinct()
    {
        var seen = new HashSet<string>();
        for (var i = 0; i < 20; i++)
        {
            var ifid = StoryHeaderIFID.Mint();
            Assert.Matches("^[A-Z0-9-]{8,63}$", ifid);
            seen.Add(ifid);
        }
        Assert.Equal(20, seen.Count);
    }
}

[Collection(AppStateCollection.Name)]
public sealed class StoryIdentityTests : IDisposable
{
    private readonly string _dir = Path.Combine(HeadlessShell.ScratchRoot, "identity-" + Guid.NewGuid().ToString("N"));

    public StoryIdentityTests()
    {
        Directory.CreateDirectory(_dir);
        ShellState.DirectoryOverride = Path.Combine(_dir, "state");
    }

    public void Dispose()
    {
        ShellState.DirectoryOverride = null;
        try { Directory.Delete(_dir, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    private static string Header(string? ifid) =>
        "story\n  title: Harbor\n  authors: T\n  id: harbor\n" + (ifid is null ? "" : $"  ifid: {ifid}\n")
        + "  story-version: 0.1.0\n\ncreate the Quay\n  a room\n\n  Salt air.\n";

    private string Story(string source, string name = "harbor.story")
    {
        var path = Path.Combine(_dir, name);
        File.WriteAllText(path, source);
        return path;
    }

    private string ConfigPath(string story) => StoryConfigStore.PathFor(story);

    private void WriteConfig(string text) => File.WriteAllText(Path.Combine(_dir, "harbor.config.json"), text);

    [Fact]
    public void the_config_is_named_by_the_storys_stem_beside_it()
    {
        // The folder is spelled with the platform's own separator: Windows hands a path back
        // with `\`, so "/s" would come back as "\s", the same folder under another spelling.
        var folder = Path.DirectorySeparatorChar + "s";
        Assert.Equal(Path.Combine(folder, "harbor.config.json"), StoryConfigStore.PathFor(Path.Combine(folder, "harbor.story")));
    }

    [Fact]
    public void an_existing_header_value_is_adopted_verbatim()
    {
        var story = Story(Header("LEGACY-NOT-A-UUID-1234"));
        var outcome = StoryIdentity.Reconcile(File.ReadAllText(story), story);

        Assert.False(outcome.SourceChanged);
        Assert.Equal(StoryIdentity.Adopted, outcome.ConfigCreated);
        Assert.Equal(new StoryConfig("LEGACY-NOT-A-UUID-1234"), StoryConfigStore.Read(ConfigPath(story)).Config);
    }

    [Fact]
    public void a_bare_story_mints_and_renders_the_line_after_id()
    {
        var story = Story(Header(null));
        var outcome = StoryIdentity.Reconcile(File.ReadAllText(story), story);

        Assert.True(outcome.SourceChanged);
        Assert.Equal(StoryIdentity.Minted, outcome.ConfigCreated);
        var minted = StoryHeaderIFID.Read(outcome.Source);
        Assert.NotNull(minted);
        Assert.Equal(minted, StoryConfigStore.Read(ConfigPath(story)).Config?.Ifid);
        var lines = outcome.Source.Split('\n').ToList();
        Assert.Equal("  ifid: " + minted, lines[lines.IndexOf("  id: harbor") + 1]);
    }

    [Fact]
    public void a_second_reconcile_changes_nothing_at_all()
    {
        var story = Story(Header(null));
        var first = StoryIdentity.Reconcile(File.ReadAllText(story), story);
        File.WriteAllText(story, first.Source);
        var configBytes = File.ReadAllText(ConfigPath(story));

        var second = StoryIdentity.Reconcile(File.ReadAllText(story), story);

        Assert.False(second.SourceChanged);
        Assert.Null(second.ConfigCreated);
        Assert.Equal(first.Source, second.Source);
        Assert.Equal(configBytes, File.ReadAllText(ConfigPath(story)));
    }

    [Fact]
    public void a_deleted_header_line_comes_back_with_the_configs_value_and_the_config_is_untouched()
    {
        var story = Story(Header(null));
        WriteConfig("{\n  \"ifid\" : \"AAAA-1111\",\n  \"version\" : 1\n}\n");
        var configBytes = File.ReadAllText(ConfigPath(story));

        var outcome = StoryIdentity.Reconcile(File.ReadAllText(story), story);

        Assert.True(outcome.SourceChanged);
        Assert.Contains("  ifid: AAAA-1111", outcome.Source);
        Assert.Equal(configBytes, File.ReadAllText(ConfigPath(story)));
    }

    [Fact]
    public void a_hand_edited_value_does_not_stick_and_other_edits_survive()
    {
        var story = Story(Header("HAND-EDITED").Replace("Salt air.", "Salt air, and gulls."));
        WriteConfig("{\n  \"ifid\" : \"BBBB-2222\",\n  \"version\" : 1\n}\n");

        var outcome = StoryIdentity.Reconcile(File.ReadAllText(story), story);

        Assert.Contains("  ifid: BBBB-2222", outcome.Source);
        Assert.DoesNotContain("HAND-EDITED", outcome.Source);
        Assert.Contains("Salt air, and gulls.", outcome.Source);
    }

    [Theory]
    [InlineData("{ not json", "not valid JSON")]
    [InlineData("[1]", "not a JSON object")]
    [InlineData("{\"version\": 99, \"ifid\": \"X\"}", "unknown version 99 (this tool reads version 1)")]
    [InlineData("{\"ifid\": \"X\"}", "unknown version none (this tool reads version 1)")]
    [InlineData("{\"version\": 1}", "carries no usable `ifid`")]
    [InlineData("{\"version\": 1, \"ifid\": \"  \"}", "carries no usable `ifid`")]
    public void a_broken_config_is_reported_untouched_and_nothing_mints(string text, string reason)
    {
        var story = Story(Header("DDDD-4444"));
        WriteConfig(text);

        var outcome = StoryIdentity.Reconcile(File.ReadAllText(story), story);

        Assert.Equal(reason, outcome.BrokenConfig);
        Assert.False(outcome.SourceChanged);
        Assert.Null(outcome.Ifid);
        Assert.Equal(text, File.ReadAllText(ConfigPath(story)));
    }

    [Fact]
    public void absent_is_distinct_from_broken()
    {
        Assert.True(StoryConfigStore.Read(Path.Combine(_dir, "none.config.json")).IsAbsent);
        WriteConfig("{\"version\": 1}");
        Assert.False(StoryConfigStore.Read(Path.Combine(_dir, "harbor.config.json")).IsAbsent);
    }

    [Fact]
    public void a_grammar_file_with_no_story_block_mints_nothing()
    {
        var grammar = Story("grammar\n  verb take\n", "verbs.story");
        var outcome = StoryIdentity.Reconcile(File.ReadAllText(grammar), grammar);
        Assert.False(outcome.SourceChanged);
        Assert.Null(outcome.ConfigCreated);
        Assert.False(File.Exists(ConfigPath(grammar)));
    }

    [Fact]
    public void the_config_is_written_byte_for_byte_as_devkit_writes_it()
    {
        // devkit's story-config.test.ts pins the same literal.
        var story = Path.Combine(_dir, "harbor.story");
        StoryConfigStore.Write(new StoryConfig("PINNED-1234"), ConfigPath(story));
        Assert.Equal("{\n  \"ifid\": \"PINNED-1234\",\n  \"version\": 1\n}\n", File.ReadAllText(ConfigPath(story)));
    }

    // ── the window's save ──────────────────────────────────────────────────

    private static (ShellWindow Window, RecordingPaneDoor Door) Window(string appData)
    {
        var door = new RecordingPaneDoor();
        var window = new ShellWindow(door, appData, runStartup: false);
        window.Show();
        return (window, door);
    }

    [Fact]
    public Task saving_a_bare_story_mints_and_the_buffer_follows_the_file_undoably() =>
        HeadlessShell.RunAsync(async () =>
        {
            var story = Story(Header(null));
            var (window, _) = Window(Path.Combine(_dir, "app-data"));
            await window.OpenProjectAsync(StoryProject.Resolve(story)!);
            window.Editor.Document.Text = window.Editor.Document.Text.Replace("Salt air.", "Salt air, and gulls.");

            await window.SaveAsync();

            var onDisk = File.ReadAllText(story);
            var minted = StoryConfigStore.Read(ConfigPath(story)).Config?.Ifid;
            Assert.NotNull(minted);
            Assert.Contains("  ifid: " + minted, onDisk);
            Assert.Contains("Salt air, and gulls.", onDisk);
            Assert.Equal(onDisk, window.Editor.Document.Text);

            // The header line went in as its own undo step: undoing it leaves the author's edit.
            window.Editor.Undo();
            Assert.DoesNotContain("ifid:", window.Editor.Document.Text);
            Assert.Contains("Salt air, and gulls.", window.Editor.Document.Text);
            window.Close();
        });

    [Fact]
    public void a_config_that_cannot_be_written_leaves_the_header_alone()
    {
        var story = Story(Header(null));
        // A directory where the config file would go: the read sees no file (absent), so a
        // mint is attempted, and the write cannot land.
        Directory.CreateDirectory(ConfigPath(story));

        var outcome = StoryIdentity.Reconcile(File.ReadAllText(story), story);

        Assert.Equal("could not write harbor.config.json", outcome.BrokenConfig);
        Assert.False(outcome.SourceChanged);
        Assert.Equal(File.ReadAllText(story), outcome.Source);
        Assert.Null(outcome.Ifid);
        Assert.False(File.Exists(ConfigPath(story)));
    }

    [Fact]
    public Task closing_a_dirty_story_reconciles_it_as_saving_does() =>
        HeadlessShell.RunAsync(async () =>
        {
            var story = Story(Header(null));
            var (window, _) = Window(Path.Combine(_dir, "app-data"));
            await window.OpenProjectAsync(StoryProject.Resolve(story)!);
            window.Editor.Document.Text = window.Editor.Document.Text.Replace("Salt air.", "Salt air, and rope.");

            await window.CloseDocumentAsync(0);

            var minted = StoryConfigStore.Read(ConfigPath(story)).Config?.Ifid;
            Assert.NotNull(minted);
            var onDisk = File.ReadAllText(story);
            Assert.Contains("  ifid: " + minted, onDisk);
            Assert.Contains("Salt air, and rope.", onDisk);
            window.Close();
        });

    [Fact]
    public Task saving_over_a_broken_config_still_saves_the_authors_text() =>
        HeadlessShell.RunAsync(async () =>
        {
            var story = Story(Header("DDDD-4444"));
            WriteConfig("{ not json");
            var (window, _) = Window(Path.Combine(_dir, "app-data"));
            await window.OpenProjectAsync(StoryProject.Resolve(story)!);
            window.Editor.Document.Text += "\ncreate the Pier\n  a room\n\n  Weathered boards.\n";

            await window.SaveAsync();

            Assert.Contains("Weathered boards.", File.ReadAllText(story));
            Assert.Equal("{ not json", File.ReadAllText(ConfigPath(story)));
            Assert.Contains("not valid JSON", window.BuildLog.Text);
            window.Close();
        });

    [Fact]
    public Task saving_a_file_that_is_not_a_story_makes_no_config() =>
        HeadlessShell.RunAsync(async () =>
        {
            var story = Story(Header("EEEE-5555"));
            var notes = Path.Combine(_dir, "notes.md");
            File.WriteAllText(notes, "# Notes\n");
            var (window, _) = Window(Path.Combine(_dir, "app-data"));
            await window.OpenProjectAsync(StoryProject.Resolve(story)!);
            await window.OpenAsync(notes);

            await window.SaveAsync();

            Assert.False(File.Exists(Path.Combine(_dir, "notes.config.json")));
            Assert.False(File.Exists(ConfigPath(story)));
            window.Close();
        });

    [Fact]
    public Task the_real_toolchain_publishes_on_the_identity_a_save_minted() =>
        HeadlessShell.RunAsync(async () =>
        {
            // Publish refuses a story with no identity (see PublishTabTests); a save in the
            // window gives it one, and the real toolchain takes that config as the story's.
            var folder = Path.Combine(_dir, "lodge");
            Directory.CreateDirectory(folder);
            var story = Path.Combine(folder, "lodge.story");
            File.Copy(Path.Combine(RepoPaths.RepoRoot, "test-stories", "lodge", "lodge.story"), story);
            var (window, _) = Window(Path.Combine(_dir, "app-data"));
            await window.OpenProjectAsync(StoryProject.Resolve(story)!);
            await window.SaveAsync();
            var minted = StoryConfigStore.Read(StoryConfigStore.PathFor(story)).Config?.Ifid;
            Assert.NotNull(minted);
            window.Close();

            var host = new NativeHostServices(CapabilityPaths.ToolchainRoot);
            var output = new List<string>();
            var zip = Path.Combine(_dir, "lodge.zip");
            var result = await new PublishController(host).PublishAsync(host.ToolchainShim!, story, zip, true,
                line => { lock (output) output.Add(line); });
            Assert.True(result.Succeeded, "publish failed:\n" + string.Join('\n', output));
            // The toolchain left the identity as the save wrote it.
            Assert.Equal(minted, StoryConfigStore.Read(StoryConfigStore.PathFor(story)).Config?.Ifid);
            Assert.Equal(minted, StoryHeaderIFID.Read(File.ReadAllText(story)));
        });
}
