// The window's half of renaming a phrase (issue 932; ADR-415 D4, D6). A rename is all or
// nothing, in this order:
//
//   1. It is refused unless the story checks clean as the editor holds it.
//   2. It is refused when the story has a test tree and the Testing page is not loaded,
//      because the page is what renames the tree's claims.
//   3. It is refused when the new name is taken or cannot be a name (PhraseSourceEdit).
//   4. The source change lands as one transaction in every file, or in none.
//   5. The Testing page renames the tree's `emitted` claims. If it cannot, the transaction
//      is taken back.
//   6. The story is checked again. If that check is not clean, or does not show the phrase
//      under its new name everywhere it was, the transaction is taken back, the page
//      renames the claims back in the cards it changed, and the compiler's message is shown.
//
// Nothing is saved. An undo or a redo of the rename from the editor moves the source through
// the story's files, and the page then renames the claims the same way in the same cards. If
// the page cannot, the source is put back where it was, so the two still agree.
//
// A refusal is shown in the grid as D-10 says (PhraseGridView.RenameRefused).
//
// Public interface (internal, the route tests' seam): RenamePhraseAsync, ClaimsRenameWait,
// PhraseRenameSettledAsync.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using System.Runtime.CompilerServices;
using System.Text.Json;
using PaneHost.Protocol;

namespace PaneHost.Shell;

public partial class ShellWindow
{
    /// <summary>What a landed rename changed in the test tree, kept so its undo and redo can follow.</summary>
    /// <param name="From">The name before.</param>
    /// <param name="To">The name after.</param>
    /// <param name="Things">The things with their own text under the name, as a claim writes them.</param>
    /// <param name="Cards">The ids of the test cards whose claims the rename changed.</param>
    /// <param name="Project">The story it was made in.</param>
    private sealed record PhraseRename(
        string From, string To, IReadOnlyList<string> Things, IReadOnlyList<string> Cards, StoryProject Project);

    /// <summary>Each rename that went through, by its transaction; an entry goes when its transaction does.</summary>
    private readonly ConditionalWeakTable<SourceTransaction, PhraseRename> _phraseRenames = new();

    /// <summary>The page's answer to the rename now being asked of it, when one is.</summary>
    private TaskCompletionSource<RenamedPost>? _claimsRenamed;

    /// <summary>True from a rename's start to its end, so two cannot run at once.</summary>
    private bool _phraseRenameInHand;

    /// <summary>The claims following the latest undo or redo of a rename; complete when none is.</summary>
    private Task _phraseRenameFollow = Task.CompletedTask;

    /// <summary>How long the Testing page is given to answer a rename. The route tests shorten it.</summary>
    internal TimeSpan ClaimsRenameWait { get; set; } = TimeSpan.FromSeconds(10);

    /// <summary>Waits until the test claims have followed the latest undo or redo of a rename.</summary>
    internal Task PhraseRenameSettledAsync() => _phraseRenameFollow;

    /// <summary>Renames a phrase everywhere, the story's test claims included, or changes nothing.</summary>
    /// <param name="grid">The grid the name was typed in, which shows a refusal.</param>
    /// <param name="row">The phrase.</param>
    /// <param name="typed">The new name.</param>
    /// <returns>True when the story holds the phrase under the new name.</returns>
    internal async Task<bool> RenamePhraseAsync(PhraseGridView grid, PhraseRow row, string typed)
    {
        void Refuse(string why) => grid.RenameRefused(row.Key, typed, why);

        if (_phraseRenameInHand)
        {
            Refuse("Another rename is still going. Try again in a moment.");
            return false;
        }
        _phraseRenameInHand = true;
        try
        {
            if (!await CheckedPhrasesAsync() || _irTree.Display.Stale || _project is not { } project)
            {
                Refuse(FixErrorsFirst);
                return false;
            }
            var book = Phrases!;
            var current = book.Declared.FirstOrDefault(r => r.Key == row.Key);
            if (current is null)
            {
                Refuse($"{row.Key} is no longer in the story.");
                return false;
            }
            var from = current.Entry.Name ?? current.Key;

            var hasTree = project.TestsTree is not null;
            if (hasTree && !TestingPageLoadedFor(project))
            {
                Refuse("Build your story first, so its tests are renamed too.");
                return false;
            }

            var edit = PhraseSourceEdit.Rename(book, current, typed, PhraseSourceOf);
            if (edit.Refusal is { } refusal)
            {
                Refuse(refusal);
                return false;
            }
            if (edit.Transaction is not { } transaction) return true;

            var files = FilesOf(project);
            if (Land(transaction) is TransactionResult.Refused moved)
            {
                Refuse($"{Path.GetFileName(moved.File)} {moved.Reason}, so nothing was changed.");
                return false;
            }
            ClosePhraseCard();

            var things = PhraseSourceEdit.ThingsWithOwnText(book, from);
            IReadOnlyList<string> cards = Array.Empty<string>();
            if (hasTree)
            {
                var answer = await RenameClaimsAsync(from, typed, things, cards: null);
                if (answer?.Cards is not { } changed)
                {
                    Refuse(TakenBack(files.TakeBack(transaction), ClaimsNotRenamed(answer)));
                    return false;
                }
                cards = changed;
            }

            // The compiler has the last word (ADR-415 D6): check the story as it now stands.
            var places = PhraseSourceEdit.RenameSites(book, from).Count;
            _editCheck.NoteEdit(stop => CheckWhileTypingAsync(project, stop));
            await EditCheckSettledAsync();
            if (_project != project) return false;
            var holds = !_irTree.Display.Stale && Phrases is { } after
                && after.Declared.Any(r => r.Key == typed)
                && PhraseSourceEdit.RenameSites(after, from).Count == 0
                && PhraseSourceEdit.RenameSites(after, typed).Count == places;
            if (!holds)
            {
                var why = _irTree.Display.Stale
                    ? _composeRun?.Records.FirstOrDefault(r => r.Severity == ComposeSeverity.Error)?.Message
                    : null;
                why ??= $"The story did not check clean with {typed} as the name.";
                var back = files.TakeBack(transaction);
                if (back is TransactionResult.Landed && cards.Count > 0
                    && (await RenameClaimsAsync(typed, from, things, cards))?.Cards is null)
                    why += $" Your tests could not be renamed back and still say {typed}.";
                Refuse(TakenBack(back, why));
                return false;
            }

            _phraseRenames.AddOrUpdate(transaction, new PhraseRename(from, typed, things, cards, project));
            grid.Renamed(from, typed, transaction.Changes.Count, transaction.ComputedAgainst.Count);
            return true;
        }
        finally
        {
            _phraseRenameInHand = false;
        }
    }

