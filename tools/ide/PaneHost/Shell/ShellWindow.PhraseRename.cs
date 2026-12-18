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
// WHAT IS KEPT FOR EACH RENAME. A PhraseRename says which name the source holds now and
// which name the claims hold, by the page's last answer. Every step above works by making
// the claims say what the source says, so an undo followed at once by a redo, a take-back
// that a file refuses, and an answer from the page that comes after the wait for it ended
// all end the same way: the claims are asked to follow the source once more.
//
// ONE REQUEST AT A TIME FOR A RENAME. Each is made when the one before it has been answered
// or given up on, and is decided on what the source and the claims say then, so a redo made
// while a rename-back is still out is not decided on a stale answer.
//
// EVERY REQUEST TO THE PAGE HAS AN ID, and the page's answer carries it back, so requests
// for two renames get their own answers. An answer that comes after its wait ended is still
// read: the page has renamed the claims on disk by then, so they are made to agree with the
// source again.
//
// A STORY LEFT WITH THE TWO DISAGREEING is said in the Build tab. Leaving a story saves it
// and closes its files, so the source cannot be put back from here.
//
// A refusal is shown in the grid as D-10 says (PhraseGridView.RenameRefused). A rename that
// went wrong and could not be taken back is not a refusal: the source holds the new name, so
// the grid says what happened in a line that stays (PhraseGridView.RenameStands) and the
// Build tab keeps the same line (Claude's call, not ruled).
//
// Public interface (internal, the route tests' seam): RenamePhraseAsync, ClaimsRenameWait,
// PhraseRenameSettledAsync.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using System.Globalization;
using System.Runtime.CompilerServices;
using System.Text.Json;
using PaneHost.Protocol;

namespace PaneHost.Shell;

public partial class ShellWindow
{
    /// <summary>One rename: its two names, and which of them the source and the test claims each hold now.</summary>
    /// <param name="from">The name before.</param>
    /// <param name="to">The name after.</param>
    /// <param name="things">The things with their own text under the name, as a claim writes them.</param>
    /// <param name="project">The story it was made in.</param>
    private sealed class PhraseRename(string from, string to, IReadOnlyList<string> things, StoryProject project)
    {
        public string From { get; } = from;
        public string To { get; } = to;
        public IReadOnlyList<string> Things { get; } = things;
        public StoryProject Project { get; } = project;

        /// <summary>
        /// The ids of the test cards whose claims the rename changed; empty when it changed
        /// none. Null until the page has said, and a request made while it is null reaches
        /// every card.
        /// </summary>
        public IReadOnlyList<string>? Cards { get; set; }

        /// <summary>
        /// The latest thing asked of the page for this rename; complete when the page has
        /// answered or the wait for it ended. The next one starts when this one has ended, so
        /// a rename never has two requests out, and each is decided on the answer to the last.
        /// </summary>
        public Task Asking { get; set; } = Task.CompletedTask;

        /// <summary>True while the source holds the new name.</summary>
        public bool SourceSaysNew { get; set; }

        /// <summary>True while the claims hold the new name, by the page's last answer.</summary>
        public bool ClaimsSayNew { get; set; }

        /// <summary>The name the source holds now.</summary>
        public string SourceName => SourceSaysNew ? To : From;

        /// <summary>The name the claims hold now.</summary>
        public string ClaimsName => ClaimsSayNew ? To : From;
    }

    /// <summary>One request the page has been sent and has not answered.</summary>
    /// <param name="Rename">The rename it belongs to.</param>
    /// <param name="Forward">True when it asked for the new name, false for the old.</param>
    /// <param name="Answer">Completed with the page's answer, if it comes while the shell waits.</param>
    private sealed record ClaimsRequest(PhraseRename Rename, bool Forward, TaskCompletionSource<RenamedPost> Answer)
    {
        /// <summary>True once the shell has stopped waiting for the answer.</summary>
        public bool GivenUp { get; set; }
    }

