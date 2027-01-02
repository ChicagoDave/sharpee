# Session Summary: 2027-01-02 - reduced-chord-syntax (started 04:26 CST)

## Goals
- Propose Phase 9, "Time and words", to David, and build it after their go.
- Do the same for Phase 10, "Places".

## Phase Context
- **Plan**: Build ADR-423, the reduced Chord syntax (`docs/work/reduced-chord-syntax/plan.md`), 17 phases
- **Phases executed**: Phase 9, "Time and words" (Medium), and Phase 10, "Places" (Medium)
- **Tool calls used**: 245 for the whole session at this write; each phase had a budget of 250
- **Phase outcome**: Both completed within budget. Phases 9 and 10 are DONE. Phase 11 is CURRENT and not started.
- **Out-of-scope changes** (the paths the flips printed, as the main session passed them on):
  - `docs/work/reduced-chord-syntax/forms-phase-9.md` and `forms-phase-10.md`
  - `packages/sharpee/docs/genai-api` (the build regenerates it)
  - `packages/stdlib` source files (David agreed to this package), among them `src/npc/npc-service.ts`, `throwing.ts` and `exit-legality.ts`
  - `packages/world-model/tests/unit/world/traversal-readers.test.ts`
  - `scripts/reduce-chord.mjs` and its test

## Completed

### Phase 9: Time and words (changes 15, 17 and 18)
- A timer's stage can say how long it lasts: `ten-minutes for 2 turns`. Its text is said on its first turn. A restarted timer starts in its first stage.
- `select on <timer>` works by the names of its stages.
- A text names a value where it stands: `{minute}`, `{the purse's pence}`, or a trait's own field. Descriptions can do this too.
- Two passed values are joined with `and`. A second `with` is refused.
- Any `phrase <name>` of a thing may take a `while`, with one block for each situation.
- `test-stories/tram-yard/` is new, with five rooms.

### Phase 10: Places (changes 19 to 22)
- A vehicle's `position` has only `when` rows. The vehicle stays put when none holds. `otherwise` there is refused.
- Two exits may share a direction when each has a `while`. One of them may go through a door.
- Scenery can list regions, rooms, or both.
- `when <vehicle> arrives at <place>` runs once for each arrival, after the platform's own line. `when <vehicle> moves` now runs too.
- `tram-yard` grew to 55 cards and 73 assertions.

### Review
- `mutation-verification` ran once for each phase. It found eleven faults in Phase 9, all mended. It made seven findings in Phase 10: six are mended, and one is kept as a reading in census section 16 [counts reported by session, unverified].

## Key Decisions

### 1. Phase 9 (David)
- "Yes" to the proposal. Claude read it as 1a and 2a:
  - 1a: a timer has its first stage by name at once, and its turns count from the next turn.
  - 2a: a description may name a value, with one addition in stdlib.
- "Yes, a": failures this phase causes may be fixed without stopping. stdlib gets a second small piece, so EXAMINE and LOOK ask which description holds.
- "proceed", after seeing four limits Claude chose:
  - A description is one text.
  - A `detail`, a `room name` and a blocked way's line take no number in words.
  - An `override message` cannot name a story value.
  - A trait's text that names its carrier's field may be said only of a carrier.

### 2. Phase 10 (David)
- "b": `packages/character` is not changed. The go covers chord, story-loader, world-model and stdlib. It covers world-index only if it misreads two exits in one direction. It did, in `packages/world-index/src/reach.ts`, so that file changed.

### 3. Two exits in one direction are not a computed exit
Census section 3 had proposed a computed exit. That holds one door for a whole direction, and two lines may need two. Instead the story tells `TraversalBehavior` which line is the way now (`exit.line.<room>.<way>`). Nothing about it is saved. David was told of this before answering.

### 4. Readings David has not replied to
The Phase 10 readings in census section 16 have not been put to David beyond the proposal.

## Next Phase
- **Phase 11**: "Talking": changes 23 to 29, on questions, beats, telling as against asking, topic rows with a `while`, and a person's default response.
- **Tier**: Large (400 tool-call budget)
- **Entry state**: David has answered Ruling 5, has seen the new order of asking and the change to ASK's line, and has said to go on chord, story-loader, character, stdlib and lang-en-us. None of this has happened yet.
- **Next step**: David's commit, then Ruling 5 and the Phase 11 proposal.

## Open Items

### Short Term
Filed this session:
- 1113: Chord: after hearing a phrase may not run when the speaker has a text of their own by that name (suspected, not confirmed)
- 1114: A character who seeks somebody ignores an exit's while, and the second of two exits in one direction
- 1115: Chord: a player aboard a vehicle that move moves does not enter the room

Met by this work, in whole or in part, and left open:
- 1022: chord: an exit through a door cannot take `while`: the condition is read as part of the door's name. Met in full.
- 1070: Chord: select on a timer compiles, and then fails in play. Met.
- 1104: Chord ignores the rest of a line after the first `with` value of a phrase. Looks met.
- 1069: Chord: a trait's own counters and fields compile, and then fail in play. Two of its four cases are mended. Setting a counter through `its`, and a field read inside `define condition`, are not.
- 1079: Chord: when <vehicle> moves and on arrival compile and never run. Its first half is mended.

Carried forward, not touched:
- 1111: derived rule tests: 16 that were skipped now run and fail in the capability stories, not yet looked into
- 1112: state groups: four changed places have no test of their own
- 1110: Chord: a story's own verb given a list, or all, answers once with its no answer line
- 999: A clause cannot name the weapon of ATTACK Y WITH X, and cannot make PUT X IN Y work for a thing that is no container

### Long Term
- None new.

## Files Modified

96 tracked files changed (1,830 lines added, 500 removed) before this write, plus the new ones.

