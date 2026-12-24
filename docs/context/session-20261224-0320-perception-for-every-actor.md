# Session Summary: 2026-12-24 - perception-for-every-actor (CST)

## Goals
- Phase 7: bring the documentation and the decision records up to date with ADR-400, and post the answer to issue 1003's third point
- Phase 8: the language phase for the text this plan wrote

## Phase Context
- **Plan**: Build ADR-400, perception runs for every actor (`docs/work/perception-for-every-actor/plan.md`)
- **Phase executed**: Phase 7 — "The documentation and the records move with the landing" (Medium), and Phase 8 — "Language phase for the perception documentation and the two Chord diagnostics" (Small)
- **Tool calls used**: 117 for the session, both phases together / 250 for Phase 7 and 100 for Phase 8
- **Phase outcome**: both completed under budget. The 100% budget notice at 03:33 compared the session's total with Phase 8's budget alone.
- **Out-of-scope changes**: `website/public/search-index.json`, reported by the flip for both phases; the website build regenerates it

## Completed

### Phase 7: documentation and records
- `docs/core-concepts/README.md`: the Perception section is rewritten around `PerceptionService.perceive`, the percept, the perception queue and the `perceived: false` mark. The Systems section names Perception as a system.
- Five Chord guide pages. Goals, influence and face-acts, and feelings and knowledge now say a person witnesses an act when they can see who does it. The sound page has a new section, "Hearing a line", for `after hearing <phrase-key>`. The statements page documents `make <character> know <topic>`.
- ADR-069 and ADR-328 D3 have amendments, ADR-379 D6's table has a Perception row, ADR-400 is marked IMPLEMENTED, and `INDEX.md` is rebuilt.
- The answer to issue 1003's third point is posted: https://github.com/ChicagoDave/sharpee/issues/1003#issuecomment-8028039933

### Phase 8: language phase
- `language-verification` read the eight files twice and reported 62 instances, then 34 [reported by session, unverified].
- Nine of the first 62, in eight sentences, were in the plan's own lines and were rewritten. The second reading reported none there, so there was no ruling to ask of David [reported by session, unverified].
- What it reported in text the plan did not write was left unchanged.

## Key Decisions

### 1. The plan's answer to issue 1003 was corrected before it was posted
The plan said an `emit` in an `after` clause carries no place. A run on the real engine showed that `emit` in an `on` or `after` clause for an action carries the actor's room. Clauses that run outside an action, such as `after the player entering` in a room's block and the story's own `on every turn`, carry none. The plan has a dated correction. The posted answer says which cases were run and which were only read in the source.

### 2. The short example on the statements page was removed
`docs-adr-327-spelling.test.ts` failed once, 341 passed and 1 failed, on that example. The session stopped and asked, and David approved removing it [reported by session, unverified]. The page describes the statement in prose instead.

## Next Phase
Plan complete — all phases done. The session's own `advance` set Plan Status to DONE. The main session archives the plan after this write, which moves it to `docs/work/archive/perception-for-every-actor/`.

## Open Items

### Short Term
- 747: A bystander NPC does not perceive a line a character says to the player. Built on this branch; stays open until the branch is merged to main, which waits for David's word.
- 1016: character: no code detects a face-act, though the Chord guide says witnesses record one (filed this session)
- 1017: story-loader: who witnesses a betrayed confidence is decided by the room's direct contents, not by the perception service (filed this session)

### Long Term
- 1003: ADR-418 (memory): settle three points before its build is planned. The third is answered; the first two are open.
- 1008: character: the tick decides who is together by comparing locations, not by asking the perception service
- 1009: stdlib: ScopeResolver's canSmell and canHear, and the smelling and listening actions, keep their own room rules
- 1010: stdlib: asking, asking for, telling, talking, showing and throwing require the same location, not the same room
- 1011: stdlib: the NPC service picks who notices the player arrive or leave from the room's direct contents
- 1012: stdlib: StandardWitnessSystem is an unused second answer to who perceives an event
- 1013: engine: the prose handler for heard sounds decides for itself whether the player was the listener
- 1014: story-loader and engine: six places decide for themselves whether the player is where something is
- 1015: after hearing <phrase-key> stays silent for lines said outside a modeled conversation
- 1006: engine: processEvent in turn-event-processor.ts has no production caller, only tests
- 1007: engine and character: typecheck:tests fails with 149 and 72 errors in their test files

