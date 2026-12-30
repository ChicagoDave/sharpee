# Session Summary: 2026-12-30 - every-actor-remembers (started 06:06 CST)

## Goals
- Do Phase 21 of the plan: write the five stories that use the features no story used, and bring the coverage table up to date.

## Phase Context
- **Plan**: `docs/work/chord-elegance/plan.md`: examine Chord's syntax form by form and end in a proposed reduced syntax that keeps every feature.
- **Phase executed**: Phase 21, "Five stories for the features no story uses" (Large). DONE.
- **Tool calls used**: 572 / 400 when this was written, counting calls made by agents
- **Phase outcome**: Ran over budget
- **Out-of-scope changes**, from the flip as the session passed them on:
  - out of scope: `docs/work/chord-elegance/examination/areas/whole-story.md`
  - out of scope: `docs/work/chord-elegance/examination/feature-ledger.md`
  - out of scope: `docs/work/chord-elegance/examination/rulings.md`
  - out of scope: `docs/work/chord-elegance/tools/coverage.mjs`
  - out of scope: `docs/work/chord-elegance/tools/coverage.test.mjs`
  - out of scope: `docs/work/chord-elegance/tools/ledger.mjs`
  - out of scope: `docs/work/chord-elegance/tools/ledger.test.mjs`

## Completed

### Grammar files (L11) are off the author list
A story that imports a grammar file compiles, and its commands do nothing; only `repokit grammar` reads one. L11 is now marked `platform` in the feature ledger, a new state that `ledger.mjs` and `coverage.mjs` both know, with 2 new tests. The Phase 19 report had already said an author has no need of this form, and Phase 20 missed it.

### Five stories written and read
Five writer agents wrote the stories, and five reader agents then read them. All five are DONE and none is BLOCKED.

| Story | Lines | Rooms | People | Puzzles |
|---|---|---|---|---|
| `e053-snow-school` | 1667 | 26 | 9 | 8 |
| `e056-hospital-in-the-church` | 1890 | 23 | 15 | 5 |
| `e059-ice-road-sled` | 1454 | 26 | 7 | 9 |
| `e068-breadfruit-and-radio` | 1815 | 27 | 6 | 5 |
| `e072-ghost-of-the-galleon` | 1316 | 27 | 6 | 6 |

The writers used about 1.7 million tokens and the readers about 1.1 million, by the figures in `docs/work/chord-elegance/ledger.md`.

### The coverage table

| | Features |
|---|---|
| in force for authors | 200 |
| with a story and a turn | 186 |
| print nothing, by design | 12 |
| no story uses it | 1 (L95) |
| used, and nothing in play shows it | 1 (L205) |

### The tally
`docs/work/chord-elegance/tallies/coverage-stories.md` (new) counts 183 problems in the five stories, 26 of them repeats of a confirmed failure. It also lists the features that do not work and the other faults that cost a story most.

### Six features that do not work, or work in part
By the tally, each was tried by the story's writer and again by its reader. The main session read the causes in the platform's code, except for `burdened by`, which was not looked at. The summary writer read the cited code again for L95 only, and it says what the tally says.

| Feature | What happens |
|---|---|
| L95, answering in another role | in a trait, the story compiles and will not start; in a thing's own block, the role is ignored |
| L205, how a person's mind works | a profile compiles and changes nothing |
| L206, `protects` and `except to protect` | no effect; `never` works |
| L207, `honor` | no effect; `code` works |
| L208, `burdened by` | no effect; lies told with `claims` do add weight |
| L3, `template` | any name compiles, and the build ignores it with a warning; `theme` works |

### Smaller corrections
- L221 in the feature ledger now says how far acute hearing reaches.
- Two comments in `e072` and one line in `e056` were reworded to meet the text rules [reported by session, unverified].
- `e068` was published from two scratch copies: `publish-source` and `theme` work, and `template` is ignored [reported by session, unverified].
- Recording a test was tried with `dist/cli/sharpee.js`, and the automatic assertion works [reported by session, unverified].

### Checks
Run by the summary writer, 2026-12-30 09:16 CST, after the last edit to the files they cover:
- `check-story.mjs --batch coverage`: 5 passing, 0 failures.
- `coverage.mjs`: the counts above, 0 problems.
- `ledger.mjs`: 227 features (127 in force as first built, 73 changed since, 1 for the platform only, 26 removed), 0 problems.
- `node --test docs/work/chord-elegance/tools/*.test.mjs`: 129 pass, 0 fail.

## Key Decisions

### 1. A grammar file is a platform form (R54)
David answered "yes, correct L11 and take it off the list" [reported by session, unverified]. No story has to use the form, but the reduced syntax still has to carry it.

### 2. The six features are faults (R55)
David answered "Yes" to recording them as faults [reported by session, unverified]. They are filed in Phase 28 with the rest. Phase 24 has to ask him about each one, whether it is built or dropped. Nothing is built now.

