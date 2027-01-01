# Session Summary: 2026-12-30 - every-actor-remembers (started 10:58 CST)

## Goals
- Phase 24 of the plan: write the reduced syntax as a complete grammar draft with worked examples, and put it to David.
- Phase 25: test the draft on paper, by rewriting four finished stories in it, and correct it where they show a fault.

## Phase Context
- **Plan**: `docs/work/chord-elegance/plan.md`: examine Chord's syntax form by form and end in a proposed reduced syntax that keeps every feature.
- **Phases executed**: Phase 24, "The reduced syntax — a complete grammar draft with worked examples" (Large), and Phase 25, "The reduced syntax tested on paper — four finished stories rewritten in it by hand" (Large). Both DONE.
- **Tool calls used**: 326 / 400 for the session, counting calls made by agents. The count was 115 when Phase 24 was summarized.
- **Phase outcome**: Completed under budget
- **Out-of-scope changes**:
  - Phase 24: out of scope: docs/work/chord-elegance/examination/README.md
  - Phase 25, as the main session listed them: `docs/work/chord-elegance/examination/README.md`, and in `docs/work/chord-elegance/examination/probes/pt-prints/`: `pt-prints.play`, `pt-prints.story`, `pt-prints.tests/3ri129n3.json`, `pt-prints.tests/manifest.json`

## Completed

### Phase 24: the draft
Both files are in `docs/work/chord-elegance/examination/reduced/`. Nothing in them is built.
- `reduced-chord.ebnf` is the whole grammar, in the notation of `packages/chord/chord.ebnf`.
- `reduced-syntax.md` is the account of it: each change with a 4.5.0 block beside it, the forms that have no 4.5.0 block, one scene before and after, the rules, the sizes, and the 61 gaps left for a later plan. It had 33 changes when Phase 24 closed.

### Phase 25: four stories rewritten
Four agents each rewrote one story, given only the draft and the story, in three passes. The rewrites are in `docs/work/chord-elegance/examination/paper-tests/`, each with a `notes.md`.

| Story | Kind | 4.5.0 | Draft |
|---|---|---|---|
| `e009-glasshouse-nine` | a murder mystery | 997 | 944 |
| `e020-salvage-rights` | machines on a wreck | 1,195 | 1,146 |
| `e025-mail-ship-to-tristan` | a voyage | 1,278 | 1,227 |
| `e042-elevator-inspector` | against the clock | 1,650 | 1,605 |

Non-blank lines.

- `paper-tests/README.md` lists every finding and what became of it: 92 from the first pass and 16 more rows from the second and third. None is open. Some are recorded as the price of a ruling.
- `paper-tests/intents.md` sets 175 items of the four intent files beside the lines that carry them [reported by session, unverified]. Two small things in `e020` are not carried: pushing the beacon switch without power, and the state of that switch when it is looked at. 4.5.0 does not carry them either.
- The new probe `probes/pt-prints` shows what 4.5.0 does where the draft had not said, such as a room heading printing no article.

### The draft after the corrections

| | 4.5.0 | Phase 24 | Now |
|---|---|---|---|
| Changes in the account | | 33 | 38 |
| Productions | 222 | 235 | 236 |
| Top-level blocks | 38 | 37 | 37 |
| Lines in a `create` block | 51 | 54 | 55 |
| Statements | 50 | 47 | 47 |
| Predicates | 32 | 34 | 40 |

The predicate count grew mostly by R72, because the tool counts `does not have`, `does not know` and the like one by one. The statement count is a little low, because some statements share a production with the lines of a goal.

### Checks
Run by the summary writer, 2026-12-31 04:20 CST, after the last edits to the draft (04:17) and to the paper tests (04:19):
- `ebnf.mjs` on the draft: 236 productions, 37 blocks, 47 statements, 40 predicates, 0 problems.
- `evidence.mjs` on `paper-tests/`: 6 documents, 130 source citations, 5 probe citations, 1 probe played, 0 problems.
- The last line counts of the four stories match the table.

Run by the main session at the end of the phase and not run again [reported by session, unverified]:
- `evidence.mjs` on the paper tests, the draft's account and the rulings together: 8 documents, 177 source citations, 0 problems.
- `node --test` on the plan's tools: 129 pass, 0 fail.

