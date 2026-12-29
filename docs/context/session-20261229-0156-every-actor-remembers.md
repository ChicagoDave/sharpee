# Session Summary: 2026-12-29 (CST) - every-actor-remembers

## Goals
- Review everything built and planned for memory (ADR-418), the Chord syntax above all, and make it smaller if it is too large. David: "I'm a little concerned we've overcooked it".
- Record the smaller design in the ADR, the listing and the plan.
- Build Phase 5, the smaller memory record, and start Phase 6.

## Phase Context
- **Plan**: `docs/work/every-actor-remembers/plan.md`, build ADR-418 (11 phases). Phases 1 to 5 are DONE.
- **Phase executed**: Phase 5, "The memory record becomes the smaller one" (Large). The session flipped it to DONE and advanced the plan.
- **Tool calls used**: 117 for the whole session, against Phase 5's 400
- **Phase outcome**: Completed under budget
- **Out-of-scope changes** (from the Phase 5 flip):
  - out of scope: docs/architecture/adrs/adr-418-every-actor-remembers-what-it-perceives.md
  - out of scope: docs/architecture/adrs/INDEX.md
  - out of scope: docs/work/every-actor-remembers/census.md
  - out of scope: docs/work/every-actor-remembers/listing.md
  - out of scope: packages/branch-tester/tests/claim-identity.test.ts
  - out of scope: packages/engine/src/turn/enrich-events.ts
  - out of scope: packages/engine/src/turn/execute-command.ts
  - out of scope: packages/engine/src/turn/opening.ts
  - out of scope: packages/parser-en-us/tests/grammar-scope-resolver-bases.test.ts
  - out of scope: packages/stdlib/src/scope/scope-resolver.ts
  - out of scope: packages/world-model/src/world/WorldModel.ts
  - out of scope: stories/dungeo/src/version.ts

## Completed

### The review
- The design approved on 2026-12-28 would add 27 forms to Chord, plus four forms for spans of turns. Memory quality was said twice, by a word (`fading`) and by a number of turns. Most of the record's complexity served one statement, the block over a span of turns.
- An earlier design for the old Phase 5 ("visited" becoming `been-in` and `arrived`) was shown to David before he paused the work. It is replaced.
- Small stories run on the existing bundle showed that REMEMBER needs no syntax of its own for its text (evidence: run again for this write, 2026-12-29 02:20, exit 0 each):
  - `on Ann smelling` on the key prints only the clause's text, in place of the standard line.
  - `on the player examining while not the player has the brass key` does the same when the condition holds.
  - `after the player smelling` prints the standard line and then the clause's text.
  - `make Ann know the slate-fall, witnessed` compiles and works, and a later `while the player knows the slate-fall` reads it.
- Two limits showed in the same runs. A thing cannot have two `on` clauses for one action, even with different `while` conditions (`analysis.duplicate-clause`); the listing uses one clause with `phrase … when` lines. A thing's own `on` clause for an action the story defines is refused (`analysis.story-action-on-clause`), so A6 depends on `remembering` being a standard action.

### The records
- **ADR-418, Amendment 1** (A1 to A9), ACCEPTED. A8 lists what is given up. The Summary line is rewritten and `INDEX.md` rebuilt (evidence: `adr-index.sh --check`, 02:20, exit 0).
- **`listing.md`, section 4**: the approved listing. Sections 2 and 3 stay as a record of the earlier design.
- **`plan.md`**: Phases 5 to 8 replaced, Phases 9 to 11 corrected, still 11 phases. A new section says which rulings and readings no longer apply.
- The first write of this summary added evidence marks to the Demonstrated lines of Phases 1 to 4, which had none.
- These documents were committed as `9a6db0997`. That commit also moved `session-20261228-0315-main.md` to `docs/context/archive/`.

### Phase 5, the smaller record
- **`MemoryTrait`** holds, for each thing, person or room, the marks (`seen`, `examined`, `been-in`, `given`), the last place and the last turn. Forgotten memories are kept apart. The trait also holds the person's usual length and the current setting: stopped, or a number of turns.
- **`MemoryBehavior`** has `remember`, `rememberEverything`, `forget`, `forgetEverything`, `stopRemembering`, `rememberFor`, `startRemembering` and `setUsualLength` in place of the earlier author functions. An author's change returns one of three events, none with a message.
- **The memory dimension is gone** from the character vocabulary, the presets, the manifest generator and Chord's generated manifest. There are five cognitive dimensions again.
- **Story events are no longer remembered.** Passing touches and sounds are remembered when they happen, not collected until the turn ends.
- The memory source went from 934 lines to 566 (evidence: counted for this write against `9a6db0997`).
- **Deleted**: `packages/world-model/src/traits/memory/stretches.ts`, which David approved by name, and `packages/engine/src/events/impressions.ts`. For the second, the session told David his next answer would confirm it unless he said to keep it; he replied with the principle in Key Decision 5 and did not object.

