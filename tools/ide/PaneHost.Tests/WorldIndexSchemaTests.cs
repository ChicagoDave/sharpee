// The world-index schema gate (#657), against the analyzer's real output.
//
// The accepted document is what `sharpee world-index` prints for a test story, run with the
// in-repo CLI. The refused ones are that same document with its `schema` changed or removed,
// so nothing but the stamp differs from real output.
//
// STUB JUSTIFICATION (rule 13a): none. The CLI, node and the story are the real ones.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using System.Text.Json;
using System.Text.Json.Nodes;
using PaneHost.Hosting;
using PaneHost.Shell;

namespace PaneHost.Tests;

public sealed class WorldIndexSchemaTests
{
    /// <summary>lodge's world index, as the real analyzer prints it from lodge's real IR.</summary>
    private static async Task<JsonObject> LodgeWorldIndexAsync()
    {
        var folder = Path.Combine(RepoPaths.RepoRoot, "test-stories", "lodge");
        var cli = Path.Combine(RepoPaths.RepoRoot, "packages", "devkit", "dist", "cli.js");
        var ir = Path.Combine(Directory.CreateTempSubdirectory("panehost-world-index-").FullName, "lodge.ir.json");
        var compose = new System.Text.StringBuilder();
        await new NativeHostServices(null).RunAsync(RepoPaths.Node,
            new[] { cli, "compose", Path.Combine(folder, "lodge.story"), "--json" }, folder,
            line => compose.AppendLine(line), _ => { }, CancellationToken.None);
        await File.WriteAllTextAsync(ir, JsonNode.Parse(compose.ToString())!["ir"]!.ToJsonString());

        var stdout = new System.Text.StringBuilder();
        var stderr = new List<string>();
        var exit = await new NativeHostServices(null).RunAsync(RepoPaths.Node,
            new[] { cli, "world-index", ir }, folder,
            line => stdout.AppendLine(line), stderr.Add, CancellationToken.None);
        Directory.Delete(Path.GetDirectoryName(ir)!, recursive: true);
        Assert.True(exit == 0, $"world-index exited {exit}: {string.Join('\n', stderr)}");
        return JsonNode.Parse(stdout.ToString())!.AsObject();
    }

    private static JsonElement Root(JsonObject document) =>
        JsonDocument.Parse(document.ToJsonString()).RootElement;

    [Fact]
    public async Task the_analyzers_real_document_passes_the_gate()
    {
        var document = await LodgeWorldIndexAsync();

        Assert.Equal(WorldIndexSchema.Current, (string?)document["schema"]);
        WorldIndexSchema.Require(Root(document));
    }

    [Fact]
    public async Task a_document_of_another_schema_is_refused_naming_both()
    {
        var document = await LodgeWorldIndexAsync();
        document["schema"] = "world-index/3";

        var refusal = Assert.Throws<WorldIndexSchemaException>(() => WorldIndexSchema.Require(Root(document)));
        Assert.Equal("world-index/3", refusal.Found);
        Assert.Equal("The analyzer speaks world-index/3; this version of Chord Writer reads world-index/4. "
                     + "Update one to match the other.", refusal.Message);
    }

    [Fact]
    public async Task a_document_with_no_schema_is_refused()
    {
        var document = await LodgeWorldIndexAsync();
        document.Remove("schema");

        var refusal = Assert.Throws<WorldIndexSchemaException>(() => WorldIndexSchema.Require(Root(document)));
        Assert.Null(refusal.Found);
        Assert.Contains("names no schema", refusal.Message);
    }

    [Fact]
    public void the_gate_reads_the_schema_the_swift_head_reads()
    {
        // The two heads hand-bump the same constant; a bump in one and not the other fails here.
        var swift = File.ReadAllText(Path.Combine(RepoPaths.RepoRoot,
            "tools", "ide", "SharpeeIDE", "World", "WorldIndexDocument.swift"));
        Assert.Contains($"let worldIndexSchema = \"{WorldIndexSchema.Current}\"", swift);
    }
}
