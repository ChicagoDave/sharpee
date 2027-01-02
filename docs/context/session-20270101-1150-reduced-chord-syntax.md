# Session Summary: 2027-01-01 - reduced-chord-syntax (started 11:50 CST)

## Goals
- Build Phase 6 of the plan for ADR-423, "A story's own action has default responses" (change 9).
- Build Phase 7, "Whatever the player names may answer" (changes 5, 6, 7, 7a, 10 and 35).

## Phase Context
- **Plan**: Build ADR-423, the reduced Chord syntax (`docs/work/reduced-chord-syntax/plan.md`), 17 phases
- **Phases executed**: Phase 6 (Large), committed in `974f6e845`; Phase 7 (Large), finished after that commit
- **Tool calls used**: 291 of 400 in the state file at this write, for both phases
- **Phase outcome**: Both completed under budget. Phases 6 and 7 are DONE. Phase 8 is CURRENT and not started.
- **Demonstrated line of Phase 7**: checked and marked in the plan. The counts match the saved logs (see Test Coverage Delta), and the card texts match `fshmain1.json`. It names ten faults as played in tests. Five of them (32, 183, 207, 209, 240) are named in the test file. No test names 13, 57, 89, 95 or 149 by number, so those five are [reported by session, unverified]. After this was written, those five were named in the test titles of `adr-423-who-answers.test.ts`, and fault 13 got a test of its own. story-loader then passed 2,119 tests.
- **Out-of-scope changes**: the files the Phase 7 flip printed, as the session passed them on, with the names filled in from `git status`:
  - `docs/architecture/adrs/adr-423-the-reduced-chord-syntax.md` (item 7a), `paper-test-phase-7.md` (new) and `reduced-chord.ebnf` in `docs/work/reduced-chord-syntax/`
  - `packages/branch-tester/tests/derived-coverage.test.ts` and five fixtures in `packages/branch-tester/tests/fixtures/derived/`
  - `packages/devkit/tests/fixtures/derived-fail/derived-no-vocabulary.story`
  - `packages/parser-en-us/grammar/standard-en-us.story`
  - `scripts/reduce-chord.mjs`, `scripts/generate-chord-appendices.cjs`, and the tests of both in `scripts/__tests__/`
  - `tools/repokit/src/commands/grammar.ts` and `grammar.test.ts`
  - `website/src/app/learn/fernhill/time/content.mdx`
- **Changed without asking David**: `scripts/generate-chord-appendices.cjs` and its test, and the devkit fixture. The script reads the grammar file, and took only one word after `define action`.

## Completed

### Phase 7: whatever the player names may answer

**The form of a clause** (`packages/chord`)
- Acts are written as the player types them, with no underscore, and are listed with commas and `or`: `after the player showing or giving the waiting slip to Corvin`.
- A clause may name both things, each in its place. A joining word the verb does not take is refused.
- `on anyone <act>` and `after anyone <act>` are about whoever acts. `the one who acts` names that person in the clause.
- A trait's clause may name nobody. It is about what the person who carries the trait does.
- Removed, each with an error that says what to write: acts with an underscore, a head that names only the second thing, and `anything as the <role>`.

**Who answers a story's own verb** (`packages/story-loader/src/runtime/dispatch-verbs.ts`, `on-clauses.ts`), in order: the action's own clauses, its topic rows, the things named or the room when none is, the traits of each, the one who acts, and `no answer` when none of them did.

**Lists and scores**
- A list of named things given to a story's verb is asked thing by thing. ALL still asks nobody.
- `award` finds a score by its plain name when one owner has it. A trait's score is one for each carrier, in the maximum and the ranks.

**The fish market** (`test-stories/fish-market/`) has 50 cards, up from 31.

**The stories and the website**: the script changed 443 lines in 113 Chord files, 6 in 5 test files and 8 in 4 website pages (census section 13). Eight clauses in five capability stories were changed by hand. They answered `asking_for` without saying who is asked, and each now names one person. Asking anybody else gets the platform's line.

**Review by `mutation-verification`**: 13 findings in the code and 6 in the tests. The confirmed ones were fixed, with tests. What concerns machines and lists went to issue 1110 [reported by session, unverified].

### Phase 6: a story's own action has default responses (committed in `974f6e845`)
- A `define action` block may hold `default responses`, with the headings `nothing named:`, `out of reach:` and `no answer:`. `refuse without` and `otherwise refuse` are removed.
- The parser's error names the action that came closest, and the engine prints that action's own line before it uses the platform's.
- An action that has clauses may not hold bare lines.
- Two limits were left, and are in census section 12. When the grammar accepts a verb typed alone, the next input is not taken as the answer to `nothing named`. `out of reach` is never printed unless the action has `the <slot> must be reachable`, and the compiler does not warn about that.

