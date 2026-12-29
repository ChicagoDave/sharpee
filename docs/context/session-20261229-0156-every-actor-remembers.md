# Session Summary: 2026-12-29 (CST) - every-actor-remembers

## Goals
- Review everything built and planned for memory (ADR-418), the Chord syntax above all, and make it smaller if it is too large. David: "I'm a little concerned we've overcooked it".
- Record the smaller design in the ADR, the listing and the plan.
- Build Phase 5, the smaller memory record.
- Build Phase 6, which makes a first visit to a room each person's own.

## Phase Context
- **Plan**: `docs/work/every-actor-remembers/plan.md`, build ADR-418 (11 phases). Phases 1 to 6 are DONE.
- **Phases executed**: Phase 5, "The memory record becomes the smaller one" (Large), and Phase 6, ""Visited" becomes `been-in` on each actor's memory of a room" (Medium). The session flipped each to DONE and advanced the plan.
- **Tool calls used**: 176 for the whole session, against budgets of 400 for Phase 5 and 250 for Phase 6
- **Phase outcome**: Both completed under budget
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
- **Out-of-scope changes** (from the Phase 6 flip):
  - out of scope: packages/engine/src/turn/opening-look.ts
  - out of scope: packages/sharpee/docs/genai-api/if-domain.md
  - out of scope: packages/sharpee/docs/genai-api/index.md
  - out of scope: packages/sharpee/docs/genai-api/tooling.md
  - out of scope: packages/sharpee/docs/genai-api/world-model.md
  - out of scope: packages/stdlib/src/actions/standard/looking/looking-data.ts
  - out of scope: packages/transcript-tester/src/command-core.ts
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
- Phase 5 was committed as `9d2bcd3b3`.

### Phase 6, first visits
- **The room's shared flag is gone**: `RoomTrait.visited`, `RoomBehavior.markVisited`, `RoomBehavior.hasBeenVisited` and the event name `ROOM_FIRST_ENTERED`, which nothing received.
- **Going and looking** ask whether the person acting remembers having been in the room, then mark that they have. This holds for every actor, so one person's visit no longer uses up another's first-visit description.
- **The room snapshot, the transcript tester and Dungeo's three debugging commands** (`do`, `dr` and room-info) ask about the player. The transcript tester's trait snapshot now carries an `unvisited` field, because the code that prints it has no world to ask.
- **Chapters did not change.** They keep their own key in world state, so a chapter that waits on an arrival begins even when the player has stopped remembering.
- **What moved in the output**: 122 `firstVisit` values in the event log of Dungeo's unit transcripts. 120 are the thief's, from true to false; one of the thief's and one of the Dungeon Master's go from false to true. The field used to say whether the player had been in the room, and now says whether the one who moved has. No text the player reads moved. Census section 8 has the table.
- **Three failures on the way**, each reported to David before it was fixed:
  - The first build failed on a type error in `stories/dungeo/src/actions/gdt/commands/do.ts`.
  - In the first full run, 72 of 74 tasks passed. The new two-person test still had Bea as the player where it expected Cal.
  - In the same run the claims walk found 16 states where the plan had predicted 4. The prediction was wrong, because the walk also counts the chapters' record of rooms arrived in. The test expects 16 again.
- **`mutation-verification`** read the source before the test fixes. It found no failed mutation, two test gaps, some stale comments and a website page that needs a change. Both gaps have tests, the comments are fixed, and the page is in Phase 10 of the plan. The review was not run again. [reported by session, unverified]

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

### 7. Fixing the Phase 6 failures, and the moved entries
David, on the build: "yes, make the fix, rebuild and run every suite". On the two tests and the 122 values: "yes, accept the moved entries, fix the tests and rerun".

### 8. Two cases left as they are
Both follow Key Decision 5. A person with a short memory who waits in a dark room can forget having entered it. A person who was only placed in a room has not been in it until they look or walk in.

