// What one check costs on a story of twenty imported files (issue 949; ADR-416
// Consequences): a check of the saved story, which composes the files themselves, against a
// check with one file unsaved, which composes a hidden copy of all twenty-one. Both medians
// are printed; neither has a limit, since whether an author would feel the difference is a
// person's call.
//
// STUB JUSTIFICATION (rule 13a): none. The vendored toolchain composes a generated story in
// this test's own temporary folder, through the shell's own ComposeCheck and StoryFiles.
//
// Public interface: xunit test class, no production surface. Run it with
// `--filter CheckCostMeasurement --logger "console;verbosity=detailed"` to read the medians.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using System.Diagnostics;
using System.Text;
using PaneHost.Hosting;
using PaneHost.Shell;
using Xunit.Abstractions;

namespace PaneHost.Tests;

public sealed class CheckCostMeasurementTests : IDisposable
{
    private const int Fragments = 20;
    private const int ThingsPerFragment = 10;
    private const int Runs = 15;

    private readonly ITestOutputHelper _output;
    private readonly string _scratch = Path.Combine(Path.GetTempPath(), "panehost-cost-" + Guid.NewGuid().ToString("N"));

    public CheckCostMeasurementTests(ITestOutputHelper output) => _output = output;

    public void Dispose()
    {
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    [Fact]
    public async Task Both_checks_of_a_twenty_import_story_are_timed()
    {
        var folder = Path.Combine(_scratch, "crates");
        var story = WriteStory(folder);
        var host = new NativeHostServices(CapabilityPaths.ToolchainRoot);
        var shim = host.ToolchainShim;
        Assert.NotNull(shim);
        var saved = new StoryFiles(story, _ => null).Read();
        var text = await File.ReadAllTextAsync(story);
        var unsaved = new StoryFiles(story, path => path == Path.GetFullPath(story) ? (text, text + "\n") : null).Read();

        var savedTimes = new List<double>();
        var unsavedTimes = new List<double>();
        // The first pair warms the file cache and is not counted. The two are interleaved so
        // that anything else the machine is doing falls on both.
        for (var run = -1; run < Runs; run++)
        {
            var whole = await TimeCheckAsync(host, shim, story, saved);
            var copied = await TimeCheckAsync(host, shim, story, unsaved);
            if (run < 0) continue;
            savedTimes.Add(whole);
            unsavedTimes.Add(copied);
        }

        _output.WriteLine($"files: {saved.Count}, characters: {saved.Sum(file => new FileInfo(file.Path).Length)}, runs: {Runs}");
        _output.WriteLine($"everything saved, no copy:   median {Median(savedTimes):F0} ms, {savedTimes.Min():F0} to {savedTimes.Max():F0}");
        _output.WriteLine($"one unsaved, every file copied: median {Median(unsavedTimes):F0} ms, {unsavedTimes.Min():F0} to {unsavedTimes.Max():F0}");
    }

    private static double Median(List<double> values) => values.OrderBy(value => value).ElementAt(values.Count / 2);

    /// <summary>One check through the shell's own ComposeCheck, which must compile the story.</summary>
    private static async Task<double> TimeCheckAsync(
        IHostServices host, string shim, string story, IReadOnlyList<SourceFile> files)
    {
        var clock = Stopwatch.StartNew();
        var result = await ComposeCheck.RunAsync(
            host, shim, Array.Empty<string>(), story, files, _ => { }, CancellationToken.None);
        clock.Stop();
        Assert.Equal(0, result.Exit);
        Assert.NotNull(result.Ir);
        return clock.Elapsed.TotalMilliseconds;
    }

    /// <summary>One room, a player, and twenty imported files of ten described things each.</summary>
    private static string WriteStory(string folder)
    {
        Directory.CreateDirectory(folder);
        var story = new StringBuilder(
            "story\n  title: Crates\n  authors:\n    Test Story\n  id: crates\n  story-version: 0.0.1\n\n");
        for (var part = 1; part <= Fragments; part++)
        {
            story.Append($"import \"part{part:D2}\"\n");
            var fragment = new StringBuilder();
            for (var thing = 1; thing <= ThingsPerFragment; thing++)
            {
                var number = (part - 1) * ThingsPerFragment + thing;
                fragment.Append(
                    $"create crate {number}\n  a thing, singular\n  in the Hall\n\n" +
                    $"  A wooden crate, stencilled with the number {number} and tied with string.\n\n" +
                    $"  after the player examining\n    phrase note-{number}\n  end after\n\n" +
                    $"define phrases en-US\n  note-{number}:\n    Crate {number} smells of sawdust.\n\n");
            }
            File.WriteAllText(Path.Combine(folder, $"part{part:D2}.chord"), fragment.ToString());
        }
        story.Append(
            "\ncreate the Hall\n  a room\n\n  A long hall stacked with crates.\n\n" +
            "create Alex\n  a person\n  playable\n  starts in the Hall\n\n  You.\n\n" +
            "before the game starts\n  change the player to Alex\nend before\n");
        var path = Path.Combine(folder, "crates.story");
        File.WriteAllText(path, story.ToString());
        return path;
    }
}
