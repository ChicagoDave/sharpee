# Session Summary: 2026-12-11 - chord-ava-right-side-layout (22:52 CST)

## Goals
- Answer David's reading of the C-3 package: "The test run categories are still listed vertically and I asked for tabs" (row C-5, the Test run log's tabs, inside Phase 9 step 1, the AC-12 reading).
- Then, at his asking: "I'm not convinced you know what I want - might need to mock the lower right panel".

## Phase Context
- **Plan**: `docs/work/chord-ava-right-side-layout/plan-20261205-build-adr-411.md` (build the right side of Chord Ava).
- **Phase executed**: Phase 9 — "Ship Chord Ava 3.0.0" (Medium), step 1 only, row C-5.
- **Tool calls used**: 262 / 250 (from `.session-state-de5772.json`).
- **Phase outcome**: Partially completed. Phase 9 stays `**Status**: CURRENT (since 2026-12-06)` with a blank `**Demonstrated**` line; nothing was flipped or advanced. C-5 is not accepted by David.

## Completed

### Session start
- Recap of session f3a759 presented; the pre-session audit relayed verbatim, with two corrections told to David: the package had already been rebuilt on 2026-12-11 for C-3, and the audit's "tests last recorded passed" rested on the previous session's own report.
- `docs/context/project-profile.md` was one day old and not regenerated; `docs/core-concepts/README.md` read in full; the session gate cleared.

### First change: one row of tabs (step 2)
- Claude's reading of the code (not seen on David's screen): each tab title carried its counts and the strip was allowed to wrap, so a narrow group stacked the tabs.
- Change: the strip is one row that never wraps, a tab is its title alone, the counts open each pane. The real-page probe (`ShellWindow.TestRun.cs` `ProbeLogTabsAsync`) and gate (`check-real-pages.sh`; `check-real-pages-test.sh` 96 to 100 cases) judge "one row" with the strip squeezed to 120 px.
- Evidence, 2026-12-11/12: vitest "33 passed 362 passed" (event log, 2026-12-12T05:06:18Z); `check-real-pages-test.sh` "100 passed 0 failed" (event log, 05:10:31Z; the script was edited again at 05:10:53Z, so for its final form this is [reported by session, unverified]); tsc exit 0 (event log, 05:11:06Z). `dotnet test PaneHost.Tests` "Passed! - Failed: 0, Passed: 928" and `check-real-pages.sh --timeout 420` exiting 0 with seven "passed" lines are [reported by session, unverified] (no event rows). A deliberate probe (`flex-wrap: wrap` put back in the bundled stylesheet for one run) made the gate exit 1 with "the Test run log's tabs are not one row at any width"; the bundle was rebuilt before the passing run [reported by session, unverified].

### Mocks of the lower right panel (step 3)
- Boards added to the private design canvas "Chord Ava: the right side, rethought" (not in the repo): four boards of the panel; Claims added ("you missed Claims"); then five boards, one per tab, holding text from real runs of `test-stories/orchard`, `ferry` and `scullery` ("need mocks of every tab contents"). David: "The Clains (ferry) mock looks right".
- That one-row build was unpacked to `tools/ide/release-avalonia/arm64/ac-12-3.0.0-round-1-c5/Chord Ava.app`.

### Trial: Lines only in the Tests tab (step 4)
- David: "I'm not sure we need Lines in the top and bottom - maybe just the top?" Claude proposed dropping Lines from the log and a Failures tab only while a line fails; David: "let's try it". Built as a trial; vitest "33 passed 367 passed" (event log, 06:50:07Z). Unpacked to `ac-12-3.0.0-round-1-no-lines/`. Since replaced.

