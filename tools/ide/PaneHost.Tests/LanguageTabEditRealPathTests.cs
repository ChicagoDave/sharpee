// Editing in the Language tab on the real window under headless Avalonia (ADR-422 D4, D5, D11):
// AC-5, AC-8, AC-9, AC-10, AC-11, AC-17, AC-18, AC-28, AC-30 and the editing half of AC-23.
//
// STUB JUSTIFICATION (rule 13a): the pane door is RecordingPaneDoor, scaffolding for
// LoopbackPaneDoor and the web engine, which nothing here reaches. Everything else is real: the
// toolchain, its `messages`, `preview`, `compose`, `overrides` and `play`, the tab's own boxes
// and buttons, the editor's documents and histories, and scratch copies of the typesetter story
// and its seeded copies. "Plays" means that `sharpee play` ran the story as the editor holds it.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using Avalonia.Automation;
using Avalonia.Controls;
using Avalonia.Interactivity;
using Avalonia.Media;
using Avalonia.Threading;
using Avalonia.VisualTree;
using PaneHost.Hosting;
using PaneHost.Shell;

namespace PaneHost.Tests;

[Collection(AppStateCollection.Name)]
public sealed class LanguageTabEditRealPathTests : IDisposable
{
    private const string Import = "import \"en-us-lang\"";

    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "language-edit-" + Guid.NewGuid().ToString("N"));

    public LanguageTabEditRealPathTests()
    {
        Directory.CreateDirectory(_scratch);
        ShellState.DirectoryOverride = Path.Combine(_scratch, "state");
    }

    public void Dispose()
    {
        ShellState.DirectoryOverride = null;
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    /// <summary>The window with a typesetter open and the Language tab showing.</summary>
    private sealed class Scene(ShellWindow window, string folder)
    {
        public ShellWindow Window { get; } = window;
        public LanguageTabView Tab => Window.LanguagePane;
        public string Story { get; } = Path.Combine(folder, "typesetter.story");
        public string Lang { get; } = Path.Combine(folder, "en-us-lang.chord");
        public string StoryText => Held(Story)!;
        public string? LangText => Held(Lang);

        /// <summary>A file's text as the editor holds it, else as it is on disk; null when it is nowhere.</summary>
        private string? Held(string path) => Window.CurrentText(path) ?? (File.Exists(path) ? File.ReadAllText(path) : null);

        public async Task Drawn()
        {
            for (var i = 0; i < 3; i++)
            {
                await Dispatcher.UIThread.InvokeAsync(() => { }, DispatcherPriority.Background);
                Window.UpdateLayout();
            }
        }

        public async Task Settled()
        {
            await Drawn();
            await Window.LanguageEditsSettledAsync();
            await Drawn();
        }

        /// <summary>Searches for a phrase by its name, so that it is in view.</summary>
        public async Task<LanguageRow.PackagePhrase> Show(string name)
        {
            Tab.Search.Text = name;
            await Drawn();
            return Row(name);
        }

        public LanguageRow.PackagePhrase Row(string name) => Tab.Rows.OfType<LanguageRow.PackagePhrase>().Single(row => row.Name == name);

        public LanguageTabView.TextEditor Editor(string name, int index = 0) =>
            Tab.EditorOf(new LanguageText(Row(name).Message.Id, IsStorys: false, index)) ?? throw new InvalidOperationException($"{name} is not in view");

        public string[] Under(string name, int index = 0) =>
            Editor(name, index).Under.Children.OfType<TextBlock>().Select(line => line.Text!).ToArray();

        /// <summary>Types over a phrase's text and waits for what the package says of it.</summary>
        public async Task Type(string name, string text, int index = 0)
        {
            await Show(name);
            Editor(name, index).Box.Text = text;
            await Settled();
        }

        /// <summary>Types over a phrase's text and presses Keep.</summary>
        public async Task Keep(string name, string text, int index = 0)
        {
            await Type(name, text, index);
            Assert.True(Editor(name, index).Keep.IsVisible);
            Press(Editor(name, index).Keep);
            await Settled();
        }

        public Button? UndoButton(string name) => Tab.GetVisualDescendants().OfType<Button>()
            .SingleOrDefault(button => AutomationProperties.GetName(button) == $"Undo Override of {name}");

        public async Task UndoOverride(string name)
        {
            await Show(name);
            Press(UndoButton(name)!);
            await Settled();
        }

        public bool SaysOverridden() => Tab.GetVisualDescendants().OfType<TextBlock>().Any(block => block.Text == "overridden");

        /// <summary>One undo in the file in view, as the editor's own key does it.</summary>
        public async Task Undo()
        {
            Window.UndoInEditor();
            await Settled();
        }

        /// <summary>What a player reads when the story, as the editor holds it, is played.</summary>
        public async Task<string> Play(params string[] commands)
        {
            var copy = Directory.CreateDirectory(Path.Combine(folder, "..", "play-" + Guid.NewGuid().ToString("N"))).FullName;
            File.WriteAllText(Path.Combine(copy, "typesetter.story"), StoryText);
            if (LangText is { } lang) File.WriteAllText(Path.Combine(copy, "en-us-lang.chord"), lang);
            var host = HostServices.Current;
            using var play = System.Diagnostics.Process.Start(host.StartInfo(host.ToolchainShim!, new[] { "play", copy }))!;
            var errors = play.StandardError.ReadToEndAsync();
            var output = play.StandardOutput.ReadToEndAsync();
            foreach (var command in commands) await play.StandardInput.WriteLineAsync(command);
            play.StandardInput.Close();
            await play.WaitForExitAsync();
            Assert.True(play.ExitCode == 0, await errors);
            return (await output).ReplaceLineEndings("\n");
        }
    }

    private static void Press(Button button) => button.RaiseEvent(new RoutedEventArgs(Button.ClickEvent));

    /// <param name="seed">A folder under the typesetter's `seeded`, or null for the story as it stands.</param>
    /// <param name="added">What the test adds to the end of the story file.</param>
    /// <param name="crlf">True for a story whose lines end as Windows writes them.</param>
    private Task WithScene(string? seed, Func<Scene, Task> body, string added = "", bool crlf = false) => HeadlessShell.RunAsync(async () =>
    {
        var previous = HostServices.Current;
        HostServices.Current = new NativeHostServices(CapabilityPaths.ToolchainRoot);
        try
        {
            var source = Path.Combine(RepoPaths.RepoRoot, "test-stories", "typesetter");
            if (seed is not null) source = Path.Combine(source, "seeded", seed);
            var folder = Directory.CreateDirectory(Path.Combine(_scratch, "typesetter")).FullName;
            foreach (var file in Directory.GetFiles(source).Where(file => Path.GetExtension(file) is ".story" or ".chord"))
                File.Copy(file, Path.Combine(folder, Path.GetFileName(file)));
            File.WriteAllText(Path.Combine(_scratch, "far.chord"), "override message taking-taken\n  Far.\nend override\n");
            var story = Path.Combine(folder, "typesetter.story");
            var text = File.ReadAllText(story) + added;
            File.WriteAllText(story, crlf ? text.Replace("\n", "\r\n") : text);

            var window = new ShellWindow(new RecordingPaneDoor(), Path.Combine(_scratch, "app-data"), runStartup: false);
            window.EditCheckDelay = TimeSpan.FromMilliseconds(40);
            window.Show();
            await window.OpenProjectAsync(StoryProject.Resolve(Path.Combine(folder, "typesetter.story"))!);
            window.RightTabs.ActiveIndex = (int)ShellWindow.RightTab.Language;
            await window.ShowRightTabAsync(ShellWindow.RightTab.Language);
            var scene = new Scene(window, folder);
            await window.OpenAsync(scene.Story);
            await scene.Settled();
            await body(scene);
        }
        finally { HostServices.Current = previous; }
    });

    private static int Count(string text, string part) => text.Split(part).Length - 1;

    // ── The first edit, and those after it ──────────────────────────────────

    [Fact] // AC-8
    public Task the_first_edit_creates_the_file_and_imports_it_and_one_undo_takes_both_back() => WithScene(null, async scene =>
    {
        var before = scene.StoryText;
        await scene.Show("taking-taken");
        Assert.False(scene.SaysOverridden());

        await scene.Keep("taking-taken", "Got it.");

        Assert.Equal("override message taking-taken\n  Got it.\nend override\n", scene.LangText);
        Assert.Equal(before + "\n" + Import + "\n", scene.StoryText);
        // Both unsaved: the disk has neither.
        Assert.False(File.Exists(scene.Lang));
        Assert.Equal(before, File.ReadAllText(scene.Story));
        Assert.True(scene.SaysOverridden());
        Assert.Equal(new[] { "Got it." }, scene.Row("taking-taken").Texts);
        Assert.Contains($"{scene.Tab.Package!.LanguageName}: Taken.", scene.Row("taking-taken").Notes);
        Assert.False(scene.Editor("taking-taken").Keep.IsVisible);
        Assert.Contains("Got it.", await scene.Play("take cap"));

        await scene.Undo();

        Assert.Null(scene.LangText);
        Assert.Equal(before, scene.StoryText);
        Assert.False(scene.SaysOverridden());
        Assert.Equal("Taken.", scene.Editor("taking-taken").Box.Text);
    });

    [Fact] // AC-17, first half
    public Task a_second_edit_adds_to_the_same_file_and_the_story_imports_it_once() => WithScene(null, async scene =>
    {
        await scene.Keep("taking-taken", "Got it.");
        await scene.Keep("dropping-dropped", "Down.");

        Assert.Equal("override message taking-taken\n  Got it.\nend override\n\noverride message dropping-dropped\n  Down.\nend override\n", scene.LangText);
        Assert.Equal(1, Count(scene.StoryText, Import));
        var played = await scene.Play("take cap", "drop cap");
        Assert.Contains("Got it.", played);
        Assert.Contains("Down.", played);
    });

    [Fact]
    public Task two_edits_asked_for_at_once_are_both_made() => WithScene(null, async scene =>
    {
        await scene.Show("taking-taken");
        var taken = scene.Row("taking-taken");
        await scene.Show("dropping-dropped");
        var dropped = scene.Row("dropping-dropped");
        void Say(string why) => Assert.Fail(why);

        var both = await Task.WhenAll(scene.Window.KeepOverrideAsync(taken, 0, "Got it.", Say, () => { }),
            scene.Window.KeepOverrideAsync(dropped, 0, "Down.", Say, () => { }));

        Assert.Equal(new[] { true, true }, both);
        Assert.Equal(2, Count(scene.LangText!, "override message"));
        Assert.Equal(1, Count(scene.StoryText, Import));
    });

    [Fact] // AC-17, second half
    public Task a_file_nothing_imports_holds_every_edit_until_its_import_line_is_added() => WithScene("not-imported", async scene =>
    {
        var (story, lang) = (scene.StoryText, scene.LangText);
        await scene.Show("dropping-dropped");
        Assert.Contains("does not import it", scene.Tab.Notice);
        Assert.False(scene.SaysOverridden());
        Assert.True(scene.Editor("dropping-dropped").Box.IsReadOnly);
        string? why = null;
        Assert.False(await scene.Window.KeepOverrideAsync(scene.Row("dropping-dropped"), 0, "Thud.", said => why = said, () => { }));
        Assert.Contains("does not import it", why);
        Assert.Equal((story, lang), (scene.StoryText, scene.LangText));

        Press(scene.Tab.AddImport);
        await scene.Settled();

        Assert.Equal(story + "\n" + Import + "\n", scene.StoryText);
        Assert.Null(scene.Tab.Notice);
        Assert.True(scene.SaysOverridden());
        Assert.Equal("Down it goes.", scene.Editor("dropping-dropped").Box.Text);
        await scene.Keep("dropping-dropped", "Thud.");
        Assert.Equal("override message dropping-dropped\n  Thud.\nend override\n", scene.LangText);
        Assert.Equal(1, Count(scene.StoryText, Import));
    });

    // ── An override the story has already ───────────────────────────────────

    [Fact] // AC-9, AC-11
    public Task an_override_typed_in_the_story_file_is_marked_and_is_changed_where_it_is() => WithScene("typed-in-story", async scene =>
    {
        var before = scene.StoryText;
        await scene.Show("taking-taken");
        Assert.True(scene.SaysOverridden());

        await scene.Keep("taking-taken", "Got it.");
        await scene.Keep("dropping-dropped", "Thud.");

        Assert.Null(scene.LangText);
        Assert.Equal(before.Replace("  Yours now.\n", "  Got it.\n").Replace("    Down it goes.\n", "    Thud.\n"), scene.StoryText);
        var played = await scene.Play("take cap", "drop cap");
        Assert.Contains("Got it.", played);
        Assert.Contains("Thud.", played);
    });

    [Fact] // AC-9
    public Task an_override_in_the_imported_file_is_changed_there_and_no_second_one_is_written() => WithScene(null, async scene =>
    {
        await scene.Keep("taking-taken", "Got it.");
        var story = scene.StoryText;
        await scene.Keep("taking-taken", "Mine.");

        Assert.Equal("override message taking-taken\n  Mine.\nend override\n", scene.LangText);
        Assert.Equal(story, scene.StoryText);
        Assert.Contains("Mine.", await scene.Play("take cap"));
    });

    [Fact] // AC-11
    public Task an_override_typed_by_hand_is_marked_after_the_next_check() => WithScene(null, async scene =>
    {
        await scene.Show("taking-taken");
        Assert.False(scene.SaysOverridden());

        scene.Window.Editor.Document.Insert(scene.Window.Editor.Document.TextLength, "\noverride message taking-taken\n  By hand.\nend override\n");
        await scene.Settled();

        Assert.True(scene.SaysOverridden());
        Assert.Equal("By hand.", scene.Editor("taking-taken").Box.Text);
    });

    [Fact]
    public Task one_text_of_several_is_changed_and_the_rest_of_its_override_stays() => WithScene("typed-in-story", async scene =>
    {
        var before = scene.StoryText;
        await scene.Show("waiting-time-passes");
        Assert.Equal(new[] { "Tick.", "Tock." }, scene.Row("waiting-time-passes").Texts);
        Assert.Contains(scene.Row("waiting-time-passes").Notes, note => note.Contains("cycling"));

        await scene.Keep("waiting-time-passes", "Clang.", index: 1);

        Assert.Equal(before.Replace("  Tock.\n", "  Clang.\n"), scene.StoryText);
        var played = await scene.Play("wait", "wait");
        Assert.Contains("Tick.", played);
        Assert.Contains("Clang.", played);
    });

    [Fact]
    public Task an_override_for_a_language_the_story_does_not_use_is_not_marked() => WithScene("typed-in-story", async scene =>
    {
        var row = await scene.Show("closing-closed");
        Assert.Null(row.Override);
        Assert.False(scene.SaysOverridden());

        scene.Tab.Search.Text = "";
        scene.Tab.Filter.SelectedIndex = (int)LanguageFilter.Overridden;
        foreach (var section in scene.Tab.Rows.OfType<LanguageRow.Section>().ToArray()) scene.Tab.Toggle(section);
        Assert.Equal(new[] { "dropping-dropped", "opening-opened", "taking-taken", "waiting-time-passes" },
            scene.Tab.Rows.OfType<LanguageRow.PackagePhrase>().Select(phrase => phrase.Name).Order());
    });

    [Fact] // AC-10
    public Task one_of_the_storys_own_phrases_is_changed_where_it_is_defined() => WithScene(null, async scene =>
    {
        var before = scene.StoryText;
        scene.Tab.Search.Text = "vey-names-price";
        await scene.Drawn();
        var text = new LanguageText("vey-names-price", IsStorys: true, 0);
        scene.Tab.EditorOf(text)!.Box.Text = "\"Fifty a ream,\" says Vey.";
        await scene.Settled();
        Press(scene.Tab.EditorOf(text)!.Keep);
        await scene.Settled();

        Assert.Equal(before.Replace("\"Forty a ream,\" says Vey.", "\"Fifty a ream,\" says Vey."), scene.StoryText);
        Assert.NotEqual(before, scene.StoryText);
        Assert.Null(scene.LangText);
        Assert.False(scene.Tab.EditorOf(text)!.Keep.IsVisible);
    });

    // ── Undo Override ───────────────────────────────────────────────────────

    [Fact] // AC-18
    public Task undo_override_takes_the_override_out_and_one_undo_puts_it_back() => WithScene(null, async scene =>
    {
        await scene.Keep("taking-taken", "Got it.");
        await scene.Keep("dropping-dropped", "Down.");
        var (story, lang) = (scene.StoryText, scene.LangText);
        await scene.Show("taking-taken");
        var button = scene.UndoButton("taking-taken")!;
        Assert.Equal("Undo Override", button.Content);
        Assert.True(button.BorderThickness.Left > 0 && button.BorderBrush is not null);
        Assert.NotEqual(Brushes.Transparent, button.Background);

        await scene.UndoOverride("taking-taken");

        Assert.Equal("override message dropping-dropped\n  Down.\nend override\n", scene.LangText);
        Assert.False(scene.SaysOverridden());
        Assert.Null(scene.UndoButton("taking-taken"));
        Assert.Equal("Taken.", scene.Editor("taking-taken").Box.Text);

        // The last one leaves the file and its import line where they are.
        await scene.UndoOverride("dropping-dropped");
        Assert.Equal("", scene.LangText);
        Assert.Equal(story, scene.StoryText);
        var played = await scene.Play("take cap", "drop cap");
        Assert.Contains("Taken.", played);
        Assert.Contains("Dropped.", played);

        await scene.Window.OpenAsync(scene.Lang);
        await scene.Undo();
        Assert.Equal("override message dropping-dropped\n  Down.\nend override\n", scene.LangText);
        Assert.True(scene.SaysOverridden());
        await scene.Undo();
        Assert.Equal(lang, scene.LangText);
    });

    [Fact]
    public Task a_line_of_a_block_leaves_the_block_and_the_block_goes_with_its_last_line() => WithScene("typed-in-story", async scene =>
    {
        var before = scene.StoryText;
        await scene.UndoOverride("dropping-dropped");
        Assert.Equal(before.Replace("  dropping-dropped:\n    Down it goes.\n", ""), scene.StoryText);

        await scene.UndoOverride("opening-opened");
        Assert.Equal(before.Replace("override messages en-US\n  dropping-dropped:\n    Down it goes.\n  opening-opened:\n    Open.\n\n", ""), scene.StoryText);
        Assert.Contains("override messages fr-FR", scene.StoryText);
    });

    // ── Texts that are refused, and those that are not ──────────────────────

    [Fact] // AC-5
    public Task a_text_that_cannot_be_used_says_why_and_writes_nothing() => WithScene(null, async scene =>
    {
        var before = scene.StoryText;

        // Said as it is typed, before anything is kept, with the variables there are.
        await scene.Type("taking-taken", "You take {the itme}.");
        Assert.Contains(scene.Under("taking-taken"), line => line.Contains("itme") && line.Contains("{the item}"));
        Assert.Contains("A text can use: item.", scene.Under("taking-taken"));

        foreach (var (typed, reason) in new[]
                 {
                     ("You take {the itme}.", "itme"), ("[zork:Taken.]", "zork"), ("or", "only “or”"),
                     ("end override", "“end”"), ("  ", "needs some text"),
                 })
        {
            await scene.Keep("taking-taken", typed);
            var under = scene.Under("taking-taken");
            Assert.True(under.Any(line => line.Contains(reason)), $"“{typed}” gave [{string.Join(" | ", under)}]");
            Assert.Equal(typed, scene.Editor("taking-taken").Box.Text);
            Assert.Equal(before, scene.StoryText);
            Assert.Null(scene.LangText);
            Assert.False(scene.SaysOverridden());
        }
    });

    [Fact] // AC-5
    public Task a_text_with_only_a_warning_shows_it_and_is_written() => WithScene(null, async scene =>
    {
        await scene.Type("taking-taken", "Got {itme}.");
        Assert.Contains(scene.Under("taking-taken"), line => line.Contains("read as a verb"));
        await scene.Keep("taking-taken", "Got {itme}.");
        Assert.Contains("  Got {itme}.\n", scene.LangText);

        await scene.Keep("dropping-dropped", "Down {the item");
        Assert.Contains("  Down {the item\n", scene.LangText);
        Assert.Contains(scene.Under("dropping-dropped"), line => line.Contains("has no `}`"));
    });

    [Fact]
    public Task a_required_variable_left_out_is_named() => WithScene(null, async scene =>
    {
        var message = scene.Tab.Package!.Messages.First(m => m.Alias is not null && m.NeverPrints != true && m.Variables.Any(v => v.Required));
        await scene.Type(message.Alias!, "Nothing.");
        var required = message.Variables.First(v => v.Required).Name;
        Assert.Contains(scene.Under(message.Alias!), line => line.StartsWith("Every text must use:") && line.Contains(required));
    });

    [Fact]
    public Task a_phrase_with_a_space_at_its_end_says_what_an_override_loses() => WithScene(null, async scene =>
    {
        var spaced = scene.Tab.Package!.Messages.Where(m => m.Template != m.Template.Trim(' ')).ToArray();
        Assert.Equal(5, spaced.Length);
        foreach (var message in spaced)
            Assert.Contains((await scene.Show(message.Alias!)).Notes, note => note.StartsWith("This phrase starts or ends with a space."));
        Assert.DoesNotContain((await scene.Show("taking-taken")).Notes, note => note.Contains("a space"));
    });

    [Fact] // AC-23, the editing half
    public Task a_line_break_is_written_as_br_and_plays_where_the_author_put_it() => WithScene(null, async scene =>
    {
        await scene.Keep("taking-taken", "Got it.\nend of that.\n\nYours.");

        Assert.Equal("override message taking-taken\n  Got it.{br}end of that.{br}{br}Yours.\nend override\n", scene.LangText);
        Assert.Equal("Got it.\nend of that.\n\nYours.", scene.Editor("taking-taken").Box.Text);
        Assert.Contains("Got it.\nend of that.\n\nYours.", await scene.Play("take cap"));
    });

    [Fact]
    public Task typed_text_is_there_again_when_its_line_comes_back_into_view() => WithScene(null, async scene =>
    {
        await scene.Type("taking-taken", "Half a thou");
        await scene.Show("dropping-dropped");
        await scene.Show("taking-taken");

        Assert.Equal("Half a thou", scene.Editor("taking-taken").Box.Text);
        Assert.True(scene.Editor("taking-taken").Keep.IsVisible);
        Assert.Null(scene.LangText);
    });

    // ── Contracts that are broken ───────────────────────────────────────────

    [Fact] // AC-28
    public Task check_overrides_lists_what_the_command_finds_and_opens_the_one_chosen() => WithScene("two-broken", async scene =>
    {
        var printed = new List<string>();
        await HostServices.Current.RunAsync(HostServices.Current.ToolchainShim!, new[] { "overrides", scene.Story, "--json" }, null,
            printed.Add, _ => { }, CancellationToken.None);
        using var json = System.Text.Json.JsonDocument.Parse(string.Join("\n", printed));
        var breaks = json.RootElement.GetProperty("overrides").EnumerateArray().SelectMany(o => o.GetProperty("breaks").EnumerateArray()
            .Select(b => (Name: o.GetProperty("name").GetString()!, Message: b.GetProperty("message").GetString()!))).ToArray();
        Assert.Equal(2, breaks.Length);

        Press(scene.Tab.Check);
        await scene.Settled();

        var listed = scene.Tab.Report.Where(line => line.Open is not null).ToArray();
        Assert.Equal(breaks.Length, listed.Length);
        Assert.All(breaks.Zip(listed), pair => Assert.True(pair.Second.Text.StartsWith(pair.First.Name) && pair.Second.Text.EndsWith(pair.First.Message)));
        Assert.DoesNotContain(scene.Tab.Report, line => line.Text.StartsWith("Not saved"));

        var second = scene.Tab.GetVisualDescendants().OfType<Button>().Single(b => AutomationProperties.GetName(b) == $"Open: {listed[1].Text}");
        Press(second);
        // The file is read before it is shown, so the editor follows a moment later.
        for (var i = 0; i < 500 && scene.Window.Editor.Document.Text != scene.LangText; i++) await Task.Delay(10);
        await scene.Drawn();
        Assert.Equal(File.ReadAllText(scene.Lang), scene.Window.Editor.Document.Text);
        Assert.Equal(6, scene.Window.Editor.TextArea.Caret.Line);
    });

    [Fact] // AC-28
    public Task check_overrides_names_an_unsaved_file_and_saves_nothing() => WithScene("two-broken", async scene =>
    {
        var disk = File.ReadAllText(scene.Lang);
        await scene.Keep("taking-taken", "Got it.");
        Press(scene.Tab.Check);
        await scene.Settled();

        Assert.Contains(scene.Tab.Report, line => line.Text.StartsWith("Not saved: en-us-lang.chord."));
        // It tested the disk, where both are still broken.
        Assert.Equal(2, scene.Tab.Report.Count(line => line.Open is not null));
        Assert.Equal(disk, File.ReadAllText(scene.Lang));
        Assert.True(scene.Window.IsDirty(scene.Lang));
    });

    [Fact] // AC-30
    public Task two_broken_overrides_are_mended_one_by_undoing_it_and_one_by_an_edit() => WithScene("two-broken", async scene =>
    {
        await scene.Show("taking-taken");
        Assert.Contains(scene.Under("taking-taken"), line => line.Contains("itme"));
        await scene.Show("dropping-dropped");
        Assert.Contains(scene.Under("dropping-dropped"), line => line.StartsWith("This text can’t be used:"));

        await scene.UndoOverride("taking-taken");
        Assert.Equal("override message dropping-dropped\n  You drop {number:item}.\nend override\n", scene.LangText);
        Assert.Single(scene.Window.Overrides!.Errors);

        await scene.Keep("dropping-dropped", "You drop {the item}.");
        Assert.Equal("override message dropping-dropped\n  You drop {the item}.\nend override\n", scene.LangText);
        Assert.Empty(scene.Window.Overrides!.Errors);
        Assert.Contains("You drop the cap.", await scene.Play("take cap", "drop cap"));
    });

    [Fact] // AC-30
    public Task with_another_error_in_the_story_the_same_edits_are_refused() => WithScene("broken-and-error", async scene =>
    {
        var (story, lang) = (scene.StoryText, scene.LangText);

        await scene.UndoOverride("taking-taken");
        Assert.Contains(scene.Tab.Report, line => line.Text == "Fix the errors in your story first.");
        await scene.Keep("dropping-dropped", "You drop {the item}.");
        Assert.Contains("Fix the errors in your story first.", scene.Under("dropping-dropped"));

        Assert.Equal((story, lang), (scene.StoryText, scene.LangText));
    });

    // ── What goes on around an edit ─────────────────────────────────────────

    [Fact]
    public Task a_change_the_compiler_refuses_is_taken_back_and_the_override_stays_as_it_was() => WithScene("typed-in-story", async scene =>
    {
        var before = scene.StoryText;
        await scene.Keep("taking-taken", "[zork:Mine.]");
        Assert.Contains(scene.Under("taking-taken"), line => line.Contains("zork"));
        Assert.Equal("[zork:Mine.]", scene.Editor("taking-taken").Box.Text);
        Assert.Equal(before, scene.StoryText);
        Assert.Equal(new[] { "Yours now." }, scene.Row("taking-taken").Texts);
    });

    [Fact]
    public Task a_file_whose_import_brings_an_error_is_not_imported() => WithScene("not-imported", async scene =>
    {
        await scene.Window.OpenAsync(scene.Lang);
        scene.Window.Editor.Document.Text = "override message dropping-dropped\n  [zork:Thud.]\nend override\n";
        await scene.Settled();
        var before = scene.StoryText;
        Press(scene.Tab.AddImport);
        await scene.Settled();
        Assert.Contains(scene.Tab.Report, line => line.Text.Contains("zork"));
        Assert.Equal(before, scene.StoryText);
        Assert.NotNull(scene.Tab.Notice);
    });

    [Fact]
    public Task a_text_kept_twice_at_once_is_written_once_and_nothing_is_refused() => WithScene(null, async scene =>
    {
        await scene.Type("taking-taken", "Got it.");
        Press(scene.Editor("taking-taken").Keep);
        Press(scene.Editor("taking-taken").Keep);
        await scene.Settled();
        Assert.Equal("override message taking-taken\n  Got it.\nend override\n", scene.LangText);
        Assert.False(scene.Editor("taking-taken").Keep.IsVisible);
        Assert.DoesNotContain(scene.Under("taking-taken"), line => line.Contains("just changed"));
    });

    [Fact]
    public Task an_edit_stays_when_a_command_stops_its_check() => WithScene(null, async scene =>
    {
        scene.Window.EditCheckDelay = TimeSpan.FromMilliseconds(400);
        var row = await scene.Show("taking-taken");
        string? why = null;
        var keeping = scene.Window.KeepOverrideAsync(row, 0, "Got it.", said => why = said, () => { });
        for (var i = 0; i < 1000 && scene.LangText is null; i++) await Task.Delay(5);
        Assert.False(keeping.IsCompleted);
        Assert.Equal(0, await scene.Window.RunToolchainAsync("list", new[] { "messages" }, _scratch));
        Assert.True(await keeping, why);
        Assert.Contains("  Got it.\n", scene.LangText);
    });

    [Fact]
    public Task a_text_typed_in_one_story_is_not_in_the_next() => WithScene(null, async scene =>
    {
        await scene.Type("taking-taken", "Half a thou");
        Press(scene.Tab.Check);
        await scene.Settled();
        Assert.NotEmpty(scene.Tab.Report);

        await scene.Window.OpenProjectAsync(StationerCopy.Into(_scratch));
        await scene.Settled();

        await scene.Show("taking-taken");
        Assert.Equal("Taken.", scene.Editor("taking-taken").Box.Text);
        Assert.False(scene.Editor("taking-taken").Keep.IsVisible);
        Assert.Empty(scene.Tab.Report);
    });

    [Fact]
    public Task one_undo_takes_back_a_change_a_removed_line_and_an_import_line() => WithScene("typed-in-story", async scene =>
    {
        var before = scene.StoryText;
        await scene.Keep("taking-taken", "Got it.");
        Assert.NotEqual(before, scene.StoryText);
        await scene.Undo();
        Assert.Equal(before, scene.StoryText);
        await scene.UndoOverride("dropping-dropped");
        Assert.NotEqual(before, scene.StoryText);
        await scene.Undo();
        Assert.Equal(before, scene.StoryText);
        // A second override: the file is there already.
        await scene.Keep("closing-closed", "Shut.");
        var (story, lang) = (scene.StoryText, scene.LangText);
        await scene.Keep("eating-eaten", "Yum.");
        await scene.Window.OpenAsync(scene.Lang);
        await scene.Undo();
        Assert.Equal((story, lang), (scene.StoryText, scene.LangText));
    });

    // ── The other ways an override is written ───────────────────────────────

    [Fact]
    public Task a_verbatim_override_keeps_its_lines_and_is_not_held_to_the_rules_of_prose() => WithScene(null, async scene =>
    {
        await scene.Show("taking-taken");
        Assert.Equal("Got\n  {it}.", scene.Editor("taking-taken").Box.Text);
        await scene.Type("taking-taken", "Got\n  {the itme}.\n\nend.");
        Assert.DoesNotContain(scene.Under("taking-taken"), line => line.Contains("can’t be used"));
        await scene.Keep("taking-taken", "Got\n  {the itme}.\n\nend.");
        Assert.Contains("override message taking-taken, verbatim\n    Got\n      {the itme}.\n\n    end.\nend override\n", scene.StoryText);
        Assert.Equal("Got\n  {the itme}.\n\nend.", scene.Editor("taking-taken").Box.Text);

        // One that leaves out what its message must say shows why at the phrase.
        var row = await scene.Show("looking-room-description");
        Assert.Contains(row.Notes, note => note.StartsWith("This text can’t be used:"));
        Assert.Contains(row.Notes, note => note.StartsWith("Every text must use:"));
    }, "\noverride message taking-taken, verbatim\n    Got\n      {it}.\nend override\n\noverride message looking-room-description, verbatim\n  Nothing.\nend override\n");

    [Fact]
    public Task an_overrides_condition_and_strategy_stay_when_its_text_changes() => WithScene(null, async scene =>
    {
        var before = scene.StoryText;
        await scene.Show("taking-taken");
        Assert.Contains(scene.Row("taking-taken").Notes, note => note.Contains("“while”"));
        await scene.Keep("taking-taken", "Mine.", index: 1);
        Assert.Equal(before.Replace("  Second.\n", "  Mine.\n"), scene.StoryText);
        Assert.Contains("override message taking-taken, stopping while the player is in the Press Room\n", scene.StoryText);
    }, "\noverride message taking-taken, stopping while the player is in the Press Room\n  First.\nor\n  Second.\nend override\n");

    [Fact]
    public Task a_text_wrapped_by_hand_is_wrapped_again_and_two_short_paragraphs_are_not() => WithScene(null, async scene =>
    {
        await scene.Show("taking-taken");
        Assert.Equal("Now it is in your hand at last.", scene.Editor("taking-taken").Box.Text);
        await scene.Keep("taking-taken", "It is in your other hand now, at last.");
        Assert.Contains("  It is in\n  your other\n  hand now, at\n  last.\nend override", scene.StoryText);
        await scene.Keep("dropping-dropped", "It has gone to the floor.");
        Assert.Contains("  It has gone to the floor.\nend override", scene.StoryText);
    }, "\noverride message taking-taken\n  Now it is in\n  your hand at\n  last.\nend override\n\noverride message dropping-dropped\n  Yes.\n\n  No.\nend override\n");

    [Fact]
    public Task windows_line_endings_and_a_last_line_with_no_ending_are_kept() => WithScene(null, async scene =>
    {
        var before = scene.StoryText;
        await scene.Keep("dropping-dropped", "Down.");
        Assert.Equal("override message dropping-dropped\r\n  Down.\r\nend override\r\n", scene.LangText);
        Assert.Equal(before + "\r\n\r\n" + Import + "\r\n", scene.StoryText);

        await scene.Keep("taking-taken", "Mine.");
        Assert.Contains("override message taking-taken\r\n  Mine.\r\nend override\r\n", scene.StoryText);
        await scene.UndoOverride("taking-taken");
        Assert.DoesNotContain("override", scene.StoryText[scene.StoryText.LastIndexOf("end phrase", StringComparison.Ordinal)..]);
        // No edit wrote a bare line feed: there are as many as the story opened with.
        static int Bare(string text) => Count(text, "\n") - Count(text, "\r\n");
        Assert.Equal(Bare(before), Bare(scene.StoryText));
    }, "\noverride message taking-taken\n  Got it.\nend override", crlf: true);

    [Fact]
    public Task an_override_in_a_file_outside_the_folder_is_shown_and_not_changed() => WithScene(null, async scene =>
    {
        await scene.Show("taking-taken");
        Assert.True(scene.SaysOverridden());
        await scene.Keep("taking-taken", "Mine.");
        Assert.Contains(scene.Under("taking-taken"), line => line.Contains("outside the story’s folder"));
        await scene.UndoOverride("taking-taken");
        Assert.Contains(scene.Tab.Report, line => line.Text.Contains("outside the story’s folder"));
        Assert.Equal("override message taking-taken\n  Far.\nend override\n", File.ReadAllText(Path.Combine(_scratch, "far.chord")));
        Assert.Null(scene.LangText);
    }, "\nimport \"../far\"\n");
}
