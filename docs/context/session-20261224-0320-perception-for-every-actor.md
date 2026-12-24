# Session Summary: 2026-12-24 - perception-for-every-actor (CST)

## Goals
- Phase 7: bring the documentation and the decision records up to date with ADR-400, and post the answer to issue 1003's third point
- Phase 8: the language phase for the text this plan wrote
- Merge the ADR-400 branch to main, then plan the build of ADR-401 (hearing is authored)

## Phase Context
- **Plan**: Build ADR-400, perception runs for every actor (`docs/work/archive/perception-for-every-actor/plan.md`), DONE and archived. The active plan is now ADR-401, hearing is authored (`docs/work/hearing-is-authored/plan.md`).
- **Phase executed**: Phase 7 — "The documentation and the records move with the landing" (Medium), and Phase 8 — "Language phase for the perception documentation and the two Chord diagnostics" (Small)
- **Tool calls used**: 117 for Phases 7 and 8 together / 250 for Phase 7 and 100 for Phase 8. The session's total is about 280, including the merge and the planning of ADR-401.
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

### The branch is merged
- Phases 7 and 8 were committed as `e8f7aeb4c`, and the plan was archived in the same commit.
- PR 1018 was opened at David's word, and David merged it at 03:51 CST: https://github.com/ChicagoDave/sharpee/pull/1018. Main is at `46676d316`, and the checkout is on main.
- Issue 747 closed with the merge.

### A plan for ADR-401, not approved yet
- `docs/work/hearing-is-authored/plan.md` has 8 phases. It makes a sound heard outside its own room only through an exit the story marks `audible`, or by a character with acute hearing. It also gives standard actions and spoken lines a sound.
- No code is written and no branch exists. David has not approved the plan.
- The session checked the plan's Q3 and Q4 against `packages/engine/src/sound/propagation.ts`. Any sound in the listener's own room is `full` today, and a normal sound two open exits away arrives as `fragments`. The plan's other findings are the planner's and the session did not check them.

## Key Decisions

### 1. The plan's answer to issue 1003 was corrected before it was posted
The plan said an `emit` in an `after` clause carries no place. A run on the real engine showed that `emit` in an `on` or `after` clause for an action carries the actor's room. Clauses that run outside an action, such as `after the player entering` in a room's block and the story's own `on every turn`, carry none. The plan has a dated correction. The posted answer says which cases were run and which were only read in the source.

### 2. The short example on the statements page was removed
`docs-adr-327-spelling.test.ts` failed once, 341 passed and 1 failed, on that example. The session stopped and asked, and David approved removing it [reported by session, unverified]. The page describes the statement in prose instead.

## Next Phase
- **Phase 1** of `docs/work/hearing-is-authored/plan.md`: "The hearing system's one home, the audible way and the acute hearer". The plan marks it CURRENT, but it has not been started.
- **Tier**: Large (400 tool-call budget)
- **Entry state**: David has approved the plan, answered Q1 to Q5, confirmed the list of files that move out of the engine, seen the types added to `packages/world-model`, and said to go. None of this has happened yet.

The plan has 18 questions. These five block Phase 1. They were put to David just before he ended the session, and he has not answered them. The session recommended A for each.

- **Q1, how it lands**: (A) on a branch `hearing-is-authored`, merged once at the end; (B) each phase goes to main as it finishes.
- **Q2, where the hearing rule lives**: (A) in `packages/world-model`, beside the visibility system; (B) in the engine, handed to stdlib as a function; (C) in stdlib's `PerceptionService`.
- **Q3, a quiet sound in its own room**: (A) its loudness decides how clearly it is heard, for every sound; (B) that applies only to the sounds actions make; (C) it is always heard in full, as today.
- **Q4, more than one audible exit**: (A) a sound passes through as many as its loudness allows; (B) it passes through one and no further. The session told David that A goes further than his recorded words, "adjacent rooms".
- **Q5, a hidden audible exit**: (A) it carries no sound while it is hidden; (B) it still carries sound.

