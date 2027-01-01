# Session Summary: 2026-12-29 (CST) - every-actor-remembers

## Goals
- Review everything built and planned for memory (ADR-418), the Chord syntax above all, and make it smaller if it is too large. David: "I'm a little concerned we've overcooked it".
- Record the smaller design in the ADR, the listing and the plan.
- Build Phase 5, the smaller memory record.
- Build Phase 6, which makes a first visit to a room each person's own.
- Build Phase 7, the standard command REMEMBER.

## Phase Context
- **Plan**: `docs/work/every-actor-remembers/plan.md`, build ADR-418 (11 phases). Phases 1 to 7 are DONE.
- **Phases executed**: Phase 5, "The memory record becomes the smaller one" (Large), Phase 6, ""Visited" becomes `been-in` on each actor's memory of a room" (Medium), and Phase 7, "REMEMBER, the standard command" (Large). The session flipped each to DONE and advanced the plan.
- **Tool calls used**: about 290 for the whole session, against budgets of 400 for Phase 5, 250 for Phase 6 and 400 for Phase 7
- **Phase outcome**: All three completed under budget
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
- **Out-of-scope changes** (from the Phase 7 flip):
  - out of scope: docs/architecture/adrs/adr-418-every-actor-remembers-what-it-perceives.md
  - out of scope: packages/if-domain/src/vocabulary-contracts/vocabulary-types.ts
  - out of scope: packages/lang-en-us/src/data/words.ts
  - out of scope: packages/lang-en-us/src/language-provider.ts
  - out of scope: packages/lang-en-us/src/message-preview.ts
  - out of scope: packages/sharpee/docs/genai-api/ (if-domain.md, index.md, lang.md, stdlib.md, world-model.md)
  - out of scope: packages/world-model/src/traits/identity/noun-match.ts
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
- Phase 6 was committed as `34c444095`.

### Phase 7, REMEMBER
- **The command** is a new standard action, `remembering`, in stdlib. `remember` alone asks what to remember and names only the lists that have something in them. `remember places` (or `locations`), `remember things` (or `objects`) and `remember people` list what the player remembers. `remember the brass key` calls one thing, person or place to mind, wherever the player is. Every form takes a turn.
- **Scenery** is left out of `remember things` until the player has examined it. Examining now sets the `examined` mark on the examiner's memory. Examining oneself sets no mark.
- **Two things that look alike** are counted together, as a room lists them: "a brass key and two coins".
- **A name that fits nothing remembered** gets "You don't remember any such thing." An action can now name its own message for this (`notFoundMessage` in its metadata). Every other command keeps "You can't see any such thing."
- **A story's own text** is an `on the player remembering` clause on the thing, person or room. It prints in place of the standard line.
- **Six new messages** can be reworded: `remembering-what`, `remembering-nothing`, `remembering-listed`, `remembering-none-of-those`, `remembering-remembered` and `remembering-no-memory`. The words for the three lists belong to the language package (`memoryKinds`).
- **The website's stdlib reference** has an entry for the command. `docs/work/every-actor-remembers/release-note-entries.md` is new and holds the release notes so far.
- **The first full run failed** (03:02:33, 71 of 74 tasks). The log shows 16 failed tests: 12 in engine, 3 in devkit and 1 in lang-en-us. The message preview had no sample for the new list, which was a fault in the change. The new engine tests read the command prompt together with the reply, which was a fault in the tests.
- **`mutation-verification`** read this first version. The session took two fixes from it, and both have tests: two alike things were listed one by one, and an unknown name in a list of names got the old "can't see" line. The review was not run again on the fixed code.

### After Phase 7
- **`session-checkpoint`** ran at 03:40. It found no scope drift and no technical blocker. [reported by session, unverified]
- It named three leftovers, checked for this write:
  - Old build output of the two deleted files, `stretches` and `impressions`, is still in the `dist` and `dist-esm` folders of world-model and engine. Git ignores it.
  - The comment at `packages/branch-tester/src/claims/claim-identity.ts:88` says a memory holds "the turns it was perceived in". It now holds only the last turn.
  - The test name at `packages/character/tests/tick-phases/observe-substep.test.ts:124` still cites ADR-418 D10, which Amendment 1 replaced.
