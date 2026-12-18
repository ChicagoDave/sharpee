// Tests for the host's reading of the surface's `openSource` post (GH #524 Phase 2): a
// well-formed request yields its file and line, the story-file case is a null file, and
// every other post on the channel — the run request, a document, view state, garbage —
// is "not this" rather than an exception.
//
// STUB JUSTIFICATION (rule 13a). The reveal itself (ShellWindow.RevealAsync) needs a
// constructed Avalonia editor and a UI thread, so what is tested here is the reader the
// shell routes through. The REAL-PATH TEST that backs it is the shell's `--app-exit-state`
// run: after the real Run button's real CLI run settles, it clicks the first `.ts-src`
// span link in the run column, whose post travels the real webview → OnPaneMessage → this
// reader → RevealAsync, and logs the editor's caret line against the line the link named
// (`span click: … (revealed)` in shell-log.txt).
//
// A lens card's phrase (ADR-408 D9, AC-3, AC-6): the range is read off the page's exact post,
// and PhraseSelection is run against the real test-stories/scullery/scullery.story text, where
// it selects "whetstone". The two-line Editor.Select call in ShellWindow.RevealAsync that
// applies that selection is NOT under test: PaneHost.Tests has no headless Avalonia, and the
// `--app-exit-state` run clicks a claims span link, not a lens card.
//
// A lens card's edit (ADR-409 D7.4): ShellWindow.ApplyLensFixAsync is ResolvePostedFile, then
// OpenAsync, then ComposeProblems.ApplyFix, then a check. The resolver is tested here; ApplyFix is
// tested on the real insert-shaped and replace-shaped edits in ComposeProblemsTests. OpenAsync and
// the check need the constructed shell (no headless Avalonia), so the route from post to document
// is NOT under test in this head; AC-12's real path is the Swift head's scullery test and the
// surface's lens-real-path.test.ts.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using PaneHost.Hosting;
using PaneHost.Shell;

namespace PaneHost.Tests;

public sealed class TestingSurfacePostsTests
{
    // A lens card's edit (ADR-409 D7.4), exactly as the page posts it: devkit's placed fix for
    // scullery's `mice` finding. The shell applies it through ComposeProblems.ApplyFix, which
    // ComposeProblemsTests covers; the AC-12 real path (edit applied, lens re-run, finding gone)
    // is the surface's lens-real-path.test.ts.
    private const string MiceFix =
        "{\"applyFix\":{\"label\":\"Write `singular of mice`\",\"edits\":[{\"span\":{\"line\":45,\"column\":12,\"endLine\":45,\"endColumn\":20},\"text\":\"singular of mice\"}]}}";

    [Fact]
    public void ReadsALensCardsEditForTheStoryFile()
    {
        var request = TestingSurfacePosts.ReadApplyFix(MiceFix);

        Assert.NotNull(request);
        Assert.Null(request!.File);
        Assert.Equal("Write `singular of mice`", request.Fix.Label);
        var edit = Assert.Single(request.Fix.Edits);
        Assert.Equal(45, edit.Span.Line);
        Assert.Equal(12, edit.Span.Column);
        Assert.Equal(20, edit.Span.EndColumn);
        Assert.Equal("singular of mice", edit.Text);
    }

    [Fact]
    public void ALensCardsEditKeepsTheFileItsSpansName()
    {
        var request = TestingSurfacePosts.ReadApplyFix(
            "{\"applyFix\":{\"label\":\"Add `bunch` to aka\",\"edits\":[{\"span\":{\"file\":\"larder.chord\",\"line\":5,\"column\":30,\"endLine\":5,\"endColumn\":30},\"text\":\", bunch\"}]}}");

        Assert.NotNull(request);
        Assert.Equal("larder.chord", request!.File);
    }