## Next Phase
- **Phase 7**: "REMEMBER, the standard command": a `remembering` action in stdlib, with its grammar, its texts and the `examined` mark that examining sets.
- **Tier**: Large (400 tool-call budget)
- **Entry state**: not yet met. Phase 6 is DONE, but David has still to see the grammar and say go on stdlib, parser-en-us, lang-en-us and the alias map. No code yet.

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
- `docs/work/every-actor-remembers/plan.md` - Phases 5 to 11 reworked, Phases 5 and 6 DONE, Phase 7 CURRENT, and a website page added to Phase 10
- `docs/work/every-actor-remembers/census.md` - section 7, Dungeo's time after Phase 5, and section 8, first visits after Phase 6

**Source, Phase 5** (18 files):
- `packages/world-model/src/` - `traits/memory/memoryTrait.ts`, `traits/memory/memoryBehavior.ts`, `traits/memory/stretches.ts` (deleted), `traits/character-model/character-vocabulary.ts`, `world/RecallBehavior.ts`, `world/WorldModel.ts`
- `packages/engine/src/` - `turn/form-memories.ts`, `turn/context.ts`, `turn/enrich-events.ts`, `turn/execute-command.ts`, `turn/opening.ts`, `game-engine.ts`, `events/impressions.ts` (deleted)
- `packages/character/src/` - `act-detection/act-detection.ts`, `apply-compiled.ts`, `cognitive-presets.ts`
- `packages/stdlib/src/scope/scope-resolver.ts`
- `tools/repokit/src/commands/manifest.ts`

**Source, Phase 6** (14 files):
- `packages/world-model/src/traits/room/` - `roomTrait.ts`, `roomBehavior.ts`
- `packages/if-domain/src/events.ts`
- `packages/stdlib/src/actions/` - `base/snapshot-utils.ts`, `standard/going/going.ts`, `standard/looking/looking.ts`, `standard/looking/looking-data.ts` (comments only)
- `packages/transcript-tester/src/` - `command-core.ts`, `trait-formatter.ts`, `types.ts`
- `packages/engine/src/turn/opening-look.ts` (comment only)
- `stories/dungeo/src/actions/` - `gdt/commands/do.ts`, `gdt/commands/dr.ts`, `room-info/room-action.ts`

`packages/engine/examples/basic-demo.ts` also lost the old flag.

**Tests, Phase 5** (13 files): in world-model, engine, character, chord, stdlib, story-loader, parser-en-us and branch-tester. Most of the change is in `memory.test.ts` and `memory-forming.test.ts`.

**Tests, Phase 6** (13 files): in world-model, engine, stdlib, story-loader, branch-tester and transcript-tester. The main ones are `adr-418-every-actor-remembers.test.ts`, `visited-guard.test.ts` and the new `packages/transcript-tester/tests/unvisited-room.test.ts`.

**Generated**: `packages/chord/src/character-manifest.ts`, pages of `packages/sharpee/docs/genai-api/`, and `stories/dungeo/src/version.ts`

## Notes

**Session duration**: about 55 minutes so far

**Approach**: review first, probe the existing language, settle the wording with David, then write the records and build Phases 5 and 6.

**Known limit**: when one clause on a touch makes the toucher forget the thing and also takes it away, the touch is recorded after the clause and is remembered. It is on Phase 5's Demonstrated line and has no issue.

**Not run**: Chord Ava's tests, which Phase 9 runs.

---

## Session Metadata

- **Session**: c44aec
- **Status**: IN-FLIGHT
- **Blocker** (if any): N/A
- **Blocker Category**: N/A
- **Estimated Remaining** (if incomplete): N/A
- **Rollback Safety**: safe to revert
- **Commits**: `9a6db0997`, `9d2bcd3b3` — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261229-0156-every-actor-remembers.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: the bundle from Phase 4 (built 01:44) for the probes
- **Prerequisites discovered**: None