## Key Decisions

David's answers are recorded in `docs/work/chord-elegance/examination/rulings.md`. The main session confirms that David typed the answers to R75, R78 and R81 in this conversation: "no underscores, write it as the player types it", "yes, let answers and greetings take a while" and "yes, let a person have their own default response".

### 1. Phase 24 (R57 to R67)
- **R57**: the role words go. A trait may hold a clause that names no actor.
- **R58**: `define profile` and `cognitive-profile` go.
- **R59**: `protects` and `except to protect` go.
- **R60**: `honor before` and `define honor` go, and `honor` leaves the words of `temperament`.
- **R61**: `burdened by` stays, and the person starts burdened.
- **R62**: `template:` stays and waits for ADR-354.
- **R63**: a feeling that is not a verb takes `is`, as in `is wary of Hale`.
- **R64**: a condition asks a clock with `is at`, `is before` and `is after`.
- **R65**: the author may use turns or time in the status line, and in story logic. A clock's `reads` goes.
- **R66**: no block has an `end` line.
- **R67**: the draft is accepted as a whole. The 33 changes were not gone through one by one.

### 2. Clauses and rows (R69, R70, R76 to R78)
- **R69**: each clause states only its own reason, and clauses are read from the top.
- **R77**: a clause or row that stands beside another for the same thing always has its `while`, the last one too. David: "I don't like default definitions and I've stated this clearly". This took back the part of R69 that let a last clause stand without one, and changed R70 and R76 the same way.
- **R70, R78**: a topic row, an answer and a greeting may each take a `while`.
- **R76**: in one block, the first `after` clause that holds runs, as with `on`. Every `on every turn` clause that holds still runs.

### 3. When nothing answers (R71, R80, R81)
- **R71**: an action's default response has the heading `no answer`, and a phrase may stand under it.
- **R80**: a person asked about something no topic covers says "I don't know anything about {the topic}."
- **R81**: a person may have a default response of their own in its place.

### 4. Time (R73, R74, R79)
- **R73**: a time on a clock is the moment the clock reaches it, and a range has to be written as a range. The session had recommended the whole hour.
- **R74**: ranges are written `from 6:00am until 7:00am`. `6:00pm`, `18:00` and `1800` are all times.
- **R79**: an hour prints in the style the author used for the clock's start.

### 5. Wording and method (R68, R72, R75)
- **R68**: four agents do the rewrites, one story each. This settles D28.
- **R72**: `not` stands where English puts it, as in `does not have`.
- **R75**: no underscores in the name of an act. It is written as the player types it.

## Next Phase
- **Phase 26**: "The feature ledger walked line by line against the reduced syntax": for every feature in force, name the draft form that carries it or the ruling that drops it. CURRENT since 2026-12-31, not started. The next session starts with it.
- **Tier**: Large (400 tool-call budget)
- **Entry state**: Phase 25 is DONE, so the entry condition is met.

## Open Items

Plan rule: no GitHub issue is filed for this work before Phase 28, so the items below without a number have none.

### Waiting on David
- Whether to take the Claude co-author line off b0da2b65a and 8c840f757. Both are pushed, and the recommendation is to leave them. Carried over.

### Short Term
- Three readings were told to David in Phase 25, and David did not speak of them [reported by session, unverified]:
  - moving a vehicle counts as arriving;
  - a ship can arrive on open water;
  - the name of a value comes before a thing's other names.
- Two readings from Phase 24 were not put to David separately: a line that says only `or` still carries a block on (R66), and `is neutral toward` (R63).
- `does not trust the rower`, the R72 wording for a feeling, was not asked and is not in the draft. To be asked in Phase 26.
- Checks for a later Chord Ava plan, named in `paper-tests/README.md`: a case that no clause covers, topic rows on one subject whose words have drifted apart, and a reason with two parts turned round wrongly.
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

**Paper tests** (10 files, new), in `docs/work/chord-elegance/examination/paper-tests/`:
- `README.md` - the findings and what became of each
- `intents.md` - the intent items beside the lines that carry them
- `<id>/<id>.reduced.story` and `<id>/notes.md` for each of the four stories

**Probe** (4 files, new), in `docs/work/chord-elegance/examination/probes/pt-prints/`:
- `pt-prints.story`, `pt-prints.play` and two files in `pt-prints.tests/`

