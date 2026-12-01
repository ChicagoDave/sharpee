// Game Errors' three pure parts: the source-map decoder, the error translator, and the
// symbolicator that joins them. Ported from SharpeeIDETests/SourceMapTests.swift,
// SharpeeErrorTranslatorTests.swift and PlayErrorSymbolicatorTests.swift, case for case and
// value for value, plus the WebView2 (V8) frame shapes this head meets on Windows and the
// real decoder run against a map the vendored toolchain's own build wrote.
//
// Public interface: xunit test classes, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using PaneHost.Hosting;
using PaneHost.Shell;

namespace PaneHost.Tests;

public sealed class SourceMapTests
{
    // sources ["a.ts"]; mappings "AAAA,CACA;AAAA":
    //   generated line 1: col 0 → (a.ts, line 0, col 0); col 1 → (a.ts, line 1, col 0)
    //   generated line 2: col 0 → (a.ts, line 1, col 0)
    private static SourceMap Map() =>
        SourceMap.Parse("{\"version\":3,\"sources\":[\"a.ts\"],\"names\":[],\"mappings\":\"AAAA,CACA;AAAA\"}")!;

    [Fact]
    public void the_first_segment_maps_to_line_one()
    {
        var position = Map().OriginalPosition(1, 0);
        Assert.Equal(new SourceMapPosition("a.ts", 1, 0), position);
    }

    [Fact]
    public void a_column_takes_the_largest_segment_at_or_before_it()
    {
        Assert.Equal(2, Map().OriginalPosition(1, 5)?.Line);
    }

    [Fact]
    public void the_original_line_carries_across_generated_lines()
    {
        Assert.Equal(new SourceMapPosition("a.ts", 2, 0), Map().OriginalPosition(2, 0));
    }

    [Fact]
    public void a_line_out_of_range_maps_nowhere()
    {
        Assert.Null(Map().OriginalPosition(99, 0));
        Assert.Null(Map().OriginalPosition(0, 0));
    }

    [Fact]
    public void text_that_is_not_a_map_does_not_parse()
    {
        Assert.Null(SourceMap.Parse("not a map"));
        Assert.Null(SourceMap.Parse("{\"version\":3,\"sources\":[\"a.ts\"]}"));
        Assert.Null(SourceMap.Parse("{\"version\":3,\"mappings\":\"AAAA\"}"));
    }

    [Fact]
    public void a_segment_with_no_source_ends_the_mapping_before_it()
    {
        // "AAAA,K,CACA": col 0 → line 1; col 5 starts an unmapped run; col 6 → line 2.
        var map = SourceMap.Parse("{\"version\":3,\"sources\":[\"a.ts\"],\"names\":[],\"mappings\":\"AAAA,K,CACA\"}")!;
        Assert.Equal(1, map.OriginalPosition(1, 4)?.Line);
        Assert.Null(map.OriginalPosition(1, 5));
        Assert.Equal(2, map.OriginalPosition(1, 6)?.Line);
    }

    [Fact]
    public void a_negative_delta_decodes()
    {
        // "AAEA,CADA": segment 1 → original line 2; segment 2 → 2 - 1 = 1.
        var map = SourceMap.Parse("{\"version\":3,\"sources\":[\"x.ts\"],\"names\":[],\"mappings\":\"AAEA,CADA\"}")!;
        Assert.Equal(3, map.OriginalPosition(1, 0)?.Line);
        Assert.Equal(2, map.OriginalPosition(1, 5)?.Line);
    }
}

public sealed class SharpeeErrorTranslatorTests
{
    [Fact]
    public void a_missing_world_method_is_named_and_given_its_fix()
    {
        var t = SharpeeErrorTranslator.Translate("Unhandled rejection: world.getLastCreatedEntityId is not a function");
        Assert.Equal("The world has no getLastCreatedEntityId method", t.Title);
        Assert.Contains("world model", t.Explanation);
        Assert.Contains("createSceneryItem", t.Fix);
        Assert.Equal("Unhandled rejection: world.getLastCreatedEntityId is not a function", t.Raw);
    }

