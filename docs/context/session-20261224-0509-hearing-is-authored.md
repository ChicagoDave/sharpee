# Session Summary: 2026-12-24 - hearing-is-authored (started 05:07 CST)

## Goals
- Phase 3 of the ADR-401 plan: list every story, test and recording in which a sound would reach a hearer differently, get David's ruling on each, then change how sounds are delivered.
- Phase 4: give each standard action a sound that a hearer gets when they cannot see the act, in stories that say `use action-sounds`.

## Phase Context
- **Plan**: Build ADR-401, hearing is authored (`docs/work/hearing-is-authored/plan.md`)
- **Phases executed**: Phase 3, "A sound is heard only where the story says: the census, then the change", and Phase 4, "An act has a sound side, and a story turns it on"
- **Tool calls used**: 242 / 400 when the state file was read for this write. The count covers the whole session, and the budget is per phase.
- **Phase outcome**: Both completed under budget
- **Out-of-scope changes**: files the two flips listed as outside the phase's Files line.
  - Phase 3, written by the build: `packages/sharpee/docs/genai-api/index.md`, `packages/sharpee/docs/genai-api/stdlib.md`, `packages/sharpee/docs/genai-api/world-model.md`, `stories/dungeo/src/version.ts`
  - Phase 3, approved by David: `packages/stdlib/src/actions/standard/smelling/smelling.ts`, `packages/world-model/src/world/HearingBehavior.ts`, `packages/world-model/src/world/SmellBehavior.ts`, `packages/world-model/src/world/index.ts` and their two tests, `scripts/__tests__/generate-chord-appendices.test.ts`, `stories/character-acceptance/chord/phase8-scenes.story`
  - Phase 4, written by the build: the six changed pages in `packages/sharpee/docs/genai-api/` and `stories/dungeo/src/version.ts`
  - Phase 4, needed by the phase: `docs/architecture/adrs/adr-401-hearing-is-authored.md`; in `packages/engine/src/`, `command/action-context-factory.ts`, `events/act-witnesses.ts`, `game-engine.ts`, `prose-pipeline/handlers/audibility.ts`, `sound/propagation.ts`, `turn/context.ts`, `turn/enrich-events.ts`, `turn/execute-command.ts` and `turn/opening-look.ts`; `packages/lang-en-us/src/language-provider.ts`; `packages/world-model/src/world/WorldModel.ts` and `HearingBehavior.ts`; and the eight older story-loader tests listed under Files Modified

## Completed

### Phase 3: who hears a sound (committed as 1b1483f7e)
- `docs/work/hearing-is-authored/census-hearing.md` has 12 entries, each with David's ruling. David left The Alderman's ways unmarked, so that story loses its overheard lines.
- A sound reaches another room only over a way marked `audible`, or for a hearer with acute hearing. The delivery, LISTEN, `can hear` and `canPerceive(…, 'hearing')` all ask `HearingBehavior`.
- With no hearer in reach, nothing is propagated and no event is made. A sound in the hearer's own room arrives at its own loudness, no longer always `full`.
- A sound's line depends on the room: `heard:` in the sound's own room, `heard from afar:` in any other.
- The smell rule moved to `packages/world-model/src/world/SmellBehavior.ts`. Its answers are the same.

### Phase 4: the sound of an act (staged by the next commit)
- Each standard action that makes a sound states its loudness in its descriptor, as ADR-401 D3's table gives it. `packages/stdlib/src/actions/lifecycle/act-sound.ts` makes the sound after the act is reported. A refused act, or one that came to nothing, makes none.
- `use action-sounds` turns this on for the story's world. A TypeScript story calls `world.registerActionSounds()`.
- The engine keeps, for one turn, who perceived each act that has a sound (`packages/engine/src/events/act-witnesses.ts`). A hearer who perceived the act does not get its sound as well.
- The player's conversation acts make a `speech` sound at `normal` in every story. An NPC marked as a hearer who cannot see the player tell something learns from it when it arrives at `full` or `muffled`.
- The 128 heard lines David approved are in `packages/lang-en-us/src/action-sound-messages.ts`.
- ADR-401 has dated lines for these rulings in D3, in Acceptance 3 and in its TypeScript example.

### Defects found by `mutation-verification` in Phase 4, now fixed
- Walking made no sound, and a refused walk did.
- A throw at a person made two sounds.
- Pulling a thing off its anchor was silent.
- `packages/stdlib/tests/unit/actions/action-sounds.test.ts` now does 24 of the sounding actions for real and checks that each makes exactly one sound.

## Key Decisions

### 1. Q9 B and Q10 A (Phase 3)
Smell moves as well as hearing, which settles #1009. It is still open on GitHub and will close when a commit saying "closes #1009" reaches main. #1013 stays open. `heard:` and `heard from afar:` are chosen by room.

