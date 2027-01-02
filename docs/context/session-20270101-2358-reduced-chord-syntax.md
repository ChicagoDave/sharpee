# Session Summary: 2027-01-01 - reduced-chord-syntax (started 23:58 CST)

## Goals
- Prepare the Phase 8 proposal for David: the forms, and how a thing keeps several state groups.
- After his go, build Phase 8, "Conditions and states".

## Phase Context
- **Plan**: Build ADR-423, the reduced Chord syntax (`docs/work/reduced-chord-syntax/plan.md`), 17 phases
- **Phase executed**: Phase 8, "Conditions and states" (Large)
- **Tool calls used**: about 205 of 400 when the phase closed
- **Phase outcome**: Completed under budget. Phase 8 is DONE and Phase 9 is CURRENT.
- **Out-of-scope changes** (the paths the flip printed, as the main session passed them on):
  - `docs/work/reduced-chord-syntax/forms-phase-8.md`
  - `packages/sharpee/docs/genai-api/index.md`, `plugins.md` and `tooling.md` (the build regenerates these)
  - `packages/transcript-tester` source and tests (David agreed to this package)
  - `scripts/reduce-chord.mjs` and two script tests
  - `tools/explorer-probe`
  - `website/src/app/learn/fernhill/state/content.mdx`

## Completed

### The proposal, and David's answers
- `forms-phase-8.md` was written first and committed in `abdb13211`.
- David answered "a" twice on 2027-01-02:
  1. Build all of it in chord, story-loader, branch-tester, world-index and plugin-state-machine. The undo fix is in, and the group is called `feedable` in his seven stories.
  2. Add `transcript-tester`, for pins that name a group. Compile errors and test failures in this phase's own code may be fixed without stopping.
- The second question came up because the first full build failed at three missed places, and Claude stopped and asked.

### What Chord does now
- `are` and `do` are read for a plural thing, and `not` goes where English puts it (changes 11 and 12).
- Each `states` line is a fact of its own. Two or more need names, and a trait's line always has one (change 13). `packages/chord/src/state-groups.ts` is new.
- A state may be called what the author likes, except `true`, `false`, `yes`, `no` and the platform's own pairs such as `open` and `closed` (change 14).
- A condition can ask a machine its state by name (change 16).
- `is on` is for a surface or a vehicle that carries things on it. `is in` is for a room, a region, a container or a vehicle that carries things in it. Each is refused for the other (change 39).
- A tree pin may name a group.

### Undo now puts a machine back
- A machine's state was held in its plugin, so an undo missed it. It is now in the world (`packages/plugin-state-machine/src/state-machine-runtime.ts`), and a save, a restore and an undo all carry it. Tested in `packages/story-loader/tests/adr-423-states-and-machines.test.ts`.

### The stories
- The script named 81 traits' `states` lines and changed 156 conditions in 21 files from `in` to `on`. The typesetter's roller was named by hand, in five copies.
- 398 files were compiled before and after, and no story differs in meaning. Three test fixtures do, as expected (census section 14) [observed by the session, no log; unverified].
- `test-stories/counting-house/` is new: 30 cards, 57 assertions, all passing.

### Review
- `mutation-verification` confirmed nine faults and suspected two more. All were fixed, with tests except in the four places listed in issue 1112 [observed by the session, no log; unverified].

## Key Decisions

### 1. All of Phase 8, with the undo fix (David)
His two answers are above and in the plan's entry state for Phase 8.

### 2. Readings Claude took, which David has not replied to
They are in census section 14:
- A bare word that only one named group has means that group.
- A thing known only in play may not be asked or changed by a bare word that any thing has in two groups.
- `its <group>` in a trait needs the group on every thing that carries the trait.
- A thing that is neither a surface nor a container keeps `is in`.
- Where a thing and a machine share a name, a condition means the thing. A pin may write `machine <name> is <state>`.
- A group may not be called `location`, `state`, `states`, `mood`, `landing`, `sails`, `wind` or `visibility`.
- After a restore into an edited story, a group the save has no value for starts in its first state.

### 3. Changed without asking David
- `tools/explorer-probe`, which read the old state list and would have reported every story clean.
- Two guide pages on the website: reading-diagnostics and memory. The plan asked for the memory change.

## Next Phase
- **Phase 9**: "Time and words": a timer's stage says how long it lasts, a text names a value where it stands, and any of a thing's own words may take a `while`.
- **Tier**: Medium (250 tool-call budget)
- **Entry state**: David has seen the timer's stages and the marker change and has said to go on chord and story-loader. He has not given that go, and nothing is started. The next step is to show him both.

## Open Items

### Short Term
- 1037: derived rule tests: arranging a state writes a word the entity does not declare. Met by this work. Still open at this write; the main session closes it after the push. Tests: `packages/story-loader/tests/arrange.test.ts` and `adr-423-states-and-machines.test.ts`.
- 1111: derived rule tests: 16 that were skipped now run and fail in the capability stories, not yet looked into
- 1112: state groups: four changed places have no test of their own
- 1110: Chord: a story's own verb given a list, or all, answers once with its no answer line. Not touched this session.
- 999: A clause cannot name the weapon of ATTACK Y WITH X, and cannot make PUT X IN Y work for a thing that is no container. Not touched this session.

