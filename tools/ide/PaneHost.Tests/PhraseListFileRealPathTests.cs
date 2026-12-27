// Exporting and importing the whole list of phrases on the real window under headless Avalonia
// (ADR-422 D9, D10): AC-14, AC-15, AC-16, AC-20, AC-21, AC-22 and the export half of AC-23.
//
// STUB JUSTIFICATION (rule 13a): the pane door is RecordingPaneDoor, scaffolding for
// LoopbackPaneDoor and the web engine, which nothing here reaches. The system's own file dialogs
// cannot be worked headless, so the tests call the two methods the dialogs hand their file to.
// Everything else is real: the toolchain's `messages`, `compose` and `play`, the files on disk,
// the summary window and its buttons, and the editor's documents and histories.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using PaneHost.Hosting;
using PaneHost.Shell;

namespace PaneHost.Tests;

[Collection(AppStateCollection.Name)]
public sealed class PhraseListFileRealPathTests : IDisposable
{
    /// <summary>One override with a comma, quotation marks and an accent in it; `typed-in-story` has one with two texts.</summary>
    private const string Punctuated = "\noverride message eating-eaten\n  \"Délicieux,\" you say, and mean it.\nend override\n";

    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "phrase-list-" + Guid.NewGuid().ToString("N"));

    public PhraseListFileRealPathTests()
    {
        Directory.CreateDirectory(_scratch);
        ShellState.DirectoryOverride = Path.Combine(_scratch, "state");
    }

    public void Dispose()
    {
        ShellState.DirectoryOverride = null;
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    private Task WithScene(string? seed, Func<LanguageTabScene, Task> body, string added = "", bool crlf = false) =>
        LanguageTabScene.RunAsync(_scratch, seed, body, added, crlf);

    private string ListPath(string name) => Path.Combine(_scratch, name);

    /// <summary>Exports to a JSON file and reads it, for a test to change and write back.</summary>
    private async Task<JsonObject> Exported(LanguageTabScene scene, string name = "list.json")
    {
        Assert.True(await scene.Window.ExportPhrasesToAsync(ListPath(name)), Said(scene));
        return JsonNode.Parse(File.ReadAllText(ListPath(name)))!.AsObject();
    }

    private static JsonObject Phrase(JsonObject list, string name) =>
        list["phrases"]!.AsArray().Select(node => node!.AsObject()).Single(phrase => (string)phrase["name"]! == name);

    private string Saved(JsonObject list, string name = "edited.json")
    {
        File.WriteAllText(ListPath(name), list.ToJsonString());
        return ListPath(name);
    }

    /// <summary>A list of only the phrases given, each with its own `original`.</summary>
    private string ListOf(params (string Name, string Original, string Text)[] phrases) => Saved(new JsonObject
    {
        ["format"] = "sharpee-phrases", ["version"] = 1, ["language"] = "en-US",
        ["phrases"] = new JsonArray(phrases.Select(p => (JsonNode)new JsonObject { ["name"] = p.Name, ["original"] = p.Original, ["text"] = p.Text }).ToArray()),
    });

    private static string Said(LanguageTabScene scene) => string.Join(" | ", scene.Tab.Report.Select(line => line.Text));

    /// <summary>Imports a file, reads the summary and presses one of its buttons.</summary>
    /// <returns>What the summary said, and whether the story was changed; no lines when no summary was shown.</returns>
    private static async Task<(IReadOnlyList<string> Lines, bool CanImport, bool Changed)> Import(LanguageTabScene scene, string path, bool cancel = false, Action? meanwhile = null)
    {
        var importing = scene.Window.ImportPhrasesFromAsync(path);
        PhraseImportSummary? summary = null;
        for (var i = 0; i < 6000 && !importing.IsCompleted; i++)
        {
            summary = scene.Window.OwnedWindows.OfType<PhraseImportSummary>().SingleOrDefault();
            if (summary is not null) break;
            await Task.Delay(10);
        }
        if (summary is null) return (Array.Empty<string>(), false, await importing);
        var canImport = summary.Import.IsVisible;
        meanwhile?.Invoke();
        LanguageTabScene.Press(cancel || !canImport ? summary.Cancel : summary.Import);
        var changed = await importing;
        await scene.Settled();
        return (summary.Lines, canImport, changed);
    }

    private static bool AnyUnsaved(LanguageTabScene scene) => scene.Window.IsDirty(scene.Story) || scene.Window.IsDirty(scene.Lang);

    // ── Exporting ───────────────────────────────────────────────────────────

    [Fact] // AC-14
    public Task an_export_has_every_message_that_can_be_overridden_with_the_text_the_story_uses_and_changes_no_source() => WithScene("typed-in-story", async scene =>
    {
        // An unsaved edit is in it.
        await scene.Keep("closing-closed", "Shut.");
        var (story, lang, disk) = (scene.StoryText, scene.LangText, File.ReadAllText(scene.Story));
        var printed = new List<string>();
        await HostServices.Current.RunAsync(HostServices.Current.ToolchainShim!, new[] { "messages" }, null, printed.Add, _ => { }, CancellationToken.None);
        using var messages = JsonDocument.Parse(string.Join("\n", printed));
        var theirs = new Dictionary<string, string>
        {
            ["taking-taken"] = "Yours now.", ["waiting-time-passes"] = "Tick.", ["dropping-dropped"] = "Down it goes.",
            ["opening-opened"] = "Open.", ["closing-closed"] = "Shut.",
        };
        var expected = messages.RootElement.GetProperty("messages").EnumerateArray().Where(m => m.TryGetProperty("alias", out _)).Select(m =>
        {
            var name = m.GetProperty("alias").GetString()!;
            var original = m.GetProperty("template").GetString()!;
            return new PhraseListEntry(name, m.GetProperty("group").GetString()!, m.GetProperty("section").GetString()!, original, theirs.GetValueOrDefault(name, original));
        }).ToArray();

        // The package has messages with no name, and none of them is in the list.
        var nameless = messages.RootElement.GetProperty("messages").EnumerateArray()
            .Where(m => !m.TryGetProperty("alias", out _)).Select(m => m.GetProperty("id").GetString()!).ToHashSet();
        Assert.NotEmpty(nameless);

        var list = await Exported(scene);
        Assert.DoesNotContain(list["phrases"]!.AsArray(), p => nameless.Contains((string)p!["name"]!));
        Assert.Equal(("sharpee-phrases", 1, "en-US"), ((string)list["format"]!, (int)list["version"]!, (string)list["language"]!));
        Assert.Equal(expected, list["phrases"]!.AsArray().Select(p => new PhraseListEntry(
            (string)p!["name"]!, (string)p["group"]!, (string)p["section"]!, (string)p["original"]!, (string)p["text"]!)));

        Assert.True(await scene.Window.ExportPhrasesToAsync(ListPath("list.csv")));
        var bytes = File.ReadAllBytes(ListPath("list.csv"));
        Assert.Equal(new byte[] { 0xEF, 0xBB, 0xBF }, bytes[..3]);
        var csv = Encoding.UTF8.GetString(bytes[3..]);
        Assert.StartsWith("name,group,section,original,text\r\n", csv);
        Assert.Contains("\r\ntaking-taken,Actions,Taking,Taken.,Yours now.\r\n", csv);
        Assert.Equal(expected, PhraseListFile.Read(bytes, "en-US").Entries);

        Assert.Equal((story, lang, disk), (scene.StoryText, scene.LangText, File.ReadAllText(scene.Story)));
    });

    [Fact]
    public Task a_story_whose_only_errors_are_broken_overrides_can_be_exported_and_mended_by_an_import() => WithScene("two-broken", async scene =>
    {
        var list = await Exported(scene);
        Assert.Equal("You take {the itme}.", (string)Phrase(list, "taking-taken")["text"]!);
        Phrase(list, "taking-taken")["text"] = "You take {the item}.";
        Phrase(list, "dropping-dropped")["text"] = (string)Phrase(list, "dropping-dropped")["original"]!;

        var (_, _, changed) = await Import(scene, Saved(list));

        Assert.True(changed, Said(scene));
        Assert.Equal("override message taking-taken\n  You take {the item}.\nend override\n", scene.LangText);
        Assert.Empty(scene.Window.Overrides!.Errors);
    });

    [Fact]
    public Task a_story_with_another_error_is_neither_exported_nor_changed() => WithScene("broken-and-error", async scene =>
    {
        var (story, lang) = (scene.StoryText, scene.LangText);
        Assert.False(await scene.Window.ExportPhrasesToAsync(ListPath("list.json")));
        Assert.Equal("Fix the errors in your story first.", Said(scene));
        Assert.False(File.Exists(ListPath("list.json")));

        var (lines, _, changed) = await Import(scene, ListOf(("taking-taken", "Taken.", "Mine.")));
        Assert.Empty(lines);
        Assert.False(changed);
        Assert.Equal("Fix the errors in your story first.", Said(scene));
        Assert.Equal((story, lang), (scene.StoryText, scene.LangText));
    });

    // ── Importing what was exported ─────────────────────────────────────────

    [Theory] // AC-15
    [InlineData("list.json")]
    [InlineData("list.csv")]
    public Task an_unedited_export_changes_nothing(string name) => WithScene("typed-in-story", async scene =>
    {
        var story = scene.StoryText;
        Assert.Contains("\"Délicieux,\" you say", (await scene.Show("eating-eaten")).Texts[0]);
        Assert.True(await scene.Window.ExportPhrasesToAsync(ListPath(name)));

        var (lines, canImport, changed) = await Import(scene, ListPath(name));

        Assert.Equal(new[] { $"Importing {name} would change nothing in your story." }, lines);
        Assert.False(canImport);
        Assert.False(changed);
        Assert.Equal(story, scene.StoryText);
        Assert.Null(scene.LangText);
        Assert.False(AnyUnsaved(scene));
        Assert.False(scene.Window.Editor.Document.UndoStack.CanUndo);
    }, Punctuated);

    [Fact] // AC-16
    public Task an_import_writes_changes_and_undoes_and_one_undo_restores_every_file() => WithScene("typed-in-story", async scene =>
    {
        var story = scene.StoryText;
        var list = await Exported(scene);
        Phrase(list, "wearing-worn")["text"] = "On it goes.";
        Phrase(list, "taking-taken")["text"] = "Mine.";
        Phrase(list, "dropping-dropped")["text"] = (string)Phrase(list, "dropping-dropped")["original"]!;

        var (lines, _, changed) = await Import(scene, Saved(list));

        Assert.Equal(new[] { "Importing edited.json will:", "Write 1 new override.", "Change 1 override.", "Undo 1 override." }, lines);
        Assert.True(changed, Said(scene));
        Assert.Equal("override message wearing-worn\n  On it goes.\nend override\n", scene.LangText);
        Assert.Equal(story.Replace("  Yours now.\n", "  Mine.\n").Replace("  dropping-dropped:\n    Down it goes.\n", "") + "\nimport \"en-us-lang\"\n", scene.StoryText);
        Assert.Equal(story, File.ReadAllText(scene.Story));
        Assert.False(File.Exists(scene.Lang));
        Assert.Empty(scene.Window.Overrides!.Errors);
        var played = await scene.Play("take cap", "drop cap", "wear cap");
        Assert.Contains("Mine.", played);
        Assert.Contains("Dropped.", played);
        Assert.Contains("On it goes.", played);

        await scene.Undo();

        Assert.Equal(story, scene.StoryText);
        Assert.Null(scene.LangText);
    });

    [Fact] // AC-22
    public Task a_phrase_left_out_keeps_its_override_and_an_older_original_writes_none() => WithScene("typed-in-story", async scene =>
    {
        var story = scene.StoryText;
        // The package said something else when this was exported.
        var (lines, canImport, _) = await Import(scene, ListOf(("examining-examined", "You look at {the item} once.", "You look at {the item} once.")));
        Assert.False(canImport, string.Join(" | ", lines));
        Assert.Equal(story, scene.StoryText);

        // The same of a phrase the story overrides: its override goes, and the others stay.
        var (_, _, changed) = await Import(scene, ListOf(("taking-taken", "Got.", " Got. ")));
        Assert.True(changed, Said(scene));
        Assert.Equal(story.Replace("override message taking-taken\n  Yours now.\nend override\n\n", ""), scene.StoryText);
        Assert.Null(scene.LangText);
    });

    [Fact] // AC-23, the export half
    public Task a_line_break_goes_through_an_export_and_an_import_unchanged() => WithScene(null, async scene =>
    {
        await scene.Keep("taking-taken", "Got it.\nend of that.\n\nYours.");
        var held = (scene.StoryText, scene.LangText);
        foreach (var name in new[] { "list.json", "list.csv" })
        {
            Assert.True(await scene.Window.ExportPhrasesToAsync(ListPath(name)));
            Assert.Equal("Got it.\nend of that.\n\nYours.",
                PhraseListFile.Read(File.ReadAllBytes(ListPath(name)), "en-US").Entries.Single(e => e.Name == "taking-taken").Text);
            Assert.False((await Import(scene, ListPath(name))).CanImport);
            Assert.Equal(held, (scene.StoryText, scene.LangText));
        }

        // Undone, and brought back from the file.
        await scene.UndoOverride("taking-taken");
        Assert.True((await Import(scene, ListPath("list.csv"))).Changed, Said(scene));
        Assert.Equal(held, (scene.StoryText, scene.LangText));
        Assert.Contains("Got it.\nend of that.\n\nYours.", await scene.Play("take cap"));
    });

    // ── Entries that are skipped ────────────────────────────────────────────

    [Fact] // AC-20
    public Task each_entry_that_cannot_be_used_is_listed_with_its_reason_and_the_good_one_is_imported() => WithScene("typed-in-story", async scene =>
    {
        var story = scene.StoryText;
        var (lines, _, changed) = await Import(scene, ListOf(
            ("taking-token", "Taken.", "What?"),
            ("eating-eaten", "Eaten.", "Yum."), ("eating-eaten", "Eaten.", "Yuck."),
            ("closing-closed", "Closed.", "  "),
            ("taking-taken", "Taken.", "You take {the itme}."),
            ("dropping-dropped", "Dropped.", "[zork:Down.]"),
            ("waiting-time-passes", "Time passes.", "Clang."),
            ("wearing-worn", "Worn.", "On it goes.")));

        Assert.True(changed, Said(scene));
        Assert.Contains("6 phrases in the file will be skipped:", lines);
        Assert.Contains(lines, line => line.StartsWith("taking-token: ") && line.Contains("no phrase of that name"));
        Assert.Contains("eating-eaten: It is in the file 2 times.", lines);
        Assert.Contains("closing-closed: Its text is empty.", lines);
        Assert.Contains(lines, line => line.StartsWith("taking-taken: ") && line.Contains("itme") && line.EndsWith("A text can use: item."));
        Assert.Contains(lines, line => line.StartsWith("dropping-dropped: ") && line.Contains("zork"));
        Assert.Contains(lines, line => line.StartsWith("waiting-time-passes: ") && line.Contains("several texts"));
        Assert.Contains("Write 1 new override.", lines);
        Assert.Equal("override message wearing-worn\n  On it goes.\nend override\n", scene.LangText);
        Assert.Equal(story + "\nimport \"en-us-lang\"\n", scene.StoryText);
    });

    [Fact]
    public Task texts_chord_cannot_hold_are_skipped_and_a_warning_is_shown_and_written() => WithScene("typed-in-story", async scene =>
    {
        var nameless = scene.Tab.Package!.Messages.First(m => m.Alias is null);
        var (lines, _, changed) = await Import(scene, ListOf(
            ("closing-closed", "Closed.", "end override"),
            ("wearing-worn", "Worn.", "or"),
            // In an `override messages` block this looks like a message's name, and Chord reads it as text.
            ("opening-opened", "Opened.", "taking-taken:"),
            (nameless.Id, nameless.Template, "Never."),
            ("eating-eaten", "Eaten.", "Got {itme}.")));

        Assert.True(changed, Said(scene));
        Assert.Contains(lines, line => line.StartsWith("closing-closed: ") && line.Contains("“end”"));
        Assert.Contains(lines, line => line.StartsWith("wearing-worn: ") && line.Contains("only “or”"));
        Assert.Contains(lines, line => line.StartsWith($"{nameless.Id}: ") && line.Contains("never prints"));
        Assert.Contains("Warnings:", lines);
        Assert.Contains(lines, line => line.StartsWith("eating-eaten: ") && line.Contains("read as a verb"));
        Assert.Contains("  opening-opened:\n    taking-taken:\n", scene.StoryText);
        Assert.Contains("override message eating-eaten\n  Got {itme}.\nend override\n", scene.LangText);
        Assert.DoesNotContain("closing-closed", scene.LangText);
        Assert.Empty(scene.Window.Overrides!.Errors);
    });

    [Fact]
    public Task an_override_with_a_condition_keeps_its_text_and_can_be_undone() => WithScene(null, async scene =>
    {
        var story = scene.StoryText;
        var (lines, canImport, _) = await Import(scene, ListOf(("taking-taken", "Taken.", "Mine.")));
        Assert.False(canImport);
        Assert.Contains(lines, line => line.StartsWith("taking-taken: ") && line.Contains("“while”"));
        Assert.Equal(story, scene.StoryText);

        Assert.True((await Import(scene, ListOf(("taking-taken", "Taken.", "Taken.")))).Changed, Said(scene));
        Assert.DoesNotContain("override message", scene.StoryText);
    }, "\noverride message taking-taken while the player is in the Press Room\n  Here.\nend override\n");

    // ── Files that are refused, and a summary that is cancelled ─────────────

    [Fact] // AC-21
    public Task a_file_that_is_no_list_is_refused_with_the_reason_and_cancelling_changes_nothing() => WithScene("typed-in-story", async scene =>
    {
        var story = scene.StoryText;
        var good = await Exported(scene);
        string Changed(Action<JsonObject> change)
        {
            var copy = good.DeepClone().AsObject();
            change(copy);
            return copy.ToJsonString();
        }
        foreach (var (text, reason) in new[]
                 {
                     ("Dear Dave,\nhere it is.\n", "no “name” column"),
                     ("", "no “name” column"),
                     ("name,group,section,original\ntaking-taken,Actions,Taking,Taken.\n", "no “text” column"),
                     ("name,original,text\ntaking-taken,Taken.,\"Mine.\n", "never closed"),
                     ("name,group,section,original,text\ntaking-taken,Actions,Taking,Taken.,Got it, friend.\n", "“taking-taken” has more fields"),
                     ("{ \"format\": ", "as JSON"),
                     ("[]", "not a list of phrases"),
                     (Changed(list => list["format"] = "other"), "not a list of phrases"),
                     (Changed(list => list["version"] = 2), "not version 1"),
                     (Changed(list => list["language"] = "fr-FR"), "is for fr-FR"),
                     (Changed(list => Phrase(list, "taking-taken").Remove("text")), "no “text”"),
                 })
        {
            File.WriteAllText(ListPath("bad.txt"), text);
            var (lines, _, changed) = await Import(scene, ListPath("bad.txt"));
            Assert.Empty(lines);
            Assert.False(changed);
            Assert.StartsWith("bad.txt was not imported. ", Said(scene));
            Assert.Contains(reason, Said(scene));
        }
        File.WriteAllBytes(ListPath("bad.txt"), Encoding.Latin1.GetBytes("name,original,text\ntaking-taken,Taken.,Café.\n"));
        Assert.Empty((await Import(scene, ListPath("bad.txt"))).Lines);
        Assert.Contains("not saved as UTF-8", Said(scene));
        Assert.Empty((await Import(scene, ListPath("nowhere.csv"))).Lines);
        Assert.StartsWith("The list could not be imported:", Said(scene));

        var cancelled = await Import(scene, ListOf(("taking-taken", "Taken.", "Mine."), ("wearing-worn", "Worn.", "On.")), cancel: true);
        Assert.True(cancelled.CanImport);
        Assert.False(cancelled.Changed);
        Assert.Equal(story, scene.StoryText);
        Assert.Null(scene.LangText);
        Assert.False(AnyUnsaved(scene));
    });

    [Fact]
    public Task a_csv_is_read_without_its_mark_with_its_columns_moved_and_with_rows_cut_short() => WithScene(null, async scene =>
    {
        File.WriteAllText(ListPath("moved.csv"),
            "Notes,text,name,original\nmine,\"Got it, \"\"friend\"\".\",taking-taken,Taken.,,\n\n,Down.,dropping-dropped,Dropped.\n,,wearing-worn\n");
        var (lines, _, changed) = await Import(scene, ListPath("moved.csv"));
        Assert.True(changed, Said(scene));
        Assert.Equal("override message taking-taken\n  Got it, \"friend\".\nend override\n\noverride message dropping-dropped\n  Down.\nend override\n", scene.LangText);
        // Cut short, its text and its original are both empty. That does not undo the override it has.
        Assert.Contains("wearing-worn: Its text is empty.", lines);
        Assert.Contains("override message wearing-worn\n  Mine.\nend override", scene.StoryText);
    }, "\noverride message wearing-worn\n  Mine.\nend override\n");

    // ── Other places and other forms ────────────────────────────────────────

    [Fact]
    public Task a_story_that_changes_while_the_summary_is_open_is_not_changed_by_the_import() => WithScene(null, async scene =>
    {
        await scene.Keep("taking-taken", "Got it.");
        var (story, lang) = (scene.StoryText, scene.LangText);
        const string typed = "\noverride message dropping-dropped\n  By hand.\nend override\n";

        // The import changes only the overrides file, and the author types in the story file.
        var (lines, canImport, changed) = await Import(scene, ListOf(("eating-eaten", "Eaten.", "Yum.")),
            meanwhile: () => scene.Window.Editor.Document.Insert(scene.Window.Editor.Document.TextLength, typed));

        Assert.True(canImport, string.Join(" | ", lines));
        Assert.False(changed);
        Assert.StartsWith("Your story changed after the summary was made", Said(scene));
        Assert.Equal((story + typed, lang), (scene.StoryText, scene.LangText));
        await scene.Undo();
        Assert.Equal((story, lang), (scene.StoryText, scene.LangText));
    });

    [Fact]
    public Task a_verbatim_override_goes_out_and_comes_back_is_changed_and_is_undone() => WithScene(null, async scene =>
    {
        var story = scene.StoryText;
        foreach (var name in new[] { "list.json", "list.csv" })
        {
            Assert.True(await scene.Window.ExportPhrasesToAsync(ListPath(name)));
            Assert.False((await Import(scene, ListPath(name))).CanImport);
            Assert.Equal(story, scene.StoryText);
        }
        var list = await Exported(scene);
        Assert.Equal("Got\n  {it}.", (string)Phrase(list, "taking-taken")["text"]!);
        Phrase(list, "taking-taken")["text"] = "Got\n  {them}.";
        Assert.True((await Import(scene, Saved(list))).Changed, Said(scene));
        Assert.Equal(story.Replace("{it}.", "{them}."), scene.StoryText);

        Phrase(list, "taking-taken")["text"] = "Taken.";
        Assert.True((await Import(scene, Saved(list))).Changed, Said(scene));
        Assert.DoesNotContain("override message", scene.StoryText);
    }, "\noverride message taking-taken, verbatim\n    Got\n      {it}.\nend override\n");

    [Theory]
    [InlineData("Mine.")]
    [InlineData("Taken.")]
    public Task an_override_outside_the_storys_folder_is_skipped(string text) => WithScene(null, async scene =>
    {
        var story = scene.StoryText;
        var (lines, canImport, _) = await Import(scene, ListOf(("taking-taken", "Taken.", text)));
        Assert.False(canImport);
        Assert.Contains(lines, line => line.StartsWith("taking-taken: ") && line.Contains("outside the story’s folder"));
        Assert.Equal("override message taking-taken\n  Far.\nend override\n", File.ReadAllText(Path.Combine(_scratch, "far.chord")));
        Assert.Equal(story, scene.StoryText);
        Assert.Null(scene.LangText);
    }, "\nimport \"../far\"\n");

    [Fact]
    public Task a_new_override_the_compiler_refuses_is_skipped_and_its_neighbours_are_written() => WithScene(null, async scene =>
    {
        var (lines, _, changed) = await Import(scene, ListOf(
            ("eating-eaten", "Eaten.", "Yum."), ("wearing-worn", "Worn.", "[zork:On.]"), ("dropping-dropped", "Dropped.", "Down.")));
        Assert.True(changed, Said(scene));
        Assert.Contains("1 phrase in the file will be skipped:", lines);
        Assert.Contains(lines, line => line.StartsWith("wearing-worn: ") && line.Contains("zork"));
        Assert.Equal("override message eating-eaten\n  Yum.\nend override\n\noverride message dropping-dropped\n  Down.\nend override\n", scene.LangText);
    });

    [Fact]
    public Task an_export_that_cannot_be_written_says_so() => WithScene(null, async scene =>
    {
        Assert.False(await scene.Window.ExportPhrasesToAsync(Path.Combine(_scratch, "no-such-folder", "list.csv")));
        Assert.StartsWith("The list could not be exported:", Said(scene));
    });

    // ── Many changes in one file ────────────────────────────────────────────

    [Fact]
    public Task every_override_can_go_at_once_and_a_block_goes_with_its_lines() => WithScene("typed-in-story", async scene =>
    {
        var story = scene.StoryText;
        var list = await Exported(scene);
        foreach (var name in new[] { "taking-taken", "waiting-time-passes", "dropping-dropped", "opening-opened" })
            Phrase(list, name)["text"] = (string)Phrase(list, name)["original"]!;

        var (lines, _, changed) = await Import(scene, Saved(list));

        Assert.Contains("Undo 4 overrides.", lines);
        Assert.True(changed, Said(scene));
        var from = story.IndexOf("override message taking-taken", StringComparison.Ordinal);
        Assert.Equal(story[..from] + story[story.IndexOf("override messages fr-FR", StringComparison.Ordinal)..], scene.StoryText);
        await scene.Undo();
        Assert.Equal(story, scene.StoryText);
    });

    [Fact]
    public Task new_overrides_follow_those_that_stay_when_the_last_one_goes() => WithScene(null, async scene =>
    {
        await scene.Keep("taking-taken", "Got it.");
        await scene.Keep("dropping-dropped", "Down.");
        var story = scene.StoryText;

        Assert.True((await Import(scene, ListOf(("dropping-dropped", "Dropped.", "Dropped."), ("taking-taken", "Taken.", "Mine."),
            ("wearing-worn", "Worn.", "On."), ("eating-eaten", "Eaten.", "Yum.")))).Changed, Said(scene));

        Assert.Equal("override message taking-taken\r\n  Mine.\r\nend override\r\n\r\noverride message wearing-worn\r\n  On.\r\nend override\r\n\r\n"
                     + "override message eating-eaten\r\n  Yum.\r\nend override\r\n", scene.LangText);
        Assert.Equal(story, scene.StoryText);
    }, crlf: true);

    [Fact]
    public Task a_file_nothing_imports_stops_an_import() => WithScene("not-imported", async scene =>
    {
        var held = (scene.StoryText, scene.LangText);
        Assert.Empty((await Import(scene, ListOf(("taking-taken", "Taken.", "Mine.")))).Lines);
        Assert.Contains("does not import it", Said(scene));
        Assert.Equal(held, (scene.StoryText, scene.LangText));
    });

    [Fact]
    public Task every_phrase_in_an_export_can_be_changed_in_one_import() => WithScene(null, async scene =>
    {
        var story = scene.StoryText;
        var list = await Exported(scene);
        foreach (var phrase in list["phrases"]!.AsArray()) phrase!["text"] = (string)phrase["text"]! + " So.";
        var named = scene.Tab.Package!.Messages.Count(m => m.Alias is not null);

        var (lines, _, changed) = await Import(scene, Saved(list));

        Assert.True(changed, Said(scene));
        Assert.DoesNotContain(lines, line => line.Contains("will be skipped"));
        Assert.Equal(named, scene.Window.Overrides!.All.Count);
        await scene.Undo();
        Assert.Equal(story, scene.StoryText);
        Assert.Null(scene.LangText);
    });
}
