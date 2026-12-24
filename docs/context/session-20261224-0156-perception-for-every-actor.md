# Session Summary: 2026-12-24 - perception-for-every-actor (started 01:56 CST)

## Goals
- Build Phase 3 of the ADR-400 plan: characters react to what they perceived, not to whatever happened in the player's room
- Build Phase 4: an act the player was there for and could not see is marked, and the default client hides it

## Phase Context
- **Plan**: Build ADR-400, perception runs for every actor (`docs/work/perception-for-every-actor/plan.md`)
- **Phases executed**: Phase 3 — "The observer and the decision layer read what their actor perceived" (Large); Phase 4 — "An act the player cannot see is marked unperceived and the default client hides it" (Medium)
- **Tool calls used**: Phase 3 about 70 of 400; Phase 4 about 65 of 250 (from the session's running counter, which includes agents' calls)
- **Phase outcome**: both completed under budget
- **Out-of-scope changes**, Phase 3:
  - out of scope: packages/engine/src/plugins/actor-turn-plugin.ts
  - out of scope: packages/stdlib/src/npc/types.ts
  - out of scope: packages/story-loader/tests/adr-320-phase10-threads.test.ts
  - out of scope: packages/story-loader/tests/adr-320-phase8.test.ts
  - out of scope: packages/story-loader/tests/character-loading.test.ts
  - out of scope: packages/story-loader/tests/helpers/perceive.ts
- **Out-of-scope changes**, Phase 4:
  - out of scope: packages/engine/tests/prose-pipeline/pipeline.test.ts
  - out of scope: packages/stdlib/tests/unit/channels/prose-entry-presence.test.ts

## Completed

The first four headings are Phase 3; the last is Phase 4.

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

### An act the player could not see is marked and hidden
- When the player is where an event happens and does not perceive it, `enrichTurnEvents` sets `perceived: false` on the event. The player's own acts are never marked, and neither is the line that tells the player they could not see.
- The mark is copied to the text block and the prose entry. Channel-service's joined text and the browser's paragraphs hide a marked entry by default; the omniscient presentation shows it. Nothing is dropped before the client.
- `showsEntry` in channel-service now takes the entry's `presence` and `perceived` as one object instead of `presence` alone.

## Key Decisions

### 1. An NPC must still see the actor to start a conversation (R9)
David: "keep R9". A queued act can be from an earlier turn, and its actor may have left.

### 2. A character in the dark does not learn from the player's TELL (R10, reported to David)
Perceiving an act means seeing its actor, so a listener who cannot see the speaker learns nothing, even when it is the one told. This lasts until ADR-401 adds hearing.

### 3. A line with no actor is hidden in the dark (R11, reported to David)
An event that names a place and nobody as its actor is marked too when the place is dark for the player. An authored line such as a bell heard in a dark room does not show until ADR-401 adds hearing, unless its event declares the senses that carry it.

## Challenges

In Phase 3, both failures were reported to David, and he approved each fix before it was made.
- The new story test failed on its bell, which needed `a thing, singular`.
- The first full run stopped at 44 of 51 tasks: eight tests in stdlib's `npc-service.test.ts` failed with "world.canSee is not a function", because their stand-in world had no `canSee`. The fix is one line.

In Phase 4, `mutation-verification` found no fault in the source, one assertion that could not fail and six untested conditions. All seven were fixed or covered [reported by session, unverified].

A throwaway probe, since removed, showed that ASK and TALK in the dark are refused with "You can't see Vey." [reported by session, unverified]. A line a character speaks unprompted in the dark was not tested.

## Next Phase
- **Phase 5**: "Chord learns from a perceived line: `after hearing <phrase-key>` and `make <character> know <topic>`" — both forms in the grammar, compiler and story loader, with two diagnostics; it closes issue 747
- **Tier**: Large (400 tool-call budget)
- **Entry state**: not met; no grammar is built until David has approved two things:
  1. The full Refectory listing from ADR-400 with the two new lines in it. First the listing is compiled under today's grammar with those lines taken out, and corrected where ADRs 409 and 410 require.
  2. The route by which the story loader reaches the engine's perception service. The plan proposes a reader on `StoryEngine`, taken up in `onEngineReady`.
- **Next step**: David said yes to committing Phase 4 locally and then preparing the listing for his approval

## Open Items

### Short Term
- 747: A bystander NPC does not perceive a line a character says to the player (Phase 5 closes it)
- 1007: engine and character: typecheck:tests fails with 149 and 72 errors in their test files (character is at 47 since Phase 3; engine is still at 149)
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

**Phase 3 source** (7 files):
- `packages/character/src/act-detection/observe-sub-step.ts` - reads the perception queues
- `packages/character/src/conversation/scene-sub-step.ts` - both act checks read who perceived the act
- `packages/character/src/tick-support.ts` - `actionEvents` removed; acts carry `perceiverIds`
- `packages/character/src/tick-phases.ts` - comment only
- `packages/engine/src/plugins/actor-turn-plugin.ts` - no longer passes `actionEvents`
- `packages/stdlib/src/npc/npc-service.ts` - `playerVisible` asks `canSee`; `actionEvents` removed
- `packages/stdlib/src/npc/types.ts` - `playerVisible` comment only

