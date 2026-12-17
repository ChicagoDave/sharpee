// Research and its candidate list against real analyses (ADR-411 D7, AC-8; ADR-321 D5, D6,
// D12, D21-D26; rule 13a). The candidate-list cases were ported from the Incomplete cases of
// SharpeeIDETests/WorldIndexTests.swift.
//
// REAL PATH. Each analysis is the vendored toolchain's own: `sharpee compose --json` compiles
// a scratch copy of a test story (test-stories/lodge, test-stories/scullery) and
// `sharpee world-index` analyses the IR it printed. WorldIndexReader.Read decodes what the
// analyzer actually wrote into the generated contract, so a wire change fails here rather
// than in an author's World tab. Every Research answer is checked against the same file's
// own lists, read a second time as plain JSON.
// The window cases drive ShellWindow under headless Avalonia: the offers are applied by the
// real window to the real AvaloniaEdit buffer and checked by the real compose.
//
// The Swift suite's tagger cases (testTaggerRecovers…, testMisTaggedNouns…, testUngated…,
// the budget and the chunker's thing rule) are not ported: this head has no NLTagger pass
// (David's Q3 ruling (d)). Its superset assertion becomes an equality one: this head's list
// IS the analyzer's list.
//
// STUB JUSTIFICATION: the ambiguous-class case reads a shaped document (WorldIndexFixture),
// because no test story raises an ambiguous phrase (2026-11-29: bazaar, ferry, lodge, orchard,
// quay and scullery all report 0). Its keys are the analyzer's, copied from lodge's real document.
// The pane door is RecordingPaneDoor, as in ShellWindowRouteTests; nothing World-side is stubbed.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using Avalonia;
using Avalonia.Headless;
using Avalonia.Threading;
using PaneHost.Hosting;
using PaneHost.Protocol;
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
        WorldIndexReader.Read(await File.ReadAllTextAsync(await AnalyzeAsync(CopyStory("lodge"))));

    // ── the rows, against lodge ────────────────────────────────────────────

    [Fact]
    public async Task each_class_lists_exactly_what_the_document_counts_for_it()
    {
        var document = await LodgeAsync();
        var counts = document.Incomplete.Counts;

        // Lodge's numbers, 2026-12-17: 4, 0, 32, 0.
        Assert.Equal((4, 0, 32, 0), (counts.MissingWord, counts.Ambiguous, counts.NoObject, counts.Undescribed));
        Assert.Equal(counts.MissingWord, WorldCandidates.Rows(document, WorldFindingClass.MissingWord).Count);
        Assert.Equal(counts.Ambiguous, WorldCandidates.Rows(document, WorldFindingClass.Ambiguous).Count);
        Assert.Equal(counts.NoObject, WorldCandidates.Rows(document, WorldFindingClass.NoObject).Count);
        Assert.Equal(counts.Undescribed, WorldCandidates.Rows(document, WorldFindingClass.Undescribed).Count);

        // Question 4's kinds, in D7's words. Undescribed is not one of them: it is question 3.
        Assert.Equal(new[] { "Synonyms · 4", "Ambiguous · 0", "Not in the game · 32" },
            WorldCandidates.KindTitles(counts));
        Assert.Equal(36, WorldCandidates.CandidateCount(counts));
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
        Assert.Equal(arrival.Count(r => r == 0), rows.Count(r => r.Band == MentionRole.ProgressionInfo));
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
        var document = WorldIndexReader.Read(await File.ReadAllTextAsync(await AnalyzeAsync(CopyStory("scullery"))));
        var id = Assert.Single(document.Incomplete.Undescribed);
        var name = document.Declarations[id].Name;
        var row = Assert.Single(WorldCandidates.Rows(document, WorldFindingClass.Undescribed));

        Assert.Equal($"{name} says nothing", row.Title);
        Assert.Equal("declared, and never described", row.Detail);
        Assert.Equal(document.Declarations[id].Span!.Line, row.Line);
        Assert.Equal(new WorldCandidateAction[] { WorldCandidateOffer.WriteDescription, WorldCandidateOffer.Ignore },
            WorldCandidates.Offers(row));
    }

    // ── Research's answers, against the stories' own lists (ADR-411 AC-8) ───

    /// <summary>
    /// How long each list Research reads is, in question order, from the analyzer's file read
    /// as plain JSON — the story's own lists, with nothing of the shell's reader in between.
    /// </summary>
    private static int[] ListLengths(string worldIndexPath)
    {
        var wire = System.Text.Json.Nodes.JsonNode.Parse(File.ReadAllText(worldIndexPath))!;
        int Length(params string[] path) =>
            path.Aggregate(wire, (node, key) => node[key]!) switch
            {
                System.Text.Json.Nodes.JsonArray list => list.Count,
                var table => table.AsObject().Count,
            };
        return new[]
        {
            Length("reach", "rooms", "unreached") + Length("reach", "blocked")
                + Length("reach", "brokenExits") + Length("reach", "stranded"),
            Length("unnamedTools"),
            Length("incomplete", "undescribed"),
            Length("incomplete", "missingWord") + Length("incomplete", "ambiguous") + Length("incomplete", "noObject"),
            Length("map", "skews") + Length("map", "collisions") + Length("map", "unplaced"),
            Length("reach", "lifted"),
            Length("reach", "progression"),
            Length("vocabulary", "wordsOf"),
        };
    }

    private static int[] Counts(WorldIndexDocument document) =>
        WorldResearch.Questions.Select(q => WorldResearch.Count(q, document, new WorldIgnoreStore(null))).ToArray();

    [Fact]
    public async Task every_research_answer_on_lodge_agrees_with_lodges_own_lists()
    {
        var path = await AnalyzeAsync(CopyStory("lodge"));
        var document = WorldIndexReader.Read(await File.ReadAllTextAsync(path));
        var counts = Counts(document);

        Assert.Equal(ListLengths(path), counts);
        // Lodge's numbers, 2026-12-17: no reach finding, 36 nouns, two gates the player gets
        // past, the two things that open them, and thirteen things with words.
        Assert.Equal(new[] { 0, 0, 0, 36, 0, 2, 2, 13 }, counts);
        Assert.Equal(new[]
        {
            "Nothing found", "Nothing found", "Nothing found", "Click to see the list.",
            "Nothing found", "Click to see the list.", "Click to see the list.", "Click to see the list.",
        }, counts.Select(WorldResearch.Answer));

        // The lists themselves, quoted against lodge's own document.
        var wire = System.Text.Json.Nodes.JsonNode.Parse(await File.ReadAllTextAsync(path))!;
        string Named(string id) => (string)wire["declarations"]![id]!["name"]!;

        var unlocks = WorldResearch.Rows(WorldQuestion.Unlocks, document);
        Assert.Equal(new[] { $"{Named("hall")} west → {Named("study")}", $"{Named("hall")} north → {Named("vault")}" },
            unlocks.Select(r => r.Title));
        Assert.Equal($"needs {Named("warden")} · {(string)wire["reach"]!["lifted"]![0]!["reason"]!}", unlocks[0].Detail);

        Assert.Equal(new[] { Named("warden"), Named("valve") },
            WorldResearch.Rows(WorldQuestion.Progression, document).Select(r => r.Title));

        var names = WorldResearch.Rows(WorldQuestion.Names, document);
        Assert.Equal("brandy, bottle, brandies, bottles", names.Single(r => r.Title == Named("brandy")).Detail);
        Assert.All(names, row => Assert.True(row.Destination is { AtDeclaration: true, Declaration: not null }));
    }

    [Fact]
    public async Task every_research_answer_on_scullery_agrees_with_scullerys_own_lists()
    {
        var path = await AnalyzeAsync(CopyStory("scullery"));
        var document = WorldIndexReader.Read(await File.ReadAllTextAsync(path));
        var counts = Counts(document);

        Assert.Equal(ListLengths(path), counts);
        // Scullery's numbers, 2026-12-06: one thing with no description, 15 nouns, eight things with words.
        Assert.Equal(new[] { 0, 0, 1, 15, 0, 0, 0, 8 }, counts);

        // Scullery's one reach finding is "nothing to read" (the whetstone). It is listed
        // once, under question 3, and neither question 1 nor question 2 repeats it (R-6).
        var unread = Assert.Single(document.Reach.NothingToRead);
        Assert.Equal(new[] { unread.Id }, document.Incomplete.Undescribed);
        Assert.Empty(WorldResearch.Rows(WorldQuestion.Reach, document));
        Assert.Empty(WorldResearch.Rows(WorldQuestion.Mentions, document));
    }

    /// <summary>Presses a tab of the World strip by its title, as a pointer press on it does.</summary>
    private static void PressWorldTab(ShellWindow window, string title)
    {
        var index = window.WorldTabs.Tabs.ToList().IndexOf(title);
        Assert.True(index >= 0, $"the World strip has no {title} tab");
        for (var x = 5.0; x < 600; x += 5)
        {
            window.WorldTabs.PressAt(x);
            if (window.WorldTabs.ActiveIndex == index) return;
        }
        Assert.Fail($"no press reached the {title} tab");
    }

    private static void Click(Avalonia.Controls.Button button) =>
        button.RaiseEvent(new Avalonia.Interactivity.RoutedEventArgs(Avalonia.Controls.Button.ClickEvent));

    [Fact]
    public Task world_is_map_and_research_and_a_click_on_a_question_opens_its_list() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var window = await LodgeWindowAsync();
            await window.ShowRightTabAsync(ShellWindow.RightTab.World);
            var research = window.WorldResearch;

            // Two tabs, and no Reach or Incomplete.
            Assert.Equal(new[] { "Map", "Research" }, window.WorldTabs.Tabs);
            PressWorldTab(window, "Research");
            Assert.True(research.IsVisible);
            Assert.False(window.WorldScroll.IsVisible);

            // The questions, in D7's order and words, each with its answer; one explainer above them.
            Assert.Null(research.OpenQuestion);
            Assert.Null(research.ExplainerHeading);
            Assert.Equal("Questions about your story, checked on the last build. Click one for the details.",
                research.ExplainerBody);
            Assert.Equal(WorldResearch.Questions.Select(WorldResearch.Text), research.Answers.Select(a => a.Text));
            Assert.Equal(new[] { 0, 0, 0, 36, 0, 2, 2, 13 }, research.Answers.Select(a => a.Count));
            Assert.Equal(8, research.QuestionButtons.Count);

            // A click on a question with a list opens the list, under the question's own explainer.
            Click(research.QuestionButtons[(int)WorldQuestion.Unlocks]);
            Assert.Equal(WorldQuestion.Unlocks, research.OpenQuestion);
            Assert.Equal("What unlocks what?", research.ExplainerHeading);
            Assert.Equal(WorldResearch.Explainer(WorldQuestion.Unlocks), research.ExplainerBody);
            Assert.False(research.Candidates.IsVisible);
            Assert.Equal(2, research.Findings.RowCount);

            // A row jumps to a declaration: the gate carries no line, so it is the Hall's.
            Assert.True(research.Findings.ActivateRow(0));
            await Settle();
            var hall = research.Document!.Declarations["hall"].Span!;
            Assert.Equal(hall.Line, window.Editor.Document.GetLineByOffset(window.Editor.CaretOffset).LineNumber);

            // The open question survives a tab switch.
            PressWorldTab(window, "Map");
            Assert.False(research.IsVisible);
            PressWorldTab(window, "Research");
            Assert.Equal(WorldQuestion.Unlocks, research.OpenQuestion);

            // Back to the questions; one with nothing found still opens, onto a list that says so.
            Click(research.BackButton);
            Assert.Null(research.OpenQuestion);
            Assert.Equal(research.Answers.Select(a => a.Answer), research.DrawnAnswers);
            Click(research.QuestionButtons[(int)WorldQuestion.Reach]);
            Assert.Equal("Can the player reach every room and every thing?", research.ExplainerHeading);
            Assert.Equal(0, research.Findings.RowCount);
            Assert.Equal("Nothing found", research.Findings.EmptyText);
            window.Close();
        }));

    [Fact]
    public Task a_click_on_a_room_of_the_map_opens_its_declaration_and_bands_that_line() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var window = await LodgeWindowAsync();
            var map = window.WorldMap;
            var declarations = window.WorldResearch.Document!.Declarations;
            var editor = window.Editor;
            int CaretLine() => editor.Document.GetLineByOffset(editor.CaretOffset).LineNumber;

            // Nothing is banded before any jump.
            Assert.Null(window.Revealed.Line);
            Assert.Equal(5, map.RoomIds.Count);

            // A press inside each room's box lands on that room's own declaration line, and bands it.
            foreach (var room in map.RoomIds)
            {
                var box = map.RoomBox(room)!.Value;
                Assert.Equal(room, map.RoomAt(box.Center));
                var declared = declarations[room].Span!;

                editor.CaretOffset = 0;
                Assert.Null(window.Revealed.Line);
                Assert.True(map.PressAt(box.Center));
                await Until(() => window.Revealed.Line == declared.Line);

                Assert.Equal(declared.Line, CaretLine());
                Assert.Equal(declared.Line, window.Revealed.Line);
                Assert.Same(editor.Document, window.Revealed.Document);
            }

            // Two rooms are not declared on one line, so the loop above told them apart.
            Assert.Equal(map.RoomIds.Count, map.RoomIds.Select(r => declarations[r].Span!.Line).Distinct().Count());

            // Moving the caret takes the band away.
            Assert.NotNull(window.Revealed.Line);
            editor.CaretOffset = 0;
            Assert.Null(window.Revealed.Line);

            // So does an edit that leaves the caret where it is.
            Assert.True(map.ActivateRoom(map.RoomIds[0]));
            await Until(() => window.Revealed.Line is not null);
            Assert.NotNull(window.Revealed.Line);
            var caret = editor.CaretOffset;
            editor.Document.Insert(editor.Document.TextLength, "\n");
            Assert.Equal(caret, editor.CaretOffset);
            Assert.Null(window.Revealed.Line);

            // A press on no room, and a room the map does not hold, open nothing and band nothing.
            editor.CaretOffset = 0;
            Assert.Null(map.RoomAt(new Avalonia.Point(-5, -5)));
            Assert.False(map.PressAt(new Avalonia.Point(-5, -5)));
            Assert.False(map.ActivateRoom("no-such-room"));
            await Settle();
            Assert.Equal(0, editor.CaretOffset);
            Assert.Null(window.Revealed.Line);
            window.Close();
        }));

    [Fact]
    public Task a_real_click_on_a_room_opens_it_and_the_pointer_is_a_hand_only_over_a_room_that_opens() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var window = await LodgeWindowAsync();
            window.RightTabs.ActiveIndex = (int)ShellWindow.RightTab.World;
            await window.ShowRightTabAsync(ShellWindow.RightTab.World);
            PressWorldTab(window, "Map");
            await Settle();
            var map = window.WorldMap;
            var editor = window.Editor;
            var room = map.RoomIds[0];
            var declared = window.WorldResearch.Document!.Declarations[room].Span!;
            Avalonia.Point InWindow(Avalonia.Point inMap) => map.TranslatePoint(inMap, window)!.Value;
            var onRoom = InWindow(map.RoomBox(room)!.Value.Center);
            // Inside the map, above every room: the band header's own strip.
            var offRoom = InWindow(new Avalonia.Point(map.RoomBox(room)!.Value.Center.X, 2));
            Assert.Null(map.RoomAt(new Avalonia.Point(map.RoomBox(room)!.Value.Center.X, 2)));

            // The pointer over a room is a hand; off it, an arrow again.
            window.MouseMove(onRoom);
            Assert.Same(WorldMapView.HandCursor, map.Cursor);
            window.MouseMove(offRoom);
            Assert.Same(Avalonia.Input.Cursor.Default, map.Cursor);

            // The other button opens nothing.
            editor.CaretOffset = 0;
            window.MouseDown(onRoom, Avalonia.Input.MouseButton.Right);
            window.MouseUp(onRoom, Avalonia.Input.MouseButton.Right);
            await Settle();
            Assert.Equal(0, editor.CaretOffset);
            Assert.Null(window.Revealed.Line);

            // A press off every room opens nothing.
            window.MouseDown(offRoom, Avalonia.Input.MouseButton.Left);
            window.MouseUp(offRoom, Avalonia.Input.MouseButton.Left);
            await Settle();
            Assert.Equal(0, editor.CaretOffset);
            Assert.Null(window.Revealed.Line);

            // The main button on the room opens its declaration and bands the line.
            window.MouseDown(onRoom, Avalonia.Input.MouseButton.Left);
            window.MouseUp(onRoom, Avalonia.Input.MouseButton.Left);
            await Until(() => window.Revealed.Line == declared.Line);
            Assert.Equal(declared.Line, editor.Document.GetLineByOffset(editor.CaretOffset).LineNumber);
            Assert.Equal(declared.Line, window.Revealed.Line);
            window.Close();
        }));

    [Fact]
    public Task a_room_the_analysis_gives_no_place_for_opens_nothing_and_the_others_still_open() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var window = await LodgeWindowAsync();
            window.RightTabs.ActiveIndex = (int)ShellWindow.RightTab.World;
            await window.ShowRightTabAsync(ShellWindow.RightTab.World);
            PressWorldTab(window, "Map");
            await Settle();
            var map = window.WorldMap;
            var editor = window.Editor;
            var unplaced = map.RoomIds[0];
            var placed = map.RoomIds[1];
            Assert.True(map.ActivateRoom(unplaced), "the room opens while the analysis names its place");
            // The jump it started lands before anything else is asked of the editor.
            await Until(() => window.Revealed.Line is not null);
            Assert.NotNull(window.Revealed.Line);

            // The same analysis with one room's span taken out.
            var path = Path.Combine(_scratch, "lodge", "lodge.world-index.json");
            var analysis = System.Text.Json.Nodes.JsonNode.Parse(await File.ReadAllTextAsync(path))!;
            Assert.True(analysis["declarations"]![unplaced]!.AsObject().Remove("span"));
            var spanless = Path.Combine(_scratch, "lodge-spanless.world-index.json");
            await File.WriteAllTextAsync(spanless, analysis.ToJsonString());
            window.LoadWorldViews(spanless);
            await Settle();
            Assert.Contains(unplaced, map.RoomIds);

            editor.CaretOffset = 0;
            var center = map.RoomBox(unplaced)!.Value.Center;
            Assert.Equal(unplaced, map.RoomAt(center));
            Assert.False(map.ActivateRoom(unplaced));
            Assert.False(map.PressAt(center));
            await Settle();
            Assert.Equal(0, editor.CaretOffset);
            Assert.Null(window.Revealed.Line);

            // No hand over it either: nothing would open.
            window.MouseMove(map.TranslatePoint(center, window)!.Value);
            Assert.Same(Avalonia.Input.Cursor.Default, map.Cursor);

            // A room that still has its place opens as before.
            Assert.True(map.PressAt(map.RoomBox(placed)!.Value.Center));
            await Until(() => window.Revealed.Line is not null);
            Assert.Equal(window.WorldResearch.Document!.Declarations[placed].Span!.Line, window.Revealed.Line);
            window.Close();
        }));

    [Fact]
    public Task a_research_row_bands_the_line_it_jumps_to() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var window = await LodgeWindowAsync();
            var research = window.WorldResearch;
            Assert.True(research.Open(WorldQuestion.Unlocks));
            Assert.Null(window.Revealed.Line);

            Assert.True(research.Findings.ActivateRow(0));
            await Until(() => window.Revealed.Line is not null);

            var hall = research.Document!.Declarations["hall"].Span!;
            Assert.Equal(hall.Line, window.Revealed.Line);
            Assert.Same(window.Editor.Document, window.Revealed.Document);
            window.Close();
        }));

    [Fact]
    public Task a_new_analysis_replaces_the_map_and_the_lists_and_keeps_the_open_question() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var window = await LodgeWindowAsync();
            var research = window.WorldResearch;
            var lodge = System.Text.Json.Nodes.JsonNode.Parse(
                await File.ReadAllTextAsync(Path.Combine(_scratch, "lodge", "lodge.world-index.json")))!["map"]!;

            // The Map holds lodge's own rooms and connections, as the document lists them.
            var connections = lodge["connections"]!.AsArray();
            Assert.Equal(5, window.WorldMap.RoomCount);
            Assert.Equal(lodge["positions"]!.AsArray().Count, window.WorldMap.RoomCount);
            Assert.Equal(connections.Count, window.WorldMap.ConnectionCount);
            Assert.Equal(connections.Count(c => c!["via"] is not null), window.WorldMap.DoorCount);
            Assert.Equal(lodge["collisions"]!.AsArray().Count, window.WorldMap.DisplacedCount);
            Assert.Equal(lodge["positions"]!.AsArray().Select(p => (int)p!["cell"]!["z"]!).Distinct().Count(),
                window.WorldMap.LevelCount);

            Assert.True(research.Open(WorldQuestion.Unlocks));
            Assert.Equal(2, research.Findings.RowCount);

            // Another story's analysis: both sub-panes move to it together, and the question
            // the author had open stays open on the new story's list (scullery unlocks nothing).
            window.LoadWorldViews(await AnalyzeAsync(CopyStory("scullery")));
            Assert.Equal(2, window.WorldMap.RoomCount);
            Assert.Equal(WorldQuestion.Unlocks, research.OpenQuestion);
            Assert.Equal(0, research.Findings.RowCount);
            Assert.Equal(new[] { 0, 0, 1, 15, 0, 0, 0, 8 }, research.Answers.Select(a => a.Count));
            window.Close();
        }));

    [Fact]
    public Task a_document_that_cannot_be_read_leaves_the_map_alone_and_research_saying_there_is_no_analysis() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var window = await LodgeWindowAsync();
            var research = window.WorldResearch;
            Assert.True(research.Open(WorldQuestion.Names));
            Assert.False(research.ShowsPlaceholder);

            // The analyzer's own failure document, in the schema this head reads.
            var failed = Path.Combine(_scratch, "failed.world-index.json");
            await File.WriteAllTextAsync(failed, $$"""
                { "schema": "{{WorldIndexSchema.Current}}", "analyzerVersion": "0.0.0", "ok": false,
                  "failure": { "cause": "malformed-ir", "message": "The file is not a Story IR.", "path": null } }
                """);
            window.LoadWorldViews(failed);

            Assert.Null(research.Document);
            Assert.Empty(research.Answers);
            Assert.True(research.ShowsPlaceholder);
            Assert.Null(research.OpenQuestion);
            Assert.Null(research.ExplainerHeading);
            Assert.False(research.Candidates.IsVisible);
            Assert.Equal(5, window.WorldMap.RoomCount);
            // Still exactly one explainer, the tab's own, and the lists say why they are empty.
            Assert.Equal(WorldResearch.TabExplainer, Assert.Single(ExplainersOutsidePhrases(window)).Body);
            Assert.Equal("Build the story to answer these questions.", research.Candidates.PlaceholderText);
            Assert.Empty(research.Candidates.ListedRows);

            // With no analysis nothing opens: the request is refused and leaves nothing behind.
            Assert.False(research.Open(WorldQuestion.Reach));
            Assert.Null(research.OpenQuestion);

            // The next good analysis shows the list the author was reading before, not the
            // one that was refused.
            window.LoadWorldViews(Path.Combine(_scratch, "lodge", "lodge.world-index.json"));
            Assert.False(research.ShowsPlaceholder);
            Assert.Equal(WorldQuestion.Names, research.OpenQuestion);
            Assert.Equal(13, research.Findings.RowCount);
            window.Close();
        }));

    [Fact]
    public Task a_finding_list_opens_only_a_row_that_names_a_place() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var window = await LodgeWindowAsync();
            var list = window.WorldResearch.Findings;
            var raised = new List<WorldFindingDestination>();
            list.FindingActivated += raised.Add;
            var there = new WorldFindingDestination(null, null, null, 3);
            list.Show(new[]
            {
                new WorldFindingRow("Exits to nowhere · 2", null, true, false, there),
                new WorldFindingRow("Alley east → nowhere", "no room has that name", false, true, null),
                new WorldFindingRow("Hall north → nowhere", "no room has that name", false, true, there),
            }, "Nothing found");

            // A header, a finding that names nowhere, and a row that is not there open nothing.
            Assert.False(list.ActivateRow(0));
            Assert.False(list.ActivateRow(1));
            Assert.False(list.ActivateRow(3));
            Assert.False(list.ActivateRow(-1));
            Assert.Empty(raised);

            Assert.True(list.ActivateRow(2));
            Assert.Equal(new[] { there }, raised);
            Assert.Equal(2, list.RowCount);
            window.Close();
        }));

    [Fact]
    public async Task ignoring_a_noun_takes_every_row_that_names_it_out_of_question_fours_count()
    {
        var story = CopyStory("lodge");
        var document = WorldIndexReader.Read(await File.ReadAllTextAsync(await AnalyzeAsync(story)));
        var rows = WorldCandidates.NounClasses.SelectMany(c => WorldCandidates.Rows(document, c)).ToList();
        // The phrase the prose says most often: ignoring is by phrase, so every row naming it goes.
        var repeated = rows.GroupBy(r => r.Phrase!).OrderByDescending(g => g.Count()).First();
        Assert.True(repeated.Count() > 1, "lodge no longer says any noun twice; pick another story for this case");

        var ignores = new WorldIgnoreStore(story);
        Assert.Equal(36, WorldResearch.Count(WorldQuestion.Nouns, document, ignores));
        ignores.Toggle(repeated.Key);

        Assert.Equal(36 - repeated.Count(), WorldResearch.Count(WorldQuestion.Nouns, document, ignores));
        // Question 3 counts other things and does not move.
        Assert.Equal(0, WorldResearch.Count(WorldQuestion.Descriptions, document, ignores));
        ignores.Toggle(repeated.Key);
        Assert.Equal(36, WorldResearch.Count(WorldQuestion.Nouns, document, ignores));
    }

    [Fact]
    public Task each_question_shapes_the_candidate_list_it_opens() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var window = await StoryWindowAsync(CopyStory("scullery"));
            var research = window.WorldResearch;
            var list = research.Candidates;

            // Question 4: three kinds as one row of tabs, and the list under headings.
            Assert.True(research.Open(WorldQuestion.Nouns));
            Assert.Equal(WorldCandidates.NounClasses, list.Classes);
            Assert.True(list.ShowsClassStrip);
            Assert.Equal(new[] { "Synonyms · 0", "Ambiguous · 0", "Not in the game · 15" }, list.ClassTitles);
            list.SelectClass(WorldFindingClass.NoObject);
            Assert.Equal(WorldFindingClass.NoObject, list.SelectedClass);
            Assert.Equal(new[] { "In item descriptions · 5", "In room and scenery descriptions · 10" }, list.ListedHeadings);
            Assert.Equal(15, list.ListedRows.Count);

            // Question 3: one class, no tabs and no headings, every thing in the one list.
            Assert.True(research.Open(WorldQuestion.Descriptions));
            Assert.Equal(WorldFindingClass.Undescribed, list.SelectedClass);
            Assert.False(list.ShowsClassStrip);
            Assert.Empty(list.ClassTitles);
            Assert.Empty(list.ListedHeadings);
            var card = Assert.Single(list.ListedRows);
            Assert.Equal(MentionRole.Tool, card.Band);
            Assert.Null(list.PlaceholderText);

            // A class the list does not hold is not selected.
            list.SelectClass(WorldFindingClass.NoObject);
            Assert.Equal(WorldFindingClass.Undescribed, list.SelectedClass);
            Assert.Throws<ArgumentException>(() => list.ShowClasses(Array.Empty<WorldFindingClass>()));
            Assert.Equal(new[] { WorldFindingClass.Undescribed }, list.Classes);

            // What the one list says when it is empty, in plain words.
            list.SelectShowing(WorldShowing.Ignored);
            Assert.Equal("Nothing has been ignored.", list.PlaceholderText);
            await list.PerformAsync(WorldCandidateOffer.Ignore, card);
            list.SelectShowing(WorldShowing.Remaining);
            Assert.Equal("Nothing found", list.PlaceholderText);
            await list.PerformAsync(WorldCandidateOffer.Unignore, card);

            // Back on question 4 the class it does not hold gives way to its first; reopened, a held one is kept.
            Assert.True(research.Open(WorldQuestion.Nouns));
            Assert.Equal(WorldFindingClass.MissingWord, list.SelectedClass);
            list.SelectClass(WorldFindingClass.NoObject);
            Assert.True(research.Open(WorldQuestion.Nouns));
            Assert.Equal(WorldFindingClass.NoObject, list.SelectedClass);
            window.Close();
        }));

    [Fact]
    public Task ignoring_everything_under_a_question_reads_nothing_found_and_its_ignored_list_still_shows_it() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var window = await StoryWindowAsync(CopyStory("scullery"));
            var research = window.WorldResearch;
            var question = (int)WorldQuestion.Descriptions;
            Assert.Equal((1, "Click to see the list."), (research.Answers[question].Count, research.Answers[question].Answer));

            // Question 3's list: one ranked list of the undescribed, no class strip to pick from.
            Click(research.QuestionButtons[question]);
            var list = research.Candidates;
            Assert.True(list.IsVisible);
            Assert.Equal(new[] { WorldFindingClass.Undescribed }, list.Classes);
            Assert.Equal(WorldShowing.Remaining, list.Showing);
            var card = Assert.Single(list.ListedRows);
            Assert.Equal("whetstone says nothing", card.Title);
            Assert.Equal(new WorldCandidateAction[] { WorldCandidateOffer.WriteDescription, WorldCandidateOffer.Ignore },
                WorldCandidates.Offers(card));

            // Ignoring it empties the working list, and the answer no longer counts it: going
            // back redraws the question's row with the new answer.
            Assert.Equal("Click to see the list.", WorldResearch.Answer(research.Answers[question].Count));
            await list.PerformAsync(WorldCandidateOffer.Ignore, card);
            Assert.Empty(list.ListedRows);
            Click(research.BackButton);
            Assert.Equal((0, "Nothing found"), (research.Answers[question].Count, research.Answers[question].Answer));
            Assert.Equal("Nothing found", research.DrawnAnswers[question]);

            // The question still opens, and its Ignored view still shows what was ignored.
            Click(research.QuestionButtons[question]);
            list.SelectShowing(WorldShowing.Ignored);
            var ignored = Assert.Single(list.ListedRows);
            Assert.Equal("whetstone says nothing", ignored.Title);
            Assert.True(ignored.IsIgnored);

            // Brought back, it counts again.
            await list.PerformAsync(WorldCandidateOffer.Unignore, ignored);
            Assert.Equal((1, "Click to see the list."), (research.Answers[question].Count, research.Answers[question].Answer));
            window.Close();
        }));

    // ── question 4 as D7 draws it (ADR-411 AC-9, and AC-8's ignore case) ────

    /// <summary>
    /// How many of one kind's findings sit under each heading, worked out from the analyzer's
    /// file read as plain JSON: a passage's owner is a room when its `room` is itself, scenery
    /// when its declaration says so, an item otherwise, and no thing when there is no owner.
    /// </summary>
    private static int[] GroupLengths(string worldIndexPath, string kind)
    {
        var wire = System.Text.Json.Nodes.JsonNode.Parse(File.ReadAllText(worldIndexPath))!;
        var declarations = wire["declarations"]!.AsObject();
        var lengths = new int[3];
        foreach (var finding in wire["incomplete"]![kind]!.AsArray())
        {
            var owner = (string?)finding!["site"]!["owner"];
            if (owner is null || declarations[owner] is not { } declared) lengths[2]++;
            else if ((string?)declared["room"] == owner || (bool)declared["scenery"]!) lengths[1]++;
            else lengths[0]++;
        }
        return lengths;
    }

    [Fact]
    public async Task each_noun_sits_under_the_heading_of_the_description_it_is_in()
    {
        var path = await AnalyzeAsync(CopyStory("lodge"));
        var document = WorldIndexReader.Read(await File.ReadAllTextAsync(path));
        int[] Grouped(WorldFindingClass kind) => WorldCandidates.Groups
            .Select(group => WorldCandidates.Rows(document, kind).Count(r => r.Group == group)).ToArray();

        Assert.Equal(new[] { "In item descriptions", "In room and scenery descriptions", "In other text" },
            WorldCandidates.Groups.Select(WorldCandidates.GroupTitle));
        // Lodge, 2026-12-17: of 32 nouns not in the game, 9 are in item descriptions, 22 in
        // room and scenery descriptions, a room's blocked-exit messages among them, and 1 in
        // a phrase that belongs to no thing.
        Assert.Equal(GroupLengths(path, "noObject"), Grouped(WorldFindingClass.NoObject));
        Assert.Equal(new[] { 9, 22, 1 }, Grouped(WorldFindingClass.NoObject));
        Assert.Equal(GroupLengths(path, "missingWord"), Grouped(WorldFindingClass.MissingWord));
        Assert.Equal(new[] { 1, 3, 0 }, Grouped(WorldFindingClass.MissingWord));

        // The fact is the analyzer's: the notice is scenery, the brandy is not, a room is its own room.
        Assert.True(document.Declarations["notice"].Scenery);
        Assert.False(document.Declarations["brandy"].Scenery);
        var onScenery = document.Incomplete.NoObject.First(f => f.Site.Owner == "notice");
        Assert.Equal(WorldNounGroup.RoomsAndScenery, WorldCandidates.GroupOf(onScenery.Site, document));
        var inRoom = document.Incomplete.NoObject.First(f => f.Site.Owner == "porch");
        Assert.Equal(WorldNounGroup.RoomsAndScenery, WorldCandidates.GroupOf(inRoom.Site, document));
        var ownerless = document.Incomplete.NoObject.First(f => f.Site.Owner is null);
        Assert.Equal(WorldNounGroup.OtherText, WorldCandidates.GroupOf(ownerless.Site, document));
    }

    [Fact]
    public void a_passage_is_grouped_by_what_its_owner_is_declared_as()
    {
        var document = WorldIndexFixture.Document(("declarations", """
            { "hall": { "name": "Hall", "span": null, "room": "hall", "scenery": false },
              "brandy": { "name": "brandy", "span": null, "room": "hall", "scenery": false },
              "notice": { "name": "notice", "span": null, "room": "hall", "scenery": true } }
            """));
        ProseSite OwnedBy(string? owner) =>
            new() { Key = "k", Kind = ProseKind.Description, Owner = owner, Text = "t" };

        Assert.Equal(WorldNounGroup.Items, WorldCandidates.GroupOf(OwnedBy("brandy"), document));
        Assert.Equal(WorldNounGroup.RoomsAndScenery, WorldCandidates.GroupOf(OwnedBy("notice"), document));
        Assert.Equal(WorldNounGroup.RoomsAndScenery, WorldCandidates.GroupOf(OwnedBy("hall"), document));
        // No owner, and an owner nothing declares: text that belongs to no thing.
        Assert.Equal(WorldNounGroup.OtherText, WorldCandidates.GroupOf(OwnedBy(null), document));
        Assert.Equal(WorldNounGroup.OtherText, WorldCandidates.GroupOf(OwnedBy("ghost"), document));
    }

    [Fact]
    public async Task a_card_offers_add_as_scenery_and_ignore_in_those_words()
    {
        var document = await LodgeAsync();
        var roof = WorldCandidates.Rows(document, WorldFindingClass.NoObject).Single(r => r.Phrase == "tin roof");

        Assert.Equal(new[] { "Add as scenery", "In prose", "Ignore" },
            WorldCandidates.Offers(roof).Select(offer => WorldCandidates.OfferTitle(offer, roof)));
        var ignored = roof with { IsIgnored = true };
        Assert.Equal(new[] { "In prose", "Stop ignoring" },
            WorldCandidates.Offers(ignored).Select(offer => WorldCandidates.OfferTitle(offer, ignored)));
    }

    [Fact]
    public Task question_four_is_one_row_of_kinds_over_a_list_with_headings_and_no_role_tabs() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var window = await LodgeWindowAsync();
            var list = NounsList(window);

            // One row of tabs, the kinds; no Story, Tools or Atmosphere tab anywhere in the list.
            var strips = Avalonia.LogicalTree.LogicalExtensions.GetLogicalDescendants(list).OfType<TabStripView>().ToList();
            var strip = Assert.Single(strips);
            Assert.Equal(new[] { "Synonyms · 4", "Ambiguous · 0", "Not in the game · 32" }, strip.Tabs);
            Assert.Equal(strip.Tabs, list.ClassTitles);

            // Synonyms is up first: its nouns under the headings that hold some.
            Assert.Equal(WorldFindingClass.MissingWord, list.SelectedClass);
            Assert.Equal(new[] { "In item descriptions · 1", "In room and scenery descriptions · 3" }, list.ListedHeadings);

            // Not in the game: all three headings, items first, and every row under its own.
            list.SelectClass(WorldFindingClass.NoObject);
            Assert.Equal(new[] { "In item descriptions · 9", "In room and scenery descriptions · 22", "In other text · 1" },
                list.ListedHeadings);
            Assert.Equal(32, list.ListedRows.Count);
            Assert.Equal(list.ListedRows.OrderBy(r => r.Group).Select(r => r.Group), list.ListedRows.Select(r => r.Group));
            // Inside a heading the rows still rank by role, most urgent first. Not vacuous: at
            // least one heading holds rows of more than one role.
            foreach (var group in WorldCandidates.Groups)
            {
                var ranks = list.ListedRows.Where(r => r.Group == group).Select(r => r.Band.Rank()).ToList();
                Assert.Equal(ranks.OrderBy(rank => rank), ranks);
            }
            Assert.Contains(WorldCandidates.Groups, group =>
                list.ListedRows.Where(r => r.Group == group).Select(r => r.Band).Distinct().Count() > 1);

            // Ambiguous holds nothing in lodge: no heading is drawn over nothing.
            list.SelectClass(WorldFindingClass.Ambiguous);
            Assert.Empty(list.ListedHeadings);
            Assert.Equal("Nothing found", list.PlaceholderText);
            window.Close();
        }));

    [Fact]
    public Task ignoring_every_noun_makes_question_four_read_nothing_found_and_its_ignored_list_still_shows_them() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var window = await StoryWindowAsync(CopyStory("scullery"));
            var research = window.WorldResearch;
            var question = (int)WorldQuestion.Nouns;
            Assert.Equal((15, "Click to see the list."), (research.Answers[question].Count, research.Answers[question].Answer));

            var list = NounsList(window);
            list.SelectClass(WorldFindingClass.NoObject);
            // Ignoring is by phrase, so one press can take several rows; press until none is left.
            while (list.ListedRows.Count > 0)
                await list.PerformAsync(WorldCandidateOffer.Ignore, list.ListedRows[0]);
            Assert.Empty(list.ListedHeadings);
            Assert.Equal("Nothing found", list.PlaceholderText);

            Click(research.BackButton);
            Assert.Equal((0, "Nothing found"), (research.Answers[question].Count, research.Answers[question].Answer));
            Assert.Equal("Nothing found", research.DrawnAnswers[question]);

            // The list's Ignored view still shows all fifteen, under their headings, to bring back.
            Click(research.QuestionButtons[question]);
            list.SelectShowing(WorldShowing.Ignored);
            Assert.Equal(15, list.ListedRows.Count);
            Assert.All(list.ListedRows, row => Assert.True(row.IsIgnored));
            Assert.Equal(new[] { "In item descriptions · 5", "In room and scenery descriptions · 10" }, list.ListedHeadings);
            window.Close();
        }));

    // ── one yellow explainer per tab (ADR-411 D8, AC-10) ────────────────────

    private static List<ExplainerView> Explainers(Avalonia.LogicalTree.ILogical root) =>
        Avalonia.LogicalTree.LogicalExtensions.GetLogicalDescendants(root).OfType<ExplainerView>().ToList();

    /// <summary>The window's explainers apart from the Phrases tab's: the two tabs that have one.</summary>
    private static List<ExplainerView> ExplainersOutsidePhrases(ShellWindow window) =>
        Explainers(window).Except(Explainers(window.PhrasesPane)).ToList();

    [Fact]
    public Task research_has_exactly_one_explainer_above_its_content_and_only_the_phrases_tab_has_another() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var window = await LodgeWindowAsync();
            var research = window.WorldResearch;

            // Two tabs open with an explainer: Research (the layout plan's R-5) and Phrases
            // (David, 2026-12-17). Each has one, and nothing else in the window has any.
            Assert.Equal(PhraseGridView.Explainer, Assert.Single(Explainers(window.PhrasesPane)).Body);
            var only = Assert.Single(ExplainersOutsidePhrases(window));
            Assert.Same(only, Assert.Single(Explainers(research)));
            // Above its content: Research's first child, in a row above the way back and
            // above each of the bodies it can show.
            Assert.Same(research, only.Parent);
            Assert.Same(only, research.Children[0]);
            var row = Avalonia.Controls.Grid.GetRow(only);
            Assert.True(Avalonia.Controls.Grid.GetRow(research.BackButton) > row);
            Assert.True(Avalonia.Controls.Grid.GetRow(research.Candidates) > Avalonia.Controls.Grid.GetRow(research.BackButton));
            Assert.All(research.Children.Where(child => !ReferenceEquals(child, only)),
                child => Assert.True(Avalonia.Controls.Grid.GetRow(child) > row));

            // On the question list, and with each question open, there is still exactly one,
            // and neither list — no card, no row — carries one of its own.
            Assert.Equal(WorldResearch.TabExplainer, only.Body);
            foreach (var question in WorldResearch.Questions)
            {
                Assert.True(research.Open(question));
                Assert.Same(only, Assert.Single(ExplainersOutsidePhrases(window)));
                Assert.Equal(WorldResearch.Text(question), only.Heading);
                Assert.Equal(WorldResearch.Explainer(question), only.Body);
                Assert.Empty(Explainers(research.Candidates));
                Assert.Empty(Explainers(research.Findings));
            }
            window.Close();
        }));

    // ── wording that needs no story ────────────────────────────────────────

    [Fact]
    public void a_response_title_names_the_clause_that_fires_it()
    {
        var onEntity = new ProseSite { Key = "k", Kind = ProseKind.Description, Owner = "o", OwnerName = "Mrs Kettle", Text = "t" };
        var onClause = onEntity with { Kind = ProseKind.Response, FiredBy = "on talking" };

        Assert.Equal("“kettle” in Mrs Kettle", WorldCandidates.Title("kettle", onEntity));
        Assert.Equal("“kettle” in Mrs Kettle · on talking", WorldCandidates.Title("kettle", onClause));
    }

    [Fact]
    public void an_ambiguous_row_names_every_thing_it_reaches()
    {
        var document = WorldIndexFixture.Document(
            ("incomplete", """
                { "counts": { "missingWord": 0, "ambiguous": 1, "noObject": 0, "undescribed": 0 },
                  "notThings": 0, "missingWord": [], "noObject": [], "undescribed": [], "edges": [],
                  "ambiguous": [ { "site": { "key": "hall.description", "kind": "description", "owner": "hall",
                                             "ownerName": "Hall", "firedBy": null,
                                             "span": { "line": 3, "column": 3, "endLine": 4, "endColumn": 9 },
                                             "text": "Two keys hang here." },
                                   "phrase": "key", "candidates": ["brass-key", "iron-key"], "matched": "key" } ] }
                """),
            ("roles", """{ "hall": "progression-info" }"""),
            ("declarations", """
                { "hall": { "name": "Hall", "span": null, "room": "hall", "scenery": false },
                  "brass-key": { "name": "brass key", "span": { "line": 9, "column": 1, "endLine": 9, "endColumn": 21 }, "room": "hall", "scenery": false },
                  "iron-key": { "name": "iron key", "span": null, "room": null, "scenery": false } }
                """));
        var row = Assert.Single(WorldCandidates.Rows(document, WorldFindingClass.Ambiguous));

        Assert.Equal("a player typing it is asked which one — brass key, iron key all answer to “key”", row.Detail);
        Assert.Equal("brass key", row.TargetName);
        Assert.Equal(9, row.Declaration!.Line);
        Assert.Equal(MentionRole.ProgressionInfo, row.Band);
        // The phrase sits in the Hall's own description, and a room is its own room.
        Assert.Equal(WorldNounGroup.RoomsAndScenery, row.Group);
    }

    [Fact]
    public void a_document_of_another_schema_is_refused_not_decoded()
    {
        Assert.Throws<WorldIndexSchemaException>(() => WorldIndexReader.Read("""{ "schema": "world-index/3", "incomplete": {} }"""));
        Assert.Throws<System.Text.Json.JsonException>(() =>
            WorldIndexReader.Read($$"""{ "schema": "{{WorldIndexSchema.Current}}" }"""));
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

    /// <summary>
    /// Yields to the UI thread until <paramref name="done"/> holds, for up to five seconds. A
    /// jump into the source reads the story from disk first, so it lands some turns of the
    /// dispatcher later; a fixed number of yields loses that race when the machine is busy.
    /// </summary>
    private static async Task Until(Func<bool> done)
    {
        for (var i = 0; i < 250 && !done(); i++)
        {
            await Settle();
            await Task.Delay(20);
        }
    }

    /// <summary>Opens Research's question 4 in a window and returns its list: the candidate list.</summary>
    private static WorldIncompleteView NounsList(ShellWindow window)
    {
        window.WorldResearch.Open(WorldQuestion.Nouns);
        return window.WorldResearch.Candidates;
    }

    /// <summary>A window with scratch lodge open and its real analysis loaded into the World views.</summary>
    private Task<ShellWindow> LodgeWindowAsync(string? story = null) => StoryWindowAsync(story ?? CopyStory("lodge"));

    /// <summary>A window with one scratch story open and its real analysis loaded into the World views.</summary>
    private async Task<ShellWindow> StoryWindowAsync(string story)
    {
        var window = new ShellWindow(new RecordingPaneDoor(), Path.Combine(_scratch, "app-data"), runStartup: false);
        window.Show();
        await window.OpenProjectAsync(StoryProject.Resolve(story)!);
        // Analysed after the open, not before it: opening gives a story with no IFID its
        // `ifid:` line, which moves every line below the header, and a card's place is a line.
        window.LoadWorldViews(await AnalyzeAsync(story));
        return window;
    }

    [Fact]
    public Task adding_a_word_writes_it_on_the_create_line_and_the_story_still_checks_clean() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var window = await LodgeWindowAsync();
            var view = NounsList(window);
            // Question 4's list holds the three classes read from prose; Undescribed is question 3.
            Assert.Equal(new[] { "Synonyms · 4", "Ambiguous · 0", "Not in the game · 32" }, view.ClassTitles);
            var study = WorldCandidates.Rows(view.Document!, WorldFindingClass.MissingWord).Single(r => r.Phrase == "small study");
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
            var view = NounsList(window);
            var roof = WorldCandidates.Rows(view.Document!, WorldFindingClass.NoObject).Single(r => r.Phrase == "tin roof");
            view.SelectClass(WorldFindingClass.NoObject);

            await view.PerformAsync(WorldCandidateOffer.DefineScenery, roof);
            await Settle();

            var text = window.Editor.Document.Text;
            Assert.Contains("create the tin roof\n  a thing, singular of tin ", text);
            Assert.Contains("  in the Porch\n", text);
            Assert.True(text.IndexOf("create the tin roof", StringComparison.Ordinal)
                        < text.IndexOf("create the Hall", StringComparison.Ordinal), "it sits beside the Porch, not at the end");
            Assert.Equal("gate-clean", window.BuildPill.Text);
            Assert.Contains("world: the declaration needs the language's form — Write `singular of tin ", window.BuildLog.Text);

            // Two undo steps (ADR-416 D7): the first takes back the fix, the second the declaration.
            window.UndoInEditor();
            Assert.Contains("create the tin roof\n  a thing, singular", window.Editor.Document.Text);
            Assert.DoesNotContain("singular of tin ", window.Editor.Document.Text);
            window.UndoInEditor();
            Assert.DoesNotContain("create the tin roof", window.Editor.Document.Text);
            window.RedoInEditor();
            window.RedoInEditor();
            Assert.Equal(text, window.Editor.Document.Text);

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
            var firstList = NounsList(first);
            firstList.SelectClass(WorldFindingClass.NoObject);
            var row = firstList.ListedRows[0];
            await firstList.PerformAsync(WorldCandidateOffer.Ignore, row);
            Assert.DoesNotContain(firstList.ListedRows, r => r.Phrase == row.Phrase);
            first.Close();

            var second = await LodgeWindowAsync(story);
            var view = NounsList(second);
            view.SelectClass(WorldFindingClass.NoObject);
            Assert.DoesNotContain(view.ListedRows, r => r.Phrase == row.Phrase);
            view.SelectShowing(WorldShowing.Ignored);
            // Dismissal is by phrase, story-wide: every passage naming it is dismissed with it.
            var named = view.Document!.Incomplete.NoObject.Count(f => f.Phrase == row.Phrase);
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
            var view = NounsList(window);
            var roof = WorldCandidates.Rows(view.Document!, WorldFindingClass.NoObject).Single(r => r.Phrase == "tin roof");

            await view.PerformAsync(WorldCandidateOffer.ShowPhrase, roof);
            await Settle();

            Assert.Equal("tin roof", window.Editor.SelectedText);
            window.Close();
        }));
}
