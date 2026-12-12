// ADR-360 D8's room lens in the Index (ADR-411 plan, ruling R-11): each room's row says
// where its heading and description come from, and a room with no description is marked.
//
// Real path (rule 13a): the in-repo devkit CLI's `compose --json` (packages/devkit/dist/cli.js)
// compiles the sixteen-room maze fixture (packages/chord/tests/fixtures/maze-sixteen.story)
// and a one-room story with no prose, spawned through NativeHostServices under `node`, and
// StoryIndex.Read reads the IR it printed. No hand-built IR: the lens is read off the
// fields the analyzer wrote. The wording is pinned against the retired head's
// SharpeeIDETests/RoomTextSourceRealPathTests.swift, so the lens reads as it did there.
//
// The wording cases at the end build a RoomLens directly. They need no IR: they pin the
// sentence for each pair of sources, including the pairs the two stories do not produce.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using System.Text.Json.Nodes;
using PaneHost.Hosting;
using PaneHost.Protocol;
using PaneHost.Shell;

namespace PaneHost.Tests;

public sealed class IndexRoomLensRealPathTests : IDisposable
{
    private readonly string _scratch = Path.Combine(Path.GetTempPath(), "panehost-room-lens-" + Guid.NewGuid().ToString("N"));

    public IndexRoomLensRealPathTests() => Directory.CreateDirectory(_scratch);