### 2. Q11 to Q15 are all A (Phase 4)
- Q11: taking is a whisper.
- Q12: breaking makes its own `normal` sound beside its cause's, revealing is silent, and each thing taken by `take all` makes its own sound.
- Q13: the engine keeps, for the turn only, who perceived each act that has a sound.
- Q14: the player's conversation acts make a `normal` speech sound in every story.
- Q15: no new rule for an author's line in a dark room.

### 3. All 128 heard lines, as written
David answered "b" to the draft, `docs/work/hearing-is-authored/heard-lines-draft.md`. 50 of the lines can be printed at ADR-401's loudness table. The other 78 are printed only if a story's own code makes the same sound louder.

### 4. What could be fixed without asking
The first test run of Phase 4 had 76 failures. David answered "yes" to five fixes, and to fixing mistakes in this phase's own new code and tests. Anything that changes what a story prints, or what an existing test expects, still stops for David.

### 5. An act handled by a thing's own capability behavior is silent
It makes a sound only if the behavior makes one, as ADR-401 D3 says.

### 6. Not decided: four things in Phase 4 that wait for David's ruling (1025)
Claude built these, and David has not ruled on any of them.
- `ISound.arrivalEvent`, which the plan's text does not have. A walk is told by a departure and an arrival, and a hearer who sees either one gets no footsteps.
- Speech that arrives without its words prints "You hear voices nearby.", at any loudness.
- An act that comes to nothing is silent, as a refused act is, so an attack that does nothing makes no sound.
- A TELL that an NPC overhears teaches one turn later than a TELL the NPC sees, because sounds are delivered after the NPCs have taken in the turn.

## Next Phase
- **Phase 5**: "Every spoken line has a sound side". Every line a character says raises its events and makes a speech sound, and `after hearing <phrase-key>` also fires for an owner who hears the line. It is CURRENT and not started.
- **Tier**: Large (400 tool-call budget)
- **Entry state**: Phase 4 is DONE. Phase 5 cannot start until David has answered three questions and said to go. None is answered. Claude recommended A for each, and the options are written out in `docs/work/hearing-is-authored/plan.md`.
  - Q16: which event is "the line" in ADR-401 D6.
  - Q17: how Acceptance 7's closed door is tested, since a normal line behind a closed door arrives too faint for the clause to fire.
  - Q18: how much of #1015 this phase takes.

## Open Items

### Short Term
- 1025: ADR-401 Phase 4: rule on four calls Claude made (filed this session; see Key Decisions 6)
- 1023: `play sound` is always normal, so a loud thing in a closed container is not heard when it plays a sound, though `can hear` says it is
- 1024: Attacking with a weapon picked up on the way loses the "first taking" line (filed this session; an old bug, not fixed here)

### Long Term
- 1013: engine: the prose handler for heard sounds decides for itself whether the player was the listener

## Files Modified

Phase 3's 42 files are in 1b1483f7e. Phase 4 changes these:

**Stdlib** (46 files):
- `packages/stdlib/src/actions/lifecycle/act-sound.ts` (new), `descriptor.ts`, `index.ts`, `phase-runner.ts` - the sound of an act
- 41 files under `packages/stdlib/src/actions/standard/` - each action's loudness, and what a delegated or caused act reported
- `packages/stdlib/tests/unit/actions/action-sounds.test.ts` (new)

**Engine** (16 files):
- `packages/engine/src/events/act-witnesses.ts` (new) - who perceived each act, for one turn
- `packages/engine/src/sound/dispatcher.ts`, `propagation.ts` - pass over a hearer who perceived the act; carry a TELL's words at `full` and `muffled`
- `packages/engine/src/turn/` (six files), `command/action-context-factory.ts`, `game-engine.ts`
- `packages/engine/src/prose-pipeline/handlers/audibility.ts` - the line for speech without its words
- Four test files, `tests/sound/act-witnesses.test.ts` among them (new)

**World model, if-domain, character, language** (9 files):
- `packages/world-model/src/world/HearingBehavior.ts`, `WorldModel.ts` and `hearing-behavior.test.ts` - `hearers`, `registerActionSounds`, `hasActionSounds`
- `packages/if-domain/src/sound/types.ts` - `ofEvent`, `arrivalEvent`, `statement`
- `packages/character/src/act-detection/observe-sub-step.ts` and its test - an NPC learns from a heard TELL
- `packages/lang-en-us/src/action-sound-messages.ts` (new), `language-provider.ts`, `index.ts`

**Story loader** (10 files):
- `packages/story-loader/src/extensions/action-sounds.ts` - what `use action-sounds` does
- `packages/story-loader/tests/adr-401-action-sounds.test.ts` (new)
- Eight older tests, whose hand-built action contexts gained an `emitSound`, because conversation acts now make a sound in every story: `adr-320-phase7`, `adr-320-phase8`, `adr-320-phase9`, `adr-320-phase10-threads`, `character-dialogue`, `gh-275-subject-change-occasion`, `topic-dispatch`, `topic-elegance`

**Generated by the build** (7 files): six API reference pages and `stories/dungeo/src/version.ts`

