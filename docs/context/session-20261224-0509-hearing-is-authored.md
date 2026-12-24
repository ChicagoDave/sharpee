# Session Summary: 2026-12-24 - hearing-is-authored (started 05:07 CST)

## Goals
- Phase 3 of the ADR-401 plan: list every story, test and recording in which a sound would reach a hearer differently, get David's ruling on each, then change how sounds are delivered.

## Phase Context
- **Plan**: Build ADR-401, hearing is authored (`docs/work/hearing-is-authored/plan.md`)
- **Phase executed**: Phase 3, "A sound is heard only where the story says: the census, then the change"
- **Tool calls used**: 97 / 400 when the state file was read for this write. The budget is Phase 4's; the count covers the whole session.
- **Phase outcome**: Completed under budget
- **Out-of-scope changes**: files the phase flip listed as outside the phase's Files line:
  - Written by the build: `packages/sharpee/docs/genai-api/index.md`, `packages/sharpee/docs/genai-api/stdlib.md`, `packages/sharpee/docs/genai-api/world-model.md`, `stories/dungeo/src/version.ts`
  - Approved by David: `packages/stdlib/src/actions/standard/smelling/smelling.ts`, `packages/world-model/src/world/HearingBehavior.ts`, `packages/world-model/src/world/SmellBehavior.ts`, `packages/world-model/src/world/index.ts` and their two tests, `scripts/__tests__/generate-chord-appendices.test.ts`, `stories/character-acceptance/chord/phase8-scenes.story`

## Completed

### The census
- `docs/work/hearing-is-authored/census-hearing.md` has 12 entries, each with David's ruling. He accepted the first 11 as proposed and left The Alderman's ways unmarked, so that story loses its overheard lines. Entry 12 was found later: a bare `listen` in Trait Field Test now names the chime as well as the bell. David ruled to re-record that card.

### Hearing
- A sound reaches another room only over a way marked `audible`, or for a hearer with acute hearing. The delivery, LISTEN and `canPerceive(…, 'hearing')` all ask `HearingBehavior`, as `can hear` already did.
- `HearingBehavior.hearersInReach` finds who a sound could reach. When there is nobody, nothing is propagated and no event is made.
- A sound in the hearer's own room arrives at its own loudness, no longer always `full`.
- A sound's line depends on the room: `heard:` in the sound's own room, `heard from afar:` in any other.

### Smell
- The smell rule moved out of the scope resolver and the smelling action into `packages/world-model/src/world/SmellBehavior.ts`. Its answers are the same.

### A fault found in review
- `mutation-verification` found that a bare `listen` could name a far thing the author keeps in scope, although the hearing rule says it is not heard. This is fixed and tested, along with the other test gaps it listed, except the one under Notes.

## Key Decisions

### 1. Q9 B: smell moves as well as hearing
This settles #1009. It is still open on GitHub and will close when a commit saying "closes #1009" reaches main. #1013 stays open.

### 2. Q10 A: the line is chosen by room
`heard:` and `heard from afar:` no longer depend on how clearly the sound arrives.

### 3. Q11 to Q15 are all A
David answered "commit it, then all A for Phase 4". The plan does not have these answers yet; they are to be written into it after this commit.
- Q11: taking is a whisper.
- Q12: breaking makes its own `normal` sound beside its cause's, revealing is silent, and each thing taken by `take all` makes its own sound.
- Q13: the engine keeps, for the turn only, who perceived each act that has a sound side.
- Q14: the player's conversation acts make a `normal` speech sound in every story.
- Q15: no new rule for an author's line in a dark room. The guide will say that a line heard in the dark is a sound's `heard:` line.

## Next Phase
- **Phase 4**: "An act has a sound side, and a story turns it on". It is CURRENT and not started.
- **Tier**: Large (400 tool-call budget)
- **Entry state**: Phase 3 is DONE and David has answered Q11 to Q15. The first step is a draft of the heard lines, `docs/work/hearing-is-authored/heard-lines-draft.md`. No line goes into `packages/lang-en-us/src/` before David approves the draft.

## Open Items

### Short Term
- 1023: `play sound` is always normal, so a loud thing in a closed container is not heard when it plays a sound, though `can hear` says it is

### Long Term
- 1013: engine: the prose handler for heard sounds decides for itself whether the player was the listener

## Files Modified

**World model** (5 files):
- `packages/world-model/src/world/HearingBehavior.ts` - `hearersInReach`
- `packages/world-model/src/world/SmellBehavior.ts` - new, the smell rule
- `packages/world-model/src/world/index.ts` - exports `SmellBehavior`
- `packages/world-model/tests/unit/world/hearing-behavior.test.ts`, `smell-behavior.test.ts` (new)

