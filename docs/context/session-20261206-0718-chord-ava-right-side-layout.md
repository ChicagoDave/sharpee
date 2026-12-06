# Session Summary: 2026-12-06 - chord-ava-right-side-layout (started 07:18 CST)

## Goals
- Build Phase 8 of `docs/work/chord-ava-right-side-layout/plan-20261205-build-adr-411.md`: "A build checks first, resets what the column shows, and keeps the author's place" (ADR-411 D13, the parts of ADR-357 D11 it settles, and the "Play after build" setting removed).

## Phase Context
- **Plan**: Build ADR-411 — Chord Ava becomes the editor and one right-hand column (Plan Status ACTIVE).
- **Phase executed**: Phase 8 — "A build checks first, resets what the column shows, and keeps the author's place" (Medium).
- **Tool calls used**: 311 / 250 (state file at the terminal write; 286 at the checkpoint write; `checkpoint-due.sh` reported 284 when it said due).
- **Phase outcome**: Ran over budget; completed. The session flipped Phase 8 DONE with `plan-phase.sh flip` and advanced; Phase 9 reads `**Status**: CURRENT (since 2026-12-06)` in the plan.
- **Out-of-scope changes**: the flip printed, verbatim:
  - `out of scope: tools/ide/check-real-pages-test.sh`
  - `out of scope: tools/ide/check-real-pages.sh`
  - `out of scope: tools/ide/PaneHost/Hosting/PaneServer.cs`
- **Authoritative record**: Phase 8's `**Demonstrated**` line in the plan (lines 744-781) carries the full counts, test names, choices and open items; this summary takes from it and does not restate all of it.

## Completed

### Phase 8 — every build checks first and resets the column
- `ShellWindow.axaml.cs#BuildAsync` runs the check before building; on errors it stops with the report group open on Problems; a clean build empties Game errors, resets the run, reworks Research and the Map, loads Play and Tests, and folds the group; a build that fails after a clean check keeps the last good build.
- The run is emptied by two routes to the page's one `resetRun()` (R-1): a page showing the story is asked at the start of every build (bounded 5 s wait), and a page a build loads is handed its view without `lastRun` (`TestingSession.Build`, `afterBuild`).
- Opening a story builds it (R-2); on a host with no toolchain it opens on the build it has. The button reads "Check" and its control is named `CheckButton` (R-3).
- `StartPanesAsync` no longer moves the work tab; an open picks it afterwards (`ShowOpeningTabAsync`).
- "Play after build" is gone: control, handler and setting use; `grep -rn "PlayAfterBuild"` over `.cs`/`.axaml` (no `bin`/`obj`) printed nothing [reported by session, unverified].
- `check-real-pages.sh`'s judge now requires the probe's build line; `check-real-pages-test.sh` gained five failing fixtures, one per way that line can be wrong.
- Dated notes written on ADR-357 D4 and D11; no header changed.

