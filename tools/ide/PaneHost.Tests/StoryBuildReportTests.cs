// Tests for the build panel's closing report, against the real IR of a real story.
//
// STUB JUSTIFICATION (rule 13a): none needed — StoryBuildReport owns no dependency; it is
// a pure function from IR text to report text. The IR it is fed here is what the in-repo
// `sharpee compose` emits for a story these tests write to a scratch folder, so every count
// is known by construction and none comes from a hand-written IR shape that could drift
// from the wire. (This class used to carry such a shape; it stopped decoding when the
// reader moved onto the generated types, #657.)
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using System.Text.Json.Nodes;
using PaneHost.Hosting;
using PaneHost.Shell;

namespace PaneHost.Tests;

public sealed class StoryBuildReportTests
{
    /// <summary>
    /// One of each bucket: a room in a region, a thing, a person, the playable person, an
    /// action, and two authored phrases (the action's refusal and `lamp-lit`). The room's and
    /// the lamp's descriptions lower to the dotted keys `hall.description` and
    /// `lamp.description`, which are platform ids and must not be counted.
    /// </summary>
    private const string Story = """
    story
      title: A Story
      authors:
        Ada
        Grace
      id: a-story
      story-version: 1.2.0

    create the Hall
      a room
      in the North Wing

      A plain hall.

    create the North Wing
      a region

    create a lamp
      a thing, singular
      in the Hall

      A brass lamp.

    create the Cook
      a person
      starts in the Hall

    create Wren
      a person
      playable
      starts in the Hall

    define action polishing
      grammar
        polish the target
      the target must be reachable
      default responses
        no answer:
          phrase cannot-polish

      phrases en-US
        cannot-polish:
          Polishing that does nothing.

    define phrases en-US
      lamp-lit:
        The lamp glows.

    before the game starts
      change the player to Wren

    """;

    /// <summary>The story's action block, which <see cref="NoActions"/> removes.</summary>
    private const string ActionBlock = """
    define action polishing
      grammar
        polish the target
      the target must be reachable
      default responses
        no answer:
          phrase cannot-polish

      phrases en-US
        cannot-polish:
          Polishing that does nothing.


    """;

    private static string NoActions => Story.Replace(ActionBlock, string.Empty);

    /// <summary>Composes <paramref name="source"/> with the real in-repo CLI and returns the IR it printed.</summary>
    private static async Task<string> ComposeIrAsync(string source)
    {
        var folder = Directory.CreateTempSubdirectory("panehost-build-report-").FullName;
        try
        {
            var story = Path.Combine(folder, "a-story.story");
            await File.WriteAllTextAsync(story, source);
            var cli = Path.Combine(RepoPaths.RepoRoot, "packages", "devkit", "dist", "cli.js");
            var stdout = new System.Text.StringBuilder();
            var stderr = new List<string>();
            await new NativeHostServices(null).RunAsync(RepoPaths.Node,
                new[] { cli, "compose", story, "--json" }, folder,
                line => stdout.AppendLine(line), stderr.Add, CancellationToken.None);
            var payload = JsonNode.Parse(stdout.ToString());
            var ir = payload?["ir"];
            Assert.True(ir is not null,
                "compose printed no IR: " + payload?["diagnostics"]?.ToJsonString() + string.Join('\n', stderr));
            return ir!.ToJsonString();
        }
        finally
        {
            Directory.Delete(folder, recursive: true);
        }
    }

    [Fact]
    public async Task each_entity_is_counted_once_in_the_first_bucket_it_matches()
    {
        var report = StoryBuildReport.From(await ComposeIrAsync(Story));

        Assert.NotNull(report);
        Assert.Contains("  1 room · 1 region · 1 thing" + Environment.NewLine, report);
        Assert.Contains("  2 people · 1 action · 2 phrases" + Environment.NewLine, report);
    }

    [Fact]
    public async Task a_dotted_phrase_key_is_a_platform_id_and_is_not_counted()
    {
        var ir = await ComposeIrAsync(Story);
        // Four keys are present; only `cannot-polish` and `lamp-lit` were written by an author.
        var keys = JsonNode.Parse(ir)!["phrases"]!["locales"]!["en-US"]!.AsObject().Select(p => p.Key).ToArray();
        Assert.Contains("hall.description", keys);
        Assert.Contains("lamp.description", keys);

        var report = StoryBuildReport.From(ir);

        Assert.Contains("2 phrases", report);
        Assert.DoesNotContain("4 phrases", report);
    }

    [Fact]
    public async Task a_zero_count_is_omitted_rather_than_printed()
    {
        // With no actions declared, the report must not mention actions at all.
        var report = StoryBuildReport.From(await ComposeIrAsync(NoActions));

        Assert.NotNull(report);
        Assert.Contains("1 phrase", report);
        Assert.DoesNotContain("action", report);
        Assert.DoesNotContain("0 ", report);
    }

    [Fact]
    public async Task the_byline_carries_every_author_and_the_id_with_its_version()
    {
        var report = StoryBuildReport.From(await ComposeIrAsync(Story));

        Assert.Contains("  A Story" + Environment.NewLine, report);
        Assert.Contains("  by Ada, Grace · a-story 1.2.0" + Environment.NewLine, report);
    }

    [Fact]
    public async Task a_story_with_no_authors_prints_the_id_alone()
    {
        // Chord requires an `authors:` list, so real compose output always has one; an IR whose
        // authors are all blank reaches the reader as an empty list, which is this case.
        var index = StoryIndex.Read(await ComposeIrAsync(Story));
        Assert.NotNull(index);

        var report = StoryBuildReport.From(index! with { Authors = Array.Empty<string>() });

        Assert.DoesNotContain(" by ", report);
        Assert.Contains("  a-story 1.2.0" + Environment.NewLine, report);
    }

    [Fact]
    public void an_unreadable_ir_yields_no_report_rather_than_a_throw()
    {
        // A build that succeeded did succeed; the report is a courtesy.
        Assert.Null(StoryBuildReport.From("{ this is not json"));
    }
}
