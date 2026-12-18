// The window's phrase rename in an `--app-exit-state` run (issue 961; ADR-415 criteria 21,
// 22 and 24): a phrase that a test card claims was emitted is renamed through
// RenamePhraseAsync with the real Testing page loaded, a card is recorded through the page,
// the rename is undone from the editor, and the phrase is then given a name the compiler
// refuses. After each step the editor's text, the source files on disk and the test tree on
// disk are read back.
//
// WHY IT EXISTS: the headless tests have no web engine, so PhraseRenameTests drives a
// scripted stand-in for the Testing page. This run is the one place the shell's request
// reaches the page's own `renameEmitted`, and the page's tree write and answer come back
// through the real door.
//
// ITS LINES ARE READ BY A SCRIPT. tools/ide/check-real-pages.sh passes a run only when the
// three "phrase rename:" lines below say what they should. Change the wording here and there
// together; the script's own test holds a log of each kind.
//
// Public interface: none; ProbePhraseRenameAsync is called by RunAppExitStateAsync.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using System.Text;
using PaneHost.Hosting;

namespace PaneHost.Shell;

public partial class ShellWindow
{
    /// <summary>A name Chord refuses where a `phrase` line names a phrase: `phrase present` is a channel push.</summary>
    private const string NameTheCompilerRefuses = "present";

    /// <summary>The command the probe types into the Testing page to record a card.</summary>
    private const string RecordedCardCommand = "inventory";

