# Session Summary: 2026-12-31 - reduced-chord-syntax (started 22:29 CST)

## Goals
- Review the unapproved plan to build ADR-423, the reduced Chord syntax, and correct it.
- After David's approval, do Phase 1: the census, the check of each change against the code, the target grammar and the list of capabilities.
- Do Phase 2: the conversion script, the comparison of compiled stories, and the capability stories with their check.

## Phase Context
- **Plan**: Build ADR-423, the reduced Chord syntax (`docs/work/reduced-chord-syntax/plan.md`), 17 phases
- **Phases executed**: Phase 1, "Census, the check of each change against the code, and the target grammar" (Large), and Phase 2, "The conversion tool and the IR comparison" (Large). Both are DONE in the plan.
- **Tool calls used**: 153 of 400 in the state file at this write
- **Phase outcome**: Both completed. Phase 3 is CURRENT (since 2027-01-01) and not started. The flip of Phase 2 reported no out-of-scope changes.

## Completed

### The plan reviewed, corrected and approved
- The review found five corrections the plan required, and several smaller ones. David asked for all of them, including splitting Phase 5 in two. Phase 5 is now "Each reason is a clause of its own" and Phase 6 is "A story's own action has default responses". The later phases were renumbered.
- The Secret Letter is out of the plan. David: "secret letter is not a complete story and not a testable line". Recorded under Ruling 2.
- David approved the plan ("approve", then "proceed" on 2027-01-01).

### Phase 1
- `census.md`: the old forms counted, the baselines, each change checked against the code, the files that do not compile, and what each open issue the plan meets does today.
- `capabilities.md`: 327 rows, 257 in part 1 (this plan) and 70 in part 2 (the gaps, a later plan).
- `reduced-chord.ebnf`: the target grammar, 231 productions, no defect found by the grammar reader.
- `check-target.mjs`: reads the examples of ADR-423 and the examination with the target grammar, and refuses a clause on asking or telling that does not say what it is about. The grammar's notation cannot say that rule.
- A dated note on ADR-423 names the working grammar.

### Baselines
Each was run once on 2027-01-01, at `88a226f10`, before Phase 1 was committed. The logs are in `logs/reduced-chord-syntax/`, which is not committed. The results were read from the logs.

| Suite | Result | Log written |
|---|---|---|
| `test:ci` | 74 of 74 tasks, 71 of them from turbo's cache | 03:38 |
| `pnpm test:scripts` | 201 tests passed | 03:39 |
| Testing surface | 386 tests passed | 03:40 |
| PaneHost.Tests | 1,439 tests passed | 03:49 |
| Dungeo chain | 949 tests passed | 03:37 |
| Dungeo unit transcripts, seed 42 | 1,715 of 1,737 passed, 10 failed, 10 expected failures, 2 skipped, 2 transcripts in error | 03:37 |
| The eight test stories with a tree | all passed | 03:37 |
| The four `./repokit` checks | all passed | 03:37 |

Later phases compare the Dungeo unit transcripts with these numbers, not with a clean run.

### Phase 2
- `scripts/reduce-chord.mjs` has four commands. `ir` compiles every Chord file in the set and writes the result without source positions. `compare` lists what differs between two such sets. `rewrite` applies a named rewrite, and writes only when given `--write`. `census` counts the old forms.
- Its first rewrite takes out `end` lines. The dry run, repeated at this write, finds 4,752 in the 351 files the census counted, which is the census's number. With the capability stories it finds 8,584 in 471 files, and it leaves 34 places for a person (33 in tests, one in the guide). Nothing has been rewritten yet.
- `capability-stories/` holds the examination's 48 stories, copied from the archive with their test trees: 13,133 cards. Their personal content is all invented by the examination, and nothing private is in them. 150 claims were added, and the cards were pinned through branch-tester's canonical writer [reported by session, unverified].
- `scripts/check-capabilities.mjs` plays those stories and checks each row of `capabilities.md` that is due. The "Shown by" column is filled for the 199 rows of 4.5.0: 186 name a card and 13 name a package test. The other 128 rows are not due yet.
- The check was run twice, the second time with a log (`logs/reduced-chord-syntax/phase-2-check-capabilities.log`): 199 rows passed, and all 13,133 cards passed. The second run also reports C38 as having no card. Phase 3 became CURRENT between the two, and it writes that card.
- `pnpm test:scripts`: 230 tests in 29 files passed (event log, 2027-01-01 04:09:40; `phase-2-test-scripts.log`). Phase 1 had 201 in 27.
- What Phase 3 compares with is in `logs/reduced-chord-syntax/ir-before-phase-3/`: 395 compiled files, written at 04:10 and not committed. `node scripts/reduce-chord.mjs ir <directory>` makes it again, but only before Phase 3 changes the compiler or the stories.