- **The plan** was corrected: Phase 7's Demonstrated line gives 16 failed tests for the first run, its Demonstration line names the engine and story-loader tests, and Phases 10 and 11 name two website pages, `looking-and-examining` and `the-first-visit-description`.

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

### 9. A shorter grammar for REMEMBER (ADR-418, Amendment 1, A6)
The session's first grammar had `remember seen things` and `remember examined things`. David: "these two bother me". Both went, and he said "yes, approve the shorter grammar and build Phase 7". An author can still tell the two apart with `has seen` and `has examined`, which Phase 8 builds. A plural that fits several remembered things asks "Which do you mean", as every other command does.

### 10. The Phase 7 fixes, and two behaviours left alone
David: "yes, make all the fixes, rebuild and rerun every suite". This also approved listing things and people as a room lists them. Two behaviours stay as they are for every command: a thing at hand is chosen over one elsewhere without asking, and several names in one REMEMBER get the bare question.

## Next Phase
- **Phase 8**: "Chord says what a person remembers": the ten rows of forms in Amendment 1 go into the Chord grammar, parser, analyzer and loader, with the claims and derived rule tests.
- **Tier**: Large (400 tool-call budget)
- **Entry state**: not yet met. Phase 7 is DONE, but David has still to say go on chord and story-loader. He was asked, and ran `/devarch:finalize` instead. No code yet.
- **Also to do in Phase 8**: correct the outdated comment and the outdated test name listed under "After Phase 7". The plan does not name them.
- **After it**: Phases 9 to 11, so four phases are left.

## Open Items

### Short Term
- 1003: ADR-418 (memory): settle three points before its build is planned. Amendment 1 changes the answer to its first point: REMEMBER has no `events` slice. Phase 10 answers and closes it.
- 1012: stdlib: StandardWitnessSystem is an unused second answer to who perceives an event. The code went in Phase 3.
- 1059: "You can't see any it here.": a story command quotes a pronoun back as a noun
- 1060: devkit: the basic-story fixture does not typecheck, and no test in the usual runs compiles or plays it

### Long Term
- 1058: A dead character who goes on acting, as a ghost or spirit, has no representation

## Files Modified

**Documents** (6 files):
- `docs/architecture/adrs/adr-418-every-actor-remembers-what-it-perceives.md` - Amendment 1, then A4's two added rules, then A6, A8 and A9 for the shorter grammar
- `docs/architecture/adrs/INDEX.md` - rebuilt
- `docs/work/every-actor-remembers/listing.md` - section 4
- `docs/work/every-actor-remembers/plan.md` - Phases 5 to 11 reworked, Phases 5 to 7 DONE, Phase 8 CURRENT, and two website pages added to Phases 10 and 11
- `docs/work/every-actor-remembers/census.md` - section 7, Dungeo's time after Phase 5, and section 8, first visits after Phase 6
- `docs/work/every-actor-remembers/release-note-entries.md` - new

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

**Source, Phase 7** (20 files):
- `packages/stdlib/src/` - `actions/standard/remembering/` (new, 3 files), `actions/standard/examining/examining.ts`, `actions/standard/index.ts`, `actions/lifecycle/registry.ts`, `actions/constants.ts`, `validation/command-validator.ts`
- `packages/lang-en-us/src/` - `actions/remembering.ts` (new), `actions/index.ts`, `data/verbs.ts`, `data/words.ts`, `language-provider.ts`, `message-contract.ts`, `message-preview.ts`
- `packages/engine/src/` - `command/command-executor.ts`, `prose-pipeline/handlers/command-failed.ts` (comment only)
- `packages/parser-en-us/grammar/standard-en-us.story`, `packages/if-domain/src/vocabulary-contracts/vocabulary-types.ts`, `packages/world-model/src/traits/identity/noun-match.ts` (a type only)

