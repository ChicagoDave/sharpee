# Session Summary: 2026-12-29 - every-actor-remembers (started 09:37 CST)

## Goals
- Close Phase 6 of the Chord elegance plan, once David had looked at the feature ledger.
- Build Phase 7: put every form of Chord in one area, count how much each is used, and sort every friction entry.

## Phase Context
- **Plan**: `docs/work/chord-elegance/plan.md`: examine Chord's syntax form by form and end in a proposed reduced syntax that keeps every feature.
- **Phase executed**: Phase 7, "The map of forms and the index of evidence — every production in one area, every form counted, every friction entry sorted" (Large). DONE. Phase 6 was also closed this session.
- **Tool calls used**: 73 / 400 when this summary was started
- **Phase outcome**: Completed under budget
- **Files Phase 7's Files line does not name**: `tools/story-lines.mjs` (new), `tools/ebnf.mjs`, `examination/feature-ledger.md` and `examination/rulings.md`. The last two hold David's rulings. This list was made by comparing the plan with the changed files. The flip's own report was not passed to the summary writer.

## Completed

### Phase 6 closed
- David: "the ledger is fine, close Phase 6 and start Phase 7". Recorded as R2 in `examination/rulings.md`.

### The map of forms
- `examination/forms.json` puts the grammar's 222 productions (8 of them plumbing) into 212 forms in 10 areas.
- All 1955 friction entries fall in an area. 130 were placed by hand, each with a reason.
- `forms.mjs --check` reports 0 problems (rerun for this summary, 2026-12-29 10:02).

### The census
- `examination/census.md` counts each form in the 43 corpus stories and in the repository's 34 stories.
- 29 forms are listed as hardly tried. Each is to get a probe story in its area's phase.
- The first survey's counts were worked out again, and each is marked confirmed or corrected. The largest correction: a trait that speaks with a thing's own words is on 184 lines in 23 stories, not 700 lines in all 43. The 700 had also counted 510 `phrase detail` lines and 6 others.

### The tools
- `tools/forms.mjs` checks the map, writes the census, lists an area's friction entries, and checks that an area's report leaves nothing out.
- `tools/evidence.mjs` plays every probe a document cites and checks every quote and `path:line` in it.
- `tools/story-lines.mjs` separates a story's code from its prose, using the compiler's own record of which lines are prose.
- `tools/ebnf.mjs` gained `partsOf` and now exports `alternatives`.
- `examination/README.md` now says how to write a citation and how to write an area's report.

### `auto-assertion:` added to the ledger
- The compiler reads this header field (`packages/chord/src/parser.ts:1165`). The grammar file does not have it, and neither did the ledger.
- David: "yes, add auto-assertion, commit, and start Phase 8". It is now L226, and the answer is recorded as R3.
- The ledger has 226 features: 127 in force as first built, 73 in force and changed since, 26 removed. All 185 rows of the grammar log are accounted for, with 0 problems (`ledger.mjs`, rerun for this summary, 2026-12-29 10:02).

## Key Decisions

### 1. Forms the grammar file leaves out are examined too
They are in `forms.json` with an `outside` note, and `census.md` lists them in its last section: `publish-source:`, `auto-assertion:`, a room's `deadly:` line, `cognitive-profile` and the intensity words, the `claims` tag on a phrase, and brackets in prose.

### 2. A failed first test run stopped the work
The first run of the two new suites gave 28 pass and 4 fail, because the new fixture document cited two wrong line numbers. David was asked, and answered "yes, fix the line numbers and carry on with Phase 7" [reported by session, unverified].

## Next Phase
- **Phase 8**: "The rules that cut across areas, part one — which statement works in which body, and how every block ends". It is CURRENT, and no work on it has been done.
- **Tier**: Large (400 tool-call budget)
- **Entry state**: met. Phase 7 is DONE, so the map lists every kind of body and every statement.
- **First step**: `tools/matrix.mjs` and its templates in `examination/matrix/`, which try every statement in every kind of body and record what happens.

**Waiting on David** (his start of Phase 8 answered neither):
1. Should about twelve more stories be written before the reduced syntax is drafted (D27)?
2. Should Phase 11 of the paused plan, `docs/work/every-actor-remembers/plan.md`, be finished before the examination goes on (D20)?

## Open Items

### Short Term
- None filed. The plan holds all GitHub issues until Phase 28.

### Long Term
- None filed. Open issue 774 is about the same kind of fault as the missing header fields (the grammar file and the compiler disagree).

## Files Modified

**Under `docs/work/chord-elegance/`** (18 files):
- `examination/forms.json`, `examination/census.md` - new
- `examination/README.md` - the citation and report rules, and the new commands
- `examination/feature-ledger.md` - L226
- `examination/rulings.md` - R2 and R3
- `tools/forms.mjs`, `tools/evidence.mjs`, `tools/story-lines.mjs` - new
- `tools/forms.test.mjs`, `tools/evidence.test.mjs` - new
- `tools/ebnf.mjs` - `partsOf`, and `alternatives` exported
- `tools/fixtures/examination/` - new: `area-report.md`, `evidence.md`, `friction.md`, `lines.story`, `map.ebnf`, `sound-map.json`
- `plan.md` - Phases 6 and 7 DONE, Phase 8 CURRENT

## Notes

**From the previous session**: `docs/context/session-20261229-0923-every-actor-remembers.md` has 25 added lines, its automatic activity log. This session did not write them.

**Not run**: the platform's test suites. Nothing in `packages/` or `website/` changed.

**Session duration**: about 25 minutes so far

**Approach**: the map was written against the grammar file, checked by a tool, and then used to count the forms in the stories.

---

## Session Metadata

- **Session**: ca71f5
- **Status**: IN-FLIGHT
- **Blocker**: N/A
- **Blocker Category**: N/A
- **Estimated Remaining**: N/A
- **Rollback Safety**: safe to revert
- **Commits**: none before this write — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261229-0937-every-actor-remembers.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: David's look at the ledger, which Phase 6 needed to close
- **Prerequisites discovered**: None

## Architectural Decisions

- None this session

## Mutation Audit

- Files with state-changing logic modified: `tools/forms.mjs`, whose `--census` option writes `census.md`. The other tools only read files, run stories and print.
- Tests verify actual state mutations (not just events): NO
- The tests cover how forms are found and how versions of a story are counted. None runs `--census` and checks the file it writes.

## Test Coverage Delta

- Tests added: 32
- Tests passing before: 62 → after: 94 (evidence: `node --test docs/work/chord-elegance/tools/*.test.mjs`, 94 pass, 0 fail, 2026-12-29 10:02; the 62 is from the previous session's summary)
- Known untested areas: the census file as written, and whether each hand-placed friction entry is in the right area

---

**Progressive update**: checkpoint 2026-12-29 10:04 — first write; Phases 6 and 7 closed, `auto-assertion:` added to the ledger, Phase 8 not yet started
