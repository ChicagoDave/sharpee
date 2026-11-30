# Session Summary: 2026-11-29 - description-noun-lens (CST)

## Goals
- Run ide-stable Phase 6, "David approves the IDE's state": re-run Phase 1's baseline, captures and app boot, write an "after" entry for every ranked finding, and record David's ruling.
- David's follow-on goal, "I need the Avalonia IDE feature-complete": plan it, then run that plan's Phase 1, the parity audit with David's ranking and rulings.

## Phase Context
- **Plan (first half)**: ide-stable (`docs/work/archive/ide-stable/plan-20261128-ide-stable.md`); Phase 6 — "David approves the IDE's state" (Small) flipped DONE, Plan Status DONE, archived by hand; landed and pushed as `849aca1a3`.
- **Plan (current)**: avalonia-feature-complete (`docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md`, pointer `docs/context/.current-plan`) — bring the Avalonia head to feature parity with the macOS head on macOS and Windows.
- **Phase executed**: Phase 1 — "Parity audit: every macOS-head feature against the Avalonia head, ranked by David" (Large, 400)
- **Tool calls used**: 293 for the whole session (state file; the counter is session-wide, about 190 of them after the ide-stable commit) / 400 for Phase 1
- **Phase outcome**: Completed under budget; the session flipped Phase 1 DONE and advanced Phase 2 to CURRENT (since 2026-11-29); this writer marked Phase 1's Demonstrated line `[reported by session, unverified]` (no event row for the PaneHost.Tests run, the protocol check or the boot).
- **Out-of-scope changes**: the Phase 1 flip printed `out of scope:` for `.azure/cert-signin.json`; `docs/work/archive/chord-writer-avalonia-production/plan.md`; `tools/ide/publish/win-x64/av_libglesv2.dll`, `libHarfBuzzSharp.dll`, `libHarfBuzzSharp.pdb`, `libSkiaSharp.dll`, `libSkiaSharp.pdb`, `PaneHost.exe`, `PaneHost.pdb` (relayed by the main session as a list, not as the script's verbatim lines).

## Completed

### ide-stable Phase 6 (committed in 849aca1a3)
- Baseline re-run once each: SharpeeIDE scheme `Executed 665 tests, with 7 tests skipped and 0 failures` [reported by session, unverified]; surface vitest `Tests 296 passed (296)` [verified: event "Tests passed — 28 passed 296 passed", 2026-11-29T11:56:21Z]; PaneHost.Tests `Passed: 229, Total: 229` [reported by session, unverified]; capture harness 7 tests 0 failures [reported by session, unverified], with the 28 text dumps byte-identical to `captures-phase4/`.
- Both heads booted on scratch lodge copies outside the repo; `findings.md` gained an "after" entry for every ranked finding; David approved with "a", releasing #653, #703 and #762 (each commented).

### Fresh Avalonia bundle
- `bash tools/ide/package-avalonia.sh --arch arm64 --no-sign` → `package-avalonia: OK (arm64)` (`logs/package-avalonia-20261129.log`) [reported by session, unverified: no event row]; bundle at `tools/ide/release-avalonia/arm64/work/Chord Writer (Avalonia).app`, adhoc-signed, `codesign --verify --deep --strict` passes, toolchain Sharpee 5.7.1 · Chord 4.2.0.

### Plan and plan-review
- `session-planner` wrote the avalonia-feature-complete plan; plan-review reported MISSING ADR-407, STALE ADR-341, STALE ADR-321 D6a vs D22 (#531) and TENSION on Q-4 timing.
- David chose "b": ADR-407 folded into Q3 and Phase 3, and ADR-351 Q-4 brought forward into Phase 1 as question 7.

### Phase 1: parity audit (`docs/work/avalonia-feature-complete/parity.md`, new)
- Baseline, one run each: `dotnet build tools/ide/PaneHost.sln` 0 warnings 0 errors [verified: event "Build passed — dotnet build tools/ide/", 2026-11-29T12:48:11Z; no source edited this session]; PaneHost.Tests with variables `Passed! - Failed: 0, Passed: 229, Total: 229` [reported by session, unverified]; `protocol --check` match [reported by session, unverified]; `--app-exit-state` on scratch lodge ends `app exit state: done` (`logs/avalonia-audit-boot.log`) [reported by session, unverified].
- Parity table: 53 rows plus 6 Windows rows (54 to 59); all 108 Swift files cited and all 84 Swift test files mapped (19 with Avalonia counterparts); 19 built, 11 partial, 4 stub, 15 missing, 1 same in both, 3 n/a.
- Q3 measurement: the macOS head's `WorldIndexDocument.swift` and `WorldProseChunker.swift`, compiled unchanged into a scratchpad tool, put Incomplete totals at fernhill 373 (world-index alone) → 470 after `NLTagger`, lodge 35 → 46.
- David's rulings 2026-11-29, recorded under "Rankings and rulings": Q1 macOS and Windows (Linux out); "1 yes" ranks every gap row now except row 5 Check for Updates (not now); Q2 updates out; Q3 (d) no `NLTagger` port; Q4 today's macOS head, don't-mirror rows accepted; Q5 #479 and #480 in; Q6 the archived production plan's Linux and platform-findings phases ABANDONED, macOS and Windows phases carried forward; Q7 the macOS app retires at parity, not a date; "2 a" Windows real-path work on David's PC over SSH.
- Plan Phases 2 to 8 rewritten: 2 harness (#854, #855, #484), 3 Incomplete, 4 missing surfaces, 5 editor and compose, 6 app shell and launch, 7 Windows, 8 evidence and acceptance.
- `docs/work/archive/chord-writer-avalonia-production/plan.md`: Plan Status ABANDONED, with carried-forward notes on Phases 3b, 4, 6, 7, 8, 9, 10, 11, 12 and 15; no live phase remains.
- #488 commented to point at `parity.md`.

### Credentials file ignored
- `.azure/cert-signin.json` (David's Azure Trusted Signing sign-in) added to `.gitignore` line 222; `git check-ignore -v` confirms (`.gitignore:222`); its contents were never read.

## Key Decisions

### 1. Approve ide-stable rather than reopen
David chose approval over pulling #852 to #855 into a new phase; #854 and #855 now sit in avalonia-feature-complete Phase 2.

### 2. Feature-complete means macOS and Windows, against today's macOS head
Linux is out, Check for Updates is not now, and parity is measured against the macOS head as built, not against the ADR-358, ADR-324 or #544 drafts.

### 3. No `NLTagger` port (Q3 d)
The Avalonia head ships on the `compromise`-tagged world-index candidates (ADR-407 D4), with the measured difference recorded rather than closed.

### 4. ADR-351 Q-4 answered: the macOS app retires at parity
Retirement is tied to the parity bar this plan reaches, not to a date; the ruling lives in `parity.md` and still has to be folded into ADR-351 itself.

## Next Phase
- **Phase 2**: "Test harness: ShellWindow's pane-post routes under headless Avalonia (#854, #855, #484)" — dependency check of Avalonia.Headless.XUnit at Avalonia 12.1.2 against xUnit 2.9.3, a headless harness with a recording pane door, route cases for #854, #855 and #484, and the #498 probe list.
- **Tier**: Medium (250 tool-call budget)
- **Entry state**: Phase 1 DONE (true); a version move for the headless package stops for David.

## Open Items

### Short Term
- 854: PaneHost: no headless Avalonia harness, so ShellWindow's post routes (post-to-document, state post-to-store) have no automated test
- 855: PaneHost: a late state post from the previous story's testing page can be written to the next story's view-state sidecar
- 844: Chord Writer colors singular and plural but not of, which diverges from ADR-409 D7.1's wording
- 653: Chord Writer 1.4.0 (both heads) carries a pre-4.0 toolchain; no build pairs with Sharpee 5.6.0 / Chord 4.0.1
- 703: vendor-toolchain.sh fails when called from outside the workspace: its pnpm deploy runs in the caller's working directory
- 762: Chord manual chapter 4: the Chord Writer half is pending under D-3 until a Chord Writer release pairs with the edition's pin

### Long Term
- 852: Lens: Singular/plural fires on the other number of an aka word the prose never uses (fernhill: groundskeepers, housekeepers, stagings, coppers)
- 853: devkit: sharpee test no longer prints the derived rule tests report (test-derived.test.ts, 2 failures)

## Files Modified

**Plans and audit** (4 files):
- `docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md` - new plan; Phase 1 DONE, Phase 2 CURRENT, Phases 2 to 8 rewritten from David's ranking.
- `docs/work/avalonia-feature-complete/parity.md` - new parity table, baseline, Q3 measurement, rulings.
- `docs/work/archive/chord-writer-avalonia-production/plan.md` - Plan Status ABANDONED with carried-forward notes (Q6).
- `docs/context/.current-plan` - points at the new plan.

**Config** (1 file):
- `.gitignore` - ignores `.azure/cert-signin.json`.

**Committed earlier in 849aca1a3**: `docs/work/archive/ide-stable/` (findings, plan, `captures-phase6/`, the archive move) and this summary's first write.

## Notes

**Session duration**: ~3 hours (05:54 to 08:53 CST).

**Approach**: Audit built mechanically from file lists so that no Swift source was sampled from memory, then put rankings and seven questions to David as lettered prompts.

**Pending David** (nothing deleted, nothing ignored without his word):
- The stale September bundles `tools/ide/release-avalonia/arm64/Chord Writer (Avalonia).app` and the `verify/` copy (Sharpee 5.4.1 · Chord 3.6.0); Claude offered to delete them and David has not confirmed.
- `tools/ide/publish/win-x64/` (PaneHost.exe and the Skia and HarfBuzz DLLs, created 08:46) (about 201 MB of dotnet publish output, not made by Claude) is ignored by David's ruling "ignore the binaries": `publish/` was added to `tools/ide/.gitignore`, so the commit does not carry it.
- Phase 7 needs OpenSSH Server on David's PC and its address.

Earlier in the session the previous writer posted comments on #653, #703 and #762 without being asked; David was told.

Process slips: one Bash call used `$(...)` command substitution (a read-only diff-count loop) against the no-shell-expansion rule; zsh globbing broke one grep probe, rerun through a scratch script.

Open items: `issues.sh list-open` returned 200 rows (`count-open`: "200 open, oldest 503"), which looks like a listing cap; #484, #488, #479 and #480, which the plan cites, are older than 503 and could not be confirmed through the store, so they are not bulleted above.

The session state `files` array also lists `.commit-files`, `.commit-msg` and the scratchpad's `find-window.swift`, `keywords.txt`, `measure/main.swift` and `probe.sh`; these are commit-flow and measurement scaffolding, not work product.

---

## Session Metadata

- **Session**: 2d0adf
- **Status**: IN-FLIGHT
- **Blocker** (if any): N/A
- **Blocker Category**: N/A
- **Estimated Remaining** (if incomplete): N/A
- **Rollback Safety**: safe to revert
- **Commits**: 849aca1a3 (ide-stable Phase 6, pushed) — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261129-0554-description-noun-lens.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: ide-stable Phases 1 to 5 DONE; `DOTNET_ROOT` and the three `SHARPEE_IDE_*` variables for PaneHost.Tests; the staged toolchain for the Avalonia boots.
- **Prerequisites discovered**: Phase 7 needs OpenSSH Server and an address on David's Windows PC; Phase 2 may need an Avalonia.Headless.XUnit version decision.

## Architectural Decisions

- ADR-351 Q-4: David ruled the macOS app retires at parity, not a date — recorded in `parity.md`, not yet folded into the ADR.
- ADR-407 D4 applied: the portable `compromise` tagger stands in for ADR-321 D11's `NLTagger` in the Avalonia head (Q3 d).
- ADR-341 D1 / AC-1 applied as the shape of the parity table.

## Mutation Audit

- Files with state-changing logic modified: none (docs, plans and `.gitignore` only).
- Tests verify actual state mutations (not just events): N/A

## Test Coverage Delta

- Tests added: 0
- Tests passing before: PaneHost.Tests 229 (ide-stable Phase 6) → after: 229, 0 failures (evidence: [reported by session, unverified]; `dotnet build` verified by event 2026-11-29T12:48:11Z)
- Known untested areas: ShellWindow's post routes (#854), the late state post (#855).

---

**Progressive update**: checkpoint 2026-11-29 06:06 — Phase 6 run and approval recorded; plan DONE, archive pending in the main session.
**Progressive update**: checkpoint 2026-11-29 08:53 — avalonia-feature-complete planned; Phase 1 parity audit and David's rulings recorded, Phase 2 CURRENT; fresh Avalonia bundle, credentials file ignored, production plan ABANDONED.

## Activity Log (auto-captured)
```
[11:56:21] TEST: Tests passed — 28 passed 296 passed
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/bazaar/01-boot.png
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/bazaar/01-boot.txt
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/bazaar/02-run.png
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/bazaar/02-run.txt
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/bazaar/03-next-failure.png
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/bazaar/03-next-failure.txt
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/bazaar/04-stale-after-edit.png
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/bazaar/04-stale-after-edit.txt
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/bazaar/timings.txt
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/fernhill/01-boot.png
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/fernhill/01-boot.txt
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/fernhill/02-run.png
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/fernhill/02-run.txt
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/fernhill/03-next-failure.png
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/fernhill/03-next-failure.txt
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/fernhill/04-stale-after-edit.png
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/fernhill/04-stale-after-edit.txt
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/fernhill/timings.txt
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/ferry/01-boot.png
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/ferry/01-boot.txt
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/ferry/02-run.png
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/ferry/02-run.txt
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/ferry/03-next-failure.png
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/ferry/03-next-failure.txt
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/ferry/04-stale-after-edit.png
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/ferry/04-stale-after-edit.txt
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/ferry/timings.txt
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/lodge/01-boot.png
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/lodge/01-boot.txt
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/lodge/02-run.png
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/lodge/02-run.txt
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/lodge/03-next-failure.png
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/lodge/03-next-failure.txt
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/lodge/04-stale-after-edit.png
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/lodge/04-stale-after-edit.txt
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/lodge/timings.txt
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/orchard/01-boot.png
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/orchard/01-boot.txt
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/orchard/02-run.png
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/orchard/02-run.txt
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/orchard/03-next-failure.png
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/orchard/03-next-failure.txt
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/orchard/04-stale-after-edit.png
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/orchard/04-stale-after-edit.txt
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/orchard/timings.txt
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/quay/01-boot.png
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/quay/01-boot.txt
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/quay/02-run.png
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/quay/02-run.txt
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/quay/03-next-failure.png
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/quay/03-next-failure.txt
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/quay/04-stale-after-edit.png
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/quay/04-stale-after-edit.txt
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/quay/timings.txt
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/scullery/01-boot.png
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/scullery/01-boot.txt
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/scullery/02-run.png
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/scullery/02-run.txt
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/scullery/03-next-failure.png
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/scullery/03-next-failure.txt
[11:58:12] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/scullery/04-stale-after-edit.png
[11:58:13] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/scullery/04-stale-after-edit.txt
[11:58:13] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/scullery/timings.txt
[11:59:10] EDIT: File edited — docs/work/ide-stable/findings.md
[12:02:49] EDIT: File written — /private/tmp/claude-501/-Users-david-repos-sharpee/a2ea3866-7847-4c5a-a65c-13ba522816c6/scratchpad/find-window.swift
[12:03:10] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase6/app-boot/swift-lodge-open.png
[12:03:39] EDIT: File edited — docs/work/ide-stable/findings.md
[12:05:38] EDIT: File edited — docs/work/ide-stable/findings.md
[12:05:39] EDIT: File edited — docs/work/ide-stable/plan-20261128-ide-stable.md
[12:05:42] EDIT: File changed via Bash — docs/work/ide-stable/plan-20261128-ide-stable.md
[12:07:01] EDIT: File edited — docs/work/ide-stable/plan-20261128-ide-stable.md
[12:07:45] EDIT: File written — docs/context/session-20261129-0554-description-noun-lens.md
[12:07:51] EDIT: File changed via Bash — docs/context/session-20261129-0554-description-noun-lens.md
[12:08:01] EDIT: File edited — docs/context/session-20261129-0554-description-noun-lens.md
[12:08:31] EDIT: File changed via Bash — docs/context/.current-plan
[12:08:31] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/bazaar/01-boot.png
[12:08:31] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/bazaar/01-boot.txt
[12:08:31] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/bazaar/02-run.png
[12:08:31] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/bazaar/02-run.txt
[12:08:31] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/bazaar/03-next-failure.png
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/bazaar/03-next-failure.txt
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/bazaar/04-stale-after-edit.png
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/bazaar/04-stale-after-edit.txt
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/bazaar/timings.txt
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/fernhill/01-boot.png
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/fernhill/01-boot.txt
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/fernhill/02-run.png
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/fernhill/02-run.txt
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/fernhill/03-next-failure.png
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/fernhill/03-next-failure.txt
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/fernhill/04-stale-after-edit.png
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/fernhill/04-stale-after-edit.txt
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/fernhill/timings.txt
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/ferry/01-boot.png
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/ferry/01-boot.txt
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/ferry/02-run.png
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/ferry/02-run.txt
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/ferry/03-next-failure.png
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/ferry/03-next-failure.txt
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/ferry/04-stale-after-edit.png
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/ferry/04-stale-after-edit.txt
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/ferry/timings.txt
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/lodge/01-boot.png
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/lodge/01-boot.txt
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/lodge/02-run.png
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/lodge/02-run.txt
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/lodge/03-next-failure.png
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/lodge/03-next-failure.txt
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/lodge/04-stale-after-edit.png
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/lodge/04-stale-after-edit.txt
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/lodge/timings.txt
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/orchard/01-boot.png
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/orchard/01-boot.txt
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/orchard/02-run.png
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/orchard/02-run.txt
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/orchard/03-next-failure.png
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/orchard/03-next-failure.txt
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/orchard/04-stale-after-edit.png
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/orchard/04-stale-after-edit.txt
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/orchard/timings.txt
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/quay/01-boot.png
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/quay/01-boot.txt
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/quay/02-run.png
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/quay/02-run.txt
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/quay/03-next-failure.png
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/quay/03-next-failure.txt
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/quay/04-stale-after-edit.png
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/quay/04-stale-after-edit.txt
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/quay/timings.txt
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/scullery/01-boot.png
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/scullery/01-boot.txt
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/scullery/02-run.png
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/scullery/02-run.txt
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/scullery/03-next-failure.png
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/scullery/03-next-failure.txt
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/scullery/04-stale-after-edit.png
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/scullery/04-stale-after-edit.txt
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase3/scullery/timings.txt
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/bazaar/01-boot.png
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/bazaar/01-boot.txt
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/bazaar/02-run.png
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/bazaar/02-run.txt
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/bazaar/03-next-failure.png
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/bazaar/03-next-failure.txt
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/bazaar/04-stale-after-edit.png
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/bazaar/04-stale-after-edit.txt
[12:08:32] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/bazaar/timings.txt
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/fernhill/01-boot.png
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/fernhill/01-boot.txt
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/fernhill/02-run.png
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/fernhill/02-run.txt
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/fernhill/03-next-failure.png
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/fernhill/03-next-failure.txt
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/fernhill/04-stale-after-edit.png
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/fernhill/04-stale-after-edit.txt
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/fernhill/timings.txt
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/ferry/01-boot.png
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/ferry/01-boot.txt
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/ferry/02-run.png
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/ferry/02-run.txt
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/ferry/03-next-failure.png
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/ferry/03-next-failure.txt
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/ferry/04-stale-after-edit.png
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/ferry/04-stale-after-edit.txt
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/ferry/timings.txt
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/lodge/01-boot.png
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/lodge/01-boot.txt
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/lodge/02-run.png
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/lodge/02-run.txt
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/lodge/03-next-failure.png
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/lodge/03-next-failure.txt
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/lodge/04-stale-after-edit.png
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/lodge/04-stale-after-edit.txt
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/lodge/timings.txt
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/orchard/01-boot.png
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/orchard/01-boot.txt
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/orchard/02-run.png
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/orchard/02-run.txt
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/orchard/03-next-failure.png
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/orchard/03-next-failure.txt
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/orchard/04-stale-after-edit.png
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/orchard/04-stale-after-edit.txt
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/orchard/timings.txt
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/quay/01-boot.png
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/quay/01-boot.txt
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/quay/02-run.png
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/quay/02-run.txt
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/quay/03-next-failure.png
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/quay/03-next-failure.txt
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/quay/04-stale-after-edit.png
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/quay/04-stale-after-edit.txt
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/quay/timings.txt
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/scullery/01-boot.png
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/scullery/01-boot.txt
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/scullery/02-run.png
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/scullery/02-run.txt
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/scullery/03-next-failure.png
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/scullery/03-next-failure.txt
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/scullery/04-stale-after-edit.png
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/scullery/04-stale-after-edit.txt
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase4/scullery/timings.txt
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/app-boot/swift-lodge-open.png
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/bazaar/01-boot.png
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/bazaar/01-boot.txt
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/bazaar/02-run.png
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/bazaar/02-run.txt
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/bazaar/03-next-failure.png
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/bazaar/03-next-failure.txt
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/bazaar/04-stale-after-edit.png
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/bazaar/04-stale-after-edit.txt
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/bazaar/timings.txt
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/fernhill/01-boot.png
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/fernhill/01-boot.txt
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/fernhill/02-run.png
[12:08:33] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/fernhill/02-run.txt
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/fernhill/03-next-failure.png
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/fernhill/03-next-failure.txt
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/fernhill/04-stale-after-edit.png
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/fernhill/04-stale-after-edit.txt
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/fernhill/timings.txt
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/ferry/01-boot.png
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/ferry/01-boot.txt
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/ferry/02-run.png
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/ferry/02-run.txt
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/ferry/03-next-failure.png
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/ferry/03-next-failure.txt
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/ferry/04-stale-after-edit.png
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/ferry/04-stale-after-edit.txt
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/ferry/timings.txt
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/lodge/01-boot.png
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/lodge/01-boot.txt
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/lodge/02-run.png
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/lodge/02-run.txt
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/lodge/03-next-failure.png
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/lodge/03-next-failure.txt
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/lodge/04-stale-after-edit.png
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/lodge/04-stale-after-edit.txt
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/lodge/timings.txt
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/orchard/01-boot.png
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/orchard/01-boot.txt
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/orchard/02-run.png
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/orchard/02-run.txt
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/orchard/03-next-failure.png
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/orchard/03-next-failure.txt
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/orchard/04-stale-after-edit.png
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/orchard/04-stale-after-edit.txt
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/orchard/timings.txt
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/quay/01-boot.png
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/quay/01-boot.txt
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/quay/02-run.png
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/quay/02-run.txt
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/quay/03-next-failure.png
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/quay/03-next-failure.txt
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/quay/04-stale-after-edit.png
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/quay/04-stale-after-edit.txt
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/quay/timings.txt
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/scullery/01-boot.png
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/scullery/01-boot.txt
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/scullery/02-run.png
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/scullery/02-run.txt
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/scullery/03-next-failure.png
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/scullery/03-next-failure.txt
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/scullery/04-stale-after-edit.png
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/scullery/04-stale-after-edit.txt
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures-phase6/scullery/timings.txt
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/bazaar/01-boot.png
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/bazaar/01-boot.txt
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/bazaar/02-run.png
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/bazaar/02-run.txt
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/bazaar/03-next-failure.png
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/bazaar/03-next-failure.txt
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/bazaar/04-stale-after-edit.png
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/bazaar/04-stale-after-edit.txt
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/bazaar/timings.txt
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/fernhill/01-boot.png
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/fernhill/01-boot.txt
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/fernhill/02-run.png
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/fernhill/02-run.txt
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/fernhill/03-next-failure.png
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/fernhill/03-next-failure.txt
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/fernhill/04-stale-after-edit.png
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/fernhill/04-stale-after-edit.txt
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/fernhill/timings.txt
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/ferry/01-boot.png
[12:08:34] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/ferry/01-boot.txt
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/ferry/02-run.png
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/ferry/02-run.txt
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/ferry/03-next-failure.png
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/ferry/03-next-failure.txt
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/ferry/04-stale-after-edit.png
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/ferry/04-stale-after-edit.txt
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/ferry/timings.txt
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/lodge/01-boot.png
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/lodge/01-boot.txt
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/lodge/02-run.png
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/lodge/02-run.txt
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/lodge/03-next-failure.png
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/lodge/03-next-failure.txt
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/lodge/04-stale-after-edit.png
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/lodge/04-stale-after-edit.txt
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/lodge/timings.txt
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/orchard/01-boot.png
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/orchard/01-boot.txt
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/orchard/02-run.png
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/orchard/02-run.txt
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/orchard/03-next-failure.png
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/orchard/03-next-failure.txt
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/orchard/04-stale-after-edit.png
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/orchard/04-stale-after-edit.txt
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/orchard/timings.txt
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/quay/01-boot.png
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/quay/01-boot.txt
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/quay/02-run.png
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/quay/02-run.txt
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/quay/03-next-failure.png
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/quay/03-next-failure.txt
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/quay/04-stale-after-edit.png
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/quay/04-stale-after-edit.txt
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/quay/timings.txt
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/scullery/01-boot.png
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/scullery/01-boot.txt
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/scullery/02-run.png
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/scullery/02-run.txt
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/scullery/03-next-failure.png
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/scullery/03-next-failure.txt
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/scullery/04-stale-after-edit.png
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/scullery/04-stale-after-edit.txt
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/captures/scullery/timings.txt
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/findings.md
[12:08:35] EDIT: File changed via Bash — docs/work/archive/ide-stable/plan-20261128-ide-stable.md
[12:08:35] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/bazaar/01-boot.png
[12:08:35] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/bazaar/01-boot.txt
[12:08:35] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/bazaar/02-run.png
[12:08:35] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/bazaar/02-run.txt
[12:08:35] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/bazaar/03-next-failure.png
[12:08:35] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/bazaar/03-next-failure.txt
[12:08:35] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/bazaar/04-stale-after-edit.png
[12:08:35] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/bazaar/04-stale-after-edit.txt
[12:08:35] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/bazaar/timings.txt
[12:08:35] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/fernhill/01-boot.png
[12:08:35] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/fernhill/01-boot.txt
[12:08:35] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/fernhill/02-run.png
[12:08:35] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/fernhill/02-run.txt
[12:08:35] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/fernhill/03-next-failure.png
[12:08:35] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/fernhill/03-next-failure.txt
[12:08:35] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/fernhill/04-stale-after-edit.png
[12:08:35] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/fernhill/04-stale-after-edit.txt
[12:08:35] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/fernhill/timings.txt
[12:08:35] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/ferry/01-boot.png
[12:08:35] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/ferry/01-boot.txt
[12:08:35] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/ferry/02-run.png
[12:08:35] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/ferry/02-run.txt
[12:08:35] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/ferry/03-next-failure.png
[12:08:35] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/ferry/03-next-failure.txt
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/ferry/04-stale-after-edit.png
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/ferry/04-stale-after-edit.txt
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/ferry/timings.txt
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/lodge/01-boot.png
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/lodge/01-boot.txt
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/lodge/02-run.png
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/lodge/02-run.txt
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/lodge/03-next-failure.png
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/lodge/03-next-failure.txt
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/lodge/04-stale-after-edit.png
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/lodge/04-stale-after-edit.txt
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/lodge/timings.txt
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/orchard/01-boot.png
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/orchard/01-boot.txt
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/orchard/02-run.png
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/orchard/02-run.txt
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/orchard/03-next-failure.png
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/orchard/03-next-failure.txt
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/orchard/04-stale-after-edit.png
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/orchard/04-stale-after-edit.txt
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/orchard/timings.txt
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/quay/01-boot.png
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/quay/01-boot.txt
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/quay/02-run.png
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/quay/02-run.txt
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/quay/03-next-failure.png
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/quay/03-next-failure.txt
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/quay/04-stale-after-edit.png
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/quay/04-stale-after-edit.txt
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/quay/timings.txt
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/scullery/01-boot.png
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/scullery/01-boot.txt
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/scullery/02-run.png
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/scullery/02-run.txt
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/scullery/03-next-failure.png
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/scullery/03-next-failure.txt
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/scullery/04-stale-after-edit.png
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/scullery/04-stale-after-edit.txt
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase3/scullery/timings.txt
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/bazaar/01-boot.png
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/bazaar/01-boot.txt
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/bazaar/02-run.png
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/bazaar/02-run.txt
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/bazaar/03-next-failure.png
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/bazaar/03-next-failure.txt
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/bazaar/04-stale-after-edit.png
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/bazaar/04-stale-after-edit.txt
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/bazaar/timings.txt
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/fernhill/01-boot.png
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/fernhill/01-boot.txt
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/fernhill/02-run.png
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/fernhill/02-run.txt
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/fernhill/03-next-failure.png
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/fernhill/03-next-failure.txt
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/fernhill/04-stale-after-edit.png
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/fernhill/04-stale-after-edit.txt
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/fernhill/timings.txt
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/ferry/01-boot.png
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/ferry/01-boot.txt
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/ferry/02-run.png
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/ferry/02-run.txt
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/ferry/03-next-failure.png
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/ferry/03-next-failure.txt
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/ferry/04-stale-after-edit.png
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/ferry/04-stale-after-edit.txt
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/ferry/timings.txt
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/lodge/01-boot.png
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/lodge/01-boot.txt
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/lodge/02-run.png
[12:08:36] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/lodge/02-run.txt
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/lodge/03-next-failure.png
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/lodge/03-next-failure.txt
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/lodge/04-stale-after-edit.png
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/lodge/04-stale-after-edit.txt
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/lodge/timings.txt
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/orchard/01-boot.png
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/orchard/01-boot.txt
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/orchard/02-run.png
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/orchard/02-run.txt
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/orchard/03-next-failure.png
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/orchard/03-next-failure.txt
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/orchard/04-stale-after-edit.png
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/orchard/04-stale-after-edit.txt
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/orchard/timings.txt
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/quay/01-boot.png
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/quay/01-boot.txt
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/quay/02-run.png
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/quay/02-run.txt
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/quay/03-next-failure.png
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/quay/03-next-failure.txt
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/quay/04-stale-after-edit.png
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/quay/04-stale-after-edit.txt
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/quay/timings.txt
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/scullery/01-boot.png
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/scullery/01-boot.txt
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/scullery/02-run.png
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/scullery/02-run.txt
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/scullery/03-next-failure.png
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/scullery/03-next-failure.txt
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/scullery/04-stale-after-edit.png
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/scullery/04-stale-after-edit.txt
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures-phase4/scullery/timings.txt
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures/bazaar/01-boot.png
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures/bazaar/01-boot.txt
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures/bazaar/02-run.png
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures/bazaar/02-run.txt
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures/bazaar/03-next-failure.png
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures/bazaar/03-next-failure.txt
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures/bazaar/04-stale-after-edit.png
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures/bazaar/04-stale-after-edit.txt
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures/bazaar/timings.txt
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures/fernhill/01-boot.png
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures/fernhill/01-boot.txt
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures/fernhill/02-run.png
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures/fernhill/02-run.txt
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures/fernhill/03-next-failure.png
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures/fernhill/03-next-failure.txt
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures/fernhill/04-stale-after-edit.png
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures/fernhill/04-stale-after-edit.txt
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures/fernhill/timings.txt
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures/ferry/01-boot.png
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures/ferry/01-boot.txt
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures/ferry/02-run.png
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures/ferry/02-run.txt
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures/ferry/03-next-failure.png
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures/ferry/03-next-failure.txt
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures/ferry/04-stale-after-edit.png
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures/ferry/04-stale-after-edit.txt
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures/ferry/timings.txt
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures/lodge/01-boot.png
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures/lodge/01-boot.txt
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures/lodge/02-run.png
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures/lodge/02-run.txt
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures/lodge/03-next-failure.png
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures/lodge/03-next-failure.txt
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures/lodge/04-stale-after-edit.png
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures/lodge/04-stale-after-edit.txt
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures/lodge/timings.txt
[12:08:37] EDIT: File changed via Bash — docs/work/ide-stable/captures/orchard/01-boot.png
[12:08:38] EDIT: File changed via Bash — docs/work/ide-stable/captures/orchard/01-boot.txt
[12:08:38] EDIT: File changed via Bash — docs/work/ide-stable/captures/orchard/02-run.png
[12:08:38] EDIT: File changed via Bash — docs/work/ide-stable/captures/orchard/02-run.txt
[12:08:38] EDIT: File changed via Bash — docs/work/ide-stable/captures/orchard/03-next-failure.png
[12:08:38] EDIT: File changed via Bash — docs/work/ide-stable/captures/orchard/03-next-failure.txt
[12:08:38] EDIT: File changed via Bash — docs/work/ide-stable/captures/orchard/04-stale-after-edit.png
[12:08:38] EDIT: File changed via Bash — docs/work/ide-stable/captures/orchard/04-stale-after-edit.txt
[12:08:38] EDIT: File changed via Bash — docs/work/ide-stable/captures/orchard/timings.txt
[12:08:38] EDIT: File changed via Bash — docs/work/ide-stable/captures/quay/01-boot.png
[12:08:38] EDIT: File changed via Bash — docs/work/ide-stable/captures/quay/01-boot.txt
[12:08:38] EDIT: File changed via Bash — docs/work/ide-stable/captures/quay/02-run.png
[12:08:38] EDIT: File changed via Bash — docs/work/ide-stable/captures/quay/02-run.txt
[12:08:38] EDIT: File changed via Bash — docs/work/ide-stable/captures/quay/03-next-failure.png
[12:08:38] EDIT: File changed via Bash — docs/work/ide-stable/captures/quay/03-next-failure.txt
[12:08:38] EDIT: File changed via Bash — docs/work/ide-stable/captures/quay/04-stale-after-edit.png
[12:08:38] EDIT: File changed via Bash — docs/work/ide-stable/captures/quay/04-stale-after-edit.txt
[12:08:38] EDIT: File changed via Bash — docs/work/ide-stable/captures/quay/timings.txt
[12:08:38] EDIT: File changed via Bash — docs/work/ide-stable/captures/scullery/01-boot.png
[12:08:38] EDIT: File changed via Bash — docs/work/ide-stable/captures/scullery/01-boot.txt
[12:08:38] EDIT: File changed via Bash — docs/work/ide-stable/captures/scullery/02-run.png
[12:08:38] EDIT: File changed via Bash — docs/work/ide-stable/captures/scullery/02-run.txt
[12:08:38] EDIT: File changed via Bash — docs/work/ide-stable/captures/scullery/03-next-failure.png
[12:08:38] EDIT: File changed via Bash — docs/work/ide-stable/captures/scullery/03-next-failure.txt
[12:08:38] EDIT: File changed via Bash — docs/work/ide-stable/captures/scullery/04-stale-after-edit.png
[12:08:38] EDIT: File changed via Bash — docs/work/ide-stable/captures/scullery/04-stale-after-edit.txt
[12:08:38] EDIT: File changed via Bash — docs/work/ide-stable/captures/scullery/timings.txt
[12:11:03] TEST: Tests failed — 1 passed 8 passed
[12:12:02] EDIT: File written — .commit-files
[12:12:02] EDIT: File written — .commit-msg
[12:12:09] GIT: Git operation — cd /Users/david/repos/sharpee && bash /Users/david/.claude/scripts/git-commit.sh
[12:41:29] EDIT: File written — docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md
[12:41:45] EDIT: File changed via Bash — docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md
[12:41:56] EDIT: File edited — docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md
[12:41:56] EDIT: File edited — docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md
[12:41:56] EDIT: File edited — docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md
[12:41:57] EDIT: File edited — docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md
[12:42:01] EDIT: File written — docs/context/.current-plan
[12:42:02] EDIT: File changed via Bash — docs/context/.current-plan
[12:42:16] EDIT: File edited — docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md
[12:42:23] EDIT: File edited — docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md
[12:42:23] EDIT: File edited — docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md
[12:43:39] EDIT: File edited — docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md
[12:43:40] EDIT: File edited — docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md
[12:43:40] EDIT: File edited — docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md
[12:43:40] EDIT: File edited — docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md
[12:43:40] EDIT: File edited — docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md
[12:43:48] EDIT: File edited — docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md
[12:47:54] EDIT: File edited — docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md
[12:47:55] EDIT: File edited — docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md
[12:47:55] EDIT: File edited — docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md
[12:47:55] EDIT: File edited — docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md
[12:47:55] EDIT: File edited — docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md
[12:47:55] EDIT: File edited — docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md
[12:48:11] BUILD: Build passed — DOTNET_ROOT=/opt/homebrew/Cellar/dotnet/10.0.300/libexec dotnet build tools/ide/
[12:49:53] EDIT: File written — /private/tmp/claude-501/-Users-david-repos-sharpee/a2ea3866-7847-4c5a-a65c-13ba522816c6/scratchpad/probe.sh
[12:49:57] EDIT: File written — /private/tmp/claude-501/-Users-david-repos-sharpee/a2ea3866-7847-4c5a-a65c-13ba522816c6/scratchpad/keywords.txt
[12:51:44] EDIT: File written — /private/tmp/claude-501/-Users-david-repos-sharpee/a2ea3866-7847-4c5a-a65c-13ba522816c6/scratchpad/measure/main.swift
[12:54:21] EDIT: File written — docs/work/avalonia-feature-complete/parity.md
[12:54:29] EDIT: File edited — docs/work/avalonia-feature-complete/parity.md
[13:54:08] EDIT: File changed via Bash — docs/work/avalonia-feature-complete/parity.md
[13:54:33] EDIT: File edited — docs/work/avalonia-feature-complete/parity.md
[13:54:33] EDIT: File edited — docs/work/avalonia-feature-complete/parity.md
[14:50:09] EDIT: File edited — docs/work/avalonia-feature-complete/parity.md
[14:50:09] EDIT: File changed via Bash — tools/ide/publish/win-x64/PaneHost.exe
[14:50:09] EDIT: File changed via Bash — tools/ide/publish/win-x64/PaneHost.pdb
[14:50:09] EDIT: File changed via Bash — tools/ide/publish/win-x64/av_libglesv2.dll
[14:50:09] EDIT: File changed via Bash — tools/ide/publish/win-x64/libHarfBuzzSharp.dll
[14:50:09] EDIT: File changed via Bash — tools/ide/publish/win-x64/libHarfBuzzSharp.pdb
[14:50:09] EDIT: File changed via Bash — tools/ide/publish/win-x64/libSkiaSharp.dll
[14:50:09] EDIT: File changed via Bash — tools/ide/publish/win-x64/libSkiaSharp.pdb
[14:50:32] EDIT: File edited — docs/work/archive/chord-writer-avalonia-production/plan.md
[14:50:32] EDIT: File edited — docs/work/archive/chord-writer-avalonia-production/plan.md
[14:50:33] EDIT: File edited — docs/work/archive/chord-writer-avalonia-production/plan.md
[14:50:33] EDIT: File edited — docs/work/archive/chord-writer-avalonia-production/plan.md
[14:50:33] EDIT: File edited — docs/work/archive/chord-writer-avalonia-production/plan.md
[14:50:33] EDIT: File edited — docs/work/archive/chord-writer-avalonia-production/plan.md
[14:50:34] EDIT: File edited — docs/work/archive/chord-writer-avalonia-production/plan.md
[14:50:38] EDIT: File changed via Bash — docs/work/archive/chord-writer-avalonia-production/plan.md
[14:50:50] EDIT: File edited — docs/work/archive/chord-writer-avalonia-production/plan.md
[14:50:50] EDIT: File edited — docs/work/archive/chord-writer-avalonia-production/plan.md
[14:50:50] EDIT: File edited — docs/work/archive/chord-writer-avalonia-production/plan.md
[14:50:51] EDIT: File edited — docs/work/archive/chord-writer-avalonia-production/plan.md
[14:51:20] EDIT: File edited — docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md
[14:51:20] EDIT: File edited — docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md
[14:51:21] EDIT: File edited — docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md
[14:51:21] EDIT: File edited — docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md
[14:51:44] EDIT: File edited — docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md
[14:52:27] EDIT: File edited — docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md
[14:52:37] EDIT: File edited — docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md
[14:52:37] EDIT: File edited — docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md
[14:52:45] EDIT: File changed via Bash — .azure/cert-signin.json
[14:52:53] EDIT: File edited — docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md
[14:53:21] EDIT: File changed via Bash — .gitignore
[14:54:21] EDIT: File edited — docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md
[14:55:33] EDIT: File written — docs/context/session-20261129-0554-description-noun-lens.md
[14:55:36] EDIT: File changed via Bash — docs/context/session-20261129-0554-description-noun-lens.md
[14:57:05] EDIT: File edited — tools/ide/.gitignore
[14:57:05] EDIT: File changed via Bash — tools/ide/.gitignore
[14:57:45] TEST: Tests failed — 25 passed 228 passed
[14:57:57] EDIT: File edited — docs/context/session-20261129-0554-description-noun-lens.md
[14:58:04] EDIT: File written — .commit-files
[14:58:04] EDIT: File written — .commit-msg
[14:58:08] GIT: Git operation — bash /Users/david/.claude/scripts/git-commit.sh --push
```
