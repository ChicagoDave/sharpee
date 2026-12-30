# Session Summary: 2026-12-30 - every-actor-remembers (started 04:10 CST)

## Goals
- Settle K15, whether a person's goal stops partway, with David.
- Do Phase 19 of the plan: examine the forms that frame a whole story, and put the open questions to David.

## Phase Context
- **Plan**: `docs/work/chord-elegance/plan.md`: examine Chord's syntax form by form and end in a proposed reduced syntax that keeps every feature.
- **Phase executed**: Phase 19, "The story as a whole — its header, its files, and what frames it" (Large). DONE.
- **Tool calls used**: 96 for the session when this was written; the phase's budget was 400
- **Phase outcome**: Completed under budget
- **Out-of-scope changes**:
  - out of scope: docs/work/chord-elegance/examination/areas/inner-life.md

  The goals entry of that report was brought up to date with R45 to R49.

## Completed

### Goals, requests, clocks and speaking from elsewhere (R45 to R50)
David answered K15 with kinds of goal, and that grew into a larger design. His words, and what is still open under each ruling, are in `docs/work/chord-elegance/examination/rulings.md`.

### The report on the story as a whole
`docs/work/chord-elegance/examination/areas/whole-story.md` (new) covers 21 forms: 20 kept, and 1 reworded (`score`). None is dropped. Its three questions were answered as R51 to R53.

Ten probe stories were written this session, all under `docs/work/chord-elegance/examination/probes/`: `ws-goal-jump`, `ws-requests`, `ws-far-talk`, `ws-two-levers`, `ws-scores`, `ws-award`, `ws-hunger`, `ws-media`, `ws-ending` and `ws-files`.

Faults found:
- The number after `nutrition` is dropped (`packages/story-loader/src/build/trait-routes.ts:230`), so every food counts as 1. This is the cause of the first item of issue 781.
- `use scoring, announce combined` prints nothing.
- `award the high bell's rung` compiles, then fails in play and loses the rest of its clause.
- `move <person> to <room>` in a goal compiles and does nothing.
- The line for a sound prints after the sound's effects.
- A comment inside a block, above its prose, is read out to the player.
- People go on talking, and ranks are announced, after an ending has printed.

### Checks
Re-run by the summary writer, 2026-12-30 05:39 CST, after the last edit to the documents they cover:
- `forms.mjs --coverage whole-story`: 21 forms, 0 problems. `--coverage inner-life`: 19 forms, 0 problems.
- `evidence.mjs` on the report and the rulings: 25 source citations, 38 probe citations, 14 probes played, 0 problems.
- `ledger.mjs`: 227 features, 0 problems.
- `node --test docs/work/chord-elegance/tools/*.test.mjs`: 118 pass, 0 fail.
- `./sharpee test` on `ws-media` and `ws-award`: in each, the probe's own card passes and one test that the tool derives by itself fails.

## Key Decisions

All are David's rulings, made 2026-12-30. They are rulings on a draft: nothing is built, and no ADR was changed.

- **R45**: goals made of commands that somebody gives a person do not use chance. Patrolling and wandering may. Whether a person's own goal may use chance was not settled.
- **R46**: the player may ask a person to do a list of things. The list is checked against what that person knows, not against the truth.
- **R47**: an author may define a clock, in units or in named times, and requests, goals, timetables and endings read it. The player never hears of turns.
- **R48**: a person takes requests by having a goal that holds `do what the player requested`.
- **R49**: `active when` starts a goal, which then carries on to its end. A `while` on its first line makes it last only as long as that is true. A step may take a `when`. `move <person> to <room>` puts them there with no way between. This settles K15.
- **R50**: `shout to` reaches whoever is in earshot, and a thing may carry voices to another thing. More kinds of device may come later.
- **R51**: `award` takes the plain name of a score when only one thing has it, and the owner's name when several do.
- **R52**: a score on a trait is paid once by each thing that carries it, and the maximum counts them all.
- **R53**: an ending does not stop its clause. The guide is to be put right. This settles issue 675 as working as meant.

