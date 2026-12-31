# Session Summary: 2026-12-30 - every-actor-remembers (started 10:58 CST)

## Goals
- Do Phase 24 of the plan: write the reduced syntax as a complete grammar draft with worked examples, and put it to David.

## Phase Context
- **Plan**: `docs/work/chord-elegance/plan.md`: examine Chord's syntax form by form and end in a proposed reduced syntax that keeps every feature.
- **Phase executed**: Phase 24, "The reduced syntax — a complete grammar draft with worked examples" (Large). DONE.
- **Tool calls used**: 115 / 400 when this was written, counting calls made by agents. The state file now names Phase 25, because the session had already advanced the plan.
- **Phase outcome**: Completed under budget
- **Out-of-scope changes**:
  - out of scope: docs/work/chord-elegance/examination/README.md

## Completed

### The draft
Both files are new, in `docs/work/chord-elegance/examination/reduced/`. Nothing in them is built.
- `reduced-chord.ebnf` is the whole grammar, in the notation of `packages/chord/chord.ebnf`.
- `reduced-syntax.md` is the account of it. It has 33 changes with a 4.5.0 block beside each, and three additions with none: a clock, a person who takes requests, and a thing that carries voices. It also has the first survey's scene written again, the rules from the five tables, the sizes, and the 61 gaps left for a later plan.

The draft is not a smaller grammar. What shrinks is what an author has to know.

| | 4.5.0 | Draft |
|---|---|---|
| Productions | 222 | 235 |
| Top-level blocks | 38 | 37 |
| Lines in a `create` block | 51 | 54 |
| Statements | 50 | 47 |
| Predicates | 32 | 34 |
| Lines in the first survey's scene, without blank ones | 76 | 63 |

The tool counts the draft's statements a little low, because some of them share a production with the lines of a goal.

### Checks
Run by the summary writer, 2026-12-31 01:09 CST, after the last edit to the draft at 01:03:
- `ebnf.mjs` on the draft: 235 productions, 37 blocks, 47 statements, 34 predicates, 0 problems. On `packages/chord/chord.ebnf`: 222, 38, 50, 32, and 5 problems.
- `evidence.mjs` on `reduced-syntax.md`: 39 source citations, 2 probes played, 0 problems.
- `evidence.mjs` on `rulings.md`: 3 source citations, 11 probes played, 0 problems.
- `node --test` on the tools in `docs/work/chord-elegance/tools/`: 129 pass, 0 fail.
- Every one of the 33 changes has a verdict or ruling line and at least two Chord blocks. The scene is 63 lines, and the gap table has 61 rows.

## Key Decisions

David's answers are recorded in `docs/work/chord-elegance/examination/rulings.md` [reported by session, unverified].

### 1. The six faults of R55 (R57 to R62)
- **R57**: the role words go. A trait may hold a clause that names no actor.
- **R58**: `define profile` and `cognitive-profile` go.
- **R59**: `protects` and `except to protect` go.
- **R60**: `honor before` and `define honor` go, and `honor` leaves the words of `temperament`.
- **R61**: `burdened by` stays, and the person starts burdened.
- **R62**: `template:` stays and waits for ADR-354.

### 2. Wording settled while the draft was written (R63 to R66)
- **R63**: a feeling that is not a verb takes `is`, as in `is wary of Hale`.
- **R64**: a condition asks a clock with `is at`, `is before` and `is after`.
- **R65**: the author may use turns or time in the status line, and turns or time in story logic. A clock's `reads` goes.
- **R66**: no block has an `end` line.

### 3. The draft is accepted as a whole (R67)
David answered "COMPLETE, then commit". The 33 changes were not gone through one by one.

## Next Phase
- **Phase 25**: "The reduced syntax tested on paper — four finished stories rewritten in it by hand": rewrite four finished corpus stories of different kinds whole, and record every place the draft cannot carry them. CURRENT since 2026-12-31, not started.
- **Tier**: Large (400 tool-call budget)
- **Entry state**: Phase 24 is DONE. The other entry condition is not met: David has not yet said who does the rewrites (D28, below under Waiting on David).

## Open Items

Plan rule: no GitHub issue is filed for this work before Phase 28, so the items below without a number have none.

