# Session Summary: 2027-01-01 - reduced-chord-syntax (started 23:58 CST)

## Goals
- Prepare the Phase 8 proposal for David: the forms, and how a thing keeps several state groups. No code.

## Phase Context
- **Plan**: Build ADR-423, the reduced Chord syntax (`docs/work/reduced-chord-syntax/plan.md`), 17 phases
- **Phase executed**: Phase 8, "Conditions and states" (Large). Only the proposal its entry state asks for was written. No Phase 8 code exists.
- **Tool calls used**: 42 of 400
- **Phase outcome**: Not started. Phase 8 stays CURRENT. Its entry state needs David's go, and he has not given it.

## Completed

### The Phase 8 proposal
- `docs/work/reduced-chord-syntax/forms-phase-8.md` (new) has an example story, the rules for changes 11, 12, 13, 14, 16 and 39, how state groups are kept, and what moves in the stories.
- State groups: each named group gets its own key in the world (`chord.state.clerk.comfort`, `chord.state.clerk.honesty`). An unnamed line keeps today's key. The claims walk, tree pins and derived rule tests read one group at a time.
- The example was checked for form only. `node docs/work/reduced-chord-syntax/check-target.mjs docs/work/reduced-chord-syntax/forms-phase-8.md` gave "1 examples read, 0 problems" (run again for this summary, 2027-01-02 01:26 CST). It was not compiled or played.

### Found by reading: undo does not put a machine back
- Undo loads only the world (`packages/engine/src/session/save-restore-service.ts:219`). A machine's state is held in its plugin (`packages/plugin-state-machine/src/state-machine-runtime.ts`). So by the code, UNDO would leave a machine in its later state. This was not played.
- Once a condition can ask a machine its state (change 16), the text after an UNDO would be wrong.
- The proposal keeps the machine's state in the world, which adds `packages/plugin-state-machine` to the phase. No issue is filed, because filing one is part of option C below.

### Counts in the stories
Counted by text pattern, not by the compiler, in the 363 tracked story files outside the Secret Letter [reported by session, unverified]:
- No block has two `states` lines.
- 59 traits have a `states` line that would need a name.
- 8 things have a `states` line of their own beside such a trait.
- About 122 conditions in 21 stories say `in` of a surface. They would become `on`.
- About 292 lines put `not` before the whole condition. They would still work.

## Key Decisions

None. David said "yes" to preparing the proposal without code changes, and that is the only approval he gave this session.

## Next Phase
- **Phase 8**: "Conditions and states": `are` for a plural thing, `not` where English puts it, each `states` line a fact of its own, state names of the author's choice, a machine asked its state by name, and `is on` and `is in` by how the thing was placed.
- **Tier**: Large (400 tool-call budget)
- **Entry state**: David has read `forms-phase-8.md` and given his go for chord, story-loader, branch-tester and world-index, and for plugin-state-machine if the undo fix is in.

**The question David has not answered**, put to him before he ended the session:
- **A**: go on all of it, with the undo fix, and with `feedable` as the group name in Fernhill and the six Family Zoo stories. Claude recommended this one.
- **B**: the same, but David picks the group name.
- **C**: go without the undo fix, which is filed as an issue instead.

## Open Items

### Short Term
- 1037: derived rule tests: arranging a state writes a word the entity does not declare. Phase 8 is planned to fix it.
- 1110: Chord: a story's own verb given a list, or all, answers once with its no answer line. Not touched this session.
- 999: A clause cannot name the weapon of ATTACK Y WITH X, and cannot make PUT X IN Y work for a thing that is no container. Not touched this session.

### Long Term
- None new.

## Files Modified

**Planning** (1 file):
- `docs/work/reduced-chord-syntax/forms-phase-8.md` - the Phase 8 proposal (new)

## Notes

**Session duration**: about 1.5 hours from start to this write

**Approach**: Read the code and counted forms in the stories, then wrote the proposal. No source file changed and no suite was run.

**Also waiting on David from earlier sessions**: the PET, FEED and SHOOT lines from Phase 6, the Phase 7 readings, and Rulings 5 to 9 in the plan. Ruling 5 is needed before Phase 11. The first two are described in `session-20270101-1150-reduced-chord-syntax.md`.

**Plan text not changed**: the proposal moves `does not trust` and `is not wary of` to Phase 12, where feelings as conditions are first built. The plan still lists `is not <attitude>` under Phase 8.

**Also in the working tree**: activity-log lines that the previous session's end added to `docs/context/session-20270101-1150-reduced-chord-syntax.md`. They go in the next commit.

---

## Session Metadata

- **Session**: 5aa1ed
- **Status**: COMPLETE (unverified: the counts in the story files)
- **Blocker** (if any): N/A for this session's goal. Phase 8 waits for David's go.
- **Blocker Category**: N/A
- **Estimated Remaining** (if incomplete): N/A
- **Rollback Safety**: safe to revert
- **Commits**: none before this write — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20270101-2358-reduced-chord-syntax.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Phase 7 is DONE and committed (`1d35d3cf7`).
- **Prerequisites discovered**: the undo fix would need `packages/plugin-state-machine`, which the plan's entry state does not name.

## Architectural Decisions

- None this session. The proposal follows ADR-423, changes 11, 12, 13, 14, 16 and 39.

## Mutation Audit

- Files with state-changing logic modified: none
- Tests verify actual state mutations (not just events): N/A

## Test Coverage Delta

- No test changes this session.

---

**Progressive update**: session completed 2027-01-02 01:27 — first write; the Phase 8 proposal is written and waits for David's go