**Plan and records** (4 files): `docs/work/hearing-is-authored/plan.md`, `docs/work/hearing-is-authored/heard-lines-draft.md` (new), `docs/architecture/adrs/adr-401-hearing-is-authored.md`, this summary

## Notes

**Session duration**: about 45 minutes from 05:07, and about an hour from 15:05

**Approach**: Phase 3 was first tried in the working tree, and David ruled on what moved before it was finished. In Phase 4 the heard lines were drafted and approved before the build.

- PaneHost.Tests was not run. Phase 6 runs it.
- One timing test in `packages/world-index/tests/scale-timing.test.ts` failed in a full run under load (636.5 where more than 719.7 was expected). The package passed when run alone, and in the final full run.
- No test tells `engine.player.viewpointId` from `engine.context.player.id` in the sound stage, because both give the same id today.
- The test trees of upps (17 cards), wumpus (6) and The Alderman (1) fail as many cards as on the code before Phase 3. The Secret Letter did not compile when Phase 3 checked it, as before (#847).
- #751 and #753 now have their test and their answer. The plan answers them on GitHub in Phase 7, so both are still open.
- The session state file gives the summary prefix as `20261224-0507`. This file was created as `0509` and keeps that name.

---

## Session Metadata

- **Session**: 7b6656
- **Status**: COMPLETE
- **Blocker**: N/A
- **Blocker Category**: N/A
- **Estimated Remaining**: N/A
- **Rollback Safety**: safe to revert
- **Commits**: 1b1483f7e (Phase 3, to be pushed with the next commit) — this write is staged by the next commit (rule 18), together with all of Phase 4; its hash is in `git log -- docs/context/session-20261224-0509-hearing-is-authored.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Phases 1 and 2 done; David's answers to Q9 to Q15; David's approval of the heard lines
- **Prerequisites discovered**: None

## Architectural Decisions

- ADR-401 D1 to D5 applied. D3, Acceptance 3 and the TypeScript example have dated lines from this session. No new ADR was written.
- Pattern applied: one system in `packages/world-model` per sense (ADR-379), now for smell as well as hearing.
- Pattern applied: the loudness of an act is one more field on its static descriptor (ADR-228), and `use action-sounds` is a per-world registration that is made on every load and never saved (ADR-379 D4).

## Mutation Audit

- Files with state-changing logic modified: `packages/stdlib/src/actions/lifecycle/act-sound.ts` (puts sounds in the turn's buffer), `packages/engine/src/events/act-witnesses.ts` (the turn's record), `packages/world-model/src/world/WorldModel.ts` (the action-sounds switch), `packages/character/src/act-detection/observe-sub-step.ts` (what an NPC learns from a heard TELL)
- Tests verify actual state mutations (not just events): YES (evidence: `turbo run test:ci`, ended 2026-12-24 16:01:53 CST, after the last source and test edit at 16:00:29: `action-sounds` 35 of 35, `adr-401-action-sounds` 13 of 13, `act-witnesses` 1 of 1, `observe-substep` 12 of 12)

## Test Coverage Delta

- Test files added: 5. Phase 3: `adr-401-hearing-is-authored.test.ts` (15 tests) and `smell-behavior.test.ts` (6). Phase 4: `action-sounds.test.ts` (35), `adr-401-action-sounds.test.ts` (13) and `act-witnesses.test.ts` (1).
- Tests passing at the end of Phase 3, and now: world-model 1734 → 1736, engine 933 → 937, stdlib 2024 → 2059, story-loader 1848 → 1861. Character has 650 and lang-en-us 590 (evidence: the same `turbo run test:ci`, 74 of 74 tasks).
- Also passing: `pnpm test:scripts` 195 of 195 (16:08:02 CST) and testing-surface 386 of 386 (16:01:59 CST), from saved output. The event log's row for that run says only "status unverified".
- Dungeo: the walkthrough chain (5,626 lines) and unit transcripts (22,083 lines, with the same 10 failures) print the same as before Phase 3, apart from one random session id (outputs of 16:08:38 and 16:08:36 CST, compared again by the summary writer).
- Story trees: 13 of 16 pass (saved output, 16:01:55 to 16:07:56 CST).
- The zoo's nine transcripts and its walkthrough chain print the same at seed 42 as before Phase 3, 0 lines different in each of the ten runs, with times and ids masked (saved output, 16:11:39 CST, after the last source edit at 16:00:29).
- Known untested areas: a loud thing in a closed container playing a sound (1023), and the two player ids above.

---

**Progressive update**: checkpoint 2026-12-24 05:50 — Phase 3 is done and waiting for its commit; Phase 4 is next, with Q11 to Q15 answered.
**Progressive update**: checkpoint 2026-12-24 16:11 — Phase 3 is committed as 1b1483f7e; Phase 4 is done and staged by the next commit; Phase 5 waits for David's answers to Q16, Q17 and Q18.
**Progressive update**: session completed 2026-12-24 18:48 — The zoo comparison is confirmed from its saved output; the four Phase 4 calls David has not ruled on are filed as 1025; Phase 5 has not started and waits for Q16, Q17 and Q18.
