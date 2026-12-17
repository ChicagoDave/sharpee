// The phrase book against the real compiler (issue 932; ADR-415 D3 and D5): the in-repo CLI
// composes test-stories/stationer where it lies, and the rows, the counts and the places are
// compared with what that story's source and test set say they are.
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

public sealed class PhraseBookRealPathTests
{
    private static async Task<PhraseBook> StationerAsync()
    {
        var cli = Path.Combine(RepoPaths.RepoRoot, "packages", "devkit", "dist", "cli.js");
        var story = Path.Combine(RepoPaths.RepoRoot, "test-stories", "stationer", "stationer.story");
        Assert.True(File.Exists(cli), $"the devkit CLI is not built at {cli}");
        var stdout = new System.Text.StringBuilder();
        var stderr = new List<string>();
        await new NativeHostServices(null).RunAsync(RepoPaths.Node,
            new[] { cli, "compose", story, "--json" }, Path.GetDirectoryName(story),
            line => stdout.AppendLine(line), stderr.Add, CancellationToken.None);

        var payload = JsonSerializer.Deserialize<ComposeJsonPayload>(stdout.ToString());
        var ir = Assert.IsType<ComposeStoryIR>(payload?.Ir);
        return PhraseBook.From(ir);
    }

    private static PhraseRow Story(PhraseBook book, string key) =>
        book.Rows.Single(r => r.Key == key && r.Locale == "en-US" && r.Phrasebook is null);

    [Fact]
    public async Task each_count_is_the_places_that_print_that_phrase()
    {
        var book = await StationerAsync();

        // OB-100: the story's `on every turn`, the sequence step, the lamp's clause, the
        // till's two clauses and the drawer's clause.
        Assert.Equal(6, Story(book, "till-bell").UseCount);
        Assert.Equal(0, Story(book, "unused-note").UseCount);
        // The action's `must`, and the ink bottle's two clauses that name it.
        Assert.Equal(3, Story(book, "need-stamp").UseCount);
        // Only the trait's line: a thing's own text and a phrasebook entry add nothing.
        Assert.Equal(1, Story(book, "price-note").UseCount);
        Assert.Equal(1, Story(book, "price-list.price-note").UseCount);
        Assert.Equal(2, Story(book, "till.price-note").UseCount);
    }

    [Fact]
    public async Task a_story_wide_phrase_names_the_things_that_have_their_own_text()
    {
        var book = await StationerAsync();

        Assert.Equal(new[] { "price list", "till" }, Story(book, "price-note").ThingsWithOwnText);
        Assert.Equal("price list", Story(book, "price-list.price-note").ThingName);
        Assert.Empty(Story(book, "price-list.price-note").ThingsWithOwnText);
        Assert.Empty(Story(book, "till-bell").ThingsWithOwnText);
    }

    [Fact]
    public async Task another_locales_text_and_a_phrasebooks_entry_are_rows_of_their_own()
    {
        var book = await StationerAsync();

        var french = book.Rows.Single(r => r.Locale == "fr-FR");
        Assert.Equal("need-stamp", french.Key);
        Assert.Equal(new[] { "Il vous faudrait le tampon." }, french.Texts);
        Assert.Equal(0, french.UseCount);

        var voiced = book.Rows.Single(r => r.Phrasebook == "counter-voice");
        Assert.Equal(new[] { "The counter voice names a price." }, voiced.Texts);
        Assert.Contains(book.Sites, s => s.IsDefinition && ReferenceEquals(s.Shows[0], voiced));
    }

    [Fact]
    public async Task a_name_written_with_its_text_under_it_is_one_place_and_the_place_it_is_written()
    {
        var book = await StationerAsync();
        var line = File.ReadAllLines(Path.Combine(RepoPaths.RepoRoot, "test-stories", "stationer", "stationer.story"));
        var inline = Array.FindIndex(line, l => l.Contains("The till shows its own price.", StringComparison.Ordinal));
        Assert.Equal("    phrase price-note", line[inline - 1]);

        var site = Assert.Single(book.Sites, s => s.Span.File is null && s.Span.Line == inline);
        Assert.True(site.IsDefinition);
        Assert.Equal("till.price-note", site.Shows.Single().Key);
        Assert.Equal(
            book.Sites.Count,
            book.Sites.Select(s => (s.Span.File, s.Span.Line, s.Span.Column)).Distinct().Count());
    }

    [Fact]
    public async Task the_index_lists_the_names_an_author_declared_and_no_dotted_key()
    {
        var book = await StationerAsync();

        var keys = book.Declared.Select(r => r.Key).ToArray();
        Assert.Contains("price-note", keys);
        Assert.Contains("unused-note", keys);
        Assert.DoesNotContain(keys, k => k.Contains('.'));
    }
}