    public void Dispose()
    {
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    /// <summary>A one-room story whose room has no heading block and no description.</summary>
    private const string BareStory =
        "story\n  title: Probe\n  authors:\n    Tests\n  id: probe\n  story-version: 1.0.0\n"
        + "  ifid: 5A2E4B77-1C3D-4E5F-8A9B-0C1D2E3F4A5B\n\n"
        + "create the Lab\n  a room\n\n"
        + "create Alex\n  a person\n  playable\n  starts in the Lab\n\n  You.\n\n"
        + "before the game starts\n  change the player to Alex\nend before\n";

    /// <summary>Composes a story with the real in-repo CLI and returns the IR it printed.</summary>
    private static async Task<JsonNode> ComposeIrAsync(string story)
    {
        Assert.True(File.Exists(story), $"the story is missing at {story}");
        var cli = Path.Combine(RepoPaths.RepoRoot, "packages", "devkit", "dist", "cli.js");
        var stdout = new System.Text.StringBuilder();
        var stderr = new List<string>();
        await new NativeHostServices(null).RunAsync(RepoPaths.Node,
            new[] { cli, "compose", story, "--json" }, Path.GetDirectoryName(story)!,
            line => stdout.AppendLine(line), stderr.Add, CancellationToken.None);
        var ir = JsonNode.Parse(stdout.ToString())?["ir"];
        Assert.True(ir is not null, "compose printed no IR: " + string.Join('\n', stderr));
        return ir!;
    }

    /// <summary>The Index's Rooms rows for an IR, by title.</summary>
    private static IReadOnlyDictionary<string, IndexRow> RoomRows(JsonNode ir)
    {
        var index = StoryIndex.Read(ir.ToJsonString());
        Assert.NotNull(index);
        return Assert.Single(index!.Sections, s => s.Kind == IndexSectionKind.Rooms).Rows.ToDictionary(r => r.Title);
    }

    /// <summary>Composes a story with the real in-repo CLI and returns the Index's Rooms rows by title.</summary>
    private static async Task<IReadOnlyDictionary<string, IndexRow>> RoomRowsAsync(string story) =>
        RoomRows(await ComposeIrAsync(story));

    private static string MazeFixture =>
        Path.Combine(RepoPaths.RepoRoot, "packages", "chord", "tests", "fixtures", "maze-sixteen.story");

    private string BareStoryFile()
    {
        var file = Path.Combine(_scratch, "bare.story");
        File.WriteAllText(file, BareStory);
        return file;
    }

    [Fact]
    public async Task a_maze_rooms_row_names_the_group_its_heading_and_description_come_from()
    {
        var rooms = await RoomRowsAsync(MazeFixture);

        Assert.Equal("heading and description from the Maze 61 … the Maze 71", rooms["Maze 61"].Detail);
        Assert.Equal("heading and description from the Maze 61 … the Maze 71", rooms["Maze 71"].Detail);
        Assert.Equal("heading and description from the Dead End 72 … the Dead End 76", rooms["Dead End 76"].Detail);
    }

    [Fact]
    public async Task a_room_that_writes_its_own_text_says_so_and_one_without_a_heading_block_names_its_name()
    {
        var rooms = await RoomRowsAsync(MazeFixture);

        Assert.Equal("own heading and description", rooms["Sphere Room 34"].Detail);
        Assert.Equal("heading from its name · own description", rooms["Room 33"].Detail);
        // Every maze room has a description, so nothing is marked.
        Assert.DoesNotContain(rooms.Values, row => row.IsWarning);
        // A room row is still a row that opens its declaration.
        Assert.All(rooms.Values, row => Assert.NotNull(row.Span));
    }

    [Fact]
    public async Task a_room_with_no_description_says_so_and_is_marked()
    {
        var rooms = await RoomRowsAsync(BareStoryFile());

        var lab = rooms["Lab"];
        Assert.Equal("heading from its name · no description", lab.Detail);
        Assert.True(lab.IsWarning);
    }

    [Fact]
    public async Task the_index_pane_carries_the_mark_onto_the_row_it_draws()
    {
        var bare = await RoomRowsAsync(BareStoryFile());
        var maze = await RoomRowsAsync(MazeFixture);

        await HeadlessShell.RunAsync(() =>
        {
            var pane = new IndexPaneView();
            pane.Load(new StoryIndexDocument("Probe", "probe", "1.0.0", Array.Empty<string>(),
                new[] { new IndexSection(IndexSectionKind.Rooms, new[] { bare["Lab"], maze["Maze 61"] }) }));

            Assert.Equal(2, pane.RowCount);
            var lab = Assert.Single(pane.Rows, r => r.Label == "Lab");
            Assert.True(lab.IsWarning);
            Assert.Equal("heading from its name · no description", lab.Detail);
            var maze61 = Assert.Single(pane.Rows, r => r.Label == "Maze 61");
            Assert.False(maze61.IsWarning);
            return Task.CompletedTask;
        });
    }

    [Fact]
    public async Task things_people_and_regions_carry_no_lens()
    {
        // The maze fixture's region and person: the IR writes the two fields on rooms only,
        // and a row without them reads as it did before the lens.
        var ir = StoryIndex.Decode((await ComposeIrAsync(MazeFixture)).ToJsonString());
        Assert.NotNull(ir);

        var notRooms = ir!.Entities!.Where(e => e.Kinds.All(k => k.Name != "room")).ToArray();
        Assert.NotEmpty(notRooms);
        Assert.All(notRooms, entity => Assert.Null(StoryIndex.RoomLensOf(entity)));
        Assert.All(ir.Entities!.Where(e => e.Kinds.Any(k => k.Name == "room")),
            entity => Assert.NotNull(StoryIndex.RoomLensOf(entity)));

        // And in the rows: every room row carries a lens phrase, and no other row does.
        var index = StoryIndex.Read(ir);
        static bool SaysWhereTextComesFrom(IndexRow row) =>
            row.Detail is { } detail && (detail.Contains("heading") || detail.Contains("description"));
        Assert.All(index.Sections.Single(s => s.Kind == IndexSectionKind.Rooms).Rows,
            row => Assert.True(SaysWhereTextComesFrom(row), $"{row.Title} carries no lens: {row.Detail}"));
        var others = index.Sections.Where(s => s.Kind != IndexSectionKind.Rooms).SelectMany(s => s.Rows).ToArray();
        Assert.NotEmpty(others);
        Assert.DoesNotContain(others, SaysWhereTextComesFrom);
        Assert.DoesNotContain(others, row => row.IsWarning);
    }

    [Fact]
    public async Task a_room_that_is_also_another_kind_reads_its_kind_and_then_its_lens()
    {
        // The compiler's own IR for the bare story, with one field changed: the Lab is given
        // a second kind, as a room that is also something else carries. No test story has
        // such a room, and the rest of the IR is what the build wrote.
        var ir = await ComposeIrAsync(BareStoryFile());
        var lab = ir["entities"]!.AsArray().Single(e => e!["id"]!.GetValue<string>() == "lab")!;
        var second = lab["kinds"]![0]!.DeepClone();
        second["name"] = "container";
        lab["kinds"]!.AsArray().Add(second);

        var row = RoomRows(ir)["Lab"];

        Assert.Equal("container · heading from its name · no description", row.Detail);
        Assert.True(row.IsWarning);
    }

    // ── The wording, for every pair of sources ──────────────────────────────

    private static readonly RoomTextSource Own = new(ComposeStoryIRTextSourceFrom.Own, string.Empty, string.Empty);
    private static readonly RoomTextSource Nothing = new(ComposeStoryIRTextSourceFrom.None, string.Empty, string.Empty);
    private static readonly RoomTextSource Maze = new(ComposeStoryIRTextSourceFrom.Group, "the Maze 61", "the Maze 71");
    private static readonly RoomTextSource DeadEnds = new(ComposeStoryIRTextSourceFrom.Group, "the Dead End 72", "the Dead End 76");

    [Fact]
    public void the_lens_reads_each_pair_of_sources_in_one_line()
    {
        Assert.Equal("own heading and description", new RoomLens(Own, Own).Summary);
        Assert.Equal("heading and description from the Maze 61 … the Maze 71", new RoomLens(Maze, Maze).Summary);
        // Two different groups are two phrases, not one.
        Assert.Equal("heading from the Maze 61 … the Maze 71 · description from the Dead End 72 … the Dead End 76",
            new RoomLens(Maze, DeadEnds).Summary);
        Assert.Equal("own heading · description from the Maze 61 … the Maze 71", new RoomLens(Own, Maze).Summary);
        Assert.Equal("heading from the Maze 61 … the Maze 71 · own description", new RoomLens(Maze, Own).Summary);
        Assert.Equal("own heading · no description", new RoomLens(Own, Nothing).Summary);
        Assert.Equal("heading from its name · own description", new RoomLens(Nothing, Own).Summary);
        Assert.Equal("heading from its name · no description", new RoomLens(Nothing, Nothing).Summary);
    }

    [Fact]
    public void only_a_missing_description_is_marked()
    {
        Assert.True(new RoomLens(Own, Nothing).HasNoDescription);
        Assert.True(new RoomLens(Nothing, Nothing).HasNoDescription);
        Assert.True(new RoomLens(Maze, Nothing).HasNoDescription);
        // A room with no heading block is ordinary: its name is its heading.
        Assert.False(new RoomLens(Nothing, Own).HasNoDescription);
        Assert.False(new RoomLens(Own, Own).HasNoDescription);
        Assert.False(new RoomLens(Maze, Maze).HasNoDescription);
    }
}
