# Session Summary: 2026-12-31 - every-actor-remembers (started 04:32 CST)

## Goals
- Phase 26 of the plan: go through every feature in force in the ledger, and name the form of the reduced syntax draft that carries it or the ruling that drops it.
- Put the walk and the corrected draft to David.

## Phase Context
- **Plan**: `docs/work/chord-elegance/plan.md`: examine Chord's syntax form by form and end in a proposed reduced syntax that keeps every feature.
- **Phase executed**: Phase 26, "The feature ledger walked line by line against the reduced syntax" (Large). DONE.
- **Tool calls used**: 70 / 400 at this write
- **Phase outcome**: Completed under budget
- **Out-of-scope changes**:
  - out of scope: docs/work/chord-elegance/examination/README.md
  - out of scope: docs/work/chord-elegance/tools/draft-parse.mjs
  - out of scope: docs/work/chord-elegance/tools/draft-parse.test.mjs

## Completed

### The walk
`docs/work/chord-elegance/examination/reduced/ledger-walk.md` has a row for each of the 201 features in force. A carried row names the grammar forms, what an author writes differently, where the feature is shown today, and an example in the draft.
- 200 features are carried. One is dropped: how a person's mind works (L205, R58).
- Three of the 200 lost a part by a ruling: whom a person protects (L206, R59), honor (L207, R60), and asking whether one thing fits a named condition (L128, R82).

### Corrections to the draft
- Three forms that 4.5.0 reads had been left out by mistake and are back: `deadly: <phrase>` as a line of a room (L66), scenery in a list of rooms joined with `and` (L34), and `&` in a name (L30).
- `is on` for a surface (R83) and `does not <feeling>` (R84) are new.
- `reduced-syntax.md` has a 39th change, for `is on`, and new counts: 56 lines in a `create` block (was 55) and 42 predicates (was 40). The grammar still has 236 productions, 37 top-level blocks and 47 statements.

### A tool that reads the draft
`docs/work/chord-elegance/tools/draft-parse.mjs` reads Chord text with the draft grammar, so the examples are now checked by a program as well as by eye. It does not check the depth of an indent, or that a name names anything. It also does not check which kind of thing a name is, so it cannot tell a wrong `in` or `on` under R83.

### Checks
Run by the summary writer, 2026-12-31 05:44 CST. The walk, the draft and the rulings were last edited at 05:38, and the tools and their tests by 05:22:
- `ledger.mjs --walk`: 227 features, 26 of them removed, 0 problems.
- `draft-parse.mjs`: 200 examples of the walk, and 522 blocks of the four paper tests (128, 124, 142 and 128), 0 problems.
- `ebnf.mjs` on the draft: 236 productions, 42 predicates, 0 problems.
- `evidence.mjs`: 10 documents, 379 source citations, 12 probes played, 0 problems.
- `coverage.mjs`: 0 problems.
- `node --test` on the plan's tools: 135 pass, 0 fail.

## Key Decisions

David's answers are in `docs/work/chord-elegance/examination/rulings.md`. David typed each of them in this conversation, as the main session confirms.

### 1. Whether one thing fits a named condition (R82)
The author writes the condition out, as in `while the player has not examined its lesson`. `must be any` has no replacement. `define condition` stays, and so do `any`, `no` and `each` with a condition's name. The session had recommended `while it is not a taught-sign` at first, and writing it out in the end. David: "yes, write the condition out, record it".

### 2. Whether a thing is on a surface (R83)
A thing is asked about with the word it is placed with: `is on` for a surface, and `is in` for a room, a region or a container. Neither works for the other. David answered "b"; the session had recommended A, which kept `is in` working for surfaces too.

### 3. `does not` with a feeling (R84)
`does not` works with `despise`, `hate`, `dislike`, `like` and `trust`. `does not trust` holds when there is no trust at any strength. David: "yes, let does not work with feelings too". This settles the `does not trust` item of the previous summary.

### 4. The walk and the corrected draft are accepted
David: "yes".