### Long Term
- None new.

## Files Modified

179 tracked files changed (2,683 lines added, 1,585 removed), plus the new ones.

**Platform** (source and tests):
- `packages/chord/` - parser, analyzer, claims walk, grammar; new `src/state-groups.ts` and `tests/adr-423-conditions-and-states.test.ts`
- `packages/story-loader/` - one state per group, arranging, pins, restore; new `tests/adr-423-states-and-machines.test.ts`
- `packages/plugin-state-machine/src/` - a machine's state is kept in the world
- `packages/branch-tester/`, `packages/world-index/`, `packages/transcript-tester/` - read groups

**Stories**: 40 files in `capability-stories/`, 6 in `branch-stories/`, 6 in `test-stories/`, 2 in `stories/`; new `test-stories/counting-house/`

**Tools and pages**: `scripts/reduce-chord.mjs`, `tools/explorer-probe/`, 6 pages under `website/src/app/`

**Records**: `plan.md`, `census.md` (section 14), `by-hand.md`, `capabilities.md`, `forms-phase-8.md` and `release-note-entries.md` in `docs/work/reduced-chord-syntax/`; `docs/architecture/chord-grammar-changes.md`

## Notes

**Session duration**: about 4 hours from start to this write

**Approach**: Proposal first, then the build after David's go, then a review and one run of each suite.

**PaneHost.Tests**: one test, `compose_json_through_the_sealed_shim_returns_gate_clean_ir_for_the_real_story`, fails. It reads the story in David's Documents folder, which still has an `end before` line from the old syntax. That file was not touched. It was the only failure in the whole run. On a copy of the fixture with that line taken out, the class `SubprocessTests` passes 6 of 6 [observed by the session, no log; unverified].

**Dungeo's unit transcripts** still have 10 failures and 2 errors, the same lines as in Phase 7.

**Also waiting on David from earlier phases**: the PET, FEED and SHOOT lines (Phase 6), the Phase 7 readings, and Rulings 5 to 9 in the plan. Ruling 5 is needed before Phase 11.

**Moved to Phase 12**, in the forms David approved: `does not` with a feeling, and `is not <attitude>`.

---

## Session Metadata

- **Session**: 5aa1ed
- **Status**: COMPLETE (unverified: the comparison of 398 compiled files, the fixes to the review's findings, and `SubprocessTests` passing on the changed copy)
- **Blocker** (if any): N/A
- **Blocker Category**: N/A
- **Estimated Remaining** (if incomplete): N/A
- **Rollback Safety**: safe to revert
- **Commits**: `abdb13211` landed (the proposal and records) — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20270101-2358-reduced-chord-syntax.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Phase 7 is DONE (`1d35d3cf7`), and David gave his go for the packages.
- **Prerequisites discovered**: `plugin-state-machine` for the undo fix and `transcript-tester` for pins. David agreed to both.

## Architectural Decisions

- ADR-423: changes 11, 12, 13, 14, 16 and 39 are built.
- Pattern applied: state that a condition can ask about lives in the world, not in a plugin.

## Mutation Audit

- Files with state-changing logic modified: `state-machine-runtime.ts`, `runtime/statements.ts`, `runtime/settable.ts`, `arrange.ts`, `reconcile.ts`, `restore.ts`
- Tests verify actual state mutations (not just events): YES for groups, machines, undo and restore (evidence: story-loader 2,137 passed in `test:ci`, 2027-01-02 04:00). Four places have no test of their own (issue 1112).

## Test Coverage Delta

Each was run on 2027-01-02 CST, after the last edit to the source it covers. Results are from the run logs.

| Suite | Before (Phase 7, from the census) | Now | Time |
|---|---|---|---|
| `test:ci` | 74 of 74 | 74 of 74 | 04:00 |
| `test:scripts` | 258 | 263 passed | 03:59 |
| Testing surface | 391 | 391 passed | 03:52 |
| PaneHost.Tests, in five parts | 1,446 | 1,445 passed, 1 failed (see Notes) | 03:53 to 03:58 |
| Test stories with a tree | 10 | 11 pass | 03:52 |
| Dungeo chain | 949 passed | 949 passed | 03:51 |
| Dungeo units | 1,715 passed, 10 failed, 2 errors | the same | 03:51 |
| `check-capabilities` | 213 rows, 13,202 cards | 221 rows, 13,232 cards, 0 fail | 03:51 |
| Derived rule tests failing in capability stories | 89 | 102 (3 now pass, 16 new) | 03:51 |

- Known untested areas: the four places in issue 1112.

---

**Progressive update**: session completed 2027-01-02 01:27 — first write; the Phase 8 proposal is written and waits for David's go
**Progressive update**: checkpoint 2027-01-02 04:02 — Phase 8 is built and DONE, Phase 9 is CURRENT and not started; issues 1111 and 1112 filed
**Progressive update**: session completed 2027-01-02 04:03 — David ran finalize; status set, three claims marked as the session's own observation, and issue 1037 left for the main session to close after the push