## Files Modified

**Platform documentation and records** (6 files):
- `docs/core-concepts/README.md` - Perception and Systems sections
- `docs/architecture/adrs/adr-069-perception-event-filtering.md` - amendment
- `docs/architecture/adrs/adr-328-actors-are-a-platform-concept.md` - amendment to D3
- `docs/architecture/adrs/adr-379-systems-are-domain-services.md` - Perception row in D6
- `docs/architecture/adrs/adr-400-perception-runs-for-every-actor.md` - IMPLEMENTED
- `docs/architecture/adrs/INDEX.md` - rebuilt

**Chord guide** (5 pages under `website/src/app/chord/guide/`, and one generated file):
- `behavior/the-statements/content.mdx` - `make <character> know <topic>`
- `characters-and-conversation/feelings-and-knowledge/content.mdx` - what a character learns by seeing
- `characters-and-conversation/goals/content.mdx` - who witnesses a step
- `characters-and-conversation/influence-and-face-acts/content.mdx` - who records a face-act
- `world/sound-music-and-images/content.mdx` - "Hearing a line"
- `website/public/search-index.json` - regenerated by the website build

**Plan** (1 file):
- `docs/work/perception-for-every-actor/plan.md` - Phases 7 and 8 DONE, the correction for issue 1003

No source code under `packages/` was changed.

## Notes

**Session duration**: about 15 minutes, 03:20 to 03:36 CST

**Approach**: Write the documentation from the code on the branch, check the examples and the issue answer by running them, then have the language agent read the result.

**The face-act sentence in the guide**: the influence and face-acts page still says that those who can see a face-act record it. Issue 1016 says no code detects one, so that sentence describes something that does not happen yet.

**Not run this session**: the full test suite. Its last run was in Phase 6, 74 of 74 tasks, and no source has changed since.

**Reading the event log**: its row "Build failed" at 03:24:54 CST does not match the website build log written at 03:24:52, which runs to the end with the same output as the two later builds. Later builds are logged as passed.

---

## Session Metadata

- **Session**: 9bff24
- **Status**: IN-FLIGHT
- **Blocker** (if any): N/A
- **Blocker Category**: N/A
- **Estimated Remaining** (if incomplete): N/A
- **Rollback Safety**: safe to revert
- **Commits**: none before this write — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261224-0320-perception-for-every-actor.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Phases 1 to 6 DONE on the branch, and David's acceptance of the Phase 6 census
- **Prerequisites discovered**: None

## Architectural Decisions

- ADR-400: marked IMPLEMENTED; no new decision
- ADR-069, ADR-328 D3, ADR-379 D6: amended to match ADR-400

## Mutation Audit

- Files with state-changing logic modified: none
- Tests verify actual state mutations (not just events): N/A

## Test Coverage Delta

- Tests added: 0
- `docs-adr-327-spelling.test.ts`: 342 of 342 passed (evidence: the summary writer's run, 2026-12-24 03:35:32 CST, after the last page edit at 03:32:58)
- Website build: passed (evidence: event log, 2026-12-24 03:33:03 CST, after the same edit)
- Known untested areas: for issue 1003's answer, timers, traits, `when … moves`, sequences and state machines were read in the source and not run, and `emit` inside a conversation was not traced

---

**Progressive update**: checkpoint 2026-12-24 03:36 — Phases 7 and 8 done, every phase of the plan DONE; the commit and the merge to main are still to come.