**Next step**: get David's answers to Q1 to Q5. Then create the branch, and show him Phase 1's file list and types before writing any code. Q6 to Q18 block later phases, and the plan marks which.

## Open Items

### Short Term
- 1019: ADR-220 says the exit data model does not grow, and later records add to it (filed this session; the plan review reported it, and David decides)
- 1020: sharpee.net does not have the guide pages updated for ADR-400 (filed this session; the session recommended deploying them with the next Chord release)
- 1016: character: no code detects a face-act, though the Chord guide says witnesses record one (filed this session)
- 1017: story-loader: who witnesses a betrayed confidence is decided by the room's direct contents, not by the perception service (filed this session)

### Long Term
- 1003: ADR-418 (memory): settle three points before its build is planned. The third point is answered; the first two are open.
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

**Plans** (3 files):
- `docs/work/archive/perception-for-every-actor/plan.md` - Phases 7 and 8 DONE, the correction for issue 1003, then archived
- `docs/work/archive/perception-for-every-actor/census-20261224.md` - archived with the plan
- `docs/work/hearing-is-authored/plan.md` - new; `docs/context/.current-plan` names it

No source code under `packages/` was changed.

## Notes

**Session duration**: about 1 hour, 03:20 to 04:20 CST

**Approach**: Write the documentation from the code on the branch, check the examples and the issue answer by running them, then have the language agent read the result. After the merge, `session-planner` wrote the ADR-401 plan.

**The face-act sentence in the guide**: the influence and face-acts page still says that those who can see a face-act record it. Issue 1016 says no code detects one, so that sentence describes something that does not happen yet.

**Full test suite**: `pnpm exec turbo run test:ci` passed after the checkpoint. The numbers are under Test Coverage Delta.

**Reading the event log**: its row "Build failed" at 03:24:54 CST does not match the website build log written at 03:24:52, which runs to the end with the same output as the two later builds. Later builds are logged as passed.

---

## Session Metadata

- **Session**: 9bff24
- **Status**: COMPLETE (unverified: the language agent's counts, and David's approval to remove the statements page example)
- **Blocker** (if any): N/A
- **Blocker Category**: N/A
- **Estimated Remaining** (if incomplete): N/A
- **Rollback Safety**: merged to main
- **Commits**: `e8f7aeb4c` (Phases 7 and 8), `46676d316` (merge of PR 1018) — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261224-0320-perception-for-every-actor.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Phases 1 to 6 DONE on the branch, and David's acceptance of the Phase 6 census
- **Prerequisites discovered**: David's answers to Q1 to Q5, before ADR-401's Phase 1 can start

## Architectural Decisions

- ADR-400: marked IMPLEMENTED; no new decision
- ADR-069, ADR-328 D3, ADR-379 D6: amended to match ADR-400
- ADR-401: planned, not changed. The plan review reported ADR-220 as stale (issue 1019)

## Mutation Audit

- Files with state-changing logic modified: none
- Tests verify actual state mutations (not just events): N/A

## Test Coverage Delta

- Tests added: 0
- Full suite: 74 of 74 tasks, 73 from cache (evidence: `pnpm exec turbo run test:ci`, output saved 2026-12-24 03:40 CST, read by the summary writer; the last page edit was at 03:32:58 and nothing under `packages/` changed this session)
- `docs-adr-327-spelling.test.ts`: 342 of 342 passed (evidence: the summary writer's run, 2026-12-24 03:35:32 CST, after the last page edit at 03:32:58)
- Website build: passed (evidence: event log, 2026-12-24 03:33:03 CST, after the same edit)
- Known untested areas: for issue 1003's answer, timers, traits, `when … moves`, sequences and state machines were read in the source and not run, and `emit` inside a conversation was not traced

---

**Progressive update**: checkpoint 2026-12-24 03:36 — Phases 7 and 8 done, every phase of the plan DONE; the commit and the merge to main are still to come.

**Progressive update**: session completed 2026-12-24 04:20 — ADR-400's branch merged to main and issue 747 closed; ADR-401 planned, waiting for David's approval and his answers to Q1 to Q5.
