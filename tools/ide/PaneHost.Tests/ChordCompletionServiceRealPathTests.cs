// Chord Ava's host for the completion service, against the real service (ADR-415 D8 and its
// Test requirements; David's rulings D-25 to D-28 of 2026-12-18).
//
// These cases build tools/ide/editor-bridge's bundle from the checkout's sources with its own
// build.mjs, start the service as the app will (RepoPaths.Node, RepoPaths.CompletionBridge),
// and ask it about carets in test-stories/stationer, read from disk with the three files it
// imports. The lifecycle cases stop the real process from outside and read what the host does.
//
// STUB JUSTIFICATION (rule 13a): every case but the last section's runs the real bundle,
// node, the compiler inside the bundle and the story. The last section, "When the service
// goes wrong", starts small scripts in the service's place: one that never answers, one that
// exits when asked, one that cuts a line short, one whose first line is not the ready line.
// The real service does none of these on request, so they cannot be reached through it. They
// test only what the host does next; everything about what the service answers is proved
// against the real one in the sections above, which is what backs them.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's editor.

using System.Diagnostics;
using System.Text.RegularExpressions;
using PaneHost.Hosting;
using Xunit.Abstractions;

namespace PaneHost.Tests;

public sealed class ChordCompletionServiceRealPathTests
{
    private static readonly string Stationer = Path.Combine(RepoPaths.RepoRoot, "test-stories", "stationer");

    private static readonly string Story = File.ReadAllText(Path.Combine(Stationer, "stationer.story"));

    /// <summary>The three imported files, by the names the compiler asks for them.</summary>
    private static readonly IReadOnlyDictionary<string, string> Imports = new Dictionary<string, string>
    {
        ["back-shelf.chord"] = File.ReadAllText(Path.Combine(Stationer, "back-shelf.chord")),
        ["stockroom/ledger.chord"] = File.ReadAllText(Path.Combine(Stationer, "stockroom", "ledger.chord")),
        ["../stationer-outside.chord"] = File.ReadAllText(Path.Combine(RepoPaths.RepoRoot, "test-stories", "stationer-outside.chord")),
    };

    private readonly ITestOutputHelper _output;

    public ChordCompletionServiceRealPathTests(ITestOutputHelper output) => _output = output;

    /// <summary>The Chord version the compiler's own source names.</summary>
    private static string SourceChordVersion()
    {
        var version = File.ReadAllText(Path.Combine(RepoPaths.RepoRoot, "packages", "chord", "src", "version.ts"));
        var match = Regex.Match(version, @"CHORD_LANGUAGE_VERSION = '([^']+)'");
        Assert.True(match.Success, "packages/chord/src/version.ts names no CHORD_LANGUAGE_VERSION");
        return match.Groups[1].Value;
    }

    private static async Task<ChordCompletionService> StartedAsync(string? toolchainChordVersion = null)
    {
        await ChordLexerServiceRealPathTests.BuildBridgeAsync();
        Assert.True(File.Exists(RepoPaths.CompletionBridge), $"the bridge build wrote no bundle at {RepoPaths.CompletionBridge}");
        var service = new ChordCompletionService(RepoPaths.Node, RepoPaths.CompletionBridge, toolchainChordVersion);
        await service.StartAsync();
        return service;
    }

    /// <summary>The caret at the end of a line the story does not have yet, added under one it has.</summary>
    private static CompletionCaret After(string under, string added, string? story = null)
    {
        story ??= Story;
        var at = story.IndexOf(under, StringComparison.Ordinal);
        Assert.True(at >= 0 && story.IndexOf(under, at + 1, StringComparison.Ordinal) < 0, $"“{under}” is not in the story exactly once");
        var end = at + under.Length;
        var text = story[..end] + added + "\n" + story[end..];
        return new CompletionCaret(text, Imports, null, story[..end].Count(c => c == '\n') + 1, added.Length + 1);
    }

    /// <summary>The caret at a column of a line the text has.</summary>
    private static (int Line, int Column) At(string text, string line, int column)
    {
        var at = text.IndexOf(line, StringComparison.Ordinal);
        Assert.True(at >= 0, $"“{line}” is not in the text");
        return (text[..at].Count(c => c == '\n') + 1, column);
    }

    private static CompletionCaret HalfTyped => After("    emit shop-bell-rung\n", "    phrase ti");

    private static void Stop(ChordCompletionService service)
    {
        var id = Assert.IsType<int>(service.ProcessId);
        using var process = Process.GetProcessById(id);
        process.Kill(entireProcessTree: true);
        Assert.True(process.WaitForExit(5000), "the service's process did not stop");
    }