**Examination** (4 files), in `docs/work/chord-elegance/examination/`:
- `reduced/reduced-chord.ebnf` - the draft grammar, new in Phase 24 and corrected in Phase 25
- `reduced/reduced-syntax.md` - the account of it, the same
- `rulings.md` - R57 to R81
- `README.md` - rows for the new folders

**Records** (1 file):
- `docs/work/chord-elegance/plan.md` - Phases 24 and 25 DONE with their evidence, Phase 26 CURRENT

Commit 727fd4a78 also holds automatic activity-log lines in `docs/context/session-20261230-0926-every-actor-remembers.md`, which belongs to session 124a52, and moved the summary of 2026-12-29 23:03 into `docs/context/archive/`.

## Notes

**Session duration**: from 10:58 CST on 2026-12-30 to about 04:20 on 2026-12-31. The event log had no entries between 14:45 and 01:06, so the time worked is not known.

**Approach**: in Phase 25 the rewriters reported what the draft could not say or said badly. The main session put the design choices to David one at a time, and the stories were revised in two more passes after the rulings.

**Limits**: no compiler reads the draft, and none of the rewrites was played. They were checked by script and by reading. The ADRs the draft reverses stand until the plan that builds it.

**An outdated page**: a private page on claude.ai (artifact a566f841-419c-42a2-82f0-191caa8a078d) helped David decide R69. It still shows the last clause of choice B without a `while`, which R77 later ruled out.

---

## Session Metadata

- **Session**: 58cdca
- **Status**: COMPLETE (unverified: the last run of the 129 tool tests, the combined `evidence.mjs` run over 8 documents, and the match of the 175 intent items)
- **Blocker** (if any): N/A
- **Blocker Category**: N/A
- **Estimated Remaining** (if incomplete): N/A
- **Rollback Safety**: safe to revert
- **Commits**: 727fd4a78 (Phase 24), 23e5cd2bc (its session record) — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261230-1058-every-actor-remembers.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Phase 23 was DONE and the six faults of R55 were answered before the draft was written. D28 was answered (R68) before the rewrites began.
- **Prerequisites discovered**: None

## Architectural Decisions

- No ADR was written or changed. If the draft is built, its rulings reverse parts of recorded decisions, among them:
  - ADR-310 D4 (R58)
  - ADR-318 D4 and D5 on protecting (R59), and D7 apart from the six acts of losing face (R60)
  - ADR-239 D5, on the plain clause that answers when no topic does (R80)
- R66 settles what ADR-359 D10 left open.

## Mutation Audit

- Files with state-changing logic modified: none. The session changed documents, draft stories and one probe.
- Tests verify actual state mutations (not just events): N/A

## Test Coverage Delta

- No tests were added to the plan's tools. Their suite passes 129 of 129 [reported by session, unverified]; the summary writer last ran it at 01:09 CST on 2026-12-31, with the same result.

---

**Progressive update**: checkpoint 2026-12-31 01:07 — Phase 24 closed: the draft grammar and its account written, R57 to R67 recorded, Phase 25 made current
**Progressive update**: session completed 2026-12-31 01:10 — terminal status set, the Phase 24 commit named, and the open question for Phase 25 (D28) recorded with its two choices
**Progressive update**: checkpoint 2026-12-31 04:20 — the session went on after its terminal write: Phase 25 closed with four stories rewritten, R68 to R81 recorded, the draft corrected, and Phase 26 made current
**Progressive update**: session completed 2026-12-31 04:22 — terminal status set, the source of R75, R78 and R81 confirmed, and the `does not trust` question placed in Phase 26