    /// <summary>
    /// The `--app-exit-state` probe for renaming a phrase with the real Testing page. It
    /// leaves the source as it found it. The tree is left holding the card it recorded, which
    /// the run's own restore of the tree takes away.
    /// </summary>
    /// <param name="project">The open story, built, with its Testing page loaded.</param>
    private async Task ProbePhraseRenameAsync(StoryProject project)
    {
        const string failed = "  phrase rename: FAILED — ";
        if (project.TestsTree is not { } tree)
        {
            _log.Line(failed + "the story has no test tree");
            return;
        }

        // The page refuses a rename while it is replaying a line, so it is left to go quiet first.
        RightTabs.ActiveIndex = (int)RightTab.Tests;
        await ShowRightTabAsync(RightTab.Tests);
        await SettledCountAsync("turnEvents", TimeSpan.FromSeconds(20));
        if (!await CheckedPhrasesAsync() || _irTree.Display.Stale || Phrases is not { } book)
        {
            _log.Line(failed + "the story does not check clean");
            return;
        }

        var treeBefore = TreeTexts(tree);
        var row = book.Declared.FirstOrDefault(r => r.Entry.NameSpan is not null && ClaimCount(treeBefore, Claims(book, r.Key)) > 0);
        if (row is null)
        {
            _log.Line(failed + "no test card claims `emitted` for a phrase of this story");
            return;
        }
        var from = row.Key;
        var taken = PhraseSourceEdit.TakenNames(book);
        var to = from + "-renamed";
        while (taken.Contains(to)) to += "x";
        var claimsFrom = Claims(book, from);
        var claimsTo = claimsFrom.Select(claim => claim[..^(from.Length + 1)] + to + "\"").ToList();
        var places = PhraseSourceEdit.RenameSites(book, from).Count;
        var changedFile = PhrasePath(project, PhraseSourceEdit.RenameSites(book, from)[0].Span.File);
        var sources = FilesOf(project).Read().Select(file => file.Path).ToList();
        var diskBefore = sources.ToDictionary(path => path, File.ReadAllBytes, StringComparer.Ordinal);
        var editorBefore = EditorTexts(sources);
        var claimed = ClaimCount(treeBefore, claimsFrom);
        bool SourcesOnDiskUnchanged() => sources.All(path => File.Exists(path) && File.ReadAllBytes(path).AsSpan().SequenceEqual(diskBefore[path]));
        // The page writes the tree from the claims it holds. So a tree put back on disk by a
        // page that was never loaded again is a page that holds the claims as they were.
        var loadedAs = _testingLoad?.LoadId;
        bool SamePage() => loadedAs is not null && _testingLoad?.LoadId == loadedAs;

        // 1. The rename. The page posts its tree write before its answer, so the claims must
        // already be renamed on disk when the answer reaches this window.
        bool? renamedOnDiskAtAnswer = null;
        void Watch(object? sender, PaneMessage message)
        {
            if (renamedOnDiskAtAnswer is null && message.Handler == "testingSurface" && ReferenceEquals(message.View, TestingWeb)
                && TestingSurfacePosts.ReadRenamed(message.Body) is { Cards: not null })
                renamedOnDiskAtAnswer = ClaimCount(TreeTexts(tree), claimsTo) == claimed;
        }
        _door.MessageReceived += Watch;
        bool went;
        int tries;
        try
        {
            (went, tries) = await RenameWhenThePageIsFreeAsync(row, to);
        }
        finally
        {
            _door.MessageReceived -= Watch;
        }
        var treeRenamed = TreeTexts(tree);
        var inEditor = Phrases is { } renamedBook
            && renamedBook.Declared.Any(r => r.Key == to)
            && PhraseSourceEdit.RenameSites(renamedBook, from).Count == 0
            && PhraseSourceEdit.RenameSites(renamedBook, to).Count == places;
        _log.Line($"  phrase rename: {from} → {to}: went through={went} on try {tries}; {places} place(s) renamed in the editor={inEditor}, "
                  + $"source files on disk unchanged={SourcesOnDiskUnchanged()}; {claimed} claim(s) on disk, "
                  + $"renamed={ClaimCount(treeRenamed, claimsFrom) == 0 && ClaimCount(treeRenamed, claimsTo) == claimed}, "
                  + $"renamed when the page answered={renamedOnDiskAtAnswer == true}, "
                  + $"nothing else in the tree changed={SameTree(Swapped(treeRenamed, claimsTo, claimsFrom), treeBefore)}");
        if (!went) return;

        // 2. A card recorded through the page after the rename, then one undo from the editor.
        // The undo renames back in the rename's own cards, so the recorded card must not move.
        await EvaluateAsync(TestingWeb,
            "window.__sharpeeHost({type:'type',command:" + System.Text.Json.JsonSerializer.Serialize(RecordedCardCommand) + "})");
        var recorded = await WaitForAsync(() => !SameTree(TreeTexts(tree), treeRenamed), TimeSpan.FromSeconds(20));
        await SettledCountAsync("turnEvents", TimeSpan.FromSeconds(15));
        var treeWithCard = TreeTexts(tree);

        await OpenAsync(changedFile);
        UndoInEditor();
        await PhraseRenameSettledAsync();
        await EditCheckSettledAsync();
        var treeUndone = TreeTexts(tree);
        var backInEditor = !_irTree.Display.Stale && Phrases is { } undoneBook
            && PhraseSourceEdit.RenameSites(undoneBook, to).Count == 0
            && PhraseSourceEdit.RenameSites(undoneBook, from).Count == places
            && SameTexts(EditorTexts(sources), editorBefore);
        _log.Line($"  phrase rename: a card recorded through the page after it={recorded}; one undo: the editor as before the rename={backInEditor}, "
                  + $"claims on disk back={ClaimCount(treeUndone, claimsTo) == 0 && ClaimCount(treeUndone, claimsFrom) == claimed}, "
                  + $"the recorded card and the rest of the tree as they were={SameTree(treeUndone, Swapped(treeWithCard, claimsTo, claimsFrom))}, "
                  + $"source files on disk unchanged={SourcesOnDiskUnchanged()}, the Testing page not loaded again={SamePage()}");

        // 3. A name the compiler refuses where the phrase is used: everything goes back, and
        // the grid shows the compiler's own message.
        if (Phrases?.Declared.FirstOrDefault(r => r.Key == from) is not { } again)
        {
            _log.Line(failed + $"{from} is not in the story after the undo");
            return;
        }
        var (refusedWent, _) = await RenameWhenThePageIsFreeAsync(again, NameTheCompilerRefuses);
        await EditCheckSettledAsync();
        var notice = PhrasesPane.Notice ?? string.Empty;
        _log.Line($"  phrase rename: to \"{NameTheCompilerRefuses}\", a name the compiler refuses: refused={!refusedWent}, "
                  + $"the editor as before={SameTexts(EditorTexts(sources), editorBefore)}, "
                  + $"the tree as before={SameTree(TreeTexts(tree), treeUndone)}, "
                  + $"source files on disk unchanged={SourcesOnDiskUnchanged()}, story checks clean={!_irTree.Display.Stale}, "
                  + $"the Testing page not loaded again={SamePage()}; the grid says \"{notice}\"");
    }