Also `packages/story-loader/src/message-alias-map.ts` and the website's `chord/stdlib/reference/content.mdx`.

**Tests, Phase 5** (13 files): in world-model, engine, character, chord, stdlib, story-loader, parser-en-us and branch-tester. Most of the change is in `memory.test.ts` and `memory-forming.test.ts`.

**Tests, Phase 6** (13 files): in world-model, engine, stdlib, story-loader, branch-tester and transcript-tester. The main ones are `adr-418-every-actor-remembers.test.ts`, `visited-guard.test.ts` and the new `packages/transcript-tester/tests/unvisited-room.test.ts`.

**Tests, Phase 7** (3 files): `packages/engine/tests/unit/remembering.test.ts` (new), `packages/story-loader/tests/adr-418-every-actor-remembers.test.ts` and `packages/stdlib/tests/unit/actions/lifecycle-registry.test.ts`.

**Generated**: `packages/chord/src/` (`character-manifest.ts`, `stdlib-manifest.ts`, `message-alias-catalog.ts`, `message-contract-table.ts`), `packages/parser-en-us/src/grammar.ts`, the website's `grammar-blocks.ts`, pages of `packages/sharpee/docs/genai-api/`, and `stories/dungeo/src/version.ts`

## Notes

**Session duration**: 2 hours 30 minutes by the clock (01:56 to 04:26), of which about 1 hour 15 minutes has no recorded activity (03:06 to 03:36 and 03:42 to 04:26)

**Approach**: review first, probe the existing language, settle the wording with David, then write the records and build Phases 5 to 7, one at a time on his word.

**Known limit**: when one clause on a touch makes the toucher forget the thing and also takes it away, the touch is recorded after the clause and is remembered. It is on Phase 5's Demonstrated line and has no issue.

**Phase 7's demonstration** named `pnpm --filter '@sharpee/stdlib' test remembering`. stdlib has no such test file, because the command's answers pass through the parser and the engine. The tests are in engine and story-loader, and the Demonstrated line says so.

**Not run**: Chord Ava's tests, which Phase 9 runs.

---

## Session Metadata

- **Session**: c44aec
- **Status**: COMPLETE (unverified: what the Phase 6 review and the session checkpoint found)
- **Blocker** (if any): N/A
- **Blocker Category**: N/A
- **Estimated Remaining** (if incomplete): N/A
- **Rollback Safety**: safe to revert
- **Commits**: `9a6db0997`, `9d2bcd3b3`, `34c444095` (local, not pushed) — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261229-0156-every-actor-remembers.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: the bundle from Phase 4 (built 01:44) for the probes
- **Prerequisites discovered**: None

## Architectural Decisions

- ADR-418, Amendment 1: a smaller memory record and ten rows of Chord forms, replacing D4 to D10, D13 to D17 and parts of D20
- ADR-418, A4: a statement does what it says, and Chord does not guard against dead ends
- ADR-418, D16 as Amendment 1's A7 leaves it: a first visit is each actor's own, and chapters keep their own record
- ADR-418, A6: REMEMBER has no how-words, has its own line for a name that fits nothing, and lists things as a room does
- Pattern applied: a clause on a thing replaces a standard action's text, so REMEMBER uses it too

## Mutation Audit

- Files with state-changing logic modified: in Phase 5, `memoryBehavior.ts`, `form-memories.ts` and the engine's turn files that call it, and `WorldModel.ts`; in Phase 6, `going.ts`, `looking.ts` and `roomBehavior.ts`; in Phase 7, `examining.ts`. `remembering.ts` changes nothing.
- Tests verify actual state mutations (not just events): YES. `memory.test.ts` asserts on the trait and on what `RecallBehavior` answers after each change. `visited-guard.test.ts` and `adr-418-every-actor-remembers.test.ts` assert on who has the `been-in` mark after a move or a look. `remembering.test.ts` asserts that examining marks the examiner's memory and nobody else's, and that REMEMBER leaves memory unchanged; the story-loader test asserts that a refused EXAMINE leaves no mark (evidence: `test:ci` 74 of 74 tasks, log finished 2026-12-29 03:38:48, after the last source and test edit at 03:36:49)
- Dungeo's `do`, `dr` and room-info commands only read, and this write did not look for a test of their new lines.

