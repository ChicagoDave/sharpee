# ADR-411: Chord Ava's layout — the source stays in view, and everything else has a home on the right

**Planning**: OPEN

**Summary**: Chord Ava's window is the editor plus one right-hand column, with no left rail, left pane or bottom panel. The story source is always in view; no surface opens in its place. The right column has three groups: Project and Index; the work tabs (Play, Tests, World, Build, Docs, Publish); and a report group at the bottom (Problems, Test run, and Game errors while there is one). Tests splits into Lines and Cards tabs. World is two tabs, Map and Research, where Research is a list of plain questions about the story. This bears on `tools/ide/PaneHost` (the shell, the World views, Problems, Game Errors, Diagnosis) and `tools/ide/web/testing-surface` (the three-column Testing surface). It replaces where ADR-324 and ADR-358 D5 put Problems and Game Errors, and how ADR-321 names and arranges the World tab.

**Status**: **DRAFT** (2026-12-04, session 02d160). The decisions below are David's, taken that day while reviewing layout mocks; each is quoted. It carries Open Questions, so it is not accepted.

**Date**: 2026-12-04

**Kind**: technical

**Scope**: tools/ide/PaneHost, tools/ide/PaneHost.Tests, tools/ide/web/testing-surface

## Parent

- **Replaces ADR-324 D2** (Problems moves into the Build tab) and **D4** (Diagnosis takes the Game Errors list). ADR-324's D1 (two kinds of error), D3 (an underline names itself), D5 (the bottom dock is removed) and D7 (every error is readable where it is found) stand. D6 (a runtime fault must be producible on demand) is not decided here; see Q-8.
- **Replaces ADR-358 D5** where it makes Problems a right-hand tab of its own and folds Game Errors into Diagnosis. Its removal of the bottom dock stands.
- **Replaces how ADR-321 names and arranges the World tab**: the three views Map, Reach and Incomplete; the name "Incomplete"; the four classes as a row of tabs; and D21's Story, Tools and Atmosphere as a row of tabs. What `world-index` computes is unchanged. ADR-321 D6 stands: the list is things to look at, never errors.
- **ADR-181** stands. Its translator and its headings ("What happened", "How to fix", "Original error") are used as they are; only where they appear moves.
- **Chord Ava only.** The Swift head was retired as reference material on 2026-12-04, so this record says nothing about `tools/ide/SharpeeIDE`.

The mocks this record was decided from are on a private canvas, by this project's practice for IDE mocks: https://claude.ai/artifact/Phidvyy6wMM8rJDSSRutYe. Boards titled "Chosen" are the decisions; boards titled "Set aside" are the forms David turned down.

## Context

David installed Chord Ava 2.0.2 on 2026-12-04 and reported that the bottom build panel was still there: "I'm certain we meant to remove the bottom build panel and all errors would show in the Diagnosis panel." ADR-324 and ADR-358 D5 both record removing it, and they disagree about where Problems goes. He then put a rethink ahead of the removal: "I think I want to move the folder pane to the right side too, like Visual Studio, but that would be a rethink of the right side entirely", and "The two right tabs that need rethinking or examination are Testing and World."

Read in the code on 2026-12-04:

- The Testing surface is three columns: lines, cards, test run (`tools/ide/web/testing-surface/src/cards.ts`, `ensureLayout`). Its two side columns are fixed at 258 px and 280 px (`surface.css`), 538 px together, wider than the right panel.
- The World tab has three views, Map, Reach and Incomplete (`tools/ide/PaneHost/Shell/ShellWindow.axaml`, `WorldPane`). Incomplete stacks a row of four classes, a row of three bands with an All / Remaining / Ignored switch, and then its cards (`WorldIncompleteView.cs`).
- `world-index` records things Chord Ava never reads. No file under `tools/ide/PaneHost` reads `reach.lifted`, `reach.progression`, `vocabulary`, `map.skews` or `map.unplaced` (the only "progression" there is the mention role `progressionInfo`); `map.collisions` is read only by `WorldMapView.cs`.
- Compile errors show in a bottom Problems panel. Running-story errors show in a bottom Game Errors panel and are explained in a right-hand Diagnosis tab (`GameErrorsView.cs`, `ErrorDiagnosisView.cs`).

## Decision

### D1 — The source is always in view

No surface opens in the editor's place. David, rejecting a mock that opened Tests as a tab beside the story file: "I don't agree that the Testing tab should be outside the right panel - we need to try to keep the source panel view at all times."

Tests and World stay in the right column. A surface that points at the source (a failing card, a Research item, a Problems row) does so with the source beside it.

### D2 — One right-hand column, three groups

The window is the editor and one column to its right. There is no left rail, no left pane and no bottom panel. Top to bottom, the column holds:

1. **Project and Index**, which folds to its tab strip.
2. **The work tabs**: Play, Tests, World, Build, Docs, Publish.
3. **The report group**: Problems, Test run, and Game errors while there is one (D5, D6, D7). It folds to its strip.

Project and Index on the right is drawn on every chosen board and follows David's "move the folder pane to the right side too, like Visual Studio". It has not been ruled on by itself; see Q-5.

### D3 — Tests is two tabs: Lines and Cards

Inside Tests, the lines outline and the cards are two tabs. The Cards tab's title always names the line it shows: `Cards (main line)`. David, after comparing a band above the cards, an open drop-down, a side panel and tabs: "I prefer the tab, but it should be a permanent tab title Cards (line-name)".

Picking a line in Lines shows its cards.

### D4 — The test run is a log in the report group

The Testing surface's third column leaves the Tests tab. David: "I can see the Test Run tab moving to a log like section as a bottom panel on the right (collapsable)".

