# Session Summary: 2027-01-02 - reduced-chord-syntax (10:35 CST)

## Goals
- Write the Phase 14 proposal (the three forms of ADR-423 D12) for David.
- After his answer, build Phase 14, run its gates and close it.

## Phase Context
- **Plan**: `docs/work/reduced-chord-syntax/plan.md`, the reduced Chord syntax of ADR-423
- **Phase executed**: Phase 14, "The world and its people change a feeling" (Large)
- **Tool calls used**: 177 of 400 when this was written
- **Phase outcome**: Completed under budget. The session flipped the phase to DONE and advanced the plan at 11:31.
- **Out-of-scope changes**: as `plan-phase.sh flip` printed them
  - out of scope: docs/core-concepts/README.md
  - out of scope: docs/work/reduced-chord-syntax/forms-phase-14.md
  - out of scope: packages/sharpee/docs/genai-api/character.md
  - out of scope: packages/sharpee/docs/genai-api/index.md
  - out of scope: packages/sharpee/docs/genai-api/stdlib.md
  - out of scope: packages/sharpee/docs/genai-api/world-model.md
  - out of scope: packages/stdlib/src/actions/index.ts
  - out of scope: packages/stdlib/src/actions/lifecycle/act-record.ts
  - out of scope: packages/stdlib/src/actions/lifecycle/act-sound.ts
  - out of scope: packages/stdlib/src/actions/standard/breaking/breaking.ts
  - out of scope: packages/stdlib/src/actions/standard/delegation-shared.ts
  - out of scope: packages/stdlib/src/npc/index.ts
  - out of scope: packages/stdlib/src/npc/npc-service.ts
  - out of scope: packages/world-index/src/branches.ts
  - out of scope: packages/world-index/src/roles.ts
  - out of scope: packages/world-model/src/world/FeelingBehavior.ts
  - out of scope: packages/world-model/src/world/index.ts
  - out of scope: packages/world-model/src/world/WorldModel.ts
  - out of scope: packages/world-model/tests/unit/world/feeling-readers.test.ts
  - out of scope: stories/dungeo/src/version.ts

The plan's Files line did not name these. David's go covered stdlib and world-model. He agreed to `world-index` later, when the first build failed. The build writes the four API reference pages and Dungeo's `version.ts`.

## Completed

### The proposal
- `docs/work/reduced-chord-syntax/forms-phase-14.md` has D12's story, the rules for each form, how a feeling keeps its source, how everybody who can see gets a perception queue, and one question. Rules that neither the ADR nor an earlier ruling states are marked *my drafting*. David approved them as written.

### A feeling with a `while`
- `is wary of Hale while the kitchen lamp is not lit` holds only while the condition does. The condition is asked each time something reads the feeling, and nothing is stored.
- Two feelings whose conditions ask about each other are refused (`packages/chord/src/analyzer/feeling-circles.ts`).

### `after seeing <person> <act>`
- The clause stands in a person's block and runs when that person perceives the act through the `PerceptionService`. It runs the same turn for the player's act, and the next turn for an act somebody does on their own turn.
- The engine records each act that succeeds (`packages/stdlib/src/actions/lifecycle/act-record.ts`), only in a story that has such a clause or a TypeScript story that asks for it. The loader runs the clauses in `packages/story-loader/src/runtime/seeing.ts`.
- No turn stage was added.

### `makes them <feeling> <target>`
- An influence gives the feeling to each person it is on, for as long as it is on them, and not to one who resists.

### One place answers what somebody feels
- `packages/world-model/src/world/FeelingBehavior.ts` puts together plain lines and `make`, lines with a `while`, and influences. The stronger of two like feelings counts. `make … stop` ends only what a plain line or a `make` gave. `feeling-readers.test.ts` fails when another file reads the raw record.

### Eight findings of the review, fixed with tests
`mutation-verification` reported nine findings. These eight were fixed:
- A move stopped by its exit, as in a ship under way, was seen as an act.
- EXIT, and climbing or pushing that hands the move to going, was not seen in the room it reached.
- A thing taken first, for PUT SPOON IN BOX, was not seen taken.
- Somebody who walks off on their own turn left before their clause ran.
- Somebody killed or put to sleep earlier in the same turn still answered.
- The played character got the feeling of an influence they resist. Their `resists` lines had never been read, for a mood either.
- `trusts player` and the two conditions like it, which only TypeScript stories use, missed a feeling from a condition or an influence.
- When two answers in one turn both asked a question, the first one's line was lost.

