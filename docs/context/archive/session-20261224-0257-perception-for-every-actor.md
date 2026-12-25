# Session Summary: 2026-12-24 - perception-for-every-actor (started 02:57 CST)

## Goals
- Run Phase 6 of the ADR-400 plan: every test floor once against its baseline, and a list of every Dungeo line the branch moved, for David's review

## Phase Context
- **Plan**: Build ADR-400, perception runs for every actor (`docs/work/perception-for-every-actor/plan.md`)
- **Phase executed**: Phase 6 — "The regression floor and the Dungeo census" (Medium)
- **Tool calls used**: about 25 of 250 (the session's counter read 27 when this was written, agents' calls included)
- **Phase outcome**: Completed under budget
- **Out-of-scope changes** (the ten generated API reference files, rewritten by `./repokit build dungeo`):
  - out of scope: packages/sharpee/docs/genai-api/character.md
  - out of scope: packages/sharpee/docs/genai-api/core.md
  - out of scope: packages/sharpee/docs/genai-api/engine.md
  - out of scope: packages/sharpee/docs/genai-api/if-domain.md
  - out of scope: packages/sharpee/docs/genai-api/if-services.md
  - out of scope: packages/sharpee/docs/genai-api/index.md
  - out of scope: packages/sharpee/docs/genai-api/presentation.md
  - out of scope: packages/sharpee/docs/genai-api/stdlib.md
  - out of scope: packages/sharpee/docs/genai-api/text.md
  - out of scope: packages/sharpee/docs/genai-api/world-model.md

## Completed

### Every floor matches its 2026-12-24 baseline
Each was run once, on a bundle rebuilt at 02:58:29 CST from `3110d2f35`.

| Floor | Result |
|---|---|
| `pnpm exec turbo run test:ci` | 74 of 74 tasks (68 from cache) |
| `pnpm test:scripts` | 195 passed |
| Testing-surface suite | 386 passed |
| PaneHost.Tests | 1349 of 1349, in 7 min 34 s |
| Dungeo walkthrough chain | 949 passed |
| Dungeo unit transcripts, seed 42 | 1715 passed, 10 failed, 10 expected failures, 2 skipped, 2 transcript errors |
| Test stories: ferry, lodge, orchard, quay, scullery, stationer | exit 0 each [reported by session, unverified] |
| `./repokit` grammar, manifest, protocol and aliases with `--check` | each printed that it matches |

The 10 failed unit tests are part of the baseline: the same tests fail on the commit before the branch.

### No Dungeo line moved
- The commit before Phase 1, `30c2fc10f`, was built in a scratch worktree, since removed. Both bundles played the same transcripts, with and without `--omniscient`, and the full output was compared line by line.
- Clock times, build stamps, durations and generated ids differ on every run, so they were masked. Nothing else differed.
- The census is `docs/work/perception-for-every-actor/census-20261224.md`. David accepted it on 2026-12-24 ("yes") [reported by session, unverified].
- Nothing in `stories/dungeo` was re-recorded.

## Key Decisions

### 1. Compare the full output, not only the pass counts
A test can pass while the text around its assertion changes, so matching counts would not show that no line moved.

## Challenges
- An `--omniscient` run against the committed walkthroughs fails on its first command, because that view puts a room label on each line and the recordings have none. The session recorded both bundles from scratch copies with `--bless` and compared those recordings instead.

## Next Phase
- **Phase 7**: "The documentation and the records move with the landing" — the core-concepts README, five Chord guide pages, amendments to ADR-069, ADR-328 and ADR-379, and ADR-400 marked IMPLEMENTED
- **Tier**: Medium (250 tool-call budget)
- **Entry state**: Met: Phase 6 is DONE and David has ruled on the census. Phase 7 is CURRENT but not started, and it needs David's go. That go includes posting the answer to issue 1003's third point on GitHub, which has not been posted; the answer is written in the plan.
- **After it**: Phase 8 (language phase). The branch merges to main once, after Phase 8, when David says so.

## Open Items

No issue was opened or closed this session.

### Short Term
- 747: A bystander NPC does not perceive a line a character says to the player (built on the branch; stays open until the branch is merged)
- 1003: ADR-418 (memory): settle three points before its build is planned (Phase 7 posts the answer to the third)
- 1015: after hearing <phrase-key> stays silent for lines said outside a modeled conversation
- 1007: engine and character: typecheck:tests fails with 149 and 72 errors in their test files
- 1006: engine: processEvent in turn-event-processor.ts has no production caller, only tests

### Long Term
- 1008: character: the tick decides who is together by comparing locations, not by asking the perception service
- 1009: stdlib: ScopeResolver's canSmell and canHear, and the smelling and listening actions, keep their own room rules
- 1010: stdlib: asking, asking for, telling, talking, showing and throwing require the same location, not the same room
- 1011: stdlib: the NPC service picks who notices the player arrive or leave from the room's direct contents
- 1012: stdlib: StandardWitnessSystem is an unused second answer to who perceives an event
- 1013: engine: the prose handler for heard sounds decides for itself whether the player was the listener
- 1014: story-loader and engine: six places decide for themselves whether the player is where something is

## Files Modified