    [Fact]
    public void APostedFileResolvesAgainstTheStoryFolder()
    {
        var story = Path.Combine("/stories", "scullery", "scullery.story");
        var folder = Path.Combine("/stories", "scullery");
        Assert.Equal(story, TestingSurfacePosts.ResolvePostedFile(null, story, folder));
        Assert.Equal(Path.Combine(folder, "larder.chord"), TestingSurfacePosts.ResolvePostedFile("larder.chord", story, folder));
        Assert.Equal("/elsewhere/pier.chord", TestingSurfacePosts.ResolvePostedFile("/elsewhere/pier.chord", story, folder));
    }

    [Theory]
    [InlineData("{\"applyFix\":{\"label\":\"x\",\"edits\":[]}}")]
    [InlineData("{\"applyFix\":{\"label\":\"x\",\"edits\":[{\"span\":{\"file\":\"a.chord\",\"line\":1,\"column\":1,\"endLine\":1,\"endColumn\":2},\"text\":\"a\"},{\"span\":{\"file\":\"b.chord\",\"line\":1,\"column\":1,\"endLine\":1,\"endColumn\":2},\"text\":\"b\"}]}}")]
    [InlineData("{\"applyFix\":{\"edits\":[]}}")]
    [InlineData("{\"openSource\":{\"file\":null,\"line\":3}}")]
    [InlineData("{\"run\":true}")]
    [InlineData("not json at all")]
    public void AnythingButOneFilesEditIsNotAFix(string body)
    {
        Assert.Null(TestingSurfacePosts.ReadApplyFix(body));
    }

    [Fact]
    public void ReadsAFileAndLine()
    {
        var request = TestingSurfacePosts.ReadOpenSource("{\"openSource\":{\"file\":\"npcs/tobias.chord\",\"line\":709}}");

        Assert.NotNull(request);
        Assert.Equal("npcs/tobias.chord", request!.Value.File);
        Assert.Equal(709, request.Value.Line);
    }

    [Fact]
    public void ANullFileIsTheStoryFile()
    {
        var request = TestingSurfacePosts.ReadOpenSource("{\"openSource\":{\"file\":null,\"line\":636}}");

        Assert.NotNull(request);
        Assert.Null(request!.Value.File);
        Assert.Equal(636, request.Value.Line);
    }

    [Theory]
    [InlineData("{\"run\":true}")]
    [InlineData("{\"document\":{\"text\":\"{}\"}}")]
    [InlineData("{\"state\":{\"active\":0}}")]
    [InlineData("{\"openSource\":{\"file\":\"a.chord\"}}")]
    [InlineData("{\"openSource\":{\"file\":\"a.chord\",\"line\":0}}")]
    [InlineData("{\"openSource\":{\"file\":\"a.chord\",\"line\":\"7\"}}")]
    [InlineData("not json at all")]
    [InlineData("")]
    public void EveryOtherPostIsNotThis(string body)
    {
        Assert.Null(TestingSurfacePosts.ReadOpenSource(body));
    }

    // ── the lock gesture (ADR-367 D7): the page's `sharpee claim` arguments ──

    [Fact]
    public void ReadsALockRequestsArgumentsVerbatim()
    {
        var args = TestingSurfacePosts.ReadLock(
            "{\"lock\":{\"args\":[\"claim\",\"mainline\",\"the player is in the Landing\",\"--at\",\"2\",\"--json\",\"--propose\"]}}");

        Assert.NotNull(args);
        Assert.Equal(new[] { "claim", "mainline", "the player is in the Landing", "--at", "2", "--json", "--propose" }, args!);
    }

    [Theory]
    [InlineData("{\"run\":true}")]
    [InlineData("{\"lock\":{}}")]
    [InlineData("{\"lock\":{\"args\":[]}}")]
    [InlineData("{\"lock\":{\"args\":[\"test\",\"--tree\"]}}")]
    [InlineData("{\"lock\":{\"args\":[\"claim\",7]}}")]
    [InlineData("{\"lock\":{\"args\":\"claim mainline\"}}")]
    [InlineData("not json at all")]
    public void ALockPostMustCarryAClaimArgumentListOfStrings(string body)
    {
        Assert.Null(TestingSurfacePosts.ReadLock(body));
    }