## Test Coverage Delta

- Phase 5: 35 test cases added or renamed and 44 taken out. The smaller design has fewer rules to test.
- Phase 6: five new test cases, two taken out and six renamed.
- Phase 7: 19 new tests, 16 in engine and 3 in story-loader.
- Tests passing in `test:ci`: 14,229 after Phase 5, 14,232 after Phase 6, 14,251 after Phase 7. The count before Phase 5 was not taken.
- Evidence for Phase 7, all from 2026-12-29 on the bundle built at 03:37:16, and read for this write:
  - `test:ci`: 74 of 74 tasks, 03:38:48. World-model 1,776, engine 1,031, stdlib 2,082, story-loader 2,045, lang-en-us 609 and devkit 318.
  - `pnpm test:scripts`: 201 of 201, 03:39:15. None of the six new messages is under "Never printed" in `logs/contract-recording.txt`.
  - Testing surface: 386 of 386, 03:39:41.
  - Dungeo's chain: 949 passed, 03:39:37. The three timed runs took 7.05, 6.89 and 7.01 seconds.
  - Dungeo's unit transcripts: 1,715 passed and 10 failed, 03:39:44. The event log shows this run as "Tests failed". The 10 are the known failures (issue 818).
  - `compare.py` on the Phase 6 and Phase 7 outputs, run for this write at 03:41: no line moved in any of the ten.
  - The eight test stories that have tests: `./sharpee test` exits 0 on each, run on copies for this write at 04:26. No source file has changed since the build.
  - `./repokit` `aliases`, `grammar`, `manifest`, `protocol` and `ebnf` with `--check`, run for this write at 03:40: exit 0 each.
- Evidence for Phase 6, read for the write at 02:51: `test:ci` 74 of 74 tasks at 02:49:18, `test:scripts` 201, testing surface 386, Dungeo's chain 949. Only the 122 `firstVisit` lines moved against Phase 5.
- Evidence for Phase 5, read for the write at 02:38: `test:ci` 74 of 74 tasks at 02:34:35, `test:scripts` 201, testing surface 386, Dungeo's chain all passed in about 7 seconds, and no line moved against Phase 4.
- Known untested areas: Chord Ava, and the known limit above. The Chord forms of Amendment 1 are not built until Phase 8.

---

**Progressive update**: checkpoint 2026-12-29 02:21 — the memory design made smaller at David's word, ADR-418 amended, the listing and plan reworked, and Phase 5 about to start
**Progressive update**: checkpoint 2026-12-29 02:38 — Phase 5 built, reviewed, fixed and DONE; David's rule on dead ends recorded; Phase 6 is CURRENT with no code
**Progressive update**: checkpoint 2026-12-29 02:51 — Phase 5 committed; Phase 6 built, tested and DONE, with 122 moved event-log values accepted by David; Phase 7 is CURRENT and waits for his go on its grammar
**Progressive update**: checkpoint 2026-12-29 03:42 — Phase 6 committed; the REMEMBER command built with a shorter grammar at David's word, fixed after its first run and review, tested and DONE; Phase 8 is CURRENT and waits for his go
**Progressive update**: session completed 2026-12-29 04:26 — closed at David's word with Phases 1 to 7 of 11 DONE; the plan's Phase 7, 10 and 11 lines corrected, the checkpoint's leftovers recorded, and the eight test stories run again; Phase 8 is next and waits for his go

