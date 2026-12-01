// The generated C# protocol types against real `sharpee compose --json` output (#662 item 3).
//
// ProtocolTypeTests decodes hand-written payloads. These cases run the in-repo CLI
// (packages/devkit/dist/cli.js under RepoPaths.Node) on the test stories and on a story with
// errors, and decode what it printed through ComposeJsonPayload. A wire field renamed or dropped
// TS-side that the generated types still mark `required` throws here, and every decoded value is
// compared with the same field read from the raw JSON by its key, so a [JsonPropertyName]
// mapping that reads the wrong key fails too.
//
// STUB JUSTIFICATION (rule 13a): none. The CLI, node and the stories are the real ones; the
// error story is written to a scratch folder because no test story is meant to fail.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head.

using System.Text.Json;
using System.Text.Json.Nodes;
using PaneHost.Hosting;
using PaneHost.Protocol;

namespace PaneHost.Tests;

public sealed class ProtocolRealPathTests
{
    private static readonly string Cli = Path.Combine(RepoPaths.RepoRoot, "packages", "devkit", "dist", "cli.js");

    /// <summary>Runs `compose &lt;story&gt; --json` with the real CLI and returns what it printed on stdout.</summary>
    private static async Task<string> ComposeJsonAsync(string story)
    {
        Assert.True(File.Exists(Cli), $"the devkit CLI is not built at {Cli}");
        var stdout = new System.Text.StringBuilder();
        var stderr = new List<string>();
        await new NativeHostServices(null).RunAsync(RepoPaths.Node,
            new[] { Cli, "compose", story, "--json" }, Path.GetDirectoryName(story),
            line => stdout.AppendLine(line), stderr.Add, CancellationToken.None);
        Assert.True(stdout.Length > 0, "compose printed nothing: " + string.Join('\n', stderr));
        return stdout.ToString();
    }

    [Theory]
    [InlineData("bazaar")]
    [InlineData("ferry")]
    [InlineData("lodge")]
    [InlineData("orchard")]
    [InlineData("quay")]
    [InlineData("refectory")]
    [InlineData("scullery")]
    public async Task a_test_storys_real_compose_payload_decodes_through_the_generated_types(string id)
    {
        var story = Path.Combine(RepoPaths.RepoRoot, "test-stories", id, id + ".story");
        Assert.True(File.Exists(story), $"test story {id} is missing at {story}");
        var json = await ComposeJsonAsync(story);

        var payload = JsonSerializer.Deserialize<ComposeJsonPayload>(json)
            ?? throw new InvalidOperationException("decoded null");
        var raw = JsonNode.Parse(json)!;

        Assert.Equal(2, payload.SchemaVersion);
        Assert.DoesNotContain(payload.Diagnostics, d => d.Severity == ComposeSeverity.Error);
        var ir = Assert.IsType<ComposeStoryIR>(payload.Ir);
        var rawIr = raw["ir"]!;

        Assert.Equal((string)rawIr["format"]!, ir.Format);
        Assert.Equal((string)rawIr["languageVersion"]!, ir.LanguageVersion);
        Assert.Equal((string)rawIr["meta"]!["title"]!, ir.Meta.Title);
        Assert.Equal(id, ir.Meta.Fields.Id);
        Assert.NotEmpty(ir.Meta.Fields.Authors);

        var rawEntities = rawIr["entities"]!.AsArray();
        var entities = Assert.IsAssignableFrom<IReadOnlyList<ComposeStoryIREntity>>(ir.Entities);
        Assert.Equal(rawEntities.Count, entities.Count);
        for (var i = 0; i < entities.Count; i++)
        {
            Assert.Equal((string)rawEntities[i]!["id"]!, entities[i].Id);
            Assert.Equal((string)rawEntities[i]!["name"]!, entities[i].Name);
            Assert.Equal((bool)rawEntities[i]!["isPlayable"]!, entities[i].IsPlayable);
            Assert.Equal((int)rawEntities[i]!["span"]!["line"]!, entities[i].Span.Line);
        }
        Assert.Contains(entities, e => e.IsPlayable);
    }

    [Fact]
    public async Task a_failing_composes_real_diagnostics_decode_with_their_codes_and_spans()
    {
        var folder = Directory.CreateTempSubdirectory("panehost-protocol-").FullName;
        try
        {
            var story = Path.Combine(folder, "probe.story");
            await File.WriteAllTextAsync(story, string.Join('\n',
                "story", "  title: Probe", "  authors:", "    Test Story", "  id: probe", "  story-version: 0.0.1",
                "", "create the Hall", "  a room", "  north to the Attic", "", "  A bare hall.", ""));
            var json = await ComposeJsonAsync(story);

            var payload = JsonSerializer.Deserialize<ComposeJsonPayload>(json)
                ?? throw new InvalidOperationException("decoded null");

            Assert.Equal(2, payload.SchemaVersion);
            Assert.Null(payload.Ir);
            var unknown = Assert.Single(payload.Diagnostics, d => d.Code == "analysis.unknown-entity");
            Assert.Equal(ComposeSeverity.Error, unknown.Severity);
            Assert.Equal("No entity named `Attic`.", unknown.Message);
            Assert.Equal(10, unknown.Span?.Line);
            Assert.Equal(12, unknown.Span?.Column);
            Assert.Equal(10, unknown.Span?.EndLine);
            Assert.Equal(21, unknown.Span?.EndColumn);
        }
        finally
        {
            Directory.Delete(folder, recursive: true);
        }
    }
}