## Key Decisions

David's words are [reported by session, unverified], except where a file is named that also records them.

### 1. The order was tested on paper before any code
David asked for an on-paper test with 10 to 20 scenarios. It has 20 (`docs/work/reduced-chord-syntax/paper-test-phase-7.md`). It found that a story's verb given a list answered once with `no answer`, and that a thing could not speak of everybody who acts.

### 2. `on anyone` and the list fix were added to the phase
"yes, add on anyone and the list fix". Recorded in ADR-423 item 7a and the plan.

### 3. The go for Phase 7
"proceed", for chord, story-loader, world-index and branch-tester. Recorded in the plan.

### 4. Fixing and running again
"yes, fix the imports and rebuild": compile errors in this phase's own code may be fixed without stopping. The plan's Demonstrated line says he also allowed test failures to be fixed. Both are for Phase 7. In Phase 6 he had said "yes, fix and rerun on those terms", for that phase only.

### 5. The two readers of the grammar file
"yes, change repokit and keep the grammar file": `tools/repokit` now reads an act of two words, and `standard-en-us.story` stays converted.

### 6. Phase 6
"yes, build Phase 6 as shown" (recorded in the plan). `out of reach` is only for a thing in sight. David called the question of a thing in another room "goofy".

## Next Phase
- **Phase 8**: "Conditions and states". `are` for a plural thing, `not` where English puts it, each `states` line a fact of its own, a machine asked its state by name, and `is on` and `is in` by how the thing was placed.
- **Tier**: Large (400 tool-call budget)
- **Entry state**: Phase 7 is DONE. Before any code, show David the forms, and how a thing keeps several state groups in the world, in the claims walk and in tree pins. Then get his go on chord, story-loader, branch-tester and world-index.

## Open Items

### Short Term
- 1110: Chord: a story's own verb given a list, or all, answers once with its no answer line. Opened this session. The list half is built. ALL, and a machine's trigger when a list is given, stay open.
- 999: A clause cannot name the weapon of ATTACK Y WITH X, and cannot make PUT X IN Y work for a thing that is no container. Played on the Phase 7 build: the old claim, that a trait on the second thing is never asked, no longer holds. The issue has a new title and a comment with what was played, and stays open for these two things.

### Long Term
- None new. The open issues that later phases meet are listed in the plan.

## Files Modified

Phase 6's files are in `974f6e845`. For Phase 7, git shows 197 tracked files changed and 5 new ones. Most are stories the script converted.

**Source**:
- `packages/chord/src/`: `parser.ts`, `analyzer.ts`, `ast.ts`, `ir.ts`, `validate-ir.ts`, `removed-forms.ts`, `clause-ids.ts`, `clauses-beside.ts`, `claims-cone-rules.ts`, and the new `clause-head.ts` and `head-tail.ts`; and `packages/chord/chord.ebnf`
- `packages/story-loader/src/`: `loader.ts`, `evaluator.ts`, `pin-grammar.ts`, `build/story-state.ts`, and in `runtime/` `core.ts`, `dispatch-verbs.ts`, `event-clauses.ts`, `move-clauses.ts`, `on-clauses.ts`, `statements.ts` and `timers.ts`
- `packages/world-index/src/branches.ts`, `packages/branch-tester/src/derived-runner.ts`
- the scripts and `tools/repokit` files listed under Out-of-scope changes

**New tests**:
- `packages/chord/tests/adr-423-clause-heads.test.ts`
- `packages/story-loader/tests/adr-423-who-answers.test.ts`

**Docs**: `docs/architecture/chord-grammar-changes.md`, ADR-423, and `plan.md`, `capabilities.md`, `census.md`, `by-hand.md`, `release-note-entries.md`, `reduced-chord.ebnf` and `paper-test-phase-7.md` in `docs/work/reduced-chord-syntax/`

## Notes

- **David was told of one change in behaviour during the work**: an action's own clause now answers on a topic that none of its rows lists. Before, only its refusal was printed [reported by session, unverified].
- **Readings David was told of in the closing report of Phase 7, and has not replied to** [reported by session, unverified]. They stand as built unless he says otherwise:
  - A clause that names one thing answers only when its owner is the first thing named.
  - A tool no longer answers a clause about itself. A key with `on the player unlocking` does not answer UNLOCK CHEST WITH KEY. It needs `on the player unlocking anything with the brass key`.
  - A platform verb's clause with two things is for the two in their places. `putting anything on the tray` does not answer PUT TRAY ON SHELF.
  - `nothing named` is printed only when neither the room nor the one who acts answers.
  - The eight asking-for clauses now name one person each.