### A brief for a second opinion, and the cells (steps 5 and 6)
- David: "I still have UX misgivings, but I have no talent for beyond what we've done". At his asking Claude wrote a self-contained brief for another model (private doc, "Chord Ava test run panel: a brief for a second opinion"). The answer came back as a PDF in his Downloads (three wireframes: count cells above the tabs, the verdict once, failures first, plainer names). Claude drew two boards from it; David: "build it".
- Final code, replacing the trial: one row of cells is the tab row, each tab its title and a short state ("2 pass", "4 of 4 held", "rooms 3/4", "3 to write"); Lines is always the first tab and its pane lists only lines that failed, errored or were not reached, else one sentence; titles "Story rules" (was Derived rules) and "Writing" (was Lens), not confirmed by David; the verdict's words are drawn only by the report group's strip (`.ts-run-verdict` stays with its data attributes, `.ts-verdict-text` is gone); the failure row shows only while there is a failure to step to or "failures only" is on.
- Evidence for the final code, 2026-12-12: `npx tsc --noEmit -p tools/ide/web/testing-surface/tsconfig.json` passed (event log, 07:57:36Z); `npx vitest run --root tools/ide/web/testing-surface` "33 passed 372 passed" (event log, 07:57:46Z) — both after the last source edit (07:57:33Z). `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj --nologo -v q` "Passed!  - Failed:     0, Passed:   928, Skipped:     0, Total:   928" [reported by session, unverified]; `bash tools/ide/package-avalonia.sh --arch arm64 --version 3.0.0` exited 0, unpacked to `tools/ide/release-avalonia/arm64/ac-12-3.0.0-round-1-cells/Chord Ava.app`, `codesign --verify --deep --strict` exited 0 [reported by session, unverified].
- The row was looked at once, as a static page of the bundled stylesheet rendered by `qlmanage`, not in the app. David has NOT opened the cells build.

### Also
- `docs/brainstorm/phrase-studio/README.md` (new): another model's write-up of a Phrase Studio that David pasted and asked to be kept as a feature doc; an idea, not planned.

## Key Decisions

### 1. Tabs, then the cells (David)
David asked for tabs twice and has not withdrawn it; he tried Lines only in the Tests tab ("let's try it"), then approved building the cells design ("build it") without having seen it in the app.

### 2. Claude's choices, told to David and not ruled on
The two new titles ("Story rules", "Writing"); the Coverage cell showing the first measure that is short, endings before rooms, "complete" when neither is; the Claims cell saying "1 lock broken" when a lock did not hold.

## Next Phase
- **Phase 9**: "Ship Chord Ava 3.0.0" stays CURRENT; step 1 (the AC-12 reading) continues.
- **Tier**: Medium (250 tool-call budget).
- **Entry state**: David opens `ac-12-3.0.0-round-1-cells/Chord Ava.app` and rules on the cells and the two titles; then the real-page probe and gate are brought up to the cells (issue 913) and `check-real-pages.sh` is run.

## Open Items

### Short Term
- 913: Chord Ava real-page gate: the probe and gate still judge the Test run log's old tab row
- 912: Chord Ava: paths of the check while typing (C-3) that no test covers
- 911: Chord Ava: a check that cannot write its snapshot fails without telling the author
- 910: Chord Ava real-page gate: the Fira Code ligature check shapes one sample and has no unmodified Fira Code to catch as a control
- 909: Chord Ava: the licence texts of the bundled comparison fonts are only inside the assembly; an author cannot read them
- 908: Chord Ava editor: the line band's paint is not read back from a real window, and ShowRevealed's column clamp has no route test
- 907: Chord Ava: keep earlier versions of a story's source
- 905: Chord Ava: Build does not save unsaved edits first, so a build's check and the build read the saved file
- 899: Chord Ava Linux container: pack has not run since Phase 4's asset move, and exit-state has not run since Phase 5 moved the real-page judge to orchard
- 889: Chord Ava 2.0.2: the bundled Documentation tab likely quotes 2.0.1 as the app version

### Long Term
- 886: Chord Ava: the project pane's rail button is a text glyph (a square with lines), not a folder as in Chord Writer
- 887: Chord Ava 2.0.2: the AppImage file has never been started on an Ubuntu 22.04 system, though the download page names 22.04
- 888: Chord Ava 2.0.2: the x86_64 disk image has not been opened on a Mac by a person
- 867: Website: Chord Ava 2.0.0 download tiles still link ChordWriter DMGs, and the Chord Writer section still shows the Swift app

## Files Modified

**Testing page source** (4 files):
- `tools/ide/web/testing-surface/src/log-tabs.ts` - rewritten tab model (`LogTab.state`, `failureRowsOf`)
- `tools/ide/web/testing-surface/src/run-log.ts` - the cell row, Lines pane of failing lines, verdict drawn once
- `tools/ide/web/testing-surface/src/surface.css` - one non-wrapping row of equal cells
- `tools/ide/web/testing-surface/tests/log-tabs.test.ts` - 20 to 30 cases

