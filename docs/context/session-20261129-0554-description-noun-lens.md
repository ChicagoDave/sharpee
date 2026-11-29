# Session Summary: 2026-11-29 - description-noun-lens (CST)

## Goals
- Run ide-stable Phase 6, "David approves the IDE's state": re-run Phase 1's baseline, captures and app boot, write an "after" entry for every ranked finding, and record David's ruling.

## Phase Context
- **Plan**: ide-stable (`docs/work/archive/ide-stable/plan-20261128-ide-stable.md`) — get Chord Writer and the Testing tab stable in both heads before releases and docs resume.
- **Phase executed**: Phase 6 — "David approves the IDE's state" (Small)
- **Tool calls used**: 61 / 100
- **Phase outcome**: Completed under budget; the session flipped Phase 6 DONE and its advance set `**Plan Status**: DONE` (plan line 4); the flip printed no `out of scope:` lines.

## Completed

### Baseline re-run (one run each)
- SharpeeIDE scheme, pinned invocation: `Executed 665 tests, with 7 tests skipped and 0 failures (0 unexpected) in 72.393 (72.539) seconds`, `** TEST SUCCEEDED **` (read from `logs/ide-stable-phase6-scheme.log`, 05:57 CST) [reported by session, unverified: no event row].
- Surface vitest: `Tests 296 passed (296)` [verified: event "Tests passed — 28 passed 296 passed", 2026-11-29T11:56:21Z; no source edited this session].
- PaneHost.Tests with the three `SHARPEE_IDE_*` variables: `Passed! - Failed: 0, Passed: 229, Total: 229` [reported by session, unverified: no event row and no log].
- Capture harness into `docs/work/archive/ide-stable/captures-phase6/` (bazaar, fernhill, ferry, lodge, orchard, quay, scullery): `Executed 7 tests, with 0 failures (0 unexpected) in 27.027 (27.030) seconds` (read from `logs/ide-stable-phase6-harness.log`) [reported by session, unverified: no event row]; the 28 `01`–`04` text dumps are byte-identical to `captures-phase4/` [verified: `diff -rq` run by this writer at 2026-11-29 06:06 CST; only the `00-build.log` files differ].