## Next Phase
- **Phase 27**: "The findings put together": one report, `docs/work/chord-elegance/findings.md`, of what the examination found about the syntax and of the faults the stories met, each matched to what is already known. `synthesis/known-gaps.md` is refreshed first. CURRENT since 2026-12-31, not started.
- **Tier**: Large (400 tool-call budget)
- **Entry state**: Phase 26 is DONE, so the entry condition is met.

## Open Items

Plan rule: no GitHub issue is filed for this work before Phase 28, so the items below without a number have none.

### Waiting on David
- Whether to take the Claude co-author line off b0da2b65a and 8c840f757. Both are pushed, and the recommendation is to leave them. Carried over.

### Short Term
- Told to David and not ruled on: a vehicle takes `on` or `in` by its own `carries:` line (R83).
- Said to David and not asked: the draft has no `has no <kind>`, for whether somebody holds any thing of a kind.
- The four paper tests needed no edit for R83. A search by the main session for `is in` said of anything their files create as a supporter found none, and a second search by the summary writer at 05:58 CST agreed. No tool kept in the repository checks this.
- For the plan that builds the draft:
  - The guide's page on requirements must stop teaching `must be any` (R82).
  - About 100 lines in 18 corpus stories ask `in` about a surface, and a tool would rewrite them (R83) [reported by session, unverified]. A rougher search by the summary writer, which did not follow other names for a thing, found 80 lines in 15 stories.
- Carried over, with no work reported on them this session:
  - Three readings from Phase 25 that David did not speak of: moving a vehicle counts as arriving; a ship can arrive on open water; the name of a value comes before a thing's other names.
  - Two readings from Phase 24 not put to David separately: a line that says only `or` still carries a block on (R66), and `is neutral toward` (R63).
  - Checks for a later Chord Ava plan, named in `paper-tests/README.md`: a case that no clause covers, topic rows on one subject whose words have drifted apart, and a reason with two parts turned round wrongly.
  - The guide page on conscience promises more than `burdened by` will do under R61, and has to change.
  - When a clause moves the player role, that turn's line speaks of the old player as somebody else. For Phase 28.
  - Nobody has looked at the hum, the map layers or the signal dial on a real page (L217, L224).
  - Recording a test was not tried in Chord Ava.
  - The main session has not reproduced the "other faults that cost a story most" in `docs/work/chord-elegance/tallies/coverage-stories.md`.
  - `write-tree.mjs` could not read two play scripts in the corpus.
- 781: Chord manual Part VI: hunger has no relief, a hostile combatant never attacks, and the forms chapters 33 to 35 leave out
- 997: Chord has no relation between things, and a trait field holds one value
- 998: Chord cannot compare or calculate with number fields, count contents, or repeat
- 1016: character: no code detects a face-act, though the Chord guide says witnesses record one
- 1063 (filed by the summary writer; David was told and has not answered about it): map-editor: tsconfig.json fails under TypeScript 7 with TS5102 (baseUrl removed) and TS5090 (non-relative path). Outside this plan; found by the session-start audit and seen again by the summary writer.

### Long Term
- The memory plan stays paused while the examination goes on.
- The 61 gaps listed in `reduced-syntax.md` wait for a later plan (R56).

## Files Modified

**Examination** (5 files), in `docs/work/chord-elegance/examination/`:
- `reduced/ledger-walk.md` (new) - the walk
- `reduced/reduced-chord.ebnf` - the three forms put back, `is on`, and `does not` with a feeling
- `reduced/reduced-syntax.md` - change 39 and the new counts
- `rulings.md` - R82, R83 and R84
- `README.md` - rows for the walk and the new tool

**Tools** (2 files, new), in `docs/work/chord-elegance/tools/`:
- `draft-parse.mjs` and `draft-parse.test.mjs`

**Records** (1 file):
- `docs/work/chord-elegance/plan.md` - Phase 26 DONE with its evidence, Phase 27 CURRENT

`docs/context/session-20261230-1058-every-actor-remembers.md` is also modified in the working tree. It belongs to session 58cdca and was not touched here.

## Notes