## Activity Log (auto-captured)
```
[17:02:52] BUILD: Build passed — find . -maxdepth 3 -name tsconfig.json -not -path '*/node_modules/*' | head -5; 
[17:04:30] EDIT: File changed via Bash — docs/work/chord-elegance/examination/rulings.md
[20:08:24] EDIT: File changed via Bash — docs/work/chord-elegance/examination/reduced/reduced-chord.ebnf
[20:44:08] BUILD: Build passed — cat > /private/tmp/claude-501/s/181657432453/scratchpad/account.py <<'E'
import 
[20:44:22] EDIT: File changed via Bash — docs/work/chord-elegance/examination/reduced/reduced-syntax.md
[20:45:01] EDIT: File changed via Bash — docs/work/chord-elegance/examination/README.md
[07:06:18] EDIT: File changed via Bash — docs/work/chord-elegance/plan.md
[07:07:55] EDIT: File written — docs/context/session-20261230-1058-every-actor-remembers.md
[07:07:55] EDIT: File changed via Bash — docs/context/session-20261230-1058-every-actor-remembers.md
[07:08:32] EDIT: File edited — docs/context/session-20261230-1058-every-actor-remembers.md
[07:08:32] EDIT: File written — .commit-files
[07:08:33] EDIT: File written — .commit-msg
[07:08:34] GIT: Git operation — bash /Users/david/.claude/scripts/git-commit.sh
[07:10:04] EDIT: File changed via Bash — docs/context/session-20261230-1058-every-actor-remembers.md
[07:10:34] EDIT: File written — .commit-files
[07:10:34] EDIT: File written — .commit-msg
[07:10:38] GIT: Git operation — bash /Users/david/.claude/scripts/git-commit.sh --push
[07:14:42] EDIT: File changed via Bash — docs/work/chord-elegance/examination/rulings.md
[07:18:03] EDIT: File changed via Bash — docs/work/chord-elegance/examination/paper-tests/e009-glasshouse-nine/e009-glasshouse-nine.reduced.story
[07:18:36] EDIT: File changed via Bash — docs/work/chord-elegance/examination/paper-tests/e020-salvage-rights/e020-salvage-rights.reduced.story
[07:19:05] BUILD: Build passed — mkdir -p /Users/david/repos/sharpee/docs/work/chord-elegance/examination/paper-t
[07:19:05] EDIT: File changed via Bash — docs/work/chord-elegance/examination/paper-tests/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.reduced.story
[07:19:10] EDIT: File changed via Bash — docs/work/chord-elegance/examination/paper-tests/e009-glasshouse-nine/notes.md
[07:20:00] EDIT: File changed via Bash — docs/work/chord-elegance/examination/paper-tests/e042-elevator-inspector/e042-elevator-inspector.reduced.story
[07:20:03] EDIT: File changed via Bash — docs/work/chord-elegance/examination/paper-tests/e020-salvage-rights/notes.md
[07:20:29] EDIT: File changed via Bash — docs/work/chord-elegance/examination/paper-tests/e025-mail-ship-to-tristan/notes.md
[07:21:19] EDIT: File changed via Bash — docs/work/chord-elegance/examination/paper-tests/e042-elevator-inspector/notes.md
[07:52:07] EDIT: File changed via Bash — docs/work/chord-elegance/examination/reduced/reduced-chord.ebnf
[07:52:07] EDIT: File changed via Bash — docs/work/chord-elegance/examination/reduced/reduced-syntax.md
[07:54:04] BUILD: Build passed — cd /Users/david/repos/sharpee/docs/work/chord-elegance && python3 - <<'E'
import
[07:55:17] EDIT: File changed via Bash — docs/work/chord-elegance/examination/paper-tests/README.md
[08:26:09] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/pt-prints/pt-prints.play
[08:26:09] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/pt-prints/pt-prints.story
[08:26:09] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/pt-prints/pt-prints.tests/3ri129n3.json
[08:26:09] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/pt-prints/pt-prints.tests/manifest.json
[08:28:18] BUILD: Build passed — cd /private/tmp/claude-501/s/181657432453/scratchpad
T=/Users/david/repos/sharpe
[09:49:53] BUILD: Build passed — python3 - <<'E'
import re,glob
p='examination/rulings.md'; s=open(p).read()
new=
[10:19:32] EDIT: File changed via Bash — docs/work/chord-elegance/examination/paper-tests/intents.md
[10:20:05] EDIT: File changed via Bash — docs/work/chord-elegance/examination/README.md
[10:20:14] EDIT: File changed via Bash — docs/work/chord-elegance/plan.md
[10:22:12] EDIT: File changed via Bash — docs/context/session-20261230-1058-every-actor-remembers.md
[10:23:36] GIT: Git operation — { printf '%s\n' docs/context/session-20261230-1058-every-actor-remembers.md docs
```