### App boot (David's go-ahead "a")
- Avalonia `--app-exit-state` on a scratch lodge outside the repo, with `SHARPEE_IDE_TOOLCHAIN` set: `✓ The 1 line passes`, `app exit state: done` (`logs/ide-stable-phase6-avalonia-boot-2.log`).
- Swift debug app cold-launched with `open -a` onto a scratch `lodge.story`, window captured to `captures-phase6/app-boot/swift-lodge-open.png`; the Problems pane said "sharpee not found" (environment, as Phase 1's T-2); quit through AppleScript, `pgrep` clean, no keystrokes sent.

### Findings and approval
- `docs/work/archive/ide-stable/findings.md` gained "Phase 6: after, and David's review" with an "after" entry for every ranked finding (C-1..C-9, T-1..T-5, S-1..S-4).
- David approved the IDE's state with "a", 2026-11-29, recorded in `findings.md` and the plan's Phase 6 Demonstrated line; no finding reopens.
- That approval releases the website, book and guide work and the Chord Writer release (#653, #703, #762), all outside this plan; each issue got a comment saying so.

## Key Decisions

### 1. Approve rather than reopen
David chose approval over pulling #852 to #855 into a new phase; those four stay open as filed, outside the plan.

### 2. The no-toolchain boot is an environment finding
The first Avalonia boot without `SHARPEE_IDE_TOOLCHAIN` exited 0 with `toolchain: <none>` (`logs/ide-stable-phase6-avalonia-boot.log`); a `dotnet run` build carries no bundled toolchain by design (`RepoPaths.ToolchainRoot`), so it was recorded as Claude's setup slip, not a defect.

## Next Phase
Plan archived by hand to `docs/work/archive/ide-stable/` (plan-archive.sh refused the dated plan-YYYYMMDD-*.md name); `.current-plan` removed, so no plan is current.

## Open Items

### Short Term
- 653: Chord Writer 1.4.0 (both heads) carries a pre-4.0 toolchain; no build pairs with Sharpee 5.6.0 / Chord 4.0.1
- 703: vendor-toolchain.sh fails when called from outside the workspace: its pnpm deploy runs in the caller's working directory
- 762: Chord manual chapter 4: the Chord Writer half is pending under D-3 until a Chord Writer release pairs with the edition's pin

### Long Term
- 852: Lens: Singular/plural fires on the other number of an aka word the prose never uses (fernhill: groundskeepers, housekeepers, stagings, coppers)
- 853: devkit: sharpee test no longer prints the derived rule tests report (test-derived.test.ts, 2 failures)
- 854: PaneHost: no headless Avalonia harness, so ShellWindow's post routes (post-to-document, state post-to-store) have no automated test
- 855: PaneHost: a late state post from the previous story's testing page can be written to the next story's view-state sidecar

## Files Modified

**Plan and findings** (2 files):
- `docs/work/archive/ide-stable/findings.md` - Phase 6 "after" table, app boot, David's dated approval; also the carried-in correction of story-loader's red count to 70 failures (68 `docs-adr-327-spelling`, 2 `docs-adr-362-folds-load`), not the 40 that commits `89c70dd8b` and `653502e95` state.
- `docs/work/archive/ide-stable/plan-20261128-ide-stable.md` - Phase 6 Demonstrated line, status DONE, Plan Status DONE, evidence marks.

**Captures** (71 files):
- `docs/work/archive/ide-stable/captures-phase6/<story>/` - `01-boot` to `04-stale-after-edit` PNG and text, `timings.txt`, for seven test stories; `app-boot/swift-lodge-open.png`.

**Session records** (1 file):
- `docs/context/session-20261129-0303-description-noun-lens.md` - the previous session's terminal update, carried in from the working tree.

## Notes

**Session duration**: ~15 minutes (05:54 to 06:06 CST).

**Approach**: Re-ran each baseline once, compared dumps against Phase 4, booted both heads on scratch copies outside the repo, then put the after-state to David as a lettered prompt.

At session start `gh` showed #809, #662, #846, #702, #657 and #586 all CLOSED, although the pre-session audit's open-items line listed them as open; the audit was wrong.

Process slip: one Bash call used `$(...)` command substitution (a read-only diff-count loop over captures) against the no-shell-expansion rule.

---

## Session Metadata

- **Session**: 2d0adf
- **Status**: IN-FLIGHT
- **Blocker** (if any): N/A
- **Blocker Category**: N/A
- **Estimated Remaining** (if incomplete): N/A
- **Rollback Safety**: safe to revert
- **Commits**: none before this write — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261129-0554-description-noun-lens.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Phases 1 to 5 DONE; Phase 4 captures for comparison; the staged toolchain at `~/Library/Caches/net.sharpee.panehost/stage/toolchain/bin/sharpee` for the Avalonia boot.
- **Prerequisites discovered**: The Avalonia `dotnet run` boot needs `SHARPEE_IDE_TOOLCHAIN` set to run `sharpee`.

## Architectural Decisions

- None this session.

## Mutation Audit

- Files with state-changing logic modified: none (docs and captures only).
- Tests verify actual state mutations (not just events): N/A

## Test Coverage Delta

- Tests added: 0
- Tests passing before: 665 / 296 / 229 / 7 (Phase 5) → after: 665 (7 skipped) / 296 / 229 / 7, all 0 failures (evidence: surface 296 verified by event row 2026-11-29T11:56:21Z; scheme, PaneHost and harness [reported by session, unverified])
- Known untested areas: ShellWindow's post routes (#854).

---

**Progressive update**: checkpoint 2026-11-29 06:06 — Phase 6 run and approval recorded; plan DONE, archive pending in the main session.
