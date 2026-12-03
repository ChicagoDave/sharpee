// The Avalonia editor's lexer bridge against the Chord lexer golden corpus (#662 item 1).
//
// The editor colors from ChordLexerService, which runs tools/ide/editor-bridge's
// lexer-server.js under node. These cases build that bundle from the checkout's sources with
// its own build.mjs, start the service the way ShellWindow does (RepoPaths.Node,
// RepoPaths.EditorBridge), lex every file in packages/chord/tests/fixtures/lexer-golden, and
// compare the tokens with lexer-golden.json, the same file the TS lexer and the Swift port are
// pinned to. A bridge that drifts from packages/chord/src/lexer.ts fails here.
//
// STUB JUSTIFICATION (rule 13a): none. The bundle, node and the service are the real ones.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's editor.

using System.Text.Json;
using PaneHost.Hosting;

namespace PaneHost.Tests;

public sealed class ChordLexerServiceRealPathTests
{
    private static readonly string GoldenDirectory = Path.Combine(
        RepoPaths.RepoRoot, "packages", "chord", "tests", "fixtures", "lexer-golden");

    /// <summary>One token as the golden records it: kind name and its 1-based span.</summary>
    private readonly record struct GoldenToken(string Kind, int Line, int Column, int EndLine, int EndColumn);

    /// <summary>One corpus file as the golden records it.</summary>
    private sealed record GoldenFile(string Name, int LineCount, IReadOnlyList<GoldenToken> Tokens, IReadOnlyList<int> CommentLines);

    /// <summary>Reads lexer-golden.json into the shape the service reports: comment lines whole, tokens for the rest.</summary>
    private static IReadOnlyList<GoldenFile> ReadGolden()
    {
        using var json = JsonDocument.Parse(File.ReadAllText(Path.Combine(GoldenDirectory, "lexer-golden.json")));
        var files = new List<GoldenFile>();
        foreach (var file in json.RootElement.EnumerateObject().OrderBy(p => p.Name, StringComparer.Ordinal))
        {
            var tokens = new List<GoldenToken>();
            var comments = new List<int>();
            var lineCount = 0;
            foreach (var line in file.Value.EnumerateArray())
            {
                lineCount++;
                if (line.TryGetProperty("comment", out var comment) && comment.GetBoolean())
                {
                    comments.Add(line.GetProperty("lineNo").GetInt32());
                    continue;
                }
                foreach (var token in line.GetProperty("tokens").EnumerateArray())
                {
                    var span = token.GetProperty("span");
                    tokens.Add(new GoldenToken(
                        token.GetProperty("kind").GetString()!,
                        span.GetProperty("line").GetInt32(), span.GetProperty("column").GetInt32(),
                        span.GetProperty("endLine").GetInt32(), span.GetProperty("endColumn").GetInt32()));
                }
            }
            files.Add(new GoldenFile(file.Name, lineCount, tokens, comments));
        }
        return files;
    }

    /// <summary>Builds editor-bridge/dist/lexer-server.js from the checkout with the bridge's own build.mjs.</summary>
    /// <remarks>
    /// With <c>SHARPEE_IDE_EDITOR_BRIDGE_PREBUILT=1</c> the build is the harness's and this
    /// only requires its result. That is for a run that cannot build here: the Linux
    /// container mounts the checkout read-only, and the checkout's esbuild is the Mac's
    /// binary. `tools/ide/linux/run-in-container.sh test` builds the bridge on the host
    /// first, from the same source with the same build.mjs, and sets the variable. The
    /// bundle is plain JavaScript, and what these tests then prove is unchanged: the real
    /// service, under the vendored Node of the platform running them.
    /// </remarks>
    internal static async Task BuildBridgeAsync()
    {
        if (Environment.GetEnvironmentVariable("SHARPEE_IDE_EDITOR_BRIDGE_PREBUILT") == "1")
        {
            Assert.True(File.Exists(RepoPaths.EditorBridge),
                $"SHARPEE_IDE_EDITOR_BRIDGE_PREBUILT=1 says the harness built the bridge, and there is no bundle at {RepoPaths.EditorBridge}");
            return;
        }

        var bridge = Path.Combine(RepoPaths.RepoRoot, "tools", "ide", "editor-bridge");
        var stderr = new List<string>();
        var exit = await new NativeHostServices(null).RunAsync(RepoPaths.Node,
            new[] { Path.Combine(bridge, "build.mjs") }, bridge,
            _ => { }, stderr.Add, CancellationToken.None);
        Assert.True(exit == 0, $"editor-bridge build.mjs exited {exit}: {string.Join('\n', stderr)}");
        Assert.True(File.Exists(RepoPaths.EditorBridge), $"the build wrote no bundle at {RepoPaths.EditorBridge}");
    }