    // ── Asking ──────────────────────────────────────────────────────────────

    [Fact]
    public async Task the_service_starts_and_says_the_chord_version_the_compilers_source_names()
    {
        using var service = await StartedAsync();

        Assert.Equal(SourceChordVersion(), service.ChordVersion);
        Assert.Null(service.Off);
        Assert.Equal(0, service.Restarts);
    }

    [Fact]
    public async Task a_half_typed_name_is_answered_with_the_storys_phrase_names_and_what_a_pick_replaces()
    {
        using var service = await StartedAsync();
        var caret = HalfTyped;

        var answer = await service.CompleteAsync(caret);

        Assert.NotNull(answer);
        Assert.False(answer.Quiet);
        Assert.Equal(new CompletionReplace(caret.Line, 12, 14), answer.Replace);
        Assert.Equal(38, answer.Entries.Count);
        Assert.Equal(answer.Entries.Select(e => e.Insert).OrderBy(n => n, StringComparer.Ordinal), answer.Entries.Select(e => e.Insert));
        Assert.Equal(new CompletionEntry("till-bell", "till-bell", "The till bell rings."), answer.Entries.Single(e => e.Insert == "till-bell"));
        // Written in an imported file, which only the request's imports could have supplied.
        Assert.Equal("the smell of glue", answer.Entries.Single(e => e.Insert == "shelf-smell").Detail);
        // A file beside the story that nothing imports is not part of it.
        Assert.DoesNotContain(answer.Entries, e => e.Insert == "spare-line");
        Assert.True(answer.CompilerMs >= 0);
        Assert.Null(service.LastRefusal);
    }

    // The two places ADR-421 adds: a list under `say`, and the line under `interrupts …:`.
    [Fact]
    public async Task a_name_is_offered_in_a_say_list_and_under_an_interrupts_line()
    {
        using var service = await StartedAsync();
        const string say = "    say pell-hum\n";
        Assert.Contains(say, Story, StringComparison.Ordinal);
        var list = After("    say:\n", "      phrase ti", Story.Replace(say, "    say:\n", StringComparison.Ordinal));
        var cutIn = After("  interrupts Mr Pell:\n", "    phrase ti",
            Story + "\ncreate Ada Finch\n  a person, proper\n  in the Shop\n  interrupts Mr Pell:\n\n  A customer.\n");

        foreach (var (caret, column) in new[] { (list, 14), (cutIn, 12) })
        {
            var answer = await service.CompleteAsync(caret);

            Assert.NotNull(answer);
            Assert.False(answer.Quiet);
            Assert.Equal(new CompletionReplace(caret.Line, column, column + 2), answer.Replace);
            Assert.Contains(answer.Entries, e => e.Insert == "till-bell");
        }
    }

    [Fact]
    public async Task a_caret_in_an_imported_file_is_answered()
    {
        using var service = await StartedAsync();
        var shelf = Imports["back-shelf.chord"];
        var (line, column) = At(shelf, "    phrase dusty-label", "    phrase dusty-label".Length + 1);

        var answer = await service.CompleteAsync(new CompletionCaret(Story, Imports, "back-shelf.chord", line, column));

        Assert.NotNull(answer);
        Assert.Equal(new CompletionReplace(line, 12, 23), answer.Replace);
        Assert.Contains(answer.Entries, e => e.Insert == "till-bell");
    }

    [Fact]
    public async Task an_open_brace_in_a_description_is_answered_and_a_word_of_the_description_is_quiet()
    {
        using var service = await StartedAsync();
        const string description = "  A shop that smells of new paper.";
        var (line, _) = At(Story, description, 1);

        var prose = await service.CompleteAsync(new CompletionCaret(Story, Imports, null, line, 12));
        var opened = Story.Replace(description, description + " {");
        var brace = await service.CompleteAsync(new CompletionCaret(opened, Imports, null, line, description.Length + 3));

        Assert.NotNull(prose);
        Assert.True(prose.Quiet);
        Assert.Null(prose.Replace);
        Assert.Empty(prose.Entries);

        Assert.NotNull(brace);
        Assert.False(brace.Quiet);
        Assert.Equal(new CompletionReplace(line, description.Length + 3, description.Length + 3), brace.Replace);
        Assert.Equal(38, brace.Entries.Count);
    }

