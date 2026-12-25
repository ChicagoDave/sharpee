# Session Summary: 2026-12-25 - who-speaks-first (started 14:22 CST)

## Goals
- Build Phase 5 of ADR-421: the story runs the forms Phase 4 added to Chord.

## Phase Context
- **Plan**: `docs/work/who-speaks-first/plan.md`, "Build ADR-421, who speaks first, and who is interrupted"
- **Phase executed**: Phase 5, "The story runs it: lowering, a reaction or beat that waits for its line, and the phrase chosen when it is said" (Large)
- **Tool calls used**: 135 / 400
- **Phase outcome**: Completed under budget. Phase 5 reads DONE in the plan; the plan itself stays ACTIVE, with Phases 6 to 9 left
- **Out-of-scope changes** (reported by the flip):
  - `docs/architecture/adrs/adr-421-who-speaks-and-who-is-interrupted.md`
  - `docs/work/who-speaks-first/messages-phase4.md`
  - several `packages/character` and `packages/story-loader` files
  - the generated files in `packages/sharpee/docs/genai-api/`
  - `stories/dungeo/src/version.ts` (written by the build)

## Completed

### Phase 5
- A `say` list, `interrupts`, a cut-in phrase, priorities and `is interrupted` now work in play. `is asked` still reads false; Phase 6 sets it.
- Every line a character says on their own turn, whether from a goal, a reaction row or a thread's beat, takes the same four steps: run, choose, say, move on. The interface is in `packages/world-model/src/capabilities/scene-runtime-binding.ts`; the new `packages/character/src/conversation/choose-line.ts` does the choosing.
- A row's or beat's statements run once, whenever its line is said. A line that had to wait has its phrase chosen again when it can be said.
- `say … to the player` finds the player when the line is said, not when the story loads.
- Criteria 5, 11, 13, 14, 15, 17, 18, 19 and 20 pass, and the halves of 4, 12 and 21 that need no asking.

### Records
- The interfaces, and notes for Phases 6 and 8, are in `plan.md`. ADR-421 D4 has a dated note. `census-speech.md` has a "Phase 5" section.
- Issue 1036 was opened for a fault found on the way.

## Key Decisions

All by David, 2026-12-25.

1. **The four messages added in Phase 4 are approved** (background record in this session: "approve the four messages and start Phase 5"). Recorded in `messages-phase4.md`.
2. **The interfaces are approved in revised form** ("approve the revised interfaces and build Phase 5"). The plan had not listed them. He asked for an alignment and elegance deep dive on the first proposal, and the four steps came out of it.
3. **Choice A: a row's `when` is read where it stands as the row runs**, and again only if the line has to wait. ADR-289 already reads every `when` that way, which ruled out choice B.
4. **Fix the ten failures from the first test run** ("yes").

## Challenges

- The first test run had 1 failure in character and 9 in story-loader [counts reported by session, unverified]. Work stopped until David said to go on. Two were faults in the code: a declared state named `interrupted` lost its word, and a runtime section imported a sibling. Seven were Chord mistakes in new tests. One was a Phase 3 expectation that this phase changes.
- mutation-verification reported seven bugs from reading the code [reported by session, unverified]. Six were fixed, each with a test:
  - a held beat ran twice after a held `on resuming`
  - `on resuming` ran twice when the player asked
  - a question was lost when a beat shut its own `opens when`
  - a held beat's words were lost when the player asked and nothing applied
  - an interrupted beat with no words lost its question
  - someone holding their tongue stopped a teller
- The seventh needs `leave when`, which Chord does not have, so nothing changed. It also raised three smaller points. Two were fixed: a held first beat with an `opens when` is now given when the player asks, and a beat and `on resuming` may share a phrase. The third was left alone and is noted in `plan.md` for Phase 8.
- One more new test then failed because it used `leave when`. It was corrected without stopping to ask.
- The first PaneHost run had 2 failures, both in `PhraseRenameTests.a_rename_reaches_a_say_list_and_a_cut_in`. On the toolchain staged for this branch, all 1,352 pass.

