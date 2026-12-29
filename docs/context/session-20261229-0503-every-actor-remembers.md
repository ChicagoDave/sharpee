# Session Summary: 2026-12-29 - every-actor-remembers (started 05:03 CST)

## Goals
- Start the Chord elegance test David asked for: 100 invented stories, each played to a win, with a log of where the language got in the way.
- Do Phases 1 to 3 of its plan and stop at the pilot review.

## Phase Context
- **Plan**: `docs/work/chord-elegance/plan.md`, 10 phases. David approved Phases 1 to 3 on 2026-12-29: "yes, approved, start on Phases 1 to 3".
- **Phases executed**: Phase 1, the tools, briefs and ledger (Large), DONE. Phase 2, the catalogue of 100 premises (Medium), DONE. Phase 3, the pilot (Large), still CURRENT.
- **Tool calls used**: 633 for the session, including the writer and reader agents, against 400 for Phase 3.
- **Phase outcome**: Phase 3 partially completed. The five stories and the review are written; David's ruling is outstanding.

## Completed

### The memory plan paused
- David paused `docs/work/every-actor-remembers/plan.md` at Phase 11 ("pause that"). It is stamped `Superseded by` the new plan, is still live, and Phase 11 is still CURRENT. `docs/context/.current-plan` names the new plan, whose Phase 10 hands the pointer back.

### Phase 1: tools, briefs and ledger
- `check-story.mjs`, `compile.mjs`, `write-tree.mjs`, `tally.mjs` and their tests are in `docs/work/chord-elegance/tools/`, with `README.md`, `writer-brief.md`, `reader-brief.md` and `ledger.md` beside that folder.

### Phase 2: the catalogue
- `catalogue.json` and `catalogue.md` hold 100 premises. The fourteen genres David named have at least five stories each. 94 stories are in the second person, 3 in the first and 3 in the third.

### Phase 3: the pilot, as far as it went
- Five stories were each written by one agent and read by another: Dinner at Harrow Lock (e007), The Silent Tomb (e013), The Doldrums (e023), The Last Tram to Elm Street (e028) and The Assay Office (e044).
- All five pass the checker: `check-story.mjs --batch pilot`, 5 passing, 0 failures, rerun for this summary at 06:35.
- The logs hold 211 problems and 35 things that read well: 58 wrong silently, 33 platform defects, 24 that cannot be said, 19 misleading messages, 68 said awkwardly, 9 with two ways to say one thing (`tallies/pilot.md`). Readers found 63 of the 246 entries.
- One story costs about 547,000 tokens and 23 agent-minutes, writer and reader together. At that rate the other 95 would take about 52 million tokens.

### Findings held for David, not filed
- `confirmed-failures.md` lists 18 repeated or serious failures, K1 to K18. K1 to K10 were reproduced by the main session in small stories of its own [reported by session, unverified].
- The worst is K9: a prose paragraph that starts with the lower-case word `end` hangs the compiler.
- A fault in the branch tester: a tree that forks from the opening card prints stale `phrase detail` text on later branches. The play-script reader now refuses such a script. The fault is recorded in the ledger's notes (e028, F47).
- No GitHub issue was filed for any of these. The plan has findings go to David first (Phase 10).

## Key Decisions

### 1. The memory plan waits behind the elegance test
David's ruling. Memory findings from the stories go back to the paused plan (D13), because its Phase 11 may still change those texts and messages.

### 2. A few stories in other persons, and the missing piece tabled
David: "we just need a few of the non-standard perspectives and if Chord hasn't raised all three, we table the missing pieces for now". Chord has no way to set the narrative person; that is ADR-243, tabled (D15).

### 3. The method changed during the pilot
- The compile log now covers imported files.
- A story may accept a generated rule test that fails only through its setup, under a log entry.
- Each writer has its own scratch directory, after two overwrote each other's files.
- The list of known gaps moved to `synthesis/`, after a reader opened it by mistake.
- Names taken from real people and sagas, and one plot that followed a real man's life, were replaced in the catalogue.

