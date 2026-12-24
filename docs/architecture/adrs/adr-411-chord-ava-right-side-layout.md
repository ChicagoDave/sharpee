# ADR-411: Chord Ava's layout — the source stays in view, and everything else has a home on the right

**Planning**: IMPLEMENTED

**Summary**: Chord Ava's window is the editor plus one right-hand column, with no left rail, left pane or bottom panel. The story source is always in view; no surface opens in its place. The right column has three groups: Project and Index; the work tabs (Play, Tests, World, Build, Docs, Publish); and a report group at the bottom (Problems, Test run, and Game errors while there is one). Tests splits into Lines and Cards tabs. World is two tabs, Map and Research, where Research is a list of eight plain questions about the story. Every build resets what the column shows and leaves the author on the tab and line they were on. It ships as Chord Ava 3.0.0, which reads no layout 2.0.2 saved. This bears on `tools/ide/PaneHost` (the shell, the World views, Problems, Game Errors, Diagnosis) and `tools/ide/web/testing-surface` (the three-column Testing surface). It replaces where ADR-324 and ADR-358 D5 put Problems and Game Errors, and how ADR-321 names and arranges the World tab.

**Status**: **ACCEPTED** (2026-12-04, session 73a653, at David's "a" to "Do you want to mark ADR-411 ACCEPTED?"). Drafted 2026-12-04, session 02d160. The decisions below are David's, taken that day while reviewing layout mocks; each is quoted. Its eight open questions were answered in the interview of session 73a653 the same day and folded into D2, D4, D6, D7 and the new D10 to D12. `adr-review` then scored it 9/20, with no finding against a ruling; its findings were drafted into fixes the same session: the Affected and Acceptance Criteria sections, the commands behind Context's code readings, two corrected citations of ADR-181, and who amends the replaced records. The Acceptance Criteria are Claude's draft from the decisions; David accepted the record without reading them first. A second review that session scored it 15/19; David then ruled that a build resets what the column shows and keeps the author's place (D13), and the four things that review and D13 left undecided were answered by interview the same session and folded into D7, D11, D12 and D13. A third review scored it 17/19 on one finding: D13 said a build fills Problems, and the code showed it does not. David ruled that a build checks first, and D13 now says so. It carries no open questions. No review was run after that last fix. The dated lines its Parent calls for were added to ADR-324, ADR-358, ADR-321 and ADR-181 in the same change as this flip.

**Date**: 2026-12-04

**Implemented**: 2026-12-05 to 2026-12-12, merged by pull request 916 (a6eff80a9) and published as Chord Ava 3.0.0 on 2026-12-12. Issues 887 and 888, where a person opens the Linux and the Intel Mac files, were still open when this record was closed on 2026-12-24.

**Kind**: technical

**Scope**: tools/ide/PaneHost, tools/ide/PaneHost.Tests, tools/ide/web/testing-surface, tools/ide/project.yml, tools/ide/check-real-pages.sh, tools/ide/check-real-pages-test.sh, tools/ide/linux/run-in-container.sh, tools/ide/web/docs-tab/build.mjs, tools/ide/web/docs-tab/src/mdx.mjs, tools/ide/web/docs-tab/tests, website/src/app/chord-writer, tools/ide/build-docs-tab.sh, tools/ide/build-testing-surface.sh, tools/ide/vendor-play-themes.sh, tools/ide/package-avalonia.sh, tools/ide/package-avalonia-linux.sh, tools/ide/package-avalonia-linux-test.sh, tools/ide/stage-font-licences.sh, tools/ide/stage-font-licences-test.sh, tools/ide/art/make-app-icon.sh, tools/ide/README.md, sonar-project.properties, .sonarcloud.properties, tools/repokit/src/commands, tools/ide/SharpeeIDE/Generated, packages/world-index, packages/devkit/src/commands/world-index.test.ts

## Parent

- **Replaces ADR-324 D2** (Problems moves into the Build tab) and **D4** (Diagnosis takes the Game Errors list). ADR-324's D1 (two kinds of error), D3 (an underline names itself), D5 (the bottom dock is removed) and D7 (every error is readable where it is found) stand. D6 (a runtime fault must be producible on demand) and its AC-6 are replaced by D12, because ADR-361 removed the hatch they rely on. One line of ADR-324's Consequences is also replaced: "The auto-reveal in `handleComposeOutcome` is retired by D3, not merely relocated." It was written about the Swift head. In Chord Ava, D10 keeps a check that finds problems opening the Problems list.
- **Replaces ADR-358 D5** where it makes Problems a right-hand tab of its own and folds Game Errors into Diagnosis. Its removal of the bottom dock stands.
- **Replaces how ADR-321 names and arranges the World tab**: the three views Map, Reach and Incomplete; the name "Incomplete"; and D21's Story, Tools and Atmosphere as a row of tabs. The four classes as a row of tabs also goes, but that row is the code's (`WorldCandidates.cs`, one title per class); a search of ADR-321 found no decision that lays the classes out as tabs. What `world-index` computes is unchanged. ADR-321 D6 stands: the list is things to look at, never errors.
- **ADR-181** stands, except its mock. Its translator is used as it is, and so are the three headings the explanation shows: "Original error" is ADR-181's (its line 34), and "What happened" and "How to fix" are `ErrorDiagnosisView.cs`'s. Only where they appear moves. **Replaced**: ADR-181 names `docs/work/sharpee-ide/mock-bottom-panel.html` as the specification of the Game Errors presentation (its line 54). That file describes a bottom panel that is going; the canvas board "a game error is a third tab" is the specification now.
- **Replaces ADR-358 D5's "Saved layout" paragraph** (Problems appended so saved tab indices keep their meaning). D11 reads no saved layout at all.
- **Also replaced, found while planning the build and ruled on 2026-12-05 (session ae59f3; `docs/work/archive/chord-ava-right-side-layout/plan-20261205-build-adr-411.md`, rulings R-1 and R-4).**
  - **ADR-357 D11's rebuild clause**, and with it what D4 and D6 keep across a rebuild. A build clears everything a test run produced: the log, the pass and fail colours on Lines, the failure list and the saved last run (David, R-1: "A", having been told that after a rebuild the failure list is empty until he presses Run). An edit to the tests between builds still marks results out of date, as D11 says.
  - **ADR-357 D10's rule about where a keyboard step lands** is not built for this layout. David, R-4: "I've played with the ide and the only people that might need shortcut key mappings are sight-impaired. I don't think we've spent time on accessibility so I'd move these kinds of design features to a single accessibility IDE ADR." Shortcut keys wait for that record (issue 897). The F8 and Shift+F8 binding that exists is left as it is.
  - **"The run column" of the Testing tab**, where ADR-357 D6 and D10, ADR-408 D1, ADR-367 D6 and ADR-277 D2 each place something, is the report group's Test run log (D4). It moves whole, with its previous and next failure buttons, its failure count and its "failures only" switch.
  - Each of those records takes its dated line from the plan phase that moves the surface, as ADR-355 D6 sets the practice.
- **Who amends the replaced records, and when.** Whoever flips this record from DRAFT to ACCEPTED adds, in the same commit, a dated line to each replaced part saying ADR-411 replaces it: ADR-324 (D2, D4, D6, AC-1, AC-4, AC-6 and the auto-reveal line in Consequences), ADR-358 (D5's placement of Problems, its fold of Game Errors into Diagnosis, its "Saved layout" paragraph, and AC-10), ADR-321 (the three view names and D21's tabs) and ADR-181 (line 54). None of the four is replaced whole, so none of their `**Planning**` lines changes.
- **Chord Ava only.** The Swift head was retired as reference material on 2026-12-04, so this record says nothing about `tools/ide/SharpeeIDE`.

The mocks this record was decided from are on a private canvas, by this project's practice for IDE mocks: https://claude.ai/artifact/Phidvyy6wMM8rJDSSRutYe. Boards titled "Chosen" are the decisions; boards titled "Set aside" are the forms David turned down.

## Context

David installed Chord Ava 2.0.2 on 2026-12-04 and reported that the bottom build panel was still there: "I'm certain we meant to remove the bottom build panel and all errors would show in the Diagnosis panel." ADR-324 and ADR-358 D5 both record removing it, and they disagree about where Problems goes. He then put a rethink ahead of the removal: "I think I want to move the folder pane to the right side too, like Visual Studio, but that would be a rethink of the right side entirely", and "The two right tabs that need rethinking or examination are Testing and World."

Read in the code on 2026-12-04, and checked again that day in session 73a653 by the commands given:

- The Testing surface is three columns: lines, cards, test run (`tools/ide/web/testing-surface/src/cards.ts`, `ensureLayout`, line 243). Its two side columns are fixed at 258 px and 280 px, 538 px together, wider than the right panel. `grep -n "258px\|280px" surface.css` returned `465: flex: 0 0 280px;` and `636: flex: 0 0 258px;`.
- The World tab has three views, Map, Reach and Incomplete (`tools/ide/PaneHost/Shell/ShellWindow.axaml`, `WorldPane`). Incomplete stacks a row of four classes, a row of three bands with an All / Remaining / Ignored switch, and then its cards (`WorldIncompleteView.cs`).
- `world-index` records things Chord Ava never reads. No file under `tools/ide/PaneHost` reads `reach.lifted`, `reach.progression`, `vocabulary`, `map.skews` or `map.unplaced` (the only "progression" there is the mention role `progressionInfo`); `map.collisions` is read only by `WorldMapView.cs`. `grep -rn -c 'lifted\|skews\|unplaced\|"vocabulary"\|reach.progression\|"progression"' tools/ide/PaneHost --include="*.cs"` returned 0 for every file. The fields are recorded: `lifted` and `progression` at `packages/world-index/src/reach.ts` lines 123 and 128, and `unplaced`, `collisions`, `skews` and `vocabulary` at `document.ts` lines 100, 102, 104 and 166.
- Compile errors show in a bottom Problems panel. Running-story errors show in a bottom Game Errors panel and are explained in a right-hand Diagnosis tab (`GameErrorsView.cs`, `ErrorDiagnosisView.cs`). The bottom panel's strip is `"Problems", "Game Errors", "Log"` (`ShellWindow.axaml.cs` line 290).
- The window's body is six columns, `40,220,10,*,10,440`: the rail, the project pane, a splitter, the editor, a splitter and the right column (`ShellWindow.axaml` line 73). The right-hand tabs are `Build, Play, Testing, Index, Diagnosis, Documentation, Publish, World` (`ShellWindow.axaml.cs` line 2340).

## Decision

### D1 — The source is always in view

No surface opens in the editor's place. David, rejecting a mock that opened Tests as a tab beside the story file: "I don't agree that the Testing tab should be outside the right panel - we need to try to keep the source panel view at all times."

Tests and World stay in the right column. A surface that points at the source (a failing card, a Research item, a Problems row) does so with the source beside it.

### D2 — One right-hand column, three groups

The window is the editor and one column to its right. There is no left rail, no left pane and no bottom panel. Top to bottom, the column holds:

1. **Project and Index**, which folds to its tab strip.
2. **The work tabs**: Play, Tests, World, Build, Docs, Publish. "Tests" and "Docs" are renames: 2.0.2 calls them "Testing" and "Documentation" (`ShellWindow.axaml.cs`, the `RightTab` enum). David, asked about them as renames: "short names are fine" (2026-12-04, session 73a653).
3. **The report group**: Problems, Test run, and Game errors while there is one (D4, D5, D6). It folds to its strip and opens by itself when something went wrong (D10).

Project and Index on the right is drawn on every chosen board and follows David's "move the folder pane to the right side too, like Visual Studio". Asked about it by itself, against keeping the project list on the left or making Project and Index work tabs, David confirmed it: "a" (2026-12-04, session 73a653).

The editor and the right column start at half the window's width each, and the author can drag the divide as they can today. David, offered 480 px (the mocks), 440 px (today) or another width: "I think we can split it 50/50 to start - I might make adjustments after playing with it" (2026-12-04, session 73a653). The starting split is a first setting he expects to revisit after using it, not a fixed rule.

Today the window is a 40 px rail with two buttons (the project pane, the bottom panel), a 220 px project pane, the editor and a 440 px right column, and Index is already a right-hand tab (`ShellWindow.axaml`). So the project list is what moves, and both rail buttons go: the top group's fold replaces one, and the other toggled a panel that no longer exists.

*(Amended 2026-12-17 by ADR-415 D5, at its acceptance: the work tabs are seven. Phrases is added, a grid of every phrase with its count of uses, its name and its text; the same grid also opens as a modal over the right column. David, 2026-12-16, on issue 932: "the modal would be a shortcut key combo and the tab is just there". Where Phrases sits among the tabs is a decision of ADR-415's plan and is not made here. Not yet built.)*

### D3 — Tests is two tabs: Lines and Cards

Inside Tests, the lines outline and the cards are two tabs. The Cards tab's title always names the line it shows: `Cards (main line)`. David, after comparing a band above the cards, an open drop-down, a side panel and tabs: "I prefer the tab, but it should be a permanent tab title Cards (line-name)".

Picking a line in Lines shows its cards.

### D4 — The test run is a log in the report group

The Testing surface's third column leaves the Tests tab. David: "I can see the Test Run tab moving to a log like section as a bottom panel on the right (collapsable)".

The log shows what the column shows today: the verdict, one row per line, a failing line's first failure and what the story printed, and the claims, derived rules, coverage and lens summaries. Folded, the group's strip keeps the last verdict and the Run button, so a run can be started and read from any tab.

What a test run finds stays in the log and is not a Research question: rooms no test entered, endings no test reached, rule paths no test exercised, and missing singular or plural forms. Research answers come from the last build; these come from the last test run, which can be older than the build or not exist. David, offered the log, Research, or the log with a linking row in Research: "a" (they stay in the Test run log; 2026-12-04, session 73a653). Research carries no row for them.

**Dated note, 2026-12-12 (sessions de5772 and 9f0eef): the log's parts are tabs, drawn as one row of cells, and its text is set as the cards' is.** Reading the AC-12 package, David: "The test run categories are still listed vertically and I asked for tabs" (2026-12-11). What was built, at his "build it" to two boards drawn from a second opinion he had asked for (2026-12-12, session de5772):

- **One row of cells is the tab row.** Lines, Claims, Story rules, Coverage and Writing, each a title and under it a short state ("11 pass", "8 of 8 held", "endings 2/3", "no suggestions"). A cell is shown only for a part the run reported. The row never wraps; a title or a state too long for its cell ends in an ellipsis.
- **Lines lists only the lines that failed, errored or were not reached**, and says one sentence when there are none. So "one row per line" above and in AC-4 now reads: one row per line that did not pass. Every line's pass or fail is on the Tests tab's Lines tab.
- **"Story rules" and "Writing" are the titles of what this record calls the derived rules and the lens.** They were Claude's choice. David was not asked to rule on them one by one; he read them in every build of 2026-12-12 before his words below.
- **The verdict's words are drawn once, by the group's strip**, and not again inside the log.

Then, on the text (2026-12-12, session 9f0eef), David: "the font on the test tab text is faint", "make the main text black and the right panel needs to be darker too", and, of a trial that made every line semibold, "it's all muddles (both lines of a claim look the same where the claim shoud be bold and the detail should be normal)". What stands:

- **The log's text is set as the cards' is**: 13 px, the text's own colour, regular weight. A name (a claim, a story rule, a writing card, a failing line) is bold; what is said under it is not. The cells' second line is 12 px.
- **In the light theme the app's main and secondary text are black and its faintest text is near black** (`tools/ide/PaneHost/Theme/ThemeTokens.cs`, and the same values in the testing page's and the Docs tab's stylesheets). The editor draws its text in the same main colour, so its text is black too. The dark theme's two greys moved a step toward its text. The testing page's pass green is darker in the light theme.

Of the build that holds all of this, David: "I think we can cut it now" (2026-12-12, session 9f0eef).

### D5 — Problems lives in the report group

Compile problems are a tab in the report group, beside Test run. David chose this over Problems inside Build (ADR-324 D2) and Problems as its own work tab (ADR-358 D5): "yep - I like C too".

Play stays up while the author reads the errors. Folded, the group's strip shows the error count. The list itself is unchanged: the same records from `compose --json`, the same click to the line.

### D6 — A game error is a third tab, only while there is one

An error from the running story adds a Game errors tab to the report group. The tab is not there when there are no errors. David: "yes, third tab that only shows when there's an error".

The tab holds what the Game Errors panel and the Diagnosis tab hold today, in one place: the error, a link to its line, what happened, how to fix it, and the original error. The Diagnosis tab and the Game Errors panel are removed.

The tab is called "Game errors", today's name in sentence case. ADR-324 D4 asked that the name say it holds a running story's errors; the tab appearing only after the running story throws says the rest. David, offered Game errors, Play errors or Story errors: "a" (2026-12-04, session 73a653).

### D7 — World is two tabs: Map and Research

David: "The map should still be it's own tab, so under World you'd have Map/Research and Research is the list of questions". And before it: "we have to go back and ask 'what questions an author asks of their story' and make the World tab clear on each question".

- **Map** is the map, as it is.
- **Research** is a list of questions an author asks of the story. Each has an answer from the last build. With nothing to show it reads "Nothing found"; with a count it reads "Click to see the list." (David: "if it's 0 you write 'Nothing found' and if there's a count, 'Click to see the list.'") Clicking a question opens its list.

Reach and Incomplete stop being tabs. What they show becomes the lists behind Research questions.

Research asks eight questions, worded as drawn on the canvas. David, shown the eight with where each answer comes from and offered all eight as drawn, a reworded eight, the first four only, or a different set: "a" (all eight, as drawn; 2026-12-04, session 73a653).

| # | Question | Answer comes from |
|---|---|---|
| 1 | Can the player reach every room and every thing? | Reach, shown today |
| 2 | Does the story mention everything the player needs? | Reach's "nothing to read", shown today |
| 3 | Does everything have a description? | Incomplete's undescribed, shown today |
| 4 | Can the player use the nouns in your descriptions? | Incomplete's nouns, shown today |
| 5 | Do the directions make sense? | `map.skews`, `map.collisions`, `map.unplaced` |
| 6 | What unlocks what? | `reach.lifted` |
| 7 | Which things matter to finishing the story? | `reach.progression` |
| 8 | What can the player call each thing? | `vocabulary` |

Questions 5 to 8 read fields `world-index` already records and the app does not read today.

**Amended 2026-12-06 (session e052e2; David's ruling R-6 of 2026-12-05 on the layout plan, "A").** Question 2's answer comes from `unnamedTools`, the things the mechanics need that nothing the author wrote names, and not from Reach's "nothing to read". "Nothing to read" is listed once, under question 3, as undescribed. David was told the edge case this drops: a reachable thing that has only a first-time description is in "nothing to read" (`packages/world-index/src/reach.ts` tests `descriptionKey` alone) and is left out of undescribed (`packages/world-index/src/undescribed.ts`), so Research does not list it. Built in `tools/ide/PaneHost/Shell/WorldResearch.cs`.

Inside question 4, the words are those drawn on the canvas. David, shown today's names beside the drawn ones: "a" (as drawn; 2026-12-04, session 73a653).

| | Was (`WorldCandidates.cs`) | Is |
|---|---|---|
| Kind | Missing word | Synonyms |
| Kind | Ambiguous | Ambiguous |
| Kind | No object | Not in the game |
| Button | Define as scenery | Add as scenery |
| Button | Ignore | Ignore |
| Groups | Story, Tools, Atmosphere, a row of tabs | "In item descriptions" and "In room and scenery descriptions", headings in one list |

**Amended 2026-12-06 (session e052e2).** Two things were settled while this was built. Which descriptions belong to scenery is published by the analyzer: each entry of `declarations` carries `scenery`, and the schema moved to `world-index/5` (David's ruling R-7 on the layout plan, "A and this forces a minor patch version bump"). And some nouns sit in text that belongs to no thing, such as a story-level rule's reply (3 in lodge, 10 in orchard); they go under a third heading, "In other text", shown only when a story has any (David, "2a", to "A third heading, shown only when it has something: 'In other text', after the two D7 names."). The three kinds stay one row of tabs, as the canvas's chosen board draws them; only the Story, Tools, Atmosphere row became headings.

A noun that is not in the game points at no thing, so its group comes from the description it sits in. The buttons the canvas does not draw ("In prose", "Show" the match, "Stop ignoring") keep today's names. Undescribed is no longer a kind here; it is question 3.

An ignored item does not count toward an answer. Questions 3 and 4 count what remains, so an author who has fixed or ignored everything reads "Nothing found". The All / Remaining / Ignored switch stays inside the list, as it is today, so what was ignored can still be seen and brought back. David, offered this, the same counting with one "Show ignored" choice, or counting ignored items as the class titles do today: "a" (2026-12-04, session 73a653). Ignoring is by phrase and is kept in `<story>.world-ignore.json` beside the story (`WorldIgnoreStore.cs`), so D13's reset does not touch it.

### D8 — One yellow explainer per tab

A tab that needs explaining opens with one yellow section that says what the tab is. Items do not carry their own. David: "The yellow explainer is for the entire tab - not individual items".

### D9 — The words are plain

Every label, question, answer and explainer is written the way an author would say it. David: "please don't use Claude-speak. Example, '13 words in your prose name nothing the player can refer to' is Claude speak and everyone hates it".

### D10 — The report group opens when something went wrong

The group unfolds by itself, on the tab that has the news, in three cases: a check that finds compile problems opens Problems; an error from the running story opens Game errors; a failing test run opens Test run. A clean check or a passing run opens nothing. If the group is already open on another tab, it changes to the tab with the news, as the bottom panel does today. David, offered this, today's two triggers only (problems and game errors), or never opening by itself: "a" (2026-12-04, session 73a653).

As first written, this decision also said the group never folds by itself. D13 replaces that: between builds nothing folds it but the author, and a build sets it open or folded by its result.

**Dated note, 2026-12-10 (session f3a759): the check that runs while the author types opens nothing.** AC-12 round 1's correction C-3 added a check that runs after a short pause in typing, on the unsaved text. Asked whether that check should leave the Problems group closed and update only its count, David: "yes, keep it closed and update the count". So "a check that finds compile problems opens Problems" is about a check the author asked for (the Check button, a fix applied) and a build's check. The check while typing changes the count on the Problems tab, the list, the underlines, the Index and the pill, and leaves the group folded or open as it found it, on the tab the author has.

The first two are what the bottom panel does today (`ShellWindow.axaml.cs` lines 1611 to 1616, `ShellWindow.PlayErrors.cs` lines 104 to 110). The third is new. The bottom panel also opens for every toolchain command, to show its Log tab; that trigger goes with the panel, and the Build tab keeps that output.

The Test run log shows only the last run, as the Testing surface's third column does today. David, offered that or earlier runs kept above the newest: "1" (2026-12-04, session 73a653).

### D11 — This is Chord Ava 3.0.0, and nothing 2.0.2 saved is read

Asked what a layout saved by 2.0.2 turns into (keep the window's frame and start the rest fresh, or translate the old values), David: "Nothing is saved - this version is essentially a new IDE - 3.0.0" (2026-12-04, session 73a653).

The layout ships as Chord Ava 3.0.0. It reads none of what 2.0.2 saved about the window: not the frame, the pane widths, the shown-or-hidden flags, or the right-hand tab index (`ShellLayout.cs`). A first launch of 3.0.0 opens at its defaults, and 3.0.0 saves its own layout under its own names. There is no translation and no compatibility code.

This reaches the layout only. David, asked whether it also covers the recent-stories list and each story's open files: "layout only" (2026-12-04, session 73a653). The shell's state file holds seven entries (`ShellState.cs`): `layout`, `recent`, `lastStoryFile`, `openFiles`, `playAfterBuild`, `reopenLastStory` and `playThemeChoice`. `layout` is left unread, and so is `playAfterBuild`, because D13 removes that setting. The other five carry over from 2.0.2 as they are.

The defaults, which are what a story opens to when no 3.0.0 layout is saved for it: the editor and the column at half the window each (D2), Play selected, Project and Index open, and the report group folded unless the build that opens the story finds problems (D13). David, offered Project and Index open, Project and Index folded, or another tab selected: "a" (2026-12-04, session 73a653). Opening a story brings Play forward today as well (`ShellWindow.axaml.cs` line 1442).

What 3.0.0 saves about its own layout, and under which names, is for the implementing plan to set. It is not `layout` in 2.0.2's shape, so an old entry can never be read as a new one.

### D12 — The Game errors tab is tested by the two tests that cause a game error today

ADR-324 D6 wanted a fixture story whose hatch throws, so a running-story error could be caused on demand. ADR-361 removed hatches, so that fixture cannot exist, and D6 and its AC-6 are replaced by this decision. Two tests cause a game error today without a story's help, and both move to the new tab:

- `tools/ide/PaneHost.Tests/PlayErrorsRouteTests.cs` runs the real window headless, posts an error as the Play page would, and reads a source-map file the test writes, which points at line 2 of a `.story` file. Moved, it asserts that the Game errors tab appears with the error, shows its explanation, links to that line, opens the report group (D10), and is gone after a build clears it.
- The app's `--app-exit-state` run has the real Play page throw (`ShellWindow.PlayErrors.cs`, `ProbePlayErrorsAsync`) and logs what arrived through the page's own error hook. It is the only check that runs the real page, since the headless tests have no real web view.

Today nothing reads that log: no test launches the run, and `tools/ide/linux/run-in-container.sh`, which does, does not check the game-error lines. So a script checks it. One command runs the `--app-exit-state` run on a built test story and fails unless the log shows the error listed in the Game errors tab; the probe already writes "FAILED" when nothing arrives. It runs locally, not in CI. Where the script lives is the plan's to say, and that path joins Scope when it is named. David, offered a script, a person reading the log, or dropping the real-page half: "a" (2026-12-04, session 73a653).

**Named 2026-12-05 (session 8b2853, plan Phase 2).** The script is `tools/ide/check-real-pages.sh`. Its own tests are `tools/ide/check-real-pages-test.sh`, which hands it a log it must pass and one log for each defect it must catch. `tools/ide/linux/run-in-container.sh` calls the script on the container run's log, so the Mac and Linux are judged by the same lines. The three paths joined Scope that day.

No fixture bundle is built and no story is asked to fail. David, offered these two, these plus a hand-made fixture bundle, or a real Chord story that errors while running: "a" (2026-12-04, session 73a653). The script above was ruled after that answer; it checks the second of the two and adds no third.

Not covered by either: whether the map a real story build produces points any frame at a `.story` line (issue 894).

### D13 — A build resets what the right column shows, and keeps the author's place

David, during the review: "I see the entire right panel as idempotent - it just resets on every build". Offered a reset of what the column shows with the author's place kept, a reset of everything, or no decision yet: "a" (2026-12-04, session 73a653).

On every build, what the column shows is emptied and filled again from that build:

- Problems holds the problems found by that build's own check, and nothing older.
- Game errors is emptied, so its tab goes (D6).
- The Test run log is emptied, because a run belongs to the build it ran against. The folded strip shows no verdict until a run is made.
- Research's answers and lists, and the Map, are worked out again.
- Play and Tests load the new build.
- The report group is open on Problems if the build found problems, and folded if it did not.

The same build always leaves the column showing the same thing.

**A build checks first.** Today a build never fills Problems: `BuildAsync` clears the game errors, runs `sharpee build`, and on success reloads Play, Tests, the Index and the map; on failure it sets the pill to "build failed" and stops, with its errors only in the Build tab's output (`ShellWindow.axaml.cs` lines 1454 to 1495). Only the Check button and applying a fix fill Problems. So every build now runs the check as its first step, and Problems holds that list. If the check finds errors, the build stops there and the report group opens on Problems. David, offered this, a build that empties Problems and leaves filling it to Check, or a build that leaves Problems alone: "a" (2026-12-04, session 73a653). The Check button stays, as the way to get the list without building.

**A build that fails still resets what it can.** Problems is refilled, and the game errors and the Test run log are emptied. Play, Tests, Research and the Map keep the last good build, because there is nothing newer to show; the Index already does this (`ShellWindow.axaml.cs` line 1602). A build that fails after a clean check has no problems to list, and its output is in the Build tab, as today.

What the author chose stays where they left it: the selected work tab, the line picked in Tests, the Research question that is open, the top group's fold, and the divide.

Between builds, D10 applies: a failing test run and a game error open the group on their tabs. A check run by itself, from the Check button or after a fix is applied, is not a build. It refills Problems and the Index, as it does today, opens the group by D10, and resets nothing else.

This changes what a build does today. Today a build moves the author to Play, or to Build when "Play after build" is off (`ShellWindow.axaml.cs` lines 1427 and 1442 to 1444), and loads the Testing page afresh (line 1437). Under this decision the selected tab does not move.

The "Play after build" setting is removed. Every build loads into Play, and no build moves the tab, so the setting has nothing left to choose. David, offered removing it, keeping it as the one exception that brings Play forward, or keeping it only to decide whether Play loads the new build: "a" (2026-12-04, session 73a653). The setting lives in the Play header and the state file (`PlayHeaderView.cs`, `ShellWindow.PlayHeader.cs`, `ShellState.cs`); its control and its `playAfterBuild` entry go.

## Consequences

- The bottom panel, the left rail and the left pane go. Their residents move: the project list and Index to the top group, Problems and Game Errors to the report group.
- The editor gains the width the rail, the project pane and their splitter take today. The cost is height: one column stacks three groups, so with all three open a work tab gets about a third of the window, and folding the top and bottom groups is what gives it room.
- Issue 886 (the rail button's glyph) has nothing left to fix once the rail is gone.
- The Diagnosis tab goes. There are six work tabs.
- A build no longer moves the author to Play or to Build (D13). Whatever tab they were on, they are still on it.
- The Testing surface stops being one three-column page. Its lines, its cards and its run become three places, so the web bundle and the shell have to agree on where each is drawn. That boundary is a design decision the implementing plan makes, not this record. David, asked whether to settle it here: "replan" (2026-12-04, session 73a653).
- `WorldReachView` and `WorldIncompleteView` stop being views with tabs of their own and become lists behind Research questions. The cards' offers stay, under the names D7 gives them.
- Research shows data `world-index` already records and the app does not read (D7, questions 5 to 8): what unlocks what (`reach.lifted`), what the story depends on (`reach.progression`), the words each thing answers to (`vocabulary`), and directions that disagree (`map.skews`, `map.collisions`, `map.unplaced`). That is four new list views in the IDE, and reading existing fields is an IDE change. A question the analyzer cannot answer today would be a `packages/world-index` change and needs its own discussion first.
- Question 2's list cannot jump to the source until a "nothing to read" finding carries a source line (issue 892).
  - **Amended 2026-12-06 (session e052e2).** This no longer holds. By R-6, question 2 does not list "nothing to read". Every Research row now jumps through the document's `declarations` table, which gives each thing's name and where it was declared, so a row needs no source line of its own; the thing "nothing to read" names is question 3's row and jumps to its declaration. Whether that closes issue 892 was put to David the same day; he ruled that it does ("a", to "Close 892 as answered. No `packages/world-index` change is needed."), and the issue was closed.
- ADR-324's and ADR-358's acceptance lines that name where Problems or Game Errors appear no longer hold.
- The plan `docs/work/ide-error-surfaces/plan-20261204-remove-bottom-panel.md` was written to remove one panel. This record is a larger job and that plan is replanned against it.
- ADR-181 asks that a Game Errors change update its mock first. The canvas board "a game error is a third tab" is that mock.

## Affected

Named from the code as read on 2026-12-04. The implementing plan may find more; it may not find fewer without saying why.

**The shell** (`tools/ide/PaneHost/Shell`)

- `ShellWindow.axaml`, `ShellWindow.axaml.cs`: the body's columns, the rail and its two buttons, the bottom panel and its strip, the `RightTab` enum and its order, the two work-tab renames, the three groups and their folds, and what opens the report group (D2, D5, D10). `BuildAsync` and `ComposeAsync` there: a build runs the check first, resets the column, and no longer brings Play or Build forward (D13).
- `ShellWindow.Layout.cs`, `ShellLayout.cs`, `ShellState.cs`: the saved layout. 2.0.2's `layout` entry is left unread and 3.0.0's takes its place; `playAfterBuild` goes with its setting; the other five entries are untouched (D11, D13).
- `PlayHeaderView.cs`, `ShellWindow.PlayHeader.cs`: the "Play after build" control goes (D13).
- `ProjectPaneView.cs`, `ProjectPaneLayout.cs`, `IndexPaneView.cs`: the project list and Index become the top group (D2).
- `ShellWindow.PlayErrors.cs`, `GameErrorsView.cs`, `ErrorDiagnosisView.cs`: the list and the explanation become one Game errors tab, and the Diagnosis tab goes (D6).
- `TabStripView.cs`: the report group's strip gains and loses the Game errors tab while the app runs (D6).
- `WorldReachView.cs`, `WorldIncompleteView.cs`, `WorldCandidates.cs`, `ShellWindow.Incomplete.cs`: the two views become lists behind Research questions, with D7's words.
- `WorldIndexDocument.cs`, `WorldMapView.cs`: Research reads the five fields the app does not read today (D7, questions 5 to 8).
- `ShellWindow.Publish.cs`, `ShellWindow.Imports.cs`: each names a tab or a panel that moves.

**The Testing surface** (`tools/ide/web/testing-surface/src`)

- `cards.ts` (`ensureLayout`), `outline-view.ts`, `run.ts`, `main.ts`, `surface.css`: one three-column page becomes Lines, Cards and the Test run log (D3, D4). Where the bundle stops and the shell starts is the plan's to set (Consequences).

**Tests** (`tools/ide/PaneHost.Tests`)

- `ShellLayoutTests.cs`, `ShellWindowRouteTests.cs`, `PlayErrorsRouteTests.cs`, `PlayHeaderTests.cs`, `WorldReachViewTests.cs`, `WorldIncompleteRealPathTests.cs`, `WorldSourceEditTests.cs`, `ShellMenuAndReloadRouteTests.cs`, `AppearanceAndFontPreferenceTests.cs` and `WindowsMenuShapeTests.cs` name surfaces that move or go. They follow the surfaces; none is deleted to make a run pass.
- `ShellStatePlaySettingsTests.cs` and `StoryOpenFilesTests.cs` name the "Play after build" setting, as `PlayHeaderTests.cs` and `ShellMenuAndReloadRouteTests.cs` above do. Their cases for it go with the setting; this is the one place a test is removed, and it is removed because what it tests is.
- `WorldIncompleteRealPathTests.cs` already runs the World list over a real built story. It is the harness AC-8 and AC-9 extend.

**Outside the shell and the surface**

- `tools/ide/project.yml` holds the version line. It moves to 3.0.0 at the release, not when this lands.
- A new script that runs the `--app-exit-state` run and checks its game-error lines (D12). `tools/ide/linux/run-in-container.sh` is where that run is launched from today.
- A bundled Documentation page that describes the window follows the layout. Whether one does is not established: a grep of `tools/ide` (outside the Swift head and build output) for "Game Errors", "Diagnosis tab" and "bottom panel" in `.md` and `.html` files matched nothing on 2026-12-04, and where the Documentation tab's pages come from was not traced. The plan checks.
- **Added 2026-12-05 (session 30629e, plan Phase 4; ruling R-10).** Chord Ava's product assets moved out of the retired Swift head's folder: the testing-surface bundle, the Docs tab bundle, the play themes and the ten app-icon images are under `tools/ide/PaneHost/Resources/` (`testing-surface/`, `docs-tab/`, `play-themes/`, `app-icon/`), where they are built, read from a checkout and packaged from. The scripts that build and package them, the two analysis exclusion files and `tools/ide/README.md` joined Scope that day. Nothing about the window changes with this move.
- **Added 2026-12-12 (session 2d08c4, plan Phase 9 step 4).** The bundled Documentation pages that describe the window do follow the layout, and they come from the website: `website/src/app/chord-writer/content.mdx`, `your-first-story/content.mdx` and `building-playing-and-testing/content.mdx` were rewritten for 3.0.0's window and the Docs bundle rebuilt from them. The bundle's status-bar example names the app Chord Ava, as the app does (`tools/ide/web/docs-tab/src/mdx.mjs`, with its tests). Those paths joined Scope that day.
- **Added 2026-12-12 (session 2d08c4, plan Phase 9; issue 909).** The five font families AC-12's correction C-7 bundled are under the SIL Open Font License, whose text must be easy for the user to view. David, offered a folder in the package, a window in the app, or both: "a". `tools/ide/stage-font-licences.sh` stages each family's licence as plain files in a `font-licences` folder, both package scripts call it and check what they built, and it joined Scope with its tests that day.
- `packages/world-index` is not affected. Issue 892 (a source line on "nothing to read") is a change there and is discussed separately.
  - **Amended 2026-12-06 (session e052e2).** It is affected after all, by R-7: `declarations` gained `scenery` and the schema became `world-index/5` (`packages/world-index/src/document.ts`), with the package's own test. Issue 892 was closed as answered the same day.

## Acceptance Criteria

Each is checked by an automated test unless it says otherwise. The headless tests run the real `ShellWindow`, as `PlayErrorsRouteTests.cs` does today.

- **AC-1 (D1, D2)**: the window is the editor and one right-hand column. There is no rail, no left pane and no bottom panel, and the editor is visible with every work tab and every report tab selected in turn. Test: headless shell.
- **AC-2 (D2)**: the column holds three groups, top to bottom: Project and Index; the work tabs Play, Tests, World, Build, Docs, Publish, in that order; and the report group. There is no Diagnosis tab and Index is not a work tab. The top and bottom groups each fold to a strip and unfold again. A window with no saved layout gives the editor and the column half its width each. Test: headless shell.
- **AC-3 (D3)**: Tests has two tabs, Lines and Cards. Picking a line in Lines shows that line's cards, and the Cards tab then reads `Cards (` and the line's name and `)`. Test: the Testing surface's own tests (`tools/ide/web/testing-surface/tests`), and one run through the real Testing page. Which harness drives the real page is the plan's to name; this record has not found one in `tools/ide/PaneHost.Tests`.
- **AC-4 (D4)**: the Tests tab has no run column. After a run, the Test run tab shows the verdict, one row per line, a failing line's first failure with what the story printed, and the claims, derived rules, coverage and lens summaries. A second run replaces the first. Folded, the strip shows the last verdict and a Run button, and that button starts a run with Play, World or Build selected. Test: as AC-3.
- **AC-5 (D5)**: a check that finds problems lists them in the Problems tab of the report group, with the same records and the same click to the line as 2.0.2. The selected work tab does not change. Folded, the strip shows the count. Test: headless shell.
- **AC-6 (D6, D12)**: with no game error the report group has two tabs. An error posted by the current Play page adds a Game errors tab holding the error, "What happened", "How to fix", "Original error", and a link that opens the story file at the line the map names. A new build's clear removes the tab. Test: `PlayErrorsRouteTests.cs`, moved. The real page: a script runs the `--app-exit-state` run on a built test story and exits non-zero unless its log shows one error listed in the Game errors tab after the Play page itself throws (D12). The script is run locally.
- **AC-7 (D10)**: starting folded, the report group unfolds on Problems after a check that finds problems, on Game errors after a game error, and on Test run after a failing run. It stays folded after a clean check and after a passing run. Open on Test run, it changes to Game errors when a game error arrives. Between builds none of these folds it. Test: headless shell, one case each.
- **AC-8 (D7)**: World has two tabs, Map and Research, and no Reach or Incomplete tab. Research lists D7's eight questions in D7's order and words. For a test story under `test-stories/`, each answer agrees with that story's `world-index` output: "Nothing found" where the count is zero, "Click to see the list." where it is not, and a click opens the list. For questions 3 and 4 the count leaves out ignored items: with every item of a question ignored it reads "Nothing found", and the list's Ignored view still shows them. Test: over a real built test story, extending `WorldIncompleteRealPathTests.cs`.
- **AC-9 (D7)**: inside question 4, the kinds read Synonyms, Ambiguous and Not in the game; the buttons read Add as scenery and Ignore; the list is grouped under "In item descriptions" and "In room and scenery descriptions"; and there is no Story, Tools or Atmosphere tab. Test: as AC-8.
- **AC-10 (D8)**: a tab with an explainer has exactly one, above its content, and no list item carries one. Test: headless shell.
- **AC-11 (D11)**: given a state file as 2.0.2 writes it (a `layout` entry with a window frame, both pane widths, both shown flags and a `rightPanelTab`, plus `recent` and `openFiles`), the window opens at D11's defaults (the 50/50 split, Play selected, Project and Index open, the report group folded after a clean build) and applies none of the `layout` values, and the recent stories and the story's open files are restored. Test: headless shell with that file as a committed fixture.
- **AC-12 (D9)**: every label, question, answer and explainer reads the way an author would say it. No test checks this. David reads the built app.
- **AC-13 (D13)**: with Tests selected, a line other than the first picked, a Research question open, the divide moved, a game error listed and a test run shown, a build whose check finds an error stops, leaves the first four as they were, lists that check's problems with the report group open on Problems, empties the Test run log and removes the Game errors tab, and leaves Play, Research and the Map showing the last good build. The Check button was not pressed. A clean build after it leaves the group folded and Problems empty, and Play shows the new build. Building the same source twice leaves the column showing the same thing both times. Play shows the new build after each of them, and there is no "Play after build" control. Test: headless shell.

## Session

Session 73a653, 2026-12-04: the open questions interview (Q-1 to Q-8), the review and its fixes.

Session 02d160, 2026-12-04. Decided from mocks on the canvas named in Parent, following session cb5dbb's Key Decision 5 ("The right side is rethought before the bottom panel is removed"). The scullery test story's `sharpee world-index` output, run that day, supplied the Research answers on the mocks.