## Next Phase
- **Phase 6**: "The player asks for a held line". CURRENT, not started; it is the next session's work. It covers `talk to`, the continuation prompts, `ask about`, and what a line given on asking does.
- **Tier**: Large (400 tool-call budget)
- **Entry state**: holds. Phase 5 is DONE, and David has answered Q6 and Q8.
- **Do not merge before Phase 6 is done.**

## Open Items

### Short Term
Fixed on this branch; each stays open until the branch merges.
- 1026: character: a goal's say is lost, and the goal still advances, when something else seats either person earlier in the turn
- 1028: character: a goal's say has its speaker param only when it is said outside a conversation
- 1031: character: a goal's say prints "variantses" when its phrase has variants
- 275: Subject-change initiative occasions never fire for player-dialogue scenes (clock-mirror off-by-one)

### Long Term
Not part of this plan.
- 1034: character: a goal gated on its owner's own breaking band does not drain the pressure when the condition names the owner
- 1036: character: a goal step that names the player keeps whoever was the player at load

## Files Modified

41 files, not counting the previous session's summary. The main ones:

**Character** (`packages/character/src/`): `apply-compiled.ts`, `story-oracle.ts`, `tick-support.ts`, `goals/goal-sub-step.ts`, `goals/goal-types.ts`, and in `conversation/`: `choose-line.ts` (new), `ready-lines.ts`, `scene-binding.ts`, `speech-sub-step.ts`, `tellers-sub-step.ts`, `threads-sub-step.ts`, `reactions-sub-step.ts`

**Story loader** (`packages/story-loader/src/`): `build/characters.ts`, `evaluator.ts`, `is-word-readers.ts`, `runtime.ts`, and in `runtime/`: `conversation-threads.ts`, `core.ts`, `dialogue.ts`

**World model** (`packages/world-model/src/`): `capabilities/scene-runtime-binding.ts`, `capabilities/index.ts`, `traits/character-model/characterModelTrait.ts`

**Tests**: `packages/story-loader/tests/adr-421-who-speaks.test.ts`, `packages/story-loader/tests/is-word-conformance.test.ts`, six files in `packages/character/tests/`

**Documents**: ADR-421, `plan.md`, `census-speech.md`, `messages-phase4.md`, three generated API reference files

## Notes

**Session duration**: about 1 hour 45 minutes (14:22 to 16:05 CST)

**Known limits, noted in `plan.md` for the guide in Phase 8**:
- An interrupted line can stay held for good if its row changes what its own `when` reads. The author's remedy is a last phrase with no `when`.
- A conclusion that reads `is concluded` about its own thread reads false on the owner's turn, and true when the player asked for it.

**Open items check**: the list of open issues stops at 200 and does not reach 275, so 275 was looked up directly and is open.

**Another session's file in the tree**: `docs/context/session-20261225-0413-who-speaks-first.md` belongs to session 8bec5d. It shows as changed because the hook added its activity log after the last commit.

---

## Session Metadata