## Architectural Decisions

- ADR-418, Amendment 1: a smaller memory record and ten rows of Chord forms, replacing D4 to D10, D13 to D17 and parts of D20
- ADR-418, A4: a statement does what it says, and Chord does not guard against dead ends
- ADR-418, D16 as Amendment 1's A7 leaves it: a first visit is each actor's own, and chapters keep their own record
- Pattern applied: a clause on a thing replaces a standard action's text, so REMEMBER uses it too

## Mutation Audit

- Files with state-changing logic modified: in Phase 5, `memoryBehavior.ts`, `form-memories.ts` and the engine's turn files that call it, and `WorldModel.ts`; in Phase 6, `going.ts`, `looking.ts` and `roomBehavior.ts`
- Tests verify actual state mutations (not just events): YES. `memory.test.ts` asserts on the trait and on what `RecallBehavior` answers after each change. `visited-guard.test.ts` and `adr-418-every-actor-remembers.test.ts` assert on who has the `been-in` mark after a move or a look (evidence: `test:ci` 74 of 74 tasks, log finished 2026-12-29 02:49:18, after the last source and test edit at 02:47:31)
- Dungeo's `do`, `dr` and room-info commands only read, and this write did not look for a test of their new lines.

## Test Coverage Delta

- Phase 5: 35 test cases added or renamed and 44 taken out. The smaller design has fewer rules to test.
- Phase 6: five new test cases, two taken out and six renamed.
- Tests passing in `test:ci`: 14,229 after Phase 5, 14,232 after Phase 6. The count before Phase 5 was not taken.
- Evidence for Phase 6, all from 2026-12-29 on the bundle built at 02:47:58, and read for this write:
  - `test:ci`: 74 of 74 tasks, 02:49:18. World-model 1,776, engine 1,015, stdlib 2,082, story-loader 2,042, branch-tester 579 and transcript-tester 400.
  - `pnpm test:scripts`: 201 of 201, 02:49:45.
  - Testing surface: 386 of 386, 02:50:12.
  - Dungeo's chain: 949 passed, 02:50:07. The three timed runs took 6.94, 7.13 and 6.95 seconds.
  - Dungeo's unit transcripts: 1,715 passed and 10 failed, 02:50:15. The event log shows this run as "Tests failed". The 10 are the known failures (issue 818).
  - `compare.py` on the Phase 5 and Phase 6 outputs, run again for this write: no line moved in the chain or the eight test stories. In the unit transcripts 122 lines changed, and all 122 have `firstVisit` in them.
  - The eight test stories exit 0. [reported by session, unverified: the exit codes are not in the logs]
  - `./repokit` `manifest`, `aliases`, `protocol`, `grammar` and `ebnf` with `--check`, run for this write at 02:51: exit 0 each.
  - A search for `RoomTrait.visited`, `markVisited` and `hasBeenVisited` in the TypeScript of `packages/` and `stories/`, run for this write: nothing found.
- Evidence for Phase 5, read for the write at 02:38: `test:ci` 74 of 74 tasks at 02:34:35, `test:scripts` 201, testing surface 386, Dungeo's chain all passed in about 7 seconds, and no line moved against Phase 4.
- Known untested areas: Chord Ava, and the known limit above. The Chord forms of Amendment 1 are not built until Phase 8.

---

**Progressive update**: checkpoint 2026-12-29 02:21 — the memory design made smaller at David's word, ADR-418 amended, the listing and plan reworked, and Phase 5 about to start
**Progressive update**: checkpoint 2026-12-29 02:38 — Phase 5 built, reviewed, fixed and DONE; David's rule on dead ends recorded; Phase 6 is CURRENT with no code
**Progressive update**: checkpoint 2026-12-29 02:51 — Phase 5 committed; Phase 6 built, tested and DONE, with 122 moved event-log values accepted by David; Phase 7 is CURRENT and waits for his go on its grammar
