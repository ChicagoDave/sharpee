# Session Summary: 2026-12-10 - chord-ava-right-side-layout (02:59 PST)

## Goals
- Take David's ruling on C-3 and build it: the check that runs again after a pause in typing, on the unsaved text (AC-12 round 1, the last unbuilt row).

## Phase Context
- **Plan**: docs/work/chord-ava-right-side-layout/plan-20261205-build-adr-411.md (build ADR-411, the Chord Ava right-side layout, and ship it as 3.0.0)
- **Phase executed**: Phase 9 — "Ship Chord Ava 3.0.0" (Medium), step 1 (AC-12 reading), round 1 of corrections, row C-3
- **Tool calls used**: 140 / 250 (state file at this write; the phase is over budget across its sessions)
- **Phase outcome**: Partially completed — Phase 9 stays `**Status**: CURRENT (since 2026-12-06)` with a blank `**Demonstrated**` line; nothing was flipped or advanced, and no phase completed.
- The authoritative record of this session is the paragraph "State, 2026-12-10, session f3a759" under Phase 9 step 1's AC-12 round 1 table in the plan; it holds the evidence lines verbatim. Every round-1 row (C-1 to C-7) is now built.

## Completed

### Session start
- The recap of session 91f4cc was presented and the pre-session audit relayed verbatim, with one correction told to David: its "tests last recorded passed" rested on a type-check row; the last TEST row in the previous session file's activity log reads "[00:00:07] TEST: Tests failed — 7 passed 70 passed", not looked into.
- dev-context-detector's first run was refused by the session-start gate; after the gate was cleared it wrote `docs/context/project-profile.md` (Generated 2026-12-10). `docs/core-concepts/README.md` was read in full.

### C-3 — the check runs while the author types
- David, asked "While the check runs as you type, should the Problems group stay closed and only its count update?": "yes, keep it closed and update the count".
- New `tools/ide/PaneHost/Shell/EditCheckScheduler.cs`: the 400 ms quiet period, one wait or check in hand (`NoteEdit`, `Drop`, `StopAsync`, `SettledAsync`, `Faulted`).
- New `tools/ide/PaneHost/Shell/ShellWindow.EditCheck.cs`: `NoteEditForCheck`, `StopEditCheckAsync`, `CheckWhileTypingAsync`, `WireEditCheck`, with test seams `EditCheckDelay`, `EditCheckInHand`, `EditCheckSettledAsync`; its "could not run" catch takes `InvalidOperationException`, `IOException` and `UnauthorizedAccessException`.
- `ShellWindow.axaml.cs`: `CheckAsync` split into `CheckAsync` + `ShowCheck` (record struct `CheckShown`), so the typed check sets Problems, the tab count, underlines, Index, status line and pill through the same code; `await StopEditCheckAsync()` before the one-command guard in `BuildProjectAsync`, `ComposeAsync`, `RunToolchainAsync`, the lock route and `RunTreeTestsForSurfaceAsync` (the last two again after their save; seven call sites by grep); the document `TextChanged` handler calls `NoteEditForCheck`; `ForgetDocuments` drops a waiting check; seam `UnderlineCount`.
- `ComposeCheck.cs`: the snapshot write moved inside the `try` whose `finally` deletes it, so a check stopped mid-write no longer leaves `.sharpee-compose.story` behind.
- `ShellWindow.ReportGroup.cs`: header comment only, saying the typed check opens nothing.
- ADR-411 D10 carries a dated note with David's words; no header line changed.
- Claude's choices, told to David and not ruled on: the typed check writes nothing to the Build tab and shows no "check…" (one shell-log line); every command stops it first so none is refused, and an edit made during a command is checked when it ends; only the story file's own buffer starts it (the compiler reads fragments from disk); an open report group stays on the author's tab.

### Tests and checks
- New `tools/ide/PaneHost.Tests/EditCheckSchedulerTests.cs` (7 cases: five facts and a two-case theory) and `EditCheckRouteTests.cs` (13, the real toolchain composing a scratch copy of `test-stories/scullery`).
- mutation-verification: 0 RED, 2 YELLOW (the build-stops-it and edit-during-a-build tests could not fail), four gaps; both tests were rewritten and tests added for a test run and a lock stopping the check, no toolchain, a check that cannot run, the status line, and a snapshot stopped mid-write.
- A deliberate probe switched off the stop and the wait in `ShellWindow.EditCheck.cs` for one run: 6 of the 13 route tests failed, and the code was restored before the final run [reported by session, unverified].

