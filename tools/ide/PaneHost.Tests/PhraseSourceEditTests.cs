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

    private static async Task<PhraseBook> ComposeAsync(string story)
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
