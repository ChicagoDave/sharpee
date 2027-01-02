# Session Summary: 2027-01-02 - reduced-chord-syntax (started 07:46 CST)

## Goals
- Get David's answers to Rulings 6 and 7, and propose Phase 12 (Feelings).
- Build Phase 12 after his go.

## Phase Context
- **Plan**: Build ADR-423, the reduced Chord syntax (`docs/work/reduced-chord-syntax/plan.md`), 17 phases
- **Phase executed**: Phase 12 — "Feelings" (Large). The session flipped it to DONE and advanced the plan.
- **Tool calls used**: 178 / 400, for the whole session
- **Phase outcome**: Completed under budget
- **Out-of-scope changes**:
  - out of scope: `docs/work/reduced-chord-syntax/forms-phase-12.md`
  - out of scope: `packages/character/README.md`
  - out of scope: `packages/world-index/src/branches.ts`
  - out of scope: `scripts/__tests__/reduce-chord.test.ts`
  - out of scope: `scripts/generate-chord-appendices.cjs`
  - out of scope: `scripts/reduce-chord.mjs`
  - out of scope: `tools/repokit/src/commands/manifest.test.ts`

## Completed

### Phase 12: Feelings (changes 30 and 31)
- A person can hold several feelings toward one target, each with a strength. The target may be a person, a thing or an event. The record is in `packages/world-model/src/traits/character-model/characterModelTrait.ts` and is saved, restored and undone with the world.
- A feeling is written without `feels`: `is wary of Tansy`, `somewhat likes Tansy`. `make Bram trust Tansy` begins one and leaves the others, `make Bram stop trusting Tansy` ends one, and `make Bram neutral toward Tansy` ends them all.
- A mood is changed by naming whose it is, in any block: `change Merneb's mood to angry`. `feels`, `change feeling`, and `change mood` with nobody named are refused, each with the line to write.
- Seeing somebody give or take a thing no longer changes a feeling. Mood and threat still move by themselves.
- Every reader of the old number now asks for feelings by name: the conditions, `to trusted`, `to allied`, the love force, a dialogue line, the three predicates about the player, the observer, the builder, the compiler's check for conditions that exclude each other, and the Tests tab's line.
- 168 lines in 46 Chord files were rewritten. The ones a person had to read are in `by-hand.md`, "Phase 12".
- The new test story is `test-stories/kitchen/`.

### Defects found by the mutation-verification review, each fixed with a test (census section 18)
- A mood or feeling changed inside `each` was changed twice, and its event was lost. The mood half was there before this phase.
- Changes in `before the game starts` ran before anybody had a character model.
- A topic somebody knows took the place of the player, the match, or a thing named in short.
- A trait that changes `its` mood or feeling failed in play on a carrier with no inner life. It is now refused.
- A mood the story defines raised an event when the person was already in it.

## Key Decisions

### 1. Ruling 6: a, with two corrections (David: "6a corrected, 7a")
Each reader asks for the feelings it means by name. A shared loyalty is two people trusting or being devoted to one target, at any strength. `wary of` counts against.

### 2. Ruling 7: a
Five strengths, weakest first: `slightly`, `somewhat`, none written, `very` or `strongly`, `extremely`.

### 3. Neutral is no feeling at all
David: "neutral means no feeling at all, go build Phase 12". That was also the go for world-model, character, chord, story-loader, the testing surface and `repokit manifest`.

### 4. Changes in the start block: one difference from what David approved
Changes written before the player is named wait for it, as approved. The character models are now built in the middle of the block, as soon as the player is named, so later lines in it can ask about a mood, a feeling or what somebody knows.

## Next Phase
- **Phase 13**: "Goals, influences, losing face, the forms that leave, and a burden from before the story" — changes 32, 33, 34, 36 and 37
- **Tier**: Large (400 tool-call budget)
- **Entry state**: CURRENT since 2027-01-02, not started. It needs a proposal covering the goal's new run rules and the influence's condition, and David's go on character, world-model, chord and story-loader.

## Open Items

### Short Term
- 1118: Chord tests: a card cannot claim a feeling
- 1119: Character builder: triggers compile and nothing applies them (suspected, not confirmed)
- 1120: Tests tab: the built bundle surface.js is older than its source after ADR-423 Phase 12

### Long Term
- None added this session.

## Files Modified

130 or so paths differ from the last commit. The main ones:

**World model and character**:
- `packages/world-model/src/traits/character-model/characterModelTrait.ts`, `character-vocabulary.ts` - the feeling record and its strengths
- `packages/character/src/` - the observer, propagation, the love force, dialogue, the builder, `apply-compiled.ts`

**Chord and story-loader**:
- `packages/chord/src/feelings.ts` (new), and the parser, analyzer, IR, `condition-disjoint.ts`, `removed-forms.ts`, `chord.ebnf`
- `packages/story-loader/src/build/start.ts`, `evaluator.ts`, and `runtime/` (`core.ts`, `phrases.ts`, `statements.ts`, `timers.ts`)

**Tests**:
- `packages/chord/tests/adr-423-feelings.test.ts`, `packages/story-loader/tests/adr-423-feelings.test.ts` (new)
- `test-stories/kitchen/` (new)

