// Renaming a phrase in the Phrases grid, on the real window under headless Avalonia
// (issue 932; ADR-415 D4 and D6; David, 2026-12-17: D-10): the definition and every use, a
// thing's own text, a phrasebook entry and another language's entry change as one transaction
// that saves nothing; a taken name, a story in error, a story with tests that is not built and
// text that has moved are each refused with nothing changed; the story's test claims follow
// the rename, its undo and a check that fails; and a refusal keeps the typed name in its box,
// outlined, with the reason under the rows.
//
// STUB JUSTIFICATION (rule 13a): the pane door is RecordingPaneDoor, because headless Avalonia
// has no web engine, so the Testing page here is ScriptedTestingPage: scaffolding that answers
// the shell's `renameEmitted` script the way the page does (the changed tree files as a tree
// write, then `{renamed:…}`). The page's own rename is tested for real in
// tools/ide/web/testing-surface/tests/rename-emitted.test.ts and
// packages/branch-tester/tests/rename-emitted-claims.test.ts, on the same stationer tree.
// Everything else here is real: the AvaloniaEdit documents and their histories, the story's
// file map, the check while typing, and the vendored toolchain (SHARPEE_IDE_TOOLCHAIN)
// composing a scratch copy of test-stories/stationer.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using System.Text.Json;
using System.Text.Json.Nodes;
using Avalonia.Controls;
using Avalonia.Headless;
using Avalonia.Input;
using Avalonia.Interactivity;
using PaneHost.Hosting;
using PaneHost.Protocol;
using PaneHost.Shell;

namespace PaneHost.Tests;

