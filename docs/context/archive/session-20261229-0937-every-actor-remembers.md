# Session Summary: 2026-12-29 - every-actor-remembers (started 09:37 CST)

## Goals
- Close Phase 6 of the Chord elegance plan, once David had looked at the feature ledger.
- Phase 7: put every form of Chord in one area, count how much each is used, and sort every friction entry.
- Phase 8: try every statement in every kind of body, and find out how every block ends.

## Phase Context
- **Plan**: `docs/work/chord-elegance/plan.md`: examine Chord's syntax form by form and end in a proposed reduced syntax that keeps every feature.
- **Phase executed**: Phase 8, "The rules that cut across areas, part one — which statement works in which body, and how every block ends" (Large). DONE. Phases 6 and 7 were also closed this session.
- **Tool calls used**: 142 / 400 when this summary was written, for all three phases
- **Phase outcome**: Completed under budget
- **Out-of-scope changes**, as passed on by the main session:
  - Phase 7's flip: `docs/work/chord-elegance/README.md` (an earlier commit's change) and `docs/work/chord-elegance/tools/story-lines.mjs`
  - Phase 8's flip: `docs/work/chord-elegance/examination/README.md`, which lists the new tables and commands

## Completed

### Phase 6 closed
- David: "the ledger is fine, close Phase 6 and start Phase 7". Recorded as R2 in `examination/rulings.md`.

### Phase 7: the map of forms and the census
- `examination/forms.json` puts the grammar's 222 productions (8 of them plumbing) into 212 forms in 10 areas. All 1955 friction entries fall in an area; 130 were placed by hand, each with a reason. `forms.mjs --check` reports 0 problems (rerun for this summary, 2026-12-29 10:21).
- `examination/census.md` counts each form in the 43 corpus stories and in the repository's 34 stories. 29 forms are listed as hardly tried; each is to get a probe story in its area's phase.
- The first survey's counts were worked out again. The largest correction: a trait that speaks with a thing's own words is on 184 lines in 23 stories, not 700 lines in all 43.
- New tools: `forms.mjs` checks the map and writes the census, `evidence.mjs` checks every probe, quote and `path:line` a document cites, and `story-lines.mjs` separates a story's code from its prose.

### `auto-assertion:` added to the ledger
- The compiler reads this header field (`packages/chord/src/parser.ts:1165`), and the grammar file does not have it. David: "yes, add auto-assertion, commit, and start Phase 8". It is L226, recorded as R3.
- The ledger has 226 features: 127 in force as first built, 73 in force and changed since, 26 removed. All 185 rows of the grammar log are accounted for, with 0 problems (`ledger.mjs`, rerun for this summary, 2026-12-29 10:21).

### Phase 8: every statement in every body
- `tools/matrix.mjs` writes a small story for each pair of body and statement, compiles it, plays it at seed 42, and records what happened. Its templates and results are in `examination/matrix/`.
- `examination/rules/statements-by-body.md` has the table: 41 bodies by 59 statements, 2,419 pairs. 320 were refused, 1,835 ran, 10 ran in part, 208 were silent and 46 failed.
- The 264 pairs that ran in part, were silent or failed each have a cause in `causes.json`. 118 of them come from 12 causes no corpus story had met. (Counted from `results.json` and `causes.json` for this summary, 2026-12-29 10:21.)
- 12 rules are written below the table. Among them:
  - A refusal works in an `on` clause, an action's body and a topic row. In 57 other pairs the compiler accepts it and the body carries on.
  - `change mood` and `change feeling` work only where the body belongs to a person.
  - `first time` is accepted and never runs in a story action, its topic row, a timer, a machine and a greeting's `on leaving`.
  - A machine hears an event only from what the player's command sets off.

### Phase 8: how every block ends
- `examination/rules/block-endings.md` covers 77 blocks, 41 with an end line and 36 without. Each was compiled with its ending changed. Every change built the same story or was refused; none built a different one (rerun for this summary, 2026-12-29 10:22, with an identical file).
- 6 rules are written below its tables. The main one: which kind of ending a block has cannot be worked out from the block, so an author has to learn it for each.

## Key Decisions

### 1. Forms the grammar file leaves out are examined too
They are in `forms.json` with an `outside` note, and `census.md` lists them in its last section: `publish-source:`, `auto-assertion:`, a room's `deadly:` line, `cognitive-profile` and the intensity words, the `claims` tag on a phrase, and brackets in prose.

### 2. A silent result was checked before it was recorded as a finding
The first Phase 8 table held "silent" cells that were wrong because the templates could not show the effect: sounds and pictures seen only through a machine, a goat that wandered back, a jar already in the room, and a greeting's `on leaving` set off the wrong way. The templates were corrected, and the table was made again.

