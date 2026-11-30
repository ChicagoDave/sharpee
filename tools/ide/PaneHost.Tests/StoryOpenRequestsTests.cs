// Tests for the queue that carries a story the OS asked the shell to open (T-1, GH #850):
// held while the shell is starting, delivered once it is attached, and refused when the
// path is not a story.
//
// Real directories and real files, in a temp tree the test creates and removes, because
// every request resolves through StoryProject.Resolve against the filesystem. Each test
// builds its own queue rather than touching StoryOpenRequests.Shared, which the running
// app owns.
//
// Public interface: xunit test classes, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using PaneHost.Shell;

namespace PaneHost.Tests;

public sealed class StoryOpenRequestsTests : IDisposable
{
    private readonly string _root = Path.Combine(
        Path.GetTempPath(), "panehost-open-" + Guid.NewGuid().ToString("N"));

    public StoryOpenRequestsTests() => Directory.CreateDirectory(_root);

    public void Dispose()
    {
        try { Directory.Delete(_root, recursive: true); } catch { /* a leftover temp dir is not a test failure */ }
    }

    /// <summary>A folder named <paramref name="name"/> holding the given story files.</summary>
    private string Project(string name, params string[] stories)
    {
        var folder = Path.Combine(_root, name);
        Directory.CreateDirectory(folder);
        foreach (var story in stories) File.WriteAllText(Path.Combine(folder, story), "story \"x\"\n");
        return folder;
    }

    [Fact]
    public void AStoryRequestedBeforeTheShellIsReadyIsHeldUntilTaken()
    {
        var folder = Project("keeper", "keeper.story", "annex.story");
        var annex = Path.Combine(folder, "annex.story");
        var queue = new StoryOpenRequests();

        Assert.True(queue.Request(annex));
        var held = queue.TakePending();

        Assert.NotNull(held);
        Assert.Equal(Path.GetFullPath(annex), held!.StoryFile);
        Assert.Equal(Path.GetFullPath(folder), held.Folder);
        Assert.Null(queue.TakePending());
    }

    [Fact]
    public void TheLatestRequestBeforeTheShellIsReadyIsTheOneHeld()
    {
        var first = Project("first", "first.story");
        var second = Project("second", "second.story");
        var queue = new StoryOpenRequests();

        queue.Request(Path.Combine(first, "first.story"));
        queue.Request(Path.Combine(second, "second.story"));

        Assert.Equal("second", queue.TakePending()?.Id);
    }

    [Fact]
    public void ARequestAfterAttachGoesStraightToTheShellAndIsNotHeld()
    {
        var folder = Project("keeper", "keeper.story");
        var queue = new StoryOpenRequests();
        var opened = new List<StoryProject>();
        queue.Attach(opened.Add);

        Assert.True(queue.Request(Path.Combine(folder, "keeper.story")));

        Assert.Equal("keeper", Assert.Single(opened).Id);
        Assert.Null(queue.TakePending());
    }

    [Fact]
    public void APathThatIsNotAStoryIsRefusedAndNothingIsHeldOrDelivered()
    {
        var notes = Path.Combine(Project("notes"), "notes.txt");
        File.WriteAllText(notes, "x");
        var queue = new StoryOpenRequests();

        Assert.False(queue.Request(notes));
        Assert.False(queue.Request(Path.Combine(_root, "gone.story")));
        Assert.False(queue.Request(null));
        Assert.Null(queue.TakePending());

        var opened = new List<StoryProject>();
        queue.Attach(opened.Add);
        Assert.False(queue.Request(notes));
        Assert.Empty(opened);
    }

    [Fact]
    public void TheCommandLineStorySkipsSwitchesAndWhatIsNotAStory()
    {
        var story = Path.Combine(Project("keeper", "keeper.story"), "keeper.story");
        var args = new[] { "-psn_0_12345", "--light", Path.Combine(_root, "gone.story"), story };

        Assert.Equal(story, StoryOpenRequests.StoryArgument(args));
        Assert.Null(StoryOpenRequests.StoryArgument(new[] { "--app-exit-state" }));
        Assert.Null(StoryOpenRequests.StoryArgument(null));
    }
}