The ninth is older than ADR-423 and was filed as issue 1123.

### The test story and the records
- `test-stories/kitchen/` has D12's story whole, with 27 new cards.
- `capabilities.md` has three more rows that pass. The census has section 20, and the grammar change log and the release note entries have the three forms.

### Gates
Each was run on the final code, after the last source or test edit at 11:26:11. Logs: `/private/tmp/claude-501/s/921471551187/scratchpad/g-*`, a temporary folder.

| Gate | Result | Time |
|---|---|---|
| `./repokit build`, second run | complete | 11:27:40 |
| `./sharpee test` on the kitchen | 47 cards, 106 assertions, all pass | 11:27:49 |
| The 15 test stories with a tree | all exit 0 | 11:28:07 |
| The Dungeo chain | 949 passed | 11:28:09 |
| `pnpm test:scripts` | 276 passed | 11:28:19 |
| The Dungeo units at seed 42 | 1,715 passed, 10 failed, 2 in error | 11:28:35 |
| The manifest check | matches the sources | 11:28:35 |
| `test:ci` | 74 of 74 tasks | 11:30:12 |
| `check-capabilities.mjs` | 257 rows pass, 0 fail, 70 not due; 13,407 cards | 11:30:42 |
| The testing surface | 392 passed | 11:30:58 |

- The Dungeo unit failures are not new. The failing lines have the same md5 as in logs of 2027-01-01 and of two runs on the morning of 2027-01-02.
- The capability check also reports that 102 derived rule tests fail. The census gives the same number for Phase 13. They do not fail the check.

## Key Decisions

### 1. `after seeing` works in the block of the character being played
David, "a", to the proposal's one question. The engine keeps a perception queue for the player's character too. It had none before.

### 2. The go for the build
David, "go, build Phase 14": engine, stdlib, world-model, character, chord and story-loader, with the drafted rules as written.

### 3. The go after the failed build and the review
David, "go, fix the findings, file the issue and rebuild". It covered the build error, keeping this session's edits to `world-index`, the eight fixes, issue 1123 and one rebuild.

## Challenges
- The first `./repokit build` failed in `packages/branch-tester` with two TS2345 errors in `derived-runner.ts`, caused by this session's edit to `packages/world-index`. Work stopped until David answered. The second build passed.
- A new test for a sleeping person failed once at 11:26:03 because it set a field that `HealthTrait` does not have. The test now sets `asleep`, and story-loader's 2,305 tests passed at 11:26:33.

## Next Phase
- **Phase 15**: "The regression floor, the faults and the grammar file". It runs every floor once against Phase 1's baselines, and reads Acceptance 1, 2 and 10 across all the phases. David then reviews the census.
- **Tier**: Large (400 tool-call budget)
- **Entry state**: Phases 1 to 14 are DONE on the branch, and the bundle is rebuilt with `./repokit build dungeo`. Phase 15 is CURRENT since 2027-01-02 and not started. Start it in a new session.

## Open Items

### Short Term
- 1123: stdlib: a thing taken first is kept, and nothing says so, when the act is then refused
- 1122: character: a player with a character model never learns of an act they see
- 1121: character: an influence may stay on a player with a character model after they walk away

### Long Term
- None new. The guide pages have nothing on the three forms yet. That is Phase 16 of the plan.

## Files Modified

**chord**: `packages/chord/chord.ebnf`, and in `packages/chord/src/`: `analyzer.ts`, `analyzer/entity/character-lines.ts`, `analyzer/feeling-circles.ts` (new), `ast.ts`, `claims-cone-rules.ts`, `claims-cone.ts`, `clause-ids.ts`, `clauses-beside.ts`, `ir.ts`, `parser.ts`, `validate-ir.ts`

**story-loader** (`packages/story-loader/src/`): `build/characters.ts`, `build/engine-ready/character-phase.ts`, `evaluator.ts`, `runtime.ts`, and in `runtime/`: `conversation-threads.ts`, `core.ts`, `dialogue.ts`, `dispatch-verbs.ts`, `on-clauses.ts`, `seeing.ts` (new)

**engine** (`packages/engine/src/`): `command/command-executor.ts`, `turn/enrich-events.ts`, `turn/turn-event-processor.ts`

**stdlib** (`packages/stdlib/src/`): `actions/index.ts`, `actions/lifecycle/act-record.ts` (new), `actions/lifecycle/act-sound.ts`, `actions/standard/breaking/breaking.ts`, `actions/standard/delegation-shared.ts`, `npc/index.ts`, `npc/npc-service.ts`