    [Fact]
    public async Task an_ask_the_service_refuses_returns_nothing_and_the_next_is_answered()
    {
        using var service = await StartedAsync();

        var refused = await service.CompleteAsync(new CompletionCaret(Story, Imports, null, 9000, 1));

        Assert.Null(refused);
        Assert.Equal("complete: line 9000 is not in the story file", service.LastRefusal);
        Assert.Null(service.Off);

        var answer = await service.CompleteAsync(HalfTyped);
        Assert.NotNull(answer);
        Assert.False(answer.Quiet);
        Assert.Null(service.LastRefusal);
    }

    [Fact]
    public async Task text_outside_ascii_goes_to_the_service_and_comes_back_as_it_was()
    {
        using var service = await StartedAsync();
        const string text = "Café \U0001F600 crème — “ting”.";
        var story = Story.Replace("    The till bell rings.", "    " + text);
        Assert.NotEqual(Story, story);

        var answer = await service.CompleteAsync(After("    emit shop-bell-rung\n", "    phrase ti", story));

        Assert.NotNull(answer);
        Assert.Equal(text, answer.Entries.Single(e => e.Insert == "till-bell").Detail);
    }

    [Fact]
    public async Task after_an_open_brace_a_pick_writes_the_closing_brace_too()
    {
        using var service = await StartedAsync();
        const string description = "  A shop that smells of new paper.";
        var (line, _) = At(Story, description, 1);

        var answer = await service.CompleteAsync(
            new CompletionCaret(Story.Replace(description, description + " {"), Imports, null, line, description.Length + 3));

        Assert.NotNull(answer);
        Assert.Equal(new CompletionEntry("till-bell}", "till-bell", "The till bell rings."), answer.Entries.Single(e => e.Label == "till-bell"));
    }

    // ── How it lives ────────────────────────────────────────────────────────

    [Fact]
    public async Task only_the_latest_ask_is_answered()
    {
        using var service = await StartedAsync();
        var caret = HalfTyped;

        // The second ask is made before the first one's answer is read.
        var first = service.CompleteAsync(caret);
        var second = service.CompleteAsync(caret);

        Assert.Null(await first);
        var answer = await second;
        Assert.NotNull(answer);
        Assert.Equal(38, answer.Entries.Count);
    }

    [Fact]
    public async Task an_ask_still_waiting_when_a_newer_one_is_made_is_never_sent()
    {
        using var service = await StartedAsync();
        var caret = HalfTyped;

        // The first is with the service; the second waits its turn; the third overtakes it.
        var first = service.CompleteAsync(caret);
        var second = service.CompleteAsync(caret);
        var third = service.CompleteAsync(caret);

        Assert.Null(await first);
        Assert.Null(await second);
        Assert.NotNull(await third);
        Assert.Equal(2, service.Sent);
    }

    [Fact]
    public async Task a_closed_service_answers_nothing_and_is_not_started_again()
    {
        var service = await StartedAsync();
        Assert.NotNull(await service.CompleteAsync(HalfTyped));

        service.Dispose();
        var after = await service.CompleteAsync(HalfTyped);

        Assert.Null(after);
        Assert.Null(service.ProcessId);
        Assert.Equal(0, service.Restarts);
        Assert.Null(service.Off);
        service.Dispose();
    }

    [Fact]
    public async Task a_service_that_exits_is_started_again_once_and_the_ask_that_found_it_gone_is_answered()
    {
        using var service = await StartedAsync();
        Assert.NotNull(await service.CompleteAsync(HalfTyped));
        var before = service.ProcessId;

        Stop(service);
        var answer = await service.CompleteAsync(HalfTyped);

        Assert.NotNull(answer);
        Assert.Equal(38, answer.Entries.Count);
        Assert.Equal(1, service.Restarts);
        Assert.NotEqual(before, service.ProcessId);
        Assert.Null(service.Off);
    }

    [Fact]
    public async Task a_service_that_exits_twice_turns_completion_off_and_says_so()
    {
        using var service = await StartedAsync();
        Stop(service);
        Assert.NotNull(await service.CompleteAsync(HalfTyped));

        Stop(service);
        var afterSecond = await service.CompleteAsync(HalfTyped);
        var later = await service.CompleteAsync(HalfTyped);

        Assert.Null(afterSecond);
        Assert.Null(later);
        Assert.Equal(1, service.Restarts);
        Assert.Null(service.ProcessId);
        Assert.Equal(
            "Phrase names are not offered while you type: the editor's completion service stopped twice. Open the story again to start it.",
            service.Off);
    }