## Key Decisions

### 1. The corrected grammar is a working copy (Ruling 1, answered by David)
It lives in the plan's folder, is used only during the build, and is archived with the plan. Each phase copies its part into `packages/chord/chord.ebnf`. The draft in the archive is unchanged.

### 2. The Secret Letter is not converted or used as a test (David)
It is listed with the files the plan leaves alone.

### 3. Every story but the Secret Letter is converted (Ruling 2)
David: "convert all except secret letter, keep the script, and commit". The session read this as option a of Ruling 2: choices of content in Fernhill, the Family Zoo and Wumpus are listed for David and not made by Claude. David was told of that reading and did not object.

### 4. The conversion script stays in `scripts/` (Ruling 3, answered by David)
Nothing reads it after the merge.

## Findings to carry forward
The detail is in `census.md`, sections 3 to 8.

- This plan settles 15 gaps, not 17. The other two (G5 and G17) belong to ADR-424, which this plan does not build.
- Change 20 (several exits in one direction) starts from ADR-378 D3's condition on an exit. A computed exit has one door for each direction, so two lines through two doors also need a change in world-model.
- Change 22 (a vehicle's arrival) needs stdlib, because a vehicle the player drives records no arrival.
- Phase 10 now also mends `when <vehicle> moves` (issue 1079). David was told and did not object.
- Issue 999 does not behave as filed for a clause that refuses: the trait on the second thing was asked all three times. Phase 7 checks the other kinds of clause before the issue is closed or corrected.
- ADR-220 is out of date about exits (issue 1019). What it should say waits for David.
- Some planted mistakes in the seeded stories and fixtures stop being mistakes under the new syntax. Each phase lists the ones it touches, and David says what happens to each.
- 89 derived rule tests fail in 26 of the capability stories before any change (the same log). These are the tests `./sharpee test` works out from a story's clauses. `check-capabilities.mjs` prints their number and does not fail on it. Later phases compare with 89.

## Next Phase
- **Phase 3**: "No block has an `end` line". A block ends where its indent does, a line with only `or` carries it on, and every `end` line is refused with a suggested correction.
- **Tier**: Large (400 tool-call budget)
- **Entry state**: not met. Phase 2 is DONE, but David has still to see the parser change and say to go on. The phase changes the parser in `packages/chord`, tests across the packages, devkit's template and Chord Ava. The fixtures that only test `end` lines are listed for David first, and each is rewritten or deleted on David's word.

## Open Items

Nothing was filed or closed this session, as instructed. The ids below are issues already open.

### Short Term
- 999: A trait on the second noun of a standard two-noun action is never asked (PUT X IN Y, THROW X AT Y)
- 1079: Chord: when <vehicle> moves and on arrival compile and never run
- 1022: chord: an exit through a door cannot take `while`: the condition is read as part of the door's name

### Long Term
- 1019: ADR-220 says the exit data model does not grow, and later records add to it
- 818: Dungeo unit transcripts: five fail on every run and three fail intermittently

## Files Modified

**Committed in `78aa5fe94`** (Phase 1, and this file's first write):
- `docs/work/reduced-chord-syntax/plan.md`, `census.md`, `capabilities.md`, `reduced-chord.ebnf` and `check-target.mjs`
- `docs/architecture/adrs/adr-423-the-reduced-chord-syntax.md` - the dated note

**Phase 2** (staged by the next commit):
- `scripts/reduce-chord.mjs` and `scripts/check-capabilities.mjs` - new
- `scripts/__tests__/reduce-chord.test.ts` and `scripts/__tests__/check-capabilities.test.ts` - new
- `capability-stories/` - new, 48 stories
- `docs/work/reduced-chord-syntax/capabilities.md` - the "Shown by" column for 4.5.0
- `docs/work/reduced-chord-syntax/census.md` - section 8
- `docs/work/reduced-chord-syntax/plan.md` - Phase 2 marked DONE, with its evidence

The new files were added with `git add -N`, which records their names and not their contents, so the commit has to add them in full. `git status --short packages stories branch-stories test-stories tools` printed nothing at this write.

## Notes

**Session duration**: about 5 hours 40 minutes from start to this write, including a gap of several hours.

**Approach**: Each change was checked by reading the code. Where the code did not settle the question, a small story was played on the bundle.

**A mistake**: the first run of the testing-surface suite used a wrong command and found no tests. The documented command, `npx vitest run --root tools/ide/web/testing-surface`, was then run and 386 tests passed.

**A test that failed**: one new test in `check-capabilities.test.ts` failed on its first run (event log, 04:02:13), because it planted a card with its keys out of order. Work stopped, David said to fix it, and it passed when run again (04:09:05).

**Rulings**: 4 to 9 are open. Ruling 4 is needed before Phase 4, 5 before Phase 11, 6 and 7 before Phase 12, and 8 and 9 before Phase 16.

**Issue 818**: it names five transcripts that fail every time and three that fail sometimes, in runs with no fixed seed. This session's figure is 10 failed tests at seed 42. The two counts measure different things.

---

## Session Metadata

- **Session**: d79eb4
- **Status**: IN-FLIGHT
- **Blocker**: N/A
- **Blocker Category**: N/A
- **Estimated Remaining**: N/A
- **Rollback Safety**: safe to revert
- **Commits**: 78aa5fe94 (Phase 1, not pushed) — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261231-2229-reduced-chord-syntax.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: David's approval of the plan, answers to Rulings 1, 2 and 3, and the bundle built with `./repokit build dungeo`
- **Prerequisites discovered**: David's word to start Phase 3

## Architectural Decisions

- ADR-423: a note was added that names the working grammar. The decision is unchanged.

## Mutation Audit

- Files with state-changing logic modified: `scripts/reduce-chord.mjs`, whose `rewrite --write` changes source files and whose `ir` writes files. `check-capabilities.mjs` only reads and plays stories.
- Tests verify actual state mutations (not just events): yes. Four tests added after the first write of this section run the script on a scratch repository and read the files back.
- The tests cover `rewrite` with `--write`, without it, within given paths, and for a rewrite that does not exist. The suite passes with 25 tests. The full script run of 230 was before these four.
- The event log has no record of a `mutation-verification` run on these scripts.

## Test Coverage Delta

- Tests added: 29, in two new files (21 for `reduce-chord`, 8 for `check-capabilities`)
- `pnpm test:scripts` passing before: 201, after: 230 (evidence: `phase-1-test-scripts.log` 03:39 and `phase-2-test-scripts.log` 04:09, both 2027-01-01)
- The other suites were not run again in Phase 2. Nothing under `packages/`, `stories/`, `branch-stories/`, `test-stories/` or `tools/` changed, so their baselines stand.
- Known untested areas: the 128 capability rows marked `to be written` have no story yet.

---

**Progressive update**: checkpoint 2027-01-01 03:51 — the plan reviewed, corrected and approved, and Phase 1 done

**Progressive update**: checkpoint 2027-01-01 04:11 — Rulings 2 and 3 answered, Phase 1 committed, and Phase 2 done