    // ── a lens card's phrase (ADR-408 D9): the range read, and placed in real source ──

    /// <summary>The whetstone card's post, exactly as the page's real-path case asserts it
    /// (tools/ide/web/testing-surface/tests/lens-real-path.test.ts).</summary>
    private const string WhetstonePost = "{\"openSource\":{\"file\":null,\"line\":19,\"column\":3,\"length\":9}}";

    private static string SculleryText() => File.ReadAllText(
        Path.Combine(RepoPaths.RepoRoot, "test-stories", "scullery", "scullery.story"));

    [Fact]
    public void TheWhetstoneCardsPostReadsToItsRange()
    {
        var request = TestingSurfacePosts.ReadOpenSource(WhetstonePost);

        Assert.NotNull(request);
        Assert.Null(request!.Value.File);
        Assert.Equal(19, request.Value.Line);
        Assert.Equal(new SourcePhrase(3, 9), request.Value.Phrase);
    }

    [Fact]
    public void OnScullerysRealSourceTheRangeSelectsWhetstone()
    {
        var text = SculleryText();
        var request = TestingSurfacePosts.ReadOpenSource(WhetstonePost)!.Value;

        var selection = TestingSurfacePosts.PhraseSelection(text, request.Line, request.Phrase!.Value);

        Assert.NotNull(selection);
        Assert.Equal("whetstone", text.Substring(selection!.Value.Offset, selection.Value.Length));
    }

    [Theory]
    [InlineData("{\"openSource\":{\"file\":null,\"line\":19}}")]
    [InlineData("{\"openSource\":{\"file\":null,\"line\":19,\"column\":3}}")]
    [InlineData("{\"openSource\":{\"file\":null,\"line\":19,\"length\":9}}")]
    [InlineData("{\"openSource\":{\"file\":null,\"line\":19,\"column\":0,\"length\":9}}")]
    [InlineData("{\"openSource\":{\"file\":null,\"line\":19,\"column\":3,\"length\":0}}")]
    [InlineData("{\"openSource\":{\"file\":null,\"line\":19,\"column\":\"3\",\"length\":9}}")]
    [InlineData("{\"openSource\":{\"file\":null,\"line\":19,\"column\":3,\"length\":null}}")]
    public void ALineOnlyOrMalformedRangeReadsAsTheLineAlone(string body)
    {
        var request = TestingSurfacePosts.ReadOpenSource(body);

        Assert.NotNull(request);
        Assert.Null(request!.Value.File);
        Assert.Equal(19, request.Value.Line);
        Assert.Null(request.Value.Phrase);
    }

    [Theory]
    [InlineData(9999, 3, 9)]   // the line is past the text
    [InlineData(19, 200, 1)]   // the column is past the line's end
    [InlineData(1, 1, 999999)] // the phrase runs past the text's end
    public void ARangeThatNoLongerFitsPlacesNothing(int line, int column, int length)
    {
        Assert.Null(TestingSurfacePosts.PhraseSelection(SculleryText(), line, new SourcePhrase(column, length)));
    }

    [Fact]
    public void AWrappedPhraseCountsItsLineBreak()
    {
        // The phrase starts on line 1 and ends on line 2; its length counts the break between them.
        const string text = "  a whet\nstone lies here\n";

        var selection = TestingSurfacePosts.PhraseSelection(text, 1, new SourcePhrase(5, 10));

        Assert.NotNull(selection);
        Assert.Equal("whet\nstone", text.Substring(selection!.Value.Offset, selection.Value.Length));
    }

    // ── the tree write (ADR-355): only the files a change touched ──

    [Fact]
    public void ReadsATreeWritesFilesAndRemovals()
    {
        var write = TestingSurfacePosts.ReadTreeWrite(
            "{\"tree\":{\"written\":{\"abcd1234.json\":\"{}\\n\"},\"removed\":[\"gone0001.json\"]}}");

        Assert.NotNull(write);
        Assert.Equal("{}\n", write!.Written["abcd1234.json"]);
        Assert.Equal(new[] { "gone0001.json" }, write.Removed);
    }