    [Fact]
    public async Task a_chord_version_that_differs_from_the_toolchains_turns_completion_off_and_says_why()
    {
        using var service = await StartedAsync(toolchainChordVersion: "0.0.1");

        Assert.Equal(
            $"Phrase names are not offered while you type: the editor's completion service has Chord {SourceChordVersion()} and the toolchain has Chord 0.0.1.",
            service.Off);
        Assert.Null(service.ProcessId);
        Assert.Null(await service.CompleteAsync(HalfTyped));
        Assert.Equal(0, service.Restarts);
    }

    [Fact]
    public async Task the_toolchains_own_chord_version_leaves_completion_on()
    {
        using var service = await StartedAsync(toolchainChordVersion: SourceChordVersion());

        Assert.Null(service.Off);
        Assert.NotNull(await service.CompleteAsync(HalfTyped));
    }

    [Fact]
    public async Task asking_before_the_service_is_started_is_an_error()
    {
        using var service = new ChordCompletionService(RepoPaths.Node, RepoPaths.CompletionBridge, null);

        await Assert.ThrowsAsync<InvalidOperationException>(() => service.CompleteAsync(HalfTyped));
    }

    // ── When the service goes wrong ─────────────────────────────────────────
    //
    // Scripts in the service's place (see STUB JUSTIFICATION above). Each writes the ready
    // line the real service writes, then misbehaves in one way.

    private const string ReadyLine = "process.stdout.write(JSON.stringify({ ready: true, service: 'completion', chord: '0.0.0' }) + '\\n');\n";
    private const string OnAsk = "require('node:readline').createInterface({ input: process.stdin }).on('line', () => {";

    /// <summary>Runs a body against a host started on a script written to a folder of its own.</summary>
    private static async Task WithScript(string script, TimeSpan answerWithin, Func<ChordCompletionService, string, Task> body)
    {
        var folder = Directory.CreateDirectory(Path.Combine(Path.GetTempPath(), "completion-" + Guid.NewGuid().ToString("N"))).FullName;
        try
        {
            var path = Path.Combine(folder, "service.js");
            File.WriteAllText(path, script);
            using var service = new ChordCompletionService(RepoPaths.Node, path, null, answerWithin);
            await body(service, folder);
        }
        finally
        {
            try { Directory.Delete(folder, recursive: true); } catch (IOException) { /* a leftover temp folder is not a failure */ }
        }
    }

    [Fact]
    public Task a_service_that_never_answers_is_started_again_once_and_then_completion_is_off() =>
        WithScript(ReadyLine + "process.stdin.resume();\n", TimeSpan.FromMilliseconds(300), async (service, _) =>
        {
            await service.StartAsync();
            var clock = Stopwatch.StartNew();

            var answer = await service.CompleteAsync(HalfTyped);

            Assert.Null(answer);
            Assert.Equal(1, service.Restarts);
            Assert.Equal(2, service.Sent);
            Assert.Equal(
                "Phrase names are not offered while you type: the editor's completion service stopped twice. Open the story again to start it.",
                service.Off);
            Assert.Null(service.ProcessId);
            Assert.True(clock.Elapsed < TimeSpan.FromSeconds(10), $"giving up took {clock.Elapsed.TotalSeconds:F1} s");
            Assert.Null(await service.CompleteAsync(HalfTyped));
        });

    [Fact]
    public Task closing_the_service_while_an_ask_waits_for_its_answer_ends_the_ask_and_starts_nothing() =>
        WithScript(ReadyLine + "process.stdin.resume();\n", TimeSpan.FromSeconds(30), async (service, _) =>
        {
            await service.StartAsync();
            var ask = service.CompleteAsync(HalfTyped);
            var waiting = service.CompleteAsync(HalfTyped);
            await Task.Delay(100);
            Assert.False(ask.IsCompleted);

            service.Dispose();

            Assert.Null(await ask.WaitAsync(TimeSpan.FromSeconds(10)));
            Assert.Null(await waiting.WaitAsync(TimeSpan.FromSeconds(10)));
            Assert.Equal(0, service.Restarts);
            Assert.Null(service.ProcessId);
            Assert.Null(service.Off);
        });

    [Fact]
    public Task a_service_that_exits_when_asked_twice_turns_completion_off_and_keeps_what_it_said_as_it_went() =>
        WithScript(ReadyLine + OnAsk + " console.error('the service fell over'); process.exit(3); });\n", TimeSpan.FromSeconds(10), async (service, _) =>
        {
            await service.StartAsync();

            var answer = await service.CompleteAsync(HalfTyped);

            Assert.Null(answer);
            Assert.Equal(1, service.Restarts);
            Assert.Contains("stopped twice", service.Off);
            for (var i = 0; i < 100 && service.LastError is null; i++) await Task.Delay(10);
            Assert.Equal("the service fell over", service.LastError);
        });

