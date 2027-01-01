# Session Summary: 2027-01-01 - reduced-chord-syntax (started 05:29 CST)

## Goals
- Get David's answers on names and articles, and bring ADR-423 and the plan in line with them.
- Do Phase 4, "Names": the article on a `create` line is printed as the author wrote it.

## Phase Context
- **Plan**: Build ADR-423, the reduced Chord syntax (`docs/work/reduced-chord-syntax/plan.md`), 17 phases
- **Phase executed**: Phase 4, "Names" (Large)
- **Tool calls used**: 141 of 400 in the state file at this write
- **Phase outcome**: Completed under budget; DONE in the plan. Phase 5 is CURRENT (since 2027-01-01) and not started.

## Completed

### Chord
- The article on a `create` line (`a`, `an`, `some`, `the`, or none) is printed as written. `proper` is refused and the message says what to write instead.
- A name may be written without its article in placements, settings, trait fields and machine triggers.
- `route`, `allowed-rooms` and `forbidden-rooms` take an indented section. The bracketed list is refused.
- `plural` after `create a` or `create an` is refused. A person created with `the` gets the warning `analysis.person-created-with-the`.
- Faults 65 and 273 have tests in `packages/chord/tests/person-identity.test.ts`; 69, 75 and 90 in `packages/story-loader/tests/person-identity.test.ts`.

### Platform text
- An author's own `a` or `an` is printed in place of the guess from the first letter ("an ukulele"). This uses a new optional field, `articleAsWritten`, on `IdentityTrait`, and `writtenArticle` on the noun phrase in `if-domain`.
- EXAMINE on a thing with no description uses the thing's own article ("The queen is just the queen.").
- `world-index` and `branch-tester` say "the" in their sentences, where they had copied the article of the `create` line.

### Conversion and Chord Ava
- `scripts/reduce-chord.mjs` gained the `names` rewrite, and the stories, website examples and tests were converted with it.
- The World tab writes `create a`, `create an` or `create some` (`WorldSourceEdit.cs`), and finds a thing whichever article its line has.
- `tollhouse` gained rooms, people and cards for this phase.

### What players and authors will notice
- Plural things created with `some` now print "some ..." in lists, in every story.
- The printed article moves for 253 people created with `the` and 143 created with no article. All are listed in section 10 of `census.md`; those in David's stories are in `by-hand.md`, for David to decide.
- Three cards were recorded again: "some spectacles", "some limpets" and "the crew".

### Test failures on the way
Tests failed three times. Each time work stopped, and David said to go on [reported by session, unverified]. The causes, all fixed:
- a regression in `in is blocked`
- the conversion script running from one block into the next
- messages that copied the article
- `IndexOfCreateLine` in Chord Ava skipping only `the`
- old expectations in tests

After the phase was closed, the `mutation-verification` agent found that the `uni` article rule was wrong in `WorldSourceEdit.cs` and `reduce-chord.mjs`. It was fixed in both, and tests were added.

## Key Decisions

### 1. Every thing and door still says `singular` or `plural`
David: "explict definitions are always required". Change 2 of ADR-423 is withdrawn and ADR-409 D1 stands; both ADRs are amended. Refusing `plural` after `create a` or `create an` is Claude's reading of that answer.

### 2. A person created with `the` prints "the", with a warning
David: "warn the author of the consequences".

### 3. Work outside chord, story-loader and Chord Ava
David approved each part separately: the two article fixes in `if-domain`, `stdlib` and `lang-en-us`; the `IdentityTrait` field in `world-model`; the wording in `world-index` and `branch-tester`; correcting outdated tests and snapshots; and recording the three cards again.

## Next Phase
- **Phase 5**: "Each reason is a clause of its own". Clauses for one act are read from the top, and the first whose `while` holds answers.
- **Tier**: Large (400 tool-call budget)
- **Entry state**: David has seen how the loader holds several clauses for one act, and has said to go on chord, story-loader, world-index and branch-tester. The next step is to prepare that design, with a full Chord example, and show it to David.

## Open Items

No issue was filed or closed this session. The items below have no issue and are recorded in the plan or here.

### Short Term
- Phase 5 needs David's go (above).
- David's own fixture in `~/Documents` still has its `end before` line. A converted copy was used for the PaneHost tests.
- Do not deploy the website from this branch until the new Chord is published.

### Long Term
- Rulings 5 to 9 in the plan are open: 5 is needed before Phase 11, 6 and 7 before Phase 12, 8 and 9 before Phase 16.
- INVENTORY gives an article only to the first thing ("a coin, brass key, lamp"). `stdlib` does this on purpose, and did before this phase.

## Files Modified

842 tracked files and two new ones, most of them changed by the conversion script.