    /// <summary>Each rename whose source change is still in a file's history, by its transaction; an entry goes when its transaction does.</summary>
    private readonly ConditionalWeakTable<SourceTransaction, PhraseRename> _phraseRenames = new();

    /// <summary>The requests the page has not answered, by id. One the shell gave up on stays until the page answers or is loaded again.</summary>
    private readonly Dictionary<string, ClaimsRequest> _claimsAsked = new(StringComparer.Ordinal);

    /// <summary>How many requests this window has sent; the next one's id is made from it.</summary>
    private int _claimsRequests;

    /// <summary>True from a rename's start to its end, so two cannot run at once.</summary>
    private bool _phraseRenameInHand;

    /// <summary>The claims following every undo and redo of a rename so far, one after another; complete when none is left.</summary>
    private Task _phraseRenameFollow = Task.CompletedTask;

    /// <summary>How long the Testing page is given to answer a rename. The route tests shorten it.</summary>
    internal TimeSpan ClaimsRenameWait { get; set; } = TimeSpan.FromSeconds(10);

    /// <summary>Waits until the test claims have followed every undo and redo of a rename, and every late answer.</summary>
    internal async Task PhraseRenameSettledAsync()
    {
        // A follow can queue another behind it (a late answer does), so wait until none is added.
        for (var following = _phraseRenameFollow; ; following = _phraseRenameFollow)
        {
            await following;
            if (ReferenceEquals(following, _phraseRenameFollow)) return;
        }
    }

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

            // Shows why the rename did not go through, once its source change has been taken
            // back, or could not be. Taken back, the phrase has its old name and the grid
            // shows a refusal. Not taken back, the source holds the new name: the next check
            // lists the phrase under it, so there is no old row to refuse on. The grid says
            // so in a line that stays, and the Build tab keeps the same line.
            void RefuseAfter(TransactionResult back, string why)
            {
                if (back is not TransactionResult.Refused)
                {
                    Refuse(why);
                    return;
                }
                var line = TakenBack(back, why);
                grid.RenameStands(line);
                Report($"rename {from} to {typed}: {line}");
            }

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

            var rename = new PhraseRename(from, typed, PhraseSourceEdit.ThingsWithOwnText(book, from), project)
            {
                SourceSaysNew = true,
            };
            // Kept from the moment the source holds it: the author can undo it while the page
            // or the check is still at work, and that undo has to be seen.
            _phraseRenames.AddOrUpdate(transaction, rename);
            if (!hasTree)
            {
                // No tree, so no claim names the phrase: there is nothing for the page to follow.
                rename.Cards = Array.Empty<string>();
                rename.ClaimsSayNew = true;
            }
            else
            {
                var answer = await InTurnAsync(rename, () => AskClaimsAsync(rename, forward: true));
                if (LeftMidRename(project, rename)) return false;
                if (answer?.Cards is null)
                {
                    RefuseAfter(TakeBackRename(files, transaction, rename), ClaimsNotRenamed(answer));
                    return false;
                }
            }