    /// <summary>
    /// Asks for a rename as the grid does, again while the Testing page says it is busy: it
    /// refuses while its driver replays a line, and a refusal takes the source change back.
    /// </summary>
    /// <returns>Whether the rename went through, and on which try.</returns>
    private async Task<(bool Went, int Tries)> RenameWhenThePageIsFreeAsync(PhraseRow row, string typed)
    {
        for (var attempt = 1; ; attempt++)
        {
            var went = await RenamePhraseAsync(PhrasesPane, row, typed);
            var busy = !went && (PhrasesPane.Notice ?? string.Empty).StartsWith("The Tests tab is busy", StringComparison.Ordinal);
            if (!busy || attempt == 60) return (went, attempt);
            await Task.Delay(500);
        }
    }

    /// <summary>The claims that name a phrase, as the tree's files write them: bare, and with each thing that has its own text in front.</summary>
    private static IReadOnlyList<string> Claims(PhraseBook book, string name) =>
        new[] { name }.Concat(PhraseSourceEdit.ThingsWithOwnText(book, name).Select(thing => $"{thing}.{name}"))
            .Select(id => $"\"emitted {id}\"")
            .ToList();

    /// <summary>Each tree file's text, by name.</summary>
    private static IReadOnlyDictionary<string, string> TreeTexts(string directory) =>
        TestingSurfacePosts.SnapshotTree(directory).ToDictionary(pair => pair.Key, pair => Encoding.UTF8.GetString(pair.Value), StringComparer.Ordinal);

    /// <summary>How many times any of the claims is written in the tree.</summary>
    private static int ClaimCount(IReadOnlyDictionary<string, string> tree, IReadOnlyList<string> claims)
    {
        var count = 0;
        foreach (var text in tree.Values)
        {
            foreach (var claim in claims)
            {
                for (var at = text.IndexOf(claim, StringComparison.Ordinal); at >= 0; at = text.IndexOf(claim, at + claim.Length, StringComparison.Ordinal))
                    count++;
            }
        }
        return count;
    }

    /// <summary>The tree with each of one list's claims written as the claim at the same place in the other list.</summary>
    private static IReadOnlyDictionary<string, string> Swapped(
        IReadOnlyDictionary<string, string> tree, IReadOnlyList<string> written, IReadOnlyList<string> instead) =>
        tree.ToDictionary(pair => pair.Key, pair =>
        {
            var text = pair.Value;
            for (var i = 0; i < written.Count; i++) text = text.Replace(written[i], instead[i], StringComparison.Ordinal);
            return text;
        }, StringComparer.Ordinal);

    private static bool SameTree(IReadOnlyDictionary<string, string> one, IReadOnlyDictionary<string, string> other) =>
        one.Count == other.Count && one.All(pair => other.TryGetValue(pair.Key, out var text) && string.Equals(text, pair.Value, StringComparison.Ordinal));

    /// <summary>Each source file's text as the editor holds it, or as the disk does when it is not open.</summary>
    private IReadOnlyList<string> EditorTexts(IReadOnlyList<string> sources) =>
        sources.Select(path => DocumentAt(path)?.Document.Text ?? File.ReadAllText(path)).ToList();

    private static bool SameTexts(IReadOnlyList<string> one, IReadOnlyList<string> other) => one.SequenceEqual(other, StringComparer.Ordinal);
}