## Next Phase
- **Phase 20**: "The coverage check — a story and a turn for every feature": one row for each feature in force, with the corpus story, line and turn that show it, and a tool that checks the table. CURRENT since 2026-12-30, not started.
- **Tier**: Medium (250 tool-call budget)
- **Entry state**: Met. Phases 10 to 19 are DONE.
- The plan speaks of 200 features in force. `ledger.mjs` now counts 201 (128 as first built, 73 changed since).

## Open Items

### Short Term
- 675: stays open until Phase 28, though R53 settles it as working as meant.
- 781: hunger has no relief. The cause of its first item is now known and is in the report.

The new faults and the parts of R45 to R48 still open have no issue of their own. No GitHub issue is filed for this work before Phase 28, so they are kept in the report and in `rulings.md`.

### Waiting on David
- Whether to take the Claude co-author line off b0da2b65a and 8c840f757. Both are pushed, and the session recommended leaving them.

### Long Term
- The memory plan stays paused while the examination goes on.

## Files Modified

**Examination** (3 files):
- `docs/work/chord-elegance/examination/areas/whole-story.md` - new, the Phase 19 report
- `docs/work/chord-elegance/examination/rulings.md` - R45 to R53
- `docs/work/chord-elegance/examination/areas/inner-life.md` - the goals entry brought up to date

**Probes** (10 new folders):
- `docs/work/chord-elegance/examination/probes/ws-*/` - each a story, a play script and its test tree; `ws-files` also has `rooms/barn.chord`

**Plan** (1 file):
- `docs/work/chord-elegance/plan.md` - Phase 19 DONE, Phase 20 CURRENT

`docs/context/session-20261229-2303-every-actor-remembers.md` also shows as changed. It belongs to session 75dd95, and only its activity log grew.

## Notes

**Session duration**: about 1.5 hours

**Approach**: each question went to David with a story example and what happens today, from a probe that was played.

---

## Session Metadata

- **Session**: 79d1b5
- **Status**: IN-FLIGHT
- **Blocker** (if any): N/A
- **Blocker Category**: N/A
- **Estimated Remaining** (if incomplete): N/A
- **Rollback Safety**: safe to revert
- **Commits**: none before this write — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261230-0410-every-actor-remembers.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Phases 6 to 9 were DONE, and Phase 18's report had been seen by David.
- **Prerequisites discovered**: None

## Architectural Decisions

- No ADR was written or changed. ADR-310 D8 and ADR-145 disagree about when a goal stops; both stand until the plan that builds R49.
- ADR-325, by which a timer names its turns, was not part of the question R47 answered.

## Mutation Audit

- Files with state-changing logic modified: none. Nothing in `packages/` changed.
- Tests verify actual state mutations (not just events): N/A

## Test Coverage Delta

- Tests added: no unit tests. Ten probe stories have play scripts and test trees.
- Tool tests passing: 118 of 118 (evidence: `node --test`, 2026-12-30 05:39 CST). No package tests were run.
- Known untested areas: the forms no corpus story uses, listed in the report for Phase 21.

---

**Progressive update**: checkpoint 2026-12-30 05:40 — Phase 19 closed, with rulings R45 to R53 recorded