            // The compiler has the last word (ADR-415 D6): check the story as it now stands.
            var places = PhraseSourceEdit.RenameSites(book, from).Count;
            _editCheck.NoteEdit(stop => CheckWhileTypingAsync(project, stop));
            await EditCheckSettledAsync();
            if (LeftMidRename(project, rename)) return false;
            if (!rename.SourceSaysNew)
            {
                // The author undid it in the editor while the page or the check was at work.
                var left = await SettleClaimsAsync(rename);
                if (LeftMidRename(project, rename)) return false;
                if (rename.SourceSaysNew)
                {
                    // And redid it since: the story holds the new name, by the author's own hand.
                    grid.Renamed(from, typed, transaction.Changes.Count, transaction.ComputedAgainst.Count);
                    return true;
                }
                Refuse(left is null
                    ? "The rename was undone before it finished."
                    : $"The rename was undone before it finished. Your tests could not be renamed back and still say {typed}.");
                return false;
            }
            var holds = !_irTree.Display.Stale && Phrases is { } after
                && after.Declared.Any(r => r.Key == typed)
                && PhraseSourceEdit.RenameSites(after, from).Count == 0
                && PhraseSourceEdit.RenameSites(after, typed).Count == places;
            if (!holds)
            {
                var why = !_irTree.Display.Stale
                    ? $"After the rename the story does not have {typed} everywhere it had {from}."
                    : _composeRun?.Records.FirstOrDefault(r => r.Severity == ComposeSeverity.Error)?.Message
                      ?? $"The story did not check clean with {typed} as the name.";
                var back = TakeBackRename(files, transaction, rename);
                if (back is TransactionResult.Landed && await SettleClaimsAsync(rename) is not null)
                    why += $" Your tests could not be renamed back and still say {typed}.";
                RefuseAfter(back, why);
                return false;
            }

