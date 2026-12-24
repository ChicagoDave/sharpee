# Session Summary: 2026-12-24 - hearing-is-authored (started 04:24 CST)

## Goals
- Build Phase 1 of the ADR-401 plan: one place that decides who hears a sound, the `audible` flag on exits, and acute hearing.

## Phase Context
- **Plan**: Build ADR-401, hearing is authored (`docs/work/hearing-is-authored/plan.md`)
- **Phase executed**: Phase 1, "The hearing system's one home, the audible way and the acute hearer" (Large)
- **Tool calls used**: 109 / 400 when this was written
- **Phase outcome**: Completed under budget. The plan reads DONE for Phase 1 and CURRENT for Phase 2, which has not started.
- **Out-of-scope changes** (paths as the main session listed them from the flip):
  - out of scope: `docs/architecture/adrs/adr-401-hearing-is-authored.md`
  - out of scope: `packages/world-model/src/traits/all-traits.ts`
  - out of scope: `packages/world-model/src/traits/room/roomBehavior.ts`
  - out of scope: `packages/world-model/src/world/index.ts`

## Completed

### The hearing rule
- `packages/world-model/src/world/HearingBehavior.ts` (new) says who is a hearer, which ways carry a sound, and how clearly it arrives. The path search and the clarity table moved here from `packages/engine/src/sound/propagation.ts`.
- `propagation.ts` now asks `HearingBehavior.carry` and builds the listener's event from the answer. No file was deleted.

### The audible flag and acute hearing
- An exit can be marked `audible`, through `connectRooms` or `setExit`.
- `AcuteHearingTrait` is a new marker in `packages/world-model/src/traits/acute-hearing/`. Both the flag and the trait survive a save and restore.

### Tests
- `hearing-behavior.test.ts` (new) has 20 tests. The two tests that list who reads exits and who decides perception were updated for the moved code.
- The first run had two failures, both in test code from this session. The player in `hearing-behavior.test.ts` was not playable, and `perception-readers.test.ts` had no pattern for `HearingBehavior`. The session stopped and reported them, David said yes to the fixes, and both passed on the next run.
- The mutation check found one untested write (the far side of an audible exit with a door) and some smaller gaps. Tests were added for them.

## Key Decisions

### 1. The plan is approved, with A for Q1 to Q5
David said "proceed". The work is on branch `hearing-is-authored`, made from `5700aa4b1`, and merges to main once, after the last phase.

### 2. A closed container muffles a thing only for a hearer outside it
David ruled this when he approved Phase 1's moves and types. Two people shut in one wardrobe hear each other at any loudness. ADR-401 D5 has a dated line.

### 3. One delivery changes before Phase 3
Until Phase 3, sounds are delivered as if every listener had acute hearing, which is today's behaviour. The exception is an exit hidden by its `while` condition, which now carries no sound. The plan's R1 records it, so Phase 3's census also looks for sounds heard through hidden exits.

## Next Phase
- **Phase 2**: "Chord says `audible`, `acute-hearing`, `use action-sounds` and `can hear`". It adds the four forms to the grammar, the compiler and the story loader.
- **Tier**: Large (400 tool-call budget)
- **Entry state**: David answers Q6 (corrections to ADR-401's example listing), Q7 (how `audible` is written on each kind of exit) and Q8 (how loud a sound `can hear` asks about). A is recommended for each. He then approves the corrected listing before any grammar is built.

## Open Items

### Short Term
- 1021: engine: two weak assertions in the sound propagation tests (filed this session; both are older than this work)
- 1019: ADR-220 says the exit data model does not grow, and later records add to it (the `audible` flag is now one of those additions)

### Long Term
- 1009: stdlib: ScopeResolver's canSmell and canHear, and the smelling and listening actions, keep their own room rules
- 1003: ADR-418 (memory): settle three points before its build is planned

## Files Modified

**world-model source** (12 files):
- `src/world/HearingBehavior.ts` (new) - the hearing rule
- `src/world/WorldModel.ts`, `src/traits/room/roomTrait.ts`, `src/traits/room/roomBehavior.ts` - the `audible` flag
- `src/traits/acute-hearing/acuteHearingTrait.ts`, `src/traits/acute-hearing/index.ts` (new) - the trait
- `src/index.ts`, `src/world/index.ts`, `src/traits/index.ts`, `src/traits/all-traits.ts`, `src/traits/implementations.ts`, `src/traits/trait-types.ts` - exports and registration

**engine source** (2 files):
- `src/sound/propagation.ts`, `src/sound/index.ts` - ask `HearingBehavior`

**Tests** (3 files):
- `packages/world-model/tests/unit/world/hearing-behavior.test.ts` (new)
- `packages/world-model/tests/unit/world/traversal-readers.test.ts`
- `packages/stdlib/tests/unit/services/perception-readers.test.ts`

**Documents** (2 files):
- `docs/work/hearing-is-authored/plan.md` - the approval, the answers, R1, Phase 1's result
- `docs/architecture/adrs/adr-401-hearing-is-authored.md` - the dated line in D5

## Notes

**Session duration**: about 20 minutes so far

**Approach**: The rule moved first with delivery held as it was, so the engine's sound tests could check the move unchanged.

The state file also lists `docs/context/session-20261224-0426-hearing-is-authored.md`. That file no longer exists; this is the session's only summary.

---

## Session Metadata

- **Session**: e9a2a8
- **Status**: IN-FLIGHT
- **Blocker** (if any): N/A
- **Blocker Category**: N/A
- **Estimated Remaining** (if incomplete): N/A
- **Rollback Safety**: safe to revert
- **Commits**: none before this write — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261224-0424-hearing-is-authored.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: David's approval of the plan, his answers to Q1 to Q5, and his approval of Phase 1's moves and types
- **Prerequisites discovered**: None

## Architectural Decisions

- ADR-401 D5, amended: the closed-container rule applies only to a hearer outside the container
- Pattern applied: a rule over the whole world lives in world-model as static functions, as sight does (ADR-379)

## Mutation Audit

- Files with state-changing logic modified: `WorldModel.ts` (`connectRooms`), `roomBehavior.ts` (`setExit`)
- Tests verify actual state mutations (not just events): YES (evidence: `hearing-behavior.test.ts`, 20 of 20 passed in the full run of 2026-12-24 04:39 to 04:41 CST; it includes the exit marked on both sides of a door and the save and restore)

## Test Coverage Delta

- Tests added: 20
- Full suite: 74 of 74 tasks succeeded, 14 from cache (evidence: output of the session's `pnpm exec turbo run test:ci`, 2026-12-24 04:39 to 04:41 CST, read by the summary writer; the last source or test edit was at 04:38:50)
- In that run: world-model 1721 passed, engine 929 passed and 7 skipped, stdlib 2019 passed. The engine's seven sound test files passed 54 of 54, and no engine test was changed.
- Known untested areas: whether any story's sounds change because hidden exits no longer carry them; Phase 3's census covers this. Dungeo's walkthroughs were not run; they are Phase 6's.

---

**Progressive update**: checkpoint 2026-12-24 04:42 — Phase 1 done and tested, Phase 2 waiting for David's answers to Q6, Q7 and Q8.
