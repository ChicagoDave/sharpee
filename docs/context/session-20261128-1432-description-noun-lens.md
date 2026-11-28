# Session Summary: 2026-11-28 - description-noun-lens (14:32 CST)

## Goals
- Phase 5 of `docs/work/thing-answers-both-numbers/plan-20261124-thing-answers-both-numbers.md`, widened to include chord's aka-placement parser change (David: "b", 2026-11-28).
- Migrate the in-repo corpus to the new head-line rule by hand (David: "b").

## Phase Context
- **Plan**: A thing answers to both grammatical numbers (GH #836).
- **Phase executed**: Phase 5 — "The lens names what to write and offers the edit, and the records close" (Medium); stays CURRENT.
- **Tool calls used**: 183 / 300.
- **Phase outcome**: Partially completed — the ADR-410 parser half and four migration batches landed; the rest of the migration and Phase 5's original remainder are open.

## Completed

### Chord: the head line holds the name and its aka words (ADR-410)
- `packages/chord/src/parser.ts`: `create the jars aka crocks, pots` and `rooms Cell 1 to 3 aka cell` carry the aka words; the kind always goes on line 2.
- `packages/chord/src/removed-forms.ts`: an `aka` body line is `parse.removed-aka-line`; a comma after the name is `parse.removed-folded-kind` (ADR-362 D1 removed); an empty aka list is `parse.aka-words`.
- `packages/chord/chord.ebnf` updated; `./repokit ebnf --check` reported well-formed [reported by session, unverified].
- `packages/chord/tests/aka-placement.test.ts` (new, 9 cases): the pre-fold-removal cases failed against HEAD's parser (event: test run "8 failed", 2026-11-28T20:59:53Z, after the test file's write at 20:59:45Z); aka-placement and `removed-forms.test.ts` together pass (event: test run "46 passed", 2026-11-28T21:03:56Z, after the last `parser.ts` and `removed-forms.ts` edits at 21:03:40Z and 21:03:20Z); the 9 + 37 split is the session's account.

### Records
- `docs/architecture/adrs/adr-410-create-line-holds-name-and-aka.md`: written and ACCEPTED (David: "yes, accept and commit", 2026-11-28); Planning OPEN.
- `adr-362-room-blocks-fold-for-density.md`: dated note that D1 is superseded by ADR-410 D3; D2 to D5 stand. `INDEX.md` rebuilt.
- `docs/work/create-patterns/aka-placement-scenarios.md` (new): 20 compiled scenarios with results inline, feel questions, corpus before/after.
- Plan Phase 5: Entry state records the rulings; Deliverable gains the ADR-410 bullet; Files list widened.

### Hand migration
Rows were hand-written in the session scratchpad (`aka/rows-0N-*.txt`) and applied by an all-or-nothing checker that asserts each line's exact text; sites came from chord's own diagnostics. Each dry run reported "skipped 0", and a recount found 0 sites left in the covered files [reported by session, unverified].
- Batch 1: 35 package and tool fixtures, 366 rows (177 aka lines, 6 folded heads).
- Batch 2: 8 test stories, 88 rows, after a dated Language migrations line in the ferry, lodge, orchard, refectory (new section) and scullery test sets.
- Batch 3: 14 files under `stories/`, 194 rows.
- Batch 4: fernhill, ides-of-march, wumpus, 160 rows.

### devkit
- `packages/devkit/src/commands/lens-fix.ts`: `akaEdit` writes the words on the head line (ADR-410 D8); `lens-fix.test.ts` "6 passed" after rebuilding chord's dist-esm [reported by session, unverified].

## Key Decisions

### 1. The parser change folds into Phase 5
David chose option (b) rather than a separate plan, so Phase 5's deliverable now carries ADR-410.

### 2. The create line holds the name and aka words only
The rule passed through three readings to David's final: "no more kinds on first line - we restrict it to create thing aka list"; this removes ADR-362 D1's folded kind.

### 3. Migration by hand, with an exact-text checker
David chose (b): no rewrite script edits the corpus; each row is written by hand and the checker refuses the whole batch if any line's text does not match.