    /// <summary>
    /// Has the test claims follow an undo or a redo the editor has just made, when what it
    /// moved was a rename that changed any.
    /// </summary>
    /// <param name="result">How the undo or redo came out.</param>
    private void FollowPhraseRename(TransactionResult result)
    {
        if (result is not TransactionResult.Landed { Moved: { } transaction } landed) return;
        if (!_phraseRenames.TryGetValue(transaction, out var rename) || rename.Cards.Count == 0) return;
        _phraseRenameFollow = FollowPhraseRenameAsync(transaction, rename, landed.Undone);
    }

    private async Task FollowPhraseRenameAsync(SourceTransaction transaction, PhraseRename rename, bool undone)
    {
        var what = undone ? "undo" : "redo";
        var (from, to) = undone ? (rename.To, rename.From) : (rename.From, rename.To);
        string? why = null;
        if (!TestingPageLoadedFor(rename.Project))
        {
            why = "Build your story first, so its tests are renamed too.";
        }
        else
        {
            var answer = await RenameClaimsAsync(from, to, rename.Things, rename.Cards);
            if (answer?.Cards is null) why = ClaimsNotRenamed(answer);
        }
        if (why is null || _project != rename.Project) return;

        // The tests still say what they said, so the source goes back to agree with them.
        var files = FilesOf(rename.Project);
        var back = undone ? files.Redo(transaction) : files.Undo(transaction);
        Report(back is TransactionResult.Refused refused
            ? $"{what}: {why} {Path.GetFileName(refused.File)} {refused.Reason}, so the {what} stands and your tests still say {from}."
            : $"{what}: {why} Nothing was changed.");
    }

    /// <summary>Whether the Testing page is loaded for a story, so it can be asked to rename.</summary>
    private bool TestingPageLoadedFor(StoryProject project) =>
        _testingLoad is { } load && load.Project == project && _door.IsOpen;

    /// <summary>
    /// Asks the Testing page to rename a phrase in the tree's claims, and waits for its answer.
    /// The files it changed are on disk by then: it posts them first.
    /// </summary>
    /// <param name="from">The name the claims have.</param>
    /// <param name="to">The name they are to have.</param>
    /// <param name="things">The things with their own text under the name.</param>
    /// <param name="cards">Only these cards, when renaming back or forward again; null for every card.</param>
    /// <returns>The page's answer, or null when it gave none in time.</returns>
    private async Task<RenamedPost?> RenameClaimsAsync(
        string from, string to, IReadOnlyList<string> things, IReadOnlyList<string>? cards)
    {
        var request = new Dictionary<string, object> { ["from"] = from, ["to"] = to, ["things"] = things };
        if (cards is not null) request["cards"] = cards;

        var waiting = new TaskCompletionSource<RenamedPost>(TaskCreationOptions.RunContinuationsAsynchronously);
        _claimsRenamed = waiting;
        try
        {
            await _door.EvaluateAsync(TestingWeb,
                "window.__sharpeeTestingSurface && window.__sharpeeTestingSurface.renameEmitted"
                + " && window.__sharpeeTestingSurface.renameEmitted(" + JsonSerializer.Serialize(request) + ")");
            var first = await Task.WhenAny(waiting.Task, Task.Delay(ClaimsRenameWait));
            return first == waiting.Task ? await waiting.Task : null;
        }
        finally
        {
            if (ReferenceEquals(_claimsRenamed, waiting)) _claimsRenamed = null;
        }
    }

    /// <summary>Why the page did not rename, as a sentence.</summary>
    private static string ClaimsNotRenamed(RenamedPost? answer) => answer?.Refused switch
    {
        "busy" => "The Tests tab is busy, so your tests could not be renamed. Try again in a moment.",
        "locked" => "Your tests cannot be changed here; the Tests tab says why.",
        _ => "Your tests could not be renamed.",
    };

    /// <summary>The line for a rename that was taken back, or that could not be.</summary>
    private static string TakenBack(TransactionResult back, string why) => back is TransactionResult.Refused refused
        ? $"{why} The rename could not be taken back, because {Path.GetFileName(refused.File)} {refused.Reason}. Undo it in the editor."
        : why;
}