    [Fact]
    public Task a_line_cut_short_as_the_service_goes_is_no_answer_and_nothing_is_thrown() =>
        WithScript(ReadyLine + OnAsk + " process.stdout.write('{\"id\":', () => process.exit(0)); });\n", TimeSpan.FromSeconds(10), async (service, _) =>
        {
            await service.StartAsync();

            var cut = await service.CompleteAsync(HalfTyped);

            Assert.Null(cut);
            Assert.Null(service.Off);
            Assert.Equal(0, service.Restarts);
            // The next ask finds it gone and starts it again; the one after that turns completion off.
            Assert.Null(await service.CompleteAsync(HalfTyped));
            Assert.Equal(1, service.Restarts);
            Assert.Null(await service.CompleteAsync(HalfTyped));
            Assert.Contains("stopped twice", service.Off);
        });

    [Fact]
    public Task a_service_that_will_not_start_again_turns_completion_off_and_says_that() =>
        WithScript(
            // The first start is a good one; every later start writes a first line that is not the ready line.
            "const fs = require('node:fs'); const mark = require('node:path').join(__dirname, 'started');\n"
            + "if (fs.existsSync(mark)) { process.stdout.write('not ready\\n'); process.stdin.resume(); }\n"
            + "else { fs.writeFileSync(mark, ''); " + ReadyLine + OnAsk + " process.exit(3); }); }\n",
            TimeSpan.FromSeconds(10), async (service, _) =>
            {
                await service.StartAsync();

                var answer = await service.CompleteAsync(HalfTyped);

                Assert.Null(answer);
                Assert.Equal(
                    "Phrase names are not offered while you type: the editor's completion service stopped and could not be started again. Open the story again to start it.",
                    service.Off);
                Assert.Null(service.ProcessId);
            });

    [Fact]
    public Task a_first_line_that_is_not_the_ready_line_is_an_error_and_leaves_no_process() =>
        WithScript("process.stdout.write('hello\\n'); process.stdin.resume();\n", TimeSpan.FromSeconds(10), async (service, _) =>
        {
            var refused = await Assert.ThrowsAsync<InvalidOperationException>(service.StartAsync);

            Assert.Contains("was not its ready line: hello", refused.Message);
            Assert.Null(service.ProcessId);
        });

    [Fact]
    public Task a_service_that_writes_no_first_line_is_an_error_and_leaves_no_process() =>
        WithScript("process.stdin.resume();\n", TimeSpan.FromMilliseconds(300), async (service, _) =>
        {
            var refused = await Assert.ThrowsAsync<InvalidOperationException>(service.StartAsync);

            Assert.Contains("wrote no first line", refused.Message);
            Assert.Null(service.ProcessId);
        });

    [Fact]
    public async Task a_node_that_is_not_there_is_an_error()
    {
        using var service = new ChordCompletionService(Path.Combine(Path.GetTempPath(), "no-such-node"), RepoPaths.CompletionBridge, null);

        var refused = await Assert.ThrowsAsync<InvalidOperationException>(service.StartAsync);

        Assert.Contains("could not start", refused.Message);
    }

    // ── How long an answer takes ────────────────────────────────────────────

    [Fact]
    public async Task an_answer_on_the_stationer_story_arrives_well_before_the_next_keystroke()
    {
        using var service = await StartedAsync();
        var caret = HalfTyped;
        await service.CompleteAsync(caret);

        var roundTrips = new List<double>();
        var compiles = new List<double>();
        for (var i = 0; i < 50; i++)
        {
            var clock = Stopwatch.StartNew();
            var answer = await service.CompleteAsync(caret);
            roundTrips.Add(clock.Elapsed.TotalMilliseconds);
            compiles.Add(Assert.IsType<CompletionAnswer>(answer).CompilerMs);
        }
        static double Middle(List<double> times) => times.OrderBy(t => t).ElementAt(times.Count / 2);
        _output.WriteLine(
            $"completion on stationer through ChordCompletionService, 50 asks: request to answer median {Middle(roundTrips):F1} ms, "
            + $"slowest {roundTrips.Max():F1} ms; inside the compiler median {Middle(compiles):F1} ms, slowest {compiles.Max():F1} ms");

        // A fast typist leaves about 100 ms between keys.
        Assert.True(Middle(roundTrips) < 100, $"the median answer took {Middle(roundTrips):F1} ms");
    }
}