The log shows what the column shows today: the verdict, one row per line, a failing line's first failure and what the story printed, and the claims, derived rules, coverage and lens summaries. Folded, its strip keeps the last verdict and the Run button, so a run can be started and read from any tab.

### D5 — Problems lives in the report group

Compile problems are a tab in the report group, beside Test run. David chose this over Problems inside Build (ADR-324 D2) and Problems as its own work tab (ADR-358 D5): "yep - I like C too".

Play stays up while the author reads the errors. Folded, the group's strip shows the error count. The list itself is unchanged: the same records from `compose --json`, the same click to the line.

### D6 — A game error is a third tab, only while there is one

An error from the running story adds a Game errors tab to the report group. The tab is not there when there are no errors. David: "yes, third tab that only shows when there's an error".

The tab holds what the Game Errors panel and the Diagnosis tab hold today, in one place: the error, a link to its line, what happened, how to fix it, and the original error. The Diagnosis tab and the Game Errors panel are removed.

### D7 — World is two tabs: Map and Research

David: "The map should still be it's own tab, so under World you'd have Map/Research and Research is the list of questions". And before it: "we have to go back and ask 'what questions an author asks of their story' and make the World tab clear on each question".

- **Map** is the map, as it is.
- **Research** is a list of questions an author asks of the story. Each has an answer from the last build. With nothing to show it reads "Nothing found"; with a count it reads "Click to see the list." (David: "if it's 0 you write 'Nothing found' and if there's a count, 'Click to see the list.'") Clicking a question opens its list.

Reach and Incomplete stop being tabs. What they show becomes the lists behind Research questions. Which questions, and their wording, is Q-1.

### D8 — One yellow explainer per tab

A tab that needs explaining opens with one yellow section that says what the tab is. Items do not carry their own. David: "The yellow explainer is for the entire tab - not individual items".

### D9 — The words are plain

Every label, question, answer and explainer is written the way an author would say it. David: "please don't use Claude-speak. Example, '13 words in your prose name nothing the player can refer to' is Claude speak and everyone hates it".

## Consequences

- The bottom panel, the left rail and the left pane go. Their residents move: the project list and Index to the top group, Problems and Game Errors to the report group.
- The Diagnosis tab goes. The lower strip is six tabs.
- The Testing surface stops being one three-column page. Its lines, its cards and its run become three places, so the web bundle and the shell have to agree on where each is drawn. That boundary is a design decision the implementing plan must make.
- `WorldReachView` and `WorldIncompleteView` stop being views with tabs of their own and become lists behind Research questions. The cards' offers (define as scenery, ignore, show in prose) stay, whatever they are called (Q-3).
- Research can show data `world-index` already records and the app does not read: what unlocks what (`reach.lifted`), what the story depends on (`reach.progression`), the words each thing answers to (`vocabulary`), and directions that disagree (`map.skews`, `map.collisions`, `map.unplaced`). Reading existing fields is an IDE change. A question the analyzer cannot answer today would be a `packages/world-index` change and needs its own discussion first.
- ADR-324's and ADR-358's acceptance lines that name where Problems or Game Errors appear no longer hold.
- The plan `docs/work/ide-error-surfaces/plan-20261204-remove-bottom-panel.md` was written to remove one panel. This record is a larger job and that plan is replanned against it.
- ADR-181 asks that a Game Errors change update its mock first. The canvas board "a game error is a third tab" is that mock.

## Open Questions

**Q-1 — Which questions does Research ask, and in what words?** Eight are drawn. Four are answered today by Reach and Incomplete: "Can the player reach every room and every thing?", "Does the story mention everything the player needs?", "Does everything have a description?", "Can the player use the nouns in your descriptions?" Four use recorded data the app does not show: "Do the directions make sense?", "What unlocks what?", "Which things matter to finishing the story?", "What can the player call each thing?" David has seen the list and has not ruled on it.

**Q-2 — Do the test run's questions belong in Research?** The test run records rooms no test entered, endings no test reached, rule paths no test exercised, and missing singular or plural forms. They could be Research questions or stay in the Test run log. "Can the story be finished?" has no answer anywhere; the nearest is endings reached.

**Q-3 — What are the kinds and buttons called inside the nouns question?** Drawn: "Synonyms" (was Missing word), "Ambiguous", "Not in the game" (was No object); buttons "Add as scenery" and "Ignore"; Story, Tools and Atmosphere as the grouping of the list ("In item descriptions", "In room and scenery descriptions"), not as tabs. A noun that is not in the game points at no thing, so its group comes from the description it sits in.

**Q-4 — When does the report group open by itself?** Does a failing test run unfold it? Do new compile problems? Does a game error? And does the test run log keep earlier runs above the newest, or show only the last?

**Q-5 — Project and Index at the top of the right column, with no left rail or pane: confirmed?** It is on every chosen board and has not been ruled on by itself.

**Q-6 — What is the Game errors tab called?** The mock keeps today's name. ADR-324 D4 said the name should say that it holds a running story's errors.

**Q-7 — How wide is the right column, and what does a saved layout from 2.0.2 turn into?** The mocks use 480 px against today's 440. ADR-358 D5 kept saved tab indices meaningful by appending; this layout removes and reorders tabs.

**Q-8 — How is the Game errors tab tested?** ADR-324 D6 wanted a story that can cause a running-story error on demand, by a hatch that throws. ADR-361 removed that hatch. The removal plan left this unruled.

## Session

Session 02d160, 2026-12-04. Decided from mocks on the canvas named in Parent, following session cb5dbb's Key Decision 5 ("The right side is rethought before the bottom panel is removed"). The scullery test story's `sharpee world-index` output, run that day, supplied the Research answers on the mocks.
