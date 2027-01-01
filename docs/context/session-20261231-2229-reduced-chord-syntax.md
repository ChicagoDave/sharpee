# Session Summary: 2026-12-31 - reduced-chord-syntax (started 22:29 CST)

## Goals
- Review the unapproved plan to build ADR-423, the reduced Chord syntax, and correct it.
- After David's approval, do Phase 1: the census, the check of each change against the code, the target grammar and the list of capabilities.

## Phase Context
- **Plan**: Build ADR-423, the reduced Chord syntax (`docs/work/reduced-chord-syntax/plan.md`), 17 phases
- **Phase executed**: Phase 1, "Census, the check of each change against the code, and the target grammar" (Large). DONE in the plan.
- **Tool calls used**: the state file reads 104 of 400, but its count may have started again when Phase 2 became current
- **Phase outcome**: Completed. Phase 2 is CURRENT (since 2027-01-01) and not started.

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
Each was run once on 2027-01-01, at `88a226f10`. The logs are in `logs/reduced-chord-syntax/`, which is not committed. This write read each result from its log.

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

## Key Decisions

### 1. The corrected grammar is a working copy (Ruling 1, answered by David)
It lives in the plan's folder, is used only during the build, and is archived with the plan. Each phase copies its part into `packages/chord/chord.ebnf`. The draft in the archive is unchanged.

### 2. The Secret Letter is not converted or used as a test (David)
It is listed with the files the plan leaves alone.

## Findings to carry forward
The detail is in `census.md`, sections 3 to 7.

- This plan settles 15 gaps, not 17. The other two (G5 and G17) belong to ADR-424, which this plan does not build.
- Change 20 (several exits in one direction) starts from ADR-378 D3's condition on an exit. A computed exit has one door for each direction, so two lines through two doors also need a change in world-model.
- Change 22 (a vehicle's arrival) needs stdlib, because a vehicle the player drives records no arrival.
- Phase 10 now also mends `when <vehicle> moves` (issue 1079). David was told and did not object.
- Issue 999 does not behave as filed for a clause that refuses: the trait on the second thing was asked all three times. Phase 7 checks the other kinds of clause before the issue is closed or corrected.
- ADR-220 is out of date about exits (issue 1019). What it should say waits for David.
- Some planted mistakes in the seeded stories and fixtures stop being mistakes under the new syntax. Each phase lists the ones it touches, and David says what happens to each.

## Next Phase
- **Phase 2**: "The conversion tool and the IR comparison". It writes `scripts/reduce-chord.mjs` and `scripts/check-capabilities.mjs` with their tests, and copies the examination's 48 stories to `capability-stories/`.
- **Tier**: Large (400 tool-call budget)
- **Entry state**: met. David answered Rulings 2 and 3 on 2027-01-01, after this summary was first written: "convert all except secret letter, keep the script, and commit". Choices of content in Fernhill, the Family Zoo mirrors and Wumpus are listed for David, and the conversion script stays in `scripts/`.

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

**Plan and its working files** (5 files):
- `docs/work/reduced-chord-syntax/plan.md` - corrected, approved, Phase 1 marked DONE
- `docs/work/reduced-chord-syntax/census.md` - new
- `docs/work/reduced-chord-syntax/capabilities.md` - new
- `docs/work/reduced-chord-syntax/reduced-chord.ebnf` - new
- `docs/work/reduced-chord-syntax/check-target.mjs` - new

**Decision record** (1 file):
- `docs/architecture/adrs/adr-423-the-reduced-chord-syntax.md` - the dated note

The state file also lists `stories/dungeo/src/version.ts`. The build changed its date stamp, and it was restored. `git status --short packages stories branch-stories test-stories tools` printed nothing at this write.

## Notes

**Session duration**: about 5 hours 20 minutes from start to this write, including a gap of several hours.

**Approach**: Each change was checked by reading the code. Where the code did not settle the question, a small story was played on the bundle.

**A mistake**: the first run of the testing-surface suite used a wrong command and found no tests. The documented command, `npx vitest run --root tools/ide/web/testing-surface`, was then run and 386 tests passed.

**Rulings**: 4 to 9 are also open. Ruling 4 is needed before Phase 4, 5 before Phase 11, 6 and 7 before Phase 12, and 8 and 9 before Phase 16.

**Issue 818**: it names five transcripts that fail every time and three that fail sometimes, in runs with no fixed seed. This session's figure is 10 failed tests at seed 42. The two counts measure different things.

---

## Session Metadata

- **Session**: d79eb4
- **Status**: IN-FLIGHT
- **Blocker**: N/A
- **Blocker Category**: N/A
- **Estimated Remaining**: N/A
- **Rollback Safety**: safe to revert
- **Commits**: none before this write — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261231-2229-reduced-chord-syntax.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: David's approval of the plan, his answer to Ruling 1, and the bundle built with `./repokit build dungeo`
- **Prerequisites discovered**: David's answers to Rulings 2 and 3, needed before Phase 2. Both were given before the commit

## Architectural Decisions

- ADR-423: a note was added that names the working grammar. The decision is unchanged.

## Mutation Audit

- Files with state-changing logic modified: none. `check-target.mjs` only reads files.
- Tests verify actual state mutations (not just events): N/A

## Test Coverage Delta

- Tests added: none in the suites. `check-target.mjs --self-test` has nine planted texts and judged none wrongly (rerun at this write, exit 0).
- Tests passing before and after: no code changed, so the baselines above stand for both.
- Known untested areas: the capability rows marked `to be written` have no story yet.

---

**Progressive update**: checkpoint 2027-01-01 03:51 — the plan reviewed, corrected and approved, and Phase 1 done