**Tools**:
- `tools/ide/web/testing-surface/src/character.ts`, `tools/repokit/src/commands/manifest.ts`, `scripts/reduce-chord.mjs`

**Stories**: the capability stories, `branch-stories/ides-of-march/`, `stories/thealderman/`, `stories/character-acceptance/`

**Records and docs**: `plan.md`, `forms-phase-12.md` (new), `census.md` (section 18), `by-hand.md`, `capabilities.md` and `release-note-entries.md` in `docs/work/reduced-chord-syntax/`; `docs/core-concepts/README.md`, `docs/architecture/chord-grammar-changes.md`, three guide pages under `website/src/app/chord/guide/characters-and-conversation/`

## Notes

**Session duration**: about one hour

**Approach**: Proposal first, David's go, then the build, a review by `mutation-verification`, the fixes, and one run of each of the phase's gates.

- After the first test run failed, work stopped. David answered "make it so" to fixing and rerunning this phase's own failures.
- The proposal said `change feeling` stood on 2 lines. There were about 20, in some fifteen capability stories. The listing it was counted from had been cut short. David was told.
- Issue 780 was met in part: a mood can now be changed from another thing's block. It stays open. Issue 777 is unchanged: a mood drifts back from the turn it is set.
- PaneHost.Tests were not run. They are not among this phase's gates.
- Real stories do not gate. In the 08:26 to 08:32 runs UPPS failed 20 cards and Wumpus 7, which the session reports is the same as at Phase 11 [reported by session, unverified]. The Alderman failed 1 card, which claims the old entity id `a05`. Issue 813 already covers UPPS and The Alderman failing.
- The comparison of compiled files was repeated by this writer at 08:36 on the session's saved output: 399 of 401 the same, the others `e024` and The Alderman. That output was made at 08:17, before the last source edits at 08:25.
- Nothing was built, changed or tested between the checkpoint at 08:36 and this write. David asked to finalize: commit and push everything.

---

## Session Metadata

- **Session**: 1c35f8
- **Status**: COMPLETE (unverified: `./repokit manifest --check` passing, and the UPPS and Wumpus failures being the same as at Phase 11)
- **Blocker** (if any): N/A
- **Blocker Category**: N/A
- **Estimated Remaining** (if incomplete): N/A
- **Rollback Safety**: safe to revert
- **Commits**: none before this write — this write is staged by the next commit (rule 18), made by finalize, which commits and pushes; its hash is in `git log -- docs/context/session-20270102-0746-reduced-chord-syntax.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Phase 11 DONE; Rulings 6 and 7 answered; David's go on the packages Phase 12 changes
- **Prerequisites discovered**: a start block needs the character models before its later lines can ask about a mood or a feeling

## Architectural Decisions

- ADR-423: changes 30 and 31 built. Rulings 6 and 7 are recorded in `plan.md`.
- No ADR was written this session.

## Mutation Audit

- Files with state-changing logic modified: `characterModelTrait.ts`, `character-observer.ts`, `dialogue-extension.ts`, `apply-compiled.ts`, `build/start.ts`, `runtime/statements.ts`, `runtime/core.ts`
- Tests verify actual state mutations (not just events): YES (evidence: `packages/story-loader/tests/adr-423-feelings.test.ts` saves, undoes and restores feelings through the real engine; it passed in `test:ci`, 74 of 74 tasks, run log 2027-01-02 08:33)

## Test Coverage Delta

- Tests added: 22 `it` blocks in the chord `adr-423-feelings.test.ts` and 12 in the story-loader one, and the Kitchen's 20 cards. Others were added, changed or removed in existing files.
- Tests passing before → after, from the `test:ci` logs of 07:26 and 08:33: chord 2,471 → 2,496; story-loader 2,220 → 2,234; character 718 → 722; world-model 1,776 → 1,775
- Gates, from run logs after the last source edit at 08:25:05:

| Gate | Result | Log time |
|---|---|---|
| `test:ci` | 74 of 74 tasks | 08:33 |
| `test:scripts` | 273 passed | 08:26 |
| The testing surface | 392 passed | 08:25 |
| The Kitchen | 20 cards, 49 assertions | 08:26 |
| The 14 test stories with a tree | no failing card | 08:26 |
| `check-capabilities.mjs` | 246 rows, 13,341 cards, 0 fail | 08:27 |
| The Dungeo chain | 949 passed | 08:25 |
| The Dungeo units at seed 42 | 1,715 passed, 10 failed, 2 in error; the same failing lines as Phase 11's log | 08:25 |
| `./repokit manifest --check` | "committed modules match the platform sources", run after the last build [reported by session, unverified] | no saved log |

- Known untested areas: the Tests tab's built bundle (issue 1120); SAVE and RESTORE of feelings are held by a test and not by a card

---

**Progressive update**: checkpoint 2027-01-02 08:36 — Rulings 6 and 7, Phase 12 built and DONE, issues 1118 to 1120

**Progressive update**: session completed 2027-01-02 08:46 — terminal status; Phase 12 DONE, Phase 13 CURRENT and not started; no work since the checkpoint
