# Session Summary: 2026-11-28 - description-noun-lens (CST)

## Goals
- David's objective: Chord Writer stable in both heads, with a Testing tab that works without its current confusion.
- Plan it (`docs/work/ide-stable/plan-20261128-ide-stable.md`), diagnose with evidence (Phase 1), have David rank the findings, and rewrite the later phases from his ranking.

## Phase Context
- **Plan**: Chord Writer reaches a stable state, with a Testing tab that works without its current confusion.
- **Phase executed**: Phase 1 — "Diagnose Chord Writer and the Testing tab, and have David rank the findings" (Large); now DONE, and Phase 2 is CURRENT (since 2026-11-28).
- **Tool calls used**: 195 for the session (state file at this terminal write; 159 at the checkpoint, against Phase 1's 400; the state now carries Phase 2's 250 budget).
- **Phase outcome**: Completed under budget, with step (d), the app boot, stopped partway (see the incident below).
- **Out-of-scope changes**: the flip printed `docs/work/thing-answers-both-numbers/plan-20261124-thing-answers-both-numbers.md` (the 18b Superseded-by stamp) and `stories/dungeo/src/version.ts` (the build stamp from `./repokit build dungeo`).

## Completed

### Plan supersession and the new plan
- Rule 18b: David chose "still live" for `thing-answers-both-numbers`; it carries `**Superseded by**: docs/work/ide-stable/plan-20261128-ide-stable.md` and its Phase 5 stays CURRENT.
- session-planner wrote the ide-stable plan and `.current-plan` now names it; David said "proceed".

### Phase 1: diagnosis (steps a to f)
- (a) The Chord pin reads 4.2.0 in both `tools/ide/SharpeeIDE/Compose/ChordVersionCheck.swift:106` and `packages/chord/src/version.ts:418`; no bump.
- (b) Baseline, one run each: SharpeeIDE scheme `Executed 641 tests, with 1 failure (0 unexpected) in 67.584 (67.742) seconds` [reported by session, unverified]; vitest `2 failed | 278 passed (280)` (event "Tests failed — 2 failed 278 passed", 2026-11-29T02:02:33Z); PaneHost.Tests `Failed: 8, Passed: 165, Total: 173` [reported by session, unverified — its event row at 2026-11-29T02:04:33Z is "status unverified"]. Every red is attributed: the scheme's one (scullery lens-offer line pin, 34 against 35) and vitest's two (`lens-real-path.test.ts`, `lens.test.ts`) are the outgoing plan's lens pins; PaneHost's 8 are env-gated by design.
- `./repokit build dungeo` passed (about 20:00 CST) [reported by session, unverified — no build event row]; devkit's dist had been older than its src.
- (c) New capture harness `tools/ide/SharpeeIDETests/TestingSurfaceDiagnosisTests.swift`: real WKWebView, committed surface bundle, real devkit CLI and sidecar, on scratch copies of seven test stories. Run with `TEST_RUNNER_SHARPEE_DIAGNOSIS_OUT` set it reported `Executed 7 tests, with 0 failures` [reported by session, unverified]; `ls docs/work/ide-stable/captures/` lists bazaar, fernhill, ferry, lodge, orchard, quay and scullery, each with `01-boot`, `02-run`, `03-next-failure`, `04-stale-after-edit` (PNG plus text) and `timings.txt`. It skips unless the variable is set, so the scheme count stays 641.
- (d) App boot stopped partway (incident below). It still produced finding T-1: the built app's Info.plist has no `CFBundleDocumentTypes`, so `open -a` on a `.story` reports "Chord Writer cannot open files of this type"; File › Open Project… is the only way in.
- (f) `docs/work/ide-stable/findings.md`: baseline, nine clarity findings (C-1 to C-9), five stability (T-1 to T-5), four suite health (S-1 to S-4), the other open IDE issues table, and four questions.

