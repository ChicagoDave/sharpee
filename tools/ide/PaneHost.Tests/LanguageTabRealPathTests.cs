// The Language tab on the real window under headless Avalonia (ADR-422 D1 to D3): AC-3, AC-6,
// AC-7, AC-19 and AC-31, how the list folds, filters and jumps, and how the preview service
// lives when its process goes.
//
// STUB JUSTIFICATION (rule 13a). The toolchain, `sharpee messages`, `sharpee preview`, the
// check of a copy of test-stories/stationer and the published Sharpee 5.8.3 are all real.
// Three things are not:
//   - The pane door is RecordingPaneDoor, scaffolding for LoopbackPaneDoor and the web engine,
//     which nothing here reaches.
//   - AC-6's `sharpee` is a script that plays back catalog.json and previews.json, which
//     devkit's real builder and previewer wrote for its test language package; a devkit test
//     fails when they are out of date (David, 2026-12-26: R-5i). There is no second language
//     package to install. That the app reads the real command is what the AC-3 test proves.
//   - "When the command goes wrong" starts small scripts in the command's place: one that
//     never answers, one that prints no list, one that fails. The real command does none of
//     these on request. They test only what the app does next; what it does with real answers
//     is proved against the real command in the sections above.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using System.Diagnostics;
using System.Text.Json;
using Avalonia;
using Avalonia.Controls;
using Avalonia.Interactivity;
using Avalonia.VisualTree;
using PaneHost.Hosting;
using PaneHost.Protocol;
using PaneHost.Shell;

namespace PaneHost.Tests;