    [Theory]
    [InlineData("../escape.json")]
    [InlineData("nested/segment.json")]
    [InlineData("back\\slash.json")]
    [InlineData(".hidden.json")]
    [InlineData("notes.txt")]
    [InlineData("")]
    public void ANameOutsideTheTreeIsDropped(string name)
    {
        Assert.False(TestingSurfacePosts.IsTreeFileName(name));
        var body = "{\"tree\":{\"written\":{" + System.Text.Json.JsonSerializer.Serialize(name) + ":\"x\"},\"removed\":["
                   + System.Text.Json.JsonSerializer.Serialize(name) + "]}}";
        var write = TestingSurfacePosts.ReadTreeWrite(body)!;
        Assert.Empty(write.Written);
        Assert.Empty(write.Removed);
    }

    [Theory]
    [InlineData("{\"run\":true}")]
    [InlineData("{\"state\":{\"active\":\"abcd1234\"}}")]
    [InlineData("not json {{{")]
    public void APostThatIsNotATreeWriteIsNotThis(string body)
    {
        Assert.Null(TestingSurfacePosts.ReadTreeWrite(body));
    }

    // ── the answer to a rename of a phrase in the claims (ADR-415 D6; issue 960) ──

    [Fact]
    public void ReadsTheCardsARenameChangedAndTheRequestsId()
    {
        var renamed = TestingSurfacePosts.ReadRenamed("{\"renamed\":{\"cards\":[\"staturn2\",\"staturn3\"],\"id\":\"rename-4\"}}");

        Assert.NotNull(renamed);
        Assert.Equal(new[] { "staturn2", "staturn3" }, renamed!.Cards);
        Assert.Null(renamed.Refused);
        Assert.Equal("rename-4", renamed.Id);
    }

    [Fact]
    public void ARenameThatChangedNoCardReadsAsAnEmptyListNotAsARefusal()
    {
        var renamed = TestingSurfacePosts.ReadRenamed("{\"renamed\":{\"cards\":[]}}");

        Assert.NotNull(renamed);
        Assert.Empty(renamed!.Cards!);
        Assert.Null(renamed.Refused);
        Assert.Null(renamed.Id);
    }

    [Theory]
    [InlineData("busy")]
    [InlineData("locked")]
    [InlineData("malformed")]
    public void ReadsWhyThePageRefusedWithNoCards(string word)
    {
        var renamed = TestingSurfacePosts.ReadRenamed("{\"renamed\":{\"refused\":\"" + word + "\",\"id\":\"rename-9\"}}");

        Assert.NotNull(renamed);
        Assert.Null(renamed!.Cards);
        Assert.Equal(word, renamed.Refused);
        Assert.Equal("rename-9", renamed.Id);
    }

    [Fact]
    public void AnIdThatIsNotTextIsReadAsNoId()
    {
        var renamed = TestingSurfacePosts.ReadRenamed("{\"renamed\":{\"cards\":[\"staturn2\"],\"id\":7}}");

        Assert.NotNull(renamed);
        Assert.Equal(new[] { "staturn2" }, renamed!.Cards);
        Assert.Null(renamed.Id);
    }

    [Theory]
    [InlineData("{\"renamed\":{}}")]
    [InlineData("{\"renamed\":{\"id\":\"rename-1\"}}")]
    [InlineData("{\"renamed\":{\"cards\":\"staturn2\"}}")]
    [InlineData("{\"renamed\":{\"cards\":[\"staturn2\",3]}}")]
    [InlineData("{\"renamed\":{\"refused\":true}}")]
    [InlineData("{\"renamed\":[\"staturn2\"]}")]
    public void ARenamedPostWithNeitherAListOfCardIdsNorAReasonIsNotAnAnswer(string body)
    {
        Assert.Null(TestingSurfacePosts.ReadRenamed(body));
    }