### David's rulings and ranking (2026-11-28, in findings.md)
- Q1 "both": both heads are in scope, so #586, #657, #662, #702 and #846 come in.
- Q2 "not important until the IDEs are stable": no Chord Writer release in this plan (#653, #703, #762 wait).
- Q3 "I will verify": David checks native menus and window chrome himself; Claude does not drive the desktop.
- Q4 "the missing examine descriptions is included", confirmed: the outgoing plan's lens step (the `singular-plural` kind, the card edit in `lens.ts`, the red lens pins) moves into ide-stable Phase 4.
- Ranking "agree": now C-1..C-9, T-1, T-2, T-3, S-2, S-3, S-4; later T-5 (#581); not now T-4, with #550 closed as not reproduced.

### Plan rewrite
- Phases 2 to 6 rewritten from the ranking: Phase 2 Stability (T-1 both heads, T-3/#782 bounded wait, T-2 David's checklist); Phase 3 small clarity fixes (C-1, C-2, C-3, C-6, C-8, C-9); Phase 4 Run column, lens and card redesign behind an approved mock (C-4, C-5, C-7, plus the lens step); Phase 5 suite health in both heads (S-2, S-3, S-4); Phase 6 David's approval.
- Phase 1 flipped DONE and Phase 2 advanced to CURRENT by the session through `plan-phase.sh`.

### Commit and push
- commit-remote's test gate stopped on 70 failing story-loader tests (event "Tests failed — 2 failed 212 passed 70 failed 1673 passed", 2026-11-29T02:25:13Z): `tests/docs-adr-327-spelling.test.ts` (68 of 338) and `tests/docs-adr-362-folds-load.test.ts` (2 of 4), the known reds that read `website/src` and wait on the outgoing plan's ADR-410 `website/src` migration; the other 57 of 58 turbo tasks passed [reported by session, unverified — the task count has no row of its own].
- David approved committing over them ("yes"); the session committed `db3c02d97` "docs(ide-stable): Phase 1 complete — …", whose message names the 70 reds and the approval, and pushed `73844423b..db3c02d97` to origin/description-noun-lens (git events 2026-11-29T02:26:49Z and 02:26:56Z).

## Key Decisions

### 1. The outgoing plan stays live, its lens step moves here
By David's 18b and Q4 rulings, `thing-answers-both-numbers` Phase 5 stays CURRENT for its ADR-410 migration, while its lens step lands in ide-stable Phase 4 beside C-5, which touches the same `lens.ts`.

### 2. Claude does not drive the desktop
During step (d) Claude drove the debug Chord Writer with System Events keystrokes, which landed in David's active Safari window; Claude stopped and terminated the debug app it had launched. By ruling 3 the native-chrome check is David's (T-2) and the Testing tab is covered by the capture harness only.

### 3. Diagnosis before any fix, and the harness stays out of the scheme's count
Nothing was fixed in Phase 1; the harness is env-gated so the baseline count is not moved by it.

## Next Phase
- **Phase 2**: "Stability: a story opens from Finder in both heads, and Lock… cannot hang the tab" — T-1 (`CFBundleDocumentTypes` in `tools/ide/project.yml` plus `application(_:open:)`, and the Avalonia file association, each with a test), T-3 (#782 reproduced through Lock… and the CLI, a bounded host wait in both heads, any claim-walk fix after a `packages/` discussion), T-2 (a checklist for David's own check).
- **Tier**: Medium (250 tool-call budget).
- **Entry state**: Phase 1 DONE, findings.md ranked, committed and pushed in `db3c02d97`; true now. Phase 2 is not started; first action is T-1 (#850), a `.story` opening from Finder in both heads.

## Open Items

### Short Term
- 850: Chord Writer cannot open a .story file from Finder, Open With, or open -a: no CFBundleDocumentTypes
- 782: sharpee claim hangs at or after a line's first put, and a claim whose verbs list put hangs sharpee test
- 809: Testing surface: the opening card's State and Event pickers and addOpeningCard's append branch have no test
- 846: PaneHost.Tests capability fixture outside the repo is still Chord 4.1.0 and needs singular/plural declarations at the next toolchain re-stage

### Long Term
- 662: Chord Writer seams with no automated check: the Avalonia editor bridge, Avalonia packaging, and the C# protocol round trip
- 586: Avalonia head: Testing tab view-state sidecar (ADR-357 D11 last-run restore)
- 657: Avalonia head reads the Story IR and the world index by hand-written key, with no version gate; its generated protocol types are used only by a test
- 702: package-avalonia.sh --no-sign yields a bundle that cannot launch on Apple silicon
- 581: IDE: TestRunnerTests.testCancelTerminatesAndKeepsDeliveredLines timed out at 30s in a full-suite run under load (recurrence after the 30s bump)

## Files Modified

**Plans** (3 files):
- `docs/work/ide-stable/plan-20261128-ide-stable.md` - new plan; Phase 1 DONE with its Demonstrated line, Phases 2 to 6 rewritten from the ranking.
- `docs/work/thing-answers-both-numbers/plan-20261124-thing-answers-both-numbers.md` - the 18b Superseded-by stamp.
- `docs/context/.current-plan` - repointed to the ide-stable plan.

**Diagnosis** (3 entries):
- `docs/work/ide-stable/findings.md` - baseline, findings, rulings, ranking.
- `docs/work/ide-stable/captures/` - 7 stories × 4 states (PNG + text) plus timings.
- `tools/ide/SharpeeIDETests/TestingSurfaceDiagnosisTests.swift` - the env-gated capture harness.

**Other** (2 files):
- `stories/dungeo/src/version.ts` - build stamp from `./repokit build dungeo`.
- `docs/context/session-20261128-2002-description-noun-lens.md` - this summary.

## Notes

**Session duration**: ~1 hour (19:36 to 20:32 CST).

**Approach**: Real-path capture over the committed bundle and the real CLI, one run per suite, every red attributed before anything is called a defect.

- GitHub #550 was closed as not reproduced, by David's "not now" ranking; fernhill boots in 0.5 s and runs in 1.8 s.
- This file's name stamp (2002) differs from the state file's `summaryPrefix` (20261128-1936); it is the file the session created, revised in place rather than duplicated.
- Stamp reasoning: Phase 1 is DONE with its Demonstrated line and everything attempted shipped, so the stamp is COMPLETE; it is qualified because the scheme, PaneHost and harness counts have no passing event row. The 70 red story-loader tests are not this session's work and do not hold the stamp back: they belong to the outgoing plan (`thing-answers-both-numbers`, Phase 5 still CURRENT, the ADR-410 `website/src` migration), and David approved committing over them.

---

## Session Metadata

- **Session**: e772e9
- **Status**: COMPLETE (unverified: the scheme's 641/1, PaneHost's 165/8, the harness's 7/0, the dungeo build, and the 57-of-58 turbo task count)
- **Blocker**: N/A
- **Blocker Category**: N/A
- **Estimated Remaining**: N/A
- **Rollback Safety**: safe to revert
- **Commits**: `db3c02d97` (pushed) — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261128-2002-description-noun-lens.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Chord pin at 4.2.0 in both places; a fresh `./repokit build dungeo` so the harness's devkit CLI was current.
- **Prerequisites discovered**: outside the repo a debug build resolves no `sharpee` unless `SHARPEE_VENDOR_TOOLCHAIN=1` (environment, not defect); the installed `/Applications/Chord Writer.app` carries a pre-4.0 toolchain (#653), deferred by ruling 2.

## Architectural Decisions

- No ADR written. Consulted for scope: ADR-185 (scratch story outside the repo), ADR-301 (committed surface bundle), ADR-341 (head parity), ADR-351 (draft; both heads by ruling 1), ADR-408 (lens never gates; vocabulary from branch-tester), ADR-409/410 (the outgoing plan's live migration).

## Mutation Audit

- Files with state-changing logic modified: none (only a test-side capture harness and docs).
- Tests verify actual state mutations (not just events): N/A

## Test Coverage Delta

- Tests added: 7 (`TestingSurfaceDiagnosisTests`, skipped unless `SHARPEE_DIAGNOSIS_OUT` is set).
- Tests passing before: scheme 640 of 641 → after: unchanged, since no production code changed and the harness is gated [reported by session, unverified]; vitest 278 of 280 (event 2026-11-29T02:02:33Z).
- Known untested areas: S-2 (#809), S-3 (#662), and the Finder open path (#850).
- Known reds outside this session's work: story-loader's 70 (`docs-adr-327-spelling`, `docs-adr-362-folds-load`), owned by the outgoing plan's `website/src` migration (event 2026-11-29T02:25:13Z).

---

**Progressive update**: checkpoint 2026-11-28 20:20 — Phase 1 closed with David's rulings and ranking, the plan's Phases 2 to 6 rewritten, the keystroke incident recorded, T-1 filed as #850 and #782 annotated.
**Progressive update**: session completed 2026-11-28 20:32 — db3c02d97 committed and pushed over the 70 known story-loader reds by David's approval; Status promoted from IN-FLIGHT; Phase 2 CURRENT and not started.
