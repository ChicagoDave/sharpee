# Session Summary: 2026-12-24 - hearing-is-authored (started 18:50 CST)

## Goals
- Phase 5 of the ADR-401 plan: every line a character says raises its events and makes a speech sound, so `after hearing <phrase-key>` runs for someone who hears the line as well as for someone who sees it said (D6).

## Phase Context
- **Plan**: Build ADR-401, hearing is authored (`docs/work/hearing-is-authored/plan.md`)
- **Phase executed**: Phase 5, "Every spoken line has a sound side" (Large)
- **Tool calls used**: 87 / 400 when the state file was read for this write
- **Phase outcome**: Partially completed. The code and its new tests are in the working tree. Phase 5 is still CURRENT, its Demonstrated line is blank, and 8 existing tests fail.

## Completed

### What the code does now
- Every line a character says raises the wire event and `character.line.spoken`, and makes one speech sound at the speaker's loudness. A parting line makes one too. The new file `packages/character/src/conversation/raise-line.ts` raises the line, and `spokenLineSound` in `packages/world-model/src/capabilities/spoken-line.ts` makes the sound.
- Answers and parting lines in an act's report get their sound from `soundSpokenLines` in `packages/stdlib/src/actions/lifecycle/act-sound.ts`, which `phase-runner.ts` calls.
- A goal's `say` to someone with no character model is raised as a line. It no longer raises `character.goal.step`.
- `after hearing <phrase-key>` runs for an owner who sees the line said, or hears it at `full` or `muffled`. ADR-400's limit to conversations the player is in is gone.

### Tests and the census
- 13 new tests in `packages/story-loader/tests/adr-401-hearing-is-authored.test.ts` cover Acceptance 7 on the real engine.
- `docs/work/hearing-is-authored/speech-census.md` (new) has 11 entries. David has not ruled on any of them.
- `mutation-verification` was run. No line makes two sounds [reported by session, unverified]. The gaps it found are in the census.

## Key Decisions

### 1. Q16 A, Q17 A and Q18 A
David answered "proceed" to the three questions, with A recommended for each. The plan records it, and ADR-401 has dated lines in D6 and Acceptance 7.
- Q16: every line raises the wire event and the prose event, and its sound names the wire event.
- Q17: the closed door is tested with a raised voice, which arrives `muffled`. A normal one arrives `presence-only`, and the clause does not run.
- Q18: a goal's line to someone with no character model is raised as a scene line is. The other two cases stay with 1015.

### 2. What could be fixed without asking
David said yes to fixing mistakes in this phase's own new code and tests. A change to printed text, or to what an existing test expects, still stops for him. That is why the 8 failing tests were left as they are.

### 3. Work beyond the plan's Files line
Claude chose these and told David about them.
- Changes in `packages/stdlib`, `packages/engine` and `packages/if-domain`. Answers are raised in stdlib, and D6 says every line.
- `ISound.toldTo`, a new field. Someone who has already been told the words does not get the sound as well.
- `emitSound` may name its own source, for a line that someone other than the actor says.
- `SceneRuntimeBinding.loudnessOf`, which says how loudly a character speaks.
- The utterance wire event's `sceneId` is now optional.
- `SPEECH_SOUND_KIND` moved from stdlib to if-domain.

## Next Phase
- **Phase 5, continued**: David rules on the 11 entries in `docs/work/hearing-is-authored/speech-census.md`. The last question put to him was whether to accept all eleven, and he has not answered it.
- **After his ruling**:
  1. Update the 8 tests in entries 2 to 7 as he rules.
  2. Build entries 8 and 10 if he accepts them. A goal's `say` with no `to` would become a line, and so would one to someone in another conversation or another room.
  3. Run the affected suites again.
  4. Write the Demonstrated line and flip Phase 5.
- **Then Phase 6**: "The regression floor and the Dungeo census"

## Open Items