### The review of Phase 5
- `mutation-verification` read the first version. It found two defects: a touch earlier in the turn undid a later `forget`, and a deleted thing came back the same way.
- It also found an unclear rule for `remember everything`, a wrong comment and four test gaps. The session fixed all of these, with tests. The review was not run again on the fixed code.

## Key Decisions

### 1. A smaller memory design ([ADR-418](../architecture/adrs/adr-418-every-actor-remembers-what-it-perceives.md), Amendment 1)
David: "yes, approve Amendment 1 and the listing". Chord gets ten rows of forms: the lines `remembers for <n> turns` and `remembers <subject>`, five `make` statements, the conditions `remembers`, `has seen` and `has examined`, and `must be remembered`. Memory is lasting when nothing is said.

### 2. The wording, chosen by David
- He set aside `set Ann's memory to off` and asked for the length to be part of a `make` statement. He picked `make Ann remember for 5 turns`.
- He set aside `memory: 12 turns` and `memory: lasting`. A person `remembers for 12 turns`, and there is no default for the whole story.

### 3. What is given up (A8)
The memory dimension with `fading` and `fleeting`, a story-wide length, blocking or erasing past turns, named moments, feelings on memories, memories of story events, and `has heard`, `has smelled` and `has touched`. Each can be added when a story needs it.

### 4. Go for Phase 5
David: "yes to all, commit the docs and start Phase 5". This approves the reworked plan, the commit, and deleting `packages/world-model/src/traits/memory/stretches.ts`.

### 5. A story's dead ends are its author's concern (ADR-418, Amendment 1, A4)
David: "the logic of memory is entirely the authors", then "my point is - if the author constructs a story that prevents progress or completion, that's on them and the IDE might be able to warn them, but it's the author's concern - we can't design Chord to challenge every dead end". So a statement does what it says, and Chord adds no guard. `remember everything` brings back all that was forgotten and all that had faded, and none of it fades again.

### 6. Go for Phase 6
David: "yes, commit Phase 5 and start Phase 6".

## Next Phase
- **Phase 6**: ""Visited" becomes `been-in` on each actor's memory of a room": the room's shared visited flag goes, and going, looking, the room snapshot, the transcript tester and Dungeo's three commands read the actor's own mark. Chapters are not touched.
- **Tier**: Medium (250 tool-call budget)
- **Entry state**: met. Phase 5 is DONE and David has given the go. No code yet.

## Open Items

### Short Term
- 1003: ADR-418 (memory): settle three points before its build is planned. Amendment 1 changes the answer to its first point: REMEMBER has no `events` slice. Phase 10 answers and closes it.
- 1012: stdlib: StandardWitnessSystem is an unused second answer to who perceives an event. The code went in Phase 3.
- 1059: "You can't see any it here.": a story command quotes a pronoun back as a noun
- 1060: devkit: the basic-story fixture does not typecheck, and no test in the usual runs compiles or plays it

### Long Term
- 1058: A dead character who goes on acting, as a ghost or spirit, has no representation

## Files Modified

**Documents** (5 files):
- `docs/architecture/adrs/adr-418-every-actor-remembers-what-it-perceives.md` - Amendment 1, then A4's two added rules
- `docs/architecture/adrs/INDEX.md` - rebuilt
- `docs/work/every-actor-remembers/listing.md` - section 4
- `docs/work/every-actor-remembers/plan.md` - Phases 5 to 11 reworked, Phase 5 DONE, Phase 6 CURRENT
- `docs/work/every-actor-remembers/census.md` - section 7, Dungeo's time after Phase 5