    [Fact]
    public void any_other_missing_function_is_named_by_its_last_part()
    {
        var t = SharpeeErrorTranslator.Translate("TypeError: foo.bar is not a function");
        Assert.Equal("bar is not a function", t.Title);
        Assert.NotNull(t.Fix);
        Assert.Equal("TypeError: foo.bar is not a function", t.Raw);
    }

    [Fact]
    public void reading_a_property_of_undefined_names_the_property()
    {
        var t = SharpeeErrorTranslator.Translate("Cannot read properties of undefined (reading 'id')");
        Assert.Equal("Something was undefined when reading ‘id’", t.Title);
        Assert.NotNull(t.Fix);
    }

    [Fact]
    public void webkits_wording_for_the_same_error_reads_the_same()
    {
        var t = SharpeeErrorTranslator.Translate("undefined is not an object (evaluating 'entity.id')");
        Assert.Equal("Something was undefined when reading ‘id’", t.Title);
    }

    [Fact]
    public void an_undefined_name_is_named()
    {
        var t = SharpeeErrorTranslator.Translate("RoomIds is not defined");
        Assert.Equal("RoomIds isn’t defined", t.Title);
        Assert.NotNull(t.Fix);
    }

    [Fact]
    public void an_unknown_error_keeps_its_own_words()
    {
        var t = SharpeeErrorTranslator.Translate("Something completely unexpected happened");
        Assert.Equal("Something completely unexpected happened", t.Title);
        Assert.Null(t.Explanation);
        Assert.Null(t.Fix);
        Assert.Equal("Something completely unexpected happened", t.Raw);
    }

    [Fact]
    public void the_prefixes_come_off_the_title_but_stay_in_the_raw()
    {
        var t = SharpeeErrorTranslator.Translate("Uncaught RangeError: nothing matched");
        Assert.Equal("nothing matched", t.Title);
        Assert.Equal("Uncaught RangeError: nothing matched", t.Raw);
    }
}

[Collection(AppStateCollection.Name)]
public sealed class PlayErrorSymbolicatorTests : IDisposable
{
    private readonly string _root = Path.Combine(HeadlessShell.ScratchRoot, "symbolicate-" + Guid.NewGuid().ToString("N"));
    private readonly string _bundle;

    public PlayErrorSymbolicatorTests()
    {
        PlayErrorSymbolicator.ClearCache();
        _bundle = Path.Combine(_root, "dist", "web", "foo");
        Directory.CreateDirectory(_bundle);
        // sources[0] resolves, relative to the bundle, to <root>/stories/foo/src/bar.ts;
        // "AAAA" maps generated (1, 0) to its line 1, column 0.
        File.WriteAllText(Path.Combine(_bundle, "game.js.map"),
            "{\"version\":3,\"sources\":[\"../../../stories/foo/src/bar.ts\"],\"names\":[],\"mappings\":\"AAAA\"}");
    }