## Next Phase
- **Phase 23**: "What is missing for authors who want stories of different kinds": write `docs/work/chord-elegance/examination/variant-stories.md`, a table of kinds of story with what each asks of Chord, the forms that carry it today, and what is missing. CURRENT since 2026-12-30, not started. Phase 22 is ABANDONED in the plan.
- **Tier**: Large (400 tool-call budget)
- **Entry state**: Met. Phases 10 to 21 are DONE, and the plan's header records David's answer on what "variant stories" means.
- Every cannot-be-said entry has to be placed: 180 from the first 43 stories, and 31 from these five.

## Open Items

Plan rule: no GitHub issue is filed for this work before Phase 28, so the items below without a number have none.

### Waiting on David
- Whether to take the Claude co-author line off b0da2b65a and 8c840f757. Both are pushed, and the recommendation is to leave them. Carried over.

### Short Term
- Nobody has looked at the hum, the map layers or the signal dial on a real page (L217, L224). Only the values sent to the page were read.
- Recording a test was not tried in Chord Ava.
- `e059-ice-road-sled` can be made unwinnable by crossing the ridge without the sled. It is left as it is, as in the earlier batches.
- The main session has not reproduced the "other faults that cost a story most" in the tally. They rest on the writers' and readers' reports.
- `write-tree.mjs` could not read two play scripts in the corpus ("a branch cannot fork from the opening"). Carried over; no work on it was reported this session.
- 675: Chord: win and lose do not stop the body they are written in. Ruling R53 settles it as working as meant; it stays open until Phase 28.
- 781: Chord manual Part VI: hunger has no relief, a hostile combatant never attacks, and the forms chapters 33 to 35 leave out.

### Long Term
- The memory plan stays paused while the examination goes on.

## Files Modified

**Corpus** (5 new folders, each with the story, its test tree, play script, intent, friction log and reader's report):
- `docs/work/chord-elegance/corpus/e053-snow-school/`
- `docs/work/chord-elegance/corpus/e056-hospital-in-the-church/`
- `docs/work/chord-elegance/corpus/e059-ice-road-sled/`
- `docs/work/chord-elegance/corpus/e068-breadfruit-and-radio/`
- `docs/work/chord-elegance/corpus/e072-ghost-of-the-galleon/`

**Examination** (4 files):
- `docs/work/chord-elegance/examination/coverage.md` - the new turns and the two features left
- `docs/work/chord-elegance/examination/feature-ledger.md` - the `platform` state, L11 and L221
- `docs/work/chord-elegance/examination/rulings.md` - R54 and R55
- `docs/work/chord-elegance/examination/areas/whole-story.md` - what a story that imports a grammar file does

**Tools** (4 files):
- `docs/work/chord-elegance/tools/ledger.mjs`, `docs/work/chord-elegance/tools/ledger.test.mjs` - the `platform` state and its test
- `docs/work/chord-elegance/tools/coverage.mjs`, `docs/work/chord-elegance/tools/coverage.test.mjs` - a platform form needs no story, and its test

**Records** (3 files):
- `docs/work/chord-elegance/ledger.md` - the five stories' rows
- `docs/work/chord-elegance/tallies/coverage-stories.md` - new, the tally and fault list
- `docs/work/chord-elegance/plan.md` - Phase 21 DONE, Phase 23 CURRENT

`docs/context/session-20261230-0541-every-actor-remembers.md` also shows as changed. It belongs to session a9fb16, and `git diff` shows only its activity log added at the end.

## Notes

**Session duration**: about 3 hours 10 minutes from start to this write. The event log has nothing between 06:52 and 09:15 CST.

**Approach**: one writer agent per story, then one reader agent per story, then checks by the main session.

`issues.sh list-open` returned exactly 200 issues and did not include 675, which GitHub reports as open. The list looks cut off at 200, so an issue missing from it may still be open.

---

## Session Metadata

- **Session**: 36043a
- **Status**: COMPLETE (unverified: David's two answers, R54 and R55; the trial publish of e068; the trial recording of a test; the rewording in e072 and e056)
- **Blocker** (if any): N/A
- **Blocker Category**: N/A
- **Estimated Remaining** (if incomplete): N/A
- **Rollback Safety**: safe to revert
- **Commits**: none before this write — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261230-0606-every-actor-remembers.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: the coverage table, the five premises and the tools from Phase 20 were in place.
- **Prerequisites discovered**: None

## Architectural Decisions

- None this session. R54 rests on ADR-269, which made the grammar file for the platform's own commands.

## Mutation Audit

- Files with state-changing logic modified: none. The tools read files and play stories. Nothing in `packages/` changed.
- Tests verify actual state mutations (not just events): N/A

## Test Coverage Delta

- Tests added: 2 for the tools, and a test tree for each of the five stories
- Tool tests passing: 127 before (last session's summary), 129 after (evidence: `node --test`, 129 pass, 0 fail, 2026-12-30 09:16 CST). No package tests were run by the summary writer.
- Known untested areas: L217 and L224 on a real page, and recording a test in Chord Ava.

---

**Progressive update**: session completed 2026-12-30 09:18 — Phase 21 closed: five stories written and read, the coverage table brought up to date, and six features recorded as faults

**Progressive update**: 2026-12-30, after the push of bb45ba2cb — David said "Sure" to keeping the 48 stories' compile logs in git. `docs/work/chord-elegance/.gitignore` now lets them in, and they are staged by the next commit.