    /// <summary>The service's flat token array, decoded to the golden's shape through the service's own kind order.</summary>
    private static List<GoldenToken> Decode(LexResult result, IReadOnlyList<string> kinds)
    {
        var tokens = new List<GoldenToken>(result.TokenCount);
        for (var i = 0; i < result.Tokens.Length; i += 5)
        {
            tokens.Add(new GoldenToken(kinds[result.Tokens[i]],
                result.Tokens[i + 1], result.Tokens[i + 2], result.Tokens[i + 3], result.Tokens[i + 4]));
        }
        return tokens;
    }

    [Fact]
    public async Task the_bridge_lexes_every_golden_corpus_file_exactly_as_the_golden_records()
    {
        await BuildBridgeAsync();
        var golden = ReadGolden();
        Assert.True(golden.Count >= 10, $"the golden records only {golden.Count} corpus files");

        using var service = new ChordLexerService(RepoPaths.Node, RepoPaths.EditorBridge);
        await service.StartAsync();

        foreach (var file in golden)
        {
            var source = File.ReadAllText(Path.Combine(GoldenDirectory, file.Name));
            var result = await service.LexAsync(source);
            var tokens = Decode(result, service.Kinds);

            Assert.True(file.LineCount == result.LineCount,
                $"{file.Name}: the bridge counted {result.LineCount} lines, the golden {file.LineCount}");
            Assert.True(file.CommentLines.SequenceEqual(result.CommentLines),
                $"{file.Name}: comment lines differ — golden [{string.Join(',', file.CommentLines)}], "
                + $"bridge [{string.Join(',', result.CommentLines)}]");
            Assert.True(result.TokenCount == tokens.Count, $"{file.Name}: tokenCount {result.TokenCount} vs {tokens.Count} decoded");
            var at = Enumerable.Range(0, Math.Min(tokens.Count, file.Tokens.Count))
                .FirstOrDefault(i => tokens[i] != file.Tokens[i], -1);
            Assert.True(at == -1 && tokens.Count == file.Tokens.Count,
                at == -1
                    ? $"{file.Name}: the bridge produced {tokens.Count} tokens, the golden {file.Tokens.Count}"
                    : $"{file.Name}: token {at} differs — golden {file.Tokens[at]}, bridge {tokens[at]}. "
                      + "If lexer.ts changed, regenerate the golden TS-side (UPDATE_GOLDEN=1).");
        }
    }

    [Fact]
    public async Task the_service_reports_every_kind_the_golden_uses()
    {
        await BuildBridgeAsync();
        var used = ReadGolden().SelectMany(f => f.Tokens).Select(t => t.Kind).ToHashSet(StringComparer.Ordinal);

        using var service = new ChordLexerService(RepoPaths.Node, RepoPaths.EditorBridge);
        await service.StartAsync();

        // A kind the TS lexer emits and the bridge's KINDS list lacks would be encoded as the
        // last kind (punct) and colored wrong without failing a lex.
        Assert.Empty(used.Except(service.Kinds));
    }
}
