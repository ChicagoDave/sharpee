// The changes the grid and the card make, against the real compiler (issue 932; ADR-415 D6):
// each is worked out on a scratch copy of test-stories/stationer, written to disk, and the
// story composed again by the in-repo CLI. It must compose clean and report the change.
//
// Writing the file is this test's own step; landing a transaction in the window is
// PhraseGridRouteTests'.
//
// STUB JUSTIFICATION (rule 13a): none. The CLI, node and the story are the real ones.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using System.Text.Json;
using PaneHost.Hosting;
using PaneHost.Protocol;
using PaneHost.Shell;

namespace PaneHost.Tests;

public sealed class PhraseSourceEditTests : IDisposable
{
    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "phrase-edit-" + Guid.NewGuid().ToString("N"));
    private readonly StoryProject _project;

    public PhraseSourceEditTests()
    {
        Directory.CreateDirectory(_scratch);
        _project = StationerCopy.Into(_scratch);
    }

    public void Dispose()
    {
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    // ── The story as the compiler reads it ──────────────────────────────────

    /// <summary>The phrase table of a story on disk, composed by the in-repo CLI; fails when it does not compose clean.</summary>
    internal static async Task<PhraseBook> ComposeAsync(string story)
    {
        var cli = Path.Combine(RepoPaths.RepoRoot, "packages", "devkit", "dist", "cli.js");
        Assert.True(File.Exists(cli), $"the devkit CLI is not built at {cli}");
        var stdout = new System.Text.StringBuilder();
        var stderr = new List<string>();
        await new NativeHostServices(null).RunAsync(RepoPaths.Node,
            new[] { cli, "compose", story, "--json" }, Path.GetDirectoryName(story),
            line => stdout.AppendLine(line), stderr.Add, CancellationToken.None);

        var payload = JsonSerializer.Deserialize<ComposeJsonPayload>(stdout.ToString())!;
        Assert.True(payload.Ir is not null, "the story did not compose clean: "
            + string.Join("; ", payload.Diagnostics.Select(d => $"{d.Span.Line}: {d.Message}")));
        return PhraseBook.From(payload.Ir!);
    }

    private Task<PhraseBook> ComposeAsync() => ComposeAsync(_project.StoryFile);

    /// <summary>The story folder's files, as the shell offers them: none outside it.</summary>
    private Func<string?, PhraseSource?> Files(string? story = null) => file =>
    {
        var main = story ?? _project.StoryFile;
        var path = file is null ? main : Path.GetFullPath(Path.Combine(Path.GetDirectoryName(main)!, file));
        return path.StartsWith(Path.GetDirectoryName(main)! + Path.DirectorySeparatorChar, StringComparison.Ordinal)
            ? new PhraseSource(path, File.ReadAllText(path))
            : null;
    };

    private static void Write(PhraseEdit edit)
    {
        Assert.Null(edit.Refusal);
        var transaction = Assert.IsType<SourceTransaction>(edit.Transaction);
        var change = Assert.Single(transaction.Changes);
        var text = transaction.ComputedAgainst[change.Path];
        File.WriteAllText(change.Path, text.Remove(change.Offset, change.Length).Insert(change.Offset, change.Text));
    }

    /// <summary>Writes a transaction of one change or several, all in one file, and says which file.</summary>
    private static string WriteAll(PhraseEdit edit)
    {
        Assert.Null(edit.Refusal);
        var transaction = Assert.IsType<SourceTransaction>(edit.Transaction);
        var path = Assert.Single(transaction.Changes.Select(c => c.Path).Distinct());
        var text = transaction.ComputedAgainst[path];
        // Last first, so each change is made where the unchanged text says it is.
        foreach (var change in transaction.Changes.OrderByDescending(c => c.Offset))
            text = text.Remove(change.Offset, change.Length).Insert(change.Offset, change.Text);
        File.WriteAllText(path, text);
        return path;
    }

    private static string Joined(params string[] texts) => string.Join("\u0001", texts);

    private static PhraseRow Row(PhraseBook book, string key) =>
        book.Rows.Single(r => r.Key == key && r.Locale == book.DefaultLocale && r.Phrasebook is null);

    private static string TextOf(PhraseBook book, string key) => Assert.Single(Row(book, key).Texts);

    /// <summary>Every phrase's texts, by table and key, to show what a change left alone.</summary>
    private static Dictionary<string, string> Everything(PhraseBook book) =>
        book.Rows.ToDictionary(r => $"{r.Locale}|{r.Phrasebook}|{r.Key}", r => string.Join("\u0001", r.Texts));

    private static async Task ChangesOnly(PhraseBook before, Task<PhraseBook> later, string table, string newText)
    {
        var expected = Everything(before);
        expected[table] = newText;
        Assert.Equal(expected, Everything(await later));
    }

    private string StoryText() => File.ReadAllText(_project.StoryFile);

    // ── Changing a text ─────────────────────────────────────────────────────

    [Fact]
    public async Task a_changed_text_is_written_where_the_phrase_is_and_nothing_else_moves()
    {
        var book = await ComposeAsync();
        var expected = StoryText().Replace("    The till bell rings.\n", "    The bell over the till rings.\n");

        Write(PhraseSourceEdit.ChangeText(Row(book, "till-bell"), "The bell over the till rings.", Files()));

        Assert.Equal(expected, StoryText());
        await ChangesOnly(book, ComposeAsync(), "en-US||till-bell", "The bell over the till rings.");
    }

    [Fact]
    public async Task a_phrase_written_in_an_imported_file_is_changed_in_that_file()
    {
        var book = await ComposeAsync();
        var story = StoryText();
        var shelf = Path.Combine(_project.Folder, "back-shelf.chord");

        Write(PhraseSourceEdit.ChangeText(Row(book, "shelf-smell"), "the smell of paste", Files()));

        Assert.Contains("the smell of paste", File.ReadAllText(shelf));
        Assert.Equal(story, StoryText());
        await ChangesOnly(book, ComposeAsync(), "en-US||shelf-smell", "the smell of paste");
    }

    [Fact]
    public async Task a_line_break_is_written_as_br_and_a_blank_line_as_a_paragraph()
    {
        var book = await ComposeAsync();
        const string typed = "The bell rings.\nNobody comes.\n\nThen it rings again.";

        Write(PhraseSourceEdit.ChangeText(Row(book, "till-bell"), typed, Files()));

        Assert.Contains("  till-bell:\n    The bell rings.[br]\n    Nobody comes.\n\n    Then it rings again.\n  need-stamp:", StoryText());
        var after = await ComposeAsync();
        Assert.Equal("The bell rings.[br] Nobody comes.\n\nThen it rings again.", TextOf(after, "till-bell"));
        // Shown for editing again, it is what was typed.
        Assert.Equal(typed, PhraseText.ForEditing(TextOf(after, "till-bell"), verbatim: false));
    }

    [Fact]
    public async Task a_verbatim_text_keeps_its_lines_and_its_spaces()
    {
        var book = await ComposeAsync();
        const string typed = "Nibs     3d\n  Ink    5d\n    Wax  1d";

        Write(PhraseSourceEdit.ChangeText(Row(book, "price-card"), typed, Files()));

        await ChangesOnly(book, ComposeAsync(), "en-US||price-card", typed);
    }

    [Theory]
    [InlineData("en-US", null, "till.price-note")]
    [InlineData("en-US", null, "price-list.price-note")]
    [InlineData(null, "counter-voice", "price-note")]
    [InlineData("en-US", null, "late-hours")]
    [InlineData("fr-FR", null, "need-stamp")]
    public async Task every_written_form_takes_a_new_text(string? locale, string? phrasebook, string key)
    {
        var book = await ComposeAsync();
        var row = book.Rows.Single(r => r.Locale == locale && r.Phrasebook == phrasebook && r.Key == key);

        Write(PhraseSourceEdit.ChangeText(row, "A different text.", Files()));

        await ChangesOnly(book, ComposeAsync(), $"{locale}|{phrasebook}|{key}", "A different text.");
    }

    [Fact]
    public async Task a_gated_phrase_keeps_its_condition()
    {
        var book = await ComposeAsync();

        Write(PhraseSourceEdit.ChangeText(Row(book, "late-hours"), "Still open.", Files()));

        Assert.Contains("define phrase late-hours while the lamp is on\n  Still open.\nend phrase", StoryText());
    }

    [Fact]
    public async Task a_text_wrapped_by_hand_is_wrapped_again()
    {
        var story = Path.Combine(_scratch, "wrapped.story");
        File.WriteAllText(story, """
            story
              title: Wrapped
              authors:
                Test Story
              id: wrapped
              story-version: 0.0.1
              prologue: long-one

            define phrases en-US
              long-one:
                The shutters are up and the lamp is lit and
                the ink is wet on every page of the book.

            create the Room
              a room

              A room.

            create Alex
              a person
              playable
              starts in the Room

              You.

            before the game starts
              change the player to Alex
            end before

            """);
        var book = await ComposeAsync(story);
        const string typed = "The shutters are down and the lamp is out and the ink has dried on every page of the book.";

        Write(PhraseSourceEdit.ChangeText(Row(book, "long-one"), typed, Files(story)));

        var written = File.ReadAllLines(story).SkipWhile(l => l != "  long-one:").Skip(1).TakeWhile(l => l.Length > 0).ToArray();
        Assert.True(written.Length > 1, "the text was not wrapped");
        Assert.All(written, line => Assert.True(line.Trim().Length <= "The shutters are up and the lamp is lit and".Length));
        Assert.Equal(typed, TextOf(await ComposeAsync(story), "long-one"));
    }

    [Fact]
    public async Task an_unchanged_text_changes_nothing()
    {
        var book = await ComposeAsync();

        var edit = PhraseSourceEdit.ChangeText(Row(book, "till-bell"), "The till bell rings.", Files());

        Assert.Null(edit.Transaction);
        Assert.Null(edit.Refusal);
    }

    [Theory]
    [InlineData("window-card", "One text.", "several texts")]
    [InlineData("post-slip", "Parcels go on Mondays.", "outside the story")]
    [InlineData("till-bell", "  \n ", "needs some text")]
    [InlineData("till-bell", "end of the day", "cannot start with the word")]
    public async Task a_change_that_cannot_be_written_is_refused(string key, string typed, string why)
    {
        var book = await ComposeAsync();

        var edit = PhraseSourceEdit.ChangeText(Row(book, key), typed, Files());

        Assert.Null(edit.Transaction);
        Assert.Contains(why, edit.Refusal);
    }

    [Fact]
    public async Task a_later_line_starting_with_end_is_kept_on_the_line_before()
    {
        var book = await ComposeAsync();

        Write(PhraseSourceEdit.ChangeText(Row(book, "till-bell"), "The bell rings.\nend of the day.", Files()));

        Assert.Contains("    The bell rings.[br]end of the day.\n", StoryText());
        Assert.Equal("The bell rings.[br]end of the day.", TextOf(await ComposeAsync(), "till-bell"));
    }

    // ── Several texts ───────────────────────────────────────────────────────

    private const string TillBellBlock =
        "define phrase till-bell, cycling\n  The till bell rings.\nor\n  The till bell rings twice.\nend phrase";

    [Fact]
    public async Task a_second_text_moves_a_lists_phrase_to_a_block_straight_after_the_list()
    {
        var book = await ComposeAsync();
        var expected = StoryText()
            .Replace("  till-bell:\n    The till bell rings.\n", "")
            .Replace("    Nobody ever reads this.\n\ndefine phrases fr-FR",
                "    Nobody ever reads this.\n\n" + TillBellBlock + "\n\ndefine phrases fr-FR");

        WriteAll(PhraseSourceEdit.AddText(book, Row(book, "till-bell"), "The till bell rings twice.", Files()));

        Assert.Equal(expected, StoryText());
        var after = await ComposeAsync();
        await ChangesOnly(book, Task.FromResult(after), "en-US||till-bell", Joined("The till bell rings.", "The till bell rings twice."));
        Assert.Equal(ComposeStoryIRPhraseStrategy.Cycling, Row(after, "till-bell").Entry.Strategy);
        Assert.Equal(ComposeStoryIRPhraseWritten.Block, Row(after, "till-bell").Entry.Written);
        Assert.Equal(Row(book, "till-bell").UseCount, Row(after, "till-bell").UseCount);
    }

    [Fact]
    public async Task the_lists_last_phrase_moves_out_without_leaving_a_gap()
    {
        var book = await ComposeAsync();
        var expected = StoryText().Replace(
            "  unused-note:\n    Nobody ever reads this.\n\ndefine phrases fr-FR",
            "\ndefine phrase unused-note, cycling\n  Nobody ever reads this.\nor\n  Or hardly ever.\nend phrase\n\ndefine phrases fr-FR");

        WriteAll(PhraseSourceEdit.AddText(book, Row(book, "unused-note"), "Or hardly ever.", Files()));

        Assert.Equal(expected, StoryText());
        await ChangesOnly(book, ComposeAsync(), "en-US||unused-note", Joined("Nobody ever reads this.", "Or hardly ever."));
    }

    [Fact]
    public async Task a_lists_only_phrase_moves_out_and_its_block_takes_the_lists_place()
    {
        var story = Path.Combine(_scratch, "lone.story");
        const string head = "story\n  title: Lone\n  authors:\n    Test Story\n  id: lone\n  story-version: 0.0.1\n  prologue: lone-note\n\n";
        const string rest = "\n\ncreate the Room\n  a room\n\n  A room.\n\ncreate Alex\n  a person\n  playable\n  starts in the Room\n\n  You.\n\n"
            + "before the game starts\n  change the player to Alex\nend before\n";
        File.WriteAllText(story, head + "define phrases en-US\n  lone-note:\n    The only note." + rest);
        var book = await ComposeAsync(story);

        WriteAll(PhraseSourceEdit.AddText(book, Row(book, "lone-note"), "A second note.", Files(story)));

        Assert.Equal(head + "define phrase lone-note, cycling\n  The only note.\nor\n  A second note.\nend phrase" + rest,
            File.ReadAllText(story));
        Assert.Equal(new[] { "The only note.", "A second note." }, Row(await ComposeAsync(story), "lone-note").Texts);
    }

    [Fact]
    public async Task a_second_text_for_a_block_in_an_imported_file_is_written_there_with_cycling()
    {
        var book = await ComposeAsync();
        var story = StoryText();
        var shelf = Path.Combine(_project.Folder, "back-shelf.chord");
        var expected = File.ReadAllText(shelf).Replace(
            "define phrase shelf-smell\n  the smell of glue\nend phrase",
            "define phrase shelf-smell, cycling\n  the smell of glue\nor\n  the smell of paste\nend phrase");

        var written = WriteAll(PhraseSourceEdit.AddText(book, Row(book, "shelf-smell"), "the smell of paste", Files()));

        Assert.Equal(shelf, written);
        Assert.Equal(expected, File.ReadAllText(shelf));
        Assert.Equal(story, StoryText());
        var after = await ComposeAsync();
        await ChangesOnly(book, Task.FromResult(after), "en-US||shelf-smell", Joined("the smell of glue", "the smell of paste"));
        Assert.Equal(ComposeStoryIRPhraseStrategy.Cycling, Row(after, "shelf-smell").Entry.Strategy);

        // Its word is changed, and a text removed, in that file too.
        Assert.Equal(shelf, WriteAll(PhraseSourceEdit.ChangeStrategy(Row(after, "shelf-smell"), ComposeStoryIRPhraseStrategy.Stopping, Files())));
        Assert.Contains("define phrase shelf-smell, stopping\n", File.ReadAllText(shelf));
        var stopping = await ComposeAsync();
        Assert.Equal(ComposeStoryIRPhraseStrategy.Stopping, Row(stopping, "shelf-smell").Entry.Strategy);

        Assert.Equal(shelf, WriteAll(PhraseSourceEdit.RemoveText(Row(stopping, "shelf-smell"), 0, Files())));
        Assert.Equal(expected.Replace(
                "define phrase shelf-smell, cycling\n  the smell of glue\nor\n  the smell of paste\nend phrase",
                "define phrase shelf-smell\n  the smell of paste\nend phrase"),
            File.ReadAllText(shelf));
        Assert.Equal(story, StoryText());
        await ChangesOnly(book, ComposeAsync(), "en-US||shelf-smell", "the smell of paste");
    }

    [Fact]
    public async Task a_file_with_windows_line_ends_keeps_them_through_every_change()
    {
        File.WriteAllText(_project.StoryFile, StoryText().Replace("\n", "\r\n"));
        var book = await ComposeAsync();
        var expected = StoryText()
            .Replace("  till-bell:\r\n    The till bell rings.\r\n", "")
            .Replace("    Nobody ever reads this.\r\n\r\ndefine phrases fr-FR",
                "    Nobody ever reads this.\r\n\r\n" + TillBellBlock.Replace("\n", "\r\n") + "\r\n\r\ndefine phrases fr-FR");

        WriteAll(PhraseSourceEdit.AddText(book, Row(book, "till-bell"), "The till bell rings twice.", Files()));

        Assert.Equal(expected, StoryText());
        var moved = await ComposeAsync();
        Assert.Equal(new[] { "The till bell rings.", "The till bell rings twice." }, Row(moved, "till-bell").Texts);

        // A third text for a block, another word, and two texts removed.
        WriteAll(PhraseSourceEdit.AddText(moved, Row(moved, "window-card"), "A card in the window says Nibs.", Files()));
        Write(PhraseSourceEdit.ChangeStrategy(Row(await ComposeAsync(), "window-card"), ComposeStoryIRPhraseStrategy.Sticky, Files()));
        Assert.Contains(
            "define phrase window-card, sticky\r\n  A card in the window says Ink.\r\nor\r\n  A card in the window says Paper.\r\nor\r\n  A card in the window says Nibs.\r\nend phrase\r\n",
            StoryText());
        WriteAll(PhraseSourceEdit.RemoveText(Row(await ComposeAsync(), "window-card"), 0, Files()));
        WriteAll(PhraseSourceEdit.RemoveText(Row(await ComposeAsync(), "window-card"), 1, Files()));

        Assert.Contains("define phrase window-card\r\n  A card in the window says Paper.\r\nend phrase\r\n", StoryText());
        Assert.DoesNotContain("\n", StoryText().Replace("\r\n", ""));
        var after = await ComposeAsync();
        Assert.Equal(new[] { "A card in the window says Paper." }, Row(after, "window-card").Texts);
        Assert.Null(Row(after, "window-card").Entry.Strategy);
    }

    /// <summary>A story of the cases stationer does not have, written to the scratch folder.</summary>
    private string EdgesStory()
    {
        var story = Path.Combine(_scratch, "edges.story");
        File.WriteAllText(story,
            "story\n  title: Edges\n  authors:\n    Test Story\n  id: edges\n  story-version: 0.0.1\n  prologue: long-note\n\n"
            + "define phrases en-US\n  first-note:\n    One.\n\n  long-note:\n    A first paragraph.\n\n    A second paragraph.\n\n  last-note:\n    Three.\n\n"
            + "define phrase random-note, randomly\n  One at random.\nend phrase\n\n"
            + "define phrase once-note, first-time\n  The first time.\nend phrase\n\n"
            + "define phrase wrapped-note\n  Short words in\n  two lines here.\nend phrase\n\n"
            + "define action shaking\n  grammar\n    shake the target\n  the target must be reachable\n  otherwise refuse cannot-shake\n\n"
            + "  phrases en-US\n    cannot-shake:\n      Shaking that gets you nowhere.\n\n"
            + "create the Room\n  a room\n\n  A room.\n\ncreate Alex\n  a person\n  playable\n  starts in the Room\n\n  You.\n\n"
            + "before the game starts\n  change the player to Alex\nend before\n");
        return story;
    }

    [Fact]
    public async Task a_middle_entry_with_two_paragraphs_moves_out_whole_and_leaves_one_gap()
    {
        var story = EdgesStory();
        var book = await ComposeAsync(story);
        var expected = File.ReadAllText(story).Replace(
            "  long-note:\n    A first paragraph.\n\n    A second paragraph.\n\n  last-note:\n    Three.\n",
            "  last-note:\n    Three.\n\ndefine phrase long-note, cycling\n  A first paragraph.\n\n  A second paragraph.\nor\n  Another.\nend phrase\n");

        WriteAll(PhraseSourceEdit.AddText(book, Row(book, "long-note"), "Another.", Files(story)));

        Assert.Equal(expected, File.ReadAllText(story));
        var after = await ComposeAsync(story);
        Assert.Equal(new[] { "A first paragraph.\n\nA second paragraph.", "Another." }, Row(after, "long-note").Texts);
        Assert.Equal("One.", TextOf(after, "first-note"));
        Assert.Equal("Three.", TextOf(after, "last-note"));
    }

    [Theory]
    [InlineData("random-note", "randomly", ComposeStoryIRPhraseStrategy.Randomly)]
    [InlineData("once-note", "first-time", ComposeStoryIRPhraseStrategy.FirstTime)]
    public async Task a_second_text_for_a_block_that_has_its_word_keeps_the_word(string key, string word, ComposeStoryIRPhraseStrategy strategy)
    {
        var story = EdgesStory();
        var book = await ComposeAsync(story);
        var first = TextOf(book, key);

        WriteAll(PhraseSourceEdit.AddText(book, Row(book, key), "And another.", Files(story)));

        Assert.Contains($"define phrase {key}, {word}\n  {first}\nor\n  And another.\nend phrase\n", File.ReadAllText(story));
        var after = await ComposeAsync(story);
        Assert.Equal(new[] { first, "And another." }, Row(after, key).Texts);
        Assert.Equal(strategy, Row(after, key).Entry.Strategy);
    }

    [Fact]
    public async Task a_phrase_in_an_actions_own_list_is_not_moved_out_of_it()
    {
        var story = EdgesStory();
        var book = await ComposeAsync(story);
        var row = book.Rows.Single(r => r.Entry.Name == "cannot-shake");
        // It is written as a list's entry, so it is the list it is in that refuses it.
        Assert.Equal(ComposeStoryIRPhraseWritten.Entry, row.Entry.Written);

        var edit = PhraseSourceEdit.AddText(book, row, "Still nowhere.", Files(story));

        Assert.Null(edit.Transaction);
        Assert.Contains("in a “phrases” list inside something else", edit.Refusal);
    }

    [Fact]
    public async Task a_text_that_wrapping_would_start_with_or_is_refused()
    {
        var story = EdgesStory();
        var book = await ComposeAsync(story);

        var edit = PhraseSourceEdit.ChangeText(Row(book, "wrapped-note"), 0, "or extraordinarily long", Files(story));

        Assert.Null(edit.Transaction);
        Assert.Contains("only “or”", edit.Refusal);
    }

    [Fact]
    public async Task several_texts_in_a_file_outside_the_story_folder_are_not_changed_from_here()
    {
        var outside = Path.Combine(_scratch, "stationer-outside.chord");
        File.WriteAllText(outside, File.ReadAllText(outside).Replace(
            "define phrase post-slip\n  Parcels go on Fridays.\n",
            "define phrase post-slip, cycling\n  Parcels go on Fridays.\nor\n  Parcels go on Mondays.\n"));
        var written = File.ReadAllText(outside);
        var book = await ComposeAsync();
        var row = Row(book, "post-slip");
        Assert.Equal(2, row.Texts.Count);

        var edits = new[]
        {
            PhraseSourceEdit.AddText(book, row, "Parcels go on Tuesdays.", Files()),
            PhraseSourceEdit.RemoveText(row, 0, Files()),
            PhraseSourceEdit.ChangeStrategy(row, ComposeStoryIRPhraseStrategy.Sticky, Files()),
            PhraseSourceEdit.ChangeText(row, 1, "Parcels go on Sundays.", Files()),
        };

        Assert.All(edits, edit =>
        {
            Assert.Null(edit.Transaction);
            Assert.Contains("outside the story", edit.Refusal);
        });
        Assert.Equal(written, File.ReadAllText(outside));
    }

    [Fact]
    public async Task a_gated_block_takes_its_word_before_its_condition_and_the_word_can_be_changed()
    {
        var book = await ComposeAsync();

        WriteAll(PhraseSourceEdit.AddText(book, Row(book, "late-hours"), "Still open.", Files()));

        Assert.Contains("define phrase late-hours, cycling while the lamp is on\n  The lamp says the shop is still open.\nor\n  Still open.\nend phrase", StoryText());
        var second = await ComposeAsync();
        Assert.Equal(ComposeStoryIRPhraseStrategy.Cycling, Row(second, "late-hours").Entry.Strategy);

        WriteAll(PhraseSourceEdit.ChangeStrategy(Row(second, "late-hours"), ComposeStoryIRPhraseStrategy.Stopping, Files()));

        Assert.Contains("define phrase late-hours, stopping while the lamp is on\n", StoryText());
        var third = await ComposeAsync();
        Assert.Equal(ComposeStoryIRPhraseStrategy.Stopping, Row(third, "late-hours").Entry.Strategy);
        Assert.Equal(Row(second, "late-hours").Texts, Row(third, "late-hours").Texts);
    }

    [Fact]
    public async Task a_third_text_for_a_phrase_with_no_word_leaves_its_head_alone()
    {
        var book = await ComposeAsync();
        Assert.Null(Row(book, "drawer-contents").Entry.Strategy);

        WriteAll(PhraseSourceEdit.AddText(book, Row(book, "drawer-contents"), "The drawer holds string.", Files()));

        Assert.Contains(
            "define phrase drawer-contents\n  The drawer holds paper clips.\nor\n  The drawer holds rubber bands.\nor\n  The drawer holds string.\nend phrase",
            StoryText());
        var after = await ComposeAsync();
        Assert.Null(Row(after, "drawer-contents").Entry.Strategy);
        Assert.Equal(3, Row(after, "drawer-contents").Texts.Count);
    }

    [Theory]
    [InlineData(0, "The clock strikes twice.", "define phrase clock-strike, stopping\n  The clock strikes twice.\nor\n  The clock has stopped striking.\nend phrase")]
    [InlineData(1, "The clock is silent.", "define phrase clock-strike, stopping\n  The clock strikes once.\nor\n  The clock is silent.\nend phrase")]
    public async Task one_text_of_several_is_changed_and_the_others_are_left(int index, string typed, string block)
    {
        var book = await ComposeAsync();
        var texts = Row(book, "clock-strike").Texts.ToArray();
        texts[index] = typed;

        Write(PhraseSourceEdit.ChangeText(Row(book, "clock-strike"), index, typed, Files()));

        Assert.Contains(block, StoryText());
        await ChangesOnly(book, ComposeAsync(), "en-US||clock-strike", Joined(texts));
    }

    [Theory]
    [InlineData("window-card", 0, "define phrase window-card\n  A card in the window says Paper.\nend phrase")]
    [InlineData("window-card", 1, "define phrase window-card\n  A card in the window says Ink.\nend phrase")]
    [InlineData("drawer-contents", 1, "define phrase drawer-contents\n  The drawer holds paper clips.\nend phrase")]
    public async Task removing_one_of_two_texts_leaves_a_block_with_one_text_and_no_word(string key, int index, string block)
    {
        var book = await ComposeAsync();
        var kept = Row(book, key).Texts[1 - index];

        WriteAll(PhraseSourceEdit.RemoveText(Row(book, key), index, Files()));

        Assert.Contains(block + "\n", StoryText());
        var after = await ComposeAsync();
        await ChangesOnly(book, Task.FromResult(after), $"en-US||{key}", kept);
        Assert.Null(Row(after, key).Entry.Strategy);
        Assert.Equal(ComposeStoryIRPhraseWritten.Block, Row(after, key).Entry.Written);
    }

    [Theory]
    [InlineData(0, "A card in the window says Paper.", "A card in the window says Nibs.")]
    [InlineData(1, "A card in the window says Ink.", "A card in the window says Nibs.")]
    [InlineData(2, "A card in the window says Ink.", "A card in the window says Paper.")]
    public async Task removing_one_of_three_texts_keeps_the_word(int index, string first, string second)
    {
        var book = await ComposeAsync();
        WriteAll(PhraseSourceEdit.AddText(book, Row(book, "window-card"), "A card in the window says Nibs.", Files()));
        var three = await ComposeAsync();
        Assert.Equal(3, Row(three, "window-card").Texts.Count);

        WriteAll(PhraseSourceEdit.RemoveText(Row(three, "window-card"), index, Files()));

        Assert.Contains($"define phrase window-card, cycling\n  {first}\nor\n  {second}\nend phrase\n", StoryText());
        var after = await ComposeAsync();
        Assert.Equal(new[] { first, second }, Row(after, "window-card").Texts);
        Assert.Equal(ComposeStoryIRPhraseStrategy.Cycling, Row(after, "window-card").Entry.Strategy);
    }

    [Theory]
    [InlineData("window-card", ComposeStoryIRPhraseStrategy.Stopping, "define phrase window-card, stopping\n")]
    [InlineData("window-card", ComposeStoryIRPhraseStrategy.FirstTime, "define phrase window-card, first-time\n")]
    [InlineData("window-card", ComposeStoryIRPhraseStrategy.Randomly, "define phrase window-card, randomly\n")]
    [InlineData("window-card", ComposeStoryIRPhraseStrategy.Sticky, "define phrase window-card, sticky\n")]
    [InlineData("street-noise", ComposeStoryIRPhraseStrategy.Cycling, "define phrase street-noise, cycling\n")]
    // A phrase written with no word gets the word written, cycling included.
    [InlineData("drawer-contents", ComposeStoryIRPhraseStrategy.Cycling, "define phrase drawer-contents, cycling\n")]
    [InlineData("drawer-contents", ComposeStoryIRPhraseStrategy.Sticky, "define phrase drawer-contents, sticky\n")]
    public async Task a_picked_word_is_written_in_the_blocks_head(string key, ComposeStoryIRPhraseStrategy word, string head)
    {
        var book = await ComposeAsync();
        var texts = Joined(Row(book, key).Texts.ToArray());

        Write(PhraseSourceEdit.ChangeStrategy(Row(book, key), word, Files()));

        Assert.Contains(head, StoryText());
        var after = await ComposeAsync();
        await ChangesOnly(book, Task.FromResult(after), $"en-US||{key}", texts);
        Assert.Equal(word, Row(after, key).Entry.Strategy);
    }

    [Fact]
    public async Task picking_the_word_a_phrase_already_has_changes_nothing()
    {
        var book = await ComposeAsync();

        var edit = PhraseSourceEdit.ChangeStrategy(Row(book, "window-card"), ComposeStoryIRPhraseStrategy.Cycling, Files());

        Assert.Null(edit.Transaction);
        Assert.Null(edit.Refusal);
    }

    [Theory]
    [InlineData("price-card", "Wax  1d", "verbatim")]
    [InlineData("pell-greeting", "\"Yes?\" says Mr Pell.", "first-time")]
    [InlineData("till-bell", "or", "only “or”")]
    [InlineData("window-card", "  \n ", "needs some text")]
    [InlineData("post-slip", "Parcels go on Mondays.", "outside the story")]
    [InlineData("till.price-note", "The till has another price.", "not written in a “define phrases” list")]
    public async Task another_text_that_cannot_be_written_is_refused(string key, string typed, string why)
    {
        var book = await ComposeAsync();

        var edit = PhraseSourceEdit.AddText(book, Row(book, key), typed, Files());

        Assert.Null(edit.Transaction);
        Assert.Contains(why, edit.Refusal);
    }

    [Fact]
    public async Task a_phrase_with_one_text_has_no_text_to_remove_and_no_word_to_choose()
    {
        var book = await ComposeAsync();

        var removed = PhraseSourceEdit.RemoveText(Row(book, "till-bell"), 0, Files());
        var chosen = PhraseSourceEdit.ChangeStrategy(Row(book, "shelf-smell"), ComposeStoryIRPhraseStrategy.Sticky, Files());
        var beyond = PhraseSourceEdit.ChangeText(Row(book, "window-card"), 2, "A third card.", Files());
        var orFirst = PhraseSourceEdit.ChangeText(Row(book, "window-card"), 1, "or", Files());

        Assert.Null(removed.Transaction);
        Assert.Contains("has one text", removed.Refusal);
        Assert.Null(chosen.Transaction);
        Assert.Contains("has one text", chosen.Refusal);
        Assert.Null(beyond.Transaction);
        Assert.Contains("just changed", beyond.Refusal);
        Assert.Null(orFirst.Transaction);
        Assert.Contains("only “or”", orFirst.Refusal);
    }

    [Fact]
    public void each_of_the_five_words_is_chords_and_has_plain_words_beside_it()
    {
        var all = Enum.GetValues<ComposeStoryIRPhraseStrategy>();

        Assert.Equal(all.OrderBy(s => s), PhraseStrategies.All.OrderBy(s => s));
        foreach (var strategy in all)
        {
            // The word the grid writes is the word the compiler reports.
            Assert.Equal(JsonSerializer.Serialize(strategy), $"\"{PhraseStrategies.Word(strategy)}\"");
            Assert.False(string.IsNullOrWhiteSpace(PhraseStrategies.Says(strategy)));
        }
        Assert.Equal(new[] { ComposeStoryIRPhraseStrategy.Randomly, ComposeStoryIRPhraseStrategy.Sticky },
            all.Where(s => !PhraseStrategies.InOrder(s)));
    }

    // ── Adding a phrase ─────────────────────────────────────────────────────

    [Fact]
    public async Task a_new_phrase_follows_the_last_one_of_the_main_files_section()
    {
        var book = await ComposeAsync();

        Write(PhraseSourceEdit.Add(book, "new-note", "A fresh note.\nWith a second line.", Files()));

        Assert.Contains("  unused-note:\n    Nobody ever reads this.\n  new-note:\n    A fresh note.[br]\n    With a second line.\n\ndefine phrases fr-FR", StoryText());
        var after = await ComposeAsync();
        Assert.Equal("A fresh note.[br] With a second line.", TextOf(after, "new-note"));
        Assert.Equal(0, Row(after, "new-note").UseCount);
        Assert.Equal(book.Rows.Count + 1, after.Rows.Count);
    }

    [Fact]
    public async Task a_story_with_no_section_gets_one_at_the_end_of_the_main_file()
    {
        var story = Path.Combine(_scratch, "bare.story");
        const string source = """
            story
              title: Bare
              authors:
                Test Story
              id: bare
              story-version: 0.0.1

            create the Room
              a room

              A room.

            create Alex
              a person
              playable
              starts in the Room

              You.

            before the game starts
              change the player to Alex
            end before

            """;
        File.WriteAllText(story, source);
        var book = await ComposeAsync(story);

        Write(PhraseSourceEdit.Add(book, "first-note", "The first note.", Files(story)));

        Assert.Equal(source + "\ndefine phrases en-US\n  first-note:\n    The first note.\n", File.ReadAllText(story));
        Assert.Equal("The first note.", TextOf(await ComposeAsync(story), "first-note"));
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task the_main_files_section_is_used_first_and_an_imported_files_when_it_has_none(bool mainHasOne)
    {
        var folder = Directory.CreateDirectory(Path.Combine(_scratch, "split")).FullName;
        var story = Path.Combine(folder, "split.story");
        var words = Path.Combine(folder, "words.chord");
        var section = mainHasOne ? "define phrases en-US\n  main-note:\n    In the main file.\n\n" : "";
        File.WriteAllText(story,
            "story\n  title: Split\n  authors:\n    Test Story\n  id: split\n  story-version: 0.0.1\n\n"
            + "import \"words\"\n\n" + section
            + "create Alex\n  a person\n  playable\n  starts in the Room\n\n  You.\n\n"
            + "create the Room\n  a room\n\n  A room.\n\n"
            + "before the game starts\n  change the player to Alex\nend before\n");
        File.WriteAllText(words, "define phrases en-US\n  far-note:\n    In the other file.\n");
        var book = await ComposeAsync(story);
        var (changed, untouched) = mainHasOne ? (story, words) : (words, story);
        var other = File.ReadAllText(untouched);

        Write(PhraseSourceEdit.Add(book, "new-note", "A new one.", Files(story)));

        Assert.Contains("  new-note:\n    A new one.", File.ReadAllText(changed));
        Assert.Equal(other, File.ReadAllText(untouched));
        Assert.Equal("A new one.", TextOf(await ComposeAsync(story), "new-note"));
    }

    [Fact]
    public void a_wrapped_line_never_starts_with_the_word_end()
    {
        var wrapped = PhraseText.Wrap(new[] { "one two three end four five" }, 14);

        Assert.Equal("one two three end four five", string.Join(' ', wrapped));
        Assert.True(wrapped.Count > 1, "nothing was wrapped");
        Assert.DoesNotContain(wrapped, line => line == "end" || line.StartsWith("end ", StringComparison.Ordinal));
    }

    [Theory]
    [InlineData("till-bell", "already taken")]
    [InlineData("price-note", "already taken")]
    [InlineData("if.action.taking", "cannot be a name")]
    [InlineData("Two Words", "cannot be a name")]
    public async Task a_name_that_cannot_be_used_is_refused(string name, string why)
    {
        var book = await ComposeAsync();

        var edit = PhraseSourceEdit.Add(book, name, "Some text.", Files());

        Assert.Null(edit.Transaction);
        Assert.Contains(why, edit.Refusal);
    }
}
