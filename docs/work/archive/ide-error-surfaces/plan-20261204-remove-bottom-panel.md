# Session Plan: Remove Chord Ava's bottom panel, its residents rehomed as ADR-324 wrote it

**Created**: 2026-12-04 (session cb5dbb)
**Plan Status**: ABANDONED (2026-12-04, session 73a653, David's ruling "c". This plan builds ADR-324 D1 to D7, and ADR-411, accepted that day, replaced D2, D4 and D6. The bottom panel's removal carries into the plan built against ADR-411.)
**Overall scope**: Build ADR-324 (D1 to D7) in Chord Ava, the Avalonia head (`tools/ide/PaneHost`): compose diagnostics move into the right panel's Build tab, the editor's underline names itself, the runtime tab takes the Game Errors list, a runtime fault can be caused on demand, and the bottom dock and its hammer go. The macOS head (`tools/ide/SharpeeIDE`) follows only if David rules both heads (Phase 5).
**Bounded contexts touched**: N/A — IDE tooling (`tools/ide`). No `packages/` change is in scope (ADR-324 Non-goals); a phase that finds it needs one stops and asks.
**Key domain language**: compose diagnostic, runtime fault (ADR-324 D1's fixed pair), Build tab, runtime tab, bottom dock
**Origin**: David, 2026-12-04, after installing Chord Ava 2.0.2: "I'm certain we meant to remove the bottom build panel and all errors would show in the Diagnosis panel." Shown that the record differs on the second half, he ruled **"b": as ADR-324 wrote it**: compose diagnostics (the Problems list) move into the Build tab beside the build output, and Diagnosis holds only a running story's faults. That ruling also answers ADR-324 Q-3 (the list survives). Issues: GH #297, #296, #886.

## References consulted
- `docs/architecture/adrs/INDEX.md` — rebuilt by `adr-index.sh` on 2026-12-04: 414 records (31 OPEN, 151 IMPLEMENTED, 52 ABANDONED, 7 IGNORE, 173 unclassified), none of Kind `product`. 12 opened. **Departure from the planner's rule**: it opens every OPEN and unclassified record (204). This plan opened every record whose Scope or Summary names `tools/ide` or the IDE, plus every record whose text names the bottom panel, Game Errors or the Diagnosis tab (a grep over all ADRs found four: 181, 277, 324, 358). The other OPEN and unclassified records are platform and Chord-language decisions under `packages/`, which ADR-324's Non-goals put out of scope. ABANDONED and IGNORE records were not opened.
- `docs/architecture/adrs/adr-324-ide-error-surfaces.md` — the decision this plan builds. PROPOSED, DRAFT while Q-1 to Q-5 stand. Its Expected surfaces name only Swift files. Its Consequences: the right panel's tab strip "must become dynamic"; removing the dock is a session-restore change; whoever accepts it amends ADR-258 D5 in the same commit; the compose auto-reveal is retired by D3, not relocated; tests move with the surfaces.
- `docs/architecture/adrs/adr-358-new-story-starts-and-teaching-completion.md` — DRAFT. Its D5 is David's decision of 2026-10-04 (Q-7 "B"): Problems becomes a right-panel tab **of its own, appended after the existing tabs** (AC-10); Game Errors folds into Diagnosis with a count badge; the bottom dock goes in both heads; whatever was saved about the dock is ignored. On Problems' home this contradicts ADR-324 D2, which today's ruling chose. This is Decision P.
- `docs/architecture/adrs/adr-361-chord-syntax-is-closed-hatches-are-removed.md` — ACCEPTED 2026-10-08. Hatches are removed, and the code agrees: `define text … from` and `define action … from` are parse errors (`packages/chord/src/parser.ts:5184`, `:6036`). ADR-324 D6, AC-6 and Q-5 assume a fixture whose hatch throws, which can no longer exist. This is Decision F.
- `docs/architecture/adrs/adr-181-sharpee-error-translation.md` — IMPLEMENTED. The translated title and fix are shown, and the original error always is too. Its Consequences say "Presentation is mock-driven. Changes to the Game Errors UX update the mock first" (line 69). The mock it names moved to `docs/work/archive/sharpee-ide/mock-bottom-panel.html`. This is Decision M.
- `docs/architecture/adrs/adr-258-ide-chord-authoring-environment.md` — IMPLEMENTED. D5 says Problems is fed by `compose --json`. Its substance is unchanged; ADR-324's acceptance amends where the list is shown.
- `docs/architecture/adrs/adr-409-singular-and-plural-forms.md` — OPEN. D7.2: a refusal carries a fix that both heads apply, plus Fix all. The Problems rows' fix buttons (`ShellWindow.axaml.cs:1694-1700`) and the AC-10 PaneHost case must survive the move.
- `docs/architecture/adrs/adr-408-lens-findings-in-chord-writer.md` — IMPLEMENTED. D2: persistent lens marks, if ever built, must be distinct from compose underlines and name themselves on hover, in both heads. So D3's hover stays compose-only (ADR-324 D1).
- `docs/architecture/adrs/adr-297-ide-appearance.md` — ACCEPTED. D1: new chrome colours are dual-palette tokens. The Build-tab list, the hover and click surface, and a drawn folder for #886 all take ThemeTokens.
- `docs/architecture/adrs/adr-321-world-index.md` — D19: the tab strip badges defect counts. The Build tab's badge counts compose diagnostics and the runtime tab's badge counts faults; neither counts anything else.
- `docs/architecture/adrs/adr-341-chord-writer-windows.md` — ACCEPTED. The second native shell is held to parity by a table and by tests, so `docs/work/avalonia-feature-complete/parity.md` is restated whichever heads are ruled.
- `docs/architecture/adrs/adr-351-chord-writer-host-shape.md` — DRAFT. The macOS app is on a path to being replaced; parity.md's Q7 ruling settled when.
- `docs/architecture/adrs/adr-277-ide-integrated-testing.md` — IMPLEMENTED. "Nothing is added to the bottom dock." No conflict.
- `docs/context/project-profile.md` — PaneHost is Avalonia 12.1.2 on .NET 10 with xUnit, a separate solution outside pnpm and turbo. SharpeeIDE is still built and tested with XCTest.
- `docs/context/session-20261203-2126-main.md` — open items #885 (the Linux launch fix in 2.0.2, closing pending) and #884 (the Linux suite stalls with parallel collections, so the series run is the gate) bear on the Linux gate. Nothing blocks this plan.
- `docs/work/avalonia-feature-complete/parity.md` — line 178 and the Q4 ruling (line 213): for #289, #296 and #297 the Avalonia head "follows the redesign if it lands, and does not build the old shape first". This plan reverses the direction, at David's request. The Q7 ruling (line 216): a macOS-head change names its Avalonia counterpart, new features land in the Avalonia head first, and the macOS app retires when the both-heads table matches. Rows 15a, 38, 45 and 46 describe today's shape.
- `tools/ide/PaneHost/README.md`, `tools/ide/README.md` — the gates: `dotnet test` with DOTNET_ROOT and the three real-path variables, which fail loudly when unset; the Linux container run; `xcodebuild test`, which opens the app for about a minute.
- `docs/core-concepts/README.md` — "Reading This Repository": an ADR is never a description of current code, so every claim about code cites a file and line.
- `CLAUDE.md` — no deletion without confirmation; never auto-retry a failed build or test; test stories live under `test-stories/`, and real stories other than Dungeo do not gate.
- Product ADRs not consulted (no Scope intersection): none

## What the code holds today (read 2026-12-04 at `57f134384`)

- The rail has two text-glyph buttons: ProjectToggle "▤" and BottomToggle "⚒" (`tools/ide/PaneHost/Shell/ShellWindow.axaml:75-76`).
- The bottom dock sits under the editor in EditorColumn's rows 2 and 3 (`ShellWindow.axaml:82`). It holds BottomSplitter (`:91`) and BottomPanel (`:92-106`), which has a three-tab strip, **Problems, Game Errors, Log** (`ShellWindow.axaml.cs:290`).
  - Log is a resident ADR-324 never names, because the Swift head has no Log tab. It is not unique: Report writes every line to both BottomText and the Build tab's BuildLog (`ShellWindow.axaml.cs:1952-1958`).
- The right panel's tabs are the RightTab enum's names: Build, Play, Testing, Index, Diagnosis, Documentation, Publish, World (`ShellWindow.axaml.cs:289`, `:2340`). The Build tab is BuildLog alone (`ShellWindow.axaml:122-123`), and the Diagnosis tab is ErrorDiagnosisView (`:134`).
- A compose check with records reveals the dock on its Problems tab (`ShellWindow.axaml.cs:1611-1616`).
  - Every build reveals the dock as well (`:1910`). A failed build returns at `:1462`, before the Build or Play tab is brought forward at `:1442`.
- The underlines are drawn and nothing more: no hover, tooltip or click anywhere in DiagnosticUnderlines (`tools/ide/PaneHost/Shell/DiagnosticUnderlines.cs:55-68`). The editor's context menu offers fixes (`ShellWindow.axaml.cs:276-277`).
- A Play fault is listed in Game Errors, badged, selected and revealed in the dock. Diagnosis explains it and badges the count without leaving Play (`ShellWindow.PlayErrors.cs:104-114`).
  - The `--app-exit-state` run already throws a real error on the real Play page through its own console hook (`ShellWindow.PlayErrors.cs:140-166`). That error is an evaluated script, not story code.
- The layout persists `bottomPanelVisible` (`ShellLayout.cs:36`, `:83`, `:116`) and replays it per story (`ShellWindow.Layout.cs:86`). FromJson reads keys by name and ignores the rest (`ShellLayout.cs:99-119`). The right tab is stored as an index, guarded by `Enum.IsDefined` (`ShellWindow.Layout.cs:87`).
- The macOS head has the same shape: `BottomPanelViewController.swift` (85 lines), the rail's `rail.build` button (`MainWindow.swift:1778`, `:1785`, `:1860`) and the bottom split item (`:436`). Its editor has no pointer handling for diagnostics: `setDiagnostics` is at `EditorViewController.swift:502`, and the only `mouseDown` in `Editor/` is the tab bar's (`TabBarView.swift:198`).

## Decisions for David

ADR-324's own questions are his, and the plan does not answer them. They are resolved in Phase 1, before any phase that depends on them, through `/devarch:adr-interview` or his own edits (DEVARCH rule 11a).

| Id | Question | Blocks |
|---|---|---|
| Q-1 | How the Build tab holds the list and the log: a split, a segmented control, or a sub-tab strip | Phase 2 |
| Q-2 | What the runtime tab is called | Phase 3 |
| Q-3 | Answered 2026-12-04 by ruling "b" (the list survives, in the Build tab). It still has to be folded into the ADR through the interview or his edit | Phase 1 exit |
| Q-4 | Whether the click on an underline opens a popover the author dismisses, or a transient like the hover | Phase 2 |
| Q-5 | Where the fault fixture lives. Moot as worded, because there is no hatch any more (F); it is re-asked once F is settled | Phase 3 |

The plan's own decisions:

- **H — Which heads.** The plan does not choose.
  - **Chord Ava only.** Phases 1 to 4 run, about 850 tool calls in all. The Swift head keeps its bottom dock, hammer and Game Errors list until it retires.
    - Its cost is a ruled difference between the heads. Parity rows 15a, 38, 45 and 46 have to say so, and Q7's retirement test ("the both-heads table matches") has to count this surface as ruled rather than as a gap.
    - ADR-324's Expected surfaces are rewritten to name PaneHost files.
    - GH #296 and #297, which are written against the Swift head, stay open for it.
  - **Both heads.** Phase 5 is added, Large at about 400 tool calls, in a head on its way out. Its work:
    - ProblemsView and GameErrorsView are rehomed in AppKit.
    - D3 is built from nothing in an NSTextView, which has no pointer handling today.
    - `handleComposeOutcome`'s reveal is retired.
    - The split item and its session state are removed, and XCTests are rewritten.
    - Its gate, `xcodebuild test`, opens the app on the desktop for about a minute.
    - What it buys: the heads stay alike on this surface, ADR-358 D5's "both heads" is honoured, and #296 and #297 close outright.
- **P — Where Problems goes, since the record holds two of his answers.** ADR-358 D5 (2026-10-04) makes Problems a right-panel tab of its own, appended after the existing tabs. ADR-324 D2, chosen today, puts it inside the Build tab. The brief this plan was written from cites only ADR-324.
  - If "b" stands, ADR-358 D5's Problems sentence and AC-10 are amended in Phase 1.
  - If ADR-358 D5 wins, Q-1 falls away, and Phase 2 appends a Problems tab instead of dividing Build. The stored tab index keeps its meaning because the new tab is appended.
  - The two ADRs already agree on everything else: Game Errors folds into the runtime tab with a badge, and the dock goes.
- **F — What replaces the throwing hatch in D6 and AC-6.** ADR-361 removed hatches. Phase 1 first lists the source-map sources of a real scullery build, so the question comes with evidence of whether any frame can reach a .story file. The options:
  - (a) Promote the existing real-page throw (`ShellWindow.PlayErrors.cs:145-146`) to the on-demand route, and restate AC-6's "symbolicated back to story source" as what a Chord bundle can resolve. This is the cheapest option and exercises the real page and hook, but no frame reaches the author's source.
  - (b) A crafted fixture bundle whose game.js throws at a known line and whose map names the fixture's .story. It symbolicates by construction and exercises the IDE's path, but not the toolchain's map.
  - (c) A pure-Chord story that faults at runtime. This works only if one exists, and a fault that comes from an engine defect would vanish when the defect is fixed.
  - Q-5 then asks where it lives: `tools/ide/test-fixtures/`, `branch-stories/`, or `test-stories/`, where CLAUDE.md puts test stories.
- **M — ADR-181's "update the mock first".** Either update the archived mock (`docs/work/archive/sharpee-ide/mock-bottom-panel.html`) before Phase 3 changes the Game Errors UX, or amend ADR-181 line 69 as stale, since the mock lives in an archive and names a dock that is going.
- **C — ADR-324's Consequence that the tab strip "must become dynamic"** (GH #292, open). No D-line needs it in this head: D4 keeps the runtime tab permanent, and World is already a static tab here. The plan builds no dynamic strip unless David reads the Consequence as binding, in which case it goes into Phase 3.
- **R — Where build output goes once the dock is gone (the plan's lean, to confirm or overrule).** A failed build brings the Build tab forward, replacing the dock reveal at `:1910`. A successful build keeps today's Play-or-Build choice (`:1442`). The compose reveal is retired by D3, not moved.
- **G — #886, the rail's folder.** Recommendation: fold it into Phase 4.
  - Why: the hammer leaves the same two XAML lines in that phase, and the same contrast test (`ShellWindowRouteTests.cs:682-693`) is edited there anyway. #886 itself defers the hammer until #297 is settled. And David prefers mixed-concern work to ship together rather than be split.
  - Against: drawing a folder in both palettes is unrelated to error surfaces, and it could ship on its own sooner.
- **Del — Approve the deletion list below**, as amended by his answers. This is the stop before any deleting phase.
- **Acceptance.** Once Open Questions is empty, whether to mark ADR-324 ACCEPTED. If he does, ADR-258 D5 is amended in the same commit, as ADR-324 requires.

**One tension, flagged.** AC-5 asks that a stored layout with a bottom panel restore cleanly, which reads like a compatibility promise in a project that wants none. Here it needs no shim, because FromJson ignores keys it does not read, so the plan pins it with one test and writes nothing else.

## Deletion list (Chord Ava; provisional, needs David's approval in Phase 1)

Each phase re-checks this list against the tree before deleting. An item not on the approved list goes to David first.

**Moved, not deleted**: ProblemsScroll and ProblemsList (`ShellWindow.axaml:99-102`) go to the Build tab. GameErrors (`:105`) goes to the runtime tab. `GameErrorsView.cs` and `ErrorDiagnosisView.cs` are kept (D4).

**Whole files deleted**: none in Chord Ava.

**Code deleted**:
- In `tools/ide/PaneHost/Shell/ShellWindow.axaml`:
  - BottomToggle (`:76`)
  - BottomSplitter and the BottomPanel grid with BottomTabs and BottomText (`:89-96`, `:106`)
  - EditorColumn's two lower rows (`:82`)
- In `tools/ide/PaneHost/Shell/ShellWindow.axaml.cs`:
  - the bottom strip's titles and selection wiring (`:290`, `:303`), and BottomToggle's click (`:314`)
  - the bottom lines in PaintChrome (`:608`, `:616-617`)
  - SetBottomPanelVisible (`:651-662`)
  - the Problems badge on the bottom strip (`:701`)
  - the compose reveal (`:1611-1616`)
  - the bottom-tab constants and ShowBottomTab (`:1631-1641`)
  - the build reveal (`:1910`)
  - Report's BottomText write (`:1954-1955`)
- In `ShellWindow.PlayErrors.cs`, the bottom-strip badge, select and reveal (`:107-110`, `:130`) and the probe's bottom-panel fields (`:155-157`).
- In `ShellWindow.Preferences.cs`, the BottomText font (`:119-120`).
- In `ShellLayout.cs`, BottomPanelVisible and its key (`:28`, `:36`, `:83`, `:116`).
- In `ShellWindow.Layout.cs`, the bottom-panel parts at `:86`, `:93` and `:125`.

**Tests deleted**:
- `PlayErrorsRouteTests.cs:281-295`, `each_bottom_tab_shows_its_own_surface_and_hides_the_others` (three cases): its surface is gone.
- `AppearanceAndFontPreferenceTests.cs:281-282`, the BottomText font asserts. BuildLog's are already at `:279-280`.

**Tests rewritten, not deleted**:
- `PlayErrorsRouteTests.cs:95-98`, `:215`, `:221`, `:271` and `:308`, which move onto the runtime tab.
- The BottomPanelVisible assertions in `ShellLayoutTests.cs` (`:71`, `:90`, `:108`, `:166`, `:202`, `:206-207`, `:227`, `:255-261`, `:270`, `:288`, `:293`, `:324`, `:365`, `:370`, `:378`). The case at `:355` keeps its pane half.
- The BottomText readers, retargeted to BuildLog: `ShellWindowRouteTests.cs:117` and `:132`, `StoryIdentityTests.cs:325`, `HeaderEditTests.cs:220`.

**Swift head (only if H is both)**: Phase 5 compiles its own list and stops for approval before it deletes anything. It starts from `BottomPanelViewController.swift`, the rail's Build button, the bottom split item, and whichever of `ProblemsVisibilityTests.swift`, `ProjectPaneCollapseTests.swift` and `DiagnosticFixTests.swift` assert on them.

## Rulings

*(Filled in Phase 1: each entry carries David's words and the date.)*

| Id | Ruling | Date |
|---|---|---|
| Q-3 | **Open again; "b" does not stand as a ruling.** David answered "b" (the list survives, in the Build tab) when shown only ADR-324. The planner then found his own later decision, ADR-358 D5 (2026-10-04), which puts Problems in a right-panel tab of its own. Claude told him "b" had been given without that in front of him and that Problems' home is treated as open, to be settled in the rethink of Chord Ava's right side that he put ahead of this plan ("let's rethink the right side first"). Wherever this plan says "b" was ruled (the Origin paragraph, the Decisions table, Decision P, Phase 1 step 2), read it as this row. What does stand from "b": the compose-diagnostic list survives somewhere on the right. | 2026-12-04 |
| H | **Chord Ava only.** David: "for now, let's retire the Swift work. it's unofficially reference material." Phase 5 is ABANDONED. Claude's reading, said to him: the Swift head (`tools/ide/SharpeeIDE`) is read for reference and no longer built toward, so it keeps its bottom dock as it stands and nothing in this plan edits it. Then, the same day: "we don't need parity anymore - the Ava IDE seems to be feature complete." So the parity rows and their retirement test are no longer a gate for this plan; the ruling is recorded in `docs/work/avalonia-feature-complete/parity.md` under "Parity retired". Not ruled: whether GH #296 and #297 (written against the Swift head) are rewritten for Chord Ava or closed. | 2026-12-04 |
| P | | |
| F | | |
| M | | |
| C | | |
| R | | |
| G | | |
| Del | | |

## Phases

The order is real, not a pipeline. Phase 1 gates everything. Phases 2 and 3 each depend only on Phase 1's answers and could run in either order. Phase 4 needs both residents rehomed. Phase 5 needs Phase 4's shape settled.

**Gates for every code phase**:
- Mac: `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` with DOTNET_ROOT and the three real-path variables set, as absolute paths with no shell expansion. 766 passed at `ad41de8b0`; each phase reports its count with every added or removed test named.
- Linux: `bash tools/ide/linux/run-in-container.sh test`.
- The app's own run on a scratch copy of `test-stories/scullery`, on the Mac and in the container. The Mac run opens a window, so David is told before it starts.
- A failing gate is reported and waits; it is never re-run as a retry (CLAUDE.md).

### Phase 1: Rulings: ADR-324's open questions, the hatch-bound D6, Problems' two homes, and which heads
- **Tier**: Small
- **Budget**: 100
- **Domain focus**: the decision record for the two error kinds (ADR-324 D1)
- **Entry state**: David has approved this plan.
- **Deliverable**:
  1. Evidence for F, gathered before the question is put. Build a scratch copy of scullery with the vendored toolchain, list the sources in its game.js.map, and record the command and output under Rulings.
  2. ADR-324's Q-1, Q-2, Q-4 and Q-5 resolved, with Q-3 folded in from ruling "b". D6 and AC-6 re-decided for F, because hatches are gone (`packages/chord/src/parser.ts:5184`, `packages/chord/src/parser.ts:6036`). All of this through `/devarch:adr-interview` or David's own edits, one question at a time.
  3. H, P, M, C, R, G and Del ruled and entered in the Rulings table with his words and the date.
  4. The ADR edits that follow:
     - ADR-324's Expected surfaces rewritten for the ruled heads, and its header given DEVARCH rule 11's Planning, Summary, Kind and Scope lines.
     - ADR-358 D5 amended for P.
     - ADR-181 line 69 amended for M, if that is the ruling.
     - If David accepts ADR-324, its Status reads ACCEPTED and ADR-258 D5 is amended in the same commit.
     - The index rebuilt with `bash ~/.claude/scripts/adr-index.sh`.
  5. If H is Chord Ava only, Phase 5 is marked ABANDONED with the ruling quoted.
- **Files**: `docs/architecture/adrs/adr-324-ide-error-surfaces.md`, `docs/architecture/adrs/adr-358-new-story-starts-and-teaching-completion.md`, `docs/architecture/adrs/adr-258-ide-chord-authoring-environment.md`, `docs/architecture/adrs/adr-181-sharpee-error-translation.md`, `docs/architecture/adrs/INDEX.md`, `docs/work/ide-error-surfaces/plan-20261204-remove-bottom-panel.md`
- **Exit state**:
  - ADR-324 has no Open Questions section, and its D6 names a fault route that exists after ADR-361.
  - ADR-324 D2 and ADR-358 D5 name the same home for Problems.
  - Every row of the Rulings table is filled and dated.
- **Tests**: none, since no code changes. The scullery map listing is this phase's one run.
- **Demonstration**: `grep -c "## Open Questions" docs/architecture/adrs/adr-324-ide-error-surfaces.md` prints 0, and the Rulings table has no empty row.
- **Demonstrated**: 
- **Status**: ABANDONED (2026-12-04, with the plan; its rulings were made in ADR-411 instead)

### Phase 2: The Build tab owns compose diagnostics, and an underline names itself (D2, D3)
- **Tier**: Medium
- **Budget**: 250
- **Domain focus**: compose diagnostics, ADR-324 D1's compile-time kind
- **Entry state**: Phase 1's exit holds, with Q-1, Q-4, P and R ruled.
- **Deliverable**:
  - **D2, in the shape Q-1 picks** (or as P rules):
    - The Problems list leaves the bottom dock (`tools/ide/PaneHost/Shell/ShellWindow.axaml:99`) for the Build tab beside BuildLog (`tools/ide/PaneHost/Shell/ShellWindow.axaml:122`).
    - RenderProblems (`tools/ide/PaneHost/Shell/ShellWindow.axaml.cs:1659`) keeps every row's severity, code, message, site, double-tap reveal and fix button (ADR-409 D7.2).
    - The count badge moves from the bottom strip (`tools/ide/PaneHost/Shell/ShellWindow.axaml.cs:1666`) to the Build tab.
    - The Problems tab leaves the bottom strip, which keeps Game Errors and Log until Phases 3 and 4.
  - **D3, as Q-4 rules**:
    - Hovering an underlined span shows that record's message, and clicking shows the message with its stable code.
    - The lookup from an editor offset to a record is a pure function beside `tools/ide/PaneHost/Shell/ComposeProblems.cs#UnderlineRange`, tested without a window.
    - Colours come from ThemeTokens (ADR-297 D1), and only compose diagnostics answer (D1).
  - The compose reveal at `tools/ide/PaneHost/Shell/ShellWindow.axaml.cs:1611` is retired, as ADR-324 requires once D3 lands. The build reveal at `tools/ide/PaneHost/Shell/ShellWindow.axaml.cs:1910` becomes what R rules.
  - **A new real-path step in the `--app-exit-state` run**:
    - It writes a line that compose refuses into the story and checks it.
    - It logs the Build tab's list count, its badge, whether any panel moved, and the hover text at the first underline.
    - It then restores the source and buffer, as step 4 does (`tools/ide/PaneHost/Shell/ShellWindow.axaml.cs:2519`).
- **Files**: `tools/ide/PaneHost/Shell/ShellWindow.axaml`, `tools/ide/PaneHost/Shell/ShellWindow.axaml.cs`, `tools/ide/PaneHost/Shell/DiagnosticUnderlines.cs`, `tools/ide/PaneHost/Shell/ComposeProblems.cs`, `tools/ide/PaneHost/Shell/ShellWindow.Preferences.cs`, `tools/ide/PaneHost.Tests/`
- **Exit state**:
  - AC-1: compose diagnostics appear in exactly one list, in the Build tab, with today's columns and behaviour.
  - AC-2: hovering an underline shows its message, and clicking shows the message and code.
  - AC-3: a check with records moves no panel, and the editor alone can name what is wrong.
- **Tests**:
  - New route tests in `tools/ide/PaneHost.Tests/`:
    - a check lists its records in the Build tab and badges it with their count;
    - a check reveals nothing;
    - hover and click at an underlined offset show the message, then the message and code, and an offset outside every underline shows nothing;
    - a fix button in the Build-tab list applies its fix (ADR-409 AC-10's PaneHost case still passes);
    - the offset-to-record lookup, as a unit test;
    - R's behaviour on a failed build.
  - Moved with the surface: the badge test (`tools/ide/PaneHost.Tests/PlayErrorsRouteTests.cs:298`) and the Problems case of `each_bottom_tab_shows_its_own_surface_and_hides_the_others` (on the deletion list).
- **Demonstration**:
  - The Mac and Linux gates pass: `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` and `bash tools/ide/linux/run-in-container.sh test`, with the count reported against 766.
  - The app's own run, `dotnet run --project tools/ide/PaneHost/PaneHost.csproj -- --app-exit-state <scratch>/scullery/scullery.story` and `bash tools/ide/linux/run-in-container.sh exit-state test-stories/scullery`, logs the refused line listed in the Build tab with its badge, no panel moved, and the record's message as the hover text.
- **Demonstrated**: 
- **Status**: ABANDONED (2026-12-04, with the plan)

### Phase 3: The runtime tab owns runtime faults, and a fault can be caused on demand (D4, D6)
- **Tier**: Medium
- **Budget**: 250
- **Domain focus**: runtime faults, ADR-324 D1's runtime kind
- **Entry state**: Phase 1's exit holds, with Q-2, Q-5, F, M and C ruled. If M ruled the mock first, it is updated before any code here.
- **Deliverable**:
  - **D4: the list moves into the runtime tab.**
    - GameErrorsView moves from the dock (`tools/ide/PaneHost/Shell/ShellWindow.axaml:105`) into the runtime tab, above ErrorDiagnosisView (`tools/ide/PaneHost/Shell/ShellWindow.axaml:134`). The explanation's content is unchanged (ADR-181).
    - The tab takes Q-2's name. Strip titles are the enum names today (`tools/ide/PaneHost/Shell/ShellWindow.axaml.cs:289`). A name that is not one identifier needs a title for each member and a test that every member has one.
    - The members keep their order, so a stored tab index still selects the same tab (`tools/ide/PaneHost/Shell/ShellWindow.Layout.cs:87`).
  - **D4: the flow follows the list.**
    - AddPlayError (`tools/ide/PaneHost/Shell/ShellWindow.PlayErrors.cs:104`) lists and badges in the runtime tab only, and still leaves the panel on Play.
    - Focusing a row shows its explanation under the list in the same tab (`tools/ide/PaneHost/Shell/ShellWindow.PlayErrors.cs:118`).
    - Clearing zeroes the runtime badge only (`tools/ide/PaneHost/Shell/ShellWindow.PlayErrors.cs:126`).
    - The Game Errors tab leaves the bottom strip.
  - **D6**: the route F rules, its fixture where Q-5 puts it, and a test that drives it.
  - **The probe**: ProbePlayErrorsAsync (`tools/ide/PaneHost/Shell/ShellWindow.PlayErrors.cs:140`) logs the runtime tab's list, badge and explanation sections, with no bottom-panel fields.
  - A dynamic tab strip, only if C ruled one in.
- **Files**: `tools/ide/PaneHost/Shell/ShellWindow.axaml`, `tools/ide/PaneHost/Shell/ShellWindow.axaml.cs`, `tools/ide/PaneHost/Shell/ShellWindow.PlayErrors.cs`, `tools/ide/PaneHost/Shell/GameErrorsView.cs`, `tools/ide/PaneHost/Shell/ErrorDiagnosisView.cs`, `tools/ide/PaneHost.Tests/`, plus the fixture path Q-5 rules
- **Exit state**:
  - AC-4: the runtime tab shows the faults and the selected fault's explanation together, under Q-2's name.
  - AC-6, as amended: a fault from F's route reaches the runtime tab through the real Play page.
  - AC-7: no compose diagnostic appears there, and no runtime fault appears in the Build tab.
- **Tests**:
  - Rewritten onto the runtime tab in `tools/ide/PaneHost.Tests/PlayErrorsRouteTests.cs`:
    - `a_current_pages_error_is_listed_badged_selected_and_explained` (`:79`)
    - `selecting_an_error_switches_to_diagnosis_and_a_frame_opens_its_line` (`:110`), which now asserts the explanation in the same tab
    - `clearing_empties_both_views_and_zeroes_both_badges` (`:206`)
    - `a_real_build_clears_the_last_builds_errors` (`:249`)
  - New:
    - the tab's title is Q-2's name, and a stored index saved before the rename selects it;
    - list and explanation are visible together;
    - F's route, tested in the shape F rules.
  - The Game Errors case of `each_bottom_tab_shows_its_own_surface_and_hides_the_others` is removed, as the deletion list says.
  - **The real-path test** (rule 13a, since this phase is named for the runtime): the `--app-exit-state` run throws on the real Play page through the real console hook (`tools/ide/PaneHost/Shell/ShellWindow.PlayErrors.cs:145`). It is not the route tests' posted stand-in.
- **Demonstration**:
  - The Mac and Linux gates pass: `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` and `bash tools/ide/linux/run-in-container.sh test`.
  - The app's own run, `dotnet run --project tools/ide/PaneHost/PaneHost.csproj -- --app-exit-state <scratch>/scullery/scullery.story` and `bash tools/ide/linux/run-in-container.sh exit-state test-stories/scullery`, logs one fault listed and badged in the runtime tab under its new name, with the explanation's sections beside it and no panel-shown field.
- **Demonstrated**: 
- **Status**: ABANDONED (2026-12-04, with the plan)

### Phase 4: Remove the bottom dock (D5, AC-5, AC-7), with the rail's folder if G rules #886 in
- **Tier**: Medium
- **Budget**: 250
- **Domain focus**: the shell's layout and its persisted state
- **Entry state**:
  - Phases 2 and 3 have exited, so the bottom strip holds only Log, whose stream BuildLog already carries (`tools/ide/PaneHost/Shell/ShellWindow.axaml.cs:1952`).
  - The deletion list approved in Phase 1 has been re-checked against the tree.
- **Deliverable**:
  - **Removed, as the approved list names**: BottomToggle, BottomSplitter, BottomPanel, BottomTabs, BottomText and EditorColumn's lower rows (`tools/ide/PaneHost/Shell/ShellWindow.axaml:76`, `tools/ide/PaneHost/Shell/ShellWindow.axaml:82`), along with their code, `tools/ide/PaneHost/Shell/ShellWindow.axaml.cs#SetBottomPanelVisible` and `tools/ide/PaneHost/Shell/ShellWindow.axaml.cs#ShowBottomTab` among it.
  - **AC-5**:
    - ShellLayout loses BottomPanelVisible (`tools/ide/PaneHost/Shell/ShellLayout.cs:36`, `tools/ide/PaneHost/Shell/ShellWindow.Layout.cs:86`).
    - A stored layout that recorded the panel still restores, because FromJson does not read the key (`tools/ide/PaneHost/Shell/ShellLayout.cs:99`), and the next save leaves it out. No shim is added.
  - Header comments that describe the dock are rewritten: `tools/ide/PaneHost/Shell/ShellWindow.axaml:9`, `tools/ide/PaneHost/Shell/ShellWindow.axaml.cs:15`, `tools/ide/PaneHost/Shell/ShellLayout.cs:1`, `tools/ide/PaneHost/Shell/ShellWindow.PlayErrors.cs:1`, `tools/ide/PaneHost/Shell/ShellWindow.Imports.cs:13`, `tools/ide/PaneHost/Shell/GameErrorsView.cs:1`.
  - **#886, if G includes it**: ProjectToggle draws a folder, a path in ThemeTokens.Foreground (ADR-297 D1), in place of the text glyph (`tools/ide/PaneHost/Shell/ShellWindow.axaml:75`).
  - `docs/work/avalonia-feature-complete/parity.md` rows 15a, 38, 45 and 46 are restated for the new shape, and say what the macOS head holds under H. A dated note beside the Q4 ruling records that on 2026-12-04 the direction for #296 and #297 reversed: the redesign was built in the Avalonia head first.
  - **Issues**:
    - GH #296 and #297 get the evidence, and close only if H covers every head they name.
    - #886 closes with the evidence if G took it in.
- **Files**: `tools/ide/PaneHost/Shell/ShellWindow.axaml`, `tools/ide/PaneHost/Shell/ShellWindow.axaml.cs`, `tools/ide/PaneHost/Shell/ShellWindow.Layout.cs`, `tools/ide/PaneHost/Shell/ShellLayout.cs`, `tools/ide/PaneHost/Shell/ShellWindow.Preferences.cs`, `tools/ide/PaneHost/Shell/ShellWindow.PlayErrors.cs`, `tools/ide/PaneHost/Shell/ShellWindow.Imports.cs`, `tools/ide/PaneHost/Shell/GameErrorsView.cs`, `tools/ide/PaneHost.Tests/`, `docs/work/avalonia-feature-complete/parity.md`
- **Exit state**:
  - The window has no bottom dock, no hammer and no bottom state.
  - A stored layout with the panel shown restores every other setting.
  - No source or test names a removed surface, apart from the stored JSON in AC-5's own test (AC-5, AC-7).
- **Tests**:
  - New in `tools/ide/PaneHost.Tests/ShellLayoutTests.cs`:
    - a stored layout carrying `"bottomPanelVisible": true` reads with all its other settings and saves back without the key;
    - a real window opening its story over that stored layout replays the project pane and the right tab.
  - Rewritten, as the deletion list says:
    - the bottom-panel assertions in `tools/ide/PaneHost.Tests/ShellLayoutTests.cs`;
    - BottomText readers moved to BuildLog: `tools/ide/PaneHost.Tests/ShellWindowRouteTests.cs:117`, `tools/ide/PaneHost.Tests/StoryIdentityTests.cs:325`, `tools/ide/PaneHost.Tests/HeaderEditTests.cs:220`.
  - Deleted: `tools/ide/PaneHost.Tests/AppearanceAndFontPreferenceTests.cs:281`, both lines.
  - If #886 is in, the rail contrast test (`tools/ide/PaneHost.Tests/ShellWindowRouteTests.cs:682`) asserts the folder's ink against the rail in both palettes.
- **Demonstration**:
  - `grep -rn -E "BottomPanel|BottomTabs|BottomToggle|BottomText|BottomSplitter|ShowBottomTab|bottomPanelVisible" tools/ide/PaneHost/Shell tools/ide/PaneHost.Tests` prints only AC-5's stored-layout test.
  - The Mac and Linux gates pass: `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` and `bash tools/ide/linux/run-in-container.sh test`.
  - The app's own run, `dotnet run --project tools/ide/PaneHost/PaneHost.csproj -- --app-exit-state <scratch>/scullery/scullery.story` and `bash tools/ide/linux/run-in-container.sh exit-state test-stories/scullery`, ends with "app exit state: done" and logs no bottom panel.
- **Demonstrated**: 
- **Status**: ABANDONED (2026-12-04, with the plan)

### Phase 5: The macOS head follows (D2 to D6 in tools/ide/SharpeeIDE), only if H rules both heads
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: both error kinds, in the Swift head
- **Entry state**:
  - Phase 4 has exited and H ruled both heads.
  - This phase's own deletion list is approved by David before anything is deleted. It starts from `tools/ide/SharpeeIDE/Build/BottomPanelViewController.swift`, the rail's Build button (`tools/ide/SharpeeIDE/MainWindow.swift:1778`), the bottom split item (`tools/ide/SharpeeIDE/MainWindow.swift:436`), and the XCTests that assert on them.
- **Deliverable**:
  - ProblemsView goes into the Build tab per Q-1 (or P), and GameErrorsView into the runtime tab per Q-2.
  - Hover and click name an underline, beside `tools/ide/SharpeeIDE/Editor/EditorViewController.swift:502`, a capability the Swift editor lacks today.
  - The reveal in `handleComposeOutcome` is retired.
  - The dock and the hammer are removed, and session restore drops their state cleanly.
  - F's route, if it applies to this head.
  - The parity rows say the heads match.
- **Files**: `tools/ide/SharpeeIDE/`, `tools/ide/SharpeeIDETests/`, `docs/work/avalonia-feature-complete/parity.md`
- **Exit state**: AC-1 to AC-7 hold in the macOS head as they do in Chord Ava, and #296 and #297 close.
- **Tests**:
  - XCTests that follow each surface, including one for a restored session that recorded the bottom split.
  - The Chord Ava gates are re-run once, to show Phase 4's state still holds.
- **Demonstration**: `xcodebuild test -project tools/ide/SharpeeIDE.xcodeproj -scheme SharpeeIDE -destination platform=macOS -derivedDataPath tools/ide/DerivedData` passes, and opens the app for about a minute, so David is told before it starts.
- **Demonstrated**: 
- **Status**: ABANDONED (2026-12-04, ruling H: David retired the Swift work, "it's unofficially reference material")

## Not in this plan

Releasing is out: what ships this, and at which version, is David's call afterwards. The version line stays 2.0.2 (`tools/ide/project.yml:220`).