## Next Phase
- **Phase 3 (still CURRENT)**: David rules on `pilot-review.md`. The question was put to him and he answered with `/devarch:finalize`, so it is open. It covers:
  - the method and the catalogue;
  - the batch size (19 stories, ten writers at once; five at once is the most tried);
  - whether to run Batch A next with `confirmed-failures.md` given to the writers, then stop and see how many findings are new.
- **Then Phase 4**: "Batch A — nineteen stories", Large (400 tool calls).
- **Entry state for Phase 4**: David's ruling is recorded in the plan and Phase 3 is DONE.
- **Recommended**: David rules on the review, then Batch A runs.

## Open Items

### Short Term
- 1061: ADR-418 memory: three branches in story-loader have no test (paused plan)
- 1062: Chord: `must be remembered` added to a standard action by extend action compiles, and the action still refuses a thing out of sight (paused plan)

### Long Term
- 947: Chord: a story cannot declare its narrative viewpoint
- 996: An actor cannot be given sight of another place, or name a thing that is out of sight

## Files Modified

**New work folder** (`docs/work/chord-elegance/`):
- `plan.md`, `README.md`, `writer-brief.md`, `reader-brief.md`, `ledger.md` - the plan and the method
- `catalogue.json`, `catalogue.md` - the 100 premises
- `pilot-review.md`, `confirmed-failures.md`, `tallies/pilot.md`, `synthesis/known-gaps.md` - the pilot's results and the known gaps
- `tools/` - the checker, compile log, tree writer and tally, with tests and fixtures
- `corpus/` - the five pilot stories with their intent files, logs, puzzle lists, test trees and reader reports

**Plan records** (3 files):
- `docs/work/every-actor-remembers/plan.md` - the `Superseded by` line
- `docs/context/.current-plan` - names the new plan
- `docs/context/session-20261229-0428-every-actor-remembers.md` - the previous session's activity log, appended by the hook

## Notes

**Session duration**: about 1.5 hours

**Approach**: Writers record what they mean in plain English before reading any Chord, then write, compile and test the story. A second agent reads the result and adds what the writer missed.

**What the pilot does not show**: a story that passes can still have faults. In The Assay Office one mistake with the acid leaves the story impossible to win, and it was left in. First attempts were often written down late. The writers know interactive fiction and have read the primer, so newcomers' mistakes are not measured.

**Compile log**: compile 26 in e023's log is e044's text, copied in by accident. Ignore it and the diff after it.

---

## Session Metadata

- **Session**: f393d2
- **Status**: INCOMPLETE
- **Blocker**: Other: ruling — Phase 3 waits for David's ruling on the pilot review; no defect stops the work
- **Blocker Category**: Other: awaiting David's ruling
- **Estimated Remaining**: Phase 3 needs only the ruling. Phases 4 to 10 follow, about one session each if the batches stay as planned.
- **Rollback Safety**: safe to revert
- **Commits**: none before this write — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261229-0503-every-actor-remembers.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: a clean `./repokit build` [exit 0 reported by session, unverified; `dist/cli/sharpee.js` is dated 05:31 on 2026-12-29]; `./sharpee` at 5.8.4 with Chord 4.5.0
- **Prerequisites discovered**: a scratch directory for each writer when several run at once

## Architectural Decisions

- None this session. ADR-243 (narrative person in Chord) stays tabled.

## Mutation Audit

- Files with state-changing logic modified: none in `packages/` or `stories/`
- Tests verify actual state mutations (not just events): N/A

## Test Coverage Delta

- Tests added: 39, all for the new tools
- Tests passing before: 0 → after: 39 (evidence: `node --test docs/work/chord-elegance/tools/*.test.mjs`, 39 pass, 0 fail, 2026-12-29 06:35, after the last edit to the tools at 06:25)
- Known untested areas: ten writers running at once; the platform suites were not run, as no package source changed

---

**Progressive update**: session completed 2026-12-29 06:37 — Phases 1 and 2 done; the Phase 3 pilot is written and waits for David's ruling