### Issues
- 911 filed by the main session: "Chord Ava: a check that cannot write its snapshot fails without telling the author" (the Check button's catch lacks `UnauthorizedAccessException`; found by reading, not reproduced).
- 912 filed at this write: the C-3 paths no test covers.

## Key Decisions

### 1. The check while typing opens nothing (David)
"yes, keep it closed and update the count" — recorded as a dated note under ADR-411 D10: "a check that finds compile problems opens Problems" now means a check the author asked for and a build's check.

### 2. Every command stops the typed check first (Claude, told to David)
No command is refused because a typed check is running; an edit made during a command is checked after it. A check a command stops is not made again (open question below).

## Challenges

- **First run of the 15 new tests: 14 passed, 1 failed** (`an_edit_to_a_file_that_is_not_the_story_starts_no_check`). The quiet output hid the message, so the one test was rerun to read it: it expected the pill to read "gate-clean" after an open, but an open's build leaves "built". Claude's expectation was wrong; the assertion became "the pill is as it was before the edit". No product code changed for it [reported by session, unverified].
- **Real-page gate ran before the last product change** (the added `UnauthorizedAccessException` in the typed check's catch), so its seven "passed" lines predate the final code.

## Next Phase
- **Phase 9** stays CURRENT: "Ship Chord Ava 3.0.0" — Medium (250 tool-call budget).
- **Entry state**: David's answers on the font default and kept families, and on re-running a stopped check; then build what he picks, rerun the gates including the Linux container (issue 899), rebuild the package once with C-3 and the fonts together, and hand it back for AC-12 round 2.

## Open Items

### Short Term
- 912: Chord Ava: paths of the check while typing (C-3) that no test covers
- 911: Chord Ava: a check that cannot write its snapshot fails without telling the author
- 909: Chord Ava: the licence texts of the bundled comparison fonts are only inside the assembly; an author cannot read them
- 910: Chord Ava real-page gate: the Fira Code ligature check shapes one sample and has no unmodified Fira Code to catch as a control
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

**Shell (C-3)** (6 files):
- `tools/ide/PaneHost/Shell/EditCheckScheduler.cs` (new) - the quiet period and the one check in hand
- `tools/ide/PaneHost/Shell/ShellWindow.EditCheck.cs` (new) - the window's side of the typed check
- `tools/ide/PaneHost/Shell/ShellWindow.axaml.cs` - `ShowCheck` split, stops before every command, edit hook
- `tools/ide/PaneHost/Shell/ComposeCheck.cs` - snapshot write inside the `try`
- `tools/ide/PaneHost/Shell/ShellWindow.ReportGroup.cs` - header comment

**Tests** (2 files):
- `tools/ide/PaneHost.Tests/EditCheckSchedulerTests.cs` (new, 7)
- `tools/ide/PaneHost.Tests/EditCheckRouteTests.cs` (new, 13)

**Docs** (3 files):
- `docs/architecture/adrs/adr-411-chord-ava-right-side-layout.md` - dated note under D10
- `docs/work/chord-ava-right-side-layout/plan-20261205-build-adr-411.md` - the "State, 2026-12-10, session f3a759" paragraph; this write marked Phases 1 to 8's `**Demonstrated**` lines `[reported by session, unverified]` (their sessions' event logs are archived)
- `docs/context/project-profile.md` - regenerated by dev-context-detector

## Notes

**Session duration**: ~50 minutes (02:59 to about 03:47 PST).

**Approach**: Asked the one ruling C-3 waited on, built it through the existing check path, ran the mutation check and closed its findings, proved the rewritten tests can fail with a deliberate probe, then ran the Mac suite on the final code.

- Still waiting on David: (1) his font comparison — the default and which of the seven families stay; (2) whether a check that a command stops should be made again when the command ends (today it is not, so after type-then-build Problems is the build's list until the next keystroke; Claude recommends making it again; recorded as open in the plan); (3) carried from session 20261207: whether the 3.0.0 label means moving the version line on the branch.
- `docs/context/session-20261208-1431-chord-ava-right-side-layout.md` shows as modified (an appended Activity Log block); it was already dirty when this session started and this session did not edit it.
- The state file's `files` list also names a scratchpad file (`issue-check-unauthorized.md`, the body of issue 911), outside the repository.
- No file under `packages/` was touched; no package was rebuilt.

---

## Session Metadata

- **Session**: f3a759
- **Status**: BLOCKED — every AC-12 round-1 row is built; the package rebuild and round 2 wait on David's font picks and his answer on re-running a stopped check.
- **Blocker**: Other: Product decision — the font default and kept families, and whether a check stopped by a command is made again.
- **Blocker Category**: Other: Product decision
- **Estimated Remaining**: N/A (BLOCKED); once answered, ~1 session for the picks, the gates (with the Linux container) and a package rebuild, then AC-12 round 2 and the release steps across ~2 to 3 more sessions.
- **Rollback Safety**: safe to revert
- **Commits**: none before this write — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261210-0259-chord-ava-right-side-layout.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: David's C-3 ruling; the three real-path test variables on the Mac; `test-stories/scullery` for the route tests.
- **Prerequisites discovered**: None.

## Architectural Decisions

- ADR-411 D10: dated note — the check while typing opens nothing and updates the count only (David's ruling); no header changed, no new ADR.
- Pattern applied: one display path (`ShowCheck`) for a check asked for and a check while typing, so the two cannot drift.

## Mutation Audit

- Files with state-changing logic modified: `EditCheckScheduler.cs`, `ShellWindow.EditCheck.cs`, `ShellWindow.axaml.cs`, `ComposeCheck.cs`.
- Tests verify actual state mutations (not just events): YES [reported by session, unverified] — mutation-verification's two YELLOW were rewritten and its four gaps closed, and the probe showed six route tests fail with the stop and wait switched off; the session's event log carries no test row to corroborate the runs. Remaining gaps are issue 912.

## Test Coverage Delta

- Tests added: 20 in PaneHost.Tests (7 scheduler cases, 13 route tests).
- Tests passing before: 908 → after: 928 — `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj --nologo -v q` printed "Passed!  - Failed:     0, Passed:   928, Skipped:     0, Total:   928, Duration: 2 m 21 s" on the final code, 2026-12-10 [reported by session, unverified]; an earlier full run printed 923 passed, 0 failed [reported by session, unverified].
- Real-page gate: `bash tools/ide/check-real-pages.sh --timeout 420` exited 0 with seven "passed" lines, before the last product change [reported by session, unverified].
- Event log: one build row only — "Build passed", `dotnet build tools/ide/PaneHost/...`, 2026-12-10T11:11:10Z (03:11 PST), before the later edits; no test rows.
- Not run: `npx vitest` for the testing surface (no page source changed), the Linux container suite (issue 899), `./repokit protocol --check` (no generated type changed), the platform's own suite (nothing under `packages/` changed).
- Known untested areas: issue 912.

---

**Progressive update**: session completed 2026-12-10 03:47 — C-3 (check while typing, Problems stays folded) built and tested, 908 → 928; issues 911 and 912 filed; blocked on David's font picks and the re-check question.

## Activity Log (auto-captured)
```
[11:04:21] EDIT: File written — docs/context/project-profile.md
[11:04:29] EDIT: File changed via Bash — docs/context/project-profile.md
[11:09:56] EDIT: File written — tools/ide/PaneHost/Shell/EditCheckScheduler.cs
[11:10:18] EDIT: File written — tools/ide/PaneHost/Shell/ShellWindow.EditCheck.cs
[11:10:39] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[11:10:39] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[11:10:39] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[11:10:39] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[11:10:52] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[11:10:52] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[11:10:52] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[11:10:52] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[11:10:52] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[11:11:02] EDIT: File edited — tools/ide/PaneHost/Shell/ComposeCheck.cs
[11:11:02] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.ReportGroup.cs
[11:11:10] BUILD: Build passed — DOTNET_ROOT=/opt/homebrew/opt/dotnet/libexec dotnet build tools/ide/PaneHost/Pan
[11:11:10] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/ComposeCheck.cs
[11:11:10] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/EditCheckScheduler.cs
[11:11:10] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/ShellWindow.EditCheck.cs
[11:11:10] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/ShellWindow.ReportGroup.cs
[11:11:10] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[11:14:11] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[11:14:11] EDIT: File written — tools/ide/PaneHost.Tests/EditCheckSchedulerTests.cs
[11:15:01] EDIT: File written — tools/ide/PaneHost.Tests/EditCheckRouteTests.cs
[11:15:20] EDIT: File edited — tools/ide/PaneHost.Tests/EditCheckRouteTests.cs
[11:15:53] EDIT: File edited — tools/ide/PaneHost.Tests/EditCheckRouteTests.cs
[11:18:11] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/EditCheckRouteTests.cs
[11:18:11] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/EditCheckSchedulerTests.cs
[11:18:49] EDIT: File edited — docs/architecture/adrs/adr-411-chord-ava-right-side-layout.md
[11:18:58] EDIT: File changed via Bash — docs/architecture/adrs/adr-411-chord-ava-right-side-layout.md
[11:24:28] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.EditCheck.cs
[11:24:55] EDIT: File edited — tools/ide/PaneHost.Tests/EditCheckRouteTests.cs
[11:24:56] EDIT: File edited — tools/ide/PaneHost.Tests/EditCheckRouteTests.cs
[11:24:56] EDIT: File edited — tools/ide/PaneHost.Tests/EditCheckRouteTests.cs
[11:24:56] EDIT: File edited — tools/ide/PaneHost.Tests/EditCheckRouteTests.cs
[11:24:56] EDIT: File edited — tools/ide/PaneHost.Tests/EditCheckRouteTests.cs
[11:24:56] EDIT: File edited — tools/ide/PaneHost.Tests/EditCheckRouteTests.cs
[11:25:24] EDIT: File edited — tools/ide/PaneHost.Tests/EditCheckRouteTests.cs
[11:25:25] EDIT: File edited — tools/ide/PaneHost.Tests/EditCheckRouteTests.cs
[11:25:38] EDIT: File edited — tools/ide/PaneHost.Tests/EditCheckRouteTests.cs
[11:26:08] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.EditCheck.cs
[11:26:08] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.EditCheck.cs
[11:26:43] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.EditCheck.cs
[11:26:43] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.EditCheck.cs
[11:29:31] EDIT: File edited — docs/work/chord-ava-right-side-layout/plan-20261205-build-adr-411.md
[11:29:31] EDIT: File changed via Bash — docs/work/chord-ava-right-side-layout/plan-20261205-build-adr-411.md
[11:29:47] EDIT: File written — /private/tmp/claude-501/s/330434663713/scratchpad/issue-check-unauthorized.md
[11:48:23] EDIT: File edited — docs/work/chord-ava-right-side-layout/plan-20261205-build-adr-411.md
[11:48:23] EDIT: File edited — docs/work/chord-ava-right-side-layout/plan-20261205-build-adr-411.md
[11:48:23] EDIT: File edited — docs/work/chord-ava-right-side-layout/plan-20261205-build-adr-411.md
[11:48:23] EDIT: File edited — docs/work/chord-ava-right-side-layout/plan-20261205-build-adr-411.md
[11:48:23] EDIT: File edited — docs/work/chord-ava-right-side-layout/plan-20261205-build-adr-411.md
[11:48:24] EDIT: File edited — docs/work/chord-ava-right-side-layout/plan-20261205-build-adr-411.md
[11:48:24] EDIT: File edited — docs/work/chord-ava-right-side-layout/plan-20261205-build-adr-411.md
[11:48:24] EDIT: File edited — docs/work/chord-ava-right-side-layout/plan-20261205-build-adr-411.md
[11:49:12] EDIT: File written — docs/context/session-20261210-0259-chord-ava-right-side-layout.md
[11:49:19] EDIT: File changed via Bash — docs/context/session-20261210-0259-chord-ava-right-side-layout.md
[11:50:35] TEST: Tests failed — 1 passed 8 passed
[11:50:59] EDIT: File written — .commit-files
[11:50:59] EDIT: File written — .commit-msg
[11:51:04] GIT: Git operation — bash /Users/david/.claude/scripts/git-commit.sh --push
[11:33:22] EDIT: File edited — docs/work/chord-ava-right-side-layout/plan-20261205-build-adr-411.md
[11:33:25] EDIT: File changed via Bash — docs/work/chord-ava-right-side-layout/plan-20261205-build-adr-411.md
[11:33:29] EDIT: File edited — docs/work/chord-ava-right-side-layout/plan-20261205-build-adr-411.md
```
