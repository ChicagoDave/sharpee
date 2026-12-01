// The Incomplete view against real analyses (ADR-321 D5, D6, D12, D21-D26; rule 13a), ported
// from the Incomplete cases of SharpeeIDETests/WorldIndexTests.swift.
//
// REAL PATH. Each analysis is the vendored toolchain's own: `sharpee compose --json` compiles
// a scratch copy of a test story (test-stories/lodge, test-stories/scullery) and
// `sharpee world-index` analyses the IR it printed. WorldIndexDocument.Read decodes what the
// analyzer actually wrote, so a wire change fails here rather than in an author's World tab.
// The window cases drive ShellWindow under headless Avalonia: the offers are applied by the
// real window to the real AvaloniaEdit buffer and checked by the real compose.
//
// The Swift suite's tagger cases (testTaggerRecovers…, testMisTaggedNouns…, testUngated…,
// the budget and the chunker's thing rule) are not ported: this head has no NLTagger pass
// (David's Q3 ruling (d)). Its superset assertion becomes an equality one: this head's list
// IS the analyzer's list.
//
// STUB JUSTIFICATION: the ambiguous-class case reads a document fragment, because no test
// story raises an ambiguous phrase (2026-11-29: bazaar, ferry, lodge, orchard, quay and
// scullery all report 0). Its keys are the analyzer's, copied from lodge's real document.
// The pane door is RecordingPaneDoor, as in ShellWindowRouteTests; nothing World-side is stubbed.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using Avalonia.Threading;
using PaneHost.Hosting;
using PaneHost.Shell;

namespace PaneHost.Tests;