    [Theory]
    [InlineData("{\"run\":true}")]
    [InlineData("{\"tree\":{\"written\":{},\"removed\":[]}}")]
    [InlineData("{\"cards\":[\"staturn2\"]}")]
    [InlineData("not json {{{")]
    public void APostThatIsNotARenamedAnswerIsNotThis(string body)
    {
        Assert.Null(TestingSurfacePosts.ReadRenamed(body));
    }

    [Fact]
    public void ApplyingAWriteChangesOnlyTheNamedFiles()
    {
        var directory = Path.Combine(Path.GetTempPath(), "tree-write-" + Guid.NewGuid().ToString("N"), "mini.tests");
        try
        {
            Directory.CreateDirectory(directory);
            File.WriteAllText(Path.Combine(directory, "manifest.json"), "{\"seed\": 42}\n");
            File.WriteAllText(Path.Combine(directory, "keep0001.json"), "kept\n");
            File.WriteAllText(Path.Combine(directory, "gone0001.json"), "doomed\n");
            var outside = Path.Combine(Path.GetDirectoryName(directory)!, "escape.json");

            var write = TestingSurfacePosts.ReadTreeWrite(
                "{\"tree\":{\"written\":{\"new00001.json\":\"fresh\\n\",\"../escape.json\":\"no\"},\"removed\":[\"gone0001.json\"]}}")!;
            TestingSurfacePosts.ApplyTreeWrite(directory, write);

            Assert.Equal("fresh\n", File.ReadAllText(Path.Combine(directory, "new00001.json")));
            Assert.False(File.Exists(Path.Combine(directory, "gone0001.json")));
            Assert.Equal("kept\n", File.ReadAllText(Path.Combine(directory, "keep0001.json")));
            Assert.Equal("{\"seed\": 42}\n", File.ReadAllText(Path.Combine(directory, "manifest.json")));
            Assert.False(File.Exists(outside));
            // No BOM: the tree is JSON two readers re-parse.
            Assert.Equal((byte)'f', File.ReadAllBytes(Path.Combine(directory, "new00001.json"))[0]);
        }
        finally
        {
            Directory.Delete(Path.GetDirectoryName(directory)!, recursive: true);
        }
    }

    [Fact]
    public void ApplyingAWriteIgnoresNamesThatAreNotTreeFilesEvenWhenHandedThemDirectly()
    {
        // ReadTreeWrite already drops these; ApplyTreeWrite guards again, so a write built
        // any other way cannot land a non-tree file or reach outside the directory.
        var parent = Path.Combine(Path.GetTempPath(), "tree-write-" + Guid.NewGuid().ToString("N"));
        var directory = Path.Combine(parent, "mini.tests");
        try
        {
            Directory.CreateDirectory(directory);
            var sibling = Path.Combine(parent, "manifest.json");
            File.WriteAllText(sibling, "outside\n");

            var write = new TreeWrite(
                new Dictionary<string, string> { ["notes.txt"] = "no", ["seg00001.json"] = "yes\n" },
                new[] { "../manifest.json" });
            TestingSurfacePosts.ApplyTreeWrite(directory, write);

            Assert.False(File.Exists(Path.Combine(directory, "notes.txt")));
            Assert.Equal("yes\n", File.ReadAllText(Path.Combine(directory, "seg00001.json")));
            Assert.Equal("outside\n", File.ReadAllText(sibling));
        }
        finally
        {
            Directory.Delete(parent, recursive: true);
        }
    }

    [Fact]
    public void ApplyingAWriteCreatesAMissingTreeDirectory()
    {
        var parent = Path.Combine(Path.GetTempPath(), "tree-write-" + Guid.NewGuid().ToString("N"));
        var directory = Path.Combine(parent, "fresh.tests");
        try
        {
            var write = TestingSurfacePosts.ReadTreeWrite("{\"tree\":{\"written\":{\"manifest.json\":\"{}\\n\"},\"removed\":[]}}")!;
            TestingSurfacePosts.ApplyTreeWrite(directory, write);
            Assert.Equal("{}\n", File.ReadAllText(Path.Combine(directory, "manifest.json")));
        }
        finally
        {
            if (Directory.Exists(parent)) Directory.Delete(parent, recursive: true);
        }
    }