## Activity Log (auto-captured)
```
[10:11:20] BUILD: Build passed — cd /Users/david/repos/sharpee; npx tsc --noEmit 2>&1 | tail -20
[10:31:30] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-goal-jump/ws-goal-jump.play
[10:31:30] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-goal-jump/ws-goal-jump.story
[10:31:30] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-goal-jump/ws-goal-jump.tests/3ri129n3.json
[10:31:30] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-goal-jump/ws-goal-jump.tests/manifest.json
[10:31:30] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-requests/ws-requests.play
[10:31:30] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-requests/ws-requests.story
[10:31:30] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-requests/ws-requests.tests/3ri129n3.json
[10:31:30] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-requests/ws-requests.tests/manifest.json
[10:31:31] EDIT: File edited — docs/work/chord-elegance/examination/rulings.md
[10:57:09] EDIT: File changed via Bash — docs/work/chord-elegance/examination/rulings.md
[10:57:10] BUILD: Build passed — P=docs/work/chord-elegance/examination/probes/ws-far-talk && mkdir -p $P && cat 
[10:57:10] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-far-talk/ws-far-talk.story
[10:57:15] BUILD: Build failed — sed -n 1984,2000p packages/chord/chord.ebnf; grep -n '"play"' -A16 packages/chor
[10:57:20] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-far-talk/ws-far-talk.play
[10:57:20] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-far-talk/ws-far-talk.tests/3ri129n3.json
[10:57:20] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-far-talk/ws-far-talk.tests/manifest.json
[11:05:00] EDIT: File edited — docs/work/chord-elegance/examination/rulings.md
[11:05:07] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-two-levers/ws-two-levers.play
[11:05:07] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-two-levers/ws-two-levers.story
[11:05:07] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-two-levers/ws-two-levers.tests/3ri129n3.json
[11:05:07] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-two-levers/ws-two-levers.tests/manifest.json
[11:16:07] EDIT: File edited — docs/work/chord-elegance/examination/rulings.md
[11:17:33] EDIT: File edited — docs/work/chord-elegance/examination/rulings.md
[11:17:52] EDIT: File changed via Bash — docs/work/chord-elegance/examination/areas/inner-life.md
[11:26:13] EDIT: File edited — docs/work/chord-elegance/examination/rulings.md
[11:26:40] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-ending/ws-ending.play
[11:26:40] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-ending/ws-ending.story
[11:26:40] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-hunger/ws-hunger.play
[11:26:40] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-hunger/ws-hunger.story
[11:26:40] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-media/ws-media.play
[11:26:40] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-media/ws-media.story
[11:26:40] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-scores/ws-scores.play
[11:26:40] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-scores/ws-scores.story
[11:26:50] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-ending/ws-ending.tests/1oa98mwk.json
[11:26:50] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-ending/ws-ending.tests/3ri129n3.json
[11:26:50] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-ending/ws-ending.tests/47lkbfqt.json
[11:26:50] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-ending/ws-ending.tests/manifest.json
[11:26:50] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-hunger/ws-hunger.tests/3ri129n3.json
[11:26:50] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-hunger/ws-hunger.tests/manifest.json
[11:26:50] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-media/ws-media.tests/3ri129n3.json
[11:26:50] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-media/ws-media.tests/manifest.json
[11:26:50] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-scores/ws-scores.tests/3ri129n3.json
[11:26:50] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-scores/ws-scores.tests/manifest.json
[11:28:21] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-award/ws-award.play
[11:28:21] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-award/ws-award.story
[11:28:21] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-award/ws-award.tests/3ri129n3.json
[11:28:21] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-award/ws-award.tests/manifest.json
[11:28:21] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-files/rooms/barn.chord
[11:28:21] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-files/ws-files.play
[11:28:21] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-files/ws-files.story
[11:28:21] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-files/ws-files.tests/3ri129n3.json
[11:28:21] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/ws-files/ws-files.tests/manifest.json
[11:29:50] EDIT: File changed via Bash — docs/work/chord-elegance/examination/areas/whole-story.md
[11:38:53] EDIT: File changed via Bash — docs/work/chord-elegance/plan.md
[11:40:42] EDIT: File changed via Bash — docs/context/session-20261230-0410-every-actor-remembers.md
[11:41:17] GIT: Git operation — bash $HOME/.claude/scripts/git-commit.sh
[11:41:23] GIT: Git operation — git push origin every-actor-remembers && git status
```