### Short Term
- 1026: character: a goal's say is lost, and the goal still advances, when something else seats either person earlier in the turn (filed this session; found by reading the code, not reproduced)
- 1025: ADR-401 Phase 4: rule on four calls Claude made
- 1015: after hearing <phrase-key> stays silent for lines said outside a modeled conversation (case 3 is built here; two cases remain)
- 1023: `play sound` is always normal, so a loud thing in a closed container is not heard when it plays a sound, though `can hear` says it is
- 1024: Attacking with a weapon picked up on the way loses the "first taking" line

### Long Term
- 1013: engine: the prose handler for heard sounds decides for itself whether the player was the listener

## Files Modified

**Character** (5 files):
- `packages/character/src/conversation/raise-line.ts` (new) - raises a line's two events and its sound
- `packages/character/src/conversation/scene-sub-step.ts`, `scene-binding.ts`, `index.ts`, and `packages/character/src/index.ts`

**Character goals** (1 file): `packages/character/src/goals/goal-sub-step.ts` - a goal's line to someone with no character model

**World model** (4 files), in `packages/world-model/src/capabilities/`: `spoken-line.ts`, `scene-wire.ts`, `scene-runtime-binding.ts`, `index.ts`

**Stdlib** (4 files), in `packages/stdlib/src/actions/`: `lifecycle/act-sound.ts`, `lifecycle/phase-runner.ts`, `lifecycle/index.ts`, `enhanced-types.ts`

**Engine and if-domain** (4 files):
- `packages/engine/src/sound/dispatcher.ts` - passes over someone already told the words
- `packages/engine/src/command/action-context-factory.ts`, `packages/engine/src/prose-pipeline/handlers/audibility.ts`
- `packages/if-domain/src/sound/types.ts`

**Story loader** (4 files):
- `packages/story-loader/src/runtime/event-clauses.ts` - the hearing clause
- `packages/story-loader/src/event-contract.ts`, `packages/story-loader/src/build/characters.ts`
- `packages/story-loader/tests/adr-401-hearing-is-authored.test.ts`

**Generated by the build** (6 files): five pages in `packages/sharpee/docs/genai-api/` and `stories/dungeo/src/version.ts`

**Plan and records** (4 files): `docs/work/hearing-is-authored/plan.md`, `docs/work/hearing-is-authored/speech-census.md` (new), `docs/architecture/adrs/adr-401-hearing-is-authored.md`, this summary

## Notes

**Session duration**: about 1 hour

**Approach**: The code was built first, then the full suite and the stories were compared with the Phase 4 bundle, and whatever moved went into the census for David.

- The full `turbo run test:ci` ended at 19:33:47 CST. After it came the last two tests in the ADR-401 file and small comment edits, `packages/engine/src/sound/dispatcher.ts` at 19:43 among them. The full run has not been repeated.
- 17 of the 25 failures in that run were in devkit. They read `packages/character/dist-esm`, which `test:ci` does not rebuild. They passed after `./repokit build dungeo`.
- Chord has no word for how loudly a character speaks. Every Chord character speaks at `normal`, and the raised voice in the tests is set from TypeScript. The census records this. No issue is filed for it.
- PaneHost.Tests, `pnpm test:scripts` and testing-surface were not run.

---

## Session Metadata

- **Session**: 2b103f
- **Status**: INCOMPLETE
- **Blocker**: Other: David's ruling — the 11 census entries wait for him, and the 8 failing tests cannot be changed before he rules
- **Blocker Category**: Other: David's ruling
- **Estimated Remaining**: about 1 session for Phase 5, once David has ruled
- **Rollback Safety**: safe to revert
- **Commits**: none before this write — this write is staged by the next commit (rule 18), together with this session's Phase 5 work; its hash is in `git log -- docs/context/session-20261224-1850-hearing-is-authored.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Phase 4 done; David's answers to Q16, Q17 and Q18
- **Prerequisites discovered**: David's ruling on the 11 census entries

