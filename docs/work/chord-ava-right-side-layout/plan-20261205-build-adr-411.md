# Session Plan: Build ADR-411 — Chord Ava becomes the editor and one right-hand column

**Created**: 2026-12-05 (session ae59f3)
**Revised**: 2026-12-05 (session ae59f3). David sent the plan back with its review: "a and remember: alignment and elegance". This revision opens eight more records, folds in the review's findings, and re-judges every seam. Each seam now says why its form is the simplest fit and which existing mechanism it reuses.
**Approved**: 2026-12-05 (session ae59f3). David answered "A" to "Approve the plan and commit the pending documentation work on main", after the full plan review and its four corrections.
**Plan Status**: ACTIVE
**Overall scope**: Build ADR-411's decisions D1 to D13 in Chord Ava and ship them as Chord Ava 3.0.0.
- The window loses its rail, left pane and bottom panel.
- The right column holds three groups: Project and Index; the work tabs Play, Tests, World, Build, Docs, Publish; and a report group with Problems, Test run, and Game errors while there is one.
- Tests becomes Lines and Cards, with the run as a log in the report group.
- World becomes Map and Research.
- Every build checks first, resets what the column shows, and keeps the author's place.

**Bounded contexts touched**: N/A — IDE tooling (`tools/ide/PaneHost`, `tools/ide/PaneHost.Tests`, `tools/ide/web/testing-surface`, `tools/ide/project.yml`). One `packages/` change is recommended (R-7, in `packages/world-index`), and one may arise (R-9). Each is a gate at the top of its phase and waits for David's discussion.
**Key domain language**: right column, top group (Project and Index), work tabs, report group, Problems, Test run log, Game errors, Lines and Cards, the run's owner, Research question, explainer
**Origin**: ADR-411, ACCEPTED 2026-12-04 in session 73a653. The bottom-panel plan it replaces was abandoned at David's ruling "c" and archived by hand (`docs/work/archive/ide-error-surfaces/plan-20261204-remove-bottom-panel.md`). Its code readings are reused only where they still hold; its design is not.

## Branch

David: "and the plan executes on a new branch". Nothing here creates the branch; the session that reaches the cut does so.
- **The name** is `chord-ava-right-side-layout`, the plan's own folder name. Branch names here are mixed: `feat/…`, `chore/…`, `docs/…` and `fix/…` prefixes on older branches (`feat/segmented-test-tree`, `feat/adr-321-world-index`), and bare names on the most recent plan branches. `chord-4-0` (merged 2026-10-26) and `description-noun-lens` (merged by 2026-12-01) each took their plan folder's name. This plan follows those two (`git branch -a`, read 2026-12-05).
- **When it is cut.** Main holds uncommitted documentation work:
  - session 73a653's ADR-411 acceptance, the dated lines in ADRs 324, 358, 321 and 181, the regenerated index, and the hand-archived bottom-panel plan;
  - this session's plan, pointer and session file.

  This repository's practice puts documentation, session records, plan bookkeeping and release work on main and feature work on its branch, and commits nothing until David says "commit". That work is committed on main first; it is Phase 1's Entry state.
- **Phase 1 runs on main.** It is the baseline record, the rulings and the dated notes on other records: documentation, no code. Its baseline then holds for the branch, because the branch starts from the same commit. Its rulings decide what the branch does: whether Phase 4 runs, where Phase 9 reads the app, and the gates.
- **The cut.** The branch is cut from main at Phase 1's commit, once David has it committed. Phases 2 to 8 and Phase 9's first step (per R-12) run on the branch.
  - Phase 4 edits packaging scripts, which practice would usually put on main. It stays on the branch because it is part of this plan's end state and is shown with it. If David wants it on main, it is the one phase that would move, and it would then run before the cut.
- **The merge** into main is David's call and is never done without his word. Release work goes on main by the same practice, so the merge comes before Phase 9's release steps: the version line, the release artifacts, the Documentation pages and website, the download page and the deploy. Where David reads the app for AC-12, before or after the merge, is not settled by practice. It is R-12.
- **Where the plan and its records live.** The plan, its `baseline.md`, the `docs/context/.current-plan` pointer and the session summaries of sessions doing this work are committed on the branch with each phase's work while the work is there, as `chord-4-0`'s plan and summaries were. They reach main with the merge.
  - Main keeps the copy committed at the cut, with Phase 2 CURRENT, and its pointer names the same path. A session started on main therefore finds the plan; if it is there to do this work, it switches to the branch before its first edit, because the branch's copy is the live one.
  - A session on main doing unrelated documentation or release work leaves this plan and the pointer as they are, and commits its own summary on main.

## References consulted
- `docs/architecture/adrs/INDEX.md` — the main session rebuilt it at about 03:40 on 2026-12-05. It holds 415 records (32 OPEN, 151 IMPLEMENTED, 52 ABANDONED, 7 IGNORE, 173 unclassified), none of Kind `product`.
  - **This departs from the planner's rule**, which opens every OPEN and unclassified record (205).
  - **Opened (22)**: 154, 181, 258, 277, 297, 321, 324, 341, 351, 352, 353, 355, 357, 358, 360, 364, 367, 395, 408, 409, 410, 411. That is every record whose Scope or Summary names `tools/ide`, the testing surface or the world-index document the IDE reads, plus 258 and 277, which have no Summary and whose titles name the IDE.
  - **Not opened**: the other OPEN and unclassified records, about 183. Each is a platform, Chord-language or story decision whose Scope, Summary or title names none of those.
  - ABANDONED and IGNORE records were not opened.
