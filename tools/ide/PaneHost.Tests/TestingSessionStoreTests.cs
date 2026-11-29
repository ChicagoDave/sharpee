// Tests for the testing pane's view-state sidecar (#586) and its place in the boot session.
//
// STUB JUSTIFICATION (rule 13a): none. The store writes real files in a scratch directory
// passed as PathFor's base, so the author's own Application Support is never touched.
// Not covered here: ShellWindow's route from a `testingSurface` post to UpdateViewState,
// which needs a headless Avalonia harness this suite does not have (the same gap as the
// Phase 4 post-to-document route).
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using System.Text.Json.Nodes;
using PaneHost.Shell;

namespace PaneHost.Tests;

public sealed class TestingSessionStoreTests : IDisposable
{
    private readonly string _scratch = Directory.CreateTempSubdirectory("panehost-sidecar-").FullName;

    public void Dispose() => Directory.Delete(_scratch, recursive: true);

    private string PathFor(string id, string root) => TestingSessionStore.PathFor(id, root, _scratch);

    /// <summary>A view as the surface posts it, with the D11 last run inside.</summary>
    private static JsonObject View() => JsonNode.Parse("""
        {"active":"ldgmain1","dialogs":[],"collapsed":["Grounds"],
         "lastRun":{"build":"abc123","tree":"t1","verdict":"pass"}}
        """)!.AsObject();

    [Fact]
    public void an_update_writes_the_view_under_version_3_and_a_fresh_store_reads_it_back()
    {
        var path = PathFor("lodge", "/stories/lodge");
        new TestingSessionStore(path).UpdateViewState(View());

        var file = JsonNode.Parse(File.ReadAllText(path))!;
        Assert.Equal(3, (int)file["version"]!);
        Assert.True(JsonNode.DeepEquals(View(), file["view"]));

        var reopened = new TestingSessionStore(path);
        Assert.True(reopened.Load());
        Assert.True(JsonNode.DeepEquals(View(), reopened.ViewState));
        Assert.Equal("abc123", (string?)reopened.ViewState!["lastRun"]!["build"]);
    }

    [Fact]
    public void a_second_update_replaces_the_first_and_leaves_no_temporary_file()
    {
        var path = PathFor("lodge", "/stories/lodge");
        var store = new TestingSessionStore(path);
        store.UpdateViewState(View());
        var second = View();
        second["active"] = "ldgfork2";
        store.UpdateViewState(second);

        var reopened = new TestingSessionStore(path);
        reopened.Load();
        Assert.Equal("ldgfork2", (string?)reopened.ViewState!["active"]);
        Assert.False(File.Exists(path + ".tmp"));
    }

    [Fact]
    public void the_store_keeps_a_copy_not_the_posted_object()
    {
        var store = new TestingSessionStore(PathFor("lodge", "/stories/lodge"));
        var posted = View();
        store.UpdateViewState(posted);
        posted["active"] = "changed-after-the-post";

        Assert.Equal("ldgmain1", (string?)store.ViewState!["active"]);
    }

    [Fact]
    public void a_missing_file_loads_nothing()
    {
        var store = new TestingSessionStore(PathFor("lodge", "/stories/lodge"));

        Assert.False(store.Load());
        Assert.Null(store.ViewState);
    }

    [Theory]
    [InlineData("{ not json")]
    [InlineData("""{"version":2,"view":{"active":"old"}}""")]
    [InlineData("""{"view":{"active":"unversioned"}}""")]
    [InlineData("[1,2,3]")]
    public void a_corrupt_or_other_version_file_is_discarded(string contents)
    {
        var path = PathFor("lodge", "/stories/lodge");
        Directory.CreateDirectory(Path.GetDirectoryName(path)!);
        File.WriteAllText(path, contents);
        var store = new TestingSessionStore(path);

        Assert.False(store.Load());
        Assert.Null(store.ViewState);
    }

    [Fact]
    public void a_failed_write_is_swallowed_and_leaves_the_previous_file()
    {
        var path = PathFor("lodge", "/stories/lodge");
        var store = new TestingSessionStore(path);
        store.UpdateViewState(View());
        var before = File.ReadAllText(path);
        // A directory where the temporary file must go makes the write fail.
        Directory.CreateDirectory(path + ".tmp");

        var changed = View();
        changed["active"] = "never-written";
        store.UpdateViewState(changed);

        Assert.Equal(before, File.ReadAllText(path));
    }

    [Fact]
    public void the_path_is_keyed_by_story_id_and_project_root()
    {
        var lodge = PathFor("lodge", "/stories/lodge");

        Assert.Equal(Path.Combine(_scratch, "testing-sessions"), Path.GetDirectoryName(lodge));
        Assert.Matches(@"^lodge-[0-9a-f]{8}\.json$", Path.GetFileName(lodge));
        Assert.Equal(lodge, PathFor("lodge", "/stories/lodge/"));
        Assert.NotEqual(lodge, PathFor("lodge", "/elsewhere/lodge"));
        Assert.NotEqual(lodge, PathFor("ferry", "/stories/lodge"));
    }

    [Fact]
    public void a_blank_path_is_refused()
    {
        Assert.Throws<ArgumentException>(() => new TestingSessionStore(" "));
    }

    [Fact]
    public void a_state_post_yields_its_view_snapshot()
    {
        var view = TestingSurfacePosts.ReadViewState("""{"state":{"active":"ldgmain1","dialogs":[]}}""");

        Assert.NotNull(view);
        Assert.Equal("ldgmain1", (string?)view!["active"]);
    }

    [Theory]
    [InlineData("""{"run":true}""")]
    [InlineData("""{"tree":{"written":{"ldgmain1.json":"{}"},"removed":[]}}""")]
    [InlineData("""{"lock":{"args":["claim","--json"]}}""")]
    [InlineData("""{"openSource":{"file":"lodge.story","line":3}}""")]
    [InlineData("""{"applyFix":{"edits":[]}}""")]
    [InlineData("""{"forkBoot":true}""")]
    [InlineData("""{"state":"not an object"}""")]
    [InlineData("""[{"state":{}}]""")]
    [InlineData("{ not json")]
    public void no_other_post_reaches_the_sidecar(string body)
    {
        Assert.Null(TestingSurfacePosts.ReadViewState(body));
    }

    [Fact]
    public void the_boot_session_carries_the_sidecars_view_and_omits_it_when_there_is_none()
    {
        var store = new TestingSessionStore(PathFor("lodge", "/stories/lodge"));
        store.UpdateViewState(View());
        var reopened = new TestingSessionStore(store.FilePath);
        reopened.Load();

        var session = TestingSession.Build("lodge", null, "abc123", reopened.ViewState);
        Assert.True(JsonNode.DeepEquals(View(), session["view"]));
        Assert.Equal("abc123", (string?)session["build"]);

        var fresh = TestingSession.Build("lodge", null, "abc123");
        Assert.False(fresh.ContainsKey("view"));
    }
}