### Waiting on David
- Who does the four rewrites of Phase 25 (D28). This is needed before the phase starts. David was asked and has not answered [reported by session, unverified]:
  - A: four agents, one story each, with only the draft to go by. Recommended, because whoever designed the syntax is then not the one testing it.
  - B: the main session.
- Whether to take the Claude co-author line off b0da2b65a and 8c840f757. Both are pushed, and the recommendation is to leave them. Carried over.

### Short Term
- Two readings in `rulings.md` are the session's own and were not put to David separately: a line that says only `or` still carries a block on (R66), and `is neutral toward` (R63).
- The guide page on conscience promises more than `burdened by` will do under R61, and has to change.
- Carried over, with no work reported on them this session:
  - When a clause moves the player role, that turn's line speaks of the old player as somebody else. For Phase 28.
  - Nobody has looked at the hum, the map layers or the signal dial on a real page (L217, L224).
  - Recording a test was not tried in Chord Ava.
  - The main session has not reproduced the "other faults that cost a story most" in `docs/work/chord-elegance/tallies/coverage-stories.md`.
  - `write-tree.mjs` could not read two play scripts in the corpus.
- 781: Chord manual Part VI: hunger has no relief, a hostile combatant never attacks, and the forms chapters 33 to 35 leave out
- 997: Chord has no relation between things, and a trait field holds one value
- 998: Chord cannot compare or calculate with number fields, count contents, or repeat
- 1016: character: no code detects a face-act, though the Chord guide says witnesses record one

### Long Term
- The memory plan stays paused while the examination goes on.
- The 61 gaps listed in `reduced-syntax.md` wait for a later plan (R56).

## Files Modified

**Examination** (4 files):
- `docs/work/chord-elegance/examination/reduced/reduced-chord.ebnf` - new, the draft grammar
- `docs/work/chord-elegance/examination/reduced/reduced-syntax.md` - new, the account of it
- `docs/work/chord-elegance/examination/rulings.md` - R57 to R67
- `docs/work/chord-elegance/examination/README.md` - a row for the new folder

**Records** (1 file):
- `docs/work/chord-elegance/plan.md` - Phase 24 DONE with its evidence, Phase 25 CURRENT

`docs/context/session-20261230-0926-every-actor-remembers.md` also shows as changed. It belongs to session 124a52, and only lines of the automatic activity log were added. It was committed in 727fd4a78, which also moved the summary of 2026-12-29 23:03 into `docs/context/archive/`.

## Notes

**Session duration**: from 10:58 CST on 2026-12-30 to about 01:10 on 2026-12-31. The event log has no entries between 14:45 and 01:06, so the time worked is not known.

**Approach**: put the open faults to David one at a time, write the grammar and then the account, and ask about wording where the draft needed it.

**Limits**: no compiler reads the draft, and its examples were checked by eye only. The ADRs its changes reverse stand until the plan that builds it.

---

## Session Metadata

- **Session**: 58cdca
- **Status**: COMPLETE (unverified: David's answers R57 to R67, which are recorded as the session reported them)
- **Blocker** (if any): N/A
- **Blocker Category**: N/A
- **Estimated Remaining** (if incomplete): N/A
- **Rollback Safety**: safe to revert
- **Commits**: 727fd4a78 (Phase 24) — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261230-1058-every-actor-remembers.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Phase 23 was DONE, and David answered each of the six faults of R55 before the draft dropped or kept it.
- **Prerequisites discovered**: Phase 25 cannot start until David answers D28.

## Architectural Decisions

- No ADR was written or changed. If the draft is built, its rulings reverse parts of recorded decisions, among them:
  - ADR-310 D4 (R58)
  - ADR-318 D4 and D5 on protecting (R59), and D7 apart from the six acts of losing face (R60)
- R66 settles what ADR-359 D10 left open.

## Mutation Audit

- Files with state-changing logic modified: none. The session changed documents only.
- Tests verify actual state mutations (not just events): N/A

## Test Coverage Delta

- No test changes this session. The tools' own suite passes 129 of 129 (run by the summary writer, 2026-12-31 01:09 CST).

---

**Progressive update**: checkpoint 2026-12-31 01:07 — Phase 24 closed: the draft grammar and its account written, R57 to R67 recorded, Phase 25 made current
**Progressive update**: session completed 2026-12-31 01:10 — terminal status set, the Phase 24 commit named, and the open question for Phase 25 (D28) recorded with its two choices
