# Session Summary: 2026-12-25 - who-speaks-first (started 03:23 CST)

## Goals
- Build Phases 2 and 3 of ADR-421: who speaks first, and who is interrupted.

## Phase Context
- **Plan**: `docs/work/who-speaks-first/plan.md`, "Build ADR-421, who speaks first, and who is interrupted"
- **Phases executed**: Phase 2, "Held and waiting lines on the character model, and the rule for who speaks" (Medium), and Phase 3, "One step decides who speaks on a character's turn" (Large)
- **Tool calls used**: 150 in the session, both phases together; budgets 250 and 400
- **Phase outcome**: both DONE, under budget
- **Out-of-scope changes** (reported by the flips), 24 files:
  - Phase 2: `packages/character/src/apply.ts`, `packages/character/src/index.ts`, `packages/character/tests/character-builder.test.ts`
  - Phase 3, in `packages/character/src/`: `conversation/` (`conversation-marker.ts`, `interruptions-sub-step.ts`, `reactions-sub-step.ts`, `ready-lines.ts`, `scene-talk.ts`, `selector.ts`, `tellers-sub-step.ts`, `threads-sub-step.ts`), `goals/goal-activation.ts`, `story-oracle.ts`
  - Phase 3, elsewhere: `packages/story-loader/src/evaluator.ts`, `packages/story-loader/src/runtime.ts`, `packages/story-loader/src/runtime/conversation-threads.ts`, `packages/world-model/src/capabilities/index.ts`, `packages/stdlib/tests/unit/services/perception-readers.test.ts`, three generated files in `packages/sharpee/docs/genai-api/`, `stories/dungeo/src/version.ts`, two Ides of March cards

## Completed

### Phase 2: held and waiting lines, and the rule
- `CharacterModelTrait` stores `pendingLines`, which a save and a restore carry.
- `packages/character/src/conversation/who-speaks.ts` holds the rule for who speaks, as pure functions.
- The character builder gains `interrupts(personId, options)`.

### Phase 3: the character tick
- The tick has new sub-steps: tellers, interruptions, reactions, threads and speech. Everyone who is ready to speak goes through the speech step before anything prints, so no line is lost when two people speak on one turn.
- `docs/work/who-speaks-first/census-speech.md` lists every line and test that moved, with the rule and the ruling.
- Issue 275: the row `when the subject changes:` now runs on the turn the player changes the subject. Its line is said on the next turn, one turn later than the issue asks, because the character has just answered the player.

### Ides of March
- Phase 3 moved the `yes` and `no` cards: Kemp's closing line now waits for his next turn. Each branch gained a `wait` card that claims the line.

## Key Decisions

All by David, 2026-12-25; the full text is in the plan.

1. **Phase 3's four interface changes are approved**, with choice A for `when the subject changes:`: the row answers the last recorded change. A change the player makes is answered on that turn's tick; one made by facts passing between characters is answered a turn later than before.
2. **Interactions may play out as expected, and authors shape them with filtered phrases.** Two outcomes stay as they fall, each with a test: a person can be held by someone who then finds the conversation taken and says nothing; and a person can end the player's conversation and then be interrupted.
3. **The current state of existing test stories is discounted.** When an ADR-421 rule moves a line in a story other than Dungeo, the story is changed to match and listed in the census, without stopping for a ruling.

## Challenges

- `adr-320-phase10-threads` failed. It was reported to David and, on their word, the test was changed to follow D1.
- stdlib's `perception-readers` failed because the same room check existed in three copies. It was reported to David and, on their word, the copies became one.
- mutation-verification found seven problems in Phase 3. Five were fixed, each with a test; two are the outcomes in decision 2. [reported by session, unverified]