**App** (5 files):
- `tools/ide/PaneHost/Resources/testing-surface/surface.css`, `surface.js` - rebuilt bundle
- `tools/ide/PaneHost/Shell/ShellWindow.TestRun.cs` - probe for the one-row strip (step 2 only; now out of date)
- `tools/ide/check-real-pages.sh`, `tools/ide/check-real-pages-test.sh` - gate for the one-row strip (step 2 only; now out of date)

**Docs** (3 files):
- `docs/work/chord-ava-right-side-layout/plan-20261205-build-adr-411.md` - three "State, 2026-12-11/12, session de5772" paragraphs under Phase 9 step 1
- `docs/brainstorm/phrase-studio/README.md` (new) - Phrase Studio idea
- `docs/context/session-20261211-2252-chord-ava-right-side-layout.md` - this file

## Notes

**Session duration**: ~3 hours (22:52 to about 02:03 CST).

**Approach**: change, then mock, then a second opinion from another model, then build; every step at David's word.

- NOT DONE, plainly: the real-page probe and gate are out of date for the final code and `check-real-pages.sh` was NOT run after step 2; it would fail (it reads `.ts-verdict-text`, counts `.ts-line-row`, expects a counts line per pane, and clicks a line row a passing run no longer has). Issue 913, filed by the main session. `check-real-pages-test.sh`'s 100 cases still pass against their own fixture log, which is in the old wording.
- Not run: the Linux container suite (issue 899), `./repokit protocol --check` (no generated type changed), the platform's own suite (nothing under `packages/` changed). "failures only" was not moved to the Tests tab's Lines tab and the Lines pane has no link to it (both need the app's shell).
- Mutation verification was not run: no changed function's name matches the side-effect pattern. Behavior Statements were produced in conversation for the tab strip changes.
- `docs/context/session-20261210-0259-chord-ava-right-side-layout.md` was already modified at session start (an appended activity-log block from the previous session); it ships in this commit unchanged by this session.
- Still open for David from earlier sessions: the font default and kept families; whether a check that a command stops is made again; whether the 3.0.0 label means moving the version line on the branch.
- The four design-canvas boards' working files and the board scripts lived in the session scratchpad, not the repo.

---

## Session Metadata

- **Session**: de5772
- **Status**: INCOMPLETE
- **Blocker**: Other: Product decision — David has not opened the cells build or ruled on it and its two titles; the real-page gate is knowingly stale until he does (issue 913).
- **Blocker Category**: Other: Product decision
- **Estimated Remaining**: ~2 hours across ~1 session for C-5 (his ruling, then the probe and gate brought up to it and run); the rest of Phase 9 beyond.
- **Rollback Safety**: safe to revert
- **Commits**: none before this write (the branch builds on `c779f1097`) — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261211-2252-chord-ava-right-side-layout.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: the C-3 package from `c779f1097`; real runs of `test-stories/orchard`, `ferry`, `scullery` for the boards; the three real-path variables for `PaneHost.Tests`.
- **Prerequisites discovered**: a failing line planted in the gate's scratch copy, so the real page has a line row to click once Lines lists failures only.

## Architectural Decisions

- None this session; ADR-411 will need a dated note once David accepts a shape for the log's tabs.

## Mutation Audit

- Files with state-changing logic modified: none matching the side-effect pattern (`log-tabs.ts` and `run-log.ts` build tab models and draw the page).
- Tests verify actual state mutations (not just events): N/A
- If NO: N/A

## Test Coverage Delta

- Tests added: `log-tabs.test.ts` 20 to 30 cases; `check-real-pages-test.sh` 96 to 100 cases.
- Tests passing before: 362 (vitest, event log 2026-12-12T05:06:18Z) → after: 372 (vitest, event log 2026-12-12T07:57:46Z, after the last source edit). PaneHost.Tests 928 → 928 [reported by session, unverified].
- Known untested areas: the cell row on a real page (issue 913); no test outside the real-page gate draws the strip.

---

**Progressive update**: session completed 2026-12-12 02:03 — rewritten in full: the cells build, the evidence checked against the event log, issue 913, Status INCOMPLETE.