**Source** (18 files):
- `packages/world-model/src/` - `traits/memory/memoryTrait.ts`, `traits/memory/memoryBehavior.ts`, `traits/memory/stretches.ts` (deleted), `traits/character-model/character-vocabulary.ts`, `world/RecallBehavior.ts`, `world/WorldModel.ts`
- `packages/engine/src/` - `turn/form-memories.ts`, `turn/context.ts`, `turn/enrich-events.ts`, `turn/execute-command.ts`, `turn/opening.ts`, `game-engine.ts`, `events/impressions.ts` (deleted)
- `packages/character/src/` - `act-detection/act-detection.ts`, `apply-compiled.ts`, `cognitive-presets.ts`
- `packages/stdlib/src/scope/scope-resolver.ts`
- `tools/repokit/src/commands/manifest.ts`

**Tests** (13 files): in world-model, engine, character, chord, stdlib, story-loader, parser-en-us and branch-tester. Most of the change is in `memory.test.ts` and `memory-forming.test.ts`.

**Generated** (6 files): `packages/chord/src/character-manifest.ts`, four pages of `packages/sharpee/docs/genai-api/`, and `stories/dungeo/src/version.ts`

## Notes

**Session duration**: about 45 minutes so far

**Approach**: review first, probe the existing language, settle the wording with David, then write the records and build Phase 5.

**Known limit**: when one clause on a touch makes the toucher forget the thing and also takes it away, the touch is recorded after the clause and is remembered. It is on Phase 5's Demonstrated line and has no issue.

**Not marked in the plan**: Phase 5's Demonstrated line has no evidence mark yet, because this write was told to change only the summary. The evidence is under Test Coverage Delta.

**Not run**: Chord Ava's tests, which Phase 9 runs.

---

## Session Metadata

- **Session**: c44aec
- **Status**: IN-FLIGHT
- **Blocker** (if any): N/A
- **Blocker Category**: N/A
- **Estimated Remaining** (if incomplete): N/A
- **Rollback Safety**: safe to revert
- **Commits**: `9a6db0997` — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261229-0156-every-actor-remembers.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: the bundle from Phase 4 (built 01:44) for the probes
- **Prerequisites discovered**: None

## Architectural Decisions

- ADR-418, Amendment 1: a smaller memory record and ten rows of Chord forms, replacing D4 to D10, D13 to D17 and parts of D20
- ADR-418, A4: a statement does what it says, and Chord does not guard against dead ends
- Pattern applied: a clause on a thing replaces a standard action's text, so REMEMBER uses it too

## Mutation Audit

- Files with state-changing logic modified: `memoryBehavior.ts`, `form-memories.ts` and the engine's turn files that call it, `WorldModel.ts`
- Tests verify actual state mutations (not just events): YES. `memory.test.ts` asserts on the trait and on what `RecallBehavior` answers after each change (evidence: world-model 1,778 and engine 1,015 passed in `test:ci`, finished 2026-12-29 02:34:35, after the last source edit at 02:32:25)

## Test Coverage Delta

- Tests added or renamed: 35 test cases in the diff, with 44 taken out. The smaller design has fewer rules to test.
- Tests passing on the final code: 14,229 across `test:ci`, and 201 in `test:scripts`. The count before Phase 5 was not taken.
- Evidence, all from 2026-12-29 and read for this write:
  - `test:ci`: 74 of 74 tasks, no failure, 02:34:35. Stdlib 2,081 and story-loader 2,039 are among them.
  - `pnpm test:scripts`: 201 of 201, 02:35:02.
  - Testing surface: 386 of 386, 02:35:28.
  - Dungeo's chain: all passed, 02:35:24. It took 7.03, 7.05 and 7.00 seconds.
  - Dungeo's unit transcripts: 10 failed, 02:35:31. The event log shows this run as "Tests failed". The baseline and every earlier phase also have 10, and no line differs from Phase 4 (issue 818).
  - `compare.py` on the Phase 4 and Phase 5 outputs, run again at 02:37: no line moved in any of the ten files, so the eight test stories print what they did.
  - `./repokit` `manifest`, `aliases`, `protocol`, `grammar` and `ebnf` with `--check`, run at 02:37: exit 0 each.
- Known untested areas: Chord Ava, and the known limit above. The Chord forms of Amendment 1 are not built until Phase 8.

---

**Progressive update**: checkpoint 2026-12-29 02:21 — the memory design made smaller at David's word, ADR-418 amended, the listing and plan reworked, and Phase 5 about to start
**Progressive update**: checkpoint 2026-12-29 02:38 — Phase 5 built, reviewed, fixed and DONE; David's rule on dead ends recorded; Phase 6 is CURRENT with no code