[Collection(AppStateCollection.Name)]
public sealed class LanguageTabRealPathTests : IDisposable
{
    private const string OlderSharpee = "5.8.3";

    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "language-" + Guid.NewGuid().ToString("N"));

    public LanguageTabRealPathTests()
    {
        Directory.CreateDirectory(_scratch);
        ShellState.DirectoryOverride = Path.Combine(_scratch, "state");
    }

    public void Dispose()
    {
        ShellState.DirectoryOverride = null;
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    private static NativeHostServices RealHost() => new(CapabilityPaths.ToolchainRoot);

    /// <summary>The window with the story open and the Language tab showing, its list and previews in.</summary>
    private Task WithTab(IHostServices host, Func<ShellWindow, LanguageTabView, Task> body, bool settle = true, string? story = null) => HeadlessShell.RunAsync(async () =>
    {
        var previous = HostServices.Current;
        HostServices.Current = host;
        try
        {
            var window = new ShellWindow(new RecordingPaneDoor(), Path.Combine(_scratch, "app-data"), runStartup: false);
            window.Show();
            window.UpdateLayout();
            await window.OpenProjectAsync(story is null ? StationerCopy.Into(_scratch) : StoryProject.Resolve(story)!);
            window.RightTabs.ActiveIndex = (int)ShellWindow.RightTab.Language;
            await window.ShowRightTabAsync(ShellWindow.RightTab.Language);
            if (settle) await window.LanguageSettledAsync();
            window.UpdateLayout();
            await body(window, window.LanguagePane);
        }
        finally { HostServices.Current = previous; }
    });

    /// <summary>What a command of the host's toolchain prints.</summary>
    private static async Task<string> Printed(IHostServices host, params string[] arguments)
    {
        var lines = new List<string>();
        var exit = await host.RunAsync(host.ToolchainShim!, arguments, null, lines.Add, _ => { }, CancellationToken.None);
        Assert.Equal(0, exit);
        return string.Join("\n", lines);
    }

    private static IEnumerable<T> Of<T>(LanguageTabView tab) where T : LanguageRow => tab.Rows.OfType<T>();

    private static void OpenEverySection(LanguageTabView tab)
    {
        foreach (var section in Of<LanguageRow.Section>(tab).Where(s => !s.IsOpen).ToArray()) tab.Toggle(section);
    }

    private static async Task Search(LanguageTabView tab, string words)
    {
        tab.Search.Text = words;
        // TextChanged is posted, so the list follows on the next turn of the dispatcher.
        await Avalonia.Threading.Dispatcher.UIThread.InvokeAsync(() => { }, Avalonia.Threading.DispatcherPriority.Background);
    }

    // ── AC-3: exactly what the command and the check say ────────────────────

    [Fact]
    public Task the_tab_lists_exactly_the_commands_messages_and_exactly_the_storys_phrases() => WithTab(RealHost(), async (window, tab) =>
    {
        // Both read here straight from the JSON, not through the app's own readers.
        using var catalog = JsonDocument.Parse(await Printed(HostServices.Current, "messages"));
        var printed = catalog.RootElement.GetProperty("messages").EnumerateArray()
            .Select(m => (Id: m.GetProperty("id").GetString()!, Text: m.GetProperty("template").GetString()!,
                Group: m.GetProperty("group").GetString()!, Section: m.GetProperty("section").GetString()!)).ToArray();
        using var check = JsonDocument.Parse(await Printed(HostServices.Current, "compose",
            Path.Combine(_scratch, "stationer", "stationer.story"), "--json"));
        var phrases = check.RootElement.GetProperty("ir").GetProperty("phrases");
        var defined = phrases.GetProperty("locales").GetProperty(phrases.GetProperty("defaultLocale").GetString()!)
            .EnumerateObject().Select(p => p.Name).Where(name => !name.Contains('.')).ToArray();
        Assert.True(printed.Length > 750, $"the command printed {printed.Length} messages");
        Assert.Contains("till-bell", defined);

        OpenEverySection(tab);

        Assert.Equal(printed.Select(m => (m.Id, m.Text)),
            Of<LanguageRow.PackagePhrase>(tab).Select(row => (row.Message.Id, row.Message.Template)));
        Assert.Equal(printed.Select(m => m.Group).Distinct(), Of<LanguageRow.Group>(tab).Select(g => g.Title));
        Assert.Equal(printed.Select(m => (m.Group, m.Section)).Distinct(),
            Of<LanguageRow.Section>(tab).Select(s => (s.InGroup, s.Title)));
        Assert.Equal(defined.Order(), Of<LanguageRow.StoryPhrase>(tab).Select(row => row.Phrase.Key).Order());

        // The story's come first, and say where else they are.
        Assert.Equal(new LanguageRow.Heading("Your story", defined.Length, "also in Phrases"), tab.Rows[0]);
        var language = catalog.RootElement.GetProperty("languageName").GetString()!;
        Assert.Equal(language, Of<LanguageRow.Heading>(tab).Last().Title);
        Assert.Equal($"{language}, {printed.Length:N0} phrases", tab.Summary);
        Assert.True(window.Editor.IsEffectivelyVisible);
    });

    [Fact]
    public Task a_change_to_the_storys_phrases_reaches_the_tab_after_the_next_check() => WithTab(RealHost(), async (window, tab) =>
    {
        window.EditCheckDelay = TimeSpan.FromMilliseconds(40);
        var story = Path.Combine(_scratch, "stationer", "stationer.story");
        await window.OpenAsync(story);
        var at = window.Editor.Document.Text.IndexOf("The till bell rings.", StringComparison.Ordinal);
        window.Editor.Document.Replace(at, "The till bell rings.".Length, "Ting.");

        await window.EditCheckSettledAsync();

        Assert.Equal("Ting.", Of<LanguageRow.StoryPhrase>(tab).Single(row => row.Phrase.Key == "till-bell").Phrase.Texts[0]);
    });

    // ── Previews and voices ─────────────────────────────────────────────────

    [Fact]
    public Task each_phrase_says_how_it_reads_when_that_is_not_its_text_and_the_voice_changes_it() => WithTab(RealHost(), async (window, tab) =>
    {
        LanguageRow.PackagePhrase Row(string id) => Of<LanguageRow.PackagePhrase>(tab).Single(row => row.Message.Id == id);
        OpenEverySection(tab);
        const string have = "if.action.taking.already_have";
        Assert.Equal("{You} already {have} {the item}.", Row(have).Message.Template);
        Assert.Equal(new[] { "Reads: You already have the brass lamp." }, Row(have).Notes);
        // A text with nothing to work out is not said twice.
        Assert.Equal("Take what?", Row("if.action.taking.no_target").Message.Template);
        Assert.Empty(Row("if.action.taking.no_target").Notes);
        Assert.All(Of<LanguageRow.PackagePhrase>(tab), row => Assert.NotNull(row.Preview));

        Assert.Equal(new[] { "You", "I", "Another character" }, tab.Voices.Items.Cast<string>());
        tab.Voices.SelectedIndex = 1;
        await window.LanguageSettledAsync();

        Assert.Equal(new[] { "Reads: I already have the brass lamp." }, Row(have).Notes);
    });

    // ── AC-6: another language package ──────────────────────────────────────

    [Fact]
    public Task the_tab_shows_another_packages_name_voices_and_sample_values() => WithTab(TestLanguageHost(), async (window, tab) =>
    {
        OpenEverySection(tab);
        Assert.Equal("Provese, 5 phrases", tab.Summary);
        Assert.Equal("Provese", Of<LanguageRow.Heading>(tab).Last().Title);
        Assert.Equal(new[] { "Fari", "Suoni" }, Of<LanguageRow.Group>(tab).Select(g => g.Title));
        Assert.Equal(new[] { "Tu", "Loro" }, tab.Voices.Items.Cast<string>());

        LanguageRow.PackagePhrase Taken() => Of<LanguageRow.PackagePhrase>(tab).Single(row => row.Name == "prendi-preso");
        Assert.Equal(new[] { "Reads: Preso: lanterna." }, Taken().Notes);
        tab.Voices.SelectedIndex = 1;
        await window.LanguageSettledAsync();
        Assert.Equal(new[] { "Reads: Loro: Preso: lanterna." }, Taken().Notes);

        // Nothing on the tab names English, in words drawn or in the lists behind them.
        window.UpdateLayout();
        var drawn = tab.GetVisualDescendants().OfType<TextBlock>().Select(block => block.Text ?? "").ToArray();
        Assert.Contains("Provese", drawn);
        Assert.DoesNotContain(drawn, text => text.Contains("English", StringComparison.OrdinalIgnoreCase));
    });

    /// <summary>A host whose `sharpee` plays back what devkit wrote for its test language package.</summary>
    private NativeHostServices TestLanguageHost() => ScriptHost(PlayMessages + """
        else if (command === 'preview') {
          const known = new Map(JSON.parse(readFileSync(fixture + '/previews.json', 'utf8'))
            .map(({ request: r, response }) => [JSON.stringify([r.messageId, r.template, r.voice]), response]));
          require('node:readline').createInterface({ input: process.stdin }).on('line', (line) => {
            const r = JSON.parse(line);
            const answer = known.get(JSON.stringify([r.messageId, r.template, r.voice])) ?? { error: 'not in previews.json' };
            process.stdout.write(JSON.stringify({ ...answer, id: r.id }) + '\n');
          });
        } else process.exitCode = 1;
        """);

    /// <summary>The start of a script that answers `messages` with the test language package's list.</summary>
    private const string PlayMessages = "if (command === 'messages') process.stdout.write(readFileSync(fixture + '/catalog.json', 'utf8'));\n";

    /// <summary>
    /// A host whose `sharpee` is a script. The script has `fixture`, `command`, `readFileSync`
    /// and `hang()`, which notes its process id in <see cref="Hung"/> and then does nothing for ever.
    /// </summary>
    private NativeHostServices ScriptHost(string script)
    {
        var fixture = Path.Combine(RepoPaths.RepoRoot, "packages", "devkit", "tests", "fixtures", "test-language-package");
        var player = Path.Combine(_scratch, "sharpee-script.js");
        File.WriteAllText(player, $$"""
            const { readFileSync, appendFileSync } = require('node:fs');
            const [fixture, command] = process.argv.slice(2);
            const hang = () => { appendFileSync({{JsonSerializer.Serialize(HungFile)}}, process.pid + '\n'); setInterval(() => {}, 1000); };

            """ + script);
        var root = Path.Combine(_scratch, "script-toolchain");
        var shim = Path.Combine(Directory.CreateDirectory(Path.Combine(root, "bin")).FullName, ToolchainResolution.ShimLeaf);
        var node = RealHost().ToolchainNode!;
        File.WriteAllText(shim, OperatingSystem.IsWindows()
            ? $"@echo off\r\n\"{node}\" \"{player}\" \"{fixture}\" %*\r\n"
            : $"#!/bin/sh\nexec \"{node}\" \"{player}\" \"{fixture}\" \"$@\"\n");
        if (!OperatingSystem.IsWindows())
            File.SetUnixFileMode(shim, UnixFileMode.UserRead | UnixFileMode.UserWrite | UnixFileMode.UserExecute);
        return new NativeHostServices(root);
    }

    private string HungFile => Path.Combine(_scratch, "hung.txt");

    /// <summary>The process ids of the scripts that hung, once there are as many as asked for.</summary>
    private async Task<int[]> Hung(int count)
    {
        for (var i = 0; i < 1000; i++)
        {
            if (File.Exists(HungFile) && File.ReadAllLines(HungFile) is var lines && lines.Length >= count)
                return lines.Select(int.Parse).ToArray();
            await Task.Delay(10);
        }
        throw new InvalidOperationException($"fewer than {count} script(s) hung");
    }

    /// <summary>Asserts that a process has ended, giving a killed one a moment to go.</summary>
    private static async Task AssertGone(int id)
    {
        for (var i = 0; i < 300; i++)
        {
            try
            {
                using var process = Process.GetProcessById(id);
                if (process.HasExited) return;
            }
            catch (ArgumentException) { return; }
            await Task.Delay(10);
        }
        using (var left = Process.GetProcessById(id)) left.Kill();
        Assert.Fail($"process {id} was left running");
    }

    // ── AC-7: searching ─────────────────────────────────────────────────────

    [Fact]
    public Task words_that_are_only_in_a_preview_find_the_phrase() => WithTab(RealHost(), async (_, tab) =>
    {
        const string words = "already have the brass lamp";
        Assert.DoesNotContain(tab.Package!.Messages, m => m.Template.Contains("brass lamp"));

        await Search(tab, words);

        Assert.Contains(Of<LanguageRow.PackagePhrase>(tab), row => row.Message.Id == "if.action.taking.already_have");
        Assert.All(Of<LanguageRow.PackagePhrase>(tab), row => Assert.Contains("brass lamp", row.Preview!.Text));
        Assert.All(Of<LanguageRow.Section>(tab), section => Assert.True(section.IsOpen));
        Assert.Empty(Of<LanguageRow.StoryPhrase>(tab));

        await Search(tab, "");
        Assert.All(Of<LanguageRow.Section>(tab), section => Assert.False(section.IsOpen));
    });

    [Theory]
    [InlineData("taking-already-have")]
    [InlineData("if.action.taking.already_have")]
    [InlineData("TAKING-already-have")]
    public Task a_name_or_an_id_finds_the_phrase(string words) => WithTab(RealHost(), async (_, tab) =>
    {
        await Search(tab, words);
        Assert.Equal("if.action.taking.already_have", Assert.Single(Of<LanguageRow.PackagePhrase>(tab)).Message.Id);
    });

    [Fact]
    public Task a_search_finds_the_storys_phrases_reads_curly_quotes_and_says_when_nothing_has_the_words() => WithTab(RealHost(), async (_, tab) =>
    {
        await Search(tab, "till bell rings");
        Assert.Contains(Of<LanguageRow.StoryPhrase>(tab), row => row.Phrase.Key == "till-bell");

        await Search(tab, "you can’t take yourself");
        Assert.Contains(Of<LanguageRow.PackagePhrase>(tab), row => row.Message.Id == "if.action.taking.cant_take_self");

        await Search(tab, "zork frobozz");
        Assert.Equal(new LanguageRow[] { new LanguageRow.Words("No phrase has those words.") }, tab.Rows);
    });

    // ── The filter, the sections and the jump ───────────────────────────────

    [Fact]
    public Task the_filter_shows_every_phrase_or_only_the_overridden_ones() => WithTab(RealHost(), (_, tab) =>
    {
        Assert.Equal(new[] { "All phrases", "Overridden phrases" }, tab.Filter.Items.Cast<string>());
        OpenEverySection(tab);
        Assert.Equal(tab.Package!.Messages.Select(m => m.Id), Of<LanguageRow.PackagePhrase>(tab).Select(row => row.Message.Id));
        Assert.NotEmpty(Of<LanguageRow.StoryPhrase>(tab));

        // This story overrides nothing.
        tab.Filter.SelectedIndex = (int)LanguageFilter.Overridden;
        OpenEverySection(tab);
        Assert.Empty(Of<LanguageRow.PackagePhrase>(tab));
        Assert.Empty(Of<LanguageRow.StoryPhrase>(tab));
        return Task.CompletedTask;
    });

    [Fact]
    public Task a_section_opens_and_closes_from_its_line_and_only_the_lines_in_view_are_drawn() => WithTab(RealHost(), (window, tab) =>
    {
        Assert.Empty(Of<LanguageRow.PackagePhrase>(tab));
        tab.JumpTo("Actions");
        window.UpdateLayout();
        Button Fold() => tab.GetVisualDescendants().OfType<Button>()
            .First(b => b.GetVisualDescendants().OfType<TextBlock>().Any(t => t.Text == "Taking"));

        Fold().RaiseEvent(new RoutedEventArgs(Button.ClickEvent));
        window.UpdateLayout();

        var taking = tab.Package!.Messages.Where(m => m.Section == "Taking").Select(m => m.Id);
        Assert.Equal(taking, Of<LanguageRow.PackagePhrase>(tab).Select(row => row.Message.Id));
        Assert.Contains(tab.GetVisualDescendants().OfType<TextBox>(), box => box.Text == "Take what?" && !box.IsReadOnly);

        Fold().RaiseEvent(new RoutedEventArgs(Button.ClickEvent));
        Assert.Empty(Of<LanguageRow.PackagePhrase>(tab));

        OpenEverySection(tab);
        window.UpdateLayout();
        var drawn = tab.GetVisualDescendants().OfType<TextBox>().Count();
        Assert.InRange(drawn, 1, 200);
        return Task.CompletedTask;
    });

    [Theory]
    [InlineData("Actions", "Taking")]
    [InlineData("Characters", "Passing things on")]
    [InlineData("System", "Banner")]
    public Task a_section_opened_or_a_voice_picked_leaves_the_authors_place_on_the_screen(string group, string title) =>
        WithTab(RealHost(), async (window, tab) =>
        {
            tab.JumpTo(group);
            window.UpdateLayout();
            Button Fold() => tab.GetVisualDescendants().OfType<Button>()
                .First(b => b.GetVisualDescendants().OfType<TextBlock>().Any(t => t.Text == title));
            double Place() => Fold().TranslatePoint(default, tab)!.Value.Y;
            var before = Place();

            Fold().RaiseEvent(new RoutedEventArgs(Button.ClickEvent));
            window.UpdateLayout();
            Assert.Equal(before, Place(), 1.0);
            var first = tab.Package!.Messages.First(m => m.Section == title);
            Assert.Contains(tab.GetVisualDescendants().OfType<TextBox>(), box => box.Text == first.Template);

            tab.Voices.SelectedIndex = 1;
            await window.LanguageSettledAsync();
            window.UpdateLayout();
            Assert.Equal(before, Place(), 1.0);
        });

    [Fact]
    public Task picking_a_group_goes_to_it_and_leaves_the_picker_ready_to_pick_it_again() => WithTab(RealHost(), (window, tab) =>
    {
        OpenEverySection(tab);
        window.UpdateLayout();
        Assert.Equal(Of<LanguageRow.Group>(tab).Select(g => g.Title).Prepend("Your story"), tab.Jump.Items.Cast<string>());

        tab.Jump.SelectedItem = "Sounds";
        window.UpdateLayout();

        Assert.True(tab.ScrolledTo > 0);
        Assert.Contains(tab.GetVisualDescendants().OfType<TextBlock>(), block => block.Text == "Sounds" && block.IsEffectivelyVisible);
        Assert.Equal(-1, tab.Jump.SelectedIndex);

        tab.Jump.SelectedItem = "Your story";
        window.UpdateLayout();
        Assert.Equal(0, tab.ScrolledTo);
        return Task.CompletedTask;
    });

    // ── AC-19: the Phrases tab is as it was ─────────────────────────────────

    [Fact]
    public Task the_phrases_tab_and_its_window_list_the_storys_phrases_and_none_of_the_packages() => WithTab(RealHost(), (window, tab) =>
    {
        window.OpenPhrasesWindow();
        var package = tab.Package!.Messages.SelectMany(m => new[] { m.Id, m.Alias }).ToHashSet();
        var story = Of<LanguageRow.StoryPhrase>(tab).Select(row => row.Phrase.Key).ToArray();
        Assert.NotEmpty(story);
        foreach (var grid in new[] { window.PhrasesPane, window.PhrasesDialog!.Phrases })
        {
            Assert.Equal(story, grid.Lines.Select(line => line.Row.Key));
            Assert.DoesNotContain(grid.Lines, line => package.Contains(line.Row.Key));
        }
        return Task.CompletedTask;
    });

    // ── AC-31: a Sharpee too old for the tab ────────────────────────────────

    [Fact]
    public async Task an_older_sharpee_first_on_the_path_is_named_and_no_package_phrase_is_shown()
    {
        var bin = await OlderSharpeeAsync();
        var path = bin + Path.PathSeparator + Environment.GetEnvironmentVariable("PATH");
        // As the app finds it: the author's PATH before the bundled toolchain, which is new enough.
        var host = new NativeHostServices(CapabilityPaths.ToolchainRoot,
            () => ToolchainResolution.Resolve(null, () => path, CapabilityPaths.ToolchainRoot));
        Assert.Equal(ToolchainTier.LoginPath, host.Toolchain.Tier);
        // That version reads the Chord of its day, in which a line such as `end phrase` closes a block.
        var old = Path.Combine(Directory.CreateDirectory(Path.Combine(_scratch, "older")).FullName, "older.story");
        File.WriteAllText(old, OlderChord);

        await WithTab(host, async (window, tab) =>
        {
            Assert.Null(tab.Package);
            Assert.Empty(Of<LanguageRow.PackagePhrase>(tab));
            Assert.Empty(Of<LanguageRow.Group>(tab));
            var said = Of<LanguageRow.Words>(tab).Last().Text;
            Assert.Contains($"needs Sharpee {LanguageCatalog.NeededSharpee} or newer", said);
            Assert.Contains($"Sharpee {OlderSharpee}, from {host.ToolchainShim}", said);
            Assert.Equal("", tab.Summary);
            Assert.Null(window.PhrasePreviews);
            // The story's own phrases do not come from the package, so they are still here.
            Assert.NotEmpty(Of<LanguageRow.StoryPhrase>(tab));

            // Once Sharpee is updated, showing the tab again is enough.
            HostServices.Current = RealHost();
            await window.ShowRightTabAsync(ShellWindow.RightTab.Phrases);
            await window.ShowRightTabAsync(ShellWindow.RightTab.Language);
            await window.LanguageSettledAsync();
            Assert.NotNull(tab.Package);
            Assert.NotEmpty(Of<LanguageRow.Group>(tab));
        }, story: old);
    }

    private const string OlderChord =
        "story\n  title: Older\n  authors:\n    Test\n  id: older\n  story-version: 0.0.1\n\n" +
        "create the Shop\n  a room\n\n  A shop.\n\n" +
        "create Alex\n  a person\n  playable\n  starts in the Shop\n\n  You.\n\n" +
        "before the game starts\n  change the player to Alex\nend before\n\n" +
        "define phrase bell-rings\n  The bell rings.\nend phrase\n";

    /// <summary>
    /// The folder holding the published older `sharpee`. It is installed from npm the first
    /// time, beside the staged toolchain, and used from there afterwards.
    /// </summary>
    private static async Task<string> OlderSharpeeAsync()
    {
        var home = Path.GetFullPath(Path.Combine(CapabilityPaths.ToolchainRoot, "..", "..", $"older-sharpee-{OlderSharpee}"));
        var bin = Path.Combine(home, "node_modules", ".bin");
        if (!File.Exists(Path.Combine(bin, ToolchainResolution.ShimLeaf)))
        {
            Directory.CreateDirectory(home);
            var said = new List<string>();
            var exit = await RealHost().RunAsync(OperatingSystem.IsWindows() ? "npm.cmd" : "npm",
                new[] { "install", "--prefix", home, "--no-audit", "--no-fund", $"@sharpee/devkit@{OlderSharpee}" },
                home, said.Add, said.Add, CancellationToken.None);
            Assert.True(exit == 0, $"npm could not install @sharpee/devkit@{OlderSharpee}:\n{string.Join("\n", said)}");
        }
        return bin;
    }

    // ── The preview service ─────────────────────────────────────────────────

    private static PhrasePreviewService Service()
    {
        var host = RealHost();
        return new PhrasePreviewService(() => host.StartInfo(host.ToolchainShim!, new[] { "preview" }));
    }

    private const string Taken = "if.action.taking.taken";

    [Fact]
    public async Task the_service_gives_the_text_the_warnings_and_the_compilers_reason()
    {
        using var service = Service();
        var good = await service.PreviewAsync(Taken, "Got {the item}.", "you");
        Assert.Equal("Got the brass lamp.", good!.Text);
        Assert.Empty(good.Warnings);

        var warned = await service.PreviewAsync(Taken, "Got {itme}.", "you");
        Assert.Null(warned!.Problem);
        Assert.NotEmpty(warned.Warnings);

        var broken = await service.PreviewAsync(Taken, "Got {the itme}.", "you");
        Assert.Null(broken!.Text);
        Assert.Contains("itme", broken.Problem);

        Assert.Contains("no message", (await service.PreviewAsync("no.such", "Hm.", "you"))!.Problem);
    }

    [Fact]
    public async Task only_the_latest_ask_is_answered_and_a_phrase_does_not_overtake_the_list()
    {
        using var service = Service();
        var list = service.PreviewAllAsync(new[] { (Taken, "One."), (Taken, "Two.") }, "you");
        var asks = Enumerable.Range(0, 20).Select(i => service.PreviewAsync(Taken, $"Text {i}.", "you")).ToArray();
        var answers = await Task.WhenAll(asks);

        Assert.All(answers[..^1], Assert.Null);
        Assert.Equal("Text 19.", answers[^1]!.Text);
        Assert.Equal(new[] { "One.", "Two." }, (await list)!.Select(preview => preview.Text));
    }

    [Fact]
    public async Task a_process_that_goes_is_started_again_once_and_the_second_time_previews_are_off()
    {
        using var service = Service();
        Assert.Equal("One.", (await service.PreviewAsync(Taken, "One.", "you"))!.Text);
        var first = service.ProcessId!.Value;
        await Stop(first);

        Assert.Equal("Two.", (await service.PreviewAsync(Taken, "Two.", "you"))!.Text);
        Assert.NotEqual(first, service.ProcessId);
        Assert.Null(service.Off);
        await Stop(service.ProcessId!.Value);

        Assert.Null(await service.PreviewAsync(Taken, "Three.", "you"));
        Assert.Contains("stopped twice", service.Off);
        Assert.Null(service.ProcessId);
    }

    [Fact]
    public async Task closing_the_window_stops_the_preview_process()
    {
        var running = 0;
        await WithTab(RealHost(), (window, _) =>
        {
            running = window.PhrasePreviews!.ProcessId!.Value;
            window.Close();
            Assert.Null(window.PhrasePreviews.ProcessId);
            return Task.CompletedTask;
        });
        Assert.Throws<ArgumentException>(() => Process.GetProcessById(running));
    }

    // ── When the command goes wrong ─────────────────────────────────────────

    /// <summary>A list too long for a pipe to hold, so writing it to a process that never reads cannot finish.</summary>
    private static readonly (string, string)[] LongList =
        Enumerable.Range(0, 2000).Select(i => (Taken, $"Text {i} " + new string('x', 200))).ToArray();

    private static ProcessStartInfo Preview(NativeHostServices host) => host.StartInfo(host.ToolchainShim!, new[] { "preview" });

    [Fact]
    public async Task a_process_that_never_answers_is_stopped_and_so_is_the_one_started_after_it()
    {
        var host = ScriptHost("hang();");
        using var service = new PhrasePreviewService(() => Preview(host), TimeSpan.FromSeconds(1));

        Assert.Null(await service.PreviewAllAsync(LongList, "you"));

        Assert.Contains("stopped twice", service.Off);
        var hung = await Hung(2);
        Assert.Equal(2, hung.Length);
        foreach (var id in hung) await AssertGone(id);
    }

    [Fact]
    public async Task closing_the_service_with_a_list_in_flight_answers_null_and_leaves_no_process()
    {
        var host = ScriptHost("hang();");
        var service = new PhrasePreviewService(() => Preview(host));
        var asked = service.PreviewAllAsync(LongList, "you");
        var hung = await Hung(1);

        service.Dispose();

        Assert.Null(await asked);
        Assert.Null(service.Off);
        Assert.Null(await service.PreviewAsync(Taken, "One.", "you"));
        Assert.Equal(hung, await Hung(1));
        await AssertGone(hung[0]);
    }

    [Theory]
    [InlineData("if (command === 'messages') hang(); else process.exitCode = 1;", false)]
    [InlineData(PlayMessages + "else if (command === 'preview') hang(); else process.exitCode = 1;", true)]
    public Task closing_the_window_while_the_list_or_the_previews_are_coming_leaves_no_process(string script, bool listed) =>
        WithTab(ScriptHost(script), async (window, tab) =>
        {
            var hung = await Hung(1);

            window.Close();
            await window.LanguageSettledAsync();

            Assert.Equal(listed, tab.Package is not null);
            Assert.All(Of<LanguageRow.PackagePhrase>(tab), row => Assert.Null(row.Preview));
            Assert.DoesNotContain(Of<LanguageRow.Words>(tab), row => row.Text.Contains("Previews are off"));
            await AssertGone(Assert.Single(hung));
        }, settle: false);

    [Fact]
    public Task with_previews_off_the_tab_says_why_and_shows_none_of_the_old_ones() => WithTab(RealHost(), async (window, tab) =>
    {
        OpenEverySection(tab);
        await Stop(window.PhrasePreviews!.ProcessId!.Value);
        tab.Voices.SelectedIndex = 1;
        await window.LanguageSettledAsync();
        Assert.All(Of<LanguageRow.PackagePhrase>(tab), row => Assert.NotNull(row.Preview));

        await Stop(window.PhrasePreviews.ProcessId!.Value);
        tab.Voices.SelectedIndex = 2;
        await window.LanguageSettledAsync();

        Assert.Contains(new LanguageRow.Words(window.PhrasePreviews.Off!), tab.Rows);
        Assert.Contains("stopped twice", window.PhrasePreviews.Off);
        Assert.NotEmpty(Of<LanguageRow.PackagePhrase>(tab));
        Assert.All(Of<LanguageRow.PackagePhrase>(tab), row => Assert.Null(row.Preview));
    });

    [Fact]
    public async Task a_preview_command_that_will_not_start_turns_previews_off_and_says_so()
    {
        using var service = new PhrasePreviewService(() => RealHost().StartInfo(Path.Combine(_scratch, "no-such-sharpee"), new[] { "preview" }));
        Assert.Null(await service.PreviewAsync(Taken, "One.", "you"));
        Assert.Contains("did not start", service.Off);
    }

    [Fact]
    public Task with_no_sharpee_the_tab_says_so_and_still_lists_nothing_of_a_package() => WithTab(new NativeHostServices(null), (_, tab) =>
    {
        Assert.Null(tab.Package);
        Assert.StartsWith("Chord Ava could not find Sharpee on this computer", Of<LanguageRow.Words>(tab).Last().Text);
        Assert.Empty(Of<LanguageRow.Group>(tab));
        return Task.CompletedTask;
    });

    [Theory]
    [InlineData("process.stdout.write('not a list');", "")]
    [InlineData("process.stdout.write('{\"schemaVersion\":3}');", "")]
    [InlineData("console.error('it broke'); process.exitCode = 1;", " It said: it broke")]
    public async Task a_list_that_cannot_be_read_is_reported_with_the_version_and_what_it_said(string messages, string said)
    {
        var host = ScriptHost($"if (command === 'messages') {{ {messages} }} else console.log('Sharpee {LanguageCatalog.NeededSharpee} · Chord 4.5.0');");

        var catalog = await LanguageCatalog.ReadAsync(host, CancellationToken.None);

        Assert.Null(catalog.Messages);
        Assert.Equal($"Chord Ava could not read the list of phrases from Sharpee {LanguageCatalog.NeededSharpee} ({host.ToolchainShim}).{said}", catalog.Why);
    }

    private static async Task Stop(int id)
    {
        using var process = Process.GetProcessById(id);
        process.Kill(entireProcessTree: true);
        await process.WaitForExitAsync();
    }
}