## Activity Log (auto-captured)
```
[08:01:45] BUILD: Build passed — cd /Users/david/repos/sharpee; ls packages/*/tsconfig.json apps/*/tsconfig.json 
[08:01:55] BUILD: Build passed — cd /Users/david/repos/sharpee; find packages -maxdepth 2 -name tsconfig.json | w
[08:10:28] BUILD: Build passed — cd /private/tmp/claude-501/s/068124069889/scratchpad/probe && cat > full.story <
[08:10:57] EDIT: File changed via Bash — docs/architecture/adrs/adr-418-every-actor-remembers-what-it-perceives.md
[08:10:57] EDIT: File changed via Bash — docs/work/every-actor-remembers/listing.md
[08:16:04] EDIT: File changed via Bash — docs/architecture/adrs/INDEX.md
[08:17:03] EDIT: File changed via Bash — docs/work/every-actor-remembers/plan.md
[08:20:27] TEST: Tests failed — 715 passed 10 failed
[08:21:12] EDIT: File changed via Bash — docs/context/session-20261229-0156-every-actor-remembers.md
[08:21:57] GIT: Git operation — bash /Users/david/.claude/scripts/git-commit.sh
[08:22:22] EDIT: File changed via Bash — packages/character/src/apply-compiled.ts
[08:22:22] EDIT: File changed via Bash — packages/character/src/cognitive-presets.ts
[08:22:22] EDIT: File changed via Bash — packages/character/tests/roundtrip/compiled-roundtrip.test.ts
[08:22:22] EDIT: File changed via Bash — packages/chord/src/character-manifest.ts
[08:22:22] EDIT: File changed via Bash — packages/chord/tests/character-declarations.test.ts
[08:22:22] EDIT: File changed via Bash — packages/engine/src/events/impressions.ts
[08:22:22] EDIT: File changed via Bash — packages/engine/src/game-engine.ts
[08:22:22] EDIT: File changed via Bash — packages/engine/src/turn/context.ts
[08:22:22] EDIT: File changed via Bash — packages/engine/src/turn/form-memories.ts
[08:22:22] EDIT: File changed via Bash — packages/stdlib/src/scope/scope-resolver.ts
[08:22:22] EDIT: File changed via Bash — packages/world-model/src/traits/character-model/character-vocabulary.ts
[08:22:22] EDIT: File changed via Bash — packages/world-model/src/traits/memory/memoryBehavior.ts
[08:22:22] EDIT: File changed via Bash — packages/world-model/src/traits/memory/memoryTrait.ts
[08:22:22] EDIT: File changed via Bash — packages/world-model/src/traits/memory/stretches.ts
[08:22:22] EDIT: File changed via Bash — packages/world-model/src/world/RecallBehavior.ts
[08:22:22] EDIT: File changed via Bash — packages/world-model/src/world/WorldModel.ts
[08:22:22] EDIT: File changed via Bash — packages/world-model/tests/unit/traits/character-model.test.ts
[08:22:22] EDIT: File changed via Bash — tools/repokit/src/commands/manifest.ts
[08:23:09] EDIT: File changed via Bash — packages/world-model/tests/unit/traits/memory.test.ts
[08:23:48] EDIT: File changed via Bash — packages/branch-tester/tests/claim-identity.test.ts
[08:23:48] EDIT: File changed via Bash — packages/character/src/act-detection/act-detection.ts
[08:23:48] EDIT: File changed via Bash — packages/character/tests/tick-phases/observe-substep.test.ts
[08:23:48] EDIT: File changed via Bash — packages/engine/tests/unit/memory-forming.test.ts
[08:23:48] EDIT: File changed via Bash — packages/engine/tests/unit/remembered-refusals.test.ts
[08:23:48] EDIT: File changed via Bash — packages/engine/tests/unit/remembered-slot.test.ts
[08:23:48] EDIT: File changed via Bash — packages/parser-en-us/tests/grammar-scope-resolver-bases.test.ts
[08:23:48] EDIT: File changed via Bash — packages/stdlib/tests/unit/validation/remembered-scope.test.ts
[08:23:48] EDIT: File changed via Bash — packages/story-loader/tests/adr-418-every-actor-remembers.test.ts
[08:23:48] EDIT: File changed via Bash — packages/world-model/tests/unit/world/memory-readers.test.ts
[08:24:23] EDIT: File changed via Bash — packages/sharpee/docs/genai-api/character.md
[08:24:23] EDIT: File changed via Bash — packages/sharpee/docs/genai-api/engine.md
[08:24:23] EDIT: File changed via Bash — packages/sharpee/docs/genai-api/index.md
[08:24:23] EDIT: File changed via Bash — packages/sharpee/docs/genai-api/world-model.md
[08:24:23] EDIT: File changed via Bash — stories/dungeo/src/version.ts
[08:26:26] EDIT: File changed via Bash — docs/context/.session-state-c44aec.json.rlaoAZ
[08:27:27] TEST: Tests passed — 34 passed 386 passed
[08:32:53] EDIT: File changed via Bash — docs/architecture/adrs/adr-418-every-actor-remembers-what-it-perceives.md
[08:32:53] EDIT: File changed via Bash — packages/engine/src/turn/enrich-events.ts
[08:32:53] EDIT: File changed via Bash — packages/engine/src/turn/execute-command.ts
[08:32:53] EDIT: File changed via Bash — packages/engine/src/turn/opening.ts
[08:35:32] TEST: Tests failed — 386 passed 1715 passed 10 failed
[08:35:44] EDIT: File changed via Bash — docs/work/every-actor-remembers/census.md
[08:35:44] EDIT: File changed via Bash — docs/work/every-actor-remembers/plan.md
[08:36:58] TEST: Tests failed — 715 passed 10 failed 34 passed 386 passed 386 passed 1715 passed 10 failed
[08:37:58] EDIT: File changed via Bash — docs/context/session-20261229-0156-every-actor-remembers.md
[08:38:41] GIT: Git operation — git status --porcelain --untracked-files=all | cut -c4- > .commit-files && cat >
[08:39:04] EDIT: File changed via Bash — packages/if-domain/src/events.ts
[08:39:04] EDIT: File changed via Bash — packages/stdlib/src/actions/base/snapshot-utils.ts
[08:39:04] EDIT: File changed via Bash — packages/stdlib/src/actions/standard/going/going.ts
[08:39:04] EDIT: File changed via Bash — packages/stdlib/src/actions/standard/looking/looking.ts
[08:39:04] EDIT: File changed via Bash — packages/transcript-tester/src/assertion-core.ts
[08:39:04] EDIT: File changed via Bash — packages/transcript-tester/src/trait-formatter.ts
[08:39:04] EDIT: File changed via Bash — packages/transcript-tester/src/types.ts
[08:39:04] EDIT: File changed via Bash — packages/world-model/src/traits/room/roomBehavior.ts
[08:39:04] EDIT: File changed via Bash — packages/world-model/src/traits/room/roomTrait.ts
[08:39:48] EDIT: File changed via Bash — packages/branch-tester/tests/claim-identity.test.ts
[08:39:48] EDIT: File changed via Bash — packages/engine/examples/basic-demo.ts
[08:39:48] EDIT: File changed via Bash — packages/engine/tests/unit/opening-routine.test.ts
[08:39:48] EDIT: File changed via Bash — packages/stdlib/tests/unit/actions/going-first-visit-description.test.ts
[08:39:48] EDIT: File changed via Bash — packages/stdlib/tests/unit/actions/going-golden.test.ts
[08:39:48] EDIT: File changed via Bash — packages/stdlib/tests/unit/actions/going-region-crossings.test.ts
[08:39:48] EDIT: File changed via Bash — packages/stdlib/tests/unit/actions/looking-golden.test.ts
[08:39:48] EDIT: File changed via Bash — packages/stdlib/tests/unit/actions/visited-guard.test.ts
[08:39:48] EDIT: File changed via Bash — packages/story-loader/tests/opening-block.test.ts
[08:39:48] EDIT: File changed via Bash — packages/transcript-tester/src/command-core.ts
[08:39:48] EDIT: File changed via Bash — packages/world-model/tests/fixtures/test-entities.ts
[08:39:48] EDIT: File changed via Bash — packages/world-model/tests/unit/traits/room.test.ts
[08:39:48] EDIT: File changed via Bash — stories/dungeo/src/actions/gdt/commands/do.ts
[08:39:48] EDIT: File changed via Bash — stories/dungeo/src/actions/gdt/commands/dr.ts
[08:39:48] EDIT: File changed via Bash — stories/dungeo/src/actions/room-info/room-action.ts
[08:40:10] EDIT: File changed via Bash — packages/story-loader/tests/adr-418-every-actor-remembers.test.ts
[08:40:47] EDIT: File changed via Bash — packages/branch-tester/tests/claims-inert-line.test.ts
[08:40:47] EDIT: File changed via Bash — packages/sharpee/docs/genai-api/if-domain.md
[08:40:47] EDIT: File changed via Bash — packages/sharpee/docs/genai-api/index.md
[08:40:47] EDIT: File changed via Bash — packages/sharpee/docs/genai-api/tooling.md
[08:40:47] EDIT: File changed via Bash — packages/sharpee/docs/genai-api/world-model.md
[08:40:47] EDIT: File changed via Bash — stories/dungeo/src/version.ts
[08:44:36] TEST: Tests failed — 386 passed 1715 passed 10 failed 949 passed
[08:47:58] EDIT: File changed via Bash — docs/work/every-actor-remembers/plan.md
[08:47:58] EDIT: File changed via Bash — packages/engine/src/turn/opening-look.ts
[08:47:58] EDIT: File changed via Bash — packages/stdlib/src/actions/standard/looking/looking-data.ts
[08:47:58] EDIT: File changed via Bash — packages/transcript-tester/tests/unvisited-room.test.ts
[08:50:18] TEST: Tests failed — 386 passed 1715 passed 10 failed 949 passed
[08:50:31] EDIT: File changed via Bash — docs/work/every-actor-remembers/census.md
[08:50:50] TEST: Tests passed — 14 passed 166 passed 27 passed 201 passed
[08:51:51] EDIT: File changed via Bash — docs/context/session-20261229-0156-every-actor-remembers.md
[08:52:52] GIT: Git operation — cat > .commit-files <<'EOF'
docs/context/session-20261229-0156-every-actor-remem
[08:56:46] EDIT: File changed via Bash — docs/architecture/adrs/adr-418-every-actor-remembers-what-it-perceives.md
[08:56:46] EDIT: File changed via Bash — docs/work/every-actor-remembers/plan.md
[08:58:41] EDIT: File changed via Bash — packages/lang-en-us/src/actions/remembering.ts
[08:58:41] EDIT: File changed via Bash — packages/stdlib/src/actions/standard/remembering/index.ts
[08:58:41] EDIT: File changed via Bash — packages/stdlib/src/actions/standard/remembering/remembering-events.ts
[08:58:41] EDIT: File changed via Bash — packages/stdlib/src/actions/standard/remembering/remembering.ts
[08:59:19] EDIT: File changed via Bash — docs/work/every-actor-remembers/release-note-entries.md
[08:59:19] EDIT: File changed via Bash — packages/engine/src/command/command-executor.ts
[08:59:19] EDIT: File changed via Bash — packages/engine/src/prose-pipeline/handlers/command-failed.ts
[08:59:19] EDIT: File changed via Bash — packages/if-domain/src/vocabulary-contracts/vocabulary-types.ts
[08:59:19] EDIT: File changed via Bash — packages/lang-en-us/src/actions/index.ts
[08:59:19] EDIT: File changed via Bash — packages/lang-en-us/src/data/verbs.ts
[08:59:19] EDIT: File changed via Bash — packages/lang-en-us/src/data/words.ts
[08:59:19] EDIT: File changed via Bash — packages/lang-en-us/src/language-provider.ts
[08:59:20] EDIT: File changed via Bash — packages/lang-en-us/src/message-contract.ts
[08:59:20] EDIT: File changed via Bash — packages/parser-en-us/grammar/standard-en-us.story
[08:59:20] EDIT: File changed via Bash — packages/stdlib/src/actions/constants.ts
[08:59:20] EDIT: File changed via Bash — packages/stdlib/src/actions/lifecycle/registry.ts
[08:59:20] EDIT: File changed via Bash — packages/stdlib/src/actions/standard/examining/examining.ts
[08:59:20] EDIT: File changed via Bash — packages/stdlib/src/actions/standard/index.ts
[08:59:20] EDIT: File changed via Bash — packages/stdlib/src/validation/command-validator.ts
[08:59:20] EDIT: File changed via Bash — packages/stdlib/tests/unit/actions/lifecycle-registry.test.ts
[08:59:20] EDIT: File changed via Bash — packages/story-loader/src/message-alias-map.ts
[08:59:20] EDIT: File changed via Bash — website/src/app/chord/stdlib/reference/content.mdx
[08:59:56] EDIT: File changed via Bash — packages/chord/src/message-alias-catalog.ts
[08:59:56] EDIT: File changed via Bash — packages/chord/src/message-contract-table.ts
[08:59:56] EDIT: File changed via Bash — packages/engine/tests/unit/remembering.test.ts
[08:59:56] EDIT: File changed via Bash — packages/story-loader/tests/adr-418-every-actor-remembers.test.ts
[08:59:56] EDIT: File changed via Bash — packages/world-model/src/traits/identity/noun-match.ts
[09:00:39] EDIT: File changed via Bash — packages/chord/src/stdlib-manifest.ts
[09:00:39] EDIT: File changed via Bash — packages/parser-en-us/src/grammar.ts
[09:00:39] EDIT: File changed via Bash — packages/sharpee/docs/genai-api/if-domain.md
[09:00:39] EDIT: File changed via Bash — packages/sharpee/docs/genai-api/index.md
[09:00:39] EDIT: File changed via Bash — packages/sharpee/docs/genai-api/lang.md
[09:00:39] EDIT: File changed via Bash — packages/sharpee/docs/genai-api/stdlib.md
[09:00:39] EDIT: File changed via Bash — packages/sharpee/docs/genai-api/world-model.md
[09:00:39] EDIT: File changed via Bash — stories/dungeo/src/version.ts
[09:00:39] EDIT: File changed via Bash — website/src/app/chord/stdlib/reference/grammar-blocks.ts
[09:03:31] TEST: Tests failed — 386 passed 1715 passed 10 failed 949 passed
[09:04:42] TEST: Tests ran (status unverified) — cd /private/tmp/claude-501/s/068124069889/scratchpad && mkdir -p probe && cd pro
[09:04:47] TEST: Tests failed — 1 failed 1 failed 4 passed
[09:04:59] TEST: Tests passed — 1 passed 3 passed
[09:05:16] TEST: Tests passed — 1 passed 4 passed
[09:05:29] TEST: Tests passed — 1 passed 5 passed
[09:05:42] TEST: Tests ran (status unverified) — cd /private/tmp/claude-501/s/068124069889/scratchpad/probe && python3 - <<'E'
s=
[09:37:17] EDIT: File changed via Bash — packages/lang-en-us/src/message-preview.ts
[09:39:45] TEST: Tests failed — 386 passed 1715 passed 10 failed 949 passed
[09:40:18] TEST: Tests failed — 1 passed 3 passed 1 passed 4 passed 1 passed 5 passed 386 passed 1715 passed 10 failed 949 passed
[09:40:50] TEST: Tests failed — 386 passed 5 passed 1715 passed 10 failed
[09:41:45] EDIT: File changed via Bash — docs/context/session-20261229-0156-every-actor-remembers.md
```
