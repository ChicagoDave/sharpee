// The change that writes a phrase from the line that uses it (PhraseSourceEdit.AddWhereUsed;
// issue 932), against the real compiler: the phrase table is read from a story on disk, the
// story is then edited as an author would have by the time they write the phrase, the change
// is worked out, written to disk, and the story composed again by the in-repo CLI.
//
// Writing the file is this test's own step; landing the transaction in the window is
// PhraseWriteInPlaceRouteTests'.
//
// STUB JUSTIFICATION (rule 13a): none. The CLI, node and the stories are the real ones.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using PaneHost.Hosting;
using PaneHost.Shell;

namespace PaneHost.Tests;

public sealed class PhraseWrittenWhereUsedTests : IDisposable
{
    private const string LastEntry = "  unused-note:\n    Nobody ever reads this.";

    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "phrase-used-" + Guid.NewGuid().ToString("N"));
    private readonly string _story;
    private readonly string _onDisk;

    public PhraseWrittenWhereUsedTests()
    {
        Directory.CreateDirectory(_scratch);
        _story = Path.GetFullPath(StationerCopy.Into(_scratch).StoryFile);
        _onDisk = File.ReadAllText(_story);
    }

    public void Dispose()
    {
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    /// <summary>The story's files as they were when the table was read.</summary>
    private PhraseSource? Written(string? file)
    {
        var path = file is null ? _story : Path.GetFullPath(Path.Combine(Path.GetDirectoryName(_story)!, file));
        return File.Exists(path) ? new PhraseSource(path, path == _story ? _onDisk : File.ReadAllText(path)) : null;
    }

    /// <summary>The story file as the editor holds it now, and every other file from disk.</summary>
    private Func<string, string?> Now(string story) => path =>
        path == _story ? story : File.Exists(path) ? File.ReadAllText(path) : null;

    /// <summary>A text with something added after a line it has once.</summary>
    private static string With(string text, string after, string added)
    {
        var at = text.IndexOf(after, StringComparison.Ordinal);
        Assert.True(at >= 0 && text.IndexOf(after, at + 1, StringComparison.Ordinal) < 0, $"“{after}” is not in the text exactly once");
        return text.Insert(at + after.Length, added);
    }

    /// <summary>The use of a new name in place of letters the text has once.</summary>
    private SourceChange Use(string text, string typed, string written)
    {
        // The whole line, so that a longer name on another line is not taken for it.
        var at = text.IndexOf(typed + "\n", StringComparison.Ordinal);
        Assert.True(at >= 0 && text.IndexOf(typed + "\n", at + 1, StringComparison.Ordinal) < 0, $"“{typed}” is not a line of the text exactly once");
        // The letters are the last on their line: "    phrase dr".
        var letters = typed.Length - typed.TrimEnd().LastIndexOf(' ') - 1;
        return new SourceChange(_story, at + typed.Length - letters, letters, written);
    }

    /// <summary>The files a transaction leaves, its changes made as StoryFiles.Land makes them: the highest place first, and at one place in the order given.</summary>
    private static IReadOnlyDictionary<string, string> Applied(PhraseEdit edit)
    {
        Assert.Null(edit.Refusal);
        var transaction = Assert.IsType<SourceTransaction>(edit.Transaction);
        var texts = new Dictionary<string, string>(transaction.ComputedAgainst);
        foreach (var change in transaction.Changes.OrderByDescending(change => change.Offset))
            texts[change.Path] = texts[change.Path].Remove(change.Offset, change.Length).Insert(change.Offset, change.Text);
        return texts;
    }

    private static PhraseRow Row(PhraseBook book, string key) =>
        book.Rows.Single(row => row.Key == key && row.Locale == book.DefaultLocale && row.Phrasebook is null);

    [Fact]
    public async Task the_text_goes_after_the_list_and_the_name_in_the_line_of_a_story_typed_in_since_the_table_was_read()
    {
        var book = await PhraseSourceEditTests.ComposeAsync(_story);
        var now = With(_onDisk, "    phrase drawer-contents", "\n    phrase dr");

        var edit = PhraseSourceEdit.AddWhereUsed(book, "drawer-sticks", "The drawer sticks.", Written, Now(now),
            Use(now, "    phrase dr", "drawer-sticks"));

        // Worked out against the story as it is now, which is what landing checks.
        Assert.Equal(now, edit.Transaction!.ComputedAgainst[_story]);
        var text = Applied(edit)[_story];
        Assert.Contains(LastEntry + "\n  drawer-sticks:\n    The drawer sticks.\n\ndefine phrases fr-FR\n", text);
        Assert.Contains("    phrase drawer-contents\n    phrase drawer-sticks\n", text);
        Assert.Equal(now.Length + "\n  drawer-sticks:\n    The drawer sticks.".Length + "drawer-sticks".Length - "dr".Length, text.Length);

        File.WriteAllText(_story, text);
        var after = await PhraseSourceEditTests.ComposeAsync(_story);
        Assert.Equal(new[] { "The drawer sticks." }, Row(after, "drawer-sticks").Texts);
        Assert.Equal(1, Row(after, "drawer-sticks").UseCount);
        Assert.Equal(new[] { "Nobody ever reads this." }, Row(after, "unused-note").Texts);
    }

    [Fact]
    public async Task a_key_the_author_typed_is_left_as_it_is_and_only_its_text_is_written()
    {
        var book = await PhraseSourceEditTests.ComposeAsync(_story);
        var now = With(_onDisk, "    phrase drawer-contents", "\n    phrase drawer-sticks");

        var edit = PhraseSourceEdit.AddWhereUsed(book, "drawer-sticks", "The drawer sticks.", Written, Now(now), use: null);

        Assert.Single(edit.Transaction!.Changes);
        var text = Applied(edit)[_story];
        Assert.Equal(With(now, LastEntry, "\n  drawer-sticks:\n    The drawer sticks."), text);

        File.WriteAllText(_story, text);
        var after = await PhraseSourceEditTests.ComposeAsync(_story);
        Assert.Equal(new[] { "The drawer sticks." }, Row(after, "drawer-sticks").Texts);
        Assert.Equal(1, Row(after, "drawer-sticks").UseCount);
    }

    [Fact]
    public async Task lines_added_to_the_last_entrys_text_since_the_table_was_read_stay_its_own()
    {
        var book = await PhraseSourceEditTests.ComposeAsync(_story);
        // A second line and a second paragraph, typed under the list's last entry, and then the use further down.
        var now = With(_onDisk, LastEntry, "\n    And nobody will.\n\n    Not ever.");
        now = With(now, "    phrase drawer-contents", "\n    phrase dr");

        var edit = PhraseSourceEdit.AddWhereUsed(book, "drawer-sticks", "The drawer sticks.", Written, Now(now),
            Use(now, "    phrase dr", "drawer-sticks"));

        var text = Applied(edit)[_story];
        Assert.Contains(LastEntry + "\n    And nobody will.\n\n    Not ever.\n  drawer-sticks:\n    The drawer sticks.\n\ndefine phrases fr-FR\n", text);

        File.WriteAllText(_story, text);
        var after = await PhraseSourceEditTests.ComposeAsync(_story);
        Assert.Equal(new[] { "The drawer sticks." }, Row(after, "drawer-sticks").Texts);
        var kept = Assert.Single(Row(after, "unused-note").Texts);
        Assert.StartsWith("Nobody ever reads this. And nobody will.", kept);
        Assert.EndsWith("Not ever.", kept);
    }

    [Fact]
    public async Task a_name_written_at_the_very_end_of_a_story_with_no_phrases_stands_before_the_new_section()
    {
        // The refectory story, reordered to end on a description line with no line break after it.
        var refectory = File.ReadAllText(Path.Combine(RepoPaths.RepoRoot, "test-stories", "refectory", "refectory.story"));
        const string mouse = "create the mouse\n  a thing, singular of mice\n  in the Refectory\n\n  A small grey mouse with one torn ear.\n\n";
        Assert.Contains(mouse, refectory);
        var onDisk = refectory.Replace(mouse, string.Empty).TrimEnd() + "\n\n" + mouse.TrimEnd();
        var folder = Path.Combine(_scratch, "refectory");
        Directory.CreateDirectory(folder);
        var story = Path.Combine(folder, "refectory.story");
        File.WriteAllText(story, onDisk);
        var book = await PhraseSourceEditTests.ComposeAsync(story);
        // No phrase the author named; the rows it has are the ones Chord makes for prose.
        Assert.Empty(book.Declared);

        var now = onDisk + " {";
        var edit = PhraseSourceEdit.AddWhereUsed(book, "mouse-squeaks", "The mouse squeaks.",
            file => file is null ? new PhraseSource(story, onDisk) : null, path => path == story ? now : null,
            new SourceChange(story, now.Length, 0, "mouse-squeaks}"));

        var text = Applied(edit)[story];
        Assert.Equal(onDisk + " {mouse-squeaks}\n\ndefine phrases en-US\n  mouse-squeaks:\n    The mouse squeaks.\n", text);

        File.WriteAllText(story, text);
        var after = await PhraseSourceEditTests.ComposeAsync(story);
        Assert.Equal(new[] { "The mouse squeaks." }, Row(after, "mouse-squeaks").Texts);
        Assert.Equal(1, Row(after, "mouse-squeaks").UseCount);
    }

    [Fact]
    public async Task it_is_refused_with_nothing_to_land_when_the_list_cannot_be_found_or_the_phrase_cannot_be_written()
    {
        var book = await PhraseSourceEditTests.ComposeAsync(_story);
        var now = With(_onDisk, "    phrase drawer-contents", "\n    phrase dr");
        var use = Use(now, "    phrase dr", "drawer-sticks");
        const string listChanged = "The “define phrases” list in stationer.story has changed since your story last had no errors. Fix the errors first.";

        void Refused(string why, PhraseEdit edit)
        {
            Assert.Equal(why, edit.Refusal);
            Assert.Null(edit.Transaction);
        }

        // The line break after the list's last entry is gone, so its line no longer ends where it did.
        var joined = now.Replace(LastEntry + "\n\ndefine phrases fr-FR", LastEntry + " define phrases fr-FR");
        Assert.NotEqual(now, joined);
        Refused(listChanged, PhraseSourceEdit.AddWhereUsed(book, "drawer-sticks", "The drawer sticks.", Written, Now(joined),
            Use(joined, "    phrase dr", "drawer-sticks")));

        // The text the table is said to have been read from is not that text: every line is one lower.
        Refused(listChanged, PhraseSourceEdit.AddWhereUsed(book, "drawer-sticks", "The drawer sticks.",
            file => Written(file) is { } read && read.Path == _story ? read with { Text = "## one line more\n" + read.Text } : Written(file),
            Now(now), use));

        Refused("stationer.story just changed. Try again in a moment.", PhraseSourceEdit.AddWhereUsed(
            book, "drawer-sticks", "The drawer sticks.", Written, Now(now), use with { Offset = now.Length, Length = 2 }));
        // The use is in an imported file that can be read, and the story file, where the list is, cannot.
        var shelf = Path.Combine(Path.GetDirectoryName(_story)!, "back-shelf.chord");
        Refused("stationer.story could not be read.", PhraseSourceEdit.AddWhereUsed(
            book, "drawer-sticks", "The drawer sticks.", Written, path => path == shelf ? File.ReadAllText(shelf) : null,
            new SourceChange(shelf, 0, 0, "drawer-sticks")));
        Refused("till-bell is already taken.", PhraseSourceEdit.AddWhereUsed(book, "till-bell", "The till rings.", Written, Now(now), use));
        Refused("“Drawer” cannot be a name: use lower-case letters, digits and hyphens, starting with a letter.",
            PhraseSourceEdit.AddWhereUsed(book, "Drawer", "The drawer sticks.", Written, Now(now), use));
        Refused("A phrase needs some text.", PhraseSourceEdit.AddWhereUsed(book, "drawer-sticks", "  \n ", Written, Now(now), use));
    }
}
