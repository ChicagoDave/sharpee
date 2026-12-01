// The Avalonia editor's style pass, measured the way the September 2026 editor spikes measured it.
//
// The file is tools/ide/test-fixtures/editor-measure/measure-1755.story, the same bytes the WPF,
// OpenSilver, web and Avalonia spikes timed (8,545 tokens). The run is the Avalonia spike's own:
// 50 back-to-back whole-document style passes, then 200 single-character inserts at the end of the
// document, each followed by the re-lex and re-index an edit costs. Each pass is split into the
// three parts the spike attributed: the lexer inside node, the bridge round trip around it, and
// the C# index rebuild.
//
// This is a measurement with no pass/fail bar (the plan's Phase 5 says so). Its assertions pin
// only that it measured the right thing: the token and line counts the spikes reported. The
// figures are written to the test output; run with `--logger "console;verbosity=detailed"`.
//
// STUB JUSTIFICATION (rule 13a): none. The bundle, node, the service and the colorizer are real.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's editor.

using System.Diagnostics;
using AvaloniaEdit.Document;
using PaneHost.Editor;
using PaneHost.Hosting;
using Xunit.Abstractions;

namespace PaneHost.Tests;

// Timing beside other suites' parallel work would measure the machine's load, not the editor.
[Collection(AppStateCollection.Name)]
public sealed class EditorStylePassMeasureTests
{
    private static readonly string MeasureFile = Path.Combine(
        RepoPaths.RepoRoot, "tools", "ide", "test-fixtures", "editor-measure", "measure-1755.story");

    private readonly ITestOutputHelper _output;

    public EditorStylePassMeasureTests(ITestOutputHelper output) => _output = output;

    /// <summary>Median, min, p90 and max of a sample, in milliseconds, as the spike log printed them.</summary>
    private static string Spread(List<double> samples)
    {
        var sorted = samples.Order().ToArray();
        double At(double q) => sorted[Math.Min(sorted.Length - 1, (int)Math.Floor(q * sorted.Length))];
        return $"min {sorted[0]:F2}, median {At(0.5):F2}, p90 {At(0.9):F2}, max {sorted[^1]:F2}";
    }

    private static double Median(List<double> samples) => samples.Order().ElementAt(samples.Count / 2);

    [Fact]
    public Task the_1755_line_style_pass_and_typing_cost_are_measured() =>
        HeadlessShell.RunAsync(async () =>
        {
            await ChordLexerServiceRealPathTests.BuildBridgeAsync();
            using var service = new ChordLexerService(RepoPaths.Node, RepoPaths.EditorBridge);
            await service.StartAsync();

            var document = new TextDocument(await File.ReadAllTextAsync(MeasureFile));
            var colorizer = new ChordColorizer();

            // Warm the service and the JIT once; the spike's numbers are steady-state too.
            var first = await service.LexAsync(document.Text);
            colorizer.Apply(first, service.Kinds, document);
            Assert.Equal(8545, first.TokenCount);
            // The spikes' "1756 lines" was the document's count; the lexer's own LineCount is
            // its source lines, which today's lexer counts without the blank ones.
            Assert.Equal(1756, document.LineCount);
            Assert.Equal(51984, document.TextLength);
            var loaded = (Characters: document.TextLength, Lines: document.LineCount, Runs: colorizer.RunCount);

            var lexer = new List<double>();
            var roundTrip = new List<double>();
            var index = new List<double>();
            var pass = new List<double>();
            var clock = new Stopwatch();
            for (var i = 0; i < 50; i++)
            {
                clock.Restart();
                var lex = await service.LexAsync(document.Text);
                var lexed = clock.Elapsed.TotalMilliseconds;
                colorizer.Apply(lex, service.Kinds, document);
                var total = clock.Elapsed.TotalMilliseconds;
                lexer.Add(lex.LexMs);
                roundTrip.Add(lexed);
                index.Add(total - lexed);
                pass.Add(total);
            }

            var perCharacter = new List<double>();
            var wall = Stopwatch.StartNew();
            for (var i = 0; i < 200; i++)
            {
                clock.Restart();
                document.Insert(document.TextLength, "x");
                var lex = await service.LexAsync(document.Text);
                colorizer.Apply(lex, service.Kinds, document);
                perCharacter.Add(clock.Elapsed.TotalMilliseconds);
            }
            wall.Stop();

            Assert.Equal(52184, document.TextLength);
            Assert.Equal(200, perCharacter.Count);
            Assert.True(colorizer.RunCount > 0, "the measured passes built no styled runs");

            _output.WriteLine($"loaded: measure-1755.story — {loaded.Characters} chars, {loaded.Lines} lines "
                              + $"({first.LineCount} lexed), {first.TokenCount} tokens, "
                              + $"{loaded.Runs} styled runs, {colorizer.CommentLineCount} comment lines, "
                              + $"payload {first.PayloadBytes} bytes");
            _output.WriteLine($"style pass: {pass.Average():F2} ms per pass over 50 passes ({Spread(pass)})");
            _output.WriteLine($"style pass breakdown (medians): lexer {Median(lexer):F2} ms inside node "
                              + $"| whole bridge round trip {Median(roundTrip):F2} ms "
                              + $"| index rebuild {Median(index):F2} ms in C#");
            _output.WriteLine($"typing: 200 single-character inserts at the end of the document — "
                              + $"{wall.Elapsed.TotalMilliseconds:F0} ms wall, {perCharacter.Average():F2} ms per character "
                              + $"({Spread(perCharacter)})");
        });
}