**Plan records** (2 files):
- `docs/work/perception-for-every-actor/census-20261224.md` - new; the floors, the comparison and David's ruling
- `docs/work/perception-for-every-actor/plan.md` - Phase 6 DONE with its evidence, Phase 7 CURRENT

**Written by the build** (11 files):
- `packages/sharpee/docs/genai-api/` - `character.md`, `core.md`, `engine.md`, `if-domain.md`, `if-services.md`, `index.md`, `presentation.md`, `stdlib.md`, `text.md`, `world-model.md`; regenerated API reference
- `stories/dungeo/src/version.ts` - `BUILD_DATE` only

No source code was written this session.

## Notes

**Session duration**: about 25 minutes

**Approach**: Rebuild the bundle, run every floor once, then compare the branch's Dungeo output with the output from before the branch.

**Limit of the census**: it covers only what the transcripts play. The walkthrough chain fired 17 of Dungeo's 32 random points and the unit transcripts fired 18, so a line on a path neither plays is not covered.

**Reading the event log**: its rows "Tests failed" and "Build failed" at 02:57 CST come from `pre-session-audit`, before any floor was run, and are not results of this session's runs. The log has no rows for the floors themselves, so the counts here come from the runs' own output files.

---

## Session Metadata

- **Session**: 2d6801
- **Status**: COMPLETE (unverified: the exit codes of the six test stories, and David's acceptance of the census)
- **Blocker** (if any): N/A
- **Blocker Category**: N/A
- **Estimated Remaining** (if incomplete): N/A
- **Rollback Safety**: safe to revert
- **Commits**: none before this write — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261224-0257-perception-for-every-actor.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Phases 1 to 5 DONE on the branch; the bundle rebuilt with `./repokit build dungeo`
- **Prerequisites discovered**: None

## Architectural Decisions

- None this session. The census checked ADR-400's D7, D9 and the `playerVisible` change against Dungeo, and none of them moved a line.

## Mutation Audit

- Files with state-changing logic modified: none
- Tests verify actual state mutations (not just events): N/A

## Test Coverage Delta

- Tests added: 0
- Tests passing before and after: the same on every floor (evidence: the summary writer read the session's run output, written 2026-12-24 02:58 to 03:07 CST, after the last build at 02:58:29 and with no source edited since)
- Dungeo comparison: 0 lines differ in the walkthrough chain (5,626 lines) and in the unit transcripts without and with `--omniscient` (22,083 and 22,094 lines) once times and generated ids are masked (evidence: the summary writer's own comparison of both bundles' output, 2026-12-24 03:18 CST). The `--omniscient` walkthrough comparison is the session's; its saved difference file is empty.
- Known untested areas: Dungeo's random points that no transcript fires, and the areas the previous session listed (a line spoken unprompted in the dark, `, once` on a line clause at run time, the turn stored with a learned topic, and two run-time errors)

---

**Progressive update**: session completed 2026-12-24 03:19 — Phase 6 done: every floor at its baseline, no Dungeo line moved, census accepted; Phase 7 waiting on David's go.

## Activity Log (auto-captured)
```
[08:57:35] TEST: Tests failed — 195 passed 386 passed 949 passed 1715 passed 10 failed 1 passed 17 passed 1 passed 16 passed 14 passed 156 passed
[08:57:39] BUILD: Build failed — npx tsc --noEmit 2>&1 | tail -20; grep -h "TEST:" docs/context/session-20261224-
[08:58:29] EDIT: File changed via Bash — packages/sharpee/docs/genai-api/character.md
[08:58:29] EDIT: File changed via Bash — packages/sharpee/docs/genai-api/core.md
[08:58:29] EDIT: File changed via Bash — packages/sharpee/docs/genai-api/engine.md
[08:58:29] EDIT: File changed via Bash — packages/sharpee/docs/genai-api/if-domain.md
[08:58:29] EDIT: File changed via Bash — packages/sharpee/docs/genai-api/if-services.md
[08:58:29] EDIT: File changed via Bash — packages/sharpee/docs/genai-api/index.md
[08:58:29] EDIT: File changed via Bash — packages/sharpee/docs/genai-api/presentation.md
[08:58:29] EDIT: File changed via Bash — packages/sharpee/docs/genai-api/stdlib.md
[08:58:29] EDIT: File changed via Bash — packages/sharpee/docs/genai-api/text.md
[08:58:29] EDIT: File changed via Bash — packages/sharpee/docs/genai-api/world-model.md
[08:58:29] EDIT: File changed via Bash — stories/dungeo/src/version.ts
[09:08:23] EDIT: File changed via Bash — docs/work/perception-for-every-actor/census-20261224.md
[09:12:09] EDIT: File changed via Bash — docs/work/perception-for-every-actor/plan.md
[09:19:27] EDIT: File changed via Bash — docs/context/session-20261224-0257-perception-for-every-actor.md
[09:19:56] TEST: Tests passed — 14 passed 156 passed
[09:20:03] EDIT: File written — .commit-files
[09:20:03] EDIT: File written — .commit-msg
[09:20:07] GIT: Git operation — bash /Users/david/.claude/scripts/git-commit.sh --push
```