**character** (`packages/character/src/`): `apply-compiled.ts`, `index.ts`, three files in `arbiter/`, `conversation/tellers-sub-step.ts`, four files in `influence/`, two files in `propagation/`

**world-model** (`packages/world-model/src/`): `world/FeelingBehavior.ts` (new), `world/WorldModel.ts`, `world/index.ts`, `traits/character-model/character-vocabulary.ts`, `traits/character-model/characterModelTrait.ts`

**world-index** (`packages/world-index/src/`): `branches.ts`, `roles.ts`

**Tests**: four new files, listed under Test Coverage Delta, and the pinned hash in `packages/chord/tests/language-version.test.ts`

**Test stories**: `test-stories/README.md`, and in `test-stories/kitchen/`: `kitchen.story`, `kitchen.test-set.md`, and five new branches in `kitchen.tests/`

**Documents**: in `docs/work/reduced-chord-syntax/`: `forms-phase-14.md` (new), `capabilities.md`, `census.md`, `plan.md`, `release-note-entries.md`; also `docs/architecture/chord-grammar-changes.md` and `docs/core-concepts/README.md`

**Written by the build**: four pages in `packages/sharpee/docs/genai-api/`, and `stories/dungeo/src/version.ts`

## Notes

**Session duration**: about 1 hour (10:35 to 11:32 CST)

**Approach**: a proposal first, then the build after David's go, then a review, then one round of fixes and one run of each gate.

- PaneHost.Tests, UPPS and Wumpus were not run. They are not among Phase 14's gates. PaneHost.Tests is among Phase 15's.
- The fixes made after the review were not reviewed a second time. They have their own tests, and the gates ran after them.
- `docs/context/session-20270102-0850-reduced-chord-syntax.md` belongs to session 07febc. It only gained an automatically captured activity log.
- The state file also lists `packages/story-loader/tests/zz-undo.test.ts`, `packages/engine/src/command/action-context-factory.ts` and `docs/context/session-20270102-1045-reduced-chord-syntax.md`. None of them has a change in the working tree. The last was this summary's earlier name.

---

## Session Metadata

- **Session**: eee1d1
- **Status**: COMPLETE
- **Blocker**: N/A
- **Blocker Category**: N/A
- **Estimated Remaining**: N/A for this session. The plan has Phases 15 to 17 left.
- **Rollback Safety**: safe to revert
- **Commits**: none before this write — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20270102-1035-reduced-chord-syntax.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Phases 12 and 13 were DONE, and David saw the two designs the plan names and gave his go.
- **Prerequisites discovered**: `world-index` had to change for the Tests tab. The proposal did not name it.

## Architectural Decisions

- ADR-423 D12: the three forms are built as the ADR says, with the added rules of `forms-phase-14.md`.
- ADR-421 applied: a line a person says from an `after seeing` clause goes through the step that decides who speaks.
- No ADR was written or changed.

## Mutation Audit

- Files with state-changing logic modified: the influence, arbiter and propagation files in `packages/character/src/`; `seeing.ts` and `on-clauses.ts` in story-loader; `act-record.ts` and `npc-service.ts` in stdlib; `FeelingBehavior.ts` and `WorldModel.ts` in world-model
- Tests verify actual state mutations (not just events): YES (evidence: story-loader 2,305 passed at 11:26:33, including the 38 tests of `adr-423-seeing.test.ts`, which play turns and read what each person then feels; world-model 1,781 passed at 11:26:58)

## Test Coverage Delta

- Tests added: 62 in four new files: `packages/story-loader/tests/adr-423-seeing.test.ts` (38), `packages/chord/tests/adr-423-seeing.test.ts` (12), `packages/engine/tests/unit/act-record.test.ts` (6), `packages/world-model/tests/unit/world/feeling-readers.test.ts` (6). Also 27 cards in the kitchen.
- Existing tests edited: only the pinned `chord.ebnf` hash in `packages/chord/tests/language-version.test.ts`.
- Tests passing after: 11,324 in the eight packages run (evidence: runs from 11:26:24 to 11:27:03). No count of the same eight was taken before the work.
- Known untested areas: PaneHost.Tests, UPPS and Wumpus on this code

---

**Progressive update**: session completed 2027-01-02 11:32 — Phase 14 built, reviewed, fixed and closed; Phase 15 is CURRENT and not started.