**Session duration**: about 1.5 hours, 04:32 to 05:58 CST

**Approach**: each feature was matched to a form and given an example, and the examples were read with the draft grammar. The two grammars were also compared production by production, which is how the lost part of L128 was found.

**Limits**: nothing was played, because no compiler reads the draft. That a line would do in play what it does today is a claim of the draft.

---

## Session Metadata

- **Session**: 52dcc2
- **Status**: COMPLETE (unverified: the count of about 100 corpus lines that ask `in` about a surface)
- **Blocker** (if any): N/A
- **Blocker Category**: N/A
- **Estimated Remaining** (if incomplete): N/A
- **Rollback Safety**: safe to revert
- **Commits**: none before this write — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261231-0432-every-actor-remembers.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Phase 25 was DONE, and the feature ledger and the coverage table were in place.
- **Prerequisites discovered**: a way to read the draft with a program, which `draft-parse.mjs` now gives.

## Architectural Decisions

- No ADR was written or changed. R82 to R84 are recorded in `rulings.md`, and nothing in them is built.

## Mutation Audit

- Files with state-changing logic modified: none. The new tool reads files and prints.
- Tests verify actual state mutations (not just events): N/A

## Test Coverage Delta

- Tests added: 6, in `draft-parse.test.mjs`
- Tests passing before: 129 (135 less the 6 added) → after: 135 (evidence: `node --test docs/work/chord-elegance/tools/*.test.mjs`, 135 pass, 0 fail, 2026-12-31 05:44 CST)
- Known untested areas: indent depth, and whether names name anything, which the tool does not check

---

**Progressive update**: checkpoint 2026-12-31 05:45 — Phase 26 closed: the ledger walked, the draft corrected, R82 to R84 recorded, and Phase 27 made current
**Progressive update**: session completed 2026-12-31 05:58 — terminal status set, the source of David's answers confirmed, and the paper tests searched for `is in` said of a surface

## Activity Log (auto-captured)
```
[10:33:07] BUILD: Build passed — grep -nE '^\*\*Plan Status|CURRENT|^### Phase 26|^## Phase 26' docs/work/chord-e
[10:33:10] BUILD: Build passed — head -30 tsconfig.json; npx tsc --noEmit 2>&1 | tail -20
[10:33:24] BUILD: Build failed — cat > /private/tmp/claude-501/s/471717502747/scratchpad/tsc-all.sh <<'EOF'
cd /U
[10:36:43] EDIT: File written — docs/work/chord-elegance/tools/draft-parse.mjs
[10:36:46] EDIT: File changed via Bash — docs/work/chord-elegance/tools/draft-parse.mjs
[10:37:37] EDIT: File changed via Bash — docs/work/chord-elegance/examination/reduced/reduced-chord.ebnf
[10:39:48] BUILD: Build failed — cat > /private/tmp/claude-501/s/471717502747/scratchpad/walk1.src <<'E'
@L1 | st
[10:40:09] EDIT: File changed via Bash — docs/work/chord-elegance/examination/reduced/ledger-walk.md
[10:41:36] EDIT: File changed via Bash — docs/work/chord-elegance/examination/README.md
[10:41:36] EDIT: File changed via Bash — docs/work/chord-elegance/examination/reduced/reduced-syntax.md
[10:41:36] EDIT: File changed via Bash — docs/work/chord-elegance/tools/draft-parse.test.mjs
[10:55:02] EDIT: File changed via Bash — docs/work/chord-elegance/examination/rulings.md
[11:42:59] EDIT: File changed via Bash — docs/work/chord-elegance/plan.md
[11:44:39] BUILD: Build passed — cd /Users/david/repos/sharpee; cat packages/map-editor/tsconfig.json; git log --
[11:45:15] EDIT: File changed via Bash — docs/context/session-20261231-0432-every-actor-remembers.md
[11:59:23] EDIT: File written — .commit-files
[11:59:23] EDIT: File written — .commit-msg
[11:59:27] GIT: Git operation — bash /Users/david/.claude/scripts/git-commit.sh --push
```