- **Waiting for David from Phase 6**, in `by-hand.md`: PET and FEED in the Family Zoo stories, and SHOOT in Wumpus, now print the story's own line in place of the platform's question. Either these lines stay, or the `nothing named` heading comes out.
- **Rulings 5 to 9** in the plan are not answered. Ruling 5 is needed before Phase 11.
- **PaneHost.Tests** ran on a toolchain made from this tree (the plan's Demonstrated line).
- Nothing was deployed. Do not deploy the website from this branch until the new Chord is published.

**Session duration**: about 12 hours by the clock, 11:50 to 23:47, with Phase 6 finished at 12:53

**Approach**: agree the form with David, test the order on paper, build it, convert the stories with the script, review with `mutation-verification`, then run every suite on the final code

---

## Session Metadata

- **Session**: 609358
- **Status**: COMPLETE (unverified: David's words, that the 89 failing derived rule tests are the same ones as before, the comparison of 398 compiled files, and how the review's findings were settled)
- **Blocker**: N/A
- **Blocker Category**: N/A
- **Estimated Remaining**: N/A
- **Rollback Safety**: safe to revert
- **Commits**: `974f6e845` (Phase 6) — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20270101-1150-reduced-chord-syntax.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Phase 5 DONE (`fa9d81468`) for Phase 6; Phase 6 DONE and David's go for Phase 7
- **Prerequisites discovered**: Phase 6 needed changes in stdlib and world-model. Phase 7 needed `tools/repokit` and the appendix script to read an act of two words.

## Architectural Decisions

- ADR-423, change 9: a story action's default responses replace the parser's question and refusal for that action only
- ADR-423, changes 5, 6, 7 and 10: one order of asking for a story's own verb, with the one who acts asked last, as the platform's verbs do
- ADR-423, item 7a (added this session): `anyone` and `the one who acts`

## Mutation Audit

- Files with state-changing logic modified: `dispatch-verbs.ts`, `on-clauses.ts` and `statements.ts` in `packages/story-loader/src/runtime/`, which decide whose clause runs and which score is paid
- Tests verify actual state mutations (not just events): YES. The Demonstrated line names the ice counter, 0 after a refusal (`fshboxx4`) and 60 after icing (`fshboxx1`), and the score total (`fshscor1`). Evidence: the test stories log, 23:33 CST, fish market 50 cards and 57 assertions passing, after the last package edit at 23:29.

## Test Coverage Delta

All times are 2027-01-01, CST. The Phase 7 results were read from `logs/reduced-chord-syntax/phase-7-*.log` at this write. The last change to code in a package was at 23:29 and the build at 23:30. At 23:46 a blank line was removed from the end of `packages/chord/src/parser.ts`. The chord suite was run again after that, at 23:46, and passes: 2,404. The other suites were not run again. The appendix script and its test were edited at 23:40 and 23:41, and `test:scripts` started after that.

| Suite | After Phase 6 | After Phase 7 | Log |
|---|---|---|---|
| chord | 2,380 | 2,404 | 23:32 |
| story-loader | 2,093 | 2,118 | 23:32 |
| parser-en-us | 567 | 567 | 23:32 |
| `test:ci`, whole | 74 of 74 tasks | 74 of 74 tasks | 23:32 |
| `test:scripts` | 253 | 258 | 23:42 |
| Testing surface | 391 | 391 | 23:33 |
| PaneHost.Tests | 1,446, in five parts | 1,446, in six parts | 23:34 to 23:39 |
| Test stories with a tree | 10 pass | 10 pass | 23:33 |
| `check-capabilities` | 207 rows pass, 0 fail; 13,183 cards | 213 rows pass, 0 fail; 13,202 cards | 23:33 |
| Derived rule tests that fail | 89 | 89 | 23:33 |
| Dungeo chain | 949 passed | 949 passed | 23:33 |
| Dungeo units at seed 42 | 1,715 passed, 10 failed, 2 in error | the same counts; the failing lines match the Phase 6 log | 23:33 |

- **Tests added in Phase 7** (net): 24 in chord, 25 in story-loader, 5 in `scripts/`
- **Not checked at this write** [reported by session, unverified]: that the 89 failing derived rule tests are the same ones as before, and that only the eight asking-for clauses moved when 398 files were compiled before and after
- **Checked at this write**: the five `repokit` checks (`aliases`, `grammar`, `protocol`, `manifest`, `ebnf`) pass, run after the last edit
- **Known untested areas**: a machine's trigger when a list is given (issue 1110). No test was added in the engine package itself for Phase 6.

---

**Progressive update**: session completed 2027-01-01 12:52 — first write; Phase 6 finished
**Progressive update**: checkpoint 2027-01-01 23:42 — Phase 7 finished; Phase 8 is next and needs David's go
**Progressive update**: session completed 2027-01-01 23:47 — issue 999 corrected and left open, David told of the readings, the Demonstrated line of Phase 7 checked and marked; Phase 8 is next
