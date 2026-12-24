# Session Summary: 2026-12-24 - perception-for-every-actor (started 01:56 CST)

## Goals
- Build Phase 3 of the ADR-400 plan: characters react to what they perceived, not to whatever happened in the player's room
- Then start Phase 4, which David approved with this commit ("yes, commit phase 3, then start phase 4")

## Phase Context
- **Plan**: Build ADR-400, perception runs for every actor (`docs/work/perception-for-every-actor/plan.md`)
- **Phase executed**: Phase 3 — "The observer and the decision layer read what their actor perceived" (Large)
- **Tool calls used**: about 70 of 400 (the session's counter read 71 at the last test run it logged)
- **Phase outcome**: Completed under budget
- **Out-of-scope changes**:
  - out of scope: packages/engine/src/plugins/actor-turn-plugin.ts
  - out of scope: packages/stdlib/src/npc/types.ts
  - out of scope: packages/story-loader/tests/adr-320-phase10-threads.test.ts
  - out of scope: packages/story-loader/tests/adr-320-phase8.test.ts
  - out of scope: packages/story-loader/tests/character-loading.test.ts
  - out of scope: packages/story-loader/tests/helpers/perceive.ts

## Completed

### Characters observe what they perceived
- `runObserveSubStep` builds its events from each character's perception queue. It no longer picks observers by standing in the player's room, so a character away from the player now reacts to what another character does beside it.
- When characters missed different events, each still gets its own in the order they happened.
- A detected act carries the room it happened in and the characters who perceived it.
- The `actionEvents` field is gone from the character tick context and from stdlib's `NpcTickContext`. `TurnPluginContext` keeps its own.

### Scenes read who perceived the act
- An act breaks a conversation only when someone in it perceived the act.
- A character starts a conversation over an act only if it perceived the act and can still see who did it.

### `playerVisible` asks real sight
- It is now `world.canSee(npc.id, world.playerCharacter.id)` instead of a comparison of locations. It is false for a hidden player, and in the dark unless the NPC has night vision.

### A test that keeps perception in one place
- `perception-readers.test.ts` lists every file that decides who shares a place or what an actor senses, and fails on a file it does not list. It works per file, so a new rule added to a listed file is not caught.
- It lists 25 copies of the perception rule. Seven issues, 1008 to 1014, cover them; none was moved in this phase.

## Key Decisions

### 1. An NPC must still see the actor to start a conversation (R9)
David: "keep R9". A queued act can be from an earlier turn, and its actor may have left.

### 2. A character in the dark does not learn from the player's TELL (R10, reported to David)
Perceiving an act means seeing its actor, so a listener who cannot see the speaker learns nothing, even when it is the one told. This lasts until ADR-401 adds hearing.

## Challenges

Both failures were reported to David, and he approved each fix before it was made.
- The new story test failed on its bell, which needed `a thing, singular`.
- The first full run stopped at 44 of 51 tasks: eight tests in stdlib's `npc-service.test.ts` failed with "world.canSee is not a function", because their stand-in world had no `canSee`. The fix is one line.

## Next Phase
- **Phase 4**: "An act the player cannot see is marked unperceived and the default client hides it" — the engine marks another actor's act `perceived: false` when the player was there and did not perceive it, and the default client hides that text
- **Tier**: Medium (250 tool-call budget)
- **Entry state**: met. Phases 1 and 2 are DONE, Q5 is answered, and David has said to go

## Open Items

### Short Term
- 1007: engine and character: typecheck:tests fails with 149 and 72 errors in their test files (character is now at 47; noted on the issue)
- 1006: engine: processEvent in turn-event-processor.ts has no production caller, only tests

### Long Term
- 1008: character: the tick decides who is together by comparing locations, not by asking the perception service
- 1009: stdlib: ScopeResolver's canSmell and canHear, and the smelling and listening actions, keep their own room rules
- 1010: stdlib: asking, asking for, telling, talking, showing and throwing require the same location, not the same room
- 1011: stdlib: the NPC service picks who notices the player arrive or leave from the room's direct contents
- 1012: stdlib: StandardWitnessSystem is an unused second answer to who perceives an event
- 1013: engine: the prose handler for heard sounds decides for itself whether the player was the listener
- 1014: story-loader and engine: six places decide for themselves whether the player is where something is

## Files Modified

**Source** (7 files):
- `packages/character/src/act-detection/observe-sub-step.ts` - reads the perception queues
- `packages/character/src/conversation/scene-sub-step.ts` - both act checks read who perceived the act
- `packages/character/src/tick-support.ts` - `actionEvents` removed; acts carry `perceiverIds`
- `packages/character/src/tick-phases.ts` - comment only
- `packages/engine/src/plugins/actor-turn-plugin.ts` - no longer passes `actionEvents`
- `packages/stdlib/src/npc/npc-service.ts` - `playerVisible` asks `canSee`; `actionEvents` removed
- `packages/stdlib/src/npc/types.ts` - `playerVisible` comment only

**Tests** (24 files):
- `packages/stdlib/tests/unit/services/perception-readers.test.ts` - new
- `packages/character/tests/tick-phases/perceived.ts`, `packages/story-loader/tests/helpers/perceive.ts` - new helpers that ask the real perception service
- `packages/story-loader/tests/adr-400-perception-for-every-actor.test.ts`, `packages/engine/tests/unit/perception-queue.test.ts`, `packages/stdlib/tests/unit/npc/npc-service.test.ts`
- 15 suites in `packages/character/tests/`, and three more in `packages/story-loader/tests/`

**Plan** (1 file):
- `docs/work/perception-for-every-actor/plan.md` - R9 and R10 added, Phase 3 DONE, Phase 4 CURRENT

## Notes

**Session duration**: about 25 minutes so far

**Approach**: David approved readings R5 to R8 as written, then Phase 3 was built, tested, checked by `mutation-verification`, and run through the full suite.

---

## Session Metadata

- **Session**: 3c5c43
- **Status**: IN-FLIGHT
- **Blocker** (if any): N/A
- **Blocker Category**: N/A
- **Estimated Remaining** (if incomplete): N/A
- **Rollback Safety**: safe to revert
- **Commits**: none before this write — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261224-0156-perception-for-every-actor.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Phases 1 and 2, David's answers to Q3 and Q4, and his go on Phase 3
- **Prerequisites discovered**: None

## Architectural Decisions

- ADR-400 D5 and D8: built in this phase
- Pattern applied: a structural test with a pinned list of copies, after world-model's `traversal-readers.test.ts` (ADR-379 D8)

## Mutation Audit

- Files with state-changing logic modified: `observe-sub-step.ts`, `scene-sub-step.ts`, `npc-service.ts`
- Tests verify actual state mutations (not just events): YES (evidence: tests assert on disposition, threat, knowledge and stored scenes; character 649 passed and story-loader 1805 passed, exit 0, the summary writer's run, 2026-12-24 02:16:52 to 02:17:21 CST)
- `mutation-verification` found test gaps, and tests were added for them [reported by session, unverified]

## Test Coverage Delta

- Tests added: 27 net (stdlib 13, character 8, engine 4, story-loader 2); one old character test, for a tick with no `actionEvents`, was replaced
- Tests passing before → after: stdlib 2003 → 2016, engine 912 → 916 (7 skipped), character 641 → 649, story-loader 1803 → 1805 (1 skipped) (evidence: "before" from session 3924a9's summary; "after" from the summary writer's own `test:ci` runs, exit 0 each, 02:16:52 to 02:17:21 CST, after the last source or test edit at 02:14:05)
- Full run: `pnpm exec turbo run test:ci`, 74 of 74 tasks, Dungeo 58 passed (evidence: the run's log, written 02:15:09 CST)
- Type errors in test files: character 47, engine 149, story-loader 80 (evidence: the summary writer's own counts, after 02:16 CST). The check still fails in all three, as it did before this phase; issue 785 covers story-loader and its title says 77.
- Known untested areas: the Dungeo walkthroughs and unit transcripts have not been run on this code; Phase 6 runs them

---

**Progressive update**: checkpoint 2026-12-24 02:18 — Phase 3 of ADR-400 built and tested, issues 1008 to 1014 filed, Phase 4 approved.