    [Fact]
    public void RestoringATreePutsBackChangedFilesAndRemovesTheOnesAWriteAdded()
    {
        // The exit-state driver's case: the surface rewrites a segment with the driver's
        // own typed card and adds a file; the tree must come back byte for byte.
        var parent = Path.Combine(Path.GetTempPath(), "tree-restore-" + Guid.NewGuid().ToString("N"));
        var directory = Path.Combine(parent, "mini.tests");
        try
        {
            Directory.CreateDirectory(directory);
            File.WriteAllText(Path.Combine(directory, "manifest.json"), "{\"seed\": 42}\n");
            File.WriteAllText(Path.Combine(directory, "main0001.json"), "eleven cards\n");
            File.WriteAllText(Path.Combine(directory, "gone0001.json"), "authored\n");
            File.WriteAllText(Path.Combine(directory, "notes.txt"), "not a tree file\n");
            var snapshot = TestingSurfacePosts.SnapshotTree(directory);
            Assert.Equal(new[] { "gone0001.json", "main0001.json", "manifest.json" }, snapshot.Keys.Order());

            TestingSurfacePosts.ApplyTreeWrite(directory, new TreeWrite(
                new Dictionary<string, string> { ["main0001.json"] = "twelve cards\n", ["new00001.json"] = "added\n" },
                new[] { "gone0001.json" }));
            File.WriteAllText(Path.Combine(directory, "notes.txt"), "edited meanwhile\n");
            Assert.Equal("twelve cards\n", File.ReadAllText(Path.Combine(directory, "main0001.json")));

            var restore = TestingSurfacePosts.RestoreTree(directory, snapshot);

            Assert.Equal(new TreeRestore(Rewritten: 2, Removed: 1), restore);
            Assert.Equal("eleven cards\n", File.ReadAllText(Path.Combine(directory, "main0001.json")));
            Assert.Equal("authored\n", File.ReadAllText(Path.Combine(directory, "gone0001.json")));
            Assert.Equal("{\"seed\": 42}\n", File.ReadAllText(Path.Combine(directory, "manifest.json")));
            Assert.False(File.Exists(Path.Combine(directory, "new00001.json")));
            // Not a tree file: neither snapshotted nor put back.
            Assert.Equal("edited meanwhile\n", File.ReadAllText(Path.Combine(directory, "notes.txt")));

            // Nothing left to do the second time.
            Assert.Equal(new TreeRestore(0, 0), TestingSurfacePosts.RestoreTree(directory, snapshot));
        }
        finally
        {
            Directory.Delete(parent, recursive: true);
        }
    }

    [Fact]
    public void RestoringAStoryThatArrivedWithNoTreeRemovesWhatTheRunWrote()
    {
        var parent = Path.Combine(Path.GetTempPath(), "tree-restore-" + Guid.NewGuid().ToString("N"));
        var directory = Path.Combine(parent, "fresh.tests");
        try
        {
            var snapshot = TestingSurfacePosts.SnapshotTree(directory);
            Assert.Empty(snapshot);

            TestingSurfacePosts.ApplyTreeWrite(directory, new TreeWrite(
                new Dictionary<string, string> { ["manifest.json"] = "{}\n" }, Array.Empty<string>()));
            Assert.True(File.Exists(Path.Combine(directory, "manifest.json")));

            Assert.Equal(new TreeRestore(0, 1), TestingSurfacePosts.RestoreTree(directory, snapshot));
            Assert.False(File.Exists(Path.Combine(directory, "manifest.json")));
        }
        finally
        {
            if (Directory.Exists(parent)) Directory.Delete(parent, recursive: true);
        }
    }
}
