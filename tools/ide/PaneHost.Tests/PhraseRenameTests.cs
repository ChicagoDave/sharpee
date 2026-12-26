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
// write, then `{renamed:…}` carrying the request's id). It can also hold a request and answer
// it later, refuse, or stay silent, which is how the cases where the page is slow or cannot
// rename are reached. The page's own rename is tested for real in
// tools/ide/web/testing-surface/tests/rename-emitted.test.ts and
// packages/branch-tester/tests/rename-emitted-claims.test.ts, on the same stationer tree.
// REAL-PATH TEST for the seam itself, the shell's request reaching the real page and the
// page's tree write and answer coming back: the app's exit-state run (ProbePhraseRenameAsync
// in ShellWindow.PhraseRenameProbe.cs), judged by tools/ide/check-real-pages.sh (issue 961).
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

        /// <summary>
        /// When set, says what the page does with each request, by its number from 1, in place
        /// of the two above: <see cref="Renames"/>, <see cref="StaysSilent"/>, <see cref="Holds"/>,
        /// or a word to refuse with.
        /// </summary>
        public Func<int, string>? Decide { get; set; }

        /// <summary>Called with each request's number as it arrives, before the page acts on it.</summary>
        public Action<int>? Arrived { get; set; }

        public const string Renames = "renames", StaysSilent = "silent", Holds = "holds";

        private readonly List<JsonObject> _held = new();

        /// <summary>Closes the door, as when the panes are put aside: no Testing page is loaded after this.</summary>
        public void Gone() => door.Close();

        /// <summary>Has the page act on every request it held, in order, as a slow page does in the end.</summary>
        public void AnswerHeld()
        {
            foreach (var request in _held.ToList()) Rename(request);
            _held.Clear();
        }

        public void Attach() => door.Answer = (view, script) =>
        {
            const string call = ".renameEmitted(";
            var at = script.LastIndexOf(call, StringComparison.Ordinal);
            if (!ReferenceEquals(view, window.TestingWeb) || at < 0) return null;
            var request = JsonNode.Parse(script[(at + call.Length)..^1])!.AsObject();
            Requests.Add(request);
            Arrived?.Invoke(Requests.Count);
            var does = Decide?.Invoke(Requests.Count) ?? (Silent ? StaysSilent : Refuses ?? Renames);
            switch (does)
            {
                case StaysSilent: break;
                case Holds: _held.Add(request); break;
                case Renames: Rename(request); break;
                default:
                    Post(new JsonObject { ["renamed"] = new JsonObject { ["refused"] = does, ["id"] = request["id"]!.GetValue<string>() } });
                    break;
            }
            return null;
        };

        /// <summary>Renames the claims in the tree's files, posts those files, and then the answer.</summary>
        private void Rename(JsonObject request)
        {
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
            Post(new JsonObject { ["renamed"] = new JsonObject { ["cards"] = changed, ["id"] = request["id"]!.GetValue<string>() } });
        }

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
    /// <param name="prepare">Changes the copy on disk before it is opened.</param>
    private Task WithStory(Func<ShellWindow, StoryProject, ScriptedTestingPage, Task> body, bool tree = true, bool broken = false,
        Action<StoryProject>? prepare = null) =>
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
                prepare?.Invoke(project);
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

    // The two places ADR-421 adds: an entry of a list under `say`, and the phrase an
    // `interrupts` line cuts in with. The story has neither, so the copy is given both.
    [Theory]
    [InlineData("pell-hum", "pell-tune", "      phrase pell-tune when Mr Pell is not interrupted\n")]
    [InlineData("pell-sorts", "pell-tidies", "  interrupts Mr Pell:\n    phrase pell-tidies\n")]
    public Task a_rename_reaches_a_say_list_and_a_cut_in(string from, string to, string line) =>
        WithStory(async (window, project, _) =>
        {
            var before = Text(window, project.StoryFile);
            Assert.Empty(Errors(window));

            Assert.True(await Rename(window, from, to));

            var after = Text(window, project.StoryFile);
            Assert.Contains(line, after, StringComparison.Ordinal);
            Assert.Equal(before.Replace(from, to, StringComparison.Ordinal), after);
            // Composed by the real compiler, which finds the new name in every place.
            Assert.Empty(Errors(window));
            Assert.Contains(window.PhrasesPane.Lines, row => row.Row.Key == to);
        }, tree: false, prepare: project =>
        {
            const string say = "    say pell-hum\n";
            var text = File.ReadAllText(project.StoryFile);
            Assert.Contains(say, text, StringComparison.Ordinal);
            File.WriteAllText(project.StoryFile, text.Replace(say,
                "    say:\n      phrase pell-hum when Mr Pell is not interrupted\n      hold their tongue\n", StringComparison.Ordinal)
                + "\ncreate Ada Finch\n  a person, proper\n  in the Shop\n  interrupts Mr Pell:\n    phrase pell-sorts\n\n  A customer.\n");
        });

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

    // ── Criteria 12 and 21, in full (issue 960) ─────────────────────────────

    /// <summary>Gives the price list a text of its own under a name no story-wide phrase has.</summary>
    private static void GiveThePriceListABoardNote(StoryProject project)
    {
        const string own = "  phrase price-note:\n    The list gives its own prices.\n\n  on the player reading\n    phrase price-note\n";
        var text = File.ReadAllText(project.StoryFile);
        var at = text.IndexOf(own, StringComparison.Ordinal);
        Assert.True(at >= 0, "the price list no longer reads as this test expects");
        File.WriteAllText(project.StoryFile, text.Remove(at, own.Length).Insert(at,
            "  phrase price-note:\n    The list gives its own prices.\n\n  phrase board-note:\n    The board has a note of its own.\n\n"
            + "  on the player reading\n    phrase price-note\n    phrase board-note\n"));
    }

    [Fact]
    public Task a_rename_is_refused_when_a_thing_already_has_its_own_text_under_the_new_name() => WithStory(async (window, project, _) =>
    {
        // board-note is the price list's own text and nothing else: no story-wide phrase has the name.
        Assert.Empty(Errors(window));
        Assert.DoesNotContain(window.Phrases!.Declared, row => row.Key == "board-note");
        Assert.Contains(window.Phrases.Rows, row => row.Entry.Thing is not null && row.Entry.Name == "board-note");
        var before = Text(window, project.StoryFile);

        // The price list has its own text under price-note, which this rename would move onto board-note.
        Assert.False(await Rename(window, "price-note", "board-note"));

        AssertRefused(window, project, "price-note", "board-note", before, "board-note is already a phrase.");
        Assert.False(window.IsDirty(project.StoryFile));
    }, tree: false, prepare: GiveThePriceListABoardNote);

    /// <summary>Walks the story's test tree with the toolchain's own walker, and answers its exit code.</summary>
    private static Task<int> Walk(ShellWindow window, StoryProject project) =>
        window.RunToolchainAsync("test", new[] { "test", project.StoryFile, "--tree" }, project.Folder);

    [Fact]
    public Task the_storys_tests_pass_before_a_rename_and_after_it_and_would_not_with_the_claims_left_as_they_were() =>
        WithStory(async (window, project, _) =>
        {
            var claimsBefore = File.ReadAllText(Card(project));
            Assert.Equal(0, await Walk(window, project));

            Assert.True(await Rename(window, "price-note", "price-slip"));
            await window.OpenAsync(project.StoryFile);
            await window.SaveAsync();

            Assert.Contains("\"emitted price-list.price-slip\"", File.ReadAllText(Card(project)), StringComparison.Ordinal);
            Assert.Contains("\"emitted price-slip\"", File.ReadAllText(Card(project)), StringComparison.Ordinal);
            Assert.Equal(0, await Walk(window, project));

            // The same walk fails when the claims still name the old phrase, so the pass above is the rename's doing.
            File.WriteAllText(Card(project), claimsBefore);
            Assert.NotEqual(0, await Walk(window, project));
        });

    // ── Between the source and the tests (issues 959, 960) ──────────────────

    private static (string From, string To) Names(JsonObject request) =>
        (request["from"]!.GetValue<string>(), request["to"]!.GetValue<string>());

    private static string[] Cards(JsonObject request) =>
        request["cards"]!.AsArray().Select(card => card!.GetValue<string>()).ToArray();

    /// <summary>
    /// Waits until the page has been sent this many requests. A rename that is not awaited has
    /// not landed its source change yet when the call returns; once the page is asked, it has.
    /// </summary>
    private static async Task Asked(ScriptedTestingPage page, int count)
    {
        for (var i = 0; i < 1000 && page.Requests.Count < count; i++) await Task.Delay(10);
        Assert.Equal(count, page.Requests.Count);
    }

    /// <summary>Long enough that a request the page holds is never given up on before the test has it answered.</summary>
    private static readonly TimeSpan PatientWait = TimeSpan.FromSeconds(60);

    /// <summary>Types at the end of the file in view, as the author would while something else is going on.</summary>
    private static void TypeNow(ShellWindow window, string typed) =>
        window.Editor.Document.Insert(window.Editor.Document.TextLength, typed);

    [Fact]
    public Task when_the_page_refuses_and_a_file_has_moved_the_rename_stays_in_the_source_and_the_tests_are_untouched() =>
        WithStory(async (window, project, page) =>
        {
            var before = Text(window, project.StoryFile);
            var card = File.ReadAllBytes(Card(project));
            const string typed = "\n## typed during the rename\n";
            page.Refuses = "busy";
            page.Arrived = number => { if (number == 1) TypeNow(window, typed); };

            Assert.False(await Rename(window, "price-note", "price-slip"));

            // The take-back was refused: the source holds the new name, the tests the old, and the grid says to undo.
            Assert.Equal(before.Replace("price-note", "price-slip", StringComparison.Ordinal) + typed, Text(window, project.StoryFile));
            Assert.Equal(card, File.ReadAllBytes(Card(project)));
            // The line stays through the check that now lists the phrase under its new name, and the Build tab keeps it.
            const string says = "The Tests tab is busy, so your tests could not be renamed. Try again in a moment."
                + " The rename could not be taken back, because stationer.story has changed since. Undo it in the editor.";
            Assert.Contains(window.PhrasesPane.Lines, line => line.Row.Key == "price-slip");
            Assert.Equal(says, window.PhrasesPane.Notice);
            Assert.Null(window.PhrasesPane.RefusedName);
            Assert.Contains("rename price-note to price-slip: " + says, Reported(window));

            // Undone by the author, the two agree again, and the page has nothing to rename back.
            page.Refuses = null;
            await window.OpenAsync(project.StoryFile);
            window.UndoInEditor();
            window.UndoInEditor();
            await window.PhraseRenameSettledAsync();
            await window.EditCheckSettledAsync();

            Assert.Equal(before, Text(window, project.StoryFile));
            Assert.Equal(card, File.ReadAllBytes(Card(project)));
            Assert.Single(page.Requests);
            Assert.Empty(Errors(window));
        });

    [Fact]
    public Task an_undo_made_while_a_silent_page_is_waited_for_leaves_nothing_to_take_back_and_its_redo_renames_the_tests() =>
        WithStory(async (window, project, page) =>
        {
            var before = Text(window, project.StoryFile);
            var card = File.ReadAllText(Card(project));
            page.Silent = true;

            var renaming = window.RenamePhraseAsync(window.PhrasesPane, Line(window, "price-note").Row, "price-slip");
            await Asked(page, 1);
            window.UndoInEditor();
            Assert.False(await renaming);

            Assert.Equal(before, Text(window, project.StoryFile));
            Assert.Equal(card, File.ReadAllText(Card(project)));
            Assert.Equal("Your tests could not be renamed. This one is still price-note.", window.PhrasesPane.Notice);

            // The undo was the author's, so the redo is still theirs to make, and the tests follow it.
            page.Silent = false;
            await window.OpenAsync(project.StoryFile);
            window.RedoInEditor();
            await window.PhraseRenameSettledAsync();
            await window.EditCheckSettledAsync();

            Assert.Equal(0, Count(Text(window, project.StoryFile), "price-note"));
            Assert.Equal(
                card.Replace("\"emitted price-list.price-note\"", "\"emitted price-list.price-slip\"", StringComparison.Ordinal)
                    .Replace("\"emitted price-note\"", "\"emitted price-slip\"", StringComparison.Ordinal),
                File.ReadAllText(Card(project)));
            Assert.Empty(Errors(window));
        });

    [Fact]
    public Task an_undo_and_then_a_redo_made_while_the_rename_is_still_asking_the_page_end_with_both_holding_the_new_name() =>
        WithStory(async (window, project, page) =>
        {
            var card = File.ReadAllText(Card(project));
            // The page holds the rename's request, and then the request to rename back.
            page.Decide = number => number <= 2 ? ScriptedTestingPage.Holds : ScriptedTestingPage.Renames;
            window.ClaimsRenameWait = PatientWait;

            var renaming = window.RenamePhraseAsync(window.PhrasesPane, Line(window, "price-note").Row, "price-slip");
            await Asked(page, 1);
            window.UndoInEditor();
            // The page renames at last, and is asked to rename back, because the source was undone.
            page.AnswerHeld();
            await Asked(page, 2);
            Assert.Equal(("price-slip", "price-note"), Names(page.Requests[1]));
            // The author redoes while that request is out; the page then renames back.
            window.RedoInEditor();
            page.AnswerHeld();

            await renaming;
            await window.PhraseRenameSettledAsync();
            await window.EditCheckSettledAsync();

            // The redo was followed after the rename-back had been answered, not decided on the answer before it.
            Assert.Equal(("price-note", "price-slip"), Names(page.Requests[^1]));
            Assert.Equal(0, Count(Text(window, project.StoryFile), "price-note"));
            Assert.Equal(
                card.Replace("\"emitted price-list.price-note\"", "\"emitted price-list.price-slip\"", StringComparison.Ordinal)
                    .Replace("\"emitted price-note\"", "\"emitted price-slip\"", StringComparison.Ordinal),
                File.ReadAllText(Card(project)));
            Assert.Null(window.PhrasesPane.RefusedName);
            Assert.Empty(Errors(window));
        });

    [Fact]
    public Task a_story_left_while_its_tests_were_following_an_undo_is_named_in_the_build_tab_with_what_each_side_holds() =>
        WithStory(async (window, project, page) =>
        {
            var before = File.ReadAllText(project.StoryFile);
            Assert.True(await Rename(window, "price-note", "price-slip"));
            var renamedCard = File.ReadAllBytes(Card(project));
            var other = StationerCopy.Into(Path.Combine(_scratch, "other"));

            // The page says nothing to the request to rename back, and the author opens another story meanwhile.
            page.Silent = true;
            await window.OpenAsync(project.StoryFile);
            window.UndoInEditor();
            await window.OpenProjectAsync(other);
            await window.PhraseRenameSettledAsync();

            // The first story is on disk as the undo left it, and its tests still name the new phrase.
            Assert.Equal(before, File.ReadAllText(project.StoryFile));
            Assert.Equal(renamedCard, File.ReadAllBytes(Card(project)));
            Assert.Contains("stationer.story was left while its tests were following the undo of a rename: "
                + "its source says price-note and its tests say price-slip.", Reported(window));
            Assert.Equal(-1, window.OpenDocumentIndex(project.StoryFile));
        });

    [Fact]
    public Task another_story_opened_after_the_page_has_renamed_ends_the_rename_with_both_sides_agreeing_and_nothing_said() =>
        WithStory(async (window, project, page) =>
        {
            var other = StationerCopy.Into(Path.Combine(_scratch, "other"));
            File.WriteAllText(other.StoryFile, StoryIdentity.Reconcile(File.ReadAllText(other.StoryFile), other.StoryFile).Source);
            var otherOnDisk = File.ReadAllBytes(other.StoryFile);

            var renaming = window.RenamePhraseAsync(window.PhrasesPane, Line(window, "price-note").Row, "price-slip");
            await Asked(page, 1);
            await window.OpenProjectAsync(other);

            Assert.False(await renaming);
            await window.EditCheckSettledAsync();

            // Leaving saved the rename, and the page had already renamed the claims: nothing to tell the author.
            Assert.Equal(0, Count(File.ReadAllText(project.StoryFile), "price-note"));
            Assert.Contains("\"emitted price-slip\"", File.ReadAllText(Card(project)), StringComparison.Ordinal);
            Assert.DoesNotContain(Reported(window), line => line.Contains("was left while", StringComparison.Ordinal));
            Assert.Equal(otherOnDisk, File.ReadAllBytes(other.StoryFile));
            Assert.Equal(0, Count(Text(window, other.StoryFile), "price-slip"));
            Assert.Null(window.PhrasesPane.RefusedName);
        });

    [Fact]
    public Task a_rename_back_that_is_answered_late_is_said_in_the_build_tab() => WithStory(async (window, project, page) =>
    {
        var card = File.ReadAllBytes(Card(project));
        // The check fails on this name; the page renames, then holds the request to rename back past the wait.
        page.Decide = number => number == 2 ? ScriptedTestingPage.Holds : ScriptedTestingPage.Renames;

        Assert.False(await Rename(window, "till-bell", "present"));
        Assert.EndsWith(" Your tests could not be renamed back and still say present. This one is still till-bell.",
            window.PhrasesPane.Notice);
        Assert.Contains("\"emitted present\"", File.ReadAllText(Card(project)), StringComparison.Ordinal);

        page.AnswerHeld();
        await window.PhraseRenameSettledAsync();

        Assert.Equal(card, File.ReadAllBytes(Card(project)));
        Assert.Contains("The Tests tab answered late: your tests now say till-bell, as your story does.", Reported(window));
        Assert.Equal(2, page.Requests.Count);
    });

    [Fact]
    public Task when_the_check_fails_and_a_file_has_moved_the_rename_stays_and_the_authors_undo_renames_the_tests_back() =>
        WithStory(async (window, project, page) =>
        {
            var before = Text(window, project.StoryFile);
            var card = File.ReadAllBytes(Card(project));
            // The author types in the story while the page is renaming the claims.
            const string typed = "\n## typed during the rename\n";
            page.Arrived = number => { if (number == 1) TypeNow(window, typed); };

            // `phrase present` is not a phrase line to Chord, so the check that follows fails.
            Assert.False(await Rename(window, "till-bell", "present"));

            // The take-back was refused, so the source and the tests both hold the new name.
            Assert.Equal(before.Replace("till-bell", "present", StringComparison.Ordinal) + typed, Text(window, project.StoryFile));
            Assert.Contains("\"emitted present\"", File.ReadAllText(Card(project)), StringComparison.Ordinal);
            Assert.EndsWith(" The rename could not be taken back, because stationer.story has changed since. Undo it in the editor.",
                window.PhrasesPane.Notice);
            Assert.Null(window.PhrasesPane.RefusedName);
            Assert.Contains(Reported(window), line => line.StartsWith("rename till-bell to present: ", StringComparison.Ordinal)
                && line.EndsWith("Undo it in the editor.", StringComparison.Ordinal));
            Assert.Single(page.Requests);

            // The author undoes what they typed, and then the rename.
            await window.OpenAsync(project.StoryFile);
            window.UndoInEditor();
            window.UndoInEditor();
            await window.PhraseRenameSettledAsync();
            await window.EditCheckSettledAsync();

            Assert.Equal(before, Text(window, project.StoryFile));
            Assert.Equal(card, File.ReadAllBytes(Card(project)));
            Assert.Equal(2, page.Requests.Count);
            Assert.Equal(("present", "till-bell"), Names(page.Requests[1]));
            Assert.Equal(new[] { "staturn1" }, Cards(page.Requests[1]));
            Assert.Empty(Errors(window));
        });

    [Fact]
    public Task an_answer_that_comes_after_the_wait_for_it_ended_has_the_tests_renamed_back() => WithStory(async (window, project, page) =>
    {
        var before = Text(window, project.StoryFile);
        var card = File.ReadAllBytes(Card(project));
        string? onDiskWhenAskedBack = null;
        page.Decide = number => number == 1 ? ScriptedTestingPage.Holds : ScriptedTestingPage.Renames;
        page.Arrived = number => { if (number == 2) onDiskWhenAskedBack = File.ReadAllText(Card(project)); };

        Assert.False(await Rename(window, "price-note", "price-slip"));

        AssertRefused(window, project, "price-note", "price-slip", before, "Your tests could not be renamed.");
        Assert.Equal(card, File.ReadAllBytes(Card(project)));
        Assert.False(window.IsDirty(project.StoryFile));

        // The page gets to it in the end: it renames the claims on disk and answers, with nobody waiting.
        page.AnswerHeld();
        await window.PhraseRenameSettledAsync();

        Assert.Contains("\"emitted price-slip\"", onDiskWhenAskedBack!, StringComparison.Ordinal);
        Assert.Equal(2, page.Requests.Count);
        Assert.Equal(("price-slip", "price-note"), Names(page.Requests[1]));
        Assert.Equal(new[] { "staturn2", "staturn3" }, Cards(page.Requests[1]));
        Assert.Equal(card, File.ReadAllBytes(Card(project)));
        Assert.Equal(before, Text(window, project.StoryFile));
        Assert.DoesNotContain(Reported(window), line => line.StartsWith("The Tests tab answered late", StringComparison.Ordinal));
    });

    [Fact]
    public Task when_a_late_answer_cannot_be_renamed_back_the_build_tab_says_what_each_side_holds() => WithStory(async (window, project, page) =>
    {
        page.Decide = number => number == 1 ? ScriptedTestingPage.Holds : "busy";
        Assert.False(await Rename(window, "price-note", "price-slip"));

        page.AnswerHeld();
        await window.PhraseRenameSettledAsync();

        Assert.Contains("\"emitted price-slip\"", File.ReadAllText(Card(project)), StringComparison.Ordinal);
        Assert.Equal(0, Count(Text(window, project.StoryFile), "price-slip"));
        Assert.Contains("The Tests tab answered late: your tests say price-slip and your story says price-note."
            + " The Tests tab is busy, so your tests could not be renamed. Try again in a moment.", Reported(window));
    });

    [Fact]
    public Task an_undo_and_a_redo_made_while_the_page_is_still_answering_leave_the_tests_and_the_story_agreeing() =>
        WithStory(async (window, project, page) =>
        {
            var fragment = Fragment(project);
            File.WriteAllText(Card(project), File.ReadAllText(Card(project))
                .Replace("\"emitted till-bell\",", "\"emitted dusty-label\",\n          \"emitted till-bell\",", StringComparison.Ordinal));
            Assert.True(await Rename(window, "dusty-label", "dusty-tag"));
            var renamedCard = File.ReadAllBytes(Card(project));

            // The undo's request is held by the page; the redo comes while it is.
            page.Decide = number => number == 2 ? ScriptedTestingPage.Holds : ScriptedTestingPage.Renames;
            await window.OpenAsync(project.StoryFile);
            window.UndoInEditor();
            window.RedoInEditor();
            // The redo's request waits its turn behind the undo's.
            Assert.Equal(2, page.Requests.Count);
            page.AnswerHeld();
            await window.PhraseRenameSettledAsync();
            await window.EditCheckSettledAsync();

            Assert.Equal(0, Count(Text(window, project.StoryFile), "dusty-label"));
            Assert.Equal(0, Count(Text(window, fragment), "dusty-label"));
            Assert.Equal(renamedCard, File.ReadAllBytes(Card(project)));
            Assert.Equal(3, page.Requests.Count);
            Assert.Equal(("dusty-tag", "dusty-label"), Names(page.Requests[1]));
            Assert.Equal(("dusty-label", "dusty-tag"), Names(page.Requests[2]));
            Assert.Equal(new[] { "staturn1" }, Cards(page.Requests[2]));
            // Each request had an id of its own, which is how each answer reached the request it was for.
            Assert.Equal(3, page.Requests.Select(request => request["id"]!.GetValue<string>()).Distinct().Count());
            Assert.Empty(Errors(window));
        });

    [Fact]
    public Task an_undo_made_while_the_page_is_still_renaming_ends_the_rename_and_the_tests_go_back() => WithStory(async (window, project, page) =>
    {
        var before = Text(window, project.StoryFile);
        var card = File.ReadAllBytes(Card(project));
        page.Decide = number => number == 1 ? ScriptedTestingPage.Holds : ScriptedTestingPage.Renames;
        window.ClaimsRenameWait = PatientWait;

        var renaming = window.RenamePhraseAsync(window.PhrasesPane, Line(window, "price-note").Row, "price-slip");
        await Asked(page, 1);
        Assert.False(renaming.IsCompleted);
        Assert.True(Count(Text(window, project.StoryFile), "price-slip") > 0, "the source change had not landed");
        window.UndoInEditor();
        Assert.Equal(before, Text(window, project.StoryFile));
        page.AnswerHeld();

        Assert.False(await renaming);
        await window.PhraseRenameSettledAsync();
        await window.EditCheckSettledAsync();

        Assert.Equal(before, Text(window, project.StoryFile));
        Assert.Equal(card, File.ReadAllBytes(Card(project)));
        Assert.Equal(("price-slip", "price-note"), Names(page.Requests[^1]));
        Assert.Equal("The rename was undone before it finished. This one is still price-note.", window.PhrasesPane.Notice);
        Assert.Empty(Errors(window));
    });

    [Fact]
    public Task when_the_page_cannot_rename_back_after_a_failed_check_the_grid_says_the_tests_still_have_the_new_name() =>
        WithStory(async (window, project, page) =>
        {
            var before = Text(window, project.StoryFile);
            page.Decide = number => number == 2 ? "busy" : ScriptedTestingPage.Renames;

            Assert.False(await Rename(window, "till-bell", "present"));

            Assert.Equal(before, Text(window, project.StoryFile));
            Assert.Contains("\"emitted present\"", File.ReadAllText(Card(project)), StringComparison.Ordinal);
            Assert.EndsWith(" Your tests could not be renamed back and still say present. This one is still till-bell.",
                window.PhrasesPane.Notice);
        });

    [Fact]
    public Task a_check_that_is_clean_and_does_not_have_the_new_name_everywhere_is_not_a_rename() => WithStory(async (window, project, page) =>
    {
        // While the page renames, the author points one of the phrase's uses at another phrase.
        const string use = "    phrase shop-chime when the drawer is open";
        page.Arrived = number =>
        {
            if (number != 1) return;
            var at = window.Editor.Document.Text.IndexOf(use, StringComparison.Ordinal);
            Assert.True(at >= 0, "the story has no such use to change");
            window.Editor.Document.Replace(at, use.Length, "    phrase price-note when the drawer is open");
        };

        var before = Text(window, project.StoryFile);
        Assert.False(await Rename(window, "till-bell", "shop-chime"));

        // The take-back was refused, so the source keeps the rename beside the author's change, and the tests keep it too.
        Assert.Equal(
            before.Replace("till-bell", "shop-chime", StringComparison.Ordinal).Replace(use, "    phrase price-note when the drawer is open", StringComparison.Ordinal),
            Text(window, project.StoryFile));
        Assert.Contains("\"emitted shop-chime\"", File.ReadAllText(Card(project)), StringComparison.Ordinal);
        Assert.DoesNotContain("\"emitted till-bell\"", File.ReadAllText(Card(project)), StringComparison.Ordinal);
        Assert.Empty(Errors(window));
        Assert.Equal("After the rename the story does not have shop-chime everywhere it had till-bell."
            + " The rename could not be taken back, because stationer.story has changed since. Undo it in the editor.",
            window.PhrasesPane.Notice);
        Assert.Null(window.PhrasesPane.RefusedName);
    });

    [Fact]
    public Task a_rename_whose_file_moved_on_disk_since_the_check_is_refused_in_the_grid_with_the_tests_untouched() =>
        WithStory(async (window, project, page) =>
        {
            var fragment = Fragment(project);
            // A check of the story as the editor holds it, so the rename has that check's text to work from.
            await TypeAtEnd(window, project.StoryFile, "\n## typed before the rename\n");
            Assert.Empty(Errors(window));
            var before = Text(window, project.StoryFile);
            var card = File.ReadAllBytes(Card(project));
            // The fragment is not open, so nothing watches it: the check's text of it is now old.
            File.WriteAllText(fragment, "## moved\n\n" + File.ReadAllText(fragment));

            Assert.False(await Rename(window, "dusty-label", "dusty-tag"));

            AssertRefused(window, project, "dusty-label", "dusty-tag", before, "back-shelf.chord has changed since, so nothing was changed.");
            Assert.Equal(-1, window.OpenDocumentIndex(fragment));
            Assert.Equal(card, File.ReadAllBytes(Card(project)));
            Assert.Empty(page.Requests);
        });

    [Fact]
    public Task a_second_rename_asked_while_one_is_going_is_refused_and_the_first_goes_through() => WithStory(async (window, project, page) =>
    {
        page.Decide = number => number == 1 ? ScriptedTestingPage.Holds : ScriptedTestingPage.Renames;
        window.ClaimsRenameWait = PatientWait;
        var first = window.RenamePhraseAsync(window.PhrasesPane, Line(window, "price-note").Row, "price-slip");
        await Asked(page, 1);
        Assert.False(first.IsCompleted);
        var story = Text(window, project.StoryFile);

        Assert.False(await window.RenamePhraseAsync(window.PhrasesPane, Line(window, "till-bell").Row, "shop-chime"));

        Assert.Equal("Another rename is still going. Try again in a moment. This one is still till-bell.", window.PhrasesPane.Notice);
        Assert.Equal(story, Text(window, project.StoryFile));
        Assert.Single(page.Requests);

        page.AnswerHeld();
        Assert.True(await first);
        await window.EditCheckSettledAsync();
        Assert.Equal(0, Count(Text(window, project.StoryFile), "price-note"));
        Assert.Equal(0, Count(Text(window, project.StoryFile), "shop-chime"));
        Assert.Contains("\"emitted price-slip\"", File.ReadAllText(Card(project)), StringComparison.Ordinal);
    });

    [Fact]
    public Task opening_another_story_while_the_page_is_renaming_ends_the_rename_and_touches_nothing_of_the_other_story() =>
        WithStory(async (window, project, page) =>
        {
            page.Decide = _ => ScriptedTestingPage.Holds;
            var other = StationerCopy.Into(Path.Combine(_scratch, "other"));
            // Opening a story gives it its identity line; given here, so the open changes no byte of it.
            File.WriteAllText(other.StoryFile, StoryIdentity.Reconcile(File.ReadAllText(other.StoryFile), other.StoryFile).Source);
            var otherOnDisk = File.ReadAllBytes(other.StoryFile);

            var renaming = window.RenamePhraseAsync(window.PhrasesPane, Line(window, "price-note").Row, "price-slip");
            await Asked(page, 1);
            Assert.False(renaming.IsCompleted);
            await window.OpenProjectAsync(other);

            Assert.False(await renaming);
            await window.EditCheckSettledAsync();

            // Leaving the first story saved it with the rename; its tests were never renamed, and the Build tab says so.
            Assert.True(Count(File.ReadAllText(project.StoryFile), "price-slip") > 0, "leaving the story did not save the rename");
            Assert.Contains("\"emitted price-note\"", File.ReadAllText(Card(project)), StringComparison.Ordinal);
            Assert.Contains("stationer.story was left while price-note was being renamed to price-slip: "
                + "its source says price-slip and its tests say price-note.", Reported(window));
            // The story now open is as it was: no tab of the first story, no text changed, no refusal in its grid.
            Assert.Equal(-1, window.OpenDocumentIndex(project.StoryFile));
            Assert.Equal(otherOnDisk, File.ReadAllBytes(other.StoryFile));
            Assert.False(window.IsDirty(other.StoryFile));
            Assert.Equal(0, Count(Text(window, other.StoryFile), "price-slip"));
            Assert.Null(window.PhrasesPane.RefusedName);
        });

    // ── The claims following an undo or a redo that the page cannot make (issue 960) ─

    [Fact]
    public Task when_the_page_cannot_rename_on_a_redo_the_source_goes_back_to_agree_with_the_tests() => WithStory(async (window, project, page) =>
    {
        var before = Text(window, project.StoryFile);
        var card = File.ReadAllBytes(Card(project));
        Assert.True(await Rename(window, "price-note", "price-slip"));
        window.UndoInEditor();
        await window.PhraseRenameSettledAsync();
        Assert.Equal(card, File.ReadAllBytes(Card(project)));

        page.Refuses = "locked";
        window.RedoInEditor();
        await window.PhraseRenameSettledAsync();

        Assert.Equal(before, Text(window, project.StoryFile));
        Assert.Equal(card, File.ReadAllBytes(Card(project)));
        Assert.Contains("redo: Your tests cannot be changed here; the Tests tab says why. Nothing was changed.", Reported(window));
    });

    [Theory]
    [InlineData(true, "undo: Build your story first, so its tests are renamed too. Nothing was changed.")]
    [InlineData(false, "undo: Your tests could not be renamed. Nothing was changed.")]
    public Task when_the_page_is_gone_or_silent_on_an_undo_the_source_goes_back_to_agree_with_the_tests(bool gone, string says) =>
        WithStory(async (window, project, page) =>
        {
            Assert.True(await Rename(window, "price-note", "price-slip"));
            var renamed = Text(window, project.StoryFile);
            var card = File.ReadAllBytes(Card(project));
            var asked = page.Requests.Count;

            if (gone) page.Gone();
            else page.Silent = true;
            window.UndoInEditor();
            await window.PhraseRenameSettledAsync();

            Assert.Equal(renamed, Text(window, project.StoryFile));
            Assert.Equal(card, File.ReadAllBytes(Card(project)));
            Assert.Contains(says, Reported(window));
            // A page that is gone is not asked at all.
            Assert.Equal(gone ? asked : asked + 1, page.Requests.Count);
        });

    [Fact]
    public Task when_the_source_cannot_go_back_after_an_undo_the_build_tab_says_what_the_tests_still_say() => WithStory(async (window, project, page) =>
    {
        var before = Text(window, project.StoryFile);
        Assert.True(await Rename(window, "price-note", "price-slip"));
        var card = File.ReadAllBytes(Card(project));

        // The page refuses, and the author types in the story before the source can be put back.
        const string typed = "\n## typed during the undo\n";
        page.Refuses = "busy";
        page.Arrived = _ => TypeNow(window, typed);
        await window.OpenAsync(project.StoryFile);
        window.UndoInEditor();
        await window.PhraseRenameSettledAsync();

        Assert.Equal(before + typed, Text(window, project.StoryFile));
        Assert.Equal(card, File.ReadAllBytes(Card(project)));
        Assert.Contains("undo: The Tests tab is busy, so your tests could not be renamed. Try again in a moment."
            + " stationer.story has changed since, so the undo stands and your tests still say price-slip.", Reported(window));
    });

    // ── The grid after a rename and after a refusal's row has gone (issue 960) ─

    [Fact]
    public Task the_renamed_phrase_is_the_one_selected_row() => WithStory(async (window, project, _) =>
    {
        Assert.True(await Rename(window, "till-bell", "shop-chime"));
        await Listed(window, "shop-chime");

        var selected = window.PhrasesPane.Lines.Where(line => ReferenceEquals(line.Band!.Background, PaneHost.Theme.ThemeTokens.ExplainerBackground)).ToList();
        Assert.Equal("shop-chime", Assert.Single(selected).Row.Key);
    }, tree: false);

    [Fact]
    public Task a_refusal_goes_when_its_row_does() => WithStory(async (window, project, _) =>
    {
        Assert.False(await Rename(window, "till-bell", "price-note"));
        Assert.Equal("price-note", window.PhrasesPane.RefusedName);

        // The author renames the phrase by hand in the editor, so the grid has no till-bell row any more.
        await window.OpenAsync(project.StoryFile);
        var document = window.Editor.Document;
        document.Text = document.Text.Replace("till-bell", "shop-chime", StringComparison.Ordinal);
        await Listed(window, "shop-chime");

        Assert.Empty(Errors(window));
        Assert.DoesNotContain(window.PhrasesPane.Lines, line => line.Row.Key == "till-bell");
        Assert.Null(window.PhrasesPane.RefusedName);
        Assert.Null(window.PhrasesPane.Notice);
        var line = Line(window, "shop-chime");
        Assert.False(line.NameRefused);
        Assert.Equal("shop-chime", line.NameBox!.Text);
    }, tree: false);
}