## Next Phase
- **Phase 4**: "Chord says `interrupts`, a priority on reactions and threads, a list of phrases under `say`, `is interrupted` and `is asked`". CURRENT, not started.
- **Tier**: Large (400 tool-call budget)
- **Entry state**: before any grammar is built, compile the ADR's Drawing Room listing with the new words taken out, and show David the wording of every new error and near-miss message.
- **Left to Phase 5** (held in the plan, not filed as issues): a held thread beat is not kept as a held line; `to the player` still names whoever was the player at load, not the role; a person taken out with `remove` is not yet seen as gone.
- **Do not merge before Phase 5.** Until then a Chord story's `interrupts` does nothing.

## Open Items

### Short Term
Changed on this branch only; each stays open until the branch merges.
- 1026: character: a goal's say is lost, and the goal still advances, when something else seats either person earlier in the turn
- 1028: character: a goal's say has its speaker param only when it is said outside a conversation
- 1031: character: a goal's say prints "variantses" when its phrase has variants
- 275: Subject-change initiative occasions never fire for player-dialogue scenes (clock-mirror off-by-one) (the row fires on the branch; open until it merges)

### Long Term
- 1034: character: a goal gated on its owner's own breaking band does not drain the pressure when the condition names the owner

## Files Modified

53 files in the session's record, before this summary.

- **Character** (`packages/character/`): `src/tick-phases.ts`, `src/tick-support.ts`, `src/character-builder.ts`, `src/story-oracle.ts`, goals, propagation and conversation. New in `src/conversation/`: `who-speaks.ts`, `ready-lines.ts`, `scene-talk.ts`, and the `tellers`, `interruptions`, `reactions`, `threads` and `speech` sub-steps. New tests: `who-speaks.test.ts`, `who-speaks-tick.test.ts`.
- **World model**: `characterModelTrait.ts`, `character-vocabulary.ts`, `scene-runtime-binding.ts`.
- **Story loader**: `src/build/characters.ts`, `src/evaluator.ts`, `src/runtime.ts`, `src/runtime/dialogue.ts`, `src/runtime/conversation-threads.ts`. New test: `adr-421-who-speaks.test.ts`.
- **stdlib**: `perception-readers.test.ts` only.
- **Stories and records**: two Ides of March card files, `plan.md`, `census-speech.md`.
- **Written by the build**: `packages/sharpee/docs/genai-api/` (three files), `stories/dungeo/src/version.ts`.

## Test Results

The last source edit was at 03:58 CST. Every run below came after it, and the counts were read from the saved outputs in `logs/who-speaks-first/p3/`.

| Run | Result | Finished (CST) |
|---|---|---|
| `pnpm exec turbo run test:ci --continue` | 74 of 74 tasks | 04:00 |
| Bundle build | complete | 04:00 |
| `pnpm test:scripts` | 195 passed | 04:00 |
| Testing surface | 386 passed | 04:00 |
| Dungeo's four runs | no line moved against the baseline | 04:01 |
| Six test stories, The Alderman, Character Acceptance | no line moved since Phase 1 | 04:00 |
| PaneHost.Tests | 1349 of 1349 | 04:02 |
| Ides of March, after its cards changed | 40 of 40 cards | 04:08 |

After PaneHost.Tests, only the two Ides of March card files, docs and git-ignored log scripts changed.

Known failures, all in the baseline: ten in Dungeo's unit transcripts (eleven when every actor is shown), and `b3-seek-out-recycle` in Character Acceptance (issue 1034).

## Notes

- **Two census entries rest on David not objecting.** The changes to `adr-401-hearing-is-authored` and `scene-sub-step` (a line to someone in another room waits until they are together) were listed for David with a note that a reply would count as acceptance. David replied on another point and did not mention them.
- Issue 275 was open when read with `gh issue view 275` this session.

---

## Session Metadata