**Engine** (10 files):
- `packages/engine/src/sound/dispatcher.ts`, `propagation.ts`, `index.ts` - delivery by the hearing rule
- `packages/engine/src/turn/sound-dispatch.ts` - reads the player's location from the engine's Player
- `packages/engine/src/prose-pipeline/handlers/audibility.ts` - picks the line by room
- `packages/engine/tests/sound/` (four files) and `packages/engine/tests/prose-pipeline/handlers/audibility.test.ts`

**Stdlib** (11 files):
- `packages/stdlib/src/scope/scope-resolver.ts`, `packages/stdlib/src/services/PerceptionService.ts` - ask the hearing rule; the scope resolver asks the smell rule too
- `packages/stdlib/src/actions/standard/listening/listening.ts`, `packages/stdlib/src/actions/standard/smelling/smelling.ts`
- Seven test files under `packages/stdlib/tests/`

**Story loader** (4 files):
- `packages/story-loader/src/loader.ts` - registers a sound's two lines by room
- `packages/story-loader/tests/adr-401-hearing-is-authored.test.ts` (new), `adr-374-lamps-sound-runtime.test.ts`, `gh-713-sound-heard-lines.test.ts`

**Stories and scripts** (4 files):
- `stories/trait-field-test/trait-field-test.story` and its `tftroot1.json`, `stories/character-acceptance/chord/phase8-scenes.story` - ways marked `audible`, one card re-recorded
- `scripts/__tests__/generate-chord-appendices.test.ts` - expects the `hear` that Phase 2 added to the grammar

**Generated by the build** (4 files): the three API reference pages and `stories/dungeo/src/version.ts`

**Plan and records** (4 files): `docs/work/hearing-is-authored/plan.md`, `docs/work/hearing-is-authored/census-hearing.md` (new), this summary, and the previous session's summary, whose activity log the hook extended

## Notes

**Session duration**: about 40 minutes so far

**Approach**: The change was first tried in the working tree and every suite and story was run on it. David ruled on what moved, and then the change was finished.

- No test tells `engine.player.viewpointId` from `engine.context.player.id` in the sound stage, because both give the same id today.
- The test trees of upps (17 cards), wumpus (6) and The Alderman (1) fail as many cards as on the unchanged code. The Secret Letter does not compile, as before (#847).
- #751 and #753 now have their test and their answer. The plan answers them on GitHub in Phase 7, so both are still open.
- The session state file gives the summary prefix as `20261224-0507`. This file was created as `0509` and keeps that name.

---

## Session Metadata

- **Session**: 7b6656
- **Status**: IN-FLIGHT
- **Blocker**: N/A
- **Blocker Category**: N/A
- **Estimated Remaining**: N/A
- **Rollback Safety**: safe to revert
- **Commits**: none before this write — this write is staged by the next commit (rule 18), together with all of Phase 3; its hash is in `git log -- docs/context/session-20261224-0509-hearing-is-authored.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Phases 1 and 2 done; David's answers to Q9 and Q10
- **Prerequisites discovered**: None

## Architectural Decisions

- ADR-401 D1, D2, D3 and D5 applied: who hears, over which ways, and one rule that every reader asks. No ADR was written or changed.
- Pattern applied: one system in `packages/world-model` per sense (ADR-379), now for smell as well as hearing.

## Mutation Audit

- Files with state-changing logic modified: none change the world. `packages/engine/src/sound/dispatcher.ts` makes the heard events, and `packages/story-loader/src/loader.ts` registers the lines.
- Tests verify actual state mutations (not just events): N/A for the world. The heard events and the lines the player reads are checked on the real engine (evidence: `adr-401-hearing-is-authored.test.ts` 15 of 15 and `dispatcher.test.ts` 12 of 12 in the `turbo run test:ci` that ended 2026-12-24 05:40:09 CST, after the last source and test edit at 05:39:17).

## Test Coverage Delta

- Test files added: 2 (`adr-401-hearing-is-authored.test.ts` with 15 tests, `smell-behavior.test.ts` with 6)
- Tests passing at the end of Phase 1, and now: world-model 1721 → 1734, engine 929 → 933, stdlib 2019 → 2024 (evidence: the plan's Phase 1 line, and the same `turbo run test:ci`, 74 of 74 tasks). Story-loader: 1848 now.
- Also passing: `pnpm test:scripts` 195 of 195 and testing-surface 386 of 386 (saved output, 2026-12-24 05:46:57 CST). The event log's row for that run says only "status unverified".
- Dungeo: the walkthrough chain (5,626 lines) and unit transcripts (22,083 lines, with the same 10 failures) print the same as before once times and ids are masked (outputs of 05:40:59 and 05:41:07 CST, compared again by the summary writer).
- Known untested areas: a loud thing in a closed container playing a sound (1023), and the two player ids above.

---

**Progressive update**: checkpoint 2026-12-24 05:50 — Phase 3 is done and waiting for its commit; Phase 4 is next, with Q11 to Q15 answered.