### 3. A failed first test run stopped the work
In Phase 7 the first run of the two new suites had 4 failures, because the new fixture document cited two wrong line numbers. David was asked, and answered "yes, fix the line numbers and carry on with Phase 7".

## Next Phase
- **Phase 9**: "The rules that cut across areas, part two — where a condition is written and when it is read, where a name is written and how it is matched, and how a value is passed". It is CURRENT, and no work on it has been done.
- **Tier**: Large (400 tool-call budget)
- **Entry state**: met. Phase 8 is DONE, so `tools/matrix.mjs` exists.
- **First step**: templates for the conditions set in `examination/matrix/`, and `--set conditions` in `tools/matrix.mjs`. A new session is recommended.

**Waiting on David**:
1. Should about twelve more stories be written before the reduced syntax is drafted (D27)?
2. Should Phase 11 of the paused plan, `docs/work/every-actor-remembers/plan.md`, be finished before the examination goes on (D20)?

He has been told of the Phase 7 census and the Phase 8 tables, and has not commented on them.

## Open Items

### Short Term
- None filed. The plan files no GitHub issue before Phase 28, and then only what David says to file. The faults Phase 8 found are in `examination/rules/statements-by-body.md` until then.

### Long Term
- None filed. Two issues already open are about faults this session met again: 774 (the grammar file and the compiler disagree) and 926 (`first time` in a story action never runs).

## Files Modified

**Landed in 26e916f4d, under `docs/work/chord-elegance/`** (Phases 6 and 7):
- `examination/forms.json`, `examination/census.md` - new
- `examination/README.md`, `examination/feature-ledger.md`, `examination/rulings.md`, `plan.md`
- `tools/forms.mjs`, `tools/evidence.mjs`, `tools/story-lines.mjs`, `tools/forms.test.mjs`, `tools/evidence.test.mjs` - new
- `tools/ebnf.mjs` - `partsOf`, and `alternatives` exported
- `tools/fixtures/examination/` - six fixtures

**In the next commit, under `docs/work/chord-elegance/`** (Phase 8):
- `tools/matrix.mjs`, `tools/matrix.test.mjs` - new
- `tools/fixtures/examination/` - new: `matrix-base.story`, `matrix-bodies.txt`, `matrix-statements.txt`, `matrix-endings.txt`
- `examination/matrix/` - new: `base.story`, `bodies.txt`, `statements.txt`, `endings.txt`, `causes.json`, `results.json`
- `examination/rules/` - new: `statements-by-body.md`, `block-endings.md`
- `examination/README.md` - the new tables and commands
- `plan.md` - Phase 8 DONE, Phase 9 CURRENT

## Notes

**Not run**: the platform's test suites. Nothing in `packages/` or `website/` changed.

**Not rerun for this summary**: the full play of all 2,419 pairs, which takes about 100 seconds. Its results were saved at 10:19, after the last change to the tool, the templates and the causes, and the table drawn from them again is identical.

**Limits of the Phase 8 table**: each pair was tried with one wording. `on silence` in an exchange never ran, so its 58 pairs say nothing about the statements.

**Session duration**: about 50 minutes

**Approach**: each phase built a tool with fixtures it must fail on, used it to produce the table, and then wrote the rules from the table.

---

## Session Metadata

- **Session**: ca71f5
- **Status**: COMPLETE
- **Blocker**: N/A
- **Blocker Category**: N/A
- **Estimated Remaining**: N/A
- **Rollback Safety**: safe to revert
- **Commits**: 26e916f4d (Phases 6 and 7) — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261229-0937-every-actor-remembers.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: David's look at the ledger, which Phase 6 needed to close
- **Prerequisites discovered**: None

## Architectural Decisions

- None this session. `block-endings.md` reads ADR-359's D10 against what the compiler does, and leaves its open question (one rule for endings, and which) to David.

## Mutation Audit

- Files with state-changing logic modified: `tools/forms.mjs` (`--census` writes `census.md`) and `tools/matrix.mjs` (writes its two tables and `results.json`)
- Tests verify actual state mutations (not just events): NO
- Assertions needed: a test that runs `forms.mjs --census`, and one that runs `matrix.mjs`, each checking the file written

## Test Coverage Delta