**Phase 3 tests** (24 files):
- `packages/stdlib/tests/unit/services/perception-readers.test.ts` - new
- `packages/character/tests/tick-phases/perceived.ts`, `packages/story-loader/tests/helpers/perceive.ts` - new helpers that ask the real perception service
- `packages/story-loader/tests/adr-400-perception-for-every-actor.test.ts`, `packages/engine/tests/unit/perception-queue.test.ts`, `packages/stdlib/tests/unit/npc/npc-service.test.ts`
- 15 suites in `packages/character/tests/`, and three more in `packages/story-loader/tests/`

**Phase 4 source** (8 files):
- `packages/engine/src/turn/turn-event-processor.ts` - sets the mark
- `packages/engine/src/prose-pipeline/pipeline.ts`, `packages/stdlib/src/channels/standard.ts` - copy it to the block and the entry
- `packages/channel-service/src/utils/prose.ts`, `packages/platform-browser/src/channels/prose.ts` - hide a marked entry by default
- `packages/core/src/events/types.ts`, `packages/text-blocks/src/types.ts`, `packages/if-domain/src/channels/types.ts` - the optional `perceived` field

**Phase 4 tests** (5 files):
- `packages/engine/tests/unit/unperceived-acts.test.ts` - new
- `packages/engine/tests/prose-pipeline/pipeline.test.ts`, `packages/stdlib/tests/unit/channels/prose-entry-presence.test.ts`, `packages/channel-service/tests/prose.test.ts`, `packages/platform-browser/tests/channels/prose.test.ts`

**Plan** (1 file):
- `docs/work/perception-for-every-actor/plan.md` - R9, R10 and R11 added, Phases 3 and 4 DONE, Phase 5 CURRENT

## Notes

**Session duration**: about 35 minutes so far

**Approach**: David approved readings R5 to R8 as written, then each phase was built, tested, checked by `mutation-verification`, and run through the full suite.

---

## Session Metadata

- **Session**: 3c5c43
- **Status**: IN-FLIGHT
- **Blocker** (if any): N/A
- **Blocker Category**: N/A
- **Estimated Remaining** (if incomplete): N/A
- **Rollback Safety**: safe to revert
- **Commits**: c59c7fa0f (Phase 3, local, not pushed) — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261224-0156-perception-for-every-actor.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Phases 1 and 2, David's answers to Q3, Q4 and Q5, and his go on Phases 3 and 4
- **Prerequisites discovered**: None

## Architectural Decisions

- ADR-400 D5 and D8: built in Phase 3
- ADR-400 D9: built in Phase 4
- Pattern applied: a structural test with a pinned list of copies, after world-model's `traversal-readers.test.ts` (ADR-379 D8)

## Mutation Audit

- Files with state-changing logic modified: `observe-sub-step.ts`, `scene-sub-step.ts`, `npc-service.ts` (Phase 3). Phase 4 changes no world state; it marks events and decides what is shown.
- Tests verify actual state mutations (not just events): YES (evidence: Phase 3's tests assert on disposition, threat, knowledge and stored scenes; character 649 and story-loader 1805 passed in the full run logged 2026-12-24 02:27:57 CST). Phase 4's tests assert on the stored event, the text block, the prose entry, the joined text and the browser's paragraphs.
- `mutation-verification` found test gaps in both phases, and tests were added for them [reported by session, unverified]

## Test Coverage Delta

- Tests added in Phase 3: 27 net (stdlib 13, character 8, engine 4, story-loader 2); one old character test, for a tick with no `actionEvents`, was replaced
- Tests added in Phase 4: 17 (engine 12, channel-service 2, platform-browser 2, stdlib 1)
- Tests passing, start of session → after Phase 3 → now: stdlib 2003 → 2016 → 2017, engine 912 → 916 → 928 (7 skipped), character 641 → 649 → 649, story-loader 1803 → 1805 → 1805 (1 skipped). Channel-service is now 143 and platform-browser 289.
- Full run: `pnpm exec turbo run test:ci`, 74 of 74 tasks, 41 of them from cache, Dungeo 58 passed (evidence: the run's log, written 2026-12-24 02:27:57 CST, after the last source edit at 02:20:16). Exit 0 is reported by the session.
- `unperceived-acts.test.ts` was edited after that run, at 02:28:15; the summary writer ran it again at 02:29:42, 11 passed
- Type errors in test files: engine 149, unchanged and none in the new file (evidence: the summary writer's count, 2026-12-24 02:29 CST). Character 47 and story-loader 80 were counted after Phase 3 and not again. The check fails in all three, as it did before this session; issue 785 covers story-loader and its title says 77.
- Known untested areas: the Dungeo walkthroughs and unit transcripts have not been run on this code, and Phase 6 runs them; a line spoken unprompted in the dark

---

**Progressive update**: checkpoint 2026-12-24 02:18 — Phase 3 of ADR-400 built and tested, issues 1008 to 1014 filed, Phase 4 approved.

**Progressive update**: checkpoint 2026-12-24 02:30 — Phase 4 built and tested, R11 reported to David, Phase 5 waiting on two approvals.