- `docs/architecture/adrs/adr-411-chord-ava-right-side-layout.md` — the decision this plan builds, read in full (D1 to D13, Affected, AC-1 to AC-13). Its citations are checked below.
- `docs/architecture/adrs/adr-324-ide-error-surfaces.md` — these parts stand: D1 (no surface shows both a compose diagnostic and a runtime fault), D3 (an underline names itself; not built in Chord Ava, and not part of this plan), D5 (the bottom dock goes), D7 (every error is readable where it is found), AC-5 (a saved bottom-panel layout still opens cleanly) and AC-7 (no test asserts on a surface that no longer exists).
- `docs/architecture/adrs/adr-358-new-story-starts-and-teaching-completion.md` — D5 is replaced by ADR-411, except for removing the bottom dock, which stands.
- `docs/architecture/adrs/adr-321-world-index.md` — D6 stands: the lists are things to look at, never errors. Its rule that "the IDE applies it and never derives it" (D11 and D12, the published roles and vocabulary tables) makes the world-index document the one source for Research. This is why R-7 recommends publishing scenery there rather than reading it in C#.
- `docs/architecture/adrs/adr-181-sharpee-error-translation.md` — the translator and the three headings stay. "Presentation is mock-driven": the canvas board "a game error is a third tab" is the mock. Layer B stays out of scope.
- `docs/architecture/adrs/adr-258-ide-chord-authoring-environment.md` — D5: Problems is fed by `compose --json`. That is unchanged; only where the list sits moves.
- `docs/architecture/adrs/adr-277-ide-integrated-testing.md` — D2 makes the test run part of the Testing tab "in one pane", and says "Nothing is added to the bottom dock". ADR-411 D4 moves the run to the report group, which is not the old bottom dock. Phase 5 writes the dated note on D2.
- `docs/architecture/adrs/adr-297-ide-appearance.md` — new chrome colours come in light and dark pairs. In Chord Ava that means a token defined in `tools/ide/PaneHost/Theme/ThemeTokens.cs` (`Define`, line 28).
- `docs/architecture/adrs/adr-341-chord-writer-windows.md` — D3: the panes are built once, from one source, and reached through one host contract; AC-3 restates it. D5: types crossing a language boundary are generated, never hand-mirrored ("One hand-written copy was a risk; two is a defect"). D1 ("The macOS app remains the reference implementation") and AC-6 predate the retirement and get a dated note in Phase 1.
- `docs/architecture/adrs/adr-351-chord-writer-host-shape.md` — D3: each pane is reached through a door the host owns, which differs by platform. D6: the post door is neutral (GH #464), which is now the shim in `tools/ide/PaneHost/Hosting/PaneServer.cs:250-300`. Q-4 (when the Swift app retires) is still an open question that the 2026-12-04 retirement answers in fact. Rule 11a keeps it for the interview, so Phase 1 asks rather than writes.
- `docs/architecture/adrs/adr-352-protocol-type-generation.md` — the generator is the existing way to get wire types across a language boundary (`tools/repokit/src/commands/protocol-spec.ts`, the generator's only input list). The world-index document is not under it: Chord Ava types part of it by hand and reads the rest as untyped JSON. This is ruling R-9.
- `docs/architecture/adrs/adr-353-the-testing-pane-visits-one-line.md` — D1: the pane replays only the active line, and replays another when it is clicked (`tools/ide/web/testing-surface/src/visit.ts`). D3: the whole-tree answer is the CLI's job, carried into the run column by Run. D4b keeps the testing session in Application Support because "losing an author's place in the tree is not acceptable". All three shape Lines, Cards and the log.
- `docs/architecture/adrs/adr-355-the-test-tree-is-segmented.md` — a line's identity is its opening segment's id (D5) and a card's is its minted id (D7). Labels are display only. The surface imports `tree-document.ts` as source through three aliases (rule 8b). D6 is the precedent for this plan: a superseded decision gets its dated note from the phase that lands the change.
- `docs/architecture/adrs/adr-357-finding-your-way-in-a-large-test-tree.md` — **conflicts with ADR-411 D13, and the log's move is not noted in it.**
  - D4 tints the outline from the last run.
  - D6 keeps stale failures visible.
  - D10: "A derived step stays in the Testing tab. It focuses the derived row in the run column", so that next and previous keep working.
  - D11 (lines 144 to 152) makes the last run survive a rebuild.
  - These are rulings R-1 and R-4. Phase 1 adds ADR-357 to ADR-411's Parent; Phases 5 and 8 write the dated notes.
- `docs/architecture/adrs/adr-360-a-region-declares-its-rooms.md` — D8: every room's text source is in the IR, and "the IDE shows each room's heading and description as a lens" in the Index tab.
  - Chord Ava decodes the fields (`tools/ide/PaneHost/Generated/SharpeeProtocol.cs:405-410`), but no shell file reads them.
  - The lens exists only in the retired head (`tools/ide/SharpeeIDE/Compose/StoryIndex.swift:8`).
  - This is ruling R-11.
- `docs/architecture/adrs/adr-364-element-cardinality.md` — DRAFT. It names the testing surface as a client that renders turn packets. The Testing page stays the testing surface's one turn-packet client; the log view boots without the play client, so it takes on no client obligations.
- `docs/architecture/adrs/adr-367-a-reached-state-can-be-locked-as-a-claim.md` — D7: the lock is "a control on the active card after a run or a played turn", reached through `{lock:{args}}`, with its result returned through `lockResult` and pinned by `tools/ide/web/testing-surface/tests/lock-gesture-real-path.test.ts`. D6: "In the Testing tab the row is the failed card", opened by card id. The lock stays in Cards; the claim rows move to the log, and Phase 5 writes the note on D6.
- `docs/architecture/adrs/adr-154-sharpee-ide.md` — OPEN, the IDE's founding record.
  - Section 5 ("Purpose-built surface — no general-editor features") holds: the Build tab stays command output, not a terminal.
  - Section 3's "sidebar sections" describe TypeScript project types that were never built, so removing the left pane contradicts nothing in force.
- `docs/architecture/adrs/adr-395-exploring-tests-run-on-test-stories.md` — story tests use `test-stories/` as they stand. A test story is never edited except for its test set (D4), and real stories other than Dungeo do not gate (D7).
- `docs/architecture/adrs/adr-408-lens-findings-in-chord-writer.md` — D1 and its Consequences put the lens section in "the testing surface's run column", which moves to the log. D9's source request with a range must keep working from the log. D1 and AC-3 say "both heads". Phase 1 writes the retirement note and Phase 5 the placement note.
- `docs/architecture/adrs/adr-409-singular-and-plural-forms.md` — D7.2: Problems rows keep their fix buttons and Fix all. D7.3: the Index shows what a thing answers to, from the IR's forms. D7: "A capability in one head only is not done". Phase 1 writes the retirement note.
- `docs/architecture/adrs/adr-410-create-line-holds-name-and-aka.md` — shipped with Chord 4.3.0. It reaches only the lexer corpus and templates. No conflict.
- `docs/context/project-profile.md` — PaneHost is Avalonia 12.1.2 on .NET 10 with xUnit 2.9.3, a separate solution outside pnpm and turbo.
- `docs/context/session-20261205-0259-main.md`, `docs/context/session-20261204-1007-main.md`, `docs/context/archive/session-20261201-1739-main.md` — the open items:
  - the uncommitted work from session 73a653;
  - the failing run nobody examined (2 failed / 212 passed, 70 failed / 1673 passed), which the archived session blames on the accepted-red `@sharpee/story-loader` pair;
  - D13's gap: a build that fails after a clean check has nothing to put in Problems;
  - the missing harness for the real Testing page;
  - issues 893 and 894.
- `docs/work/archive/ide-error-surfaces/plan-20261204-remove-bottom-panel.md`, `docs/work/avalonia-feature-complete/parity.md` — the gates, the bottom panel's line map, and "Parity retired, 2026-12-04" (parity.md line 226).
- `tools/ide/PaneHost/README.md`, `tools/ide/README.md` — the local build gate, the three real-path variables, and the build primer for every head.
- Product ADRs not consulted (no Scope intersection): none

## ADR-411's code citations, checked 2026-12-05 at 866000a97

**Citations that hold as cited:**
- The testing surface: `tools/ide/web/testing-surface/src/cards.ts:243`; `tools/ide/web/testing-surface/src/surface.css:465` and `:636`.
- The window layout: `tools/ide/PaneHost/Shell/ShellWindow.axaml:73` and `:143-156`.
- The shell's code: `tools/ide/PaneHost/Shell/ShellWindow.axaml.cs:290`, `:2340`, `:1611-1616`, `:1427`, `:1437`, `:1442-1444`, `:1454-1495` and `:1602`.
- Game errors: `tools/ide/PaneHost/Shell/ShellWindow.PlayErrors.cs:104-110` and `#ProbePlayErrorsAsync`.
- World-index fields: `packages/world-index/src/reach.ts:123` and `:128`; `packages/world-index/src/document.ts:100`, `:102`, `:104` and `:166`.
- The IDE's reads: no `.cs` file under `tools/ide/PaneHost` reads `lifted`, `skews`, `unplaced`, `vocabulary` or `progression`, and only `tools/ide/PaneHost/Shell/WorldMapView.cs:60` reads `collisions`.
- The state file: `tools/ide/PaneHost/Shell/ShellState.cs` holds the seven entries D11 names.
- ADR-181: `docs/architecture/adrs/adr-181-sharpee-error-translation.md:34` and `:54`.

**Stale or incomplete:**
- **Affected missed the bundled Documentation pages.** These pages describe the window:
  - `website/src/app/chord-writer/content.mdx:38-75`;
  - `website/src/app/chord-writer/building-playing-and-testing/content.mdx:13-29`;
  - `website/src/app/chord-writer/your-first-story/content.mdx:38`.

  `tools/ide/web/docs-tab/build.mjs:40` bundles them into `tools/ide/SharpeeIDE/Resources/docs-tab/`. The ADR's grep skipped that folder as the Swift head's, but Chord Ava reads it (`tools/ide/PaneHost/Hosting/RepoPaths.cs:194-196`).
- **D13's "Check button" reads "Compose"** (`tools/ide/PaneHost/Shell/ShellWindow.axaml:59`). This is R-3.
- **D11's "the build that opens the story" has nothing to point at.** Opening a story does not build (`tools/ide/PaneHost/Shell/ShellWindow.axaml.cs:812-844`, `:830`). This is R-2.
- **D7's question 2 repeats question 3, and the one finding that answers question 2 is in no question.**
  - Question 2's source, Reach's "nothing to read", is reachable things with no description (`packages/world-index/src/reach.ts:258-261`). Every one of them is also in question 3's undescribed list, which is every examinable thing with no description (`packages/world-index/src/undescribed.ts`).
  - The finding that answers question 2's words is `unnamedTools`, "Things the mechanics require that no prose ever names" (`packages/world-index/src/document.ts:193-201`). D7's table places it under no question.
  - This is R-6.
- **ADR-411 Consequences says question 2's list "cannot jump to the source until a 'nothing to read' finding carries a source line (issue 892)".** The jump already exists: `declarations` publishes every entity's declaration span (`packages/world-index/src/document.ts:205-218`). Chord Ava already reads that table (`tools/ide/PaneHost/Shell/WorldIndexDocument.cs:136`), and question 3's "Write the description" opens the declaration through it (ADR-408 D10). Issue 892 may already be answered; Phase 6 puts that to David.
- **Consequences expects "four new list views".** Two existing views cover all eight lists (see Seams).
- **ADR-357, ADR-408, ADR-367 D6 and ADR-277 D2 are changed without dated notes.** See "Dated notes".

**Found while checking, not cited by the ADR:** `tools/ide/PaneHost/Shell/WorldReachView.cs:184` compares a role to "progressionInfo", but the analyzer writes "progression-info" (`packages/world-index/src/unnamed.ts:74`). That happens because the file reads the document as untyped JSON (`:65`), beside the typed reader that parses roles correctly (`tools/ide/PaneHost/Shell/WorldIndexDocument.cs:118-123`). The fix is one reading point (Seams, rows 9 and 10), not a corrected literal.

## What the code holds today (read 2026-12-05 at 866000a97)

- **Body.** A rail with two buttons, the project pane and its splitter, the editor column, a splitter, and the right column (`tools/ide/PaneHost/Shell/ShellWindow.axaml:73-111`).
  - The bottom panel holds Problems, Game Errors and a Log tab (`:91-106`).
  - `Report` writes every line to both the Log tab and the Build tab (`tools/ide/PaneHost/Shell/ShellWindow.axaml.cs:1952-1959`).
  - Every toolchain command opens the bottom panel (`:1910`).
- **Strips and folds.** One strip component, `tools/ide/PaneHost/Shell/TabStripView.cs`, draws all three strips today (`tools/ide/PaneHost/Shell/ShellWindow.axaml:94`, `:112`, `:144`), and its tabs are data (`tools/ide/PaneHost/Shell/ShellWindow.axaml.cs:2324`). Badges are set by `SetBadge` (`:1647`). The project pane folds by setting its column to zero (`:627-647`).
- **The saved layout.** `tools/ide/PaneHost/Shell/ShellLayout.cs:31-38` is stored under `layout` (`tools/ide/PaneHost/Shell/ShellState.cs:223-227`) and replayed for the same story only (`tools/ide/PaneHost/Shell/ShellLayout.cs:61-62`). `playAfterBuild` is at `tools/ide/PaneHost/Shell/ShellState.cs:115-116`.
- **The Testing page owns the run end to end.**
  - It folds the stream (`tools/ide/web/testing-surface/src/run.ts`) and judges staleness.
  - It writes the last finished run into its view-state sidecar (`tools/ide/web/testing-surface/src/main.ts:716-735`) and restores it at boot (`:1323-1329`).
  - The stored run is a reduced shape: verdicts, failures, the baseline and derived rows, "never passing commands" (`tools/ide/web/testing-surface/src/staleness.ts:161-167`). Everything the run column draws comes from the full in-memory state (`tools/ide/web/testing-surface/src/cards.ts:1034`).
  - F8 and Shift+F8 are bound in the page (`tools/ide/web/testing-surface/src/main.ts:1298-1307`).
  - The active line comes back from the sidecar and is replayed (`:1341-1343`, ADR-353 D1).
- **The page's doors.**
  - The page posts through one neutral door, `postToHost('testingSurface', …)` (`tools/ide/web/testing-surface/src/main.ts:684-686`), which the host's shim delivers on every backend (`tools/ide/PaneHost/Hosting/PaneServer.cs:250-300`).
  - The host reads those posts in `tools/ide/PaneHost/Shell/TestingSurfacePosts.cs`.
  - The host calls into the page through its `__sharpeeTestingSurface` entry (`tools/ide/PaneHost/Shell/ShellWindow.axaml.cs:2102-2105`, `:2122-2124`).
  - Test ▸ Run Tests selects the Testing tab (`:1854-1855`) and clicks the page's Run button (`:1864`, `:1879-1881`).
  - The host knows each run's outcome (`#FinishSurfaceRunAsync`, `:2115-2118`).
- **The real web view is driven only by the app's `--app-exit-state` run** (`tools/ide/PaneHost/Shell/ShellWindow.axaml.cs#RunAppExitStateAsync`).
  - It counts the Testing page's cards (`:2490-2505`), presses Run, and throws on the real Play page (`tools/ide/PaneHost/Shell/ShellWindow.PlayErrors.cs:140-166`).
  - The headless tests have no web engine (`tools/ide/PaneHost.Tests/HeadlessShell.cs`).
  - On Linux, `tools/ide/linux/run-in-container.sh:436` judges that run only by "app exit state: done".
- **World-index reading has two readers.** `tools/ide/PaneHost/Shell/WorldIndexDocument.cs` hand-types the part the Incomplete view reads. Map and Reach read the same document as untyped JSON (its header, lines 5 and 6; `tools/ide/PaneHost/Shell/WorldReachView.cs:65`; `tools/ide/PaneHost/Shell/WorldMapView.cs:55-57`). The schema constant is bumped by hand (`tools/ide/PaneHost/Shell/WorldIndexSchema.cs`).
- **What a thing answers to has two projections of one fact.** Both are built from the IR's aka words and forms:
  - The Index shows the IR's aka words and forms, marking which forms were worked out (`tools/ide/PaneHost/Shell/StoryIndex.cs:210-240`).
  - World-index's `vocabulary` is the parser's content words, built from those same fields (`packages/world-index/src/vocabulary.ts:77-89`).
- **Product assets in the retired head's folder.** The testing-surface bundle, the Docs bundle, the play themes and the app icon all live under `tools/ide/SharpeeIDE/Resources/`:
  - they are built there (`tools/ide/web/testing-surface/build.mjs:21`, `tools/ide/web/docs-tab/build.mjs:40`, `tools/ide/vendor-play-themes.sh:33`);
  - Chord Ava reads them from there (`tools/ide/PaneHost/Hosting/RepoPaths.cs:188-204`);
  - packaging copies them from there (`tools/ide/package-avalonia.sh:63`, `:160`, `:195`);
  - the Linux packager, its test, the Linux container and the icon script name the folder too. Phase 4 lists each line.
- **Pins and version.** The IDE's Chord pin is `tools/ide/PaneHost/Shell/ChordVersionCheck.cs:34` and the language's is `packages/chord/src/version.ts:431`; both read 4.3.0. The version line is `tools/ide/project.yml:220` ("2.0.2"), with the build number at `:221`.

## The Testing page and the shell: one owner of a run

ADR-411 leaves this boundary to the plan (Consequences). The review asked whether a run has one owner. In the first draft it would not have: two views would each fold the run. This section replaces that design.

**The Testing page stays the one owner of a run.** It already folds the run, keeps the baseline and staleness, writes and restores the stored last run, drives failure navigation, and offers the lock after a run. The baseline needs the tree's paths and card fingerprints (ADR-357 D11), which only this page holds, so no other view could own the run without copying the tree.

- **Lines and Cards are two tabs inside the Testing page.** That is one web view in the Tests work tab. Picking a line in Lines is the existing one-line visit (`visit.ts`, ADR-353 D1). The Cards title, "Cards (" plus the line's derived label plus ")", is a pure function the surface's tests can assert. The label is for display; identity stays the segment id (ADR-355 D5).
- **The Test run log is a second web view that folds nothing.** It boots the same bundle, from the same source and build (ADR-341 D3 and AC-3), without the play client, so it is not a turn-packet client (ADR-364). It renders the run column with the code that renders it today (`cards.ts:1034` and its helpers), from a snapshot of the page's run state.
  - After each fold, the page posts the snapshot on its existing door.
  - The host passes it into the log view's `__sharpeeTestingSurface` entry, as it passes run lines into the page today.
  - The snapshot is a type in the bundle, so both ends share one module (rule 8b). The host only passes text through.
  - The relay of the run's NDJSON still goes to the Testing view alone (`ShellWindow.axaml.cs:285-286`).
- **Gestures in the log go back through the host, on the same door.**
  - A row that names a line or a card asks the Testing view to visit it by segment id and card id (ADR-355 D5 and D7, ADR-357 D3 and D9). A failed-lock row opens its card the same way (ADR-367 D6).
  - Source links and lens ranges open the editor through the host's existing readers (ADR-408 D9).
  - Failure navigation follows R-4.
- **The shell owns starting a run and its outcome.**
  - The strip's Run button and Test ▸ Run Tests call the page's guarded run, which the page exposes on `__sharpeeTestingSurface` (the same `onRun` path as `cards.ts:277-278`). That replaces the button click at `ShellWindow.axaml.cs:1879-1881`. A run no longer selects Tests.
  - The host's known outcome opens the group on a failing run (`#FinishSurfaceRunAsync`, D10).
  - The folded strip's verdict is the page's own verdict text (`runVerdictOf` in `run.ts`), carried in the snapshot, so the strip and the log can never word it differently.
- **Unchanged.** The lock stays a control on the active card in Cards. `{lock:{args}}` and its result go to the Testing view (ADR-367 D7), and the lock's real-path test keeps passing. The surface's three `tree-document.ts` aliases stay as they are (ADR-355). Only the Testing page ever posts `{tree:…}`.
- **What each record requires, and how this meets it:**

  | Record | Requires | Met by |
  |---|---|---|
  | ADR-351 D3 and D6, ADR-341 D3 | Each pane is reached through the host's door, and posts go through the neutral door. | The log view is served by the same `PaneServer` and posts through the same shim. |
  | ADR-341 AC-3 | One source and one build per pane. | The log is the testing surface's own build in a second mode, not a fourth pane. |
  | ADR-353 | One line visited at a time; the whole-tree answer comes from the CLI. | Lines picks through `visitLine`; Run carries the CLI's answer into the page's fold, and the log shows it. |
  | ADR-355 | Joins on segment and card ids, never labels; the tree imported as source. | Every cross-view request carries ids; the import is untouched. |
  | ADR-364 | The testing surface's turn-packet client renders turns. | The Testing page stays that client; the log loads no client. |
  | ADR-367 | The lock on the active card, and claim rows on the run's wire. | The lock stays in Cards; the claim rows render in the log from the page's state. |

- **Why this is the simplest fit.** Each alternative is worse:
  - Drawing the log natively would rewrite the claims, derived, coverage and lens rendering in C#, which today is pinned against the CLI's own formatters (`tools/ide/web/testing-surface/vitest.config.ts`, the coverage alias).
  - Two views each folding the stream would be two owners of one run, and the log would still need the page's staleness.
  - One web view cannot be in both the Tests tab and the report group at once.
  - With the page as owner, the only new code is the snapshot, the log's boot mode and the pass-through.

## Seams, judged by alignment and elegance

| # | Seam | Form chosen, and why it is the simplest fit | Existing mechanism reused | Fix lands on |
|---|---|---|---|---|
| 1 | Who owns a run | The Testing page alone; the log renders its snapshot | `tools/ide/web/testing-surface/src/run.ts`, `tools/ide/web/testing-surface/src/staleness.ts:161-167`, `tools/ide/web/testing-surface/src/main.ts:716-735` | bundle (snapshot, log mode); shell (pass-through) |
| 2 | Starting a run | The page's guarded run, exposed and called; no second run path | `tools/ide/web/testing-surface/src/cards.ts:277-278`; `tools/ide/PaneHost/Shell/ShellWindow.axaml.cs:1864` | bundle and shell |
| 3 | Outcome and strip verdict | Outcome from the host; verdict text from the page's own function | `tools/ide/PaneHost/Shell/ShellWindow.axaml.cs:2115-2118`; `runVerdictOf` | shell |
| 4 | Posts between views | Keyed JSON on the one neutral door; host calls into a page through its entry | `tools/ide/web/testing-surface/src/main.ts:684-686`, `tools/ide/PaneHost/Hosting/PaneServer.cs:250-300`, `tools/ide/PaneHost/Shell/TestingSurfacePosts.cs`, `tools/ide/PaneHost/Shell/ShellWindow.axaml.cs:2102-2105` | shell |
| 5 | Naming a line or card across views | Segment id and card id, never a label | ADR-355 D5 and D7; ADR-357 D9 | bundle |
| 6 | Lines to Cards | The existing one-line visit | `tools/ide/web/testing-surface/src/visit.ts` | bundle |
| 7 | Keeping the author's line across a build | The page's sidecar `active`, already replayed | `tools/ide/web/testing-surface/src/main.ts:1341-1343` | none |
| 8 | Failure navigation | R-4 | `tools/ide/web/testing-surface/src/main.ts:1298-1307` | bundle |
| 9 | Reading the world-index document | One generated typed reader for Map and Research (R-9). It replaces the hand-typed wire records and the two untyped reads | `tools/repokit/src/commands/protocol-spec.ts` (ADR-352); `tools/ide/PaneHost/Generated/SharpeeProtocol.cs` | generator and PaneHost |
| 10 | The role string | Disappears with row 9: a role is parsed in one place | `tools/ide/PaneHost/Shell/WorldIndexDocument.cs:118-123` until generated | PaneHost |
| 11 | Research's eight counts | One rule: an answer counts the rows of the list it opens. Every list is a published world-index list. The only filter is the author's own ignore store, for questions 3 and 4, which is the author's choice, not analysis. No count table and no use of `findingCount` | the candidate rows' ignored flag (`tools/ide/PaneHost/Shell/WorldCandidates.cs`), `tools/ide/PaneHost/Shell/WorldIgnoreStore.cs` | PaneHost |
| 12 | Research's lists | Two existing views, no new list view: the findings row list for questions 1, 2 and 5 to 8, and the candidate list (offers, All / Remaining / Ignored) for questions 3 and 4 | `tools/ide/PaneHost/Shell/WorldReachView.cs` (`WorldFindingRow`), `tools/ide/PaneHost/Shell/WorldIncompleteView.cs` | PaneHost |
| 13 | Question 2's source | R-6 | `packages/world-index/src/document.ts:193-201` | ADR-411 D7 (amendment) |
| 14 | Question 4's grouping | R-7, recommended (a): the analyzer publishes it | `packages/world-index/src/document.ts#declarationsOf`; `packages/world-index/src/loader-semantics.ts:137` | `packages/world-index` (gated) |
| 15 | Question 8 beside the Index | No change. One IR fact, two projections: the parser's words for "what can the player call it", the author's words for the Index. They cannot disagree, because `vocabulary` is built from the same forms | `packages/world-index/src/vocabulary.ts:77-89`; `tools/ide/PaneHost/Shell/StoryIndex.cs:210-240` | none |
| 16 | Jumping from a Research row to source | The declaration span in `declarations`, the table question 3 already uses | `packages/world-index/src/document.ts:205-218`; `tools/ide/PaneHost/Shell/WorldIndexDocument.cs:136` | PaneHost |
| 17 | Where the bundles are built | R-10, recommended: Chord Ava's own folder | `tools/ide/PaneHost/Hosting/RepoPaths.cs:188-204`; `tools/ide/package-avalonia.sh:160` | build scripts and PaneHost |
| 18 | The yellow explainer | One shell view, placed above any shell-level tab by the group that owns it (native or web content), with its words in one table in the shell. A page draws one only if R-5 names Lines or Cards. Nothing exists to reuse: the only notice is the surface's red refusal note (`tools/ide/web/testing-surface/src/surface.css:624`) | `tools/ide/PaneHost/Shell/TabStripView.cs`; `tools/ide/PaneHost/Theme/ThemeTokens.cs:28` | PaneHost |
| 19 | Groups and folds | The one strip component, and the column-to-zero fold idiom | `tools/ide/PaneHost/Shell/TabStripView.cs`; `tools/ide/PaneHost/Shell/ShellWindow.axaml.cs:627-647` | PaneHost |
| 20 | The saved layout | The state file's entry mechanism and the same-story replay rule; the record replaced in place | `tools/ide/PaneHost/Shell/ShellState.cs:223-227`; `tools/ide/PaneHost/Shell/ShellLayout.cs:61-62` | PaneHost |
| 21 | Game errors, present only while there is one | The two existing views inside one tab; the strip's tabs as data; the existing badge | `tools/ide/PaneHost/Shell/GameErrorsView.cs`, `tools/ide/PaneHost/Shell/ErrorDiagnosisView.cs`; `tools/ide/PaneHost/Shell/ShellWindow.axaml.cs:2324`, `:1647` | PaneHost |
| 22 | Checking the real pages | The existing exit-state run, judged by one script that both the Mac run and the Linux container use | `tools/ide/PaneHost/Shell/ShellWindow.axaml.cs#RunAppExitStateAsync`; `tools/ide/linux/run-in-container.sh:436` | `tools/ide/check-real-pages.sh` (new), `tools/ide/linux/run-in-container.sh` |
| 23 | The AC-11 fixture | Kept beside the test that reads it, inside the Scope | `tools/ide/PaneHost.Tests/` | PaneHost.Tests |

## Platform changes

Each is a gate at the top of its phase, discussed with David before anything is written under `packages/`.
1. **R-7, recommended (a), at the top of Phase 7.** World-index publishes whether each declared entity is scenery, on its `declarations` entry, and moves its schema from "world-index/4" to the next number. `declarationsOf` already walks every IR entity, and the analyzer already reads the scenery trait. Rooms are already recognisable, because a room's `room` is itself.
2. **R-9, at the top of Phase 6.** If David rules form (ii), the document's wire shape moves into `packages/ide-protocol` and world-index imports it; that is a `packages/` change in two packages and is discussed first. If he rules form (i), the generator reads `packages/world-index` and writes only under `tools/ide/PaneHost/Generated/`, and a `packages/` change arises only if the generator refuses a type. The spec says anything it cannot cover "is a hard error" (`tools/repokit/src/commands/protocol-spec.ts`), so a world-index type it cannot emit would need changing in `packages/`. That would be its own discussion.
3. **The lexer corpus (Phase 1, only if the Chord pin has moved).** A new file under `packages/chord/tests/fixtures/lexer-golden/`, by David's standing instruction of 2026-11-18 for that bump alone.

## Rulings needed

Asked in Phase 1 and recorded here with David's words and the date. No phase starts before the rulings that block it. Where one side is plainly the simpler seam, the recommendation says so.

| Id | Question | Blocks | Recommendation | Ruling | Date |
|---|---|---|---|---|---|
| R-1 | ADR-411 D13 empties the Test run log on every build. ADR-357 keeps the last run across a rebuild as stale (D11), tints Lines from it (D4) and keeps stale failures in failure navigation (D6, D10). What does a build clear? | Phase 5 (restore), Phase 8 | Everything the run feeds: the log, the Lines tint, the failure list and the stored last run, in one reset by the page that owns the run. Clearing only the log would leave two views of one run disagreeing. An edit between builds still marks results stale (ADR-357 D11's edit clause stands). | "A": a build clears everything the run produced (the log, the colours on Lines, the failure list and the saved last run); an edit between builds still marks results out of date. David was told the cost: after a rebuild the failure list is empty until he presses Run. | 2026-12-05 |
| R-2 | Opening a story does not build today. D11's defaults say the group is folded "unless the build that opens the story finds problems". Does 3.0.0 build, checking first, when a story opens? | Phase 8 | Yes: one path fills the column (D13), which is how D11 already reads. The cost is a build's time at each open. | "A": opening a story builds it, checking first; Problems fills, the group opens on it if there are errors, and Play, Tests and Research come from that build. David was told the cost: a build's wait at every open. | 2026-12-05 |
| R-3 | The chrome's button reads "Compose" (`tools/ide/PaneHost/Shell/ShellWindow.axaml:59`); D13 calls it the Check button, as a description, not as a decision to rename it. Does 3.0.0 label it "Check"? (Restored by the main session's second review: the first revision withdrew it and renamed the button without a ruling.) | Phase 8 | Yes. The status texts already say "check" (`tools/ide/PaneHost/Shell/ShellWindow.axaml.cs:1566-1567`), and it is the plain word (D9). | "A": the button is renamed "Check". | 2026-12-05 |
| R-4 | Failure navigation: where the failure list lives, where a derived step lands, and where F8 and Shift+F8 work from. ADR-357 D10 keeps a derived step in the Testing tab so that next and previous keep working. | Phase 5 | It stays a command of the Tests view, owned by the page that owns the run. A tree step opens the failing card in Cards. A derived step highlights its row in the log through the host, while keyboard focus stays in the Tests view, so F8 keeps working (D10's reason). | Not a, b or c. David: "I've played with the ide and the only people that might need shortcut key mappings are sight-impaired. I don't think we've spent time on accessibility so I'd move these kinds of design features to a single accessibility IDE ADR." So this plan designs no shortcut keys; they wait for one accessibility ADR (issue 897). **Claude's reading of what that leaves, not David's words:** the run column moves to the log whole, as ADR-411 D4 already says ("The log shows what the column shows today"), and that includes its previous and next failure buttons, its failure count and its "failures only" switch (`tools/ide/web/testing-surface/src/cards.ts:268-271`). A click on next or previous, like a click on a failed row, asks the Tests view to show that card, by id. The switch still narrows Lines. The F8 and Shift+F8 binding that exists today (`tools/ide/web/testing-surface/src/main.ts:1298-1307`) is left exactly as it is, neither extended to the log nor removed; the canvas's chosen boards draw no failure navigation, so nothing else is decided here. | 2026-12-05 |
| R-5 | A lookup, not a fork: which tabs open with a yellow explainer (D8), and in what words. Read from the canvas's Chosen boards; David answers where the canvas cannot be read. | Phases 6 and 7 only, as ruled | — | "A". Read from the canvas on 2026-12-05 (the yellow `#FFF3BF` blocks): two chosen boards draw an explainer. The Research tab: "Questions about your story, checked on the last build. Click one for the details." An opened question, drawn for question 4: the question as a heading, then "Players type the nouns they read. These are in your descriptions, but the game doesn't know them. Add the ones that matter as scenery and ignore the rest." Research gets its explainer and every opened question gets one. Claude writes the seven that are not drawn, in question 4's voice, and David reads them all in the app at AC-12. No other tab gets one: not Project, Index, Play, Lines, Cards, the Test run log, Problems, Game errors, Map, Build, Docs or Publish. | 2026-12-05 |
| R-6 | Question 2's list. D7's table gives "nothing to read", which is already wholly inside question 3's list. The unnamed tools, which answer question 2's words, are under no question. | Phase 6 | Question 2 lists the unnamed tools, and "nothing to read" is not listed twice. Phase 6 then amends D7's table and its issue-892 Consequence with a dated line. | "A": question 2 lists the things the mechanics need that nothing names, and "nothing to read" is not repeated there. David was told the edge case this drops, found by the main session reading `packages/world-index/src/undescribed.ts:42-51`: "nothing to read" is not wholly inside question 3's list, as this plan says above. A reachable thing with only a first-time description is in "nothing to read" (`reach.ts:258-261` tests `descriptionKey` alone) and is left out of undescribed (`undescribed.ts:46`), so under this ruling Research does not list it. | 2026-12-05 |
| R-7 | Question 4's grouping needs to know which passages belong to scenery. Where does that fact come from? | Phase 7 | (a) World-index publishes it on `declarations`, a `packages/world-index` change discussed first. The analyzer already holds the fact, and Research then reads one document, as ADR-321 asks. The other route would need the IR's traits, which the generated IR projection does not carry (`tools/ide/PaneHost/Generated/SharpeeProtocol.cs:365-402` has kinds, not traits), and a join of two documents in C#. | "A and this forces a minor patch version bump." `world-index` publishes it: each declaration gains a `scenery` true-or-false field, the schema moves from `world-index/4` to `world-index/5`, and `world-index` gets a test. This answer is the platform discussion CLAUDE.md asks for. **Claude's reading of the second half, not David's words:** the platform's version takes a patch bump (5.8.0 to 5.8.1) because of this change, and by the repository's practice it moves when the release is published (Phase 9), not when Phase 7 lands. | 2026-12-05 |
| R-8 | Approve the deletion list below, as amended by the other rulings. | Phase 2 (and Phase 4's moved paths) | — | "a": approved as it stands, after the list was posted to him in full with R-9 and R-10 applied (196 files moved, no whole source file deleted, the code and the five test deletions listed below). Anything not on it comes back to him first. | 2026-12-05 |
| R-9 | The world-index document crosses a language boundary hand-typed in part and untyped in the rest. Bring it under the protocol generator (ADR-352) before Research reads four more fields? | Phase 6 | Yes to generating: it is the existing mechanism for exactly this, and ADR-341 D5 calls a hand mirror a defect. The generator's freshness gate (`./repokit protocol --check`) replaces the hand-bumped schema constant and both untyped readers. **Where the document's types live is part of this ruling** (added by the main session's second review). The generator's spec reads only `packages/ide-protocol` today (`tools/repokit/src/commands/protocol-spec.ts:72-73`), and the two other documents a package produces for the IDE, the lens report and the claim report, have their shapes in `packages/ide-protocol/src/lens-output.ts` and `claim-output.ts` (ADR-408 D4). (i) The generator gains `packages/world-index` as a second source; the document's types stay spread over `document.ts` and the seven modules it imports from. (ii) The document's wire shape moves to `packages/ide-protocol` beside the lens and claim reports, and world-index imports it: one home for every IDE wire contract, at the cost of a `packages/` change (a new dependency of world-index on ide-protocol, and moved types) discussed first. ADR-277's Consequences already state the layering for a package that produces a document the IDE reads: "contract types in ide-protocol, emission where the results are" (its lines 309 to 312). **Recommended: (ii)**, on that rule and the two reports that already follow it; (i) would give the IDE's wire contracts a second home. Not yet checked: what (ii) moves, type by type. Phase 1 makes that list before this question is asked, so David rules with the cost in front of him. Either way ADR-352's Scope takes a dated line. | David, offered (a) re-export through ide-protocol, (b) move the types into ide-protocol, (c) the generator reads world-index directly, (d) no generated reader: "world-index should produce a typed set of data and the IDE should see that as a contract." That rules out (d), and (b) too, since the typed data is world-index's to produce. **Claude's reading, not David's words:** form (iii) below, offered to him as (a): the types stay in world-index, `packages/ide-protocol` re-exports them as the contract the IDE reads, as it does the Story IR, and Chord Ava's reader is generated from that contract. His sentence fits (c) as well; he was told this reading and can correct it. | 2026-12-05 |
| R-10 | The testing-surface bundle, the Docs bundle, the play themes and the app icon are built into, read from and packaged from the retired head's folder. Move them to Chord Ava's own folder? A move deletes the old committed paths, and the Swift head will no longer build from its folder. | Phase 4 (runs only if yes) | Yes, to `tools/ide/PaneHost/Resources/` (new). The bundled app already resolves them at Contents/Resources/<name> (`tools/ide/package-avalonia.sh:145-160`), so the checkout and the bundle would read alike. The move is Phase 4, a phase of its own (David: "split the asset move out"), before Phase 5 rebuilds the testing-surface bundle. | "a": move them to `tools/ide/PaneHost/Resources/`. Phase 4 runs. David was told the cost: the Swift head's local test gate and release scripts can no longer build (issue 896). He was also offered retiring those in the same phase and did not take it, so they stay as they are. | 2026-12-05 |
| R-11 | ADR-360 D8's room lens in the Index exists only in the retired head. Chord Ava decodes the fields but never shows them. Build it while Phase 3 re-homes the Index, or file it as its own issue? | Phase 3 | Build it in Phase 3. The Index is re-homed there, the data is already decoded, and leaving it out ships 3.0.0 with an accepted decision unbuilt that the retired head had. | "a": build the room lens in Phase 3. David was told it makes a large phase larger. | 2026-12-05 |
| R-12 | Release work goes on main, so the merge comes before the version line, the release artifacts, the download page and the deploy (see "Branch"). Practice does not settle where David reads the app for AC-12: from a package built on the branch before the merge, or from the 3.0.0 build on main after it? | Phase 9 | Before the merge. His corrections then land on the branch, and main receives finished work. The cost is that the package he reads still says 2.0.2, because the version moves only at the release. | "a": before the merge. An unpublished package is built from the branch, David installs and reads it, and his corrections land on the branch. He was told it will still say 2.0.2. | 2026-12-05 |

### What R-9's forms would move (read 2026-12-05, Phase 1, before R-9 was asked)

The world-index document's shape is about 27 exported types in 8 modules of `packages/world-index/src` (`grep -n "^export interface\|^export type"` over the modules `document.ts` imports from):
- `document.ts`: `PlacedRoom`, `SerializedMap`, `FailureCause`, `WorldIndexDocument`, `EntityDeclaration`, `WorldIndexFailure`, `WorldIndexResponse`, and the `WORLD_INDEX_SCHEMA` constant.
- `reach.ts`: `ObstacleKind`, `BlockedEdge`, `StrandedThing`, `BrokenExit`, `NothingToRead`, `LiftedObstacle`, `ReachResult`.
- `incomplete.ts`: `NounPhrase`, `MissingWordFinding`, `AmbiguousFinding`, `NoObjectFinding`, `IncompleteResult`, `ExtractorFilters`.
- `map.ts`: `Cell`, `ResolvedCollision`, `DirectionSkew`. `prose.ts`: `ProseKind`, `ProseSite`. `roles.ts`: `MentionRole`. `unnamed.ts`: `UnnamedTool`. `vocabulary.ts`: `VocabularySurface`.

Which of these the document really carries, field by field, was not traced; the list is the upper bound.

Two facts change what R-9's cell above recommends:
- **These are world-index's own result types, not only wire shapes.** `packages/branch-tester/src/lens/room-routes.ts:25` imports `ReachResult` from `@sharpee/world-index`, and `deriveReach` returns it. Form (ii) would have world-index and branch-tester import their own results from the IDE's wire package.
- **There is a third form, and it is the one the Story IR already uses.** The IR's types stay in `@sharpee/chord`, which produces them; `packages/ide-protocol/src/story-ir.ts` re-exports them as types; and the generator reads `packages/ide-protocol` alone. **Form (iii):** the document's types stay in world-index, `packages/ide-protocol` re-exports them from one new file, with a type-only dependency on world-index (world-index depends on chord, if-domain and world-model and not on ide-protocol, so there is no cycle), and the generator's spec keeps its one source package.

**The recommendation is now (iii)**, replacing the (ii) written before this list was made: each side keeps the types it owns, and the IDE's contracts keep one door. Not checked: whether the generator accepts these shapes. ADR-408 D4 records that it refuses a union of object types, and `WorldIndexResponse` is one; `declarations` is an index signature, which ADR-352 D5 says is refused unless the spec names it. A refusal is the gate at the top of Phase 6.

**Ruled 2026-12-06 (session e052e2, Phase 6's entry gate): form (i).** David, "a", to: "A. The generator reads world-index directly. The spec gains `packages/world-index/src/document.ts` as a source. Nothing changes under `packages/`." He was offered B, form (iii), with its cost listed (a new `packages/ide-protocol/src/world-index.ts`, `@sharpee/world-index` in its dependencies and its `tsconfig.json` references). Two facts found that day reversed the recommendation above: no TypeScript on the IDE side reads the document (`grep -rl "world-index" tools/ide/web` returns nothing), so the re-export's only reader would be the generator; and the re-export makes world-index, and world-model behind it, a published dependency of ide-protocol.

**What the generator refused (2026-12-06, a scratch script loading `tools/repokit/dist/commands/protocol-model.js` with a trial spec):** `WorldIndexResponse` as a root (the spec names its two members instead); `ok: true` and `ok: false`; the `[string, string]` pair in `SerializedMap.connections`. It accepted `declarations` and `roles` as maps. It accepted `LiftedObstacle extends BlockedEdge` and `MentionEdge extends ResolvedMention` and dropped their inherited fields without an error. Phase 6 fixes all four in the generator (`tools/repokit/src/commands/protocol-model.ts`), with no change under `packages/`.

## Dated notes on other records

Written by the phase that lands each change, as ADR-355 D6 sets the precedent, or in Phase 1 once the ruling behind it is taken. `adr-index.sh` is re-run after any header change, including Scope.
- **Phase 1, the retirement:**
  - On ADR-409 D7 ("A capability in one head only is not done"), and on ADR-408 D1 and AC-3 ("both heads"): the Swift head was retired as reference material on 2026-12-04, Chord Ava is the only head, and "both heads" now reads "Chord Ava".
  - ADR-351 Q-4 is an open question, and it asks two things: when the Swift app retires, and "how is ADR-341 amended". David is asked first whether to answer it through `/devarch:adr-interview`; the plan does not write it (rule 11a).
  - On ADR-341 D1 and AC-6, after that ask and never before it. If David answers Q-4 in the interview, ADR-341 is amended as his answer says, and this plan writes nothing of its own there. If he declines the interview, the note records only the fact, in his words of 2026-12-04 (`docs/work/avalonia-feature-complete/parity.md`, line 226), and says in so many words that ADR-351 Q-4 is still open. (Reordered by the main session's full review: a note on ADR-341 written first would have answered half of an open question outside the interview.)
- **Phase 1, ADR-411's Parent:** once R-1 and R-4 are ruled, it gains ADR-357 (D4, D6, D10, D11 as ruled), ADR-408 D1, ADR-367 D6's placement and ADR-277 D2's placement.
- **Phase 5, the run moves:** each of these gets the line "the run column is the report group's Test run log (ADR-411 D4)":
  - ADR-357 D6 and D10, per R-4;
  - ADR-408 D1 and its Consequences line;
  - ADR-367 D6 ("In the Testing tab the row is the failed card");
  - ADR-277 D2 ("in one pane").
- **Phase 4, the folder moves:** ADR-361, ADR-397 and ADR-404 name `tools/ide/SharpeeIDE/Resources` (found by the main session's full review with `grep -rl "SharpeeIDE/Resources" docs/architecture/adrs`; where each names it has not been read). Phase 4 reads each. One that names the folder in its Scope line takes a dated line giving the new path, and `adr-index.sh` is re-run; one that names it only in its account of past work is left as written.
- **Phase 6:** ADR-411 D7's table and its issue-892 Consequence per R-6; ADR-352's Scope per R-9.
- **Phase 8:** ADR-357 D11's rebuild clause, and D4 if R-1 says so: "replaced by ADR-411 D13".
- **ADR-411's Scope gains each path a phase writes outside it, in that phase:**
  - Phase 2: `tools/ide/check-real-pages.sh`, `tools/ide/linux/run-in-container.sh`.
  - Phase 4: the build, packaging, container, icon and analysis files the asset move edits (listed in that phase). If R-10 is ruled no, Phases 5 and 9 add `tools/ide/SharpeeIDE/Resources/testing-surface/` and `tools/ide/SharpeeIDE/Resources/docs-tab/` instead.
  - Phase 6: `tools/repokit/src/commands/protocol-spec.ts`.
  - Phase 7: `packages/world-index`, per R-7.
  - Phase 9: `website/src/app/chord-writer`.
- **Phase 9:** ADR-411's Planning moves to IMPLEMENTED.

## Deletion list (approved by R-8, 2026-12-05)

Each phase checks the list against the tree before deleting. Anything not on the approved list goes to David first.
- **Whole files:** none planned outright. Any file removed while a view becomes a list or a reader is generated is added to this list and approved before it goes.
  - **Added 2026-12-05 (session 30629e, Phase 3), approved by David's "a"** to "Add the line, delete the two unused files, and run the gates": `tools/ide/PaneHost/Shell/ProjectPaneLayout.cs` and `tools/ide/PaneHost.Tests/ProjectPaneLayoutTests.cs` (5 tests). The left pane's show-and-hide arithmetic had no caller once the project list moved into the top group, whose fold is `GroupFoldRules` with its own tests (`GroupFoldTests.cs`).
- **Paths moved (R-10, ruled yes; Phase 4):** `tools/ide/SharpeeIDE/Resources/testing-surface/` (2 tracked files), `tools/ide/SharpeeIDE/Resources/docs-tab/` (177), `tools/ide/SharpeeIDE/Resources/play-themes/` (7), and the ten icon PNGs in `tools/ide/SharpeeIDE/Resources/Assets.xcassets/AppIcon.appiconset/`. The old paths are deleted. `tools/ide/SharpeeIDE/Resources/story-templates/` and the asset catalog's two `Contents.json` files stay with the retired head.
- **Code:**
  - the rail and its buttons (`tools/ide/PaneHost/Shell/ShellWindow.axaml:74-77`);
  - the project pane's column and splitter (`:79-80`);
  - the bottom splitter and panel, with its strip, Log tab and BottomText (`:91-106`, `tools/ide/PaneHost/Shell/ShellWindow.axaml.cs:290`, `:314`);
  - the toolchain reveal (`:1910`) and Report's BottomText write (`:1954-1955`);
  - the Diagnosis pane and its enum member (`tools/ide/PaneHost/Shell/ShellWindow.axaml:134`, `tools/ide/PaneHost/Shell/ShellWindow.axaml.cs:2340`);
  - World's Reach and Incomplete tabs (`:295`, `:2324-2329`, `:2285`), and the class row and band tabs inside the Incomplete view;
  - the run column's DOM in `tools/ide/web/testing-surface/src/cards.ts`, and the Run-button click script (`tools/ide/PaneHost/Shell/ShellWindow.axaml.cs:1879-1881`);
  - the "Play after build" control and its state entry (`tools/ide/PaneHost/Shell/PlayHeaderView.cs`, `tools/ide/PaneHost/Shell/ShellWindow.PlayHeader.cs`, `tools/ide/PaneHost/Shell/ShellState.cs:115-116`);
  - 2.0.2's layout record (`tools/ide/PaneHost/Shell/ShellLayout.cs`);
  - by R-9, the hand-typed wire records in `tools/ide/PaneHost/Shell/WorldIndexDocument.cs` and the untyped reads in `tools/ide/PaneHost/Shell/WorldReachView.cs` and `tools/ide/PaneHost/Shell/WorldMapView.cs`.
- **Tests removed** (ADR-411 Affected: the one place a test is removed, because what it tests is gone):
  - the "Play after build" cases in `tools/ide/PaneHost.Tests/ShellStatePlaySettingsTests.cs`, `tools/ide/PaneHost.Tests/StoryOpenFilesTests.cs`, `tools/ide/PaneHost.Tests/PlayHeaderTests.cs` and `tools/ide/PaneHost.Tests/ShellMenuAndReloadRouteTests.cs`;
  - the bottom-tab case at `tools/ide/PaneHost.Tests/PlayErrorsRouteTests.cs:285`.

  Every other test that names a moved surface follows it.

## Open items carried, not decided here

- **D13: a build that fails after a clean check has nothing to put in Problems.** The author sees only "build failed" until they look at the Build tab. Phase 8 carries this into its session summary unchanged.
- ADR-324 D3 (an underline names itself) stands and is not built in Chord Ava (`tools/ide/PaneHost/Shell/DiagnosticUnderlines.cs`). It is not part of ADR-411.
- **Issues:**
  - 892 may already be answered by `declarations` (see the citations); put to David in Phase 6. **Ruled 2026-12-06 (session e052e2):** answered. David, "a", to "Close 892 as answered. No `packages/world-index` change is needed." The issue is closed.
  - 893 (Research has no "Can the story be finished?").
  - 894 (whether a real build's source map points at a `.story` line).
  - 889, 867, 887 and 888 are placed in Phase 9.
- **Shortcut keys wait for one accessibility ADR (issue 897; R-4).** This plan binds no new key and designs no keyboard movement. ADR-357 D10's rule about where a keyboard step lands is not built for the new layout and takes a dated line in Phase 5 saying so.
- **The Swift head's own gates and release path are still in the repository.** No CI workflow builds it (`.github/workflows/build-platforms.yml` and `.github/workflows/publish-npm.yml` name neither `tools/ide` nor `xcodebuild`), and none of this plan's gates does. But `tools/ide/README.md:255` still lists `xcodebuild test -project tools/ide/SharpeeIDE.xcodeproj -scheme SharpeeIDE` as a local gate, and `tools/ide/package.sh` and `tools/ide/release-all.sh` are its release path. After Phase 4 they cannot find the folders the XcodeGen spec names (`tools/ide/project.yml:66`, `:73`, `:79`). Whether that gate and release path are retired is David's call. This plan neither fixes nor deletes them.
- Session 73a653's work is uncommitted: ADR-411's acceptance, the dated lines in ADRs 324, 358, 321 and 181, and the archived plan. It belongs in the first commit of this work or before it.

## Gates for every code phase

- **First, the pin.** Re-read the two version lines. If they differ, the bump and its lexer corpus come before any IDE test.
- **Mac:** `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj`, with DOTNET_ROOT and the three real-path variables set as absolute values, never through shell expansion. Each phase compares its count with the baseline and names every test it added, rewrote or removed.
- **Surface** (phases that touch the bundle): `npx vitest run --root tools/ide/web/testing-surface`, `npx tsc -p tools/ide/web/testing-surface/tsconfig.json`, and the bundle rebuilt with `bash tools/ide/build-testing-surface.sh`.
- **Generated types** (from Phase 6, if R-9 rules yes): `./repokit protocol --check`.
- **Linux:** `bash tools/ide/linux/run-in-container.sh test`, the series run.
- **Real pages** (from Phase 2): `bash tools/ide/check-real-pages.sh`. It opens a window on the Mac, so David is told before it starts.
- **On failure:** a failing gate is reported and waits. It is never re-run as a retry, and baseline failures are named, not fixed in passing.
  - **One exception, ruled 2026-12-05 (session 8b2853, Phase 2).** David, "b", to: "for the rest of this plan I fix and rerun without asking when the cause is in test code I wrote or in an expected value my approved change moved. A failure that points at product code still stops." Each such fix is named in the phase's record.
  - **Not covered by that ruling:** a compile error in product code. David was offered standing leave for those the same day and answered "A", the one fix in front of him, so each still stops and waits.
  - **A second exception, for Phase 6 only, ruled 2026-12-06 (session e052e2).** David, "b", to: "Fix compile errors in this phase's new code without asking. For the rest of Phase 6, a compile error in a file I wrote or changed this session is fixed and rebuilt, and each is named in the phase record. A failing test that points at product code still stops." It ends with Phase 6; from Phase 7 a compile error in product code stops and waits again.
- **The judge's own tests** (from Phase 2): `bash tools/ide/check-real-pages-test.sh`, whenever `tools/ide/check-real-pages.sh` or the probe's lines in `tools/ide/PaneHost/Shell/ShellWindow.PlayErrors.cs` change. It launches nothing.
- **Reinstalling:** no phase before Phase 9 needs a rebuilt and reinstalled app. Phases 2 to 8 demonstrate on the checkout build. Phase 4 also runs one unsigned macOS package build, which is not installed. Phase 9 needs a packaged 3.0.0 that David installs.

## Phases

The order is real where stated:
- Phase 1 gates all.
- Phase 2 comes before Phase 3, because the bottom panel's residents need a home before the frame changes.
- Phase 4 (the asset move) needs only Phase 1's rulings. It must come before Phase 5, the first phase that rebuilds a moved bundle. If R-10 is ruled no, it is ABANDONED and never runs.
- Phase 5 needs Phase 2, and Phase 4 if it runs.
- Phases 6 and 7 need only Phase 3's World tab slot.
- Phase 8 needs every surface it resets.
- Phase 9 needs all.

### Phase 1: Baseline the suites this work touches, take the rulings, and write the retirement notes
- **Tier**: Small
- **Budget**: 100
- **Domain focus**: the test floor (PaneHost.Tests, the surface's tests, the Linux container, the exit-state run, the repository's `test:ci`); the rulings R-1 to R-12; the records the Swift head's retirement left behind.
- **Entry state**: David has approved this plan, and the documentation work now uncommitted on main has been committed there at his "commit" (see "Branch"). This phase runs on main.
- **Deliverable**:
  1. **The pin, first.** Compare `tools/ide/PaneHost/Shell/ChordVersionCheck.cs:34` with `packages/chord/src/version.ts:431`. If the IDE is behind, bump it with a lexer corpus file before anything else runs (Platform changes, item 3).
  2. **The baseline.** One run of each suite, recorded verbatim with date and commit in `docs/work/chord-ava-right-side-layout/baseline.md` (new):
     - PaneHost.Tests with the variables set, plus the names of the tests that need the variables;
     - the surface's vitest and type check;
     - the Linux container's test run;
     - the exit-state run on a scratch copy of `test-stories/scullery`, with its game-error and Testing lines quoted;
     - `pnpm exec turbo run test:ci --continue`, naming every failing package and test. This settles the unexamined "2 failed / 212 passed, 70 failed / 1673 passed".
  3. **The rulings.** R-1 to R-12 are asked one at a time, each with its recommendation, and recorded in the table with David's words and the date. R-5 is read from the canvas through the artifact tools first, if they can open it.
     - Before R-9 is asked, this step lists what its form (ii) would move from `packages/world-index` into `packages/ide-protocol`, type by type and module by module, read from the source, with no edit under `packages/`.
     - If R-10 is ruled no, Phase 4's `**Status**` is set to ABANDONED, citing R-10, in the same edit that records the ruling. That is the terminal value `plan-phase.sh advance` passes over, so the phase never runs.
  4. **The notes.** The retirement notes and ADR-411's Parent entries listed under "Dated notes", Phase 1. ADR-351 Q-4 is asked, not written, and it is asked before anything is written on ADR-341.
- **Files**: `docs/work/chord-ava-right-side-layout/baseline.md` (new), `docs/work/chord-ava-right-side-layout/`, `docs/architecture/adrs/adr-409-singular-and-plural-forms.md`, `docs/architecture/adrs/adr-408-lens-findings-in-chord-writer.md`, `docs/architecture/adrs/adr-341-chord-writer-windows.md`, `docs/architecture/adrs/adr-411-chord-ava-right-side-layout.md`
- **Exit state**:
  - `docs/work/chord-ava-right-side-layout/baseline.md` holds one dated result per suite, with every failing test named.
  - Every ruling has a ruling and a date.
  - The three records carry the retirement note, and ADR-411's Parent names what R-1 and R-4 replaced.
  - Once David has this phase's work committed on main, the branch is cut from that commit (see "Branch").
- **Demonstration**:
  - `grep -n "passed\|failed" docs/work/chord-ava-right-side-layout/baseline.md` shows a count line for each of the five suites.
  - `grep -n "^| R-" docs/work/chord-ava-right-side-layout/plan-20261205-build-adr-411.md` shows no empty Ruling cell.
  - `grep -n "retired" docs/architecture/adrs/adr-409-singular-and-plural-forms.md docs/architecture/adrs/adr-408-lens-findings-in-chord-writer.md docs/architecture/adrs/adr-341-chord-writer-windows.md` shows the dated note in each.
  - Closes no acceptance criterion; every later one is measured against this floor.
- **Demonstrated**: 2026-12-05, session ae59f3, on main at `1e97fb665`. `grep -n "passed\|failed" docs/work/chord-ava-right-side-layout/baseline.md` shows the count lines: PaneHost.Tests on the Mac 766 passed, 0 failed; the surface's tests 296 passed, type check clean; PaneHost.Tests in the Linux container 766 passed, 0 failed; `test:ci` 72 of 73 tasks, the one failure the story-loader pair (70 failed, 1673 passed, in two documentation suites). The fifth suite, the exit-state run, has no count: its line in the baseline reads "reached done, exited 0", with `grep -c "FAILED"` on its log printing 0. `grep -c "| | |$"` on this plan printed 0: every ruling R-1 to R-12 has David's words and a date. `grep -c "retired"` printed 1, 3 and 3 for ADR-409, ADR-408 and ADR-341: each carries its dated note. ADR-411's Parent names what R-1 and R-4 replaced. One change from the deliverable as written: ADR-351 Q-4 was not taken by interview, because David answered it when asked ("MacOS Chord Ava is now primary"); his answer is folded into Q-4, and the part he was not asked stays open there. [reported by session, unverified]
- **Status**: DONE

### Phase 2: The report group — Problems and Game errors leave the bottom panel
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: the report group at the bottom of the right column (D5, D6); D10's first two triggers; D12's script. Compose diagnostics and runtime faults stay in separate tabs (ADR-324 D1).
- **Entry state**: Phase 1's exit holds, and the branch `chord-ava-right-side-layout` has been cut from main at Phase 1's commit; this is the first phase on the branch. R-5 and R-8 are ruled.
- **Deliverable**:
  - **The report group** sits under the work tabs, on the existing strip component, and folds to its strip by the existing fold idiom (Seams, row 19).
    - Its tabs are Problems, and Game errors only while there is one. Test run joins in Phase 5 with its log, so no tab is ever shown empty.
    - Folded, it shows the problem count.
  - **Problems** moves out of the bottom panel unchanged: the same records, the same click, and the fix buttons and Fix all (ADR-409 D7.2). A check that finds problems opens the group on Problems and leaves the work tab alone.
  - **Game errors** is one tab holding the two existing views (Seams, row 21). An error adds the tab and opens the group on it, also when the group is open on Problems. A new build's clear removes it. ADR-181's translator is unchanged.
  - **Removed, per the approved list:** the bottom panel, its Log tab, the rail's bottom-panel button, the toolchain reveal, Report's second write, the Diagnosis tab and the `bottomPanelVisible` key. The Build tab keeps all command output.
  - **One judge for the real pages.**
    - `tools/ide/PaneHost/Shell/ShellWindow.PlayErrors.cs#ProbePlayErrorsAsync` logs the Game errors tab, the group's state and the explanation's headings.
    - `tools/ide/check-real-pages.sh` (new) judges a run's log, and fails unless the log lists one error in the Game errors tab after the Play page itself threw. Given a story, it runs the checkout build's exit-state run on a scratch copy and judges that log.
    - `tools/ide/linux/run-in-container.sh`'s exit-state calls the same judge on its own log, in place of judging only the "done" line (`:436`). Both paths join ADR-411's Scope, dated.
  - **D8.** If R-5 names a report tab, the shell's explainer view is built here, with a light and dark token (ADR-297).
  - **Tests:**
    - `tools/ide/PaneHost.Tests/PlayErrorsRouteTests.cs` is moved: the tab appears with the error, shows its explanation, links to line 2, opens the group, and is gone after a build clears it.
    - New headless cases for AC-5; for AC-7's problems, game-error and clean-check cases; and for AC-10's for any explainer placed.
    - The tests that name the bottom panel follow it.
- **Files**: `tools/ide/PaneHost/Shell/`, `tools/ide/PaneHost/Theme/ThemeTokens.cs`, `tools/ide/PaneHost.Tests/`, `tools/ide/check-real-pages.sh` (new), `tools/ide/linux/run-in-container.sh`, `docs/architecture/adrs/adr-411-chord-ava-right-side-layout.md`, `docs/architecture/adrs/INDEX.md`, `docs/work/chord-ava-right-side-layout/`
- **Exit state**:
  - No bottom panel and no Diagnosis tab.
  - Problems and Game errors live in the report group and open it by D10.
  - The real Play page's game error is judged by one script, on the Mac and in the container.
- **Demonstration**:
  - `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` passes the moved Game errors cases and the AC-5 and AC-7 cases.
  - `bash tools/ide/check-real-pages.sh` exits 0 with the log's Game errors line quoted, and exits non-zero when given a copy of that log with the line removed.
  - `bash tools/ide/linux/run-in-container.sh test` matches the baseline.
  - Closes AC-5; AC-6 and AC-7 in part.
- **Demonstrated**: 2026-12-05, session 8b2853, on `chord-ava-right-side-layout`, uncommitted over `28f6f2f3f`. The pin was re-read first: 4.3.0 in both `tools/ide/PaneHost/Shell/ChordVersionCheck.cs:34` and `packages/chord/src/version.ts:431`. [reported by session, unverified]
  - **Mac.** `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj`, with DOTNET_ROOT and the three real-path variables set, printed "Passed!  - Failed:     0, Passed:   787, Skipped:     0, Total:   787". The baseline is 766: 3 cases removed (the bottom-tab theory, as approved) and 24 added (9 in `GroupFoldTests.cs`, 15 in `ReportGroupRouteTests.cs`).
    - The moved Game errors cases pass in `PlayErrorsRouteTests.cs`: `a_current_pages_error_adds_the_game_errors_tab_listed_explained_and_opened`, `selecting_an_error_explains_it_in_the_same_tab_and_a_frame_opens_its_line`, `the_explanations_link_opens_the_errors_place`, `clearing_empties_both_views_and_takes_the_tab_out_of_the_strip`, `a_real_build_clears_the_last_builds_errors` and `a_game_errors_tab_and_badge_survive_a_check_that_redraws_problems`.
    - AC-5 and AC-7's cases pass in `ReportGroupRouteTests.cs`: `a_check_that_finds_problems_lists_them_and_opens_the_group_without_moving_the_work_tab` (the rows, the count on the folded strip, the click to the line), `a_check_that_finds_problems_changes_a_group_open_on_game_errors_to_problems`, `a_clean_check_opens_nothing_and_folds_nothing`, `a_game_error_opens_the_folded_group_on_game_errors` and `a_game_error_changes_a_group_open_on_problems_to_game_errors`.
    - Tests that follow a surface, by file: `ShellLayoutTests.cs` (seven cases lose their bottom-panel lines; `a_replay_also_shows_a_pane_and_hides_a_panel_the_window_had_the_other_way` is now `a_replay_also_shows_a_pane_the_window_had_collapsed`); `ShellWindowRouteTests.cs`, `HeaderEditTests.cs` and `StoryIdentityTests.cs` read the Build log where they read the Log tab; `AppearanceAndFontPreferenceTests.cs` drops the Log tab's font lines; `PublishTests.cs:381` expects 7 work tabs, not 8.
  - **Real pages.** `bash tools/ide/check-real-pages.sh` exited 0 and printed "check-real-pages: passed — game errors: 1 listed in the Game errors tab, badge 1, report group open on Game errors, tabs Problems, Game errors". Given a copy of a real run's log with that line removed (`grep -vF`), `--log` exited non-zero with "FAILED — after the Play page threw, the log lists nothing in the Game errors tab". `bash tools/ide/check-real-pages-test.sh` printed "13 passed, 0 failed".
  - **Linux.** `bash tools/ide/linux/run-in-container.sh test` printed "Passed!  - Failed:     0, Passed:   787, Skipped:     0, Total:   787", the Mac's count. Beyond what this phase asked: `run-in-container.sh publish` and then `exit-state test-stories/scullery` ended "publish exit-state reached "app exit state: done", exited 0, and its real pages passed", with the judge's passed line above it.
  - **Not built, and why.** No explainer: R-5 names no report tab, so `tools/ide/PaneHost/Theme/ThemeTokens.cs` is untouched and AC-10 has no case here. AC-6's "two tabs with no game error" and AC-7's Test run cases wait for Phase 5, which adds that tab.
  - **Changes from the deliverable as written.**
    - The body grid's two column constants are `ProjectColumnIndex` and `RightColumnIndex`, so the right column's grid can be named `RightColumn` (David, "A", after the first build failed on the clash).
    - Removed with the panel though not cited line by line on the approved list, because nothing calls them once it is gone: `SetBottomPanelVisible`, `ShowBottomTab`, the three `Bottom…Tab` constants and the private `SetBadge`. The strip's badges are now set whole by `RefreshReportTabs`.
    - Added: `ActivateProblemAsync` and `ProblemRows`, the Problems row's double-tap as a seam a test can reach; `TabStripView.PressAt`, and tabs laid out on demand instead of at the last paint.
    - Outside the Files list: `tools/ide/check-real-pages-test.sh` (the judge's known-to-fail cases) and the "The real pages" section of `tools/ide/PaneHost/README.md`. The test's path is in ADR-411's Scope with the other two.
    - With Diagnosis out of `RightTab`, a `rightPanelTab` index that 2.0.2 saved for Documentation, Publish or World names the tab after it. Phase 3 stops reading that entry.
  - **Fixed and rerun under the gate section's exception:** the quoting in `check-real-pages-test.sh`'s helper (bash 3.2); `PublishTests.cs:381`; and this session's own `a_strip_with_no_chevron_…` case, whose premise was wrong and which is now `a_press_at_a_strips_right_edge_is_the_chevrons_only_while_one_is_drawn`, on a strip of its own. The first two were made before David's "b" and reported to him with it.
  - **The mutation check's three gaps are closed:** `news_arriving_at_an_open_group_leaves_it_at_the_height_the_author_dragged_it_to`, the Game errors to Problems case above, and the literals 30 and 10 in place of the constants.
- **Status**: DONE

### Phase 3: One right-hand column — the project list and Index become the top group
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: the window as the editor and one column (D1, D2), the six work tabs, and 3.0.0's own saved layout (D11).
- **Entry state**: Phase 2's exit holds; R-11 is ruled.
- **Deliverable**:
  - **The body** becomes the editor, a splitter and the right column, starting at half the window each and draggable. The rail and the left pane go.
  - **The top group** holds Project and Index as two tabs on the existing strip, and folds to it. View ▸ Project Pane (`tools/ide/PaneHost/Shell/ShellWindow.axaml.cs:390`) becomes that fold, under a plain name. If R-11 rules yes, the Index's Rooms section shows ADR-360 D8's room lens from the decoded fields, with the retired head's `tools/ide/SharpeeIDE/Compose/StoryIndex.swift` as the reference.
  - **The work tabs** are Play, Tests, World, Build, Docs, Publish, in that order. Index leaves the enum, and "Testing" and "Documentation" are renamed (`:2340`). The groups' heights follow the canvas.
  - **3.0.0's layout** replaces the 2.0.2 record in place under a new entry, `windowLayout`, reusing the state file's entry mechanism and the same-story replay rule (Seams, row 20).
    - `frame` and `divide` apply at every launch.
    - `topGroupOpen` and `workTab` (by name, never by index) replay for the same `storyFile` only.
    - The 2.0.2 `layout` entry is never read or written.
    - The defaults are 50/50, Play selected, Project and Index open, and the report group folded.
  - **D8** explainers on the tabs R-5 names among Project, Index, Build, Docs and Publish.
  - **Tests:**
    - AC-2 headless.
    - AC-1 headless over every work tab and the report tabs that exist; Phase 5 extends it to Test run.
    - AC-11 over a committed 2.0.2 state file `tools/ide/PaneHost.Tests/fixtures/shell-state-2-0-2.json` (new). The file holds a `layout` entry with a frame, both widths, both flags and a `rightPanelTab`, plus `recent` and `openFiles`. The window opens at the defaults, applies no `layout` value, and restores the recent stories and open files. The "report group folded after a clean build" clause waits for Phase 8.
    - `tools/ide/PaneHost.Tests/ShellLayoutTests.cs`, `tools/ide/PaneHost.Tests/ShellWindowRouteTests.cs`, `tools/ide/PaneHost.Tests/ProjectPaneLayoutTests.cs` and `tools/ide/PaneHost.Tests/WindowsMenuShapeTests.cs` follow.
    - The room lens's case, if built.
- **Files**: `tools/ide/PaneHost/Shell/`, `tools/ide/PaneHost.Tests/`, `tools/ide/PaneHost.Tests/fixtures/shell-state-2-0-2.json` (new), `docs/work/chord-ava-right-side-layout/`
- **Exit state**:
  - The window is the editor and one right column of three groups, with six work tabs in D2's order.
  - A 2.0.2 state file opens at 3.0.0's defaults and keeps its recent stories and open files.
  - Issue 886 has nothing left to fix.
- **Demonstration**:
  - `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` passes the AC-2 case, the AC-1 case so far, and the AC-11 case with its fixture read from disk.
  - `bash tools/ide/check-real-pages.sh` still exits 0.
  - `bash tools/ide/linux/run-in-container.sh test` matches the baseline.
  - Closes AC-2; AC-1 and AC-11 in part.
- **Demonstrated**: 2026-12-05, session 30629e, on `chord-ava-right-side-layout`, uncommitted over `55b11d945`. The pin was re-read first: 4.3.0 in both `tools/ide/PaneHost/Shell/ChordVersionCheck.cs:34` and `packages/chord/src/version.ts:431`. [reported by session, unverified]
  - **Mac.** `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj`, with DOTNET_ROOT and the three real-path variables set, printed "Passed!  - Failed:     0, Passed:   809, Skipped:     0, Total:   809". Phase 2 ended at 787: 5 cases removed (`ProjectPaneLayoutTests.cs`, deleted with David's approval; see the deletion list) and 27 added (12 in `RightColumnRouteTests.cs`, 8 in `IndexRoomLensRealPathTests.cs`, 7 more in `ShellLayoutTests.cs`).
    - AC-2 passes in `RightColumnRouteTests.cs`: `the_column_holds_three_groups_top_to_bottom_with_the_six_work_tabs_in_order`, `the_top_and_the_report_group_each_fold_to_a_strip_and_unfold_again`, and, for the half split, `ShellLayoutTests.a_window_with_nothing_saved_gives_the_editor_and_the_column_half_each` (695 px each of a 1400 px window).
    - AC-1 so far passes in `the_body_is_the_editor_a_divide_and_one_right_column` and `the_editor_stays_in_view_with_every_work_tab_and_every_report_tab_selected_in_turn` (six work tabs, Problems, Game errors, and the Index). Test run joins it in Phase 5.
    - AC-11 passes in `ShellLayoutTests.a_2_0_2_state_file_opens_at_the_defaults_and_keeps_its_recent_stories_and_open_files`, which reads `tools/ide/PaneHost.Tests/fixtures/shell-state-2-0-2.json` from disk: the window is 1400 by 900 with the divide at 0.5, not the fixture's 1180 by 760; the top group is open and Play is selected, not the fixture's hidden pane and eighth tab; the two recent stories and harbor's two open files with the second active come back; and the fixture's `layout` entry is byte-for-byte unchanged afterwards. The "report group folded after a clean build" clause waits for Phase 8.
    - The room lens (R-11) passes in `IndexRoomLensRealPathTests.cs`, over the real CLI's compile of `packages/chord/tests/fixtures/maze-sixteen.story` and a one-room story with no prose: "heading and description from the Maze 61 … the Maze 71", "own heading and description", "heading from its name · own description", and "heading from its name · no description" with the row marked.
    - Tests that follow a surface, by file: `ShellLayoutTests.cs` (rewritten for the new record); `ShellWindowRouteTests.cs` (`collapsing_the_project_pane_…` is `folding_the_top_group_takes_its_row_to_its_strip_and_unfolding_restores_it`; `the_rail_glyphs_ink_…` is `the_fold_chevrons_ink_differs_from_its_strip_in_either_palette`; the tab theory's names); `WindowsMenuShapeTests.cs` (the item's name; `ctrl_1_hides_the_project_pane_once` is `ctrl_1_folds_the_project_and_index_group_once`); `ReportGroupRouteTests.cs` (the column's row numbers, the six tab names, the top strip's chevron); `PublishTests.cs` (6 work tabs, not 7); `PlayHeaderTests.cs` (one tab name).
  - **Real pages.** `bash tools/ide/check-real-pages.sh` exited 0 and printed "check-real-pages: passed — game errors: 1 listed in the Game errors tab, badge 1, report group open on Game errors, tabs Problems, Game errors". That run's probe opens the Index in the top group.
  - **Linux.** `bash tools/ide/linux/run-in-container.sh test` printed "Passed!  - Failed:     0, Passed:   809, Skipped:     0, Total:   809", the Mac's count.
  - **Issue 886** (the rail button's glyph) has nothing left to fix: `git grep -n "ProjectToggle\|x:Name=\"Rail\"" -- tools/ide/PaneHost` prints nothing.
  - **What the plan left to this phase, as built.**
    - `divide` is the editor's share of the width the editor and the right column have between them (0 to 1, used only between 0.15 and 0.85), because both columns are star-sized; neither can be dragged under 240 px.
    - The top group opens at 250 px (the canvas's `Main` board) and its chevron points up while open, down while folded (the `ProblemsBottom` board). The work tabs keep at least 150 px, strip included.
    - Which of Project and Index is showing, and the groups' heights, are not saved; the plan names four entries and these are not among them.
    - A story with no saved layout opens with the top group open (D11's defaults), where 2.0.2 opened it as the window stood. An unbuilt story still opens on Docs: there is nothing to play until Phase 8 makes an open build (R-2).
    - No explainer: R-5 names none of Project, Index, Build, Docs or Publish.
    - `Test ▸ Testing Play Surface` keeps its name and now selects Tests. View ▸ Project Pane is View ▸ Project and Index on the key it had; no key was added (R-4).
  - **Changes from the deliverable as written.**
    - Removed with the surfaces the approved list names, though not cited there line by line: `SetProjectPaneVisible`, `_projectWidth`, `ProjectColumnIndex`, and the old record's `ProjectPaneWidth`, `PlayPaneWidth`, `ProjectPaneVisible`, `RightPanelTab` and `UsablePaneWidth`. David was told in the phase report.
    - Added: `ShellWindow.TopGroup.cs` and `ShellWindow.RightColumn.cs` (the column's rows and `FoldGroup`, the one binding of `GroupFoldRules` to the grid, which `SetReportGroupOpen` now uses too); `ThemeTokens.Warning`, a light and dark pair (ADR-297), for the room with no description; `TabStripView.StripBackground` and `ChevronInk`; `IndexPaneView.Rows`; `ProjectPaneView` measures its own height inside the group's scroll viewer.
    - The rail-glyph test could not follow the rail, so it reads the top strip's chevron ink against its strip.
  - **Stopped once, on product code.** The first full Mac run was 807 passed, 5 failed. Four causes were on the test side and were fixed and rerun under the gate section's exception: the bare story lacked `end before`; the Ctrl+1 test still read the left pane; the Index pane's place was read from visual ancestors, which it has none of until its tab shows; and one compile error, the rail-glyph test naming the removed rail. The fifth pointed at product code: `ProjectPaneView.Load` did not call `InvalidateMeasure()`, so the list kept its empty height inside the scroll viewer. It waited for David, who answered "a"; the line went in and the run above followed.
  - **The mutation check's findings are closed** with `a_room_that_is_also_another_kind_reads_its_kind_and_then_its_lens`, `a_dragged_grip_leaves_the_work_tabs_and_an_open_group_their_least_heights`, a save count across an open that replays a fold, and a lens-phrase check in place of an assertion that could not fail. Left as it reported them: no test draws the warning ink, and `MeasureOverride`'s infinite-width branch has none.
- **Status**: DONE

### Phase 4: Move the product assets out of the retired head's folder
- **Tier**: Small
- **Budget**: 100
- **Domain focus**: where Chord Ava's product assets live (R-10). Today the testing-surface bundle, the Docs bundle, the play themes and the app icon are built into, read from and packaged from `tools/ide/SharpeeIDE/Resources/`. No behaviour changes: the same files, read by the same code, from Chord Ava's own folder.
- **Entry state**: Phase 1's exit holds, on the branch. R-10 is ruled yes, and R-8 approved the moved paths as deletions. This phase depends on no layout work. It comes before Phase 5, the first phase that rebuilds a moved bundle.
  - **If R-10 is ruled no, this phase never runs.** Its `**Status**` reads ABANDONED (Phase 1, step 3), and `plan-phase.sh advance` passes over it to Phase 5.
  - Phase 5 then writes its bundle into `tools/ide/SharpeeIDE/Resources/testing-surface/` and Phase 9 writes the Docs bundle into `tools/ide/SharpeeIDE/Resources/docs-tab/`, each adding its path to ADR-411's Scope, dated.
- **Deliverable**:
  - **The move.** With `git mv`, into `tools/ide/PaneHost/Resources/`:
    - `testing-surface/` (2 tracked files), `docs-tab/` (177) and `play-themes/` (7);
    - the ten icon PNGs from `tools/ide/SharpeeIDE/Resources/Assets.xcassets/AppIcon.appiconset/`, into an `app-icon/` folder.

    The old paths are deleted per the approved list.
  - **Every reader and writer of a moved path follows.** Each file was read line by line on 2026-12-05. The coordinator also asked for the four extra files, and `git grep "SharpeeIDE/Resources"` outside the Swift head's own folders and the docs finds these and no others:
    - `tools/ide/web/testing-surface/build.mjs:21`: the bundle's output folder (and its header, line 7).
    - `tools/ide/web/docs-tab/build.mjs:40`: the output folder. The staging folder beside it (`:48`) and the path it prints at the end (`:349`) follow from it. Its header is line 8.
    - `tools/ide/vendor-play-themes.sh:33`: the themes' target folder (its header, lines 13 and 25).
    - `tools/ide/PaneHost/Hosting/RepoPaths.cs:188-204`: the three checkout paths, at lines 191, 196 and 204.
    - `tools/ide/package-avalonia.sh`: `:63`, the icon source, checked at `:110` and copied at `:224`; `:160`, the resources folder, read at `:189` for the Docs bundle's Chord version and at `:195-198` for the asset loop.
    - `tools/ide/package-avalonia-linux.sh`: `:77`, the resources folder, read at `:134` (the Docs bundle's Chord version) and at `:156-159` (the asset loop that stages the three assets beside the app).
    - `tools/ide/package-avalonia-linux-test.sh`: it builds its scratch tree in the old shape:
      - `:95-96` makes the three asset folders;
      - `:107-108` stub the surface and a theme;
      - `:112` writes a stale Docs index;
      - `:141-142` is the Docs build's stand-in, which writes the index and prints the old path;
      - `:334` is the "a product asset is missing" case, which removes the old play-themes folder.

      It follows the move, so the copied packager and the scratch tree agree; left alone, the suite fails.
    - `tools/ide/linux/run-in-container.sh:119`: the 512 px icon that `vpk pack` takes at `:557`.
    - `tools/ide/art/make-app-icon.sh:48`: where it writes the icon PNGs (its header, line 6).
    - `tools/ide/build-testing-surface.sh:3` and `tools/ide/build-docs-tab.sh:3`: header comments only. The output path is each `build.mjs`'s.
    - `sonar-project.properties:8` and `.sonarcloud.properties:7`: both exclude `tools/ide/SharpeeIDE/Resources/testing-surface/**` (the generated bundle) from analysis. They follow, so the bundle stays excluded.
    - `tools/ide/README.md:176` and `:199`: the layout description.
  - **These stay with the retired head, untouched:**
    - `tools/ide/project.yml`. It is the Swift head's XcodeGen spec, whose lines 55-58 and 66-89 name the Resources folders as Xcode folder resources. It also holds the version line (`:220-221`) that all three Chord Ava release scripts read, so it stays where it is. After the move, its references at `:66`, `:73` and `:79` name folders that no longer exist. Building the Swift head is not this plan's work.
    - `tools/ide/vendor-story-templates.sh` and `tools/ide/SharpeeIDE/Resources/story-templates/`. Only the Swift head reads that mirror (`tools/ide/project.yml:89`); Chord Ava takes devkit's template from the toolchain or from `packages/devkit` (`tools/ide/PaneHost/Hosting/RepoPaths.cs:270-292`). They stay.
    - The asset catalog's two `Contents.json` files under `tools/ide/SharpeeIDE/Resources/Assets.xcassets/`. They are Xcode metadata that only the Swift head reads.
  - **The Swift head can no longer build from its folder after this phase.** That is the cost R-10 names. Whether its remaining gate and release path are retired is an open item for David (Open items).
  - **Scope.** The edited paths outside ADR-411's Scope join it with a dated line: `tools/ide/web/docs-tab/build.mjs`, the packaging, container and icon scripts, and the two analysis files. Then `adr-index.sh` is re-run.
- **Files**: `tools/ide/PaneHost/Resources/` (new), `tools/ide/SharpeeIDE/Resources/`, `tools/ide/web/testing-surface/build.mjs`, `tools/ide/web/docs-tab/build.mjs`, `tools/ide/vendor-play-themes.sh`, `tools/ide/PaneHost/Hosting/RepoPaths.cs`, `tools/ide/package-avalonia.sh`, `tools/ide/package-avalonia-linux.sh`, `tools/ide/package-avalonia-linux-test.sh`, `tools/ide/linux/run-in-container.sh`, `tools/ide/art/make-app-icon.sh`, `tools/ide/build-testing-surface.sh`, `tools/ide/build-docs-tab.sh`, `sonar-project.properties`, `.sonarcloud.properties`, `tools/ide/README.md`, `docs/architecture/adrs/adr-411-chord-ava-right-side-layout.md`, `docs/architecture/adrs/INDEX.md`, `docs/work/chord-ava-right-side-layout/`
- **Exit state**: every product asset Chord Ava builds, reads or packages lives under `tools/ide/PaneHost/Resources/`. Nothing outside the Swift head's own spec and its story-template mirror names `tools/ide/SharpeeIDE/Resources/`, and no behaviour has changed.
- **Demonstration**: each of these fails if any reader still points at the old folder.
  - `bash tools/ide/build-testing-surface.sh` and `bash tools/ide/build-docs-tab.sh` each print their new output path. Afterwards, `git status --short tools/ide/SharpeeIDE/Resources` shows only this phase's deletions and nothing written there.
  - `git grep -n "SharpeeIDE/Resources" -- tools/ide sonar-project.properties .sonarcloud.properties ':!tools/ide/SharpeeIDE' ':!tools/ide/SharpeeIDETests' ':!tools/ide/project.yml' ':!tools/ide/vendor-story-templates.sh'` prints nothing.
  - `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` matches the baseline.
  - `bash tools/ide/check-real-pages.sh` exits 0. Its run reads the moved bundles through `RepoPaths`.
  - `bash tools/ide/package-avalonia-linux-test.sh` passes.
  - After `./repokit build`, `bash tools/ide/package-avalonia.sh --arch arm64 --no-sign` (the primer's rehearsal command, `tools/ide/README.md:74`) completes. It stops with "missing product asset" (`tools/ide/package-avalonia.sh:196`) or "no app icon source" (`:110`) if anything is not found. It is a rehearsal bundle that cannot ship, and it is not installed.
  - Closes no acceptance criterion.
- **Demonstrated**: 2026-12-05, session 30629e, on `chord-ava-right-side-layout`, uncommitted over `8eefb4f1b`. The pin is 4.3.0 in both places, re-read this session. [reported by session, unverified]
  - **The move.** `git status --short` showed 196 renames into `tools/ide/PaneHost/Resources/`: `testing-surface/` (2), `docs-tab/` (177), `play-themes/` (7) and `app-icon/` (10). `tools/ide/SharpeeIDE/Resources/` now holds `Assets.xcassets` (its two `Contents.json` files) and `story-templates`.
  - **The builds write to the new folder.** `bash tools/ide/build-testing-surface.sh` printed "testing-surface bundled → …/tools/ide/PaneHost/Resources/testing-surface"; `bash tools/ide/build-docs-tab.sh` printed "docs tab: 167 pages in nav order, 6 excluded by EXCLUDED_GROUPS/EXCLUDED_PAGES, 6 images (Chord 4.3.0) -> tools/ide/PaneHost/Resources/docs-tab". Afterwards `git status --short tools/ide/SharpeeIDE/Resources` showed only the renames out of it, and nothing written there.
  - **The search.** `git grep -n "SharpeeIDE/Resources" -- tools/ide sonar-project.properties .sonarcloud.properties ':!tools/ide/SharpeeIDE' ':!tools/ide/SharpeeIDETests' ':!tools/ide/project.yml' ':!tools/ide/vendor-story-templates.sh'` prints nothing. The comments this phase wrote about where the assets used to live, and `tools/ide/README.md`'s row for the folder the retired head keeps, are worded without the path, so the search stays a test of readers and writers.
  - **Mac.** `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` printed "Passed!  - Failed:     0, Passed:   809, Skipped:     0, Total:   809", Phase 3's count.
  - **Real pages.** `bash tools/ide/check-real-pages.sh` exited 0 with "check-real-pages: passed — game errors: 1 listed in the Game errors tab, badge 1, report group open on Game errors, tabs Problems, Game errors".
  - **The Linux packager's tests.** `bash tools/ide/package-avalonia-linux-test.sh` printed "61 passing, 0 failures".
  - **The macOS rehearsal.** After `./repokit build` ("=== build complete ==="), `bash tools/ide/package-avalonia.sh --arch arm64 --no-sign` ended "package-avalonia: OK (arm64)". The app it built holds `testing-surface`, `docs-tab`, `play-themes` and `ChordAva.icns` under `Contents/Resources`. It was not installed.
  - **Linux.** `bash tools/ide/linux/run-in-container.sh test` printed "Passed!  - Failed:     0, Passed:   809, Skipped:     0, Total:   809".
  - **Other records.** ADR-361 and ADR-397 name the folder in their Scope lines: each Scope now gives the new path and carries a dated line. ADR-404 names it only in its account of past work (line 34) and is left as written. ADR-411's Scope gains the eleven edited paths outside it, with a dated line under Affected. `adr-index.sh` was re-run.
  - **Changes from the deliverable as written.**
    - `tools/ide/art/make-app-icon.sh` no longer writes `Contents.json`: that file is Xcode metadata that stays with the retired head, and the script's target is now a plain folder of images.
    - The packagers' variable `SWIFT_RESOURCES` is `PRODUCT_ASSETS`.
    - The Docs rebuild changed one committed page, `docs-tab/pages/chord-writer.html`: its status-bar example reads "Chord Writer 2.0.2" where the committed bundle said 2.0.1. The website page had moved on and the bundle had not been rebuilt since.
    - `tools/ide/README.md` says, where it describes the macOS head's build, that the head no longer builds from this checkout (issue 896).
    - The container's Linux `pack`, which reads the 512 px icon from its new path, was not run; this phase did not ask for it.
- **Status**: DONE

### Phase 5: Tests becomes Lines and Cards, and the run becomes a log the page owns
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: the Testing surface split three ways on the one-owner boundary set above (D3, D4); D10's third trigger; the real Testing page under an automated check (the AC-3 gap).
- **Entry state**: Phase 2's exit holds, and Phase 4's unless R-10 ruled no. R-1 and R-4 are ruled.
- **Deliverable**:
  - **In the bundle:**
    - `tools/ide/web/testing-surface/src/cards.ts#ensureLayout` stops building the run column.
    - Lines and Cards become two tabs, and picking a line visits it (Seams, row 6) under the title function.
    - The page posts its run snapshot after each fold.
    - A log-only boot renders that snapshot with the existing run-column code (D4's contents; a second run replaces the first). It never posts `{tree:…}`.
    - The page exposes its guarded run. Failure navigation goes where R-4 says. The restore of the last run follows R-1.
    - The 258 px and 280 px columns go from `tools/ide/web/testing-surface/src/surface.css`.
  - **In the shell:**
    - The report group gains Test run, hosting the log view served by `tools/ide/PaneHost/Hosting/PaneServer.cs`.
    - The host passes the page's snapshot into the log view and forwards log gestures to the Testing view by id, all on the existing door.
    - The folded strip shows the snapshot's verdict and a Run button that calls the page's run, with Play, World or Build selected. `tools/ide/PaneHost/Shell/ShellWindow.axaml.cs#RunTestsAsync` no longer selects Tests.
    - A failing run opens the group on Test run; a passing one opens nothing.
  - **The real page.** The exit-state run gains a Tests probe on a test story with at least two lines, checked at the phase's start (`test-stories/orchard` and `test-stories/ferry` have the most segment files).
    - It picks a line other than the first and logs the Cards title and the cards shown.
    - With Play selected, it starts a run from the strip and logs the log view's verdict and rows.
    - If R-5 names Lines or Cards, it logs the count of explainers on each.
    - `tools/ide/check-real-pages.sh` fails unless these lines show. This is AC-3's real-page run, and AC-10's DOM half where it applies.
  - **The dated notes** listed under "Dated notes", Phase 5.
  - **Tests:**
    - The surface's own tests: the tab model, the title function, the snapshot round trip (the log renders from the snapshot what the page renders from its state), and a second run replacing the first.
    - Headless: the strip's verdict and Run button; AC-7's failing-run, passing-run, "open on Test run, changes to Game errors" and "between builds nothing folds it" cases; AC-6's "two tabs with no game error"; AC-1 over Test run.
    - `tools/ide/web/testing-surface/tests/lock-gesture-real-path.test.ts` and `tools/ide/PaneHost.Tests/TestingSurfacePostsTests.cs` pass unchanged.
- **Files**: `tools/ide/web/testing-surface/`, `tools/ide/PaneHost/Resources/`, `tools/ide/SharpeeIDE/Resources/testing-surface/`, `tools/ide/PaneHost/Shell/`, `tools/ide/PaneHost/Hosting/`, `tools/ide/PaneHost.Tests/`, `tools/ide/check-real-pages.sh`, `docs/architecture/adrs/`, `docs/work/chord-ava-right-side-layout/`
- **Exit state**:
  - The Tests tab is Lines and Cards, and the run lives in the report group's Test run log, drawn from the one run the Testing page owns.
  - A run can be started and read from any tab, and a failing run opens the group on Test run.
  - The real Testing page is judged by the same script as the game error.
- **Demonstration**:
  - `npx vitest run --root tools/ide/web/testing-surface` and `npx tsc -p tools/ide/web/testing-surface/tsconfig.json` pass with the new cases.
  - `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` passes the AC-1, AC-4, AC-6 and AC-7 cases.
  - `bash tools/ide/check-real-pages.sh` exits 0 with the Cards title, the log's verdict and the Game errors line quoted from the log.
  - `bash tools/ide/linux/run-in-container.sh test` matches the baseline.
  - Closes AC-1, AC-3, AC-4, AC-6 and AC-7.
- **Demonstrated**: 2026-12-06, session d45e72, on `chord-ava-right-side-layout`, uncommitted over `c6acf888d`. The pin was re-read first: 4.3.0 in both `tools/ide/PaneHost/Shell/ChordVersionCheck.cs:34` and `packages/chord/src/version.ts` (`CHORD_LANGUAGE_VERSION`). Every count below is this session's own run of the named command on the final code. [reported by session, unverified]
  - **Surface.** `npx vitest run --root tools/ide/web/testing-surface` printed "Test Files 32 passed (32), Tests 342 passed (342)"; the baseline is 296. `npx tsc -p tools/ide/web/testing-surface/tsconfig.json` printed nothing. `bash tools/ide/build-testing-surface.sh` rebuilt the bundle. Added: `tabs.test.ts` (6, AC-3's tab model and title), `boot-mode.test.ts` (4), `run-snapshot.test.ts` (26: the round trip, a second run replacing the first, a cleared run, the strip, `failureHeaderOf`, `RunSnapshotOutbox`), `turn-pacer.test.ts` (10). `tests/lock-gesture-real-path.test.ts` is unchanged and passes.
  - **Mac.** `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj`, with DOTNET_ROOT and the three real-path variables set, printed "Passed!  - Failed:     0, Passed:   839, Skipped:     0, Total:   839". Phase 4 ended at 809; 30 added.
    - AC-4's strip, in `TestRunRouteTests.cs`: `the_strip_carries_a_run_button_and_no_verdict_and_the_button_is_off_until_a_storys_page_is_loaded`, `a_snapshot_from_the_testing_page_sets_the_strips_verdict_and_reaches_the_log_as_it_was_posted`, `a_second_runs_snapshot_replaces_the_first_on_the_strip_and_in_the_log`, `the_folded_strips_run_button_starts_a_run_and_leaves_the_work_tab_showing` (Play, World, Build).
    - AC-6's "two tabs with no game error": the first of those, and the tab lists in `PlayErrorsRouteTests.cs` and `ReportGroupRouteTests.cs`.
    - AC-7: `a_failing_run_opens_the_folded_group_on_test_run` and `a_passing_run_opens_nothing` (both through the vendored toolchain's real `sharpee test --tree --json`, the first on a tree with a claim planted to fail), `a_failing_run_changes_a_group_open_on_problems_to_test_run_at_the_height_it_had`, `open_on_test_run_the_group_changes_to_game_errors_when_a_game_error_arrives`, `between_builds_a_passing_run_does_not_fold_a_group_a_failing_run_opened`.
    - AC-1 over Test run: `the_editor_stays_in_view_with_every_work_tab_and_every_report_tab_selected_in_turn` in `RightColumnRouteTests.cs`.
    - `TestingSurfacePostsTests.cs` is unchanged and passes.
  - **Real pages.** `bash tools/ide/check-real-pages.sh --timeout 420` (its default story is now `test-stories/orchard`) exited 0 and printed "passed — tests: picked line 4 of 4 (wait), settled=True; Cards title "Cards (wait)", names the picked line=True, showing cards, 17 card(s) shown", "passed — tests: test run log: verdict "✓ All 4 lines pass", 4 line row(s), same as the strip=True, sections derived rules, coverage, lens" and "passed — game errors: 1 listed in the Game errors tab, badge 1, report group open on Game errors, tabs Problems, Test run, Game errors". `bash tools/ide/check-real-pages-test.sh` printed "56 passed, 0 failed" (13 before the phase), one log per defect the judge must catch.
  - **Linux.** `bash tools/ide/linux/run-in-container.sh test` printed "Passed!  - Failed:     0, Passed:   839, Skipped:     0, Total:   839", the Mac's count. The container's `exit-state` was not run.
  - **A defect found and fixed in the phase, at David's "a"** (to "Fix the visit in this phase"). A line visit in the Testing page stalled: on orchard the page's driver traced "boot line orccomb1: no opening in 15s" after 15.1 s, and the same run from a scratch worktree at `c6acf888d` printed the same trace, so it predated this work. With it, picking a line changed the tab and the title and bound none of the line's own cards (15 shown, the path's). The cause: the host relays records in batches, and the new game's opening can arrive in the same batch as the restart fence, before the driver has begun waiting for it. `tools/ide/web/testing-surface/src/turn-pacer.ts` (new) keeps a turn that lands between a driver fence and the driver's next wait. After it, the same run traces "boot line orccomb1: ok" after 0.1 s and the picked line shows 17 cards. The judge now requires each visit's trace to end `ok` or at the story's ending.
  - **Changes from the deliverable as written.**
    - The strip shows the verdict and the Run button whether the group is folded or open, because the log has no Run button of its own.
    - The snapshot carries only what the log draws: each line keeps the one command its first failure names, and the baseline stays with the page.
    - A row or a step in the log brings the Tests tab forward; the switch and its filter leave the work tab alone.
    - No explainer: R-5 names neither Lines nor Cards, so the probe logs no explainer count.
    - The real-page judge asks for more than the deliverable lists, because mutation-verification found each unproven: the Lines tab read back after its click, the strip's button reading Running, a row clicked in the log, the log's "failures only" switch both ways, and the page's reset.
    - `tools/ide/check-real-pages.sh` defaults to `test-stories/orchard` (four lines); `test-stories/scullery` has one line and now fails the judge by design. `tools/ide/PaneHost/README.md`, `tools/ide/README.md` and the comment in `tools/ide/linux/run-in-container.sh` name orchard.
    - Outside the Files list: `tools/ide/check-real-pages-test.sh`, `tools/ide/linux/run-in-container.sh` (a comment), `tools/ide/README.md`, `tools/ide/PaneHost/README.md`.
  - **R-1 in this phase is Claude's reading, not David's words.** The page has the one reset (`resetRun` on its entry: the log, the colours on Lines, the failure list and the saved last run together), and the real-page run proves it empties all four. No build calls it; that is Phase 8's "the page resets the run as R-1 says". Until then a rebuild reloads the page and the last run is restored from the sidecar, as in 2.0.2. David was told this with the phase report and can correct it.
  - **Fixed and rerun under the gate section's exception:** three assertions that Game errors is the strip's second tab (`ReportGroupRouteTests.cs` twice, `PlayErrorsRouteTests.cs` once; it is the third), and this session's own snapshot fixture, whose `cause` lacked fields the wire guard requires.
  - **The mutation check** reported no RED, 3 YELLOW and 7 uncovered. Closed, except two things no real page proves: a step to a derived failure marking its row in the log, and the switch's filter text. Orchard has no failing derived rule to step to; `failureHeaderOf`'s cases cover the stop at the data level.
  - **Dated notes written:** ADR-357 D6 and D10, ADR-408 D1 and its Consequences line, ADR-367 D6, ADR-277 D2. No header changed.
- **Status**: DONE

### Phase 6: World becomes Map and Research, read from one generated document
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: Research as eight plain questions answered from the last build (D7, D9), read through one typed reader. ADR-321 D6 holds: the lists are things to look at, never errors.
- **Entry state**: **Gate:** R-9 is ruled, and whatever `packages/` change its form needs (the types' move under form (ii), or a type the generator refuses under form (i)) is discussed first. Phase 3's exit holds; R-6 is ruled.
- **Deliverable**:
  - **One reader, if R-9 rules yes.** The world-index document's types join the generator's spec (`tools/repokit/src/commands/protocol-spec.ts`) from the home R-9 rules, and `./repokit protocol` emits them into `tools/ide/PaneHost/Generated/`.
    - Map and Research read the generated document.
    - The hand-typed wire records and both untyped reads go, per the approved list, and the role string is parsed in one place.
    - ADR-352's Scope and ADR-411's take dated lines.
  - **World** is Map and Research; the Reach and Incomplete tabs go.
  - **Research** lists D7's eight questions in D7's order and words.
    - Each answer counts the rows of the list it opens (Seams, row 11). It reads "Nothing found" at zero and "Click to see the list." otherwise, and a click opens the list.
    - Questions 3 and 4 leave out what the author ignored.
  - **The lists** use two existing views (Seams, row 12):
    - Question 1: rooms never reached, exits that never open, exits to nowhere, things never held.
    - Question 2: per R-6.
    - Question 3: undescribed, with "Write the description" and the All / Remaining / Ignored switch.
    - Question 5: skews, collisions, unplaced.
    - Question 6: what unlocks what.
    - Question 7: progression.
    - Question 8: `vocabulary`, the parser's words for each thing (Seams, row 15).
    - Question 4: the existing nouns list without Undescribed, until Phase 7.
    - Every row jumps to its declaration through `declarations` (Seams, row 16). Names come from `declarations`, and nothing is worked out in C#.
  - **ADR-411 D7's table** and its issue-892 Consequence are amended per R-6, and the question of whether issue 892 is answered goes to David.
  - **The open question** survives tab switches. A build keeps it (wired in Phase 8).
  - **D8** explainers on Map and Research if R-5 names them.
  - **Tests:**
    - `tools/ide/PaneHost.Tests/WorldIncompleteRealPathTests.cs` is extended over real analyses of `test-stories/lodge` and `test-stories/scullery`. Every answer agrees with the story's world-index lists, a click opens its list, and question 3 with every item ignored reads "Nothing found" while its Ignored view shows them.
    - `tools/ide/PaneHost.Tests/WorldReachViewTests.cs` and `tools/ide/PaneHost.Tests/WorldSourceEditTests.cs` follow.
    - The exit-state run's World probe logs Map and Research.
- **Files**: `tools/repokit/src/commands/protocol-spec.ts`, `tools/ide/PaneHost/Generated/`, `tools/ide/PaneHost/Shell/`, `tools/ide/PaneHost.Tests/`, `docs/architecture/adrs/`, `docs/work/chord-ava-right-side-layout/`
- **Exit state**:
  - World is Map and Research, read from one typed document.
  - Research answers all eight questions from the last build, by the one counting rule.
  - Every list but question 4's is in its final form.
- **Demonstration**:
  - `./repokit protocol --check` passes, if R-9 ruled yes.
  - `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` passes the extended real-path cases on lodge and scullery, each answer quoted against the story's own list.
  - `bash tools/ide/check-real-pages.sh` exits 0.
  - AC-8 in part (question 4's ignore case waits for Phase 7).
- **Demonstrated**: 2026-12-06, session e052e2, on `chord-ava-right-side-layout`, uncommitted over `7d67be44a`. The pin was re-read first: 4.3.0 in both `tools/ide/PaneHost/Shell/ChordVersionCheck.cs:34` and `packages/chord/src/version.ts:431`. Every count below is this session's own run of the named command on the final code. [reported by session, unverified]
  - **The entry gate.** R-9 was ruled form (i) by David's "a" (recorded under "What R-9's forms would move"), so nothing changed under `packages/`. The generator's refusals were fixed in `tools/repokit/src/commands/protocol-model.ts`.
  - **Generated types:** `./repokit protocol --check` printed "generated protocol types match the TypeScript wire contract". `npx vitest run` in `tools/repokit`: 152 passing, 1 skipped, 0 failures; of those, `protocol.test.ts` is 23 passing (14 before, 9 added).
  - **Mac:** `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj`, with DOTNET_ROOT and the three real-path variables set: "Failed: 0, Passed: 851, Skipped: 0, Total: 851" (839 before).
    - Rewritten: `WorldReachViewTests.cs`, 10 cases to 13. Five cases about the Reach tab's headline went with the headline, and the "nothing written" row case went with R-6; neither is on the approved deletion list, and David was told with the phase report. The section, wording and reader cases are new or follow.
    - Added to `WorldIncompleteRealPathTests.cs`: 9 cases. Lodge's answers are 0, 0, 0, 35, 0, 2, 2, 13 and scullery's are 0, 0, 1, 15, 0, 0, 0, 8, each equal to the length of the same file's own lists read as plain JSON.
  - **Linux:** `bash tools/ide/linux/run-in-container.sh test`: "Failed: 0, Passed: 851, Skipped: 0, Total: 851". A first attempt did not start because the command lacked the two fixture variables, and a run on the code before the last five tests gave 846.
  - **Real pages:** `bash tools/ide/check-real-pages.sh --timeout 420` printed its three "passed" lines and no failure; its exit code was not seen, because the command was piped. A second `--app-exit-state` run on a copy of orchard with the log kept was judged by `check-real-pages.sh --log`, exit 0. That log's World probe reads "world tabs: Map | Research", lists the eight questions with their answers (56 nouns and 17 things with words; the rest "Nothing found"), and opens each question.
  - **Mutation check:** 0 RED, 2 YELLOW, 7 unasserted mutations or rejections, and one defect (a question could be opened with no analysis and sprang open on the next build). All closed in the phase: `Open` is refused with no analysis, and five cases were added for the map after a load, an unreadable document, the candidate list's shape per question, question 4's ignore count, and a finding row that names nowhere.
  - **Fixed under the Phase 6 compile exception (David's "b"):** one, a missing `using Avalonia.Controls.Primitives;` in the new `WorldResearchView.cs`.
  - **AC-8 in part,** as planned: question 4's words and headings wait for Phase 7.
  - **Not shown:** the yellow explainer and the question rows were read back through the view in the headless window, not looked at in the app. David reads them at AC-12.
- **Status**: DONE

### Phase 7: Question 4 — the nouns list in D7's words
- **Tier**: Medium
- **Budget**: 250
- **Domain focus**: Research question 4, "Can the player use the nouns in your descriptions?" (D7's second table, D9).
- **Entry state**: **Gate: R-7 is ruled.** If (a), and David gives his go after the discussion, the `packages/world-index` field lands at the start of this phase, with its schema bump, its world-index test and the regenerated types. The grouping reads it from `declarations`. Phase 6's exit holds.
- **Deliverable**:
  - The kinds read Synonyms, Ambiguous and Not in the game (`tools/ide/PaneHost/Shell/WorldCandidates.cs:173-176`). The buttons read Add as scenery and Ignore (`:407-410`). "In prose", "Show" and "Stop ignoring" keep their names.
  - The list is grouped under "In item descriptions" and "In room and scenery descriptions", headings in one list.
    - The Story, Tools and Atmosphere tabs (`:329-332`) and the class row go.
    - A "Not in the game" noun takes its group from the description it sits in.
  - The All / Remaining / Ignored switch stays inside the list.
  - **Read and ruled 2026-12-06 (session e052e2), before the C# work:**
    - "The class row go" above is wrong against the record. The canvas's chosen board "Research, one question opened" keeps one row of three kind tabs (its note: "Three tabs: Synonyms (was Missing word), Ambiguous, Not in the game (was No object) … One row of tabs. Today's has three."), and ADR-411 D7's table renames the kinds and turns only the Story, Tools, Atmosphere row into headings. The kind row stays, with three kinds; the band row goes. David was told.
    - The same board draws one card per passage with a row per noun, a grey line describing the kind, and "0 ignored" in place of the switch. D7 and this plan keep today's cards and the switch, so those are not built. David was told.
    - **Nouns in text that belongs to no thing** (lodge 3, orchard 10): David, "2a", to "A third heading, shown only when it has something: 'In other text', after the two D7 names."
    - **`WorldIndexSchemaTests`' cross-head constant case (issue 902):** David, "1a", to "Remove the case. Chord Ava's constant is now generated, so there is nothing hand-bumped left to keep in step. The other three cases in that file stay."
  - **Tests:**
    - If R-7 ruled (a), world-index's own test for the new field.
    - The extended real-path cases for AC-9 and for AC-8's question 4 ignore case. The ambiguous case keeps its committed document fragment, under the existing stub justification in `tools/ide/PaneHost.Tests/WorldIncompleteRealPathTests.cs`.
    - AC-10's headless case over every shell tab with an explainer.
- **Files**: `packages/world-index/src/document.ts`, `packages/world-index/tests/`, `tools/ide/PaneHost/Generated/`, `tools/ide/PaneHost/Shell/`, `tools/ide/PaneHost.Tests/`, `docs/architecture/adrs/adr-411-chord-ava-right-side-layout.md`, `docs/work/chord-ava-right-side-layout/`
- **Exit state**: question 4's list reads as D7 draws it, grouped from a published fact; its count leaves out ignored nouns; and every tab with an explainer has exactly one.
- **Demonstration**:
  - `pnpm --filter '@sharpee/world-index' test` passes with the new field's case, if R-7 ruled (a).
  - `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` passes the AC-8, AC-9 and AC-10 cases.
  - `bash tools/ide/linux/run-in-container.sh test` matches the baseline.
  - Closes AC-8, AC-9 and AC-10.
- **Demonstrated**: 2026-12-06, session e052e2, on `chord-ava-right-side-layout`, uncommitted over `28dbb52a9`. The pin is 4.3.0 in both places, re-read this session. Every count below is this session's own run of the named command on the final code. [reported by session, unverified]
  - **The platform field (R-7):** `declarations` carries `scenery` and the schema is `world-index/5`. `pnpm --filter '@sharpee/world-index' exec vitest run`: 268 passing, 1 skipped, 0 failures, with the new `tests/declarations.test.ts` (4 cases on lodge: exactly the notice and the valve are scenery). `pnpm --filter '@sharpee/devkit' exec vitest run src/commands/world-index.test.ts`: 10 passing. Four hard-coded `world-index/4` expectations moved to 5. `./repokit protocol` regenerated both targets and `--check` printed "generated protocol types match the TypeScript wire contract".
  - **The staged toolchains** were rebuilt with `bash tools/ide/vendor-toolchain.sh … --force`, Mac and Linux, so the real-path tests read the new analyzer. The Mac one prints `world-index/5` for lodge, with `scenery` true on the notice and the valve.
  - **Mac:** `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj`, with DOTNET_ROOT and the three real-path variables set: "Failed: 0, Passed: 856, Skipped: 0, Total: 856" (851 before). Removed, at David's "1a": `WorldIndexSchemaTests`' cross-head constant case. Added to `WorldIncompleteRealPathTests.cs`, 6 cases:
    - AC-9: lodge's 31 nouns not in the game sit 9, 19 and 3 under the three headings and its 4 synonyms 1, 3 and 0, each equal to a count worked out from the same file read as plain JSON; a passage is grouped by what its owner is declared as; the card's buttons read "Add as scenery", "In prose", "Ignore" and "Stop ignoring"; the list has exactly one tab strip, titled "Synonyms · 4", "Ambiguous · 0", "Not in the game · 31".
    - AC-8, question 4's ignore case, on scullery: with all 15 nouns ignored the answer reads "Nothing found" and the Ignored view lists all 15 under their headings.
    - AC-10: the window holds exactly one explainer, Research's, in a row above everything else Research shows, on the question list, with each of the eight questions open, and with no analysis; neither list holds one.
  - **Linux:** `bash tools/ide/linux/run-in-container.sh test`: "Failed: 0, Passed: 856, Skipped: 0, Total: 856".
  - **Real pages:** `dotnet run … --app-exit-state` on a copy of orchard exited 0, and `bash tools/ide/check-real-pages.sh --log` on its log exited 0 with its three "passed" lines. The log's World probe reads "tabs: Synonyms · 14 | Ambiguous · 0 | Not in the game · 42" and "In item descriptions · 8 | In room and scenery descriptions · 24 | In other text · 10" for the nouns not in the game.
  - **Mutation check:** 0 RED, 2 YELLOW, 4 unasserted branches, no defect. All closed with test changes.
  - **No compile error** needed fixing; the Phase 6 exception was not used.
  - **Not built, and David was told:** the chosen board's one card per passage, its grey line describing the kind, and "0 ignored" in place of the switch.
  - **Not shown:** the headings and tabs were read back through the view in a headless window and from the real app's log, not looked at on screen. David reads them at AC-12.
- **Status**: DONE

### Phase 8: A build checks first, resets what the column shows, and keeps the author's place
- **Tier**: Medium
- **Budget**: 250
- **Domain focus**: D13, and the parts of D11 it settles; the "Play after build" setting removed.
- **Entry state**: Phases 2, 3 and 5 to 7 hold, and Phase 4 is DONE or ABANDONED. R-1, R-2 and R-3 are ruled.
- **Deliverable**:
  - **The check comes first.** `tools/ide/PaneHost/Shell/ShellWindow.axaml.cs#BuildAsync` runs the check before building, and Problems holds that check's list. On errors the build stops with the group open on Problems.
  - **On success:**
    - Game errors is emptied and its tab goes.
    - The page resets the run as R-1 says, and the log, its strip verdict and whatever else R-1 names empty together.
    - Research and the Map are worked out again.
    - Play and Tests load the new build.
    - The group folds.
  - **A build that fails** after a clean check refills Problems and empties Game errors and the run. Play, Tests, Research and the Map keep the last good build.
  - **The author's place stays.** The work tab, the open Research question, the top group's fold and the divide are kept by the shell. The line in Tests is kept by the page's sidecar (Seams, row 7). `StartPanesAsync` always loads Play and never moves the tab (`:1427-1428`, `:1440-1444`).
  - **A check run by itself** refills Problems and the Index and resets nothing else.
  - **The button's label follows R-3.** Opening a story follows R-2.
  - **"Play after build" goes:** its control, its handler and the `playAfterBuild` entry, which is never read.
  - **The dated note** on ADR-357 D11, and on D4 if R-1 says so.
  - **Tests:**
    - AC-13 headless, as written.
    - AC-11's remaining clause: the report group is folded after a clean build, and on open per R-2.
    - The approved "Play after build" cases are removed.
  - **The open item** (a failed build after a clean check lists nothing) is carried into the session summary unchanged.
- **Files**: `tools/ide/PaneHost/Shell/`, `tools/ide/PaneHost.Tests/`, `tools/ide/web/testing-surface/`, `docs/architecture/adrs/adr-357-finding-your-way-in-a-large-test-tree.md`, `docs/work/chord-ava-right-side-layout/`
- **Exit state**: every build checks first and leaves the column showing the same thing for the same source, without moving the author. There is no "Play after build" control.
- **Demonstration**:
  - `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` passes the AC-13 and AC-11 cases.
  - `grep -rn "PlayAfterBuild" tools/ide/PaneHost tools/ide/PaneHost.Tests` prints nothing.
  - `bash tools/ide/check-real-pages.sh` exits 0.
  - `bash tools/ide/linux/run-in-container.sh test` matches the baseline.
  - Closes AC-11 and AC-13.
- **Demonstrated**: 2026-12-06, session 16e0f0, on `chord-ava-right-side-layout`, uncommitted over `8530f0000`. The pin was re-read first: 4.3.0 in both `tools/ide/PaneHost/Shell/ChordVersionCheck.cs:34` and `packages/chord/src/version.ts:431`. Every count below is this session's own run of the named command on the final code, except where a line says otherwise. [reported by session, unverified]
  - **Mac.** `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj`, with DOTNET_ROOT and the three real-path variables set, printed "Passed!  - Failed:     0, Passed:   875, Skipped:     0, Total:   875". Phase 7 ended at 856: 5 cases removed and 24 added.
    - AC-13, in `BuildResetRouteTests.cs` (new, 19 cases), over the vendored toolchain's real `sharpee compose`, `sharpee build` and `sharpee world-index` on a scratch copy of `test-stories/scullery`: `a_build_whose_check_finds_an_error_stops_empties_the_column_and_leaves_the_author_where_they_were`, `a_clean_build_folds_the_group_loads_the_new_build_everywhere_and_leaves_the_author_where_they_were`, `building_the_same_source_twice_leaves_the_column_showing_the_same_thing_and_play_the_new_build_each_time`, and `the_header_has_no_play_after_build_control` in `PlayHeaderTests.cs`.
    - AC-11's remaining clause: `opening_an_unbuilt_story_builds_it_and_opens_on_play_with_the_group_folded`, and on open per R-2 `opening_a_story_whose_check_finds_errors_opens_the_group_on_problems_and_keeps_the_last_good_build`.
    - The rest of the 19: a build refused while a command runs resets nothing; a check by itself resets nothing; a build's check reads the saved file; Build pressed with no toolchain; a Tests page that never answers the reset; a build that finishes after its story was left; an open never resets the story being left; a host with no toolchain opens without a build and restores the last run; the IFID at open (three cases); Docs when an unbuilt story's open stops at its check; the old Play page's error refused during an open; the button reads "Check".
    - Also added: 2 in `TestingSessionTests.cs` (a page loaded after a build is handed no last run), 1 in `ShellWindowRouteTests.cs` (`a_build_that_fails_after_a_clean_check_says_so_resets_what_it_can_and_keeps_the_last_good_build`, made to fail by a folder sitting where the bundle's `game.js` is written), 1 in `ShellStatePlaySettingsTests.cs` (2.0.2's `playAfterBuild` entry is left as it was), 1 in `PlayHeaderTests.cs`.
    - Removed, per the approved list (the "Play after build" cases): `play_after_build_is_on_until_turned_off_and_remembered`, `opening_a_story_loads_play_even_with_play_after_build_off`, `the_headers_toggle_reaches_shell_state_and_dresses_the_next_window`, `a_remembered_toggle_shows_without_being_reported_as_a_toggle`, `with_play_after_build_off_a_real_build_leaves_play_alone_and_shows_build`.
    - Rewritten to follow the change: `restart_keeps_the_header_lit_and_works_again_after_every_build`; `a_build_whose_check_fails_says_so_and_does_not_serve_the_panes_again`; `a_toolchain_command_opens_no_group_and_its_output_is_in_the_build_tab` (now a clean build); two cases that used `PlayAfterBuild` only as "another key" now use another setting.
  - **`grep -rn "PlayAfterBuild" tools/ide/PaneHost tools/ide/PaneHost.Tests`** over the `.cs` and `.axaml` files, leaving out `bin` and `obj`, printed nothing.
  - **Real pages.** `bash tools/ide/check-real-pages.sh --timeout 420` exited 0 with its three "passed" lines. The judge now also requires the probe's build line to read "build Built, new Tests page=True, settled=True, handed a last run=false, work tab moved=False, report group folded", so that run's log held it. A kept-log run made earlier in the session, before the mutation check's fixes and with the build line in its first wording, read: "tests: a build reset the run: build Built, new Tests page=True, settled=True, work tab Tests → Tests, report group folded" and "tests: run reset: page answered reset; strip emptied=True, strip verdict "", log verdict "not run yet", Lines tinted before=5 after=0, saved last run before=True after=False". `bash tools/ide/check-real-pages-test.sh` printed "61 passed, 0 failed" (56 before; one log for each of the five ways the build line can be wrong).
  - **Linux.** `bash tools/ide/linux/run-in-container.sh test` printed "Passed!  - Failed:     0, Passed:   875, Skipped:     0, Total:   875", the Mac's count.
  - **Generated types.** `./repokit protocol --check` printed "generated protocol types match the TypeScript wire contract". It was run before the last shell edits; none of them touches a wire type.
  - **The surface's gates were not run:** nothing under `tools/ide/web/testing-surface/` changed. The page already had the one reset (`resetRun` on its entry, Phase 5); this phase calls it.
  - **How the run is emptied (R-1).** Two routes to the one reset, because a build does not always leave a page to ask. A page showing the story is asked for its own `resetRun()` at the start of every build. A page a build loads is handed its view without `lastRun` (`TestingSession.Build`, `afterBuild`), which also covers an open, where the panes hold no page of the story yet. The saved last run is still written by the page. It now comes back only when a story opens on a host that has no toolchain.
  - **Opening builds (R-2), and what came with it.**
    - On a host with no toolchain the story opens on the build it has and the Build tab is told nothing.
    - **David, "whichever options have the least friction"**, to two questions put to him after the first full run. **Claude's reading, not his words:** the options that put least in an author's way, which were the two recommended. (1) The story being left keeps its Tests page current until the new one is served, so a tree it saves late still lands in its own story (GH #855), and only its Play page is put aside, so an error it throws during the next story's build is refused. (2) A story with no IFID is given one by the shell before the open's build, the way a save does, so the build does not change the file under the editor. Checked first on a scratch copy of lodge: a second `sharpee build` left the `.story` file and its config with the same checksums.
    - An unbuilt story whose open stops at its check opens on Docs, with the report group open on Problems.
  - **Claude's choices, not David's rulings.** He was told each with the phase report.
    - A build's check reads the saved file, because the build does. Build does not save first, as in 2.0.2, so an unsaved edit is neither checked nor built by it.
    - A build whose check cannot run stops there, and Problems is emptied.
    - A build that fails after a clean check folds the report group.
    - The button's control is named `CheckButton` as well as reading "Check".
    - `StartPanesAsync` no longer moves the work tab; an open chooses it afterwards (`ShowOpeningTabAsync`).
  - **The mutation check** reported 5 defects, 2 YELLOW and 9 unasserted branches. Closed in the phase, with tests, except as named:
    - Defects closed: a build or check that finishes after its story was left shows nothing in the other story's window; the wait for the Tests page's reset is bounded (5 s); the build's read of the story file and the IFID write at open report a failure and leave the window as it was; a broken config at open is said in the log only.
    - Not closed, filed as issue 904: what a second open should do while a command for the first story is still running (today it opens without a build). The older gap it names stays too: a build's tail runs after the one-command guard is released.
    - **Not asserted by any test:** a build whose check cannot run, since no real input makes `sharpee compose` fail that way for a build on demand; and the editor's underlines after a build's check, which no test seam reads.
    - The judge's YELLOW is closed by the five failing logs above. What no real page proves: the hand-off of no last run when the page's own reset did not happen, because on the real pages the reset always does. The headless case `a_clean_build_…` proves the shell's half with the page answering `busy`.
  - **Fixed and rerun under the gate section's exception**, each in test code written this session or in an expected value the approved change moved:
    - a missing `using` in `PlayHeaderTests.cs`;
    - five expectations moved by "an open builds" and "a broken story stops at the check" (`a_second_command_while_one_is_running_is_refused`, `checking_reads_the_unsaved_buffer_not_the_file_on_disk`, `building_a_story_with_the_real_toolchain_serves_its_fresh_bundle_under_a_new_load`, and the two rewritten above);
    - `WorldIncompleteRealPathTests.cs`'s helper, which analysed a story before opening it; the open's IFID line moved every line below the header, so it now analyses after;
    - this session's own new cases: a room with no exit that the map does not count, a reset counted too early, and two wording checks that depended on timing.
  - **Two failures pointed at product code and stopped for David** (the #855 case and the IFID reload); his answer is above.
  - **Outside the Files list:** `tools/ide/PaneHost/Hosting/PaneServer.cs` (an internal `SessionJson` the tests read), `tools/ide/check-real-pages.sh`, `tools/ide/check-real-pages-test.sh`, and ADR-357's D4 as well as D11.
  - **Dated notes written:** ADR-357 D4 and D11. No header changed.
  - **The open item carried unchanged:** a build that fails after a clean check has nothing to put in Problems; the author sees "build failed" and the Build tab's output.
- **Status**: DONE

### Phase 9: Ship Chord Ava 3.0.0
- **Tier**: Medium
- **Budget**: 250
- **Domain focus**: AC-12, the merge, then the release on main: the version line, the Documentation pages, the open release issues, and closing the decision.
- **Entry state**: Phases 2, 3 and 5 to 8 hold on the branch, and Phase 4 is DONE or ABANDONED. Every gate is at the baseline apart from named changes, and R-12 is ruled.
- **Deliverable**: steps 1 and 2 run where R-12 says; steps 3 to 6 run on main, after the merge.
  1. **AC-12.** David installs a package and reads every label, question, answer and explainer. His corrections are made and the package is redone.
     - If R-12 rules "before the merge", the package is built on the branch by the primer in `tools/ide/README.md`, unpublished, with the version line still at 2.0.2.
     - Otherwise this step follows step 3, on the 3.0.0 build.
     - **AC-12, round 1 (David, 2026-12-08, session 386cd4, reading the 3.0.0-labelled package of 2026-12-07; his verdict then: "Definitely needs work").** He closed the round with "that's good for now". His words are quoted; everything else in a row is Claude's reading, told to him in the session and not corrected.

       | # | David's words | What is built |
       |---|---|---|
       | C-1 | "the map should click to the source" | A click on a room box in the Map opens that room's declaration in the editor, from the span the analysis already carries (`document.Declarations[room].Span`). A click on a passage or a door line does nothing. |
       | C-2 | "click to source should always highlight the relevent line in the source" | One shared reveal for every jump into the editor (the Index, Game errors, the test log and cards, Research rows, Problems rows, and C-1's map click). It paints a band across the whole target line, with any phrase selection kept on top; the band stays until the caret moves or the author types. |
       | C-3 | "Didn't we used to check anytime source was changed, regardless of save?" | The check runs again after a short pause in typing, on the unsaved text, as the Swift head's `ComposeScheduler` did (about 400 ms, ADR-258 D5 and D6). Chord Ava never had the on-edit trigger; parity row 32 was marked built without it. |
       | C-4 | "if I change the theme then back to default, it doesn't switch to story defult" | Story Default puts the story's own theme back on the running Play page (Paper when the story has none, or Classic), without a restart. |
       | C-5 | "Claims and Derived Rules need tabs in Test Run", then "as do all the categories in Test Run" | The Test run log's folded sections become tabs, in today's order: Lines, Claims, Derived rules, Coverage, Lens. A tab's title carries the counts its section header shows now, and a tab appears only when its category has something to show. |
       | C-6 | "the source is showing one space for indentation - wouldn't it be 4 spaces like a tab?", then "yes, draw it at tab-stop width, files stay spaces" | The editor draws each indent level at tab-stop width whatever the font; story files stay spaces. The Tab key inserts one level of spaces and Shift+Tab removes one, never a tab character. |
       | C-7 | "I just switch to Courier and it's 100% better", "remove them" (Arial and Georgia), "are there any public domain or free use fixed fonts we might compare?", "Fira Code is nice" | Courier is the default font, and Arial and Georgia leave the font menu. For his comparison, the next package bundles Courier Prime, iA Writer Mono, IBM Plex Mono, Atkinson Hyperlegible Mono and Fira Code (ligatures off) in the menu beside Courier and SF Mono; each font's licence file is read as it is added. He picks the default and which stay. |

       **State, 2026-12-08, session 386cd4.** Built on the branch: C-1, C-2, C-4, C-6, and C-7's default and removals (the font menu is Courier and SF Mono). Not started: C-3, C-5, and C-7's five comparison fonts. On the Mac, `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj --nologo -v q` (the three real-path variables set) printed "Passed!  - Failed: 0, Passed: 892, Skipped: 0, Total: 892"; it was 875 before the round. `bash tools/ide/check-real-pages.sh --timeout 420` printed five "passed" lines, two of them new: "play theme: at boot the page wore paper → picked modern-dark, the page wore modern-dark → story default again, the page wears paper; pick worn=True, story theme back=True" and "editor indent: line 8, one 2-space level draws 36.1 px, four characters (“titl”) draw 36.1 px, font SF Mono; level as wide as four characters=True". `bash tools/ide/check-real-pages-test.sh` printed "72 passed, 0 failed". Not run this round: the Linux container suite and `./repokit protocol --check` (no generated type changed). The mutation check reported no RED, one YELLOW and eight untested paths; closed in the round, except three left as they are: the band's paint is not read back from the real window (its state is), `ShowRevealed`'s clamp of a column past a line's end has no route test (its clamp of a line does), and the theme script's branch for a page with no boot chrome is a guard for a page this head never serves.

       **State, 2026-12-08, session 91f4cc (David: "yes, build C-5 and the fonts").** Built on the branch, uncommitted over `7f51b13ac`: C-5 and C-7's five comparison fonts. Not started: C-3, which waits on his answer (should the check that runs while typing leave the Problems group closed and update only its count?).
       - **C-5.** The Test run log's folding sections are tabs: Lines, Claims, Derived rules, Coverage, Lens (`tools/ide/web/testing-surface/src/log-tabs.ts`, drawn by `run-log.ts`). A title carries the counts its section header carried, and a tab is there only when its category has something to show. One pane shows at a time. The tab that shows is the one the author picked; before any pick it is the first tab that holds a failure, else Lines (Claude's choice, in place of "a section opens while it holds a failure"). While the failure walk stands on a derived rule's failure, Derived rules shows; when the walk moves on, the author's tab is back, and a click on a tab always wins.
       - **C-7.** View ▸ Font offers seven families: Courier, SF Mono, Courier Prime, iA Writer Mono, IBM Plex Mono, Atkinson Hyperlegible Mono, Fira Code. The five are compiled into the app from `tools/ide/PaneHost/Fonts/` (its `README.md` has sources and what was measured). All five licences were read: each is the SIL Open Font License 1.1, which allows bundling with the app. Courier stays the default until he picks.
         - **Fira Code's two files are modified**, to turn its ligatures off: the `calt` feature is removed by `tools/ide/strip-font-ligatures.py`, because the editor component has no font-feature switch and the font also reaches the Build log, Problems and the drawn panels. Its licence allows this (no reserved name); `Fonts/FiraCode/MODIFIED.txt` says what changed and ships with it.
         - **Regular and Bold only.** The app draws no italic text, and Courier Prime's italic faces join "fi" and "fl" into one glyph each, so no italic face is compiled in. A new test found this: the first listing of features had read the Regular faces only.
         - **iA Writer Mono is fixed pitch except for `%`**, which is 667 units wide where every other printable ASCII character is 600.
         - **Before a release ships any of the five**, the kept families' licence texts need to be somewhere an author can read them (a folder in the package, or a window in the app). Today they are inside the assembly.
       - **Evidence, each this session's own run on the final code, 2026-12-08.** `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj --nologo -v q` (the three real-path variables set) printed "Passed!  - Failed:     0, Passed:   908, Skipped:     0, Total:   908"; it was 892. `npx vitest run --root tools/ide/web/testing-surface` printed "Test Files  33 passed (33)" and "Tests  362 passed (362)". `npx tsc --noEmit -p tools/ide/web/testing-surface/tsconfig.json` exited 0. `bash tools/ide/check-real-pages-test.sh` printed "96 passed, 0 failed"; it was 72. `bash tools/ide/check-real-pages.sh --timeout 420` exited 0 with seven "passed" lines, two of them new: "tests: test run log tabs: Lines | Derived rules [16 pass · 4 skipped] | Coverage [endings 2/3 · rooms 5/5] | Lens [nothing to write]; folding sections left: 0; showing Lines; panes shown: Lines; picked Lens: showing Lens; panes shown: Lens, that tab alone=True; after a new snapshot (drawn=True, switch put back=True): showing Lens; panes shown: Lens, still that tab alone=True; picked Lines again: showing Lines; panes shown: Lines, Lines alone=True" and "fonts: bundled 5 of 5 drawn in their own face at one width (Courier Prime, iA Writer Mono S, IBM Plex Mono, Atkinson Hyperlegible Mono, Fira Code); Fira Code "->" shaped to glyphs 1221 1580, the characters' own are 1221 1580; controls: a misnamed chain drew in Menlo (iiii 31.3 px, MMMM 31.3 px), caught=True; Inter drew in Inter (iiii 12.3 px, MMMM 46.2 px), caught=True; all in their own face=True, Fira Code ligatures off=True". The gate now also judges the span link clicked in the log (in a pane that is showing, and the editor opened on its line), which was logged before and never judged. The mutation check reported no RED and nine warnings (two DOM paths with no test, four YELLOW, three gaps in the gate); all nine were closed before these runs, except one it named and left: the real-app ligature check shapes one sample ("->"), and no unmodified Fira Code is in the tree to hand it as a control (the files' own feature list is tested against a font built with the defect). Not run: the Linux container suite (issue 899) and `./repokit protocol --check` (no generated type changed).
       - **The package, rebuilt at David's word ("rebuild the package so I can compare the fonts"), 2026-12-08, without C-3.** `bash tools/ide/package-avalonia.sh --arch arm64 --version 3.0.0` (Developer ID signed, not notarized) ended "package-avalonia: OK (arm64)". The app was taken out of `Releases/ChordAva-osx-Portable.zip` with `ditto` into `tools/ide/release-avalonia/arm64/ac-12-3.0.0-round-1/Chord Ava.app`; the 2026-12-07 build stays at `ac-12-3.0.0/`. `codesign --verify --deep --strict` exited 0; its Info.plist reads 3.0.0; its bundled `sharpee --version` printed "Sharpee 5.8.0 · Chord 4.3.0". The packaged app's own `--app-exit-state` run on a scratch copy of `test-stories/orchard` logged "bundled: True" and "app exit state: done" and exited 0, and `check-real-pages.sh --log` on that log printed the same seven "passed" lines as the checkout, the tabs and fonts lines among them.

       **State, 2026-12-10, session f3a759 (David, asked whether the check that runs while typing should leave the Problems group closed and update only its count: "yes, keep it closed and update the count").** Built on the branch, uncommitted over `f86557f7c`: C-3. Every row of round 1 is now built. Still his to say: the default font and which families stay.
       - **C-3.** A pause of 400 ms after an edit to the story's own file checks its text, saved or not (`tools/ide/PaneHost/Shell/EditCheckScheduler.cs`, `ShellWindow.EditCheck.cs`). It sets the Problems list and the count on its tab, the underlines, the Index, the status line and the pill, through the same code a check asked for uses (`ShowCheck`, split out of `CheckAsync`). It never opens the report group: folded, the group stays folded; open, it stays on the tab the author has. ADR-411 D10 carries a dated note with his words.
       - **Claude's choices, told to him.** It writes nothing to the Build tab and shows no "check…" while it runs; its one line goes to the shell log. Build, Check, a test run and a lock each stop it first, so none is refused because of it, and an edit made while a command runs is checked when the command ends. An edit to a fragment starts nothing, because the compiler reads fragments from disk.
       - **Fixed with it.** A check stopped while its snapshot was being written could leave `.sharpee-compose.story` in the story's folder; the write is now inside the `try` whose `finally` deletes it (`ComposeCheck.cs`).
       - **Evidence, each this session's own run, 2026-12-10.** `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj --nologo -v q` (the three real-path variables set), on the final code, printed "Passed!  - Failed:     0, Passed:   928, Skipped:     0, Total:   928"; it was 908. Added: `EditCheckSchedulerTests.cs` (7) and `EditCheckRouteTests.cs` (13, the real toolchain composing a scratch copy of `test-stories/scullery`). `bash tools/ide/check-real-pages.sh --timeout 420` exited 0 with the same seven "passed" lines as 2026-12-08; it ran before the last product change, which added one exception type to the typed check's "could not run" catch. The mutation check reported no RED and two YELLOW (the build-stops-it test and the edit-during-a-build test could not fail), and confirmed four gaps; both tests were rewritten and tests were added for a test run and a lock stopping the check, no toolchain, a check that cannot run, the status line, and a snapshot stopped mid-write. To prove the rewritten tests can fail, the stop and the wait were switched off in the product code for one run: the six tests that depend on them failed (the test-run one on its own assertion when run alone), and the code was put back before the 928 run.
       - **Not tested.** The stop in `RunToolchainAsync`, whose only caller is the exit-state run. The second stop a test run and a lock make after their save. The typed check reaching a compose that prints no payload. The route from the scheduler's `Faulted` to the shell log on the window. The mid-write snapshot test catches the old leak most runs, not every run. Not run: `npx vitest` (no page source changed), the Linux container suite (issue 899) and `./repokit protocol --check` (no generated type changed).
       - **Open, for David.** A check that a command stops is not made again when the command ends, so after type-then-build the Problems list is the build's (the saved file's) until the next keystroke; an edit made during the build is checked after it.

       - **The package, rebuilt at David's word ("rebuild the package so I can test C-3"), 2026-12-11, from `c779f1097`.** `bash tools/ide/package-avalonia.sh --arch arm64 --version 3.0.0` (Developer ID signed, not notarized) ended "package-avalonia: OK (arm64)". The app was taken out of `Releases/ChordAva-osx-Portable.zip` with `ditto` into `tools/ide/release-avalonia/arm64/ac-12-3.0.0-round-1-c3/Chord Ava.app`; the two earlier builds stay at `ac-12-3.0.0/` and `ac-12-3.0.0-round-1/`. `codesign --verify --deep --strict` exited 0; its Info.plist reads 3.0.0; its bundled `sharpee --version` printed "Sharpee 5.8.0 · Chord 4.3.0". The packaged app's own `--app-exit-state` run on a scratch copy of `test-stories/orchard` logged "bundled: True" and "app exit state: done", and `check-real-pages.sh --log` on that log printed the same seven "passed" lines as the checkout. That log holds one line from the check while typing, in the packaged app ("check while typing: — check exited 0: 0 problem(s)"), made after an edit one of the run's steps makes; the gate judges nothing about it, and the headless route tests are what cover it.

       **State, 2026-12-11, session de5772 (David, reading the C-3 package: "The test run categories are still listed vertically and I asked for tabs").** C-5 is not accepted. Uncommitted over `c779f1097`, and not yet what he has agreed to: the log's tab strip is one row that never wraps (`flex-wrap: nowrap`, sideways scroll when narrow), a tab is its title alone with a ✗ before it when its category holds a failure, and the counts open each tab's pane (`run-log.ts`, `surface.css`, `log-tabs.ts` comments only; the bundle in `PaneHost/Resources/testing-surface/` rebuilt). The real-page probe and gate now judge "one row" with the strip squeezed to 120 px, "titles alone", and counts in the panes.
       - **Why the earlier build read as a list (Claude's reading of the code, not seen on his screen).** Each title carried its counts and the strip was allowed to wrap, so a narrow group put a tab on each row.
       - **He then said: "I'm not convinced you know what I want - might need to mock the lower right panel".** Four boards of the lower right panel were added to the canvas "Chord Ava: the right side, rethought" (the package as the code draws it; one row inside Test run, as built; a second strip drawn like the app's other tabs; the categories as the group's own tabs). Nothing more is built until he picks.
       - **Evidence, this session's own runs, 2026-12-11.** `npx vitest run --root tools/ide/web/testing-surface` printed "Tests  362 passed (362)". `npx tsc --noEmit -p tools/ide/web/testing-surface/tsconfig.json` exited 0. `bash tools/ide/check-real-pages-test.sh` printed "100 passed, 0 failed"; it was 96. `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj --nologo -v q` (the three real-path variables set) printed "Passed!  - Failed:     0, Passed:   928, Skipped:     0, Total:   928"; it ran before the probe's last two edits (the width figures, then a comment). `bash tools/ide/check-real-pages.sh --timeout 420` exited 0 with seven "passed" lines, the tabs line reading "Lines | Derived rules | Coverage | Lens; titles alone=True; one row=True, in a strip 120 px wide=True; the strip is 0 px wide and its tabs 319 px; counts in the panes: Derived rules [16 pass · 4 skipped], Coverage [endings 2/3 · rooms 5/5], Lens [nothing to write]". The page is read while its group is not showing, so it is 0 px wide and both row readings are squeezed ones. With `flex-wrap: wrap` put back in the bundled stylesheet for one run, the gate exited 1: "the Test run log's tabs are not one row at any width ... one row=False, in a strip 120 px wide=False"; the bundle was rebuilt before the passing run.
       - **A package was built from this working tree and not unpacked.** `bash tools/ide/package-avalonia.sh --arch arm64 --version 3.0.0` exited 0; `Releases/` holds it. The app he has is still `ac-12-3.0.0-round-1-c3/`.
       - **Not run:** the Linux container suite (issue 899), `./repokit protocol --check` (no generated type changed). No test draws the strip outside the real-page gate.

       **State, 2026-12-12, session de5772, continued.** Nine more boards went onto the canvas at his asking: Claims added to the four ("you missed Claims"), then one board per tab holding the text the page's own helpers produced for real runs of `test-stories/orchard`, `ferry` and `scullery` ("need mocks of every tab contents"). He said "The Clains (ferry) mock looks right": that board is the one-row strip as built, counts on the first line under it. The package built from that working tree was unpacked to `tools/ide/release-avalonia/arm64/ac-12-3.0.0-round-1-c5/Chord Ava.app` (`codesign --verify --deep --strict` exited 0).
       - **A trial, at his word ("I'm not sure we need Lines in the top and bottom - maybe just the top?", then, to Claude's proposal of a Failures tab that is there only while a line fails, "let's try it").** Uncommitted: the log has no Lines tab. `log-tabs.ts` gives a run a Failures tab only while a line failed, errored or was not reached (`failureRowsOf`), listing those lines alone with the text the Lines tab showed for them; a run with nothing to show beyond its verdict has no strip (`selectedLogTab` answers undefined; `run-log.ts` draws none). The Tests tab's own Lines tab is unchanged and still marks every line with the run's verdict.
       - **What the log no longer says.** A line that was skipped, one added since the run, and "edited since this run" on a passing line were rows in the log's Lines tab; they are now only the Tests tab's marks. While a run is in flight the log shows the verdict and nothing per line.
       - **Evidence, 2026-12-12.** `npx tsc --noEmit -p tools/ide/web/testing-surface/tsconfig.json` exited 0. `npx vitest run --root tools/ide/web/testing-surface` printed "Tests  367 passed (367)"; it was 362, and `log-tabs.test.ts` went from 20 cases to 25. `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj --nologo -v q` (the three real-path variables set) printed "Passed!  - Failed:     0, Passed:   928, Skipped:     0, Total:   928"; no test in that suite reads the log's tabs. `bash tools/ide/package-avalonia.sh --arch arm64 --version 3.0.0` exited 0 and the app was taken out with `ditto` into `tools/ide/release-avalonia/arm64/ac-12-3.0.0-round-1-no-lines/Chord Ava.app` (`codesign --verify --deep --strict` exited 0; its bundled `surface.js` holds the Failures tab).
       - **The real-page gate is NOT updated for the trial and will fail.** `ProbeLogTabsAsync` and `ProbeTestRunLogAsync` still click `ts-log-tab-lines` and a line's row, and `check-real-pages.sh` still wants "Lines | " first and a row for every line. On a run that passes the log now has no line row to click, so judging the row's click on the real page needs a failing line planted in the gate's scratch copy. That work waits on his keeping the trial. The gate was not run after this change.

       **State, 2026-12-12, session de5772, the cells (David: "I still have UX misgivings, but I have no talent for beyond what we've done"; he took a brief of the panel to another model, whose answer he had read back from `Chord_Ava_Test_Run_Panel_Mocks.pdf`; to two boards drawn from it, "build it").** Uncommitted, over the trial above, and replacing it:
       - **One row of cells is the tab row.** Each tab is its title and, under it, its state in a number and a word ("2 pass", "4 of 4 held", "rooms 3/4", "3 to write"), so every category's state shows without a click (`log-tabs.ts` `LogTab.state`; `run-log.ts` `tabStrip`; `surface.css`). The cells are equal widths, drawn in the interface font with the selected one underlined, as the app's own strips are. The fuller counts are the cell's tooltip; the counts line under the row is gone.
       - **Lines is back, always first.** Its cell says how many fail, else how many were not reached, else how many pass. Its pane lists only the lines that failed, errored or were not reached (`failureRowsOf`), and with none says "No line fails. The Lines tab in Tests lists every line with its mark." The Failures tab of the trial is gone.
       - **Two titles changed, his to confirm:** "Story rules" for Derived rules and "Writing" for Lens.
       - **The verdict's words are said once**, by the report group's strip. The page's `.ts-run-verdict` element stays, carrying the tone and `data-ts-run-done` and showing the verdict's detail when there is one; `.ts-verdict-text` is no longer drawn.
       - **The failure row shows only while there is a failure to step to, or while "failures only" is on.**
       - **Claude's choices, not ruled on.** The Coverage cell shows the first measure that is short, endings before rooms, and "complete" when neither is. The Claims cell says "1 lock broken" in the failing colour over its ratio when a lock did not hold. "failures only" was not moved to the Tests tab's Lines tab, and the Lines pane has no link to that tab; both need the host.
       - **Evidence, 2026-12-12.** `npx tsc --noEmit -p tools/ide/web/testing-surface/tsconfig.json` exited 0. `npx vitest run --root tools/ide/web/testing-surface` printed "Tests  372 passed (372)"; `log-tabs.test.ts` is 30 cases. The row was looked at once, as a static page of the bundled stylesheet rendered by `qlmanage -t`: one row of cells, the selected one underlined, the states coloured. That is the stylesheet on hand-written markup, not the app.
       - **The app's suite and the package, 2026-12-12.** `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj --nologo -v q` (the three real-path variables set), on this code, printed "Passed!  - Failed:     0, Passed:   928, Skipped:     0, Total:   928"; no test in that suite reads the log's tab row. `bash tools/ide/package-avalonia.sh --arch arm64 --version 3.0.0` exited 0 and the app was taken out with `ditto` into `tools/ide/release-avalonia/arm64/ac-12-3.0.0-round-1-cells/Chord Ava.app` (`codesign --verify --deep --strict` exited 0; its bundled stylesheet holds the cells' rules). David has not opened it. The earlier builds stay at `ac-12-3.0.0-round-1-c3/`, `-c5/` and `-no-lines/`.
       - **Still true: the real-page probe and gate are not updated and were not run (issue 913).** They now also read `.ts-verdict-text`, which is gone, and expect a counts line in each pane. The Swift head's tests read `.ts-verdict-text` too; that head is retired.

       **State, 2026-12-12, session de5772, the gate (David: "update the gate"; issue 913).** Uncommitted over `06e207b7c`.
       - **A gap found by reading the gate and fixed in the page.** With the verdict's words left to the strip, a log with no run drew an empty Lines cell over "No line fails", and after a reset the strip says nothing either. Before a run has reported anything the page now says where the run stands in the verdict's own words ("not run yet", "running…") and draws no cells (`run-log.ts`); while a run is still going the Lines pane's sentence is "No line has failed so far."
       - **The probe** (`ShellWindow.TestRun.cs`). The log line reads the page's tone against the mark the strip's words open with, and counts the verdict texts drawn in the page. The tabs line reads each cell's title and state, that each cell is those two and nothing else, and that no pane holds a counts line. The reset line reads what the page says with no run and how many tabs and rows are left.
       - **The gate** (`check-real-pages.sh`). It judges: the page carries the verdict the strip words and repeats none of it; one row at any width; each cell a title and a state; no counts line left; the Lines cell says how many lines fail; the log opens on Lines; the failing line's row, clicked, shows its line's cards; the reset leaves "not run yet" with no tab and no row.
       - **The gate's story now holds a failing line.** The log lists only the lines that need explaining, so a run in which every line passes has no row to click. `plant_failing_line` changes what the scratch copy's "take honeycomb" line expects ("Taken.") to a sentence the story never prints; `check-real-pages.sh --plant <story-copy>` does that and nothing else, for a run made by hand, and `linux/run-in-container.sh` now calls it on its own copy.
       - **A defect in the first version of that guard, caught by its own new test.** The refusal to plant in a tracked story compared the path's spelling, so a path written with `..` passed it and the test changed the tracked `test-stories/orchard/orchard.tests/orccomb1.json`. The file was restored with `git checkout --` at once (`git status --short test-stories` printed nothing after), and the guard now asks git whether the file is tracked.
       - **Evidence, each this session's own run on the final code, 2026-12-12.** `bash tools/ide/check-real-pages.sh --timeout 420` exited 0 with seven "passed" lines, among them "tests: test run log: tone fail, as the strip says=True, verdict texts drawn in the page: 0, 1 line row(s), tabs Lines, Story rules, Coverage, Writing" and "tests: test run log tabs: Lines [1 fails] | Story rules [16 pass] | Coverage [endings 2/3] | Writing [nothing]; each a title and a state=True; one row=True, in a strip 120 px wide=True; the strip is 862 px wide and its tabs 862 px; counts lines left: 0; folding sections left: 0; showing Lines; panes shown: Lines; picked Writing: showing Writing; panes shown: Writing, that tab alone=True; after a new snapshot (drawn=True, switch put back=True): showing Writing; panes shown: Writing, still that tab alone=True; picked Lines again: showing Lines; panes shown: Lines, Lines alone=True". The same run's log reads "tests: log row clicked (take honeycomb): Tests came forward=True, settled=True, Cards title "Cards (take honeycomb)", names that line=True", "failures only switched in the log (1 failing): Lines narrowed=True, 1 of 4 line(s) listed" and "the log says "not run yet" with 0 tab(s) and 0 line row(s) left". `bash tools/ide/check-real-pages-test.sh` printed "111 passed, 0 failed"; it was 100. `npx vitest run --root tools/ide/web/testing-surface` printed "Tests  372 passed (372)"; `npx tsc --noEmit -p tools/ide/web/testing-surface/tsconfig.json` exited 0. `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj --nologo -v q` (the three real-path variables set) printed "Passed!  - Failed:     0, Passed:   928, Skipped:     0, Total:   928".
       - **The package, rebuilt on this code.** `bash tools/ide/package-avalonia.sh --arch arm64 --version 3.0.0` exited 0 and the app was taken out with `ditto` into `tools/ide/release-avalonia/arm64/ac-12-3.0.0-round-1-cells-2/Chord Ava.app` (`codesign --verify --deep --strict` exited 0; its bundled page holds "No line has failed so far."). The packaged app's own exit-state run was not made. David has not opened it; `ac-12-3.0.0-round-1-cells/` is the build without the "not run yet" fix.
       - **Not judged on the real page (issue 914):** a run in which every line passes. The Lines pane's one sentence, the hidden failure row and "N pass" in the Lines cell are read by no real-page run now. **Not run:** the Linux container suite, whose script changed (issue 899); `./repokit protocol --check` (no generated type changed).

       **State, 2026-12-12, session de5772, four refinements (pasted by David from the second opinion, with no words of his own).** Uncommitted over `06e207b7c`.
       - **Writing.** The cell says "no suggestions" where it said "nothing", which read as if the check had not run. Lower case, as every other cell's state is (Claude's choice; the note said "No suggestions").
       - **Coverage.** A short measure in the cell is drawn in the text's own colour (`.ts-count-info`), not the faint one: it is information, not a failure and not disabled text.
       - **Typography.** In the Test run log, the sentences the report says and what the story printed are set in the interface font; names, commands, links into the source and counts stay fixed-width (`surface.css`, scoped to `body.ts-log`, so the Tests page is as it was). Which classes count as prose is Claude's choice.
       - **Seed.** Nothing changed: the seed is already only in the Claims cell's tooltip and in the Writing tab's folded part.
       - **Evidence, 2026-12-12.** `npx vitest run --root tools/ide/web/testing-surface` printed "Tests  372 passed (372)"; tsc exited 0; `bash tools/ide/check-real-pages-test.sh` printed "111 passed, 0 failed"; `bash tools/ide/check-real-pages.sh --timeout 420` exited 0 with seven "passed" lines, the tabs line reading "Lines [1 fails] | Story rules [16 pass] | Coverage [endings 2/3] | Writing [no suggestions]". The fonts and the colour were looked at once, as a static page of the bundled stylesheet rendered by `qlmanage -t`; no real-page check reads a font or a colour in the log. `dotnet test` was not run again: no C# changed after its 928. `bash tools/ide/package-avalonia.sh --arch arm64 --version 3.0.0` exited 0 and the app was taken out with `ditto` into `tools/ide/release-avalonia/arm64/ac-12-3.0.0-round-1-cells-3/Chord Ava.app` (`codesign --verify --deep --strict` exited 0; its bundled page holds "no suggestions" and `.ts-count-info`). This is the build for David to open; `-cells/` and `-cells-2/` are earlier.

       **State, 2026-12-12, session 9f0eef: the log's text, then three sentences, then his word.** David opened the cells builds and read the Test run log. Each change below was made at his words and handed to him as its own unpacked build under `tools/ide/release-avalonia/arm64/` (`ac-12-3.0.0-round-1-cells-4/` to `-cells-11/`); the last holds all of it.
       - **"the font on the test tab text is faint - not sure if we need it a point larger or ???"** The testing page's two greys were measured at about 2.1 and 4.1 to 1 against the page in the light theme. Three rounds darkened them and raised the log's sizes (`-cells-4` to `-cells-7`); he answered each with a screenshot or "still not dark enough", then "I see no change in - the font is still gray". Measured on his screenshot of `-cells-7`: the text was drawn in the set colour, and about a quarter of each letter's pixels reached it, because a regular stroke at 12 px is under a pixel wide on a display of one pixel per point.
       - **"make the main text black and the right panel needs to be darker too".** In the light theme the app's main and secondary text are black and its faintest text is near black (`#24273A`): `tools/ide/PaneHost/Theme/ThemeTokens.cs`, `tools/ide/web/testing-surface/src/surface.css`, `tools/ide/web/docs-tab/src/docs.css` and its bundled copy. The editor draws in the same main colour, so its text is black too; he was told. The dark theme's two greys moved a step toward its text; he has not looked at the dark theme. The testing page's pass green is `#1F6E14` in the light theme (was `#40A02B`, about 2.5 to 1 on the cell row).
       - **A trial that made the log semibold (`-cells-8`) was undone.** David: "why do the cards looks good and the test pane did not and now with the darker font, especially on the Claims tab it's all muddles (both lines of a claim look the same where the claim shoud be bold and the detail should be normal)". The log's text is now set as the cards' is: 13 px, the text's own colour, regular weight, a name bold and what is under it not; the cells' second line is 12 px (`-cells-9`).
       - **"this is Claude prose and terrible".** Of the Writing tab's sentence for a run with nothing to write. It now reads "Nothing to write. Everything your story mentions has its own description, and every name has both its singular and its plural." (`tools/ide/web/testing-surface/src/lens.ts`). Asked whether two more sentences written the same way should be rewritten, he said "yes": the sentence for a run that stopped early, and the note under the findings, which is `packages/branch-tester/src/lens/lens-words.ts` and so the `sharpee` command line's words as well (told to him after his "yes"; the Chord manual 4.3.0 quotes the old words in chapter 38 and was left alone). A third, beside the first and saying "examinable lens" as it did, was rewritten too and told to him. The words are Claude's; he has not changed them.
       - **Evidence on the final working tree, 2026-12-12.** `./repokit build dungeo` ended "=== build complete ===". `npx vitest run --root tools/ide/web/testing-surface` printed "Tests  372 passed (372)". `pnpm --filter '@sharpee/branch-tester' test lens-words` printed "Tests  9 passed (9)". `pnpm --filter '@sharpee/devkit' test lens` printed "Tests  21 passed (21)". The two packages' whole suites, after the session checkpoint named them as not run: `pnpm --filter '@sharpee/branch-tester' test` printed "Tests  545 passed (545)" and `pnpm --filter '@sharpee/devkit' test` printed "Tests  274 passed | 1 skipped (275)". `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj --nologo -v q` (the three real-path variables set) printed "Passed!  - Failed:     0, Passed:   928, Skipped:     0, Total:   928". `bash tools/ide/check-real-pages-test.sh` printed "111 passed, 0 failed". `bash tools/ide/check-real-pages.sh --timeout 420` (with `DOTNET_ROOT` and `SHARPEE_IDE_TOOLCHAIN` set; a first start without `DOTNET_ROOT` stopped at once with exit 2 and judged nothing) printed seven "passed" lines, the tabs line reading "Lines [1 fails] | Story rules [16 pass] | Coverage [endings 2/3] | Writing [no suggestions]". No check reads a colour, a size or a weight; the Coverage and Claims panes were looked at as still pages of the bundled stylesheet rendered by `qlmanage -t`, the Claims one with stand-in text.
       - **His word.** After the suite and the gate: "I think we can cut it now - and we can make the Windows version". ADR-411 D4 carries a dated note for the log's tabs and its text. He did not rule one by one on the cells, the titles "Story rules" and "Writing", or the four refinements; he read them in every build of this session before those words. Chord Ava for Windows is not built (`tools/ide/README.md`, "Chord Ava for Windows") and is in no phase of this plan.

       **Held, not in 3.0.0.** "If you change the source but don't save, the build still uses the last saved source" is issue 905. On Build saving first he said "if we do this, we need to (I think) version changes", confirmed as "earlier versions of the source": issue 907, its own decision record and plan. Build keeps reading the saved file for 3.0.0.
  2. **The merge.** The branch is merged into main only at David's word, by the route he directs (`chord-4-0`, the last plan branch, went through pull request #633). It is never done without his word.
     - **Merged, 2026-12-12, session 9f0eef.** Offered three orders for the release and the Windows version he had just asked for ("I think we can cut it now - and we can make the Windows version"), David chose "a": merge and ship 3.0.0 first by pull request, then Windows as its own plan (issue 915). Claude opened pull request 916 from the branch at `f58df3d80`; David merged it himself and said "merged". `gh pr view 916 --json state,mergedAt,mergeCommit` printed state MERGED, mergedAt 2026-12-12T10:12:39Z, merge commit `a6eff80a9`. Local main was fast-forwarded to it, and `git branch --merged main` lists `chord-ava-right-side-layout`. `gh pr checks 916`, read after the merge, printed "build	pass" and "SonarCloud Code Analysis	pass". Steps 3 to 6 are not started: the version line still reads 2.0.2 and the platform 5.8.0.
  3. **The release build, on main.** `tools/ide/project.yml:220` moves to 3.0.0 and the build number at `:221` moves on. This happens here only. The release is packaged, by the primer in `tools/ide/README.md`, only after step 4 has rebuilt the Docs bundle, so the app that ships carries Documentation pages that describe its own window. (Ordered by the main session's full review: packaging before step 4 would have shipped 2.0.2's pages inside 3.0.0.)
     - **The platform's version, too.** R-7's `world-index` change forces a patch bump of the platform (David, 2026-12-05: "this forces a minor patch version bump"). It is made here, at the release, with the versions committed before the publish workflow is dispatched, and the toolchain Chord Ava 3.0.0 bundles is built from it. Publishing to npm is at David's go, like every step below.
     - **The version lines moved, 2026-12-12, session 2d08c4, on main, uncommitted over `43ce4735b`.** Asked whether "I think we can cut it now" covers the whole release or a go at each step, David: "run the gate, then a go at each step"; to the version bumps, "proceed".
       - **The gate before the bump.** `pnpm exec turbo run test:ci --continue --output-logs=errors-only` closed "Tasks: 72 successful, 73 total" and "Failed: @sharpee/story-loader#test:ci", with 64 of 73 replayed from turbo's cache. The story-loader task printed "Tests  70 failed | 1673 passed | 1 skipped (1744)": 68 in `docs-adr-327-spelling.test.ts` and 2 in `docs-adr-362-folds-load.test.ts`, the count Phase 1's baseline holds. Issue 882 was closed as a duplicate of issue 881, which is open (`gh issue view 881`: OPEN).
       - **Chord Ava.** `tools/ide/project.yml` reads `CFBundleShortVersionString: "3.0.0"` and `CFBundleVersion: "11"` (were 2.0.2 and 10), with a 3.0.0 entry in the comment block above the line. The entry's words are Claude's.
       - **The platform.** `pnpm exec tsf version 5.8.1` moved 35 packages from 5.8.0 to 5.8.1: the 34 lockstep packages and `stories/dungeo`. `extensions/conversation` and `map-editor` keep their own numbers, as in every earlier cut.
       - **The stamps.** `./repokit build dungeo` ended "=== build complete ===" and restamped `packages/stdlib/src/actions/standard/version/engine-version.ts` (`ENGINE_VERSION = '5.8.1'`), `stories/dungeo/src/version.ts` and `packages/sharpee/docs/genai-api/index.md` ("Generated for Sharpee 5.8.1"). `./sharpee --version` printed "Sharpee 5.8.1 · Chord 4.3.0".
       - **The website's versions file, for issue 889.** `node website/scripts/sync-versions.mjs` wrote `website/src/lib/versions.json`: sharpee 5.8.1, chord 4.3.0, chordWriter 3.0.0. The Docs bundle build reads that file, so step 4's rebuild will quote 3.0.0. Nothing is deployed by it.
       - **The gate after the bump.** The same command closed "Tasks: 72 successful, 73 total", "Cached: 1 cached, 73 total" and "Failed: @sharpee/story-loader#test:ci"; the story-loader task printed the same "70 failed | 1673 passed | 1 skipped (1744)", and no failing test is outside the two documentation suites (`grep` of the run's output for "FAIL " outside them printed nothing).
       - **Not done:** nothing is packaged, published or deployed; npm still has 5.8.0. Not run: the app's suite, the real-page gate and the Linux container suite (no file of theirs changed).
     - **A package for David's reading, 2026-12-12, session 2d08c4, from `d2124f8a4` (David: "commit and build the arm64 package"). Signed, not notarized; this is not the release build.**
       - `bash tools/ide/package-avalonia.sh --arch arm64` read 3.0.0 from `project.yml` and ended "package-avalonia: OK (arm64)". Its own proof printed "bundled toolchain is the workspace's own: Sharpee 5.8.1 · Chord 4.3.0" and "PASS — the bundled toolchain is self-contained". `git status --short` printed nothing after it.
       - The app was taken out of `Releases/ChordAva-osx-Portable.zip` with `ditto` into `tools/ide/release-avalonia/arm64/3.0.0-d2124f8a4/Chord Ava.app`. `codesign --verify --deep --strict` exited 0. Its Info.plist reads `CFBundleShortVersionString` 3.0.0, and `CFBundleVersion` 3.0.0 too: the script writes the version into both (`package-avalonia.sh:238-239`), so `project.yml`'s build number 11 is not in this package.
       - **Issue 889, in the package.** The packaged `Contents/Resources/docs-tab/pages/chord-writer.html` holds "Chord Ava 3.0.0 · Sharpee 5.8.1 / Chord 4.3.0" and the rewritten overview's "The window is two halves". David has not yet read it in the running app.
       - **The packaged app's own exit-state run** on a scratch copy of `test-stories/orchard` with the failing line planted (`check-real-pages.sh --plant`) exited 0; its log reads "bundled: True", "chord version check: toolchain Sharpee 5.8.1 · Chord 4.3.0, app supports Chord 4.3.0 — no warning" and "app exit state: done". `bash tools/ide/check-real-pages.sh --log` on that log printed seven "passed" lines, the tabs line reading "Lines [1 fails] | Story rules [16 pass] | Coverage [endings 2/3] | Writing [no suggestions]".
       - **David's reading of this package, 2026-12-12, session 2d08c4: "app looks good".** Those are his only words on it. He was asked what he wanted changed in the pages or the app and which font is the default and which families stay; he named no change and did not speak of the fonts. **Claude's reading, put to him and not yet confirmed:** the fonts stay as built (Courier the default, all seven families in the menu), and the three pages stand as written.
       - **Issue 909 was still open in this package.** A search of the unpacked app for `OFL*` and `MODIFIED.txt` found none outside the assembly: the five families' licence texts were not in a folder a person can open.
     - **The fonts' licences, 2026-12-12, session 2d08c4 (issue 909). Uncommitted over `d2124f8a4`.** David was told Claude's reading (the fonts stay as built, the pages stand) and asked to correct it if wrong, then offered a folder in the package, a window in the app, or both for the licence texts. His whole reply: "a". So the folder is his ruling; the reading of the fonts and the pages is uncorrected, not confirmed in his words.
       - **Built.** `tools/ide/stage-font-licences.sh` copies each bundled family's `OFL.txt`, and Fira Code's `MODIFIED.txt`, into `<destination>/font-licences/<Family>/` with a `README.txt`, refuses a family that has no `OFL.txt` before writing anything, and in its `--check` form refuses a package where a licence file is missing or differs from its source. `package-avalonia.sh` stages into the publish folder and, as a new step 8, checks the packed bundle's `Contents/Resources`; `package-avalonia-linux.sh` stages and checks beside the app before the pack.
       - **Tests, each this session's own run.** `bash tools/ide/stage-font-licences-test.sh` printed "37 passing, 0 failures": the five real families staged byte for byte, and one case for each defect (a family with no licence, a package missing a licence, a licence altered, no folder at all). `bash tools/ide/package-avalonia-linux-test.sh` printed "66 passing, 0 failures", five of them new, with a new case where a bundled family has no licence text and the pack is never reached.
       - **The real package.** `bash tools/ide/package-avalonia.sh --arch arm64` printed "font-licences: 5 families staged", then after the pack "font-licences: 5 families, each with its OFL.txt", and ended "package-avalonia: OK (arm64)". The app was taken out of the zip with `ditto` into `tools/ide/release-avalonia/arm64/3.0.0-font-licences/Chord Ava.app`; the check run again on that copy's `Contents/Resources` printed the same line, `find` lists seven files there (five `OFL.txt`, `FiraCode/MODIFIED.txt`, `README.txt`), and `codesign --verify --deep --strict` exited 0.
       - **Not run:** the real Linux package (the container), so on Linux the staging is proven by the packager's tests with a stand-in container and not by a built AppImage; that is the release's Linux run. The packaged app's exit-state run was not repeated on this copy: no app code changed since `3.0.0-d2124f8a4/`.
       - **Not done:** the x86_64 and Linux packages, notarization, the disk images. Each waits for David's go.
  4. **The Documentation pages.** After his approval, the Chord Writer pages are rewritten for 3.0.0's window: `website/src/app/chord-writer/content.mdx`, `website/src/app/chord-writer/building-playing-and-testing/content.mdx` and `website/src/app/chord-writer/your-first-story/content.mdx`.
     - **State, 2026-12-12, session 2d08c4 (David, to "Go for step 4, the three Documentation pages and the Docs bundle rebuild?": "proceed"). Uncommitted on main; the Docs bundle is rebuilt (last bullet).**
       - **The three pages are rewritten for 3.0.0's window, and David has not read them.** The words are Claude's. Each statement about the window was read from the app's source first: the three groups and their tabs (`ShellWindow.axaml`, `ShellWindow.ReportGroup.cs:76-78`, the `RightTab` enum), the menus and keys (`ShellWindow.axaml.cs`, `InstallMenu`), the launcher (`LandingPage.cs`), what Create Story writes (`StoryScaffold.cs`: `<id>.story`, `<id>.config.json`, `.gitignore`, under Documents by `StoryHome.cs`), the project list's groups (`ProjectPaneView.cs:65-71`: Story, Walkthroughs, Assets, Web Template, Other), the tests folder `<story-id>.tests` (the same file, line 66), the eight Research questions (`WorldResearch.cs:73-80`), and that a build reads the saved file (`BuildProjectAsync`'s header; issue 905) while a test run saves first (`ShellWindow.axaml.cs:2566`).
       - **The pages name the app Chord Ava**, as the app does (`AppIdentity.ProductName`) and as issue 867 asks. The section's title in the rail and on the overview page still reads "Chord Writer" (`website/src/lib/nav.ts:46`, `website/src/app/chord-writer/page.tsx:6`); those are not among the three files and were not changed.
       - **The four pictures are taken off the three pages.** They are of the Swift app's window (`website/src/images/chord-writer/`, dated 2026-08-10), with a project pane on the left and a bottom dock. No picture of 3.0.0's window exists. The Publishing page still shows its picture of the Swift app.
       - **The fonts are not named on the pages**, because the default font and which families stay are still David's to say.
       - **The Docs bundle's status-bar line said "Chord Writer"** where the app's status bar and the website's own component say "Chord Ava" (`tools/ide/web/docs-tab/src/mdx.mjs`). It now says "Chord Ava", with two new tests in `tools/ide/web/docs-tab/tests/mdx.test.mjs`.
       - **One test of the Docs bundle fails, and it failed before this session's changes.** `npx vitest run --root tools/ide/web/docs-tab` printed "Tests  1 failed | 44 passed (45)": `nav-bridge.test.mjs`, "places every shipped content.mdx in the nav", "expected 6 to be 5". The test counts the pages left out of the bundle as four in Chord's Getting Started group plus the download page. That group has held five since `afab49bfc` (2026-11-19) added "The Chord Manual" (`website/src/lib/nav.ts:77`), and this suite is not in `test:ci`. Offered a corrected count, the manual's page put into the bundle, or the test left red with an issue, David: "correct the count to 6 and rebuild". The count reads 6, and the same command then printed "Tests  45 passed (45)". The manual's page stays out of the app's Docs.
       - **The Docs bundle, rebuilt.** `bash tools/ide/build-docs-tab.sh` printed "docs tab: 167 pages in nav order, 6 excluded by EXCLUDED_GROUPS/EXCLUDED_PAGES, 6 images (Chord 4.3.0) -> tools/ide/PaneHost/Resources/docs-tab". `git status --short` shows four bundle files changed: `docs-index.json` and the three pages' `.html`. A `grep` of the bundle's pages for a product name beside a version printed one line, in `pages/chord-writer.html`: "Chord Ava 3.0.0 · Sharpee 5.8.1 / Chord 4.3.0". That is the repository copy; issue 889 asks for the line read in the installed app, which waits for the package.
       - **Before the commit (David: "commit and build the arm64 package"), on the tree to be committed.** The gate, `pnpm exec turbo run test:ci --continue --output-logs=errors-only`, closed "Tasks: 72 successful, 73 total" and "Failed: @sharpee/story-loader#test:ci", the story-loader task run afresh and printing the same "70 failed | 1673 passed | 1 skipped (1744)", with nothing failing outside the two documentation suites. `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj --nologo -v q` (the three real-path variables set) printed "Passed!  - Failed:     0, Passed:   928, Skipped:     0, Total:   928".
       - **Seen and left alone, for step 5 and issue 867:** the download page still lists `fernhill.tests.json` and `ides-of-march.tests.json` and says "the Testing tab". Four pages outside the three still say "Chord Writer": Publishing (line 25), the story header page (lines 69, 83), the claims page (lines 129, 176) and the `sharpee test` page (lines 17, 82, 139), which also names `<story-id>.tests.json` and "Testing tab".
     - The Docs bundle is rebuilt with `bash tools/ide/build-docs-tab.sh`, into the folder R-10 settled.
     - Issue 889: the bundle's version line reads 3.0.0, checked in the installed app.
     - The website path joins ADR-411's Scope, dated.
  5. **Publishing, each step at David's go:**
     - the macOS and Linux artifacts;
     - the download page offering 3.0.0, with its tiles and Chord Writer section corrected (issue 867);
     - sharpee.net deployed.

     Before publishing, David either opens the AppImage on Ubuntu 22.04 (issue 887) and the x86_64 disk image on a Mac (issue 888), or rules that those issues stay open for this release.
  6. **Close-out, on main:**
     - Issue 886 is closed.
     - ADR-411's Planning moves to IMPLEMENTED, and `adr-index.sh` is re-run.
     - The plan is archived by hand: `git mv` to `docs/work/archive/chord-ava-right-side-layout/` and the pointer removed, since `plan-archive.sh` wants a `plan.md`.
- **Files**: `tools/ide/project.yml`, `website/src/app/chord-writer/`, `tools/ide/PaneHost/Resources/`, `docs/architecture/adrs/`, `docs/work/chord-ava-right-side-layout/`; added 2026-12-12 for issue 909: `tools/ide/stage-font-licences.sh` and its test, `tools/ide/package-avalonia.sh`, `tools/ide/package-avalonia-linux.sh` and its test, `tools/ide/web/docs-tab/`
- **Exit state**:
  - The branch is merged into main at David's word.
  - Chord Ava 3.0.0 is built from main, installed and read by David, and published at his go.
  - The Documentation pages describe its window.
  - Issues 886, 889 and 867 are closed, and 887 and 888 are run or ruled open.
  - ADR-411 reads IMPLEMENTED.
- **Demonstration**:
  - `git branch --merged main` lists `chord-ava-right-side-layout`.
  - `grep -n "CFBundleShortVersionString" tools/ide/project.yml` shows "3.0.0" on main.
  - The installed app's status bar and its Docs tab both name 3.0.0.
  - David's AC-12 reading is quoted with its date.
  - The download page offers 3.0.0.
  - Closes AC-12.
- **Demonstrated**: 
- **Status**: CURRENT (since 2026-12-06)