### Tests
- New `tools/ide/PaneHost.Tests/BuildResetRouteTests.cs` (19 cases, AC-13 and AC-11's remaining clause) over the vendored toolchain's real `sharpee compose`, `sharpee build` and `sharpee world-index` on a scratch copy of `test-stories/scullery`.
- Also added: 2 in `TestingSessionTests.cs`, 1 in `ShellWindowRouteTests.cs`, 1 in `ShellStatePlaySettingsTests.cs`, 1 in `PlayHeaderTests.cs`; five "Play after build" cases removed per the approved list; several rewritten to follow the change (named in the Demonstrated line).

## Key Decisions

### 1. David's ruling, and Claude's reading of it
David's words: "whichever options have the least friction", answering two questions (1a/1b/1c: the previous story's pages during an open's build; 2a/2b: a story with no IFID rewritten by the open's build). **Claude's reading, not David's words:** 1b and 2b — the story being left keeps its Tests page current until the new one is served (GH #855) and only its Play page is put aside; a story with no IFID is given one by the shell before the open's build, the way a save does.

### 2. Claude's choices, not David's rulings (told to him with the phase report)
A build's check reads the saved file because the build does (Build does not save first, as in 2.0.2); a build whose check cannot run stops and empties Problems; a build that fails after a clean check folds the report group; `CheckButton` naming; `StartPanesAsync` no longer moves the tab.

## Next Phase
- **Phase 9**: "Ship Chord Ava 3.0.0" — AC-12 reading, the merge at David's word, then the 3.0.0 release, Documentation pages, publishing and close-out on main.
- **Tier**: Medium (250 tool-call budget)
- **Entry state**: Phases 2, 3 and 5 to 8 hold on the branch, Phase 4 DONE, gates at baseline apart from named changes, R-12 ruled. Its first step (R-12) is an unpublished package built on the branch for David to install and read for AC-12, so it needs a new session and a reinstall, and starts on David's word.

## Open Items

### Short Term
- 905: Chord Ava: Build does not save unsaved edits first, so a build's check and the build read the saved file
- 906: Chord Ava: the saved last run now comes back only when a story opens on a host with no toolchain
- 904: Chord Ava: opening a story while another command is still running opens it without a build
- 895: Chord Ava: a build that fails after a clean check puts nothing in Problems (ADR-411 D13)
- 903: Chord Ava: David's ruling on six WorldReachViewTests cases removed in Phase 6, not on the approved deletion list

### Long Term
- 896: Swift head: its local gate and release path cannot build once Chord Ava's assets move out of tools/ide/SharpeeIDE/Resources

## Files Modified

**Shell** (8 files):
- `tools/ide/PaneHost/Shell/ShellWindow.axaml.cs` - `BuildAsync` checks first and resets; open builds; `ShowOpeningTabAsync`
- `tools/ide/PaneHost/Shell/ShellWindow.axaml` - "Check" button (`CheckButton`); "Play after build" control removed
- `tools/ide/PaneHost/Shell/ShellWindow.TestRun.cs` - asks the Tests page to reset at build start, bounded wait
- `tools/ide/PaneHost/Shell/ShellWindow.ReportGroup.cs` - group folds/opens per build outcome; Game errors emptied
- `tools/ide/PaneHost/Shell/ShellWindow.PlayHeader.cs` - "Play after build" handler removed
- `tools/ide/PaneHost/Shell/PlayHeaderView.cs` - toggle removed
- `tools/ide/PaneHost/Shell/ShellState.cs` - `playAfterBuild` no longer read or written
- `tools/ide/PaneHost/Shell/TestingSession.cs` - a page a build loads is handed no `lastRun`

**Hosting and checks** (3 files, outside the phase's Files list):
- `tools/ide/PaneHost/Hosting/PaneServer.cs` - internal `SessionJson` the tests read
- `tools/ide/check-real-pages.sh` - judge requires the build line
- `tools/ide/check-real-pages-test.sh` - five failing fixtures for the build line

**Tests** (10 files):
- `tools/ide/PaneHost.Tests/BuildResetRouteTests.cs` - new, 19 cases
- `TestingSessionTests.cs`, `ShellWindowRouteTests.cs`, `ReportGroupRouteTests.cs`, `PlayHeaderTests.cs`, `ShellMenuAndReloadRouteTests.cs`, `ShellStatePlaySettingsTests.cs`, `StoryOpenFilesTests.cs`, `WindowTitleTests.cs`, `WorldIncompleteRealPathTests.cs` (all under `tools/ide/PaneHost.Tests/`) - added, removed and rewritten cases; `WorldIncompleteRealPathTests.cs`'s helper now analyses after the open

**Docs** (2 files):
- `docs/architecture/adrs/adr-357-finding-your-way-in-a-large-test-tree.md` - dated notes on D4 and D11
- `docs/work/chord-ava-right-side-layout/plan-20261205-build-adr-411.md` - Phase 8 Demonstrated and DONE; Phase 9 CURRENT

## Notes

**Session duration**: ~5.5 hours (07:18 to about 12:50 CST), started after a `/clear`; the previous session is e052e2 (`session-20261206-0541-chord-ava-right-side-layout.md`).

**Session start**: `/devarch:recap`, pre-session-audit relayed verbatim, project profile 5 days old (2026-12-01) and not regenerated, gate cleared, `docs/core-concepts/README.md` read in full. David's only work instruction was "phase 8".

**David's words this session, in full**: "phase 8"; "whichever options have the least friction"; `/devarch:finalize`. Everything else attributed to him here is Claude's reading.

**Between the checkpoint and the terminal write**: no code, test, plan or ADR change; the main session delivered the Phase 8 report to David with the checkpoint's findings (issues 905 and 906 filed, 895 reused), and David's reply was `/devarch:finalize`.

**How the runs went** (for the record of what stopped): the first full Mac run was 857 passing, 7 failures — five expectations the approved change moved (fixed under the plan's gate exception) and two pointing at product behaviour (the #855 case and the IFID reload), stopped for David and settled by his answer above. Later: 866/1, 867/0; after the mutation check's tests 874/2, 874/1 twice, then 875/0. Every failure after David's answer was in test code written this session.

**Process lapses**: one scratch probe command used `$?`, against the no-shell-expansion rule (and this writer's own `issues.sh list-open` call used `$?` once too); one container run was started without its fixture variables and exited 1 before running anything (an invocation mistake, rerun with them set); two extra exit-state runs opened the app window, one with its log kept under the session scratchpad, which is not in the repository.

**Plan marking left undone**: Phase 8's `**Demonstrated**` line carries no `[verified …]`/`[reported …]` mark because the invoker said not to edit the plan. The mark that applies: the `check-real-pages-test.sh` "61 passed, 0 failed" sub-claim is verified by an event row; every other sub-claim (875 Mac, 875 Linux, real pages exit 0, protocol check, grep) is reported by session, unverified.

**Not this session's work**: `docs/context/session-20261206-0541-chord-ava-right-side-layout.md` shows modified in `git status` but was already dirty when this session started (state file `dirtyBaseline`); its content was not rewritten.

---

## Session Metadata

- **Session**: 16e0f0
- **Status**: COMPLETE (unverified: PaneHost.Tests 875/0 on the Mac and in the Linux container, `check-real-pages.sh` exit 0, `./repokit protocol --check` clean, the `PlayAfterBuild` grep, and the Mutation Audit YES — none has an event row)
- **Blocker** (if any): N/A
- **Blocker Category**: N/A
- **Estimated Remaining** (if incomplete): N/A
- **Rollback Safety**: safe to revert
- **Commits**: none before this write — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261206-0718-chord-ava-right-side-layout.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Phases 2 to 7 DONE; R-1, R-2, R-3 ruled; Chord pin 4.3.0 re-read in `ChordVersionCheck.cs:34` and `packages/chord/src/version.ts:431`; vendored toolchain and real-path fixture variables available on the Mac and in the Linux container.
- **Prerequisites discovered**: Phase 9's AC-12 step needs a package built on the branch and a reinstall by David, in a new session.

## Architectural Decisions

- ADR-411 D13: built as written — check first, reset on success, keep the author's place.
- ADR-357 D4 and D11: dated notes added; no header changed.
- Pattern applied: the run is reset through the page's single `resetRun()` (Phase 5) rather than a second shell-side reset; a page with no live copy to ask is handed its view without `lastRun`.

## Mutation Audit

- Files with state-changing logic modified: `ShellWindow.axaml.cs`, `ShellWindow.TestRun.cs`, `ShellWindow.ReportGroup.cs`, `TestingSession.cs`, `ShellState.cs`, `PaneServer.cs`.
- mutation-verification ran once: 5 defects, 2 YELLOW, 9 unasserted branches. Closed with tests: a build or check finishing after its story was left; the bounded reset wait; story-file read and IFID write failures leave the window as it was; a broken config at open is said in the log only; the judge's YELLOW (five failing fixtures). Not closed: issue 904.
- Tests verify actual state mutations (not just events): YES for what is asserted [reported by session, unverified] — the Mac and Linux 875/0 runs have no event row.
- Not asserted by any test: a build whose check cannot run (no real input makes `sharpee compose` fail that way on demand); the editor's underlines after a build's check (no test seam reads them).

## Test Coverage Delta

- Tests added: 24 PaneHost.Tests cases (19 in `BuildResetRouteTests.cs`, 5 elsewhere); 5 removed; 5 `check-real-pages-test.sh` fixtures added.
- PaneHost.Tests (Mac) 856 → 875, "Failed: 0, Passed: 875, Skipped: 0, Total: 875" [reported by session, unverified]; Linux container 875/0 [reported by session, unverified].
- `check-real-pages-test.sh` 56 → 61: event row "Tests passed — 61 passed 0 failed", 2026-12-06T18:23:11Z, after the last edits to `check-real-pages.sh` (18:12:19Z) and `check-real-pages-test.sh` (18:13:04Z) [verified].
- `bash tools/ide/check-real-pages.sh --timeout 420` exit 0 with three passed lines [reported by session, unverified]; `./repokit protocol --check` clean, run before the last shell edits, no wire type changed [reported by session, unverified].
- Event log re-read at the terminal write: no test or build row after the checkpoint write (18:33:49Z); the newest test row is still the 18:23:11Z one above, and nothing was edited after it but the plan and this summary.
- Known untested areas: the two unasserted branches above; the surface's vitest and tsc were not run because nothing under `tools/ide/web/testing-surface/` changed.

---

**Progressive update**: checkpoint 2026-12-06 12:33 — first write: Phase 8 built, flipped DONE and Phase 9 CURRENT; issues 905 and 906 filed for the two carried items with no store entry.

**Progressive update**: session completed 2026-12-06 12:49 — terminal write on `/devarch:finalize`: Status promoted from IN-FLIGHT to COMPLETE (unverified), event log re-checked (no new test or build rows), David's words recorded in full; open items unchanged (904, 905, 906, 903, 895, 896), none closed.