## Architectural Decisions

- ADR-401 D6 applied, with dated lines in D6 and Acceptance 7. No new ADR was written.
- Pattern applied: one place works out what a spoken line is, `packages/world-model/src/capabilities/spoken-line.ts`, for a line in an answer and a line on the speaker's own turn.

## Mutation Audit

- Files with state-changing logic modified: `scene-sub-step.ts` and `goal-sub-step.ts` (conversation and goal state), `act-sound.ts` (the turn's sounds), `event-clauses.ts` (runs a clause that changes what a character knows)
- Tests verify actual state mutations (not just events): YES. The new tests check whether the hearer knows the fact after the line is said (evidence: `adr-401-hearing-is-authored.test.ts`, 28 of 28, run by the summary writer at 19:48:24 CST, after the last edit to the file at 19:45:20). The lost line in 1026 has no test.

## Test Coverage Delta

- Tests added: 13, all in `adr-401-hearing-is-authored.test.ts` (15 → 28)
- **8 tests fail in the tree that the next commit takes.** They expect the old rule, and are census entries 2 to 7.
  - Character: 3 failed, 647 passed (19:48:27 CST). Two are in `tests/tick-phases/scene-sub-step.test.ts` (`:247` and `:417`) and one is in `tests/tick-phases/thread-interruption.test.ts` (`:162`).
  - Story-loader: 5 failed, 97 passed in the six affected files (19:48:24 CST). Three are in `tests/adr-320-phase8.test.ts` (`:270`, `:333`, `:422`), one is in `tests/adr-320-phase10-threads.test.ts` (`:374`) and one is in `tests/adr-400-perception-for-every-actor.test.ts` (`:451`).
- Full run: `turbo run test:ci`, 71 of 74 tasks, 25 failures: character 3, story-loader 5, devkit 17 (saved output, 19:33:47 CST).
- Devkit after the build: 281 passed, 1 skipped (run by the summary writer, 19:49:22 CST).
- Dungeo on the new bundle: the walkthrough chain passes 949 of 949. The unit transcripts have 1715 passed and 10 failed (both run by the summary writer, 19:48 to 19:49 CST). The unit transcripts print the same as on the Phase 4 bundle, apart from a session id and the clock (saved outputs of 19:42 CST, compared by the summary writer). The chain prints the same too [reported by session, unverified].
- Other stories: only The Alderman's `propagation-witnessed` transcript prints different text. Four lines lose the "You hear" frame (saved outputs of 19:42 CST for The Alderman and character-acceptance, compared by the summary writer). That the other stories print the same is [reported by session, unverified].
- Story trees: 13 of 16 pass. upps fails 17 cards, wumpus 6 and The Alderman 1 (saved outputs, 19:35 to 19:42 CST), as many as before.
- Known untested areas: 1026, and the lines the census lists under "Lines that still have no sound"

---

**Progressive update**: session completed 2026-12-24 19:51 — Phase 5 is built and not finished: David has not ruled on the 11 census entries, and 8 existing tests fail until he does.

## Activity Log (auto-captured)
```
[00:50:28] BUILD: Build passed — npx tsc --noEmit 2>&1 | tail -20; npx tsc --noEmit 2>&1 | grep -c 'error TS'
[00:50:35] BUILD: Build failed — ls -a docs/context | grep -i event | head; grep -hE '"kind":"(build|test)"' docs (exit 1)
[00:57:54] EDIT: File changed via Bash — docs/work/hearing-is-authored/plan.md
[00:57:54] EDIT: File changed via Bash — packages/character/src/conversation/raise-line.ts
[00:57:54] EDIT: File changed via Bash — packages/character/src/conversation/scene-binding.ts
[00:57:54] EDIT: File changed via Bash — packages/character/src/conversation/scene-sub-step.ts
[00:57:54] EDIT: File changed via Bash — packages/engine/src/command/action-context-factory.ts
[00:57:54] EDIT: File changed via Bash — packages/engine/src/prose-pipeline/handlers/audibility.ts
[00:57:54] EDIT: File changed via Bash — packages/engine/src/sound/dispatcher.ts
[00:57:54] EDIT: File changed via Bash — packages/if-domain/src/sound/types.ts
[00:57:54] EDIT: File changed via Bash — packages/stdlib/src/actions/enhanced-types.ts
[00:57:54] EDIT: File changed via Bash — packages/stdlib/src/actions/lifecycle/act-sound.ts
[00:57:54] EDIT: File changed via Bash — packages/stdlib/src/actions/lifecycle/index.ts
[00:57:54] EDIT: File changed via Bash — packages/stdlib/src/actions/lifecycle/phase-runner.ts
[00:57:54] EDIT: File changed via Bash — packages/story-loader/src/build/characters.ts
[00:57:54] EDIT: File changed via Bash — packages/story-loader/src/event-contract.ts
[00:57:54] EDIT: File changed via Bash — packages/story-loader/src/runtime/event-clauses.ts
[00:57:54] EDIT: File changed via Bash — packages/world-model/src/capabilities/index.ts
[00:57:54] EDIT: File changed via Bash — packages/world-model/src/capabilities/scene-runtime-binding.ts
[00:57:55] EDIT: File changed via Bash — packages/world-model/src/capabilities/scene-wire.ts
[00:57:55] EDIT: File changed via Bash — packages/world-model/src/capabilities/spoken-line.ts
[00:58:12] EDIT: File changed via Bash — packages/character/src/conversation/index.ts
[00:58:12] EDIT: File changed via Bash — packages/character/src/goals/goal-sub-step.ts
[00:58:12] EDIT: File changed via Bash — packages/character/src/index.ts
[00:58:29] BUILD: Build passed — for p in if-domain world-model stdlib character engine story-loader; do echo "==
[00:58:41] BUILD: Build passed — python3 -I - <<'EOF'
import pathlib,json
p=pathlib.Path('/Users/david/repos/shar
[00:59:15] BUILD: Build failed — 1 failed 11 failed 15 passed
[01:31:43] EDIT: File changed via Bash — packages/story-loader/tests/adr-401-hearing-is-authored.test.ts
[01:32:09] BUILD: Build failed — python3 -I - <<'EOF'
import pathlib
p=pathlib.Path('packages/story-loader/tests/
[01:34:36] TEST: Tests failed — 949 passed 1720 passed 13 failed
[01:35:20] EDIT: File changed via Bash — packages/sharpee/docs/genai-api/character.md
[01:35:20] EDIT: File changed via Bash — packages/sharpee/docs/genai-api/if-domain.md
[01:35:21] EDIT: File changed via Bash — packages/sharpee/docs/genai-api/index.md
[01:35:21] EDIT: File changed via Bash — packages/sharpee/docs/genai-api/stdlib.md
[01:35:21] EDIT: File changed via Bash — packages/sharpee/docs/genai-api/world-model.md
[01:35:21] EDIT: File changed via Bash — stories/dungeo/src/version.ts
[01:35:46] TEST: Tests passed — 35 passed 949 passed
[01:43:14] EDIT: File changed via Bash — docs/work/hearing-is-authored/speech-census.md
[01:43:23] EDIT: File changed via Bash — docs/architecture/adrs/adr-401-hearing-is-authored.md
[01:49:09] TEST: Tests failed — 35 passed 949 passed 5 passed 1715 passed 10 failed
[01:50:14] EDIT: File written — docs/context/session-20261224-1850-hearing-is-authored.md
[01:50:16] EDIT: File changed via Bash — docs/context/session-20261224-1850-hearing-is-authored.md
[01:51:25] EDIT: File written — .commit-files
[01:51:26] EDIT: File written — .commit-msg
[01:51:29] GIT: Git operation — bash /Users/david/.claude/scripts/git-commit.sh --push
```