## Next Phase
- **Phase 5 continues** (CURRENT since 2026-11-28): next is the UPPS hand migration, best started in a fresh session given its size; then migrate UPPS (142 files, about 2,300 lines), familyzoo (17 versions), inline test story text (about 49 sources, including story-loader `adr-362-folds-load`, `docs-adr-362-folds-load`, chord's adr-362-folds and d5 tests, `scripts/check-chord-snippets`), IDE `WorldSourceEdit.swift` (writes aka lines) and the story template, `website/src` guide pages plus the docs-tab regen, grammar docs, `chord-grammar-changes.md`.
- Then Phase 5's original remainder: Testing tab rename and Apply, both heads' `applyFix` with real-path tests, pins, records, the floor, closing #836, and archiving the plan.
- **Entry state**: chord's suite is red until the inline text, the ADR-362 fold tests and the moved goldens are migrated.

## Open Items

### Short Term
- 836: A thing answers only to the grammatical number its name and aka words are written in (candles but not candle). Phase 5 closes it.

### Long Term
- 847: Secret Letter does not compile under Chord 4.2.0: migrate its singular/plural declarations when it comes off hold. Commented this write: its aka lines also move to the head under ADR-410.

## Files Modified

**chord** (5 files):
- `packages/chord/src/parser.ts` - aka words on the head; aka body line and folded kind refused
- `packages/chord/src/removed-forms.ts` - `parse.removed-aka-line`, `parse.removed-folded-kind`
- `packages/chord/chord.ebnf` - head-line grammar
- `packages/chord/tests/aka-placement.test.ts` - new, 9 cases
- `packages/chord/tests/fixtures/**` - 17 fixtures migrated (batch 1)

**devkit** (4 files):
- `packages/devkit/src/commands/lens-fix.ts`, `lens-fix.test.ts` - aka edit on the head
- `packages/devkit/tests/fixtures/claims-tier/claims-tier.story`, `derived-pass/derived-skip.story` - migrated

**Other package and tool fixtures** (batch 1): 12 under `packages/branch-tester/tests/fixtures/`, 2 under `packages/platform-browser/tests/`, `packages/story-loader/tests/fixtures/snippet-gate.story`, `tools/ide/test-fixtures/fernhill-frozen/fernhill.story`.

**Stories** (batches 2 to 4): 8 `.story` files and 5 test sets under `test-stories/`; 14 under `stories/`; 3 under `branch-stories/`.

**Records**: ADR-410 (new), ADR-362, `INDEX.md`, `aka-placement-scenarios.md` (new), the plan.

## Notes

**Session duration**: about 45 minutes (14:32 to 15:17 CST).

**Approach**: Census first, scenarios compiled against the new parser, ADR, then batch-by-batch hand migration with an exact-text checker.

- session-checkpoint ran at 15:14 CST (event: agent completed, 2026-11-28T21:14:23Z): scope drift MINOR, no orphans.
- David committed knowing chord's suite fails; the failures are unmigrated inline test text, the ADR-362 fold tests now exercising a removed form, and goldens and snapshots whose lines moved.
- The commit-local agent refused at its test gate because chord's `test:ci` fails (event: test run "Tests failed", 2026-11-28T21:19:46Z, from commit-local); David had already accepted that state ("yes, accept and commit"), so the main session made `aca0031b4` (78 files) with git directly, and David then said "push it".

---

## Session Metadata

- **Session**: 2eb181
- **Status**: IN-FLIGHT
- **Blocker**: N/A
- **Blocker Category**: N/A
- **Estimated Remaining**: N/A
- **Rollback Safety**: safe to revert
- **Commits**: `aca0031b4` (ADR-410 and the first four migration batches, 78 files, made directly with git after the commit-local gate refusal) — this write is staged by the next commit (rule 18), which is then pushed; its hash is in `git log -- docs/context/session-20261128-1432-description-noun-lens.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Phase 4 DONE; chord's dist-esm rebuilt before devkit's lens-fix tests.
- **Prerequisites discovered**: chord's inline test text and goldens must migrate before the suite can be the phase's floor.

## Architectural Decisions

- ADR-410: the `create` line holds the name and its aka words, and nothing else — the kind always on line 2, the aka body line and the folded kind removed.
- ADR-362 D1: superseded by ADR-410 D3 (dated note); D2 to D5 stand.

## Mutation Audit

- Files with state-changing logic modified: `packages/devkit/src/commands/lens-fix.ts` (writes the aka edit into the story source).
- Tests verify actual state mutations (not just events): YES [reported by session, unverified] — `lens-fix.test.ts` "6 passed" has no event-log row.

## Test Coverage Delta

- Tests added: 9 (`aka-placement.test.ts`).
- chord suite: "Test Files 26 failed | 102 passed (128)", "Tests 97 failed | 1870 passed (1967)" before migration (event: test run, 2026-11-28T21:04:21Z) → "Test Files 21 failed | 107 passed (128)", "Tests 94 failed | 1924 passed (2018)" after batches 1 to 4 (event: test run, 2026-11-28T21:17:14Z).
- Known untested areas: IDE `WorldSourceEdit.swift` and both heads' `applyFix` against the new head line.

---

**Progressive update**: checkpoint 2026-11-28 15:17 — ADR-410 accepted, chord parser and removed forms, four hand-migration batches (808 rows), devkit lens-fix on the head; chord suite still red pending the remaining migration.

**Progressive update**: checkpoint 2026-11-28 15:29 — `aca0031b4` landed directly after the commit-local gate refusal (David accepted the red suite); pre-push revision; next is UPPS in a fresh session.
