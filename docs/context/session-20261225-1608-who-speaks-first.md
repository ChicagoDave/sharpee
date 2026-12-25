# Session Summary: 2026-12-25 - who-speaks-first (started 16:08 CST)

## Goals
- Build Phase 6 of ADR-421: the player asks for a held line.
- Prepare Phase 7, which David added during the session: test cards and claims can say what state a character is in.

## Phase Context
- **Plan**: Build ADR-421, who speaks first, and who is interrupted (`docs/work/who-speaks-first/plan.md`)
- **Phase executed**: Phase 6, "The player asks for a held line" (Large)
- **Tool calls used**: about 122 / 400 (the session's count at this write; it includes the start of the session)
- **Phase outcome**: Completed under budget. DONE, 2026-12-25 16:55 CST.
- **Now current**: Phase 7, not started. The later phases moved up by one: the old 7, 8 and 9 are now 8, 9 and 10.

## Completed

### Phase 6: asking for a held line
- `talk to` tries, in order: the refusal of a conversation that refuses the player, the held line, the thread's next beat, the usual reply. It compares containing rooms, so a person on a sofa can be reached.
- `go on` with nobody named tries a running thread's beat first, then a held line, as ADR-421 D5 says.
- A held line given on asking raises its two events and its sound, also when the player is in a conversation with someone else. That conversation is closed only for a line that needs one of its own, and only if it yields.
- A line meant for another character moves its goal on only if that character saw the speaker or heard the words. Otherwise the line stops being held and is still to be said to them.
- The speech step and the asking path share one set of functions for saying a line and moving on: `packages/character/src/conversation/say-line.ts` (new). Asking itself is in `give-line.ts` (new).
- A goal's line now records the claim it makes, on its speaker's own turn and on asking. Before this it was never recorded, on main as well.
- New test story `test-stories/drawing-room/`, 6 of 6 cards. Its claim on `Alice is interrupted` could not be written, because neither a card nor a claim knows any character-model word. That is Phase 7.

### Phase 7: planned only
- The phase and its interfaces are in `plan.md`, and David approved the interfaces. No code is written.

## Key Decisions

David's rulings, all 2026-12-25 [reported by session]:

1. "approve the revised interfaces and build Phase 6", after the alignment and elegance deep dive he asked for.
2. "proceed": fix the four failing new tests and carry on.
3. "b": a goal's line records its claim, fixed in Phase 6. Recorded in ADR-421 D5.
4. "b": add the claims and cards work to this plan as a phase.
5. "proceed": Phase 7's interfaces are approved, and Phase 6 is committed before Phase 7 starts.

Also recorded in ADR-421 D5: when `hold their tongue` is the entry chosen as the player asks, the line is dropped and she gives her usual reply; and a line that needs a conversation with the player stays held while the player is in one that will not yield.

### Two differences from the approved interfaces
`plan.md` records both.
- `giveLine` has no `source`. The `ask about` route has already chosen its phrase, and calls the shared function `giveChosenLine` with it.
- `saidDuringCommand` holds `goalIds`, a list, where one `goalId` was approved. Asking can let one goal's line go and give another's.

## Challenges
- **First "adr-421" run, 16:24: 63 of 67.** The four failures were mistakes in the new tests. After the fixes, 67 of 67.
- **mutation-verification** reported four defects it had run and five from reading [counts reported by session]. The four are fixed, each with a test; one of them was a regression this phase had introduced. Of the five from reading, four are fixed. The fifth, a line given after interceptors ran, has no known route in play and was left.
- **"adr-421" run after those fixes, 16:32: 74 of 76.** One failure was a Chord mistake in a new test. The other was a real gap: a goal's claim was never recorded. David ruled on it ("b"), and the next run passed 77 of 77.
- **Left as it is**: whether a listener perceived a held line given on asking is checked when the line is said, while the engine delivers sound after characters move. The two can differ when someone moves that turn.

## Next Phase
- **Phase 7**: "Test cards and claims can say what state a character is in". One shared reader in `packages/world-model` for moods, threats, pressure bands and `interrupted`, used by the story, a card and a claim.
- **Tier**: Medium (250 tool-call budget)
- **Entry state**: Met. Phase 6 is DONE and David approved the interfaces. Commit Phase 6 first.
- **First step**: show David the wording of each new message before building it.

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

**Character** (`packages/character/`): `src/conversation/give-line.ts` (new), `src/conversation/say-line.ts` (new), `choose-line.ts`, `conversation-marker.ts`, `scene-binding.ts`, `speech-sub-step.ts` and `who-speaks.ts` beside them, `src/goals/goal-sub-step.ts`, `src/story-oracle.ts`, two index files, `tests/conversation/selector.test.ts`

**Story loader** (`packages/story-loader/`): `src/build/characters.ts`, `src/event-contract.ts`, `src/runtime.ts`, `src/runtime/conversation-threads.ts`, `src/runtime/dialogue.ts`, `tests/adr-421-who-speaks.test.ts`, `tests/character-dialogue.test.ts`

**Standard library** (`packages/stdlib/`): `src/actions/standard/talking/talking.ts`, `src/actions/helpers/dialogue-selector.ts`, `tests/unit/actions/talking-held-line.test.ts` (new)

**World model** (`packages/world-model/`): `src/capabilities/scene-runtime-binding.ts`, `src/capabilities/spoken-line.ts`, `src/traits/character-model/characterModelTrait.ts`, two index files, `tests/unit/traits/character-model.test.ts`

**Test story**: `test-stories/drawing-room/` (new: the story, its test set and its test tree), `test-stories/README.md`

**Records**: ADR-421, `plan.md`, `census-speech.md`

**Generated**: three pages of `packages/sharpee/docs/genai-api/`, and the build date in `stories/dungeo/src/version.ts`

## Notes

**Session duration**: about 1 hour so far.

**Approach**: Interfaces were shown to David and approved before any code. Each floor ran once at the end, and its output was compared line by line with Phase 5's.

**Merging**: The previous session's note said not to merge before Phase 6 is done. It is done, but the plan has four phases left (7 to 10), including the final comparison with the baseline and the documentation.

---

## Session Metadata

- **Session**: 9daf73
- **Status**: IN-FLIGHT
- **Blocker**: N/A
- **Blocker Category**: N/A
- **Estimated Remaining**: N/A
- **Rollback Safety**: safe to revert
- **Commits**: none before this write — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261225-1608-who-speaks-first.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Phase 5 done; David's answers to Q6 and Q8; the PaneHost.Tests toolchain staged for this branch, staged again after the build.
- **Prerequisites discovered**: Q8's claim needs cards and claims to know character-model words. That became Phase 7.

## Architectural Decisions

- ADR-421 D5: amended with the rulings listed under Key Decisions. It was already accepted.
- A held line belongs to the character runtime. `heldLineReady` and `giveLine` are on the scene runtime binding, and replace the two probes the plan had put on the dialogue selector.
- `CharacterModelTrait.saidDuringCommand` is the one record that someone spoke during the player's command. It replaces `activeConversation.duringCommand` and a world-state key.

## Mutation Audit

- Files with state-changing logic modified: `give-line.ts`, `say-line.ts`, `speech-sub-step.ts`, `goal-sub-step.ts`, `conversation-marker.ts`, `characterModelTrait.ts`, `dialogue.ts`, `talking.ts`
- Tests verify actual state mutations (not just events): YES (evidence: "adr-421" 77 of 77 on the real engine, 16:51:08 CST, including the recorded claim; `turbo.txt` 74 of 74 tasks, finished 16:52:59 CST; the last source edit was at 16:50:44)

## Test Coverage Delta

- Tests added: 40 net: 34 in story-loader, 6 in stdlib
- Tests passing before and after, from the saved full runs of Phase 5 and Phase 6: story-loader 1,929 → 1,963; stdlib 2,059 → 2,065; character 717, world-model 1,745 and chord 2,257, unchanged
- Other floors: scripts 195, testing surface 386, PaneHost.Tests 1,352 of 1,352 (evidence: event log, tests passed, 2026-12-25 16:55:14 CST)
- Known failures, the same as in Phase 5: 10 Dungeo unit tests (11 with every actor shown), and `b3-seek-out-recycle` in Character Acceptance (issue 1034)
- Story output: 0 lines moved in 18 outputs against Phase 5 (evidence: `compare.py` run again at this write)
- Known untested areas: `Alice is interrupted` on a card or as a claim (Phase 7); a listener who moves on the turn a held line is given

---

**Progressive update**: checkpoint 2026-12-25 17:02 — Phase 6 done with its evidence checked, Phase 7 added and current
