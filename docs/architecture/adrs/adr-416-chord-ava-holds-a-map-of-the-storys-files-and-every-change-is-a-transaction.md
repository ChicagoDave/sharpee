# ADR-416: Chord Ava holds a map of the story's files, and every change it makes is a transaction

**Planning**: IMPLEMENTED

**Summary**: Chord Ava keeps two maps of the open story's source files, one of what is on disk and one of what is open, and everything it changes for the author (a phrase renamed, a grid edit, a World tab offer, a Problems fix) is a transaction against the open-files map that lands in every file it touches or in none; undoing one is a transaction too. Typing is not a transaction. The Testing page goes on holding the test tree. Chord Ava is taken to be the only editor of an open story's files, so nothing is built for a second one. A plan that makes Chord Ava change source for the author, change more than one file at once, save or undo such a change, or react to a file changing on disk bears on this record.

**Status**: **ACCEPTED** (2026-12-16, session 6d1fba, at David's "B" to "Accept it now", chosen over a cold read by a fresh reviewer first). Drafted the same session. David's statement and his six answers below are quoted as he gave them; the wording around them is Claude's. Its seven open questions were answered in interview the same session and folded into D1 to D6; none remains. Six were David's answers. The seventh, how undoing a transaction stands beside the undo of typing, is Claude's application of his "This is standard ide behavior", told to him and not ruled case by case. D7's shapes, the acceptance criteria and the test requirements are Claude's draft from the decisions; David has not read them. Asked whether to accept it, David answered with D8 ("There should never be two editors or developers in the same files. We should mostly assume the IDE is in control."), which took out the folder watching and the "changed on disk" state Claude's draft had added for files that are not open; criterion 2 and D7 were cut down to match. Claude then scored its own draft 21 of 21 without reading it through, and David answered "Review". That review, the same session, read the record whole and found eleven things, all fixed in this text: undo was tied to each file's history and is now a reverse transaction checked against each file's text, which also covers a file closed or reloaded since (D3, D7, criterion 6); D1 said "every file it imports" where D7 leaves out a file imported from outside the folder; D2 spoke of a disk map for files that are not open, which D8 does not keep; criterion 7 as written could not fail as it claimed; Consequences cited the wrong criterion; "any other command" had no test (criterion 8); a failed save before a build and a change to a file outside the folder had no criteria (11, 12); a check's cost now grows with the number of files and was unmeasured (Consequences); and the editor-history assumption carried no evidence (D7). Two assumptions remain, each with the test that settles it: that the editor's history can take a step Chord Ava supplies (criterion 6), and that Chord accepts an import that climbs out of the story's folder (criterion 12).

**Date**: 2026-12-16

**Kind**: technical

**Scope**: tools/ide/PaneHost, tools/ide/PaneHost.Tests, test-stories

## Parent

- **ADR-415** (the compiler reports phrase uses, and Chord Ava edits phrases; DRAFT). This record came out of its sixth review. Its D6 holds a set of rulings about saving, refusing and undoing that were each made for one case; David ruled that D6 shrinks to "the grid's changes are transactions" and the rest moves here (answer 6 below). ADR-415 is not accepted until this record is.
- **ADR-411 D1** (the source is always in view). It stands.
- **What Chord Ava does today when a file changes on disk outside the editor**: a clean buffer reloads, a dirty one is marked and the author chooses (`tools/ide/PaneHost/Shell/ShellWindow.ExternalChanges.cs:1`). That comment gives "ADR-306 D9" as its source. ADR-306's summary names a D9, "editor auto-reload" (`adr-306-testing-play-surface-revamp.md:11`), but the file as it stands has no D9 section and no sentence stating the rule (searched 2026-12-16 for its headings and for reload, disk, external and watch). So this record cites the code, not ADR-306. The behaviour stands (D5 here).
- **Issue 932** holds the rulings ADR-415 quotes. **Issue 897** holds every key binding; none is chosen here.

## Context

David, 2026-12-16, asked what undo does to a grid edit that was saved into an imported file: "Okay we need to go through this. The ide needs a map of all files at all times. Anything that changes is a transaction. Any undo is a transaction."

Read on 2026-12-16:

- Chord Ava knows only the files open in tabs. `_documents` is "Every open document, in tab order" (`tools/ide/PaneHost/Shell/ShellWindow.axaml.cs:86`); a file that is not open has no presence in the shell.
- Each open document has its own text, its own unsaved mark and its own undo history (`OpenDocument`, `ShellWindow.axaml.cs:62`; the editor document's `UndoStack`, cleared at `ShellWindow.axaml.cs:1573`). Nothing spans two files.
- Each open document's file is watched on its own, and the shell keeps "the file's text as the editor last read or wrote it" beside it (`KnownDiskText`, `ShellWindow.axaml.cs:82`; `ShellWindow.ExternalChanges.cs:1`). That is a record of the disk for open files only.
- A check composes the story file's buffer from a hidden copy beside it, `.sharpee-compose.story`, "so its imports resolve against the story's own folder" (`tools/ide/PaneHost/Shell/ComposeCheck.cs:5`). So a check reads the story file as it is in the editor and every imported file as it is on disk.
- The World tab's offers are computed as edits and applied by the window to one document as one undo step (`tools/ide/PaneHost/Shell/WorldSourceEdit.cs:4`).
- The test tree is held by the Testing page, which posts each changed file for the shell to write at once (`tools/ide/PaneHost/Shell/TestingSurfacePosts.cs:4`).

ADR-415 D6 reached for the same missing thing five times, each by a separate ruling: a rename is all or nothing and a failed save puts back the files already saved; a rename is refused when a file it would change has unsaved edits; an edit that lands in an imported file is saved at once; undo takes a whole rename back, on the unchecked assumption that the editor's undo can span files; and the shell copies the test tree and puts it back around a rename.

## Decision

David's answers of 2026-12-16 (session 6d1fba) to six numbered questions. Each question is given as it was asked.

### D1 — The map holds the story's source files

Asked: "Which files are in the map: the story file, imported files, the test tree, the claims file, the story's config and stylesheet?" David: "all source files assuming the test file has to be run."

Asked in interview which of three readings he meant, David chose "A. Source only", adding: "the test tree is always downstream of the source" (2026-12-16, session 6d1fba; the test tree as files the map knows about, and everything the story is made of, were not chosen).

- In the map: the story file, the files it imports, and the claims file the test tree's manifest names, which is Chord source too. How Chord Ava finds them is in D7: the map is the story file and the `.chord` files in the story's folder. So a `.chord` file nothing imports is in it, and a file imported from outside the folder is not.
- Not in the map: the test tree. It is run, not edited as source, and the Testing page holds it (D4). It is downstream of the source: what it says follows from the source, never the other way round.
- Not in the map: the story's config and its stylesheet.

### D2 — Two maps: what is on disk, and what is open

Asked: "Is the map or the disk the truth?" David: "there is a disk map and a open files map. Actions start against the open files map. When a file is saved, the disk map is updated."

- The disk map says what is on disk for each of the story's source files.
- The open-files map says what Chord Ava holds for each file it has open, saved or not.
- Everything Chord Ava does for the author starts against the open-files map.
- Saving a file updates the disk map.
- A check reads the open-files map for every source file, saved or not; a file Chord Ava does not have open it reads from disk at that moment (D8: no copy of such a file is kept). Asked in interview whether a check reads the open-files map or, as today, the disk for imported files, David: "I already answered this: a" (2026-12-16, session 6d1fba; keeping the disk for imported files, with every transaction that changes one saving it, was not chosen). So nothing has to be saved for a check to be right, and what the check reports describes what the author is looking at.
- How a check does that, read 2026-12-16: `compose` reads the story file it is given and resolves every import through one resolver rooted at that file's folder, and reads nothing else from the folder (`packages/devkit/src/commands/compose.ts:88`: `chord.compile(readFileSync(file, 'utf-8'), { importResolver: makeFsImportResolver(storyDir) })`). So Chord Ava composes from a hidden copy of the story's source files, each written with the text the maps hold and at the same path relative to the story file, and maps the records it gets back onto the real files, as it does today for the one hidden copy of the story file (`tools/ide/PaneHost/Shell/ComposeCheck.cs:5`). That is a change inside Chord Ava; `compose` does not change. Not read: an import that reaches outside the story's folder; the hidden copy has to keep such a path working, and a test names one.

### D3 — A change is a transaction, an undo is a transaction, and typing is neither

David: "Anything that changes is a transaction. Any undo is a transaction." Asked: "Is typing a transaction, and is there then one undo history for the story instead of one per file?" David: "no".

- Everything Chord Ava changes for the author is a transaction: one named set of changes to the open-files map, across however many files, that lands in all of them or in none.
- Undoing a transaction is a transaction: the reverse changes, in the same files, landing in all of them or in none.
- Typing is not a transaction. The editor's own undo of typing stays as it is, one history to a file.
- Where this record does not say, Chord Ava does what an IDE ordinarily does. David, in interview, asked what a build does when other files are unsaved: "This is standard ide behavior", and then: "A Build does save all open files first." (2026-12-16, session 6d1fba; refusing the build and listing the files to save was not chosen.)
- So every command that reads the story from disk saves every open file with unsaved changes before it starts: a build, a test run, and any other. That changes what the code does, read 2026-12-16: a build saves nothing today and builds what is on disk (it reads the story file from disk at `tools/ide/PaneHost/Shell/ShellWindow.axaml.cs:1625` and runs `build` on it at `1658`), and a test run, a lock step and the exit-state probe each save the file in view and no other (`SaveAsync`, `ShellWindow.axaml.cs:1279`, called at `2568`, `2507` and `2842`). (When Claude put the question to David it said a build saves the file in view. That was wrong, and David was told; his answer says what a build is to do, and does not rest on it.) A check saves nothing, because it reads the maps (D2).
  - **Note, 2026-12-26** (session e29bed, approved by David): one command is an exception. **Check Overrides** in the Language tab (ADR-422 D11) runs `sharpee overrides` on the files as they are on disk and saves nothing; when a file with overrides has unsaved changes, the tab says that they were not tested. Not built as of this note.
- Undoing a transaction beside the undo of typing, as an IDE ordinarily does it (Claude's application of "standard ide behavior", told to David and not ruled case by case): a transaction is one step in the history of each file it changed. Undo in a file takes back that file's latest step. When that step is typing, the typing is taken back and nothing else. When it is a transaction, its reverse is landed as a transaction in its own right, by the same rule as any landing (D7): every file it changed must still hold the text the transaction left it with, and a file the author has closed since is opened again. If any of its files has other text by then, because it was typed in or reloaded, the undo is refused, nothing changes, and a line names that file. Redo is the same the other way round. (As first written at the interview this said the transaction must still be "the latest step in each" file's history; the review of this record replaced that with the text check, which also covers a file closed or reloaded since and needs nothing of the other files' histories.) One undo command serves both; no key is chosen here (issue 897).
- A transaction saves nothing, and it opens the files it changes. David, in interview, asked which of ADR-415's rulings on saving go: "Nothing is auto-saved. Rename opens relevant files and they stay open until the user closes them." (2026-12-16, session 6d1fba.) Every file a transaction changes that is not already open is opened in a tab, with the change in it as unsaved text, and stays open until the author closes it. The author saves each file when they choose.
- Read 2026-12-16, and not changed by this record: Chord Ava saves a file with unsaved edits when its tab is closed (`tools/ide/PaneHost/Shell/ShellWindow.axaml.cs:1170`) and saves every such file when the author opens another story (`ShellWindow.axaml.cs:846`, "Nothing an author typed is dropped by opening another story"). Those are saves at something the author did, and they stand.

### D4 — The Testing page holds the test tree

Asked: "Who holds the test tree: the map, or still the Testing page?" David: "testing page".

ADR-415 D6's route for a rename's change to the tree stands: the shell asks the page, and the page rewrites the tree it holds.

The change reaches the tree's files with the rename. Asked in interview when it does, David chose "A. With the rename" (2026-12-16, session 6d1fba; rewriting the claims only once every file the rename changed is on disk was not chosen). The page rewrites and writes the claims when the rename lands, as it writes any change of its own; the tree is outside the map, so D3's "a transaction saves nothing" is about source files and does not reach it. Until the author saves, the tests on disk name the new phrase and the source on disk names the old one. A test run never sees that, because it saves every open file first (D3).

Taking the rename back, by undo or because the check that follows it is not clean, asks the page to rename back in the cards the rename changed and in no other, so a card recorded in between is left alone. The page's answer to a rename therefore lists the cards it changed. This replaces the copy of the tree's files that ADR-415 D6 had the shell take and put back, which would have dropped any card recorded since.

### D5 — A file changed outside Chord Ava shows in the maps

Asked: "What happens when a file changes on disk outside Chord Ava?" David: "the file shows open or changed in one or both maps".

A file's state is read from the two maps: it may be open, it may be changed in the open-files map (unsaved), it may be changed in the disk map (written by something else), or both at once. Chord Ava shows that state. D8, given later the same session, narrows the third: a change on disk is noticed for an open file only, as it is today.

What it does about it is what it does today for an open file, which is what an IDE ordinarily does (D3), as `ShellWindow.ExternalChanges.cs:1` states it: a file with no unsaved changes takes the new text from disk without asking, and a file with unsaved changes is marked and the author chooses. A source file that is not open has nothing to reload and is not watched (D8): it is read from disk when a check or a transaction next needs it.

### D6 — ADR-415 keeps only that the grid's changes are transactions

Asked: "What ADR-415 keeps: I expect D6 shrinks to 'the grid's changes are transactions' and the rest moves out." David: "yes".

ADR-415 D6 is rewritten when this record's questions are answered. By "Nothing is auto-saved" (D3), five of its rulings go, each of them David's own of 2026-12-16 and each made because a check then read imported files from disk:

1. An edit that lands in an imported file is saved at once.
2. A rename saves every file it changed, the story file included.
3. A rename is refused when a file it would change has unsaved edits.
4. A failed save puts back the files already saved.
5. Undo of a rename puts the files back and saves them.

These stay, as Claude reads his answer, since none of them is a save: a rename needs a clean check of the story as it stands; a taken name is refused; the compiler has the last word, now by a check of the open-files map after the transaction lands, and a check that is not clean takes the whole transaction back; only the grid renames.

### D8 — Chord Ava is the only editor of a story's files

(Numbered D8 because it was given last; it stands before D7 because D7's shapes rest on it.)

David, 2026-12-16 (session 6d1fba), asked whether to accept this record: "There should never be two editors or developers in the same files. We should mostly assume the IDE is in control."

- While a story is open in Chord Ava, Chord Ava is taken to be the only thing that changes its source files. Nothing in this record is designed for a second editor, a second author, or a tool writing the same files at the same time.
- So this record adds no machinery for outside changes. What Chord Ava already does when an open file changes on disk (D5) stays exactly as it is and is the whole of it: no watching of files that are not open, no "changed on disk" state kept for them, no merging. A source file that is not open is read from disk whenever a check or a transaction needs it, so there is nothing to keep in step.
- The mismatch D4 accepts, tests on disk naming the new phrase while the source on disk names the old one, is a state only another tool would see, and by this decision none is designed for.
- "Mostly" is David's word: the one case that remains is the existing one, an open file changed on disk, and its existing answer.

### D7 — The shapes (Claude's, from D1 to D6 and D8)

The names and shapes are Claude's and are settled in the first phase of this record's plan if the code asks for others; what they must carry is fixed by D1 to D6 and D8.

```csharp
/// One source file of the open story, as the two maps hold it.
internal sealed record SourceFile(
    string Path,            // absolute
    string? DiskText,       // the disk map: for an open file, what Chord Ava last read or saved; null for a file not open, which is read when needed (D8)
    string? OpenText);      // the open-files map: null when the file is not open
// Unsaved is OpenText is not null && OpenText != DiskText.
// An open file changed on disk from outside keeps today's mark on its open document (D5); the maps add none.

/// One replacement in one file. Offsets are UTF-16, as the editor's document is.
internal sealed record SourceChange(string Path, int Offset, int Length, string Text);

/// Everything one action changes, with the text each file had when it was computed.
internal sealed record SourceTransaction(
    string Name,                                   // what the author did, for the undo line: "Rename need-brush to need-a-brush"
    IReadOnlyList<SourceChange> Changes,
    IReadOnlyDictionary<string, string> ComputedAgainst);   // path → the text the changes were computed against

internal abstract record TransactionResult
{
    internal sealed record Landed(IReadOnlyList<string> Opened) : TransactionResult;   // the files it had to open
    internal sealed record Refused(string File, string Reason) : TransactionResult;    // nothing changed
}
```

- `StoryFiles` owns both maps for the open story and is the only thing that lands a transaction: `Land(SourceTransaction)`, `Undo(string path)`, `Redo(string path)`, each returning a `TransactionResult`. The window, the grid, the World tab and Problems compute changes and hand them over; none of them writes to a document itself.
- **2026-12-17, where the hidden copy goes** (session 10171f; Claude's, told to David). `compose` accepts an import that climbs out of the story's folder (recorded on issue 949), so the copy is a folder beside the story's folder, `.sharpee-compose-<folder name>-<id>`, not inside it: the climbing import then still reaches the real file. It is written only when some file is unsaved, is new each check, and is removed when the check ends however it ends. So a check with unsaved text writes, briefly, in the folder above the story's.
- **2026-12-17, how undo finds a transaction's step** (session 10171f; Claude's, told to David). A file may hold steps above a transaction's that came to nothing (typing typed and removed, or two later changes that cancel), and still hold the text the transaction left: undoing the transaction takes those with it, and in that one case the file's older undo history is dropped too. A file closed and opened again, or reloaded, has a new history, which is given the transaction's step again. A tab's save on close and Save itself write without waiting, so no undo lands between a write and what follows it.
- **2026-12-17, how the shapes came out** (session 10171f; Claude's, told to David). The shapes above are as drawn. Two things differ from the bullets around them. Undo and redo go back through each file's own history instead of landing a stored reverse as a new transaction; what is checked and what the author sees are as D3 says, and the stored text is what each file is checked against. `StoryFiles` opens tabs and clears a file's unsaved mark through a small interface the window implements (`ISourceTabs`).
- **2026-12-17, the import commands are transactions** (session 1e80ba; David, "a" to "Should the import commands (File ▸ New Import… and Edit ▸ Extract Selection to Import…) become transactions?"). The option he chose: both become transactions, so a transaction can create a file; the new file opens as an unsaved tab, and undo removes it. This adds a creation to D7's shapes and `ShellWindow.Imports.cs` to what changes in the code. Claude's application of D3, told to David: if the author has saved the new file and it still holds the text the transaction left, undo also removes it from disk; if it holds other text, the undo is refused as for any other file.
- **2026-12-17, the identity line stays part of the save** (session 1e80ba; David, "a" to "Should the `ifid:` line written at a save be a transaction?"). The option he chose: it stays part of the save, as today, because the author asked for the save. So a save a command makes before it starts (D3) writes it too, and it is not a transaction.
- **2026-12-17, "define scenery" and its fix stay two undo steps** (session 1e80ba; David, "A" to "Should "define scenery" on the World tab be one undo step or two?"). The option he chose: two, as today. The declaration lands as one transaction, and the fix a check then attaches to it lands as a second, so the first undo takes back the fix and the second the declaration.
- **2026-12-17, how the commands and the edits came out** (session 1e80ba; Claude's, told to David). A lens card's edit also lands as a transaction. Fix All is one transaction, so one undo takes back every fix in every file; it leaves a file that is not one of the story's source files and says so. A new file appears in the project pane when it is first saved, and undo takes away the folders that were made for it, if they are empty.
- Landing is all or none. Every file named is opened if it is not open; if any file's text is not the text the transaction was computed against, or a file cannot be read, the result is `Refused` naming that file and no file changes. Chord Ava already refuses a fix computed against text that has since changed (`IsUnchangedSince`, `tools/ide/PaneHost/Shell/ComposeProblems.cs:97`); this is that rule for several files.
- A landed transaction is one step in each changed file's undo history, so that undo in any of them reaches it, and `StoryFiles` keeps its reverse and the text it left in each file, which is what `Undo` lands and checks (D3). Assumed: that the editor's history can hold a step Chord Ava supplies. Evidence short of proof, 2026-12-16: the editor library Chord Ava uses (`Avalonia.AvaloniaEdit` 12.0.0, `tools/ide/PaneHost/PaneHost.csproj:35`) holds the names `IUndoableOperation`, `PushOptional` and `StartUndoGroup` (searched in its `AvaloniaEdit.dll`); whether they can be called from outside the library was not established. The check is the first test of criterion 6; if the editor cannot, the work stops for a ruling.
- **2026-12-17, the ruling that stop called for** (session 10171f). Found with a scratch probe of 12.0.0: a supplied step can be pushed and the history's own undo and redo reach it, but the library offers no public way to look at the latest step before an undo runs, and a step cannot refuse from inside (a redo there throws; a throw leaves the history broken). A redo made as soon as the undo returns leaves text and history as they were. Claude offered three ways: take the undo back after it runs; read the library's private history first; replace the editor's history. David: "If the user starts undo, the ide has to lock the user out until it completes". Claude's reading, told to him, he not having named one of the three: the undo runs, Chord Ava learns from its own step being undone that the step was its own, redoes at once when it must refuse, and takes in nothing the author types or clicks from the start of the undo until it has finished. The same holds for redo.
- The maps hold the story file and every `.chord` file in the story's folder and the folders under it, imported or not, as an IDE's project is its folder (D3's "what an IDE ordinarily does", Claude's application, told to David). Chord Ava does not read import lines to find them: neither the Story IR nor `compose`'s output lists the files a story imports (searched 2026-12-16: no such field in `packages/chord/src/ir.ts`, `packages/devkit/src/commands/compose.ts` or `tools/repokit/src/commands/protocol-projection.ts`), and reading the lines itself would make Chord Ava a second reader of Chord. The claims file is a `.chord` file in the folder, so it is in by the same rule. The walk skips folders whose name starts with a dot, build output, and a test tree's folder, as the shell's existing walk of a story's folder does (`tools/ide/PaneHost/Shell/TestingSession.cs:119`). A file imported from outside the story's folder is not in the maps: it is read from disk, and a transaction that would change it is refused, naming it. Such an import can exist as far as the resolver goes, which joins the name to the story's folder and does not check where the result lands (`path.resolve(storyDir, fragmentName)`, `packages/devkit/src/standalone/author-game.ts:37`); whether Chord's `import` line accepts a name that climbs out of the folder was not read, and the test for criterion 12 settles it.
- The list of files is read when a story opens and again before each check and each transaction, by the same walk, so a `.chord` file Chord Ava or the author has added or removed is in or out by then. Nothing watches the folder (D8). A file's `DiskText` is set when Chord Ava opens, saves or reloads it.
- Nothing of the maps or of a transaction is kept when the story is closed. The maps are read again at the next open, and undo history ends with the story, as each file's does today.
- When a command saves every open file first and one save fails, the command does not start, the files already saved stay saved, and a line names the file that could not be saved.

### What changes in the code

All in `tools/ide/PaneHost/Shell`: `ShellWindow.axaml.cs` (the open documents, saving, the build), `ComposeCheck.cs` (the hidden copy of every source file), `ShellWindow.EditCheck.cs` (an edit to any source file starts a check, where only the story file's does today), `WorldSourceEdit.cs`, `ComposeProblems.cs` and `ShellWindow.HeaderEdits.cs` (their edits land as transactions), and a new `StoryFiles.cs`. Tests in `tools/ide/PaneHost.Tests`.

## Acceptance criteria

1. With a story open whose folder holds an imported file, a second imported file in a folder under it, a claims file, and a `.chord` file nothing imports, the maps hold exactly the story file and those four. They hold no file of the test tree, neither the story's config nor its stylesheet, and no file from outside the story's folder.
2. A source file that is not open and is rewritten on disk is read as rewritten by the next check, with no watcher on it. What happens to an open file changed on disk is unchanged: the tests that pin it today pass with no edit to them.
3. With an undefined phrase name typed into an open imported file and nothing saved, the check reports it, sited in the imported file. Afterwards no hidden copy is left on disk and no record names one.
4. A transaction that changes three files, one of them not open, leaves all three holding the change as unsaved text and the third open in a tab. No file's bytes on disk have changed.
5. A transaction computed against text that one of its files no longer has is refused: no file's text changes, no file is opened, and the author is told which file.
6. One undo, from any of the three files, returns all three to the text they had before the transaction. The file the transaction opened stays open. One redo puts the change back in all three. With one of the three closed after the transaction, which saves it, one undo from another opens it again and returns all three.
7. After typing in one of the three files, undo in that file takes back the typing and nothing else, and the transaction's change is still in all three. In a second run, after the same typing and with it left in place, undo in another of the three is refused, changes nothing, and names the file that was typed in.
8. A build, a test run and a lock step, each started with three files unsaved, save all three before the command's process starts. A check started the same way saves none. Every other command Chord Ava runs through its two toolchain runners (`RunCommandAsync` and `RunToolchainAsync`, `tools/ide/PaneHost/Shell/ShellWindow.axaml.cs:1658` and `3053`) is listed in the first phase of this record's plan and held to the same test.
9. A World tab offer, a Problems fix and a story header edit each land as a transaction: each is refused when its file's text has changed since it was computed, and each is taken back by one undo.
10. With an unsaved imported file open and an edit typed into it, a check starts after the pause, as it does today for the story file.
11. A build started with two files unsaved, one of which cannot be written, does not start: the author is told which file could not be saved, and the other file is saved.
12. A transaction that would change a file outside the story's folder is refused, naming the file, and no file's text changes. If Chord refuses an import that climbs out of the folder, the test shows that instead and this criterion is struck by a dated line.

D4's rulings on a rename and the test tree have their criteria in ADR-415, whose Scope holds `packages/branch-tester` and `tools/ide/web/testing-surface`: the claims are rewritten on disk with the rename while the source is unsaved; undo renames them back in the cards the rename changed and leaves a card recorded in between as it was; and a rename whose check afterwards is not clean is taken back whole. Whoever puts ADR-415's acceptance question rewrites its D6 and those criteria first.

## Test requirements

- Every test here runs in `tools/ide/PaneHost.Tests` against the real toolchain on a scratch copy of a test story, never a stand-in. No test story imports a file today (searched 2026-12-16: no `import` line in any `.story` under `test-stories`), so the story is `test-stories/stationer`, which ADR-415 adds with an imported file and a test tree. For this record it also needs a second imported file in a folder under the story's, a claims file, a `.chord` file nothing imports, and an import that reaches a file outside the story's folder; whichever plan builds first adds what is missing, with the story's test set changed first as `test-stories/README.md` requires.
- Criterion 1 is asserted by the maps' paths. Criterion 2 by rewriting a file that is not open from the test and reading the next check's records, and by running the existing external-change tests untouched. Criterion 3 by the check's records, by the folder's listing afterwards, and once more with the import that reaches outside the story's folder.
- Criteria 4 to 7 are asserted in the headless window by each file's text in the editor, its bytes on disk, the open tabs, and the line shown on a refusal. Criterion 5 changes one file's text between computing the transaction and landing it.
- Criterion 8 is asserted by each file's bytes on disk at the moment the build's process starts, read through the test's own process runner, and by the same bytes after a check.
- Criterion 9 is asserted once for each of the three, on the paths those features take today (`WorldSourceEdit.cs`, `ComposeProblems.cs`, `ShellWindow.HeaderEdits.cs`). Criterion 10 is asserted by the check's record after typing an undefined name into the imported file's tab. Criterion 11 is asserted with one file made read-only on disk, by the process runner having started nothing and by the line shown. Criterion 12 is asserted on the story's import that reaches outside its folder.

## Consequences

- Chord Ava gains a model it does not have: today it holds open tabs, and after this it holds the story's source files whether or not they are in a tab.
- The World tab's offers, the Problems fixes and the story header's edits change source for the author today, each in its own way. They become transactions (criterion 9). That is work this record causes; it needs its own plan, and that plan comes before the phase of ADR-415's plan that builds the grid.
- A build now saves every open file with unsaved changes, where it saved none and built what was on disk; a test run saves them all, where it saved the one in view. An author who builds with half-finished typing in another tab gets that typing saved.
- A check now writes a hidden copy of every source file, where it wrote one. The copy is removed whatever happens, as the one file is today. A check runs at every pause in typing, so its cost now grows with the number of files; nothing here measures it. The first phase of this record's plan times a check on a story of twenty imported files against the same check today, and a result that the author would feel is brought to David before more is built.
- Between a rename and the author's save, the tests on disk and the source on disk name different phrases (D4). Only something other than Chord Ava would see it, a commit made in that window or `sharpee test` run from a terminal, and by D8 nothing is designed for that. Accepted with David's "A".
- ADR-415's assumption that the editor's undo can span files is replaced by a smaller one: that the editor's history can hold a step Chord Ava supplies (D7).
- ADR-415 D6, its criteria 13, 15, 16, 19, 21 and 24, and its route for the test tree were rewritten to rest on this record on 2026-12-16, after its acceptance. The phase of ADR-415's plan that builds the grid waits on this record's own work.
- This record has no plan yet. Where it says "this record's plan", that plan is still to be written, and it comes before the grid.
- Nothing here changes `packages/`. The Testing page's side of a rename is in `tools/ide/web/testing-surface`; the function it calls in `packages/branch-tester` is ADR-415's.


## Session

6d1fba, 2026-12-16. `docs/context/session-20261216-2224-main.md`.