**Platform** (source and tests):
- `packages/chord/` - parser, analyzer, IR, removed forms, grammar
- `packages/story-loader/` - timers, values in texts, choice of a text, exits, vehicles, arrivals, restore; new `src/text-values.ts` and `src/build/exit-lines.ts`; new tests `adr-423-timer-stages`, `adr-423-text-values` and `adr-423-places`
- `packages/stdlib/` - which description holds (new `looking/description-registry.ts`), the arrival of a driven vehicle, and the readers of exits
- `packages/world-model/` - `TraversalBehavior.ts`, `WorldModel.ts`
- `packages/world-index/src/reach.ts` - two exits in one direction

**Stories**: 9 files in `capability-stories/`, `stories/vehicles/vehicles.story`, `test-stories/fish-market/fish-market.story`; new `test-stories/tram-yard/`

**Tools and pages**: `scripts/reduce-chord.mjs` and its test, 6 guide pages under `website/src/app/chord/guide/`

**Records**: `plan.md`, `census.md` (sections 15 and 16), `capabilities.md`, `forms-phase-9.md`, `forms-phase-10.md` and `release-note-entries.md` in `docs/work/reduced-chord-syntax/`; `docs/architecture/chord-grammar-changes.md`

## Notes

**Session duration**: about 1 hour 40 minutes to this write

**Approach**: A proposal first for each phase, then the build after David's go, then a review and one run of each suite.

**PaneHost.Tests**: One test fails, `compose_json_through_the_sealed_shim_returns_gate_clean_ir_for_the_real_story`. It reads the story in David's Documents folder, which still has an `end before` line. It failed in Phase 8 too.

**The toolchain in David's Library/Caches** is from 1 January, before this work. The session ran PaneHost.Tests on a toolchain staged from this tree in its scratch folder, and left David's alone. The first full run this session used David's toolchain and failed 174 of 1,446. Claude counted 64 while that run was still going, and told David 64. The failures looked at came from the old compiler, which does not know `default responses` [the toolchain used and this cause are reported by session, unverified: the log shows 174 failed, and does not name either]. The same tests, run on the new toolchain, gave 1,445 of 1,446.

**Lines that may move in a story**: a wandering person and `a random adjacent room` no longer use an exit whose `while` does not hold. No card of the 52 capability stories failed.

**Also waiting on David**: Rulings 5 to 9 in the plan, the PET, FEED and SHOOT lines (Phase 6), and the Phase 7 and Phase 8 readings.

---

## Session Metadata

- **Session**: 8d12fd
- **Status**: COMPLETE (unverified: the counts of findings from the two reviews, why the first PaneHost.Tests run failed, and Phase 9's own counts for PaneHost.Tests, `check-capabilities` and the 27 cards of `tram-yard`, as the plan gives them)
- **Blocker** (if any): N/A
- **Blocker Category**: N/A
- **Estimated Remaining** (if incomplete): N/A
- **Rollback Safety**: safe to revert
- **Commits**: none before this write — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20270102-0426-reduced-chord-syntax.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Phase 8 is DONE (`5e4c82e0a`), and David gave their go for the packages of both phases.
- **Prerequisites discovered**: a second small piece in stdlib for Phase 9, which David agreed to, and a toolchain staged from this tree for PaneHost.Tests.

## Architectural Decisions

- ADR-423: changes 15, 17, 18, 19, 20, 21 and 22 are built.
- Pattern applied: a line's `while` on an exit is worked out when it is asked for, in `TraversalBehavior`, as ADR-378 does for a hidden exit.

## Mutation Audit

- Files with state-changing logic modified: `runtime/timers.ts`, `runtime/move-clauses.ts`, `restore.ts` and `arrange.ts` in story-loader
- Tests verify actual state mutations (not just events): YES (evidence: the summary writer read `adr-423-timer-stages.test.ts` and `adr-423-places.test.ts`. They check the timer's record in the world, and where the player and the vehicles are, also after a save, a restore and an undo. They passed in `test:ci`, 74 of 74, 2027-01-02 05:59)

## Test Coverage Delta

Each was run on 2027-01-02 CST, after the last source edit at 05:57. Results are from the run logs.

| Suite | Before (Phase 8) | Now | Time |
|---|---|---|---|
| `test:ci` | 74 of 74 | 74 of 74 | 05:59 |
| `test:scripts` | 263 | 264 passed | 05:59 |
| Testing surface | 391 | 391 passed | 05:59 |
| PaneHost.Tests, in four parts | 1,445 of 1,446 | 1,445 passed, 1 failed (see Notes) | 06:01 to 06:05 |
| Test stories with a tree | 11 | 12 pass | 05:59 to 06:00 |
| Dungeo chain | 949 passed | 949 passed | 05:59 |
| Dungeo units at seed 42 | 1,715 passed, 10 failed, 2 errors | the same, with the same failing lines | 05:59 |
| `check-capabilities` | 221 rows, 13,232 cards | 233 rows, 13,287 cards, 0 fail | 06:00 |
| Derived rule tests failing in capability stories | 102 | 102 | 06:00 |

Compiled stories were compared again by the summary writer. Phase 9 against Phase 8: 393 of 395 files are the same. Phase 10 against Phase 9: 396 of 400 are the same. The ones that differ are those census sections 15 and 16 name.

- Known untested areas: the suspected fault in issue 1113, and the four places in issue 1112.

---

**Progressive update**: checkpoint 2027-01-02 06:07 — first write; Phases 9 and 10 are built and DONE, Phase 11 is CURRENT and not started; issues 1113, 1114 and 1115 filed
**Progressive update**: session completed 2027-01-02 06:09 — David ran finalize; status set, the unverified claims named, the 174 failures of the first PaneHost.Tests run corrected, and the tests of changed state read