- Tests added: 47 (32 in Phase 7, 15 in Phase 8)
- Tests passing before: 62 → after: 109 (evidence: `node --test docs/work/chord-elegance/tools/*.test.mjs`, 109 pass, 0 fail, 2026-12-29 10:21, after the last tool edit at 10:17; the 62 is from the previous session's summary)
- Known untested areas: the files the two tools write, whether each hand-placed friction entry is in the right area, and whether each cause in `causes.json` is the true one

---

**Progressive update**: checkpoint 2026-12-29 10:04 — first write; Phases 6 and 7 closed, `auto-assertion:` added to the ledger, Phase 8 not yet started
**Progressive update**: session completed 2026-12-29 10:23 — Phase 8 added: the statement table, the block endings and their rules; 26e916f4d recorded

## Activity Log (auto-captured)
```
[15:37:51] BUILD: Build passed — cd /Users/david/repos/sharpee; grep -nE "^## |Status\*\*|CURRENT|Plan Status|Dem
[15:44:07] EDIT: File changed via Bash — docs/work/chord-elegance/examination/rulings.md
[15:44:07] EDIT: File changed via Bash — docs/work/chord-elegance/plan.md
[15:46:04] EDIT: File changed via Bash — docs/work/chord-elegance/tools/ebnf.mjs
[15:48:48] EDIT: File changed via Bash — docs/work/chord-elegance/examination/forms.json
[15:50:06] EDIT: File changed via Bash — docs/work/chord-elegance/examination/census.md
[15:50:06] EDIT: File changed via Bash — docs/work/chord-elegance/tools/forms.mjs
[15:50:06] EDIT: File changed via Bash — docs/work/chord-elegance/tools/story-lines.mjs
[15:53:11] EDIT: File changed via Bash — docs/work/chord-elegance/tools/evidence.mjs
[15:54:11] EDIT: File changed via Bash — docs/work/chord-elegance/tools/evidence.test.mjs
[15:54:11] EDIT: File changed via Bash — docs/work/chord-elegance/tools/fixtures/examination/area-report.md
[15:54:11] EDIT: File changed via Bash — docs/work/chord-elegance/tools/fixtures/examination/evidence.md
[15:54:11] EDIT: File changed via Bash — docs/work/chord-elegance/tools/fixtures/examination/friction.md
[15:54:11] EDIT: File changed via Bash — docs/work/chord-elegance/tools/fixtures/examination/lines.story
[15:54:11] EDIT: File changed via Bash — docs/work/chord-elegance/tools/fixtures/examination/map.ebnf
[15:54:11] EDIT: File changed via Bash — docs/work/chord-elegance/tools/fixtures/examination/sound-map.json
[15:54:11] EDIT: File changed via Bash — docs/work/chord-elegance/tools/forms.test.mjs
[16:00:56] EDIT: File changed via Bash — docs/work/chord-elegance/examination/README.md
[16:02:39] EDIT: File changed via Bash — docs/work/chord-elegance/examination/feature-ledger.md
[16:04:02] EDIT: File changed via Bash — docs/context/session-20261229-0937-every-actor-remembers.md
[16:04:39] EDIT: File written — .commit-files
[16:04:39] EDIT: File written — .commit-msg
[16:04:41] GIT: Git operation — bash /Users/david/.claude/scripts/git-commit.sh
[16:06:56] BUILD: Build passed — grep -B2 -A22 '^create the ferry' docs/work/chord-elegance/corpus/e015*/e015*.st
[16:07:51] EDIT: File changed via Bash — docs/work/chord-elegance/examination/matrix/base.story
[16:07:51] EDIT: File changed via Bash — docs/work/chord-elegance/examination/matrix/bodies.txt
[16:07:51] EDIT: File changed via Bash — docs/work/chord-elegance/examination/matrix/statements.txt
[16:07:51] EDIT: File changed via Bash — docs/work/chord-elegance/tools/matrix.mjs
[16:09:56] EDIT: File changed via Bash — docs/work/chord-elegance/examination/matrix/endings.txt
[16:11:25] EDIT: File changed via Bash — docs/work/chord-elegance/examination/rules/block-endings.md
[16:12:01] EDIT: File changed via Bash — docs/work/chord-elegance/tools/fixtures/examination/matrix-base.story
[16:12:01] EDIT: File changed via Bash — docs/work/chord-elegance/tools/fixtures/examination/matrix-bodies.txt
[16:12:01] EDIT: File changed via Bash — docs/work/chord-elegance/tools/fixtures/examination/matrix-endings.txt
[16:12:01] EDIT: File changed via Bash — docs/work/chord-elegance/tools/fixtures/examination/matrix-statements.txt
[16:12:01] EDIT: File changed via Bash — docs/work/chord-elegance/tools/matrix.test.mjs
[16:12:08] EDIT: File changed via Bash — docs/work/chord-elegance/examination/rules/statements-by-body.md
[16:17:15] EDIT: File changed via Bash — docs/work/chord-elegance/examination/matrix/causes.json
[16:19:09] EDIT: File changed via Bash — docs/work/chord-elegance/examination/README.md
[16:19:09] EDIT: File changed via Bash — docs/work/chord-elegance/examination/matrix/results.json
[16:20:14] EDIT: File changed via Bash — docs/work/chord-elegance/plan.md
[16:23:28] EDIT: File changed via Bash — docs/context/session-20261229-0937-every-actor-remembers.md
[16:24:12] GIT: Git operation — bash $HOME/.claude/scripts/git-commit.sh --push
```
