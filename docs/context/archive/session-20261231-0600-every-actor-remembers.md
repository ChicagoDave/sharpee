# Session Summary: 2026-12-31 - every-actor-remembers (started 06:00 CST)

## Goals
- Phase 27 of the plan: put what the examination of Chord found into one report, with every fault the stories met matched to what is already known.
- Put the report to David.

## Phase Context
- **Plan**: `docs/work/chord-elegance/plan.md`: examine Chord's syntax form by form and end in a proposed reduced syntax that keeps every feature.
- **Phase executed**: Phase 27, "The findings put together" (Large). DONE.
- **Tool calls used**: 88 for the session, summary writes included. The phase's budget was 400.
- **Phase outcome**: Completed under budget
- **Out-of-scope changes**:
  - out of scope: docs/work/chord-elegance/examination/probes/fd-worst/ (the probe's four files)
  - out of scope: docs/work/chord-elegance/synthesis/fault-grouping.md
  - out of scope: docs/work/chord-elegance/tools/faults.mjs
  - out of scope: docs/work/chord-elegance/tools/faults.test.mjs

## Completed

### The report
`docs/work/chord-elegance/findings.md` has four parts:
- **The syntax**: by area, what works, what does not, what is awkward and what is missing. It gives the reduced syntax in short, with its 39 changes and their rulings, and marks each figure and reduction of the first survey confirmed, changed or withdrawn.
- **The faults**: 284 of them, in order of how many stories met each and then by harm. "What to look at first" sorts the worst into six groups and names four small ones that are commonly met.
- **Memory**: 12 points for the paused memory plan.
- **Limits**: what the examination cannot see.

### The faults, grouped
`docs/work/chord-elegance/synthesis/fault-grouping.md` sorts 653 friction entries by hand into 260 faults. 24 more come from the examination's tables and probes. The pilot's logs and Batch A's are sorted entry by entry for the first time.
- 213 are marked new, 44 match an open issue or an ADR, and 27 stand near one.
- `synthesis/known-gaps.md` was refreshed first, over 407 open issues [reported by session, unverified] and 48 OPEN ADRs (counted by the summary writer from the ADR headers, 2026-12-31 07:14 CST: 48).

### A probe and a tool
- `examination/probes/fd-worst/` shows eight of the faults in one small story that the compiler calls clean.
- `tools/faults.mjs` checks that every fault entry is in one row, that the counts are right, and that the report has the same table. It cannot tell whether two entries are one fault.

### Checks
Run by the summary writer at 07:08 to 07:10 CST and again at 07:13 to 07:14 CST on 2026-12-31, with the same results. The report was last edited at 06:12, and the grouping, the known gaps and the tool before that:
- `evidence.mjs` on the report: 5 source citations, 2 probe citations, 1 probe played, 0 problems.
- `tally.mjs --all`: 48 stories, 1854 problems, 202 repeats and 1652 not. The counts by kind match the report's.
- `faults.mjs --report docs/work/chord-elegance/findings.md`: 284 faults, 260 met by a story, 653 entries placed, 213 new, 0 problems.
- `coverage.mjs`: 0 problems.
- `node --test` on the plan's tools: 140 pass, 0 fail.

## Key Decisions

### 1. The report is accepted
David was shown it in summary, with its limits, and asked whether he accepts it so that Phase 27 can close: "yes". That is not a ruling on any change or any fault. He has made no Phase 28 ruling.

## Next Phase
- **Phase 28**: "David's rulings, issues for what he says to file, and the pointer handed back": his ruling on each change of the reduced syntax and on each fault, issues for the faults he says to file, and a note for the memory plan. CURRENT since 2026-12-31, not started.
- **Tier**: Medium (250 tool-call budget)
- **Entry state**: Phase 27 is DONE, so the entry condition is met. The phase cannot go on without David's answers.
- **Closing steps**: after the flip, the plan is archived, `.current-plan` goes back to `docs/work/every-actor-remembers/plan.md`, and its `**Superseded by**` line is removed.

## Open Items

Plan rule: no GitHub issue is filed for this work before Phase 28, so the items below without a number have none.

### Waiting on David
- Phase 28: each of the 39 syntax changes is approved for building, held or rejected.
- Phase 28: each of the 284 faults is filed, added to an existing issue, dropped or held. The session suggested taking the faults in groups.
- Whether to take the Claude co-author line off b0da2b65a and 8c840f757. Both are pushed, and the recommendation is to leave them. Carried over.

### Short Term
- Closed issues were not searched, so a fault marked new may be an old one that has come back. This matters before any is filed.
- Carried over, with no work reported on them this session:
  - Told to David and not ruled on: a vehicle takes `on` or `in` by its own `carries:` line (R83).
  - Said to David and not asked: the draft has no `has no <kind>`, for whether somebody holds any thing of a kind.
  - For the plan that builds the draft: the guide's page on requirements must stop teaching `must be any` (R82), and corpus lines that ask `in` about a surface have to be rewritten (R83). The two counts of those lines differ, about 100 in 18 stories and 80 in 15.
  - Three readings from Phase 25 that David did not speak of: moving a vehicle counts as arriving; a ship can arrive on open water; the name of a value comes before a thing's other names.
  - Two readings from Phase 24 not put to David separately: a line that says only `or` still carries a block on (R66), and `is neutral toward` (R63).
  - Checks for a later Chord Ava plan, named in `paper-tests/README.md`: a case that no clause covers, topic rows on one subject whose words have drifted apart, and a reason with two parts turned round wrongly.
  - The guide page on conscience promises more than `burdened by` will do under R61, and has to change.
  - When a clause moves the player role, that turn's line speaks of the old player as somebody else. For Phase 28.
  - Nobody has looked at the hum, the map layers or the signal dial on a real page (L217, L224).
  - Recording a test was not tried in Chord Ava.
  - `write-tree.mjs` could not read two play scripts in the corpus.
- 781: Chord manual Part VI: hunger has no relief, a hostile combatant never attacks, and the forms chapters 33 to 35 leave out
- 997: Chord has no relation between things, and a trait field holds one value
- 998: Chord cannot compare or calculate with number fields, count contents, or repeat
- 1016: character: no code detects a face-act, though the Chord guide says witnesses record one
- 1063: map-editor: tsconfig.json fails under TypeScript 7 with TS5102 (baseUrl removed) and TS5090 (non-relative path). Outside this plan. The previous summary says that David was told and had not answered about it.

### Long Term
- The memory plan stays paused until Phase 28 closes. Its Phase 11 is where it resumes.
- The 61 gaps listed in `reduced-syntax.md` wait for a later plan (R56).

## Files Modified

All in `docs/work/chord-elegance/`.

**Report and grouping** (3 files):
- `findings.md` (new) - the report
- `synthesis/fault-grouping.md` (new) - every fault with the entries it rests on
- `synthesis/known-gaps.md` - refreshed

**Examination** (5 files):
- `examination/README.md` - says that the examination is complete, and where each part is
- `examination/probes/fd-worst/` (new, 4 files) - the probe

**Tools** (2 files, new):
- `tools/faults.mjs` and `tools/faults.test.mjs`

**Records** (1 file):
- `plan.md` - Phase 27 DONE with its evidence, Phase 28 CURRENT

`docs/context/session-20261231-0432-every-actor-remembers.md` is also modified in the working tree. It belongs to session 52dcc2 and was not touched here.

## Notes

**Session duration**: about 1 hour 15 minutes, 06:00 to 07:14 CST

**Approach**: the known gaps were refreshed, the entries were sorted by hand into faults and matched to them, and the report was written from the result.

**Limits**:
- Many entries were sorted from their opening lines. 57 doubtful ones were read further, and one was moved [reported by session, unverified].
- Most faults met in one story only were not reproduced by the main session.
- `evidence.mjs` over the whole examination directory reports 199 problems, all "no file" and all in `coverage.md`. Its paths are written from the corpus directory, and `coverage.mjs` is the tool that checks them. They are not broken citations.

---

## Session Metadata

- **Session**: 156de7
- **Status**: COMPLETE (unverified: the count of 407 open issues, and the second reading of 57 doubtful entries)
- **Blocker** (if any): N/A
- **Blocker Category**: N/A
- **Estimated Remaining** (if incomplete): N/A
- **Rollback Safety**: safe to revert
- **Commits**: none before this write — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261231-0600-every-actor-remembers.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Phase 26 was DONE, and the friction logs, the area reports and the draft were in place.
- **Prerequisites discovered**: None

## Architectural Decisions

- None this session. Phase 28 asks David whether the reduced syntax deserves an ADR, if he approves any of it.

## Mutation Audit

- Files with state-changing logic modified: none. The new tool reads files and prints.
- Tests verify actual state mutations (not just events): N/A

## Test Coverage Delta

- Tests added: 5, in `faults.test.mjs`
- Tests passing before: 135 (from the previous summary) → after: 140 (evidence: `node --test docs/work/chord-elegance/tools/*.test.mjs`, 140 pass, 0 fail, 2026-12-31 07:14 CST)
- Known untested areas: whether two entries in one row are the same fault, which no tool can check

---

**Progressive update**: checkpoint 2026-12-31 07:10 — Phase 27 closed: the report written and accepted, the faults grouped, and Phase 28 made current
**Progressive update**: session completed 2026-12-31 07:14 — the checks were run again with the same results, the ADR count was confirmed, and the status was set. No work was done after the checkpoint

## Activity Log (auto-captured)
```
[12:02:04] BUILD: Build passed — sed -n 852,875p docs/work/chord-elegance/plan.md; ls tsconfig.json; npx tsc --no
[12:08:17] EDIT: File changed via Bash — docs/work/chord-elegance/synthesis/fault-grouping.md
[12:08:17] EDIT: File changed via Bash — docs/work/chord-elegance/tools/faults.mjs
[12:08:17] EDIT: File changed via Bash — docs/work/chord-elegance/tools/faults.test.mjs
[12:09:11] EDIT: File changed via Bash — docs/work/chord-elegance/synthesis/known-gaps.md
[12:10:37] EDIT: File changed via Bash — docs/work/chord-elegance/findings.md
[12:11:26] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/fd-worst/fd-worst.play
[12:11:26] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/fd-worst/fd-worst.story
[12:11:26] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/fd-worst/fd-worst.tests/3ri129n3.json
[12:11:26] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/fd-worst/fd-worst.tests/manifest.json
[12:12:08] EDIT: File changed via Bash — docs/work/chord-elegance/examination/README.md
[13:08:06] EDIT: File changed via Bash — docs/work/chord-elegance/plan.md
[13:10:35] EDIT: File changed via Bash — docs/context/session-20261231-0600-every-actor-remembers.md
[13:15:54] GIT: Git operation — bash $HOME/.claude/scripts/git-commit.sh --push
```