[Collection(AppStateCollection.Name)]
public sealed class PhraseRenameTests : IDisposable
{
    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "rename-" + Guid.NewGuid().ToString("N"));

    public PhraseRenameTests()
    {
        Directory.CreateDirectory(_scratch);
        ShellState.DirectoryOverride = Path.Combine(_scratch, "state");
    }

    public void Dispose()
    {
        ShellState.DirectoryOverride = null;
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    /// <summary>
    /// The Testing page as the shell sees it: it answers a `renameEmitted` script by renaming
    /// the claims in the tree's files, posting those files and then the cards it changed.
    /// </summary>
    private sealed class ScriptedTestingPage(ShellWindow window, RecordingPaneDoor door, StoryProject project)
    {
        /// <summary>Every rename the shell asked for, in order.</summary>
        public List<JsonObject> Requests { get; } = new();

        /// <summary>When set, the page refuses with this word and changes nothing.</summary>
        public string? Refuses { get; set; }

        /// <summary>When true, the page does not answer at all.</summary>
        public bool Silent { get; set; }

        public void Attach() => door.Answer = (view, script) =>
        {
            const string call = ".renameEmitted(";
            var at = script.LastIndexOf(call, StringComparison.Ordinal);
            if (!ReferenceEquals(view, window.TestingWeb) || at < 0) return null;
            var request = JsonNode.Parse(script[(at + call.Length)..^1])!.AsObject();
            Requests.Add(request);
            if (Silent) return null;
            if (Refuses is { } word)
            {
                Post(new JsonObject { ["renamed"] = new JsonObject { ["refused"] = word } });
                return null;
            }

            var from = request["from"]!.GetValue<string>();
            var to = request["to"]!.GetValue<string>();
            var only = request["cards"]?.AsArray().Select(card => card!.GetValue<string>()).ToHashSet();
            var ids = new[] { from }.Concat(request["things"]!.AsArray().Select(thing => $"{thing!.GetValue<string>()}.{from}"));
            var claims = ids.ToDictionary(id => $"emitted {id}", id => $"emitted {id[..^from.Length]}{to}");

            var written = new JsonObject();
            var changed = new JsonArray();
            foreach (var path in Directory.GetFiles(project.TestsTree!, "*.json"))
            {
                var node = JsonNode.Parse(File.ReadAllText(path))!;
                if (node["cards"] is not JsonArray cards) continue;
                var text = File.ReadAllText(path);
                foreach (var card in cards)
                {
                    var id = card!["id"]!.GetValue<string>();
                    if (only is not null && !only.Contains(id)) continue;
                    var states = card["assertions"]?["states"]?.AsArray().Select(s => s!.GetValue<string>()).ToList() ?? new();
                    if (!states.Any(claims.ContainsKey)) continue;
                    changed.Add(id);
                    foreach (var (old, renamed) in claims) text = text.Replace($"\"{old}\"", $"\"{renamed}\"", StringComparison.Ordinal);
                }
                if (text != File.ReadAllText(path)) written[Path.GetFileName(path)] = text;
            }
            if (written.Count > 0)
                Post(new JsonObject { ["tree"] = new JsonObject { ["written"] = written, ["removed"] = new JsonArray() } });
            Post(new JsonObject { ["renamed"] = new JsonObject { ["cards"] = changed } });
            return null;
        };

        private void Post(JsonObject body) =>
            door.Post(window.TestingWeb, "testingSurface", body.ToJsonString(), door.Opened[^1].LoadId);
    }

    /// <summary>The window with a scratch copy of the stationer story open and the Phrases tab showing.</summary>
    /// <param name="body">The test.</param>
    /// <param name="tree">False takes the copy's test tree away before the story is opened.</param>
    /// <param name="broken">
    /// True plants an error in the copy before it is opened. Opening a story builds it, so this
    /// is how a story comes to be open and not built, with no Testing page loaded; the test
    /// mends the error in the editor with <see cref="Mend"/>.
    /// </param>
    private Task WithStory(Func<ShellWindow, StoryProject, ScriptedTestingPage, Task> body, bool tree = true, bool broken = false) =>
        HeadlessShell.RunAsync(async () =>
        {
            var previous = HostServices.Current;
            HostServices.Current = new NativeHostServices(CapabilityPaths.ToolchainRoot);
            try
            {
                var door = new RecordingPaneDoor();
                var window = new ShellWindow(door, Path.Combine(_scratch, "app-data"), runStartup: false);
                window.Show();
                window.UpdateLayout();
                window.EditCheckDelay = TimeSpan.FromMilliseconds(40);
                window.ClaimsRenameWait = TimeSpan.FromMilliseconds(300);
                var project = StationerCopy.Into(_scratch);
                if (!tree) Directory.Delete(project.TestsTree!, recursive: true);
                if (broken)
                {
                    var text = File.ReadAllText(project.StoryFile);
                    // The first such line only, which is the one Mend puts right.
                    var at = text.IndexOf(Whole, StringComparison.Ordinal);
                    Assert.True(at >= 0, "the story has no line to break");
                    File.WriteAllText(project.StoryFile, text.Remove(at, Whole.Length).Insert(at, Broken));
                }
                await window.OpenProjectAsync(project);
                await window.OpenAsync(project.StoryFile);
                window.RightTabs.ActiveIndex = (int)ShellWindow.RightTab.Phrases;
                await window.ShowRightTabAsync(ShellWindow.RightTab.Phrases);
                window.UpdateLayout();
                var page = new ScriptedTestingPage(window, door, project);
                page.Attach();
                if (!broken) await Listed(window, "till-bell");
                await body(window, project, page);
            }
            finally { HostServices.Current = previous; }
        });

    /// <summary>A line of the story that uses a phrase, and the same line naming a phrase that does not exist.</summary>
    private const string Whole = "    phrase price-note\n";
    private const string Broken = "    phrase price-nope\n";

    /// <summary>Mends the planted error in the editor, without saving, and waits for the clean check.</summary>
    private static async Task Mend(ShellWindow window, StoryProject project)
    {
        await window.OpenAsync(project.StoryFile);
        var document = window.Editor.Document;
        var at = document.Text.IndexOf(Broken, StringComparison.Ordinal);
        Assert.True(at >= 0, "the planted error is not in the editor");
        document.Replace(at, Broken.Length, Whole);
        await Listed(window, "till-bell");
        Assert.Empty(Errors(window));
    }

    // ── Driving the grid ────────────────────────────────────────────────────

    private static PhraseGridLine Line(ShellWindow window, string key) =>
        window.PhrasesPane.Lines.Single(line => line.Row.Key == key);

    private static async Task Listed(ShellWindow window, string key)
    {
        for (var i = 0; i < 1000 && window.PhrasesPane.Lines.All(line => line.Row.Key != key); i++) await Task.Delay(10);
        Assert.Contains(window.PhrasesPane.Lines, line => line.Row.Key == key);
        await window.EditCheckSettledAsync();
        window.UpdateLayout();
    }

    /// <summary>Asks for a rename as the grid does, and waits for it to end.</summary>
    private static async Task<bool> Rename(ShellWindow window, string key, string typed)
    {
        var went = await window.RenamePhraseAsync(window.PhrasesPane, Line(window, key).Row, typed);
        await window.EditCheckSettledAsync();
        window.UpdateLayout();
        return went;
    }

    private static string Text(ShellWindow window, string file) => window.CurrentText(file) ?? File.ReadAllText(file);

    private static string Fragment(StoryProject project) => Path.Combine(project.Folder, "back-shelf.chord");

    private static string Card(StoryProject project) => Path.Combine(project.TestsTree!, "stamain1.json");

    private static IReadOnlyList<ComposeDiagnosticRecord> Errors(ShellWindow window) =>
        window.ProblemRows.Where(record => record.Severity == ComposeSeverity.Error).ToList();

    /// <summary>The lines the window has said in the Build tab.</summary>
    private static string[] Reported(ShellWindow window) => (window.BuildLog.Text ?? string.Empty).Split('\n');

    /// <summary>How many times a whole name stands in a text: not as part of a longer name.</summary>
    private static int Count(string text, string name)
    {
        static bool InName(char c) => char.IsLetterOrDigit(c) || c == '-';
        var count = 0;
        for (var at = text.IndexOf(name, StringComparison.Ordinal); at >= 0; at = text.IndexOf(name, at + 1, StringComparison.Ordinal))
        {
            var before = at == 0 || !InName(text[at - 1]);
            var after = at + name.Length == text.Length || !InName(text[at + name.Length]);
            if (before && after) count++;
        }
        return count;
    }

    /// <summary>Types text at the end of a file, in its tab, and waits for the check.</summary>
    private static async Task TypeAtEnd(ShellWindow window, string file, string typed)
    {
        await window.OpenAsync(file);
        window.Editor.Document.Insert(window.Editor.Document.TextLength, typed);
        await window.EditCheckSettledAsync();
    }

    // ── A rename that goes through (criteria 6, 11, 13, 16, 23, 25) ─────────

    [Fact]
    public Task a_rename_changes_the_definition_and_every_use_and_the_count_stays() => WithStory(async (window, project, _) =>
    {
        var before = Text(window, project.StoryFile);
        var uses = Line(window, "till-bell").Row.UseCount;
        var written = Count(before, "till-bell");
        var onDisk = File.ReadAllBytes(project.StoryFile);

        Assert.True(await Rename(window, "till-bell", "shop-chime"));

        var after = Text(window, project.StoryFile);
        Assert.Equal(0, Count(after, "till-bell"));
        Assert.Equal(written, Count(after, "shop-chime"));
        Assert.Equal(before.Replace("till-bell", "shop-chime", StringComparison.Ordinal), after);
        Assert.Empty(Errors(window));
        Assert.Equal(uses, Line(window, "shop-chime").Row.UseCount);
        Assert.DoesNotContain(window.PhrasesPane.Lines, line => line.Row.Key == "till-bell");
        // Nothing is saved, and the grid says what changed.
        Assert.Equal(onDisk, File.ReadAllBytes(project.StoryFile));
        Assert.True(window.IsDirty(project.StoryFile));
        Assert.Equal($"till-bell is now shop-chime, in {written} places.", window.PhrasesPane.Notice);
        Assert.Equal("shop-chime", window.PhrasesPane.Selected);
        Assert.Null(window.PhrasesPane.RefusedName);
    }, tree: false);

    [Theory]
    [InlineData("rank-clerk", "rank-junior", "says rank-junior")]
    [InlineData("getting-hungry", "getting-peckish", "says getting-peckish")]
    [InlineData("opening-hours", "shop-hours", "return phrase shop-hours from")]
    [InlineData("till-note", "drawer-note", "note phrase drawer-note")]
    public Task a_rename_reaches_a_rank_a_hunger_band_a_channels_return_and_a_record_member(string from, string to, string line) =>
        WithStory(async (window, project, _) =>
        {
            Assert.True(await Rename(window, from, to));

            var after = Text(window, project.StoryFile);
            Assert.Contains(line, after, StringComparison.Ordinal);
            Assert.Equal(0, Count(after, from));
            Assert.Empty(Errors(window));
            Assert.Contains(window.PhrasesPane.Lines, row => row.Row.Key == to);
        }, tree: false);

    [Fact]
    public Task a_rename_carries_a_things_own_text_and_a_phrasebook_entry() => WithStory(async (window, project, _) =>
    {
        var things = window.Phrases!.Rows.Where(r => r.Entry.Thing is not null && r.Entry.Name == "price-note").Select(r => r.Entry.Thing).ToList();
        Assert.NotEmpty(things);
        Assert.Contains(window.Phrases.Rows, r => r.Phrasebook == "counter-voice" && r.Key == "price-note");

        Assert.True(await Rename(window, "price-note", "price-slip"));

        Assert.Empty(Errors(window));
        var rows = window.Phrases!.Rows;
        Assert.DoesNotContain(rows, r => r.Entry.Name == "price-note" || r.Key == "price-note");
        Assert.Equal(things, rows.Where(r => r.Entry.Thing is not null && r.Entry.Name == "price-slip").Select(r => r.Entry.Thing).ToList());
        Assert.Contains(rows, r => r.Phrasebook == "counter-voice" && r.Key == "price-slip");
        Assert.Contains("  phrase price-slip:", Text(window, project.StoryFile), StringComparison.Ordinal);
    }, tree: false);

    [Fact]
    public Task a_rename_carries_another_languages_entry() => WithStory(async (window, project, _) =>
    {
        Assert.Contains("define phrases fr-FR\n  need-stamp:", Text(window, project.StoryFile), StringComparison.Ordinal);

        Assert.True(await Rename(window, "need-stamp", "need-seal"));

        Assert.Empty(Errors(window));
        var french = window.Phrases!.Rows.Where(r => r.Locale == "fr-FR").Select(r => r.Key).ToList();
        Assert.Contains("need-seal", french);
        Assert.DoesNotContain("need-stamp", french);
        Assert.Contains("define phrases fr-FR\n  need-seal:", Text(window, project.StoryFile), StringComparison.Ordinal);
        Assert.Equal(0, Count(Text(window, project.StoryFile), "need-stamp"));
    }, tree: false);

    [Fact]
    public Task a_rename_goes_through_beside_unsaved_edits_in_both_files_and_saves_nothing() => WithStory(async (window, project, _) =>
    {
        var fragment = Fragment(project);
        var (storyOnDisk, fragmentOnDisk) = (File.ReadAllBytes(project.StoryFile), File.ReadAllBytes(fragment));
        await TypeAtEnd(window, fragment, "\n## typed in the fragment\n");
        await TypeAtEnd(window, project.StoryFile, "\n## typed in the story\n");
        Assert.Empty(Errors(window));

        Assert.True(await Rename(window, "dusty-label", "dusty-tag"));

        Assert.Empty(Errors(window));
        foreach (var (file, typed) in new[] { (project.StoryFile, "## typed in the story"), (fragment, "## typed in the fragment") })
        {
            var text = Text(window, file);
            Assert.Contains(typed, text, StringComparison.Ordinal);
            Assert.Equal(0, Count(text, "dusty-label"));
            Assert.True(Count(text, "dusty-tag") > 0, $"{Path.GetFileName(file)} has no dusty-tag");
            Assert.True(window.OpenDocumentIndex(file) >= 0);
            Assert.True(window.IsDirty(file));
        }
        Assert.Equal(storyOnDisk, File.ReadAllBytes(project.StoryFile));
        Assert.Equal(fragmentOnDisk, File.ReadAllBytes(fragment));
        Assert.EndsWith("in 2 files.", window.PhrasesPane.Notice);

        // Saved, the story on disk is the story the clean check read.
        foreach (var file in new[] { fragment, project.StoryFile })
        {
            await window.OpenAsync(file);
            await window.SaveAsync();
            Assert.Equal(Text(window, file), File.ReadAllText(file));
        }
        await window.EditCheckSettledAsync();
        Assert.Empty(Errors(window));
    }, tree: false);

    // ── Refused, with nothing changed, and shown as D-10 says ───────────────

    /// <summary>A refusal: nothing changed anywhere, the typed name is still in its outlined box, and the line says why.</summary>
    private static void AssertRefused(ShellWindow window, StoryProject project, string key, string typed, string storyBefore, string why)
    {
        Assert.Equal(storyBefore, Text(window, project.StoryFile));
        var line = Line(window, key);
        Assert.Equal(typed, line.NameBox!.Text);
        Assert.True(line.NameRefused, "the name box is not outlined");
        Assert.Equal(typed, window.PhrasesPane.RefusedName);
        Assert.Equal($"{why} This one is still {key}.", window.PhrasesPane.Notice);
    }

    [Fact]
    public Task a_taken_name_is_refused_whether_a_phrase_a_things_own_text_or_a_phrasebook_has_it() => WithStory(async (window, project, _) =>
    {
        var before = Text(window, project.StoryFile);
        var taken = PhraseSourceEdit.TakenNames(window.Phrases!);
        // The names a rename may not take include a thing's own text's and a phrasebook entry's.
        Assert.All(window.Phrases!.Rows.Where(r => r.Entry.Thing is not null && r.Entry.Name is not null), r => Assert.Contains(r.Entry.Name!, taken));
        Assert.All(window.Phrases.Rows.Where(r => r.Phrasebook is not null), r => Assert.Contains(r.Key, taken));

        Assert.False(await Rename(window, "till-bell", "price-note"));

        AssertRefused(window, project, "till-bell", "price-note", before, "price-note is already a phrase.");
        Assert.False(window.IsDirty(project.StoryFile));
    }, tree: false);

    [Theory]
    [InlineData("Till Bell")]
    [InlineData("till.bell")]
    [InlineData("br")]
    public Task a_name_that_cannot_be_a_name_is_refused(string typed) => WithStory(async (window, project, _) =>
    {
        var before = Text(window, project.StoryFile);

        Assert.False(await Rename(window, "till-bell", typed));

        AssertRefused(window, project, "till-bell", typed, before,
            $"“{typed}” cannot be a name: use lower-case letters, digits and hyphens, starting with a letter.");
    }, tree: false);

    [Fact]
    public Task typing_in_a_refused_name_or_pressing_escape_clears_the_refusal() => WithStory(async (window, project, _) =>
    {
        Assert.False(await Rename(window, "till-bell", "price-note"));
        var line = Line(window, "till-bell");
        Assert.True(line.NameRefused);

        line.NameBox!.Text = "price-not";
        // TextChanged is posted, so the outline goes on the next turn of the dispatcher.
        for (var i = 0; i < 200 && line.NameRefused; i++) await Task.Delay(10);
        Assert.False(line.NameRefused);
        Assert.Null(window.PhrasesPane.Notice);
        Assert.Null(window.PhrasesPane.RefusedName);

        Assert.False(await Rename(window, "till-bell", "price-note"));
        line = Line(window, "till-bell");
        line.NameBox!.Focus();
        window.KeyPress(Key.Escape, RawInputModifiers.None, PhysicalKey.Escape, null);
        window.KeyRelease(Key.Escape, RawInputModifiers.None, PhysicalKey.Escape, null);
        for (var i = 0; i < 200 && line.NameRefused; i++) await Task.Delay(10);
        Assert.Equal("till-bell", line.NameBox.Text);
        Assert.False(line.NameRefused);
        Assert.Null(window.PhrasesPane.Notice);
    }, tree: false);

    [Fact]
    public Task enter_in_the_name_box_and_the_rename_button_both_ask_for_the_rename() => WithStory(async (window, project, _) =>
    {
        var line = Line(window, "till-bell");
        Assert.False(line.Rename!.IsVisible);
        line.NameBox!.Focus();
        line.NameBox.Text = "shop-chime";
        for (var i = 0; i < 200 && !line.Rename.IsVisible; i++) await Task.Delay(10);
        Assert.True(line.Rename.IsVisible, "a typed name shows no Rename button");
        window.KeyPress(Key.Enter, RawInputModifiers.None, PhysicalKey.Enter, "\r");
        window.KeyRelease(Key.Enter, RawInputModifiers.None, PhysicalKey.Enter, "\r");
        await Listed(window, "shop-chime");
        Assert.Equal(0, Count(Text(window, project.StoryFile), "till-bell"));

        line = Line(window, "shop-chime");
        line.NameBox!.Text = "till-bell";
        for (var i = 0; i < 200 && !line.Rename!.IsVisible; i++) await Task.Delay(10);
        line.Rename!.RaiseEvent(new RoutedEventArgs(Button.ClickEvent));
        await Listed(window, "till-bell");
        Assert.Equal(0, Count(Text(window, project.StoryFile), "shop-chime"));
    }, tree: false);

    [Fact]
    public Task while_the_story_has_an_error_a_rename_is_refused_and_goes_through_once_it_is_fixed() => WithStory(async (window, project, _) =>
    {
        await window.OpenAsync(project.StoryFile);
        var document = window.Editor.Document;
        var at = document.Text.IndexOf("    phrase price-note\n", StringComparison.Ordinal);
        Assert.True(at >= 0);
        document.Replace(at, "    phrase price-note".Length, "    phrase price-nope");
        await window.EditCheckSettledAsync();
        Assert.NotEmpty(Errors(window));
        var broken = Text(window, project.StoryFile);

        Assert.False(await Rename(window, "till-bell", "shop-chime"));

        AssertRefused(window, project, "till-bell", "shop-chime", broken, "Fix the errors in your story first.");

        document.Replace(at, "    phrase price-nope".Length, "    phrase price-note");
        await window.EditCheckSettledAsync();
        Assert.Empty(Errors(window));
        Assert.True(await Rename(window, "till-bell", "shop-chime"));
        Assert.Equal(0, Count(Text(window, project.StoryFile), "till-bell"));
        Assert.Empty(Errors(window));
    }, tree: false);

    [Fact]
    public Task a_story_with_tests_that_has_not_been_built_is_not_renamed() => WithStory(async (window, project, page) =>
    {
        // The build on open failed on the planted error, so there is no bundle and no Testing page.
        Assert.False(project.IsBuilt);
        Assert.False(window.TestRunButtonEnabled, "a Testing page is loaded for a story that is not built");
        await Mend(window, project);
        var before = Text(window, project.StoryFile);
        var onDisk = File.ReadAllBytes(project.StoryFile);
        var card = File.ReadAllBytes(Card(project));

        Assert.False(await Rename(window, "till-bell", "shop-chime"));

        AssertRefused(window, project, "till-bell", "shop-chime", before, "Build your story first, so its tests are renamed too.");
        Assert.Equal(onDisk, File.ReadAllBytes(project.StoryFile));
        Assert.Equal(card, File.ReadAllBytes(Card(project)));
        Assert.Empty(page.Requests);
    }, tree: true, broken: true);

    [Fact]
    public Task the_same_story_with_no_tests_is_renamed_without_being_built() => WithStory(async (window, project, page) =>
    {
        Assert.False(project.IsBuilt);
        await Mend(window, project);

        Assert.True(await Rename(window, "till-bell", "shop-chime"));

        Assert.Equal(0, Count(Text(window, project.StoryFile), "till-bell"));
        Assert.Empty(Errors(window));
        Assert.Empty(page.Requests);
    }, tree: false, broken: true);

    [Fact]
    public Task a_rename_worked_out_against_text_a_file_no_longer_has_is_refused_whole() => WithStory(async (window, project, _) =>
    {
        var fragment = Fragment(project);
        var texts = new Dictionary<string, string>(StringComparer.Ordinal)
        {
            [project.StoryFile] = Text(window, project.StoryFile),
            [fragment] = File.ReadAllText(fragment),
        };
        var edit = PhraseSourceEdit.Rename(window.Phrases!, Line(window, "dusty-label").Row, "dusty-tag",
            file => file is null ? new PhraseSource(project.StoryFile, texts[project.StoryFile])
                : file == "back-shelf.chord" ? new PhraseSource(fragment, texts[fragment]) : null);
        Assert.NotNull(edit.Transaction);
        Assert.Equal(2, edit.Transaction!.ComputedAgainst.Count);

        // The fragment moves between working the rename out and landing it.
        File.WriteAllText(fragment, "## moved\n" + texts[fragment]);
        var story = Text(window, project.StoryFile);

        var result = window.Land(edit.Transaction);

        var refused = Assert.IsType<TransactionResult.Refused>(result);
        Assert.Equal(fragment, refused.File);
        Assert.Equal(story, Text(window, project.StoryFile));
        Assert.False(window.IsDirty(project.StoryFile));
        Assert.Equal(-1, window.OpenDocumentIndex(fragment));
    }, tree: false);

    // ── The story's test claims (criteria 21, 22, 24; the page is scripted) ─

    [Fact]
    public Task the_claims_are_renamed_on_disk_with_the_rename_while_the_source_is_unsaved() => WithStory(async (window, project, page) =>
    {
        var story = File.ReadAllBytes(project.StoryFile);
        var card = File.ReadAllText(Card(project));

        Assert.True(await Rename(window, "price-note", "price-slip"));

        var request = Assert.Single(page.Requests);
        Assert.Equal("price-note", request["from"]!.GetValue<string>());
        Assert.Equal("price-slip", request["to"]!.GetValue<string>());
        // Both things with their own text under the name: the list's block, and the till's line.
        Assert.Equal(new[] { "price-list", "till" }, request["things"]!.AsArray().Select(t => t!.GetValue<string>()).Order());
        Assert.Null(request["cards"]);
        Assert.Equal(
            card.Replace("\"emitted price-list.price-note\"", "\"emitted price-list.price-slip\"", StringComparison.Ordinal)
                .Replace("\"emitted price-note\"", "\"emitted price-slip\"", StringComparison.Ordinal),
            File.ReadAllText(Card(project)));
        Assert.Contains("\"the lamp is on\"", File.ReadAllText(Card(project)), StringComparison.Ordinal);
        Assert.Equal(story, File.ReadAllBytes(project.StoryFile));
        Assert.True(window.IsDirty(project.StoryFile));
    });

    [Theory]
    [InlineData("busy", "The Tests tab is busy, so your tests could not be renamed. Try again in a moment.")]
    [InlineData("locked", "Your tests cannot be changed here; the Tests tab says why.")]
    [InlineData(null, "Your tests could not be renamed.")]
    public Task when_the_page_cannot_rename_the_source_change_is_taken_back(string? refuses, string why) => WithStory(async (window, project, page) =>
    {
        page.Refuses = refuses;
        page.Silent = refuses is null;
        var before = Text(window, project.StoryFile);
        var card = File.ReadAllBytes(Card(project));

        Assert.False(await Rename(window, "price-note", "price-slip"));

        AssertRefused(window, project, "price-note", "price-slip", before, why);
        Assert.Equal(card, File.ReadAllBytes(Card(project)));
        Assert.False(window.IsDirty(project.StoryFile));
        // Nothing is left to redo: the author cannot bring a refused rename back.
        window.RedoInEditor();
        Assert.Equal(before, Text(window, project.StoryFile));
    });

    [Fact]
    public Task a_name_the_compiler_refuses_is_taken_back_everywhere_and_its_message_is_shown() => WithStory(async (window, project, page) =>
    {
        var before = Text(window, project.StoryFile);
        var onDisk = File.ReadAllBytes(project.StoryFile);
        var card = File.ReadAllBytes(Card(project));

        // `phrase present` is a channel push to Chord, not a phrase line.
        Assert.False(await Rename(window, "till-bell", "present"));

        Assert.Equal(before, Text(window, project.StoryFile));
        Assert.Equal(onDisk, File.ReadAllBytes(project.StoryFile));
        Assert.Equal(card, File.ReadAllBytes(Card(project)));
        Assert.Empty(Errors(window));
        // The page was asked to rename, and then to rename back in the card it changed.
        Assert.Equal(2, page.Requests.Count);
        Assert.Equal(("present", "till-bell"), (page.Requests[1]["from"]!.GetValue<string>(), page.Requests[1]["to"]!.GetValue<string>()));
        Assert.Equal(new[] { "staturn1" }, page.Requests[1]["cards"]!.AsArray().Select(c => c!.GetValue<string>()));
        // The grid shows the compiler's own message, and the name the phrase still has.
        var line = Line(window, "till-bell");
        Assert.Equal("present", line.NameBox!.Text);
        Assert.True(line.NameRefused);
        Assert.EndsWith(" This one is still till-bell.", window.PhrasesPane.Notice);
        Assert.DoesNotContain("did not check clean", window.PhrasesPane.Notice!, StringComparison.Ordinal);
    });

    [Fact]
    public Task one_undo_takes_the_rename_back_in_both_files_and_in_the_tests_and_redo_makes_it_again() => WithStory(async (window, project, page) =>
    {
        var fragment = Fragment(project);
        // A claim on a phrase that is written in the story file and used in the fragment.
        File.WriteAllText(Card(project), File.ReadAllText(Card(project))
            .Replace("\"emitted till-bell\",", "\"emitted dusty-label\",\n          \"emitted till-bell\",", StringComparison.Ordinal));
        var card = File.ReadAllBytes(Card(project));
        var (story, shelf) = (Text(window, project.StoryFile), File.ReadAllText(fragment));
        var (storyOnDisk, shelfOnDisk) = (File.ReadAllBytes(project.StoryFile), File.ReadAllBytes(fragment));

        Assert.True(await Rename(window, "dusty-label", "dusty-tag"));
        Assert.Contains("\"emitted dusty-tag\"", File.ReadAllText(Card(project)), StringComparison.Ordinal);

        await window.OpenAsync(fragment);
        window.UndoInEditor();
        await window.PhraseRenameSettledAsync();
        await window.EditCheckSettledAsync();

        Assert.Equal(story, Text(window, project.StoryFile));
        Assert.Equal(shelf, Text(window, fragment));
        Assert.Equal(card, File.ReadAllBytes(Card(project)));
        Assert.Equal(storyOnDisk, File.ReadAllBytes(project.StoryFile));
        Assert.Equal(shelfOnDisk, File.ReadAllBytes(fragment));
        Assert.Empty(Errors(window));
        var back = page.Requests[^1];
        Assert.Equal(("dusty-tag", "dusty-label"), (back["from"]!.GetValue<string>(), back["to"]!.GetValue<string>()));
        Assert.Equal(new[] { "staturn1" }, back["cards"]!.AsArray().Select(c => c!.GetValue<string>()));

        window.RedoInEditor();
        await window.PhraseRenameSettledAsync();
        await window.EditCheckSettledAsync();

        Assert.Equal(0, Count(Text(window, project.StoryFile), "dusty-label"));
        Assert.Equal(0, Count(Text(window, fragment), "dusty-label"));
        Assert.Contains("\"emitted dusty-tag\"", File.ReadAllText(Card(project)), StringComparison.Ordinal);
        var again = page.Requests[^1];
        Assert.Equal(("dusty-label", "dusty-tag"), (again["from"]!.GetValue<string>(), again["to"]!.GetValue<string>()));
        Assert.Equal(new[] { "staturn1" }, again["cards"]!.AsArray().Select(c => c!.GetValue<string>()));
    });

    [Fact]
    public Task an_undo_is_refused_naming_the_file_typed_in_since_and_changes_nothing() => WithStory(async (window, project, page) =>
    {
        var fragment = Fragment(project);
        File.WriteAllText(Card(project), File.ReadAllText(Card(project))
            .Replace("\"emitted till-bell\",", "\"emitted dusty-label\",\n          \"emitted till-bell\",", StringComparison.Ordinal));
        Assert.True(await Rename(window, "dusty-label", "dusty-tag"));
        var card = File.ReadAllBytes(Card(project));
        var requests = page.Requests.Count;

        await TypeAtEnd(window, fragment, "\n## typed after the rename\n");
        var (story, shelf) = (Text(window, project.StoryFile), Text(window, fragment));
        await window.OpenAsync(project.StoryFile);
        window.UndoInEditor();
        await window.PhraseRenameSettledAsync();

        Assert.Equal(story, Text(window, project.StoryFile));
        Assert.Equal(shelf, Text(window, fragment));
        Assert.Equal(card, File.ReadAllBytes(Card(project)));
        Assert.Equal(requests, page.Requests.Count);
        Assert.Contains(Reported(window), line => line.Contains("undo: back-shelf.chord has changed since", StringComparison.Ordinal));
    });

    [Fact]
    public Task when_the_page_cannot_rename_back_on_an_undo_the_source_goes_back_to_agree_with_the_tests() => WithStory(async (window, project, page) =>
    {
        Assert.True(await Rename(window, "price-note", "price-slip"));
        var renamed = Text(window, project.StoryFile);
        var card = File.ReadAllBytes(Card(project));

        page.Refuses = "busy";
        window.UndoInEditor();
        await window.PhraseRenameSettledAsync();

        Assert.Equal(renamed, Text(window, project.StoryFile));
        Assert.Equal(card, File.ReadAllBytes(Card(project)));
        Assert.Contains(Reported(window), line => line.StartsWith("undo: The Tests tab is busy", StringComparison.Ordinal)
            && line.EndsWith("Nothing was changed.", StringComparison.Ordinal));
    });
}