**Chord and loader**:
- `packages/chord/src/`: `parser.ts`, `analyzer.ts`, `analyzer/entity/identity.ts`, `removed-forms.ts`, `name-in-sentence.ts` (new), and others
- `packages/story-loader/src/build/`: `entity.ts`, `trait-routes.ts`, `engine-ready/npc-behaviors.ts`

**Platform**:
- `packages/world-model/src/traits/identity/identityTrait.ts`
- `packages/if-domain/src/phrase.ts`, `packages/stdlib/src/utils/noun-phrase.ts`
- `packages/lang-en-us/src/assembler/english-assembler.ts`, `packages/lang-en-us/src/actions/examining.ts`
- `packages/world-index/src/refusal.ts`, `packages/branch-tester/src/claims/claim-vocabulary.ts`

**Tools**: `scripts/reduce-chord.mjs`, `tools/ide/PaneHost/Shell/WorldSourceEdit.cs`

**Converted**: `stories/`, `branch-stories/`, `test-stories/`, `capability-stories/`, `website/src/app/`, and tests in several packages

**Records**: ADR-409, ADR-423, `docs/architecture/chord-grammar-changes.md`, and in `docs/work/reduced-chord-syntax/` the plan, `census.md`, `capabilities.md`, `reduced-chord.ebnf`, `release-note-entries.md` and `by-hand.md` (new)

## Notes

**Session duration**: about 1 hour

- **Out-of-scope changes**: the flip of Phase 4 printed 96 paths outside the plan's Files line. They are converted tests and fixtures in bootstrap, branch-tester, character, devkit, platform-browser, world-index, `scripts` and `tools/ide`; the Fernhill tutorial and playground pages; ADR-409, ADR-423 and the working grammar; and the source David approved in this session: `if-domain/src/phrase.ts`, `stdlib/src/utils/noun-phrase.ts`, two files of `lang-en-us`, `identityTrait.ts`, `world-index/src/refusal.ts` and `branch-tester/src/claims/claim-vocabulary.ts`.

---

## Session Metadata

- **Session**: 1946e9
- **Status**: COMPLETE
- **Blocker**: N/A
- **Blocker Category**: N/A
- **Rollback Safety**: safe to revert
- **Commits**: none before this write — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20270101-0529-reduced-chord-syntax.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Phase 3 DONE; David's answers and go for Phase 4
- **Prerequisites discovered**: the changes in `if-domain`, `stdlib`, `lang-en-us` and `world-model`, which the plan had not named

## Architectural Decisions

- ADR-423: change 2 withdrawn, change 1 amended with the warning
- ADR-409: D1 stands

## Mutation Audit

- Files with state-changing logic modified: `packages/story-loader/src/build/entity.ts`, `scripts/reduce-chord.mjs`, `tools/ide/PaneHost/Shell/WorldSourceEdit.cs`
- Tests verify actual state mutations (not just events): YES (evidence: story-loader person-identity 14, reduce-chord 31 and WorldSourceEditTests 25 passed, logs of 06:25, after the last edit to each)

## Test Coverage Delta

All times are 2027-01-01, CST.

| Suite | Result | Evidence |
|---|---|---|
| `test:ci` | 74 of 74 tasks | log 06:19 |
| `test:scripts` | 240 of 240 (234 after Phase 3) | event log 06:19 |
| Testing surface | 391 of 391 | log and event log 06:26:59 |
| `check-capabilities` | 205 rows pass, 0 fail (200 after Phase 3) | log 06:18 |
| PaneHost.Tests | 1,438 of 1,440, in parallel parts | logs 06:20 to 06:23 |
| The nine test stories with a tree | all pass | rerun for this summary, 06:27 |
| Dungeo chain | 949 passed | rerun for this summary, 06:27 |
| Dungeo units, seed 42 | 1,715 passed, 10 failed, 2 in error; the same failures as Phase 1's log | rerun for this summary, 06:27 |

- **The two PaneHost failures** were in `WorldSourceEditTests` and `TransactionRouteTests`. Both classes were corrected and now pass, 25 and 40.
- **The testing surface** first gave 390 of 391. One old expectation in `lens-real-path.test.ts` ("create the onions") was corrected under David's approval [reported by session, unverified], and the rerun passed.
- **After the `uni` fix**, only the suites it affects were rerun: chord 2,361, story-loader person-identity 14, reduce-chord 31 (06:25), and the two PaneHost classes above. The full `test:ci`, `test:scripts` and PaneHost.Tests were not rerun.
- **Known failures left**: 89 derived rule tests fail in the capability stories, the same number as after Phase 3, along with the Dungeo unit failures in the table.

---

**Progressive update**: session completed 2027-01-01 06:29 — first and only write; Phase 4 done, Phase 5 waiting for David's go