    public void Dispose()
    {
        PlayErrorSymbolicator.ClearCache();
        try { Directory.Delete(_root, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    private string Bar => Path.GetFullPath(Path.Combine(_root, "stories", "foo", "src", "bar.ts"));

    [Fact]
    public void the_message_is_kept_and_a_bundle_frame_resolves_into_the_story()
    {
        var error = PlayErrorSymbolicator.Symbolicate(
            "Unhandled rejection: boom\ncreateObjects@sharpee-play://app/game.js:1:0", _bundle);

        Assert.Equal("Unhandled rejection: boom", error.Message);
        var frame = Assert.Single(error.Frames);
        Assert.Equal("createObjects", frame.Function);
        Assert.Equal(new SourceLocation(Bar, 1, 0), frame.Location);
        Assert.Equal("createObjects — bar.ts:1", frame.Display);
        Assert.Equal(frame.Location, error.PrimaryLocation);
    }

    [Fact]
    public void a_frame_outside_the_bundle_stays_unresolved()
    {
        var error = PlayErrorSymbolicator.Symbolicate("doThing@sharpee-play://app/other.js:5:5", _bundle);
        var frame = Assert.Single(error.Frames);
        Assert.Null(frame.Location);
        Assert.Equal("doThing@sharpee-play://app/other.js:5:5", frame.Display);
        Assert.Null(error.PrimaryLocation);
    }

    [Fact]
    public void with_no_map_every_frame_is_still_listed_unresolved()
    {
        var empty = Path.Combine(_bundle, "nomap");
        Directory.CreateDirectory(empty);
        var error = PlayErrorSymbolicator.Symbolicate("createObjects@sharpee-play://app/game.js:1:0", empty);
        Assert.Null(Assert.Single(error.Frames).Location);
    }

    [Fact]
    public void a_stack_with_no_message_line_gets_the_default_message()
    {
        var error = PlayErrorSymbolicator.Symbolicate("gj@sharpee-play://app/game.js:1:0", _bundle);
        Assert.Equal(PlayErrorSymbolicator.DefaultMessage, error.Message);
        Assert.Equal("Play runtime error", error.Translation.Title);
    }

    [Fact]
    public void webview2s_frames_parse_and_resolve_with_their_one_based_columns()
    {
        // V8 counts columns from 1; column 1 is the map's column 0.
        var error = PlayErrorSymbolicator.Symbolicate(
            "TypeError: x is not a function\n    at createObjects (http://127.0.0.1:5000/t/sharpee-play/game.js:1:1)\n    at http://127.0.0.1:5000/t/sharpee-play/game.js:1:1",
            _bundle);

        Assert.Equal("TypeError: x is not a function", error.Message);
        Assert.Equal(2, error.Frames.Count);
        Assert.Equal("createObjects", error.Frames[0].Function);
        Assert.Equal(new SourceLocation(Bar, 1, 0), error.Frames[0].Location);
        Assert.Equal(string.Empty, error.Frames[1].Function);
        Assert.Equal("(anonymous) — bar.ts:1", error.Frames[1].Display);
        Assert.Equal("x is not a function", error.Translation.Title);
    }

    [Fact]
    public void the_translation_reads_the_primary_frames_source_line()
    {
        Directory.CreateDirectory(Path.GetDirectoryName(Bar)!);
        File.WriteAllText(Bar, "  world.getLastCreatedEntityId();\n");
        var error = PlayErrorSymbolicator.Symbolicate(
            "world.getLastCreatedEntityId is not a function\nbuild@sharpee-play://app/game.js:1:0", _bundle);
        Assert.Equal("The world has no getLastCreatedEntityId method", error.Translation.Title);
        Assert.Equal(new SourceLocation(Bar, 1, 0), error.PrimaryLocation);
    }

    [Fact]
    public void an_unsymbolicated_error_is_its_text_translated()
    {
        var error = PlayErrorSymbolicator.Unsymbolicated("RoomIds is not defined");
        Assert.Equal("RoomIds is not defined", error.Message);
        Assert.Empty(error.Frames);
        Assert.Equal("RoomIds isn’t defined", error.Translation.Title);
    }
}

/// <summary>
/// The decoder against a real map and an independent decoder: the vendored toolchain builds
/// a scratch copy of lodge, about a thousand positions are sampled across its game.js, and
/// for each one this decoder's answer must equal Node's own source-map decoder
/// (<c>node:module</c>'s <c>SourceMap.findEntry</c>, in the vendored Node). No fixture stands
/// in for the toolchain's output, and the oracle is not this code.
/// </summary>
/// <remarks>
/// The two differ by design in one place: Node answers every position with the nearest
/// earlier entry, even one on a previous line, where this decoder (and the macOS head's)
/// answers nothing for a column before a line's first segment. So a position is compared
/// only where Node's entry is on the sampled line; elsewhere this decoder must answer null.
/// </remarks>
[Collection(AppStateCollection.Name)]
public sealed class SourceMapRealPathTests : IDisposable
{
    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "sourcemap-" + Guid.NewGuid().ToString("N"));

    public void Dispose()
    {
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    /// <summary>Node's script: reads the map and the samples, prints one findEntry answer per sample.</summary>
    private const string NodeOracle = @"
const fs = require('fs');
const { SourceMap } = require('node:module');
const [mapPath, samplesPath] = process.argv.slice(2);
const map = new SourceMap(JSON.parse(fs.readFileSync(mapPath, 'utf8')));
const samples = JSON.parse(fs.readFileSync(samplesPath, 'utf8'));
process.stdout.write(JSON.stringify(samples.map(([line, column]) => map.findEntry(line - 1, column))));
";

    [Fact]
    public async Task a_real_builds_map_decodes_as_nodes_own_decoder_does()
    {
        var folder = Path.Combine(_scratch, "lodge");
        Directory.CreateDirectory(folder);
        var story = Path.Combine(folder, "lodge.story");
        File.Copy(Path.Combine(RepoPaths.RepoRoot, "test-stories", "lodge", "lodge.story"), story);

        var host = new NativeHostServices(CapabilityPaths.ToolchainRoot);
        var stderr = new List<string>();
        var exit = await host.RunAsync(host.ToolchainShim!, new[] { "build", story }, folder,
            _ => { }, stderr.Add, CancellationToken.None);
        Assert.True(exit == 0, $"build exited {exit}: " + string.Join('\n', stderr));

        var bundle = StoryProject.Resolve(story)!.WebBundle!;
        var mapPath = Path.Combine(bundle, "game.js.map");
        var map = SourceMap.Parse(await File.ReadAllTextAsync(mapPath));
        Assert.NotNull(map);
        Assert.NotEmpty(map!.Sources);

        // A bundle can be a handful of very long lines, so the sample walks columns as well
        // as lines: about a thousand positions spread evenly over the whole generated text.
        var generated = (await File.ReadAllTextAsync(Path.Combine(bundle, "game.js"))).Split('\n');
        var stride = Math.Max(1, generated.Sum(l => l.Length + 1) / 1000);
        var samples = new List<int[]>();
        for (var line = 1; line <= generated.Length; line++)
            for (var column = 0; column <= generated[line - 1].Length; column += stride)
                samples.Add(new[] { line, column });

        var samplesPath = Path.Combine(_scratch, "samples.json");
        await File.WriteAllTextAsync(samplesPath, System.Text.Json.JsonSerializer.Serialize(samples));
        var scriptPath = Path.Combine(_scratch, "oracle.js");
        await File.WriteAllTextAsync(scriptPath, NodeOracle);
        var node = Path.Combine(CapabilityPaths.ToolchainRoot, "node", "bin", CapabilityPaths.NodeLeaf);
        var output = new System.Text.StringBuilder();
        var nodeErrors = new List<string>();
        var nodeExit = await host.RunAsync(node, new[] { scriptPath, mapPath, samplesPath }, _scratch,
            line => output.Append(line), nodeErrors.Add, CancellationToken.None);
        Assert.True(nodeExit == 0, $"node exited {nodeExit}: " + string.Join('\n', nodeErrors));
        var answers = System.Text.Json.Nodes.JsonNode.Parse(output.ToString())!.AsArray();
        Assert.Equal(samples.Count, answers.Count);

        int compared = 0, nullWhereNodeReachedBack = 0;
        for (var i = 0; i < samples.Count; i++)
        {
            var (line, column) = (samples[i][0], samples[i][1]);
            var mine = map.OriginalPosition(line, column);
            var entry = answers[i] as System.Text.Json.Nodes.JsonObject;
            var sameLine = entry?["generatedLine"] is { } generatedLine && (int)generatedLine == line - 1
                           && entry["originalSource"] is not null;
            if (!sameLine)
            {
                Assert.True(mine is null, $"({line}, {column}): Node answered {entry?.ToJsonString() ?? "null"}, this decoder {mine}");
                nullWhereNodeReachedBack++;
                continue;
            }
            Assert.True(mine is not null, $"({line}, {column}): Node answered {entry!.ToJsonString()}, this decoder nothing");
            Assert.Equal((string)entry!["originalSource"]!, mine!.Value.Source);
            Assert.Equal((int)entry["originalLine"]! + 1, mine.Value.Line);
            Assert.Equal((int)entry["originalColumn"]!, mine.Value.Column);
            compared++;
        }
        Assert.True(compared > 500, $"only {compared} of {samples.Count} positions were compared ({nullWhereNodeReachedBack} had no same-line entry)");
    }
}
