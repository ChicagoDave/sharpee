# Session Summary: 2026-12-29 - every-actor-remembers (started 10:24 CST)

## Goals
- Phase 9 of the Chord elegance plan: find out when a condition is read, how a name is matched, and what arrives when a value is passed.

## Phase Context
- **Plan**: `docs/work/chord-elegance/plan.md`: examine Chord's syntax form by form and end in a proposed reduced syntax that keeps every feature.
- **Phase executed**: Phase 9, "The rules that cut across areas, part two — where a condition is written and when it is read, where a name is written and how it is matched, and how a value is passed" (Large). DONE.
- **Tool calls used**: 66 / 400 when this summary was written
- **Phase outcome**: Completed under budget

## Completed

### Three more tables
`tools/matrix.mjs` now takes `--set conditions`, `--set names` and `--set values`. Each writes small stories, plays them at seed 42 and records what happened. Every pair has an outcome, and every pair that does not do what its words say has a cause.

| Document in `examination/rules/` | Tried | Pairs | Not what the words say |
|---|---|---|---|
| `conditions.md` | 59 places, 4 moments | 142 | 14 |
| `names.md` | 37 places, 11 shapes of name | 406 | 47 |
| `values.md` | 20 ways, 11 values | 206 | 97 |

All three sets were run again for this summary (2026-12-29 10:42): the same counts, exit 0, and identical files.

### What they show
Each document ends with its rules (10, 9 and 9), the guide's words where they differ, and what was not tried. The main ones:
- **Conditions**: in an `on` clause, `refuse when` and `must` are asked before the act, and a `when` in the body is asked after it (K49). A condition about something that changed on an earlier turn is read afresh in 52 of the 55 places the compiler accepts.
- **Names**: in five places a name with no article cannot be written as it is: `in` and `on` in a `create` block, the other noun of a clause head after the verb, a `must` line, and a machine's trigger. `starts in`, exits and `move … to` take it.
- **Values**: `phrase` joins two values with a second `with`, and `emit` and a trait's settings join them with `and`. Each fails in the other's place.

### Faults with no friction entry found
- `while` on an `after` head is read before the act on a thing, and after it on a room.
- A topic row that names a room never answers.
- A trait field's type is never checked: all 40 pairs with a value of the wrong type compiled.
- `refuse … with` prints nothing once the text uses the value.
- A counter that is passed is read after the body has run, so a later `raise` changes what is printed.
- Smaller ones: a machine's trigger reads a name with no article as a condition; a hyphen in a `create` line has to be typed by the player; `{number:…}` prints nothing for a value that is no number; a second `with` on `emit` or a trait's settings is not taken, and in two of the five places tried that shows only in play; `raise` and `change` drop what follows their first value.

## Key Decisions

### 1. The three sets have modules of their own
They are in `matrix-conditions.mjs`, `matrix-names.mjs` and `matrix-values.mjs`, with the table writing they share in `matrix-sheet.mjs`. Their tests are in `matrix-sets.test.mjs`. The plan's deliverable put the fixtures in `matrix.test.mjs`; the phase's Files line was extended to name the new files, and its Demonstrated line says where the tests are.

## Next Phase
- **Phase 10**: "Things and names — creating things, naming them, and putting them somewhere". CURRENT, and not started when this was written. It is the first area report.
- **Tier**: Large (400 tool-call budget)
- **Entry state**: met. Phases 6 to 9 are DONE.
- **Start from**: `rules/names.md`. It leaves two things to Phase 10: two things that share a word, and the lists of names and `wears` and `carries`, which it divides among Phases 10, 16 and 18.
- **To close it**: the report `examination/areas/things-and-names.md` has to have been seen by David.

David was told the results of the three tables, and answered "commit, then start Phase 10". He did not comment on the tables.

**Waiting on David**:
1. Should about twelve more stories be written before the reduced syntax is drafted (D27)?
2. Should Phase 11 of the paused plan, `docs/work/every-actor-remembers/plan.md`, be finished before the examination goes on (D20)?

## Open Items

### Short Term
- None filed. The plan files no GitHub issue before Phase 28, and then only what David says to file. The faults above are in the three documents and in `examination/matrix/*-causes.json` until then.

### Long Term
- None filed. Two issues already open are about faults this phase met again: 769 (a `while` on `define phrase` is ignored by a `phrase` statement) and 771 (trait fields). Issue 771 already records two of the faults listed above: a passed value read when the text is printed, and a second `with` on a trait line that is lost. The names and values documents now cite issues 771 and 242 (changed after this summary was written); the faults are new to the friction entries only. Its account of the second `with`, dropped without a word, differs from `values.md`, which has it refused or failing in play.

## Files Modified

All under `docs/work/chord-elegance/`:
- `tools/matrix.mjs` - the three new sets
- `tools/matrix-sheet.mjs`, `tools/matrix-conditions.mjs`, `tools/matrix-names.mjs`, `tools/matrix-values.mjs` - new
- `tools/matrix-sets.test.mjs` - new, 9 tests
- `tools/fixtures/examination/` - new: `matrix-conditions.txt`, `matrix-names.txt`, `matrix-values.txt`
- `examination/matrix/` - new for each set: templates (`.txt`), `-base.story`, `-causes.json`, `-results.json`
- `examination/rules/` - new: `conditions.md`, `names.md`, `values.md`
- `examination/README.md` - the new tables and commands
- `plan.md` - Phase 9 DONE, Phase 10 CURRENT

Also in the working tree: `docs/context/session-20261229-0937-every-actor-remembers.md`, the last session's summary, to which the session-end hook added its activity log.

## Notes

**Not run**: the platform's test suites. Nothing in `packages/` or `website/` changed.

**Limit of the search for "new"**: a fault is marked new when no friction entry was found that logs it. Another may describe it in other words.

**Session duration**: about 20 minutes to this checkpoint

**Approach**: templates and a tool first, with fixtures it must report as faulty; then the tables; then the rules, written by hand from the tables.

---

## Session Metadata

- **Session**: e84ed0
- **Status**: IN-FLIGHT
- **Blocker**: N/A
- **Blocker Category**: N/A
- **Estimated Remaining**: N/A
- **Rollback Safety**: safe to revert
- **Commits**: none before this write — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261229-1024-every-actor-remembers.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Phase 8's `tools/matrix.mjs`, and the K-numbers and friction entries the causes are matched to
- **Prerequisites discovered**: None

## Architectural Decisions

- None this session

## Mutation Audit

- Files with state-changing logic modified: `tools/matrix.mjs` and `tools/matrix-sheet.mjs`, which write the results files and the tables
- Tests verify actual state mutations (not just events): NO, in part. `matrix-sets.test.mjs` tests that `writeSheet` writes a file and keeps its hand-written part (it calls `writeSheet` twice on one file; passed 2026-12-29 10:42). No test covers the `--set` runs that write the results files.
- If NO: a test that a `--set` run writes its results file

## Test Coverage Delta

- Tests added: 9 (counted in `matrix-sets.test.mjs`)
- Tests passing before: 109 (118 less the 9 added) → after: 118 (evidence: `node --test docs/work/chord-elegance/tools/*.test.mjs`, 118 pass, 0 fail, 2026-12-29 10:42, after the last change to the tools at 10:39)
- Citations: `evidence.mjs` on `examination/rules`, 5 documents, 95 citations, 0 problems, 2026-12-29 10:42
- Known untested areas: the writing of results files by the `--set` runs

---

**Progressive update**: checkpoint 2026-12-29 10:43 — first write; Phase 9 done, Phase 10 not started