[Collection(AppStateCollection.Name)]
public sealed class WorldIncompleteRealPathTests : IDisposable
{
    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "world-" + Guid.NewGuid().ToString("N"));

    public WorldIncompleteRealPathTests()
    {
        Directory.CreateDirectory(_scratch);
        ShellState.DirectoryOverride = Path.Combine(_scratch, "state");
    }

    public void Dispose()
    {
        ShellState.DirectoryOverride = null;
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    // ── the real analysis ──────────────────────────────────────────────────

    /// <summary>A scratch copy of one test story's `.story` file, outside the repository.</summary>
    private string CopyStory(string id)
    {
        var folder = Path.Combine(_scratch, id);
        Directory.CreateDirectory(folder);
        var story = Path.Combine(folder, id + ".story");
        File.Copy(Path.Combine(RepoPaths.RepoRoot, "test-stories", id, id + ".story"), story);
        return story;
    }

    /// <summary>
    /// Composes a story with the vendored toolchain and analyses its IR; returns the path the
    /// world-index JSON was written to.
    /// </summary>
    private static async Task<string> AnalyzeAsync(string story)
    {
        var host = new NativeHostServices(CapabilityPaths.ToolchainRoot);
        var shim = host.ToolchainShim;
        Assert.True(shim is not null, "the vendored toolchain has no sharpee shim");
        var folder = Path.GetDirectoryName(story)!;
        var stderr = new List<string>();

        var composed = new System.Text.StringBuilder();
        await host.RunAsync(shim!, new[] { "compose", story, "--json" }, folder,
            line => composed.AppendLine(line), stderr.Add, CancellationToken.None);
        var ir = System.Text.Json.Nodes.JsonNode.Parse(composed.ToString())?["ir"];
        Assert.True(ir is not null, "compose printed no IR: " + string.Join('\n', stderr));
        var irPath = Path.Combine(folder, Path.GetFileNameWithoutExtension(story) + ".ir.json");
        await File.WriteAllTextAsync(irPath, ir!.ToJsonString());

        var analysed = new System.Text.StringBuilder();
        var exit = await host.RunAsync(shim!, new[] { "world-index", irPath }, folder,
            line => analysed.AppendLine(line), stderr.Add, CancellationToken.None);
        Assert.True(exit == 0, $"world-index exited {exit}: " + string.Join('\n', stderr));
        var path = Path.Combine(folder, Path.GetFileNameWithoutExtension(story) + ".world-index.json");
        await File.WriteAllTextAsync(path, analysed.ToString());
        return path;
    }

    private async Task<WorldIndexDocument> LodgeAsync() =>
        WorldIndexDocument.Read(await File.ReadAllTextAsync(await AnalyzeAsync(CopyStory("lodge"))));

    // ── the rows, against lodge ────────────────────────────────────────────

    [Fact]
    public async Task each_class_lists_exactly_what_the_document_counts_for_it()
    {
        var document = await LodgeAsync();
        var counts = document.Incomplete.Counts;

        // The phase's exit state names lodge's numbers: 4, 0, 31, 0.
        Assert.Equal(new WorldIncompleteCounts(4, 0, 31, 0), counts);
        Assert.Equal(counts.MissingWord, WorldCandidates.Rows(document, WorldFindingClass.MissingWord).Count);
        Assert.Equal(counts.Ambiguous, WorldCandidates.Rows(document, WorldFindingClass.Ambiguous).Count);
        Assert.Equal(counts.NoObject, WorldCandidates.Rows(document, WorldFindingClass.NoObject).Count);
        Assert.Equal(counts.Undescribed, WorldCandidates.Rows(document, WorldFindingClass.Undescribed).Count);

        Assert.Equal(new[] { "Missing word · 4", "Ambiguous · 0", "No object · 31", "Undescribed · 0" },
            WorldCandidates.TabTitles(counts));
        Assert.Equal(35, WorldCandidates.CandidateCount(counts));
    }

    [Fact]
    public async Task rows_are_banded_by_role_and_come_out_story_tools_atmosphere()
    {
        var document = await LodgeAsync();
        var rows = WorldCandidates.Rows(document, WorldFindingClass.NoObject);
        var arrival = document.Incomplete.NoObject.Select(f => document.RoleAt(f.Site).Rank()).ToList();

        Assert.Equal(document.Incomplete.NoObject.Count, rows.Count);
        // Not vacuous: the findings do not arrive in role order, and the rows do leave in it.
        Assert.NotEqual(arrival.OrderBy(r => r), arrival);
        var ranks = rows.Select(r => r.Band.Rank()).ToList();
        Assert.Equal(ranks.OrderBy(r => r), ranks);
        Assert.Equal(arrival.Count(r => r == 0), rows.Count(r => r.Band == WorldMentionRole.ProgressionInfo));
    }

    [Fact]
    public async Task no_object_rows_rank_by_how_often_the_prose_says_them()
    {
        var document = await LodgeAsync();
        var rows = WorldCandidates.Rows(document, WorldFindingClass.NoObject);
        var occurrences = document.Incomplete.NoObject.GroupBy(f => f.Phrase).ToDictionary(g => g.Key, g => g.Count());

        foreach (var band in WorldMentionRoles.Bands)
        {
            var counts = rows.Where(r => r.Band == band).Select(r => occurrences[r.Phrase!]).ToList();
            Assert.Equal(counts.OrderByDescending(c => c), counts);
        }
        Assert.All(rows.Where(r => occurrences[r.Phrase!] > 1),
            r => Assert.StartsWith($"named {occurrences[r.Phrase!]} times", r.Detail));
    }

    [Fact]
    public async Task a_missing_word_row_names_its_target_in_the_authors_words_and_says_why()
    {
        var document = await LodgeAsync();
        var study = Assert.Single(WorldCandidates.Rows(document, WorldFindingClass.MissingWord),
            r => r.Phrase == "small study");

        Assert.Equal("“small study” in Study", study.Title);
        Assert.Equal("Study", study.TargetName);
        Assert.Equal(new[] { "small" }, study.UnknownWords);
        Assert.Equal("Your prose calls it “small study”. That matched Study on the word “study”, but the thing does "
            + "not answer to “small” — so a player typing “small study” reaches nothing. It answers to study.",
            study.Explanation);
        Assert.NotNull(study.Passage);
        Assert.NotNull(study.Declaration);
        Assert.Equal(new[] { WorldCandidateAction.AddWord("small"), WorldCandidateOffer.ShowPhrase,
            WorldCandidateOffer.ShowTarget, WorldCandidateOffer.Ignore }, WorldCandidates.Offers(study));
    }

    [Fact]
    public async Task the_target_jump_asks_for_the_declaration_and_the_phrase_jump_for_the_phrase()
    {
        var document = await LodgeAsync();
        var row = WorldCandidates.Rows(document, WorldFindingClass.MissingWord).First(r => r.Declaration is not null);

        Assert.False(row.Destination.AtDeclaration);
        Assert.True(row.Destination.ToDeclaration().AtDeclaration);
        Assert.Equal(row.Declaration, row.Destination.ToDeclaration().Declaration);
        var source = await File.ReadAllTextAsync(Path.Combine(_scratch, "lodge", "lodge.story"));
        var declaration = ShellWindow.ResolveWorldDestination(row.Destination.ToDeclaration(), source);
        Assert.Equal(row.Declaration!.Line, declaration!.Line);
    }

    [Fact]
    public async Task a_no_object_phrase_resolves_to_its_own_words_in_the_source()
    {
        var document = await LodgeAsync();
        var roof = Assert.Single(WorldCandidates.Rows(document, WorldFindingClass.NoObject), r => r.Phrase == "tin roof");
        var source = await File.ReadAllTextAsync(Path.Combine(_scratch, "lodge", "lodge.story"));

        var span = ShellWindow.ResolveWorldDestination(roof.Destination, source);
        Assert.NotNull(span);
        var line = source.Split('\n')[span!.Line - 1];
        Assert.Equal("tin roof", line[(span.Column - 1)..(span.EndColumn - 1)]);
        Assert.Equal(new WorldRoomPlacement("Porch", "Porch"), roof.Room);
    }

    [Fact]
    public async Task dismissing_a_phrase_filters_it_survives_a_new_store_and_can_be_taken_back()
    {
        var document = await LodgeAsync();
        var row = WorldCandidates.Rows(document, WorldFindingClass.NoObject).First();
        var story = Path.Combine(_scratch, "lodge", "lodge.story");
        var ignores = new WorldIgnoreStore(story);

        Assert.True(WorldCandidates.Shows(row, WorldShowing.Remaining, ignores));
        Assert.False(WorldCandidates.Shows(row, WorldShowing.Ignored, ignores));

        Assert.True(ignores.Toggle(row.Phrase!.ToUpperInvariant()));
        Assert.True(ignores.Contains(row.Phrase));
        Assert.False(WorldCandidates.Shows(row, WorldShowing.Remaining, ignores));
        Assert.True(WorldCandidates.Shows(row, WorldShowing.Ignored, ignores));
        Assert.True(WorldCandidates.Shows(row, WorldShowing.All, ignores));

        // It lives beside the story, in the macOS head's bytes.
        var list = WorldIgnoreStore.ListPath(story);
        Assert.Equal(Path.Combine(_scratch, "lodge", "lodge.world-ignore.json"), list);
        Assert.Equal("{\n  \"ignored\" : [\n    \"" + row.Phrase + "\"\n  ],\n  \"version\" : 1\n}", File.ReadAllText(list));
        Assert.True(new WorldIgnoreStore(story).Contains(row.Phrase));

        Assert.False(ignores.Toggle(row.Phrase));
        Assert.False(new WorldIgnoreStore(story).Contains(row.Phrase));
        Assert.False(File.Exists(list));
    }

    [Fact]
    public void the_ignore_file_sorts_its_phrases_and_escapes_as_foundation_does()
    {
        Assert.Equal("{\n  \"ignored\" : [\n    \"either\\/or\",\n    \"tin roof\",\n    \"é\"\n  ],\n  \"version\" : 1\n}",
            WorldIgnoreStore.Encode(new[] { "tin roof", "é", "either/or" }));
    }

    [Fact]
    public void a_corrupt_ignore_file_reads_as_an_empty_list()
    {
        var story = Path.Combine(_scratch, "broken.story");
        File.WriteAllText(WorldIgnoreStore.ListPath(story), "{ not json");

        var store = new WorldIgnoreStore(story);
        Assert.Empty(store.Ignored);
        Assert.True(store.Toggle("tin roof"));
        Assert.True(new WorldIgnoreStore(story).Contains("tin roof"));
    }

    // ── undescribed, against scullery ──────────────────────────────────────

    [Fact]
    public async Task an_undescribed_thing_is_a_card_with_only_the_description_to_offer()
    {
        var document = WorldIndexDocument.Read(await File.ReadAllTextAsync(await AnalyzeAsync(CopyStory("scullery"))));
        var id = Assert.Single(document.Incomplete.Undescribed);
        var name = document.Declarations[id].Name;
        var row = Assert.Single(WorldCandidates.Rows(document, WorldFindingClass.Undescribed));

        Assert.Equal($"{name} says nothing", row.Title);
        Assert.Equal("declared, and never described", row.Detail);
        Assert.Equal(document.Declarations[id].Span!.Line, row.Line);
        Assert.Equal(new WorldCandidateAction[] { WorldCandidateOffer.WriteDescription, WorldCandidateOffer.Ignore },
            WorldCandidates.Offers(row));
    }

    // ── wording that needs no story ────────────────────────────────────────

    [Fact]
    public void a_response_title_names_the_clause_that_fires_it()
    {
        var onEntity = new WorldProseSite("k", WorldProseKind.Description, "o", "Mrs Kettle", null, null, "t");
        var onClause = new WorldProseSite("k", WorldProseKind.Response, "o", "Mrs Kettle", "on talking", null, "t");

        Assert.Equal("“kettle” in Mrs Kettle", WorldCandidates.Title("kettle", onEntity));
        Assert.Equal("“kettle” in Mrs Kettle · on talking", WorldCandidates.Title("kettle", onClause));
    }

    [Fact]
    public void an_ambiguous_row_names_every_thing_it_reaches()
    {
        const string json = """
        { "schema": "world-index/4",
          "incomplete": {
            "counts": { "missingWord": 0, "ambiguous": 1, "noObject": 0, "undescribed": 0 },
            "missingWord": [], "noObject": [],
            "ambiguous": [ { "site": { "key": "hall.description", "kind": "description", "owner": "hall",
                                       "ownerName": "Hall", "span": { "line": 3, "column": 3, "endLine": 4, "endColumn": 9 },
                                       "text": "Two keys hang here." },
                             "phrase": "key", "candidates": ["brass-key", "iron-key"], "matched": "key" } ] },
          "roles": { "hall": "progression-info" },
          "declarations": { "brass-key": { "name": "brass key", "span": { "line": 9, "column": 1, "endLine": 9, "endColumn": 21 } },
                            "iron-key": { "name": "iron key" } } }
        """;
        var row = Assert.Single(WorldCandidates.Rows(WorldIndexDocument.Read(json), WorldFindingClass.Ambiguous));

        Assert.Equal("a player typing it is asked which one — brass key, iron key all answer to “key”", row.Detail);
        Assert.Equal("brass key", row.TargetName);
        Assert.Equal(9, row.Declaration!.Line);
        Assert.Equal(WorldMentionRole.ProgressionInfo, row.Band);
    }

    [Fact]
    public void a_document_of_another_schema_is_refused_not_decoded()
    {
        Assert.Throws<WorldIndexSchemaException>(() => WorldIndexDocument.Read("""{ "schema": "world-index/3", "incomplete": {} }"""));
        Assert.Throws<System.Text.Json.JsonException>(() => WorldIndexDocument.Read("""{ "schema": "world-index/4" }"""));
    }

    // ── the window: offers applied to the real buffer, checked by the real compose ──

    private static async Task WithToolchain(Func<Task> body)
    {
        var previous = HostServices.Current;
        HostServices.Current = new NativeHostServices(CapabilityPaths.ToolchainRoot);
        try { await body(); }
        finally { HostServices.Current = previous; }
    }

    private static async Task Settle()
    {
        for (var i = 0; i < 3; i++)
            await Dispatcher.UIThread.InvokeAsync(() => { }, DispatcherPriority.Background);
    }

    /// <summary>A window with scratch lodge open and its real analysis loaded into the World views.</summary>
    private async Task<ShellWindow> LodgeWindowAsync(string? story = null)
    {
        story ??= CopyStory("lodge");
        var analysis = await AnalyzeAsync(story);
        var window = new ShellWindow(new RecordingPaneDoor(), Path.Combine(_scratch, "app-data"), runStartup: false);
        window.Show();
        await window.OpenProjectAsync(StoryProject.Resolve(story)!);
        window.LoadWorldViews(analysis);
        return window;
    }

    [Fact]
    public Task adding_a_word_writes_it_on_the_create_line_and_the_story_still_checks_clean() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var window = await LodgeWindowAsync();
            var view = window.WorldIncomplete;
            Assert.Equal(new[] { "Missing word · 4", "Ambiguous · 0", "No object · 31", "Undescribed · 0" }, view.ClassTitles);
            Assert.Equal("Incomplete · 35", window.WorldTabs.Tabs[2]);
            var study = WorldCandidates.Rows(view.Document!, WorldFindingClass.MissingWord).Single(r => r.Phrase == "small study");
            view.SelectBand(study.Band);
            Assert.Contains(view.ListedRows, r => r.Phrase == "small study");

            await view.PerformAsync(WorldCandidateAction.AddWord("small"), study);
            await Settle();

            Assert.Contains("create the Study aka small\n", window.Editor.Document.Text);
            Assert.DoesNotContain(view.ListedRows, r => r.Phrase == "small study");
            view.SelectShowing(WorldShowing.All);
            Assert.True(view.ListedRows.Single(r => r.Phrase == "small study").IsDone);

            await window.ComposeAsync();
            Assert.Equal("gate-clean", window.BuildPill.Text);
            window.Close();
        }));

    [Fact]
    public Task declaring_scenery_with_an_unsafe_ending_takes_the_languages_form_and_checks_clean() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            // #845: `roof` is an ending the rules cannot pluralize, so a bare `singular` is
            // refused; the window takes compose's own `of` fix for the block it just wrote.
            var window = await LodgeWindowAsync();
            var view = window.WorldIncomplete;
            var roof = WorldCandidates.Rows(view.Document!, WorldFindingClass.NoObject).Single(r => r.Phrase == "tin roof");
            view.SelectClass(WorldFindingClass.NoObject);
            view.SelectBand(roof.Band);

            await view.PerformAsync(WorldCandidateOffer.DefineScenery, roof);
            await Settle();

            var text = window.Editor.Document.Text;
            Assert.Contains("create the tin roof\n  a thing, singular of tin ", text);
            Assert.Contains("  in the Porch\n", text);
            Assert.True(text.IndexOf("create the tin roof", StringComparison.Ordinal)
                        < text.IndexOf("create the Hall", StringComparison.Ordinal), "it sits beside the Porch, not at the end");
            Assert.Equal("gate-clean", window.BuildPill.Text);
            Assert.Contains("world: the declaration needs the language's form — Write `singular of tin ", window.BuildLog.Text);

            var card = view.ListedRows.Single(r => r.Phrase == "tin roof");
            Assert.True(card.NeedsDescription);
            Assert.Equal(new WorldCandidateAction[] { WorldCandidateOffer.WriteDescription, WorldCandidateOffer.Ignore },
                WorldCandidates.Offers(card));

            await view.PerformAsync(WorldCandidateOffer.WriteDescription, card);
            Assert.Contains("  in the Porch\n\n  \n", window.Editor.Document.Text);
            window.Close();
        }));

    [Fact]
    public Task a_dismissal_made_in_one_window_is_there_when_the_story_is_opened_again() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var story = CopyStory("lodge");
            var first = await LodgeWindowAsync(story);
            first.WorldIncomplete.SelectClass(WorldFindingClass.NoObject);
            first.WorldIncomplete.SelectBand(WorldMentionRole.AtmosphereInfo);
            var row = first.WorldIncomplete.ListedRows[0];
            await first.WorldIncomplete.PerformAsync(WorldCandidateOffer.Ignore, row);
            Assert.DoesNotContain(first.WorldIncomplete.ListedRows, r => r.Phrase == row.Phrase);
            first.Close();

            var second = await LodgeWindowAsync(story);
            var view = second.WorldIncomplete;
            view.SelectClass(WorldFindingClass.NoObject);
            view.SelectBand(WorldMentionRole.AtmosphereInfo);
            Assert.DoesNotContain(view.ListedRows, r => r.Phrase == row.Phrase);
            view.SelectShowing(WorldShowing.Ignored);
            // Dismissal is by phrase, story-wide: every passage naming it is dismissed with it.
            var named = second.WorldIncomplete.Document!.Incomplete.NoObject.Count(f => f.Phrase == row.Phrase
                && second.WorldIncomplete.Document!.RoleAt(f.Site) == WorldMentionRole.AtmosphereInfo);
            Assert.Equal(named, view.ListedRows.Count);
            Assert.All(view.ListedRows, dismissed =>
            {
                Assert.Equal(row.Phrase, dismissed.Phrase);
                Assert.True(dismissed.IsIgnored);
                Assert.Equal(new WorldCandidateAction[] { WorldCandidateOffer.ShowPhrase, WorldCandidateOffer.Unignore },
                    WorldCandidates.Offers(dismissed));
            });
            second.Close();
        }));

    [Fact]
    public Task showing_a_cards_phrase_selects_it_in_the_editor() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var window = await LodgeWindowAsync();
            var roof = WorldCandidates.Rows(window.WorldIncomplete.Document!, WorldFindingClass.NoObject).Single(r => r.Phrase == "tin roof");

            await window.WorldIncomplete.PerformAsync(WorldCandidateOffer.ShowPhrase, roof);
            await Settle();

            Assert.Equal("tin roof", window.Editor.SelectedText);
            window.Close();
        }));
}