- **Session**: b5461b
- **Status**: COMPLETE (unverified: mutation-verification's counts of problems found and fixed)
- **Blocker**: N/A
- **Blocker Category**: N/A
- **Estimated Remaining**: N/A for this session; the plan has Phases 4 to 9 left
- **Rollback Safety**: safe to revert
- **Commits**: none before this write — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261225-0323-who-speaks-first.md`. Before this session, `a56e3758b`, `c2c744701` and `9303f173c` were already on `origin/who-speaks-first`; none of the three is on `origin/main`, and local `main` holds the first two.

## Dependency/Prerequisite Check

- **Prerequisites met**: Phase 1 DONE; David's answers to Q2, Q3 and Q7
- **Prerequisites discovered**: Ides of March was missing from the plan's list of stories with goals, reactions or threads. It is now in the list and in the floor script.

## Architectural Decisions

- ADR-421: Phases 2 and 3 built. No ADR was written or changed.

## Mutation Audit

- Files with state-changing logic modified: `characterModelTrait.ts`, the character tick's sub-steps, `goal-sub-step.ts`, `propagation-sub-step.ts`, the loader's `dialogue.ts` and `conversation-threads.ts`
- Tests verify actual state mutations: YES [reported by session, unverified]. The tests themselves pass (evidence below).

## Test Coverage Delta

- Tests added: 55 in three new files (`who-speaks` 19, `who-speaks-tick` 28, `adr-421-who-speaks` 8), plus additions to existing files; the skipped issue 275 test now runs
- Evidence: run again for this summary at 04:09 CST, all passing: `who-speaks` and `who-speaks-tick` 47, `character-model` 99, `adr-421`, `gh-275` and `adr-320-phase10` 35, `perception-readers` 15
- Known untested areas: `interrupts` written in Chord (Phases 4 and 5); asking for a held line (Phase 6)

---

**Progressive update**: session completed 2026-12-25 04:10 — first and only write: Phases 2 and 3 of ADR-421

## Activity Log (auto-captured)
```
[09:23:50] BUILD: Build passed — npx tsc --noEmit; echo "exit $?"; grep -hiE '"(Tests (passed|failed))|BUILD:|"ki
[09:27:18] EDIT: File written — packages/character/src/conversation/who-speaks.ts
[09:27:18] EDIT: File edited — packages/world-model/src/traits/character-model/character-vocabulary.ts
[09:27:18] EDIT: File changed via Bash — packages/character/src/apply.ts
[09:27:18] EDIT: File changed via Bash — packages/character/src/character-builder.ts
[09:27:18] EDIT: File changed via Bash — packages/character/src/conversation/index.ts
[09:27:18] EDIT: File changed via Bash — packages/character/src/conversation/who-speaks.ts
[09:27:19] EDIT: File changed via Bash — packages/character/src/index.ts
[09:27:19] EDIT: File changed via Bash — packages/character/src/tick-phases.ts
[09:27:19] EDIT: File changed via Bash — packages/character/tests/character-builder.test.ts
[09:27:19] EDIT: File changed via Bash — packages/world-model/src/traits/character-model/character-vocabulary.ts
[09:27:19] EDIT: File changed via Bash — packages/world-model/src/traits/character-model/characterModelTrait.ts
[09:27:19] EDIT: File changed via Bash — packages/world-model/tests/unit/traits/character-model.test.ts
[09:27:19] EDIT: File written — packages/character/tests/conversation/who-speaks.test.ts
[09:27:28] EDIT: File changed via Bash — packages/character/tests/conversation/who-speaks.test.ts
[09:32:27] EDIT: File changed via Bash — docs/work/who-speaks-first/plan.md
[09:39:36] EDIT: File changed via Bash — packages/character/src/conversation/conversation-marker.ts
[09:39:36] EDIT: File changed via Bash — packages/character/src/conversation/scene-binding.ts
[09:39:36] EDIT: File changed via Bash — packages/character/src/conversation/selector.ts
[09:39:36] EDIT: File changed via Bash — packages/character/src/goals/goal-activation.ts
[09:39:36] EDIT: File changed via Bash — packages/character/src/goals/goal-sub-step.ts
[09:39:36] EDIT: File changed via Bash — packages/character/src/propagation/propagation-sub-step.ts
[09:39:36] EDIT: File changed via Bash — packages/character/src/tick-support.ts
[09:39:36] EDIT: File changed via Bash — packages/world-model/src/capabilities/index.ts
[09:39:36] EDIT: File changed via Bash — packages/world-model/src/capabilities/scene-runtime-binding.ts
[09:41:53] EDIT: File changed via Bash — packages/character/src/conversation/interruptions-sub-step.ts
[09:41:53] EDIT: File changed via Bash — packages/character/src/conversation/reactions-sub-step.ts
[09:41:53] EDIT: File changed via Bash — packages/character/src/conversation/ready-lines.ts
[09:41:53] EDIT: File changed via Bash — packages/character/src/conversation/scene-sub-step.ts
[09:41:53] EDIT: File changed via Bash — packages/character/src/conversation/scene-talk.ts
[09:41:53] EDIT: File changed via Bash — packages/character/src/conversation/speech-sub-step.ts
[09:41:53] EDIT: File changed via Bash — packages/character/src/conversation/tellers-sub-step.ts
[09:41:53] EDIT: File changed via Bash — packages/character/src/conversation/threads-sub-step.ts
[09:42:56] EDIT: File changed via Bash — packages/story-loader/src/build/characters.ts
[09:42:56] EDIT: File changed via Bash — packages/story-loader/src/runtime.ts
[09:42:56] EDIT: File changed via Bash — packages/story-loader/src/runtime/conversation-threads.ts
[09:42:56] EDIT: File changed via Bash — packages/story-loader/src/runtime/dialogue.ts
[09:45:02] EDIT: File changed via Bash — packages/character/tests/conversation/selector.test.ts
[09:45:02] EDIT: File changed via Bash — packages/character/tests/tick-phases/character-model-phase.test.ts
[09:45:02] EDIT: File changed via Bash — packages/character/tests/tick-phases/scene-sub-step.test.ts
[09:45:02] EDIT: File changed via Bash — packages/character/tests/tick-phases/sub-step-order.test.ts
[09:45:02] EDIT: File changed via Bash — packages/character/tests/tick-phases/who-speaks-tick.test.ts
[09:45:02] EDIT: File changed via Bash — packages/story-loader/tests/adr-401-hearing-is-authored.test.ts
[09:45:03] EDIT: File changed via Bash — packages/story-loader/tests/adr-421-who-speaks.test.ts
[09:45:03] EDIT: File changed via Bash — packages/story-loader/tests/character-dialogue.test.ts
[09:45:03] EDIT: File changed via Bash — packages/story-loader/tests/gh-275-subject-change-occasion.test.ts
[09:50:15] EDIT: File changed via Bash — packages/story-loader/tests/adr-320-phase10-threads.test.ts
[09:58:50] EDIT: File changed via Bash — packages/character/src/story-oracle.ts
[09:58:50] EDIT: File changed via Bash — packages/stdlib/tests/unit/services/perception-readers.test.ts
[09:58:50] EDIT: File changed via Bash — packages/story-loader/src/evaluator.ts
[10:02:31] EDIT: File changed via Bash — packages/sharpee/docs/genai-api/character.md
[10:02:31] EDIT: File changed via Bash — packages/sharpee/docs/genai-api/index.md
[10:02:31] EDIT: File changed via Bash — packages/sharpee/docs/genai-api/world-model.md
[10:02:31] EDIT: File changed via Bash — stories/dungeo/src/version.ts
[10:04:02] EDIT: File changed via Bash — docs/work/who-speaks-first/census-speech.md
[10:08:02] EDIT: File changed via Bash — branch-stories/ides-of-march/ides-of-march.tests/298g68xi.json
[10:08:02] EDIT: File changed via Bash — branch-stories/ides-of-march/ides-of-march.tests/ltq14g31.json
[10:10:29] EDIT: File changed via Bash — docs/context/session-20261225-0323-who-speaks-first.md
[10:12:31] TEST: Tests passed — 14 passed 156 passed
[10:12:48] EDIT: File written — .commit-files
[10:12:48] EDIT: File written — .commit-msg
[10:12:52] GIT: Git operation — bash /Users/david/.claude/scripts/git-commit.sh --push
```