            grid.Renamed(from, typed, transaction.Changes.Count, transaction.ComputedAgainst.Count);
            return true;
        }
        finally
        {
            _phraseRenameInHand = false;
        }
    }

    /// <summary>
    /// Whether the author opened another story while a rename was waiting. Leaving a story
    /// saves it, so the rename is on disk and this window no longer shows it: the rename stops
    /// there, touching neither the story now open nor its grid. If the tests were not renamed
    /// with the source, the Build tab says so.
    /// </summary>
    /// <param name="project">The story the rename was made in.</param>
    /// <param name="rename">The rename.</param>
    private bool LeftMidRename(StoryProject project, PhraseRename rename)
    {
        if (_project == project) return false;
        SayIfLeftDisagreeing(rename, $"{rename.From} was being renamed to {rename.To}");
        return true;
    }

    /// <summary>
    /// Says in the Build tab that a story was left with its source and its tests naming the
    /// phrase differently. Says nothing when they agree.
    /// </summary>
    /// <param name="rename">The rename.</param>
    /// <param name="during">What was going on when the story was left, to follow "was left while".</param>
    private void SayIfLeftDisagreeing(PhraseRename rename, string during)
    {
        if (rename.ClaimsSayNew == rename.SourceSaysNew) return;
        Report($"{Path.GetFileName(rename.Project.StoryFile)} was left while {during}: "
               + $"its source says {rename.SourceName} and its tests say {rename.ClaimsName}.");
    }

    /// <summary>
    /// Takes a rename's source change back, leaving nothing to redo, and forgets the rename.
    /// When a file refuses, the source still holds the rename, so the rename stays kept: the
    /// author's own undo of it then has the claims follow, as the undo of any rename does.
    /// When the author has undone it already there is nothing to take back, and it also stays
    /// kept, because their redo can still bring it back.
    /// </summary>
    /// <returns>How the take-back came out.</returns>
    private TransactionResult TakeBackRename(StoryFiles files, SourceTransaction transaction, PhraseRename rename)
    {
        if (!rename.SourceSaysNew) return new TransactionResult.Landed(Array.Empty<string>());
        var back = files.TakeBack(transaction);
        if (back is not TransactionResult.Landed) return back;
        rename.SourceSaysNew = false;
        _phraseRenames.Remove(transaction);
        return back;
    }

    /// <summary>
    /// Has the test claims follow an undo or a redo the editor has just made, when what it
    /// moved was a rename. The follows run one after another, in the order the author made
    /// them.
    /// </summary>
    /// <param name="result">How the undo or redo came out.</param>
    private void FollowPhraseRename(TransactionResult result)
    {
        if (result is not TransactionResult.Landed { Moved: { } transaction } landed) return;
        if (!_phraseRenames.TryGetValue(transaction, out var rename)) return;
        rename.SourceSaysNew = !landed.Undone;
        var undone = landed.Undone;
        _phraseRenameFollow = AfterEarlierFollowsAsync(_phraseRenameFollow,
            () => FollowPhraseRenameAsync(transaction, rename, undone));
    }

    /// <summary>Runs one follow when those before it have ended, whether or not they failed.</summary>
    private async Task AfterEarlierFollowsAsync(Task earlier, Func<Task> next)
    {
        try
        {
            await earlier;
        }
        catch (Exception error)
        {
            // That follow's failure is its own; the ones behind it still have to run.
            _log.Line($"phrase rename: a follow failed: {error.Message}");
        }
        await next();
    }

    private async Task FollowPhraseRenameAsync(SourceTransaction transaction, PhraseRename rename, bool undone)
    {
        var why = await SettleClaimsAsync(rename);
        if (why is null) return;
        // The author moved the source again while the page was asked: the two agree, or the
        // follow queued for that move will see to it.
        if (rename.ClaimsSayNew == rename.SourceSaysNew) return;
        var what = undone ? "undo" : "redo";
        if (_project != rename.Project)
        {
            // The story was left, and leaving saved it: its source cannot be put back from here.
            SayIfLeftDisagreeing(rename, $"its tests were following the {what} of a rename");
            return;
        }

        // The tests still say what they said, so the source goes back to agree with them.
        var files = FilesOf(rename.Project);
        var back = rename.SourceSaysNew ? files.Undo(transaction) : files.Redo(transaction);
        if (back is TransactionResult.Refused refused)
        {
            Report($"{what}: {why} {Path.GetFileName(refused.File)} {refused.Reason}, so the {what} stands and your tests still say {rename.ClaimsName}.");
            return;
        }
        rename.SourceSaysNew = rename.ClaimsSayNew;
        Report($"{what}: {why} Nothing was changed.");
    }

    /// <summary>
    /// Runs <paramref name="next"/> when whatever was last asked of the page for this rename
    /// has ended, and makes it the latest.
    /// </summary>
    private static Task<T> InTurnAsync<T>(PhraseRename rename, Func<Task<T>> next)
    {
        var turn = After(rename.Asking, next);
        rename.Asking = turn;
        return turn;

        static async Task<T> After(Task earlier, Func<Task<T>> next)
        {
            try
            {
                await earlier;
            }
            catch (Exception)
            {
                // Its own caller awaited it and has the failure; this turn still runs.
            }
            return await next();
        }
    }

    /// <summary>
    /// Has the claims say the name the source says, asking the page when they differ. It
    /// waits for anything already asked for this rename, and decides on what the two say then.
    /// </summary>
    /// <returns>Null when they agree at the end; otherwise why the claims could not be renamed, as a sentence.</returns>
    private Task<string?> SettleClaimsAsync(PhraseRename rename) => InTurnAsync(rename, () => SettleClaimsNowAsync(rename));

    private async Task<string?> SettleClaimsNowAsync(PhraseRename rename)
    {
        if (rename.ClaimsSayNew == rename.SourceSaysNew) return null;
        if (rename.Cards is { Count: 0 })
        {
            // The rename changed no card, so there is none to change back or forward.
            rename.ClaimsSayNew = rename.SourceSaysNew;
            return null;
        }
        if (!TestingPageLoadedFor(rename.Project)) return "Build your story first, so its tests are renamed too.";
        var answer = await AskClaimsAsync(rename, forward: rename.SourceSaysNew);
        return answer?.Cards is null ? ClaimsNotRenamed(answer) : null;
    }

    /// <summary>Whether the Testing page is loaded for a story, so it can be asked to rename.</summary>
    private bool TestingPageLoadedFor(StoryProject project) =>
        _testingLoad is { } load && load.Project == project && _door.IsOpen;

    /// <summary>
    /// Asks the Testing page to rename a phrase in the tree's claims, and waits for its answer.
    /// The files it changed are on disk by then: it posts them first. The rename's record is
    /// brought up to date when the answer is read (<see cref="ClaimsAnswered"/>), in time or late.
    /// </summary>
    /// <param name="rename">The rename.</param>
    /// <param name="forward">True to have the claims say the new name, false the old. Only the rename's cards are asked, once the page has said which they are.</param>
    /// <returns>The page's answer, or null when it gave none in time.</returns>
    private async Task<RenamedPost?> AskClaimsAsync(PhraseRename rename, bool forward)
    {
        var (from, to) = forward ? (rename.From, rename.To) : (rename.To, rename.From);
        var id = "rename-" + (++_claimsRequests).ToString(CultureInfo.InvariantCulture);
        var request = new Dictionary<string, object> { ["id"] = id, ["from"] = from, ["to"] = to, ["things"] = rename.Things };
        if (rename.Cards is { } cards) request["cards"] = cards;

        var asked = new ClaimsRequest(rename, forward,
            new TaskCompletionSource<RenamedPost>(TaskCreationOptions.RunContinuationsAsynchronously));
        _claimsAsked[id] = asked;
        // A page that cannot be reached answers nothing, and the wait below ends as for a silent one.
        await EvaluateAsync(TestingWeb,
            "window.__sharpeeTestingSurface && window.__sharpeeTestingSurface.renameEmitted"
            + " && window.__sharpeeTestingSurface.renameEmitted(" + JsonSerializer.Serialize(request) + ")");
        await Task.WhenAny(asked.Answer.Task, Task.Delay(ClaimsRenameWait));
        if (asked.Answer.Task.IsCompleted) return await asked.Answer.Task;
        asked.GivenUp = true;
        return null;
    }

    /// <summary>
    /// Reads the page's answer to a rename request. The rename's record takes what the page
    /// did. An answer the shell is still waiting for goes to the waiter. One that comes after
    /// the wait ended has changed the claims on disk with nobody waiting, so the claims are
    /// asked to follow the source again.
    /// </summary>
    /// <param name="answer">The `renamed` post.</param>
    private void ClaimsAnswered(RenamedPost answer)
    {
        if (answer.Id is not { } id || !_claimsAsked.Remove(id, out var asked)) return;
        var rename = asked.Rename;
        if (answer.Cards is { } cards)
        {
            rename.ClaimsSayNew = asked.Forward;
            rename.Cards ??= cards;
        }
        if (!asked.GivenUp)
        {
            asked.Answer.TrySetResult(answer);
            return;
        }
        if (answer.Cards is null) return;
        _log.Line($"phrase rename: the Tests page answered {id} after the wait for it ended; the tests say {rename.ClaimsName}, the story says {rename.SourceName}");
        if (rename.ClaimsSayNew == rename.SourceSaysNew && _project == rename.Project)
        {
            // The author was told the tests could not be renamed; they have been, after all.
            Report($"The Tests tab answered late: your tests now say {rename.ClaimsName}, as your story does.");
            return;
        }
        _phraseRenameFollow = AfterEarlierFollowsAsync(_phraseRenameFollow, () => SettleLateClaimsAsync(rename));
    }

    private async Task SettleLateClaimsAsync(PhraseRename rename)
    {
        var why = await SettleClaimsAsync(rename);
        if (why is null || rename.ClaimsSayNew == rename.SourceSaysNew) return;
        if (_project != rename.Project)
        {
            SayIfLeftDisagreeing(rename, "its tests were being renamed");
            return;
        }
        Report($"The Tests tab answered late: your tests say {rename.ClaimsName} and your story says {rename.SourceName}. {why}");
    }

    /// <summary>
    /// Drops the requests the shell gave up on. Called when the Testing page is loaded again
    /// or closed: the page they were sent to is gone, so they will never be answered.
    /// </summary>
    private void ForgetUnansweredClaims()
    {
        foreach (var id in _claimsAsked.Where(pair => pair.Value.GivenUp).Select(pair => pair.Key).ToList())
            _claimsAsked.Remove(id);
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