- **Session**: e8a778
- **Status**: COMPLETE (unverified: how many failures the first test run had in each package, and mutation-verification's count of seven bugs)
- **Blocker**: N/A
- **Blocker Category**: N/A
- **Estimated Remaining**: N/A
- **Rollback Safety**: safe to revert
- **Commits**: none before this write — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261225-1422-who-speaks-first.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Phases 3 and 4 DONE; the four Phase 4 messages approved
- **Prerequisites discovered**: interfaces the plan had not listed, now approved and in `plan.md`

## Architectural Decisions

- ADR-421 D4, dated note: a reaction's or beat's `when` is read as the row runs, and again only if the line waits
- Pattern applied: ADR-289, a `when` in a body is read where it stands
- Pattern applied: ADR-390, the player is a role, found when it is used

## Mutation Audit

- Files with state-changing logic modified: `speech-sub-step.ts`, `threads-sub-step.ts`, `tellers-sub-step.ts`, `reactions-sub-step.ts`, `goal-sub-step.ts`, `runtime/dialogue.ts`, `runtime/conversation-threads.ts`
- Tests verify actual state mutations (not just events): YES. The new tests in `who-speaks-tick.test.ts` and `adr-421-who-speaks.test.ts` check held lines, waiting lines, goal steps and how often a row's statements ran (evidence: event log, "43 passed 57 passed", 15:53:38 CST, after the last source edit at 15:49:05).

## Test Coverage Delta

- Whole suite: `pnpm exec turbo run test:ci --continue`, 74 of 74 tasks, started 15:49 CST after the last source edit at 15:49:05
- Passing now, from that run: character 717, story-loader 1,929, world-model 1,745
- Tests added, net: 45. From Phase 4's last run (`logs/who-speaks-first/p4/turbo-4.txt`) to this one, character went from 706 to 717 and story-loader from 1,895 to 1,929; world-model is unchanged. `adr-421-who-speaks.test.ts` has 43 and `who-speaks-tick.test.ts` has 38.
- Other checks, 15:51 to 15:53: repository scripts 195, testing surface 386, PaneHost.Tests 1,352 of 1,352
- Story outputs: 18 compared again with Phase 4's for this summary; only run times, generated ids and timestamps differ
- Known failures, as before: 10 Dungeo unit tests (11 with every actor shown) and `b3-seek-out-recycle` in Character Acceptance (issue 1034)
- Known untested areas: asking for a held line (Phase 6)

---

**Progressive update**: checkpoint 2026-12-25 15:54 — Phase 5 done, Phase 6 current
**Progressive update**: session completed 2026-12-25 16:05 — final status set; the plan's status, mutation-verification's smaller points and the mutation evidence corrected; no code, test or build changed since the checkpoint

## Activity Log (auto-captured)
```
[20:22:24] BUILD: Build passed — cd /Users/david/repos/sharpee; npx tsc --noEmit 2>&1 | tail -20
[20:23:23] EDIT: File changed via Bash — docs/work/who-speaks-first/messages-phase4.md
[21:23:48] EDIT: File changed via Bash — docs/architecture/adrs/adr-421-who-speaks-and-who-is-interrupted.md
[21:23:48] EDIT: File changed via Bash — docs/work/who-speaks-first/plan.md
[21:23:48] EDIT: File changed via Bash — packages/character/src/apply-compiled.ts
[21:23:48] EDIT: File changed via Bash — packages/character/src/conversation/choose-line.ts
[21:23:48] EDIT: File changed via Bash — packages/character/src/conversation/reactions-sub-step.ts
[21:23:48] EDIT: File changed via Bash — packages/character/src/conversation/ready-lines.ts
[21:23:48] EDIT: File changed via Bash — packages/character/src/conversation/scene-binding.ts
[21:23:48] EDIT: File changed via Bash — packages/character/src/conversation/tellers-sub-step.ts
[21:23:48] EDIT: File changed via Bash — packages/character/src/conversation/threads-sub-step.ts
[21:23:48] EDIT: File changed via Bash — packages/character/src/goals/goal-sub-step.ts
[21:23:48] EDIT: File changed via Bash — packages/character/src/goals/goal-types.ts
[21:23:48] EDIT: File changed via Bash — packages/character/src/story-oracle.ts
[21:23:48] EDIT: File changed via Bash — packages/character/src/tick-support.ts
[21:23:48] EDIT: File changed via Bash — packages/world-model/src/capabilities/index.ts
[21:23:48] EDIT: File changed via Bash — packages/world-model/src/capabilities/scene-runtime-binding.ts
[21:23:48] EDIT: File changed via Bash — packages/world-model/src/traits/character-model/characterModelTrait.ts
[21:24:21] EDIT: File changed via Bash — packages/character/src/conversation/index.ts
[21:24:21] EDIT: File changed via Bash — packages/character/src/conversation/speech-sub-step.ts
[21:24:21] EDIT: File changed via Bash — packages/character/src/goals/index.ts
[21:26:18] BUILD: Build passed — cd /Users/david/repos/sharpee; cat > /private/tmp/claude-501/s/093765999540/scra
[21:26:19] EDIT: File changed via Bash — packages/character/src/index.ts
[21:26:19] EDIT: File changed via Bash — packages/story-loader/src/build/characters.ts
[21:26:19] EDIT: File changed via Bash — packages/story-loader/src/evaluator.ts
[21:26:19] EDIT: File changed via Bash — packages/story-loader/src/is-word-readers.ts
[21:26:19] EDIT: File changed via Bash — packages/story-loader/src/runtime.ts
[21:26:19] EDIT: File changed via Bash — packages/story-loader/src/runtime/conversation-threads.ts
[21:26:19] EDIT: File changed via Bash — packages/story-loader/src/runtime/dialogue.ts
[21:26:31] BUILD: Build passed — cd /Users/david/repos/sharpee; cat > /private/tmp/claude-501/s/093765999540/scra
[21:26:37] BUILD: Build passed — cd /Users/david/repos/sharpee; sed -n 1,60p vitest.shared.ts; ls packages/extens
[21:27:33] BUILD: Build failed — cd /Users/david/repos/sharpee; cat > /private/tmp/claude-501/s/093765999540/scra
[21:27:34] EDIT: File changed via Bash — packages/character/tests/goals/goal-builder.test.ts
[21:27:34] EDIT: File changed via Bash — packages/character/tests/roundtrip/compiled-roundtrip.test.ts
[21:27:34] EDIT: File changed via Bash — packages/character/tests/roundtrip/id-translation.test.ts
[21:27:34] EDIT: File changed via Bash — packages/character/tests/tick-phases/scene-sub-step.test.ts
[21:27:34] EDIT: File changed via Bash — packages/character/tests/tick-phases/thread-interruption.test.ts
[21:27:34] EDIT: File changed via Bash — packages/character/tests/tick-phases/who-speaks-tick.test.ts
[21:27:34] EDIT: File changed via Bash — packages/story-loader/tests/is-word-conformance.test.ts
[21:29:13] EDIT: File changed via Bash — packages/story-loader/tests/adr-421-who-speaks.test.ts
[21:42:39] BUILD: Build failed — cd /Users/david/repos/sharpee; cat > /private/tmp/claude-501/s/093765999540/scra
[21:42:39] EDIT: File changed via Bash — packages/story-loader/src/runtime/core.ts
[21:43:14] EDIT: File changed via Bash — stories/dungeo/src/version.ts
[21:43:40] EDIT: File changed via Bash — packages/story-loader/tests/zz-player-probe.test.ts
[21:43:40] EDIT: File changed via Bash — packages/story-loader/tests/zz-player-probe.test.ts
[21:43:40] EDIT: File changed via Bash — packages/story-loader/tests/zz-player-probe.test.ts
[21:43:42] EDIT: File changed via Bash — packages/sharpee/docs/genai-api/character.md
[21:43:42] EDIT: File changed via Bash — packages/sharpee/docs/genai-api/index.md
[21:43:42] EDIT: File changed via Bash — packages/sharpee/docs/genai-api/world-model.md
[21:48:44] BUILD: Build failed — cd /Users/david/repos/sharpee; cat > /private/tmp/claude-501/s/093765999540/scra
[21:49:09] BUILD: Build passed — cd /Users/david/repos/sharpee; cat > /private/tmp/claude-501/s/093765999540/scra
[21:53:38] TEST: Tests passed — 43 passed 57 passed
[21:53:38] EDIT: File changed via Bash — docs/work/who-speaks-first/census-speech.md
[21:54:59] EDIT: File changed via Bash — docs/context/session-20261225-1422-who-speaks-first.md
[22:06:58] TEST: Tests passed — 14 passed 156 passed
[22:07:17] GIT: Git operation — cat > /Users/david/repos/sharpee/.commit-files <<'EOF'
docs/architecture/adrs/ad
```
