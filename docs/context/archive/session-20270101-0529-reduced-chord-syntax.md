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

## Activity Log (auto-captured)
```
[11:32:09] BUILD: Build passed — ls tsconfig*.json; npx tsc --noEmit 2>&1 | tail -20; grep -h "BUILD:" docs/conte
[11:33:06] EDIT: File edited — docs/architecture/adrs/adr-423-the-reduced-chord-syntax.md
[11:33:06] EDIT: File edited — docs/architecture/adrs/adr-423-the-reduced-chord-syntax.md
[11:33:06] EDIT: File edited — docs/architecture/adrs/adr-423-the-reduced-chord-syntax.md
[11:33:06] EDIT: File edited — docs/architecture/adrs/adr-409-singular-and-plural-forms.md
[11:33:06] EDIT: File edited — docs/work/reduced-chord-syntax/plan.md
[11:33:07] EDIT: File edited — docs/work/reduced-chord-syntax/plan.md
[11:33:07] EDIT: File edited — docs/work/reduced-chord-syntax/plan.md
[11:33:07] EDIT: File edited — docs/work/reduced-chord-syntax/plan.md
[11:33:07] EDIT: File edited — docs/work/reduced-chord-syntax/plan.md
[11:33:08] EDIT: File edited — docs/work/reduced-chord-syntax/plan.md
[11:33:08] EDIT: File edited — docs/work/reduced-chord-syntax/reduced-chord.ebnf
[11:33:10] EDIT: File changed via Bash — docs/architecture/adrs/adr-409-singular-and-plural-forms.md
[11:33:10] EDIT: File changed via Bash — docs/architecture/adrs/adr-423-the-reduced-chord-syntax.md
[11:33:11] EDIT: File changed via Bash — docs/work/reduced-chord-syntax/plan.md
[11:33:11] EDIT: File changed via Bash — docs/work/reduced-chord-syntax/reduced-chord.ebnf
[11:37:11] EDIT: File edited — docs/work/reduced-chord-syntax/plan.md
[11:38:00] EDIT: File edited — packages/lang-en-us/src/actions/examining.ts
[11:38:01] EDIT: File edited — packages/lang-en-us/tests/examining-default-description.test.ts
[11:38:01] EDIT: File changed via Bash — packages/lang-en-us/src/actions/examining.ts
[11:38:01] EDIT: File changed via Bash — packages/lang-en-us/tests/examining-default-description.test.ts
[11:39:19] EDIT: File changed via Bash — packages/chord/src/analyzer/entity/compositions.ts
[11:39:19] EDIT: File changed via Bash — packages/chord/src/analyzer/entity/context.ts
[11:39:19] EDIT: File changed via Bash — packages/chord/src/analyzer/entity/identity.ts
[11:39:19] EDIT: File changed via Bash — packages/chord/src/analyzer/entity/singular-plural.ts
[11:39:19] EDIT: File changed via Bash — packages/chord/src/ast.ts
[11:39:19] EDIT: File changed via Bash — packages/chord/src/catalog.ts
[11:39:19] EDIT: File changed via Bash — packages/chord/src/parser.ts
[11:39:19] EDIT: File changed via Bash — packages/chord/src/removed-forms.ts
[11:39:19] EDIT: File changed via Bash — packages/chord/src/validate-ir.ts
[11:39:19] EDIT: File changed via Bash — packages/story-loader/src/build/engine-ready/npc-behaviors.ts
[11:39:19] EDIT: File changed via Bash — packages/story-loader/src/build/entity.ts
[11:39:19] EDIT: File changed via Bash — packages/story-loader/src/build/trait-routes.ts
[11:39:29] BUILD: Build passed — cd /Users/david/repos/sharpee; sed -n 1470,1490p packages/chord/src/analyzer.ts;
[11:39:30] EDIT: File changed via Bash — packages/chord/src/analyzer.ts
[11:40:06] EDIT: File changed via Bash — scripts/reduce-chord.mjs
[11:40:23] EDIT: File changed via Bash — branch-stories/familyzoo-v01/familyzoo-v01.story
[11:40:23] EDIT: File changed via Bash — branch-stories/familyzoo-v02/familyzoo-v02.story
[11:40:23] EDIT: File changed via Bash — branch-stories/familyzoo-v03/familyzoo-v03.story
[11:40:23] EDIT: File changed via Bash — branch-stories/familyzoo-v04/familyzoo-v04.story
[11:40:23] EDIT: File changed via Bash — branch-stories/familyzoo-v05/familyzoo-v05.story
[11:40:23] EDIT: File changed via Bash — branch-stories/familyzoo-v06/familyzoo-v06.story
[11:40:23] EDIT: File changed via Bash — branch-stories/familyzoo-v07/familyzoo-v07.story
[11:40:23] EDIT: File changed via Bash — branch-stories/familyzoo-v08/familyzoo-v08.story
[11:40:23] EDIT: File changed via Bash — branch-stories/familyzoo-v09/familyzoo-v09.story
[11:40:23] EDIT: File changed via Bash — branch-stories/familyzoo-v10/familyzoo-v10.story
[11:40:23] EDIT: File changed via Bash — branch-stories/familyzoo-v11/familyzoo-v11.story
[11:40:23] EDIT: File changed via Bash — branch-stories/familyzoo-v12/familyzoo-v12.story
[11:40:23] EDIT: File changed via Bash — branch-stories/familyzoo-v13/familyzoo-v13.story
[11:40:23] EDIT: File changed via Bash — branch-stories/familyzoo-v14/familyzoo-v14.story
[11:40:23] EDIT: File changed via Bash — branch-stories/familyzoo-v15/familyzoo-v15.story
[11:40:23] EDIT: File changed via Bash — branch-stories/familyzoo-v16/familyzoo-v16.story
[11:40:23] EDIT: File changed via Bash — branch-stories/familyzoo/familyzoo.story
[11:40:23] EDIT: File changed via Bash — branch-stories/fernhill/fernhill.story
[11:40:23] EDIT: File changed via Bash — branch-stories/ides-of-march/ides-of-march.story
[11:40:23] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-A.story
[11:40:23] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-B.story
[11:40:23] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-C.story
[11:40:23] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-D.story
[11:40:23] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-E.story
[11:40:23] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-F.story
[11:40:23] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-G.story
[11:40:23] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-H.story
[11:40:23] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-I.story
[11:40:23] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-J.story
[11:40:23] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-K.story
[11:40:23] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-L.story
[11:40:23] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-M.story
[11:40:23] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-N.story
[11:40:23] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-O.story
[11:40:23] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-P.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-Q.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-R.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-S.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-T.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-U.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-V.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-W.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-X.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-Y.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-Z.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-A.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-B.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-C.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-D.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-E.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-F.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-G.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-H.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-I.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-J.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-K.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-L.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-M.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-N.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-O.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-P.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-Q.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-R.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-S.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-T.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-U.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-V.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-Z.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-A.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-B.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-C.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-D.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-E.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-F.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-G.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-H.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-I.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-J.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-K.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-L.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-M.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-N.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-O.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-P.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-Q.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-R.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-S.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-T.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-U.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-V.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-Z.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-A.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-B.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-C.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-D.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-E.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-F.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-G.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-H.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-I.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-J.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-K.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-L.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-M.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-N.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-O.story
[11:40:24] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-P.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-Q.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-R.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-S.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-T.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-U.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-V.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-Z.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-A.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-B.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-C.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-D.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-E.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-F.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-G.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-H.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-I.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-J.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-K.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-L.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-M.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-N.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-O.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-P.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-Q.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-R.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-S.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-T.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-U.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-V.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-Z.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-A.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-B.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-C.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-D.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-E.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-F.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-G.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-H.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-I.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-J.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-K.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-L.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-M.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-N.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-O.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-P.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-Q.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-R.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-S.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-T.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-U.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-V.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-Z.story
[11:40:25] EDIT: File changed via Bash — branch-stories/upps/upps.story
[11:40:25] EDIT: File changed via Bash — branch-stories/wumpus/wumpus.story
[11:40:25] EDIT: File changed via Bash — capability-stories/e001-surveyors-chest/e001-surveyors-chest.story
[11:40:25] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.story
[11:40:25] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/house.chord
[11:40:25] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/hunt.chord
[11:40:25] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/people.chord
[11:40:25] EDIT: File changed via Bash — capability-stories/e003-desert-caravan-cache/e003-desert-caravan-cache.story
[11:40:25] EDIT: File changed via Bash — capability-stories/e004-auction-lot-forty/e004-auction-lot-forty.story
[11:40:25] EDIT: File changed via Bash — capability-stories/e005-cartographers-children/e005-cartographers-children.story
[11:40:25] EDIT: File changed via Bash — capability-stories/e006-metal-detector-club/e006-metal-detector-club.story
[11:40:25] EDIT: File changed via Bash — capability-stories/e007-dinner-at-harrow-lock/canal.chord
[11:40:25] EDIT: File changed via Bash — capability-stories/e007-dinner-at-harrow-lock/e007-dinner-at-harrow-lock.story
[11:40:25] EDIT: File changed via Bash — capability-stories/e007-dinner-at-harrow-lock/house.chord
[11:40:25] EDIT: File changed via Bash — capability-stories/e007-dinner-at-harrow-lock/yard.chord
[11:40:25] EDIT: File changed via Bash — capability-stories/e008-the-understudy/e008-the-understudy.story
[11:40:25] EDIT: File changed via Bash — capability-stories/e009-glasshouse-nine/e009-glasshouse-nine.story
[11:40:25] EDIT: File changed via Bash — capability-stories/e010-snowbound-chess-club/e010-snowbound-chess-club.story
[11:40:25] EDIT: File changed via Bash — capability-stories/e011-the-fifth-bellringer/e011-the-fifth-bellringer.story
[11:40:26] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/aprons.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/benny.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/curtis.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/e012-death-on-the-night-shift.story
[11:40:26] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/ground-floor.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/magda.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/oven-and-mixer.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/shireen.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/upstairs.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e013-scribe-of-the-silent-tomb/e013-scribe-of-the-silent-tomb.story
[11:40:26] EDIT: File changed via Bash — capability-stories/e014-the-false-door/e014-the-false-door.story
[11:40:26] EDIT: File changed via Bash — capability-stories/e015-nile-in-flood/e015-nile-in-flood.story
[11:40:26] EDIT: File changed via Bash — capability-stories/e016-archaeologists-cipher/e016-archaeologists-cipher.story
[11:40:26] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/e017-feather-and-scale.story
[11:40:26] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/regions/baker.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/regions/court.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/regions/gates.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/regions/reeds.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/regions/river.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/regions/tomb.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/regions/words.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/regions/wrongs.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e018-airless/e018-airless.story
[11:40:26] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/decks/aft.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/decks/empty.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/decks/garden.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/decks/sleepers.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/decks/watch.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/people/marguerite.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/people/osei.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/people/wen.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e020-salvage-rights/e020-salvage-rights.story
[11:40:26] EDIT: File changed via Bash — capability-stories/e021-low-gravity-olympics/e021-low-gravity-olympics.story
[11:40:26] EDIT: File changed via Bash — capability-stories/e022-first-contact-kitchen/e022-first-contact-kitchen.story
[11:40:26] EDIT: File changed via Bash — capability-stories/e023-doldrums/e023-doldrums.story
[11:40:26] EDIT: File changed via Bash — capability-stories/e024-chronometer/e024-chronometer.story
[11:40:26] EDIT: File changed via Bash — capability-stories/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.story
[11:40:26] EDIT: File changed via Bash — capability-stories/e026-whale-road/e026-whale-road.story
[11:40:26] EDIT: File changed via Bash — capability-stories/e027-cable-layer/below.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e027-cable-layer/deck.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e027-cable-layer/drum.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e027-cable-layer/people.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e027-cable-layer/proof.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e027-cable-layer/splice.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e027-cable-layer/water.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e027-cable-layer/wire.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.story
[11:40:26] EDIT: File changed via Bash — capability-stories/e029-bus-driver-strike/e029-bus-driver-strike.story
[11:40:26] EDIT: File changed via Bash — capability-stories/e030-signal-box-at-crewhurst/e030-signal-box-at-crewhurst.story
[11:40:26] EDIT: File changed via Bash — capability-stories/e031-taxi-in-the-rain/e031-taxi-in-the-rain.story
[11:40:26] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/e032-metro-ghost-station.story
[11:40:26] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/people/colette.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/people/railway.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/places/archive.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/places/cordwain.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/places/tunnels.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/places/vesper.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e033-parade-day-gridlock/e033-parade-day-gridlock.story
[11:40:26] EDIT: File changed via Bash — capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.story
[11:40:26] EDIT: File changed via Bash — capability-stories/e035-hedge-witch-exam/e035-hedge-witch-exam.story
[11:40:26] EDIT: File changed via Bash — capability-stories/e036-mirror-court/e036-mirror-court.story
[11:40:26] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/floors/basement.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/floors/first.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/floors/ground.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/floors/second.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/floors/top.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/tenants/achterberg.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/tenants/dragomir.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/tenants/felix.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/tenants/hasp.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/tenants/ola.chord
[11:40:26] EDIT: File changed via Bash — capability-stories/e038-the-weather-guild/e038-the-weather-guild.story
[11:40:27] EDIT: File changed via Bash — capability-stories/e039-clockmakers-bridge/e039-clockmakers-bridge.story
[11:40:27] EDIT: File changed via Bash — capability-stories/e040-automaton-orchestra/e040-automaton-orchestra.story
[11:40:27] EDIT: File changed via Bash — capability-stories/e041-mill-at-stonebeck/e041-mill-at-stonebeck.story
[11:40:27] EDIT: File changed via Bash — capability-stories/e042-elevator-inspector/e042-elevator-inspector.story
[11:40:27] EDIT: File changed via Bash — capability-stories/e044-apothecarys-fire/e044-apothecarys-fire.story
[11:40:27] EDIT: File changed via Bash — capability-stories/e053-snow-school/e053-snow-school.story
[11:40:27] EDIT: File changed via Bash — capability-stories/e056-hospital-in-the-church/e056-hospital-in-the-church.story
[11:40:27] EDIT: File changed via Bash — capability-stories/e059-ice-road-sled/e059-ice-road-sled.story
[11:40:27] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/people/fetu.chord
[11:40:27] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/people/moana.chord
[11:40:27] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/people/neighbours.chord
[11:40:27] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/people/sterling.chord
[11:40:27] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/people/tomasi.chord
[11:40:27] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/regions/lagoon.chord
[11:40:27] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/regions/shore.chord
[11:40:27] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/regions/station.chord
[11:40:27] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/regions/village.chord
[11:40:27] EDIT: File changed via Bash — capability-stories/e072-ghost-of-the-galleon/e072-ghost-of-the-galleon.story
[11:40:27] EDIT: File changed via Bash — packages/bootstrap/src/adr-327-phase3-role.test.ts
[11:40:27] EDIT: File changed via Bash — packages/branch-tester/tests/adr-418-memory-in-walks.test.ts
[11:40:27] EDIT: File changed via Bash — packages/branch-tester/tests/character-words.test.ts
[11:40:27] EDIT: File changed via Bash — packages/branch-tester/tests/claim-predicates.test.ts
[11:40:27] EDIT: File changed via Bash — packages/branch-tester/tests/derived-shared-game-rows.test.ts
[11:40:27] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/claims/claim-bits-fixture.story
[11:40:27] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/claims/counter-fixture.story
[11:40:27] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/claims/inert-line-fixture.story
[11:40:27] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/claims/outside-set-fixture.story
[11:40:27] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/action-guards.story
[11:40:27] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/compose.story
[11:40:27] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/counterpart.story
[11:40:27] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/guard-defect.story
[11:40:27] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/identical-heads.story
[11:40:27] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/intercepting.story
[11:40:27] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/keys-and-names.story
[11:40:27] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/must-order.story
[11:40:27] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/no-vocabulary.story
[11:40:27] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/occurrence-ordinals.story
[11:40:27] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/phrase-ladder.story
[11:40:27] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/physical-state.story
[11:40:27] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/platform-words.story
[11:40:27] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/reach-nobody.story
[11:40:27] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/reach-nouns.story
[11:40:27] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/reach.story
[11:40:27] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/refused-body.story
[11:40:27] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/region-guard.story
[11:40:27] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/skip.story
[11:40:27] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/vine-defect.story
[11:40:27] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/vine.story
[11:40:27] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/end-state/end-state.story
[11:40:27] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/lens-ended/lens-ended.story
[11:40:27] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/lens-fixture/lens-fixture.story
[11:40:27] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/state-pins/state-pins.story
[11:40:27] EDIT: File changed via Bash — packages/character/tests/roundtrip/compiled-roundtrip.test.ts
[11:40:27] EDIT: File changed via Bash — packages/character/tests/roundtrip/id-translation.test.ts
[11:40:27] EDIT: File changed via Bash — packages/chord/tests/ac3-cloak-sweep.test.ts
[11:40:27] EDIT: File changed via Bash — packages/chord/tests/act-seats.test.ts
[11:40:27] EDIT: File changed via Bash — packages/chord/tests/act-statement.test.ts
[11:40:27] EDIT: File changed via Bash — packages/chord/tests/action-about-rows.test.ts
[11:40:27] EDIT: File changed via Bash — packages/chord/tests/adjacent-room.test.ts
[11:40:27] EDIT: File changed via Bash — packages/chord/tests/adr-289-d3-d10.test.ts
[11:40:27] EDIT: File changed via Bash — packages/chord/tests/adr-289-d5-d6.test.ts
[11:40:27] EDIT: File changed via Bash — packages/chord/tests/adr-289-d8.test.ts
[11:40:27] EDIT: File changed via Bash — packages/chord/tests/adr-320-phase4.test.ts
[11:40:27] EDIT: File changed via Bash — packages/chord/tests/adr-325-w1-make-wear.test.ts
[11:40:27] EDIT: File changed via Bash — packages/chord/tests/adr-327-phase1.test.ts
[11:40:27] EDIT: File changed via Bash — packages/chord/tests/adr-327-phase3.test.ts
[11:40:27] EDIT: File changed via Bash — packages/chord/tests/adr-329-d10-perform-step.test.ts
[11:40:27] EDIT: File changed via Bash — packages/chord/tests/adr-349-room-name.test.ts
[11:40:27] EDIT: File changed via Bash — packages/chord/tests/adr-359-d1-thing.test.ts
[11:40:27] EDIT: File changed via Bash — packages/chord/tests/adr-360-d3a-duplicate-exit.test.ts
[11:40:27] EDIT: File changed via Bash — packages/chord/tests/adr-360-exit-table.test.ts
[11:40:27] EDIT: File changed via Bash — packages/chord/tests/adr-360-room-groups.test.ts
[11:40:27] EDIT: File changed via Bash — packages/chord/tests/adr-362-d5-trailing-words.test.ts
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/adr-362-folds.test.ts
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/adr-366-vehicle-front-end.test.ts
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/adr-368-gerund-list.test.ts
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/adr-369-container-settings.test.ts
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/adr-371-settable-and-value-tail.test.ts
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/adr-372-counterpart-tail.test.ts
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/adr-372-topics-and-costs.test.ts
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/adr-373-physical-state.test.ts
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/adr-374-scope-senses.test.ts
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/adr-375-sailing-front-end.test.ts
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/adr-376-expanses-front-end.test.ts
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/adr-378-passages-front-end.test.ts
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/adr-392-trait-words.test.ts
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/adr-400-hearing-a-line-and-make-know.test.ts
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/adr-401-hearing-words.test.ts
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/adr-409-singular-plural-forms.test.ts
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/adr-418-memory-lines.test.ts
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/adr-421-who-speaks.test.ts
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/aka-placement.test.ts
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/analyzer-each-package.test.ts
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/analyzer-one-rule.test.ts
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/analyzer-phase-b.test.ts
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/analyzer-phase-c.test.ts
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/browser-classes.test.ts
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/change-state-pairing.test.ts
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/channel-capability.test.ts
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/channel-record.test.ts
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/channel-return.test.ts
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/character-declarations.test.ts
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/claims-cone.test.ts
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/claims.test.ts
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/clause-ids.test.ts
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/comments.test.ts
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/compile-gate-sweep.test.ts
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/completion.test.ts
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/composition-legality.test.ts
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/define-sound-heard.test.ts
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/dialogue-only-forms.test.ts
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/doors.test.ts
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/fixtures/cloak.story
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/fixtures/comments-golden.story
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/fixtures/compass.story
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/fixtures/door-basic.story
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/fixtures/door-redundant.story
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/fixtures/door-vignette.story
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/fixtures/drawbridge.story
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/fixtures/drawing-room.story
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/fixtures/each-compile.story
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/fixtures/each-iteration.story
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/fixtures/each-package.story
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/fixtures/emit-payload.story
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/fixtures/gatehouse.story
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/action-refusal-misplaced.story
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/ambiguous-ref.story
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/boolean-state.story
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/duplicate-clause.story
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/flag-entity.story
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/irreversible-state.story
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/is-word-readers.story
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/match-outside-each.story
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/negated-requirement.story
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/negated-state.story
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/noun-dispatch.story
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/quantifier-closed.story
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/refusal-after-mutation.story
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/shadow-state.story
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/slot-identity-test.story
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/state-collision.story
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/undeclared-state.story
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/unknown-value.story
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/fixtures/lexer-golden/alterations-counters.story
[11:40:28] EDIT: File changed via Bash — packages/chord/tests/fixtures/lexer-golden/browser-classes-surface.story
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/fixtures/lexer-golden/chord-4-0-3-surface.story
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/fixtures/lexer-golden/chord-4-2-0-surface.story
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/fixtures/lexer-golden/chord-4-surface.story
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/fixtures/lexer-golden/conversation-surface.story
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/fixtures/lexer-golden/folds-surface.story
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/fixtures/lexer-golden/presence-and-chapters-surface.story
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/fixtures/lexer-golden/story-core.story
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/fixtures/malformed/end-mismatch.story
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/fixtures/npc-behaviors.story
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/fixtures/owner-dispatch.story
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/fixtures/topic-basic.story
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/fixtures/topic-vignette.story
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/fixtures/trait-classification.story
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/fixtures/traits-basic.story
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/fixtures/use-combat.story
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/fixtures/zoo-actions.story
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/fixtures/zoo-phase-c.story
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/gh-359-detail-gate-timer-read.test.ts
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/gh-709-reversible-and-trait-change.test.ts
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/identity.test.ts
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/import.test.ts
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/landing.test.ts
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/patterns.test.ts
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/person-identity.test.ts
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/phrase-overlap.test.ts
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/phrasebooks.test.ts
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/places.test.ts
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/player-timers.test.ts
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/publish-readiness-phase3.test.ts
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/region-membership.test.ts
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/secret-letter-phase4-resolution.test.ts
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/servings-line.test.ts
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/setting-domains.test.ts
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/slot-spelling.test.ts
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/starts-state.test.ts
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/state-machine.test.ts
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/story-events-ir.test.ts
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/topics.test.ts
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/use-extensions.test.ts
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/validate-ir.test.ts
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/zoo-surfaces-phase1.test.ts
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/zoo-surfaces-phase2.test.ts
[11:40:29] EDIT: File changed via Bash — packages/chord/tests/zoo-surfaces-phase3.test.ts
[11:40:29] EDIT: File changed via Bash — packages/devkit/src/commands/lens-fix.test.ts
[11:40:29] EDIT: File changed via Bash — packages/devkit/src/commands/play.test.ts
[11:40:29] EDIT: File changed via Bash — packages/devkit/src/commands/test-tree-document.test.ts
[11:40:29] EDIT: File changed via Bash — packages/devkit/src/standalone/browser-core-build.test.ts
[11:40:29] EDIT: File changed via Bash — packages/devkit/src/standalone/manifest-browser-parity.test.ts
[11:40:29] EDIT: File changed via Bash — packages/devkit/tests/fixtures/claims-tier/claims-tier.story
[11:40:29] EDIT: File changed via Bash — packages/devkit/tests/fixtures/derived-fail/derived-no-vocabulary.story
[11:40:29] EDIT: File changed via Bash — packages/devkit/tests/fixtures/derived-pass/derived-skip.story
[11:40:29] EDIT: File changed via Bash — packages/devkit/tests/fixtures/import-basic/regions/harbor.chord
[11:40:29] EDIT: File changed via Bash — packages/platform-browser/tests/channel-restore-real-path.test.ts
[11:40:29] EDIT: File changed via Bash — packages/platform-browser/tests/fixtures/capture-parity.story
[11:40:29] EDIT: File changed via Bash — packages/platform-browser/tests/visual/fixtures/slot-visibility.story
[11:40:29] EDIT: File changed via Bash — packages/story-loader/tests/act-seat-table.test.ts
[11:40:29] EDIT: File changed via Bash — packages/story-loader/tests/action-about-rows.test.ts
[11:40:29] EDIT: File changed via Bash — packages/story-loader/tests/action-body.test.ts
[11:40:29] EDIT: File changed via Bash — packages/story-loader/tests/actor-target-collision.test.ts
[11:40:29] EDIT: File changed via Bash — packages/story-loader/tests/adjacent-room-runtime.test.ts
[11:40:29] EDIT: File changed via Bash — packages/story-loader/tests/admittance-and-passage-key.test.ts
[11:40:29] EDIT: File changed via Bash — packages/story-loader/tests/adr-289-d10-runtime.test.ts
[11:40:29] EDIT: File changed via Bash — packages/story-loader/tests/adr-289-d4-player.test.ts
[11:40:29] EDIT: File changed via Bash — packages/story-loader/tests/adr-289-d6-backstop.test.ts
[11:40:29] EDIT: File changed via Bash — packages/story-loader/tests/adr-289-d8.test.ts
[11:40:29] EDIT: File changed via Bash — packages/story-loader/tests/adr-320-d10-interruption.test.ts
[11:40:29] EDIT: File changed via Bash — packages/story-loader/tests/adr-320-phase10-threads.test.ts
[11:40:29] EDIT: File changed via Bash — packages/story-loader/tests/adr-320-phase7.test.ts
[11:40:29] EDIT: File changed via Bash — packages/story-loader/tests/adr-320-phase8.test.ts
[11:40:29] EDIT: File changed via Bash — packages/story-loader/tests/adr-320-phase9.test.ts
[11:40:29] EDIT: File changed via Bash — packages/story-loader/tests/adr-325-w1-make-wear.test.ts
[11:40:29] EDIT: File changed via Bash — packages/story-loader/tests/adr-327-ac2-execution-entry.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/adr-327-actor-match.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/adr-328-npc-dialogue-scene.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/adr-329-act-statement.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/adr-329-d10-perform-step.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/adr-329-goal-steps.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/adr-330-chapters.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/adr-332-arrival-reaction.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/adr-332-turn-bands.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/adr-333-descriptions-id-mode.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/adr-333-provenance-stamp.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/adr-349-location-names.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/adr-359-d1-thing.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/adr-362-folds-load.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/adr-368-action-span.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/adr-371-settable.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/adr-372-counterpart-runtime.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/adr-372-request-consult-buy-runtime.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/adr-373-physical-state-runtime.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/adr-374-lamps-sound-runtime.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/adr-374-scope-senses-runtime.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/adr-375-sailing-runtime.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/adr-376-expanses-player.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/adr-376-expanses-runtime.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/adr-378-passages-runtime.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/adr-388-keys-by-name.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/adr-388-reconcile.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/adr-388-save-edit-restore.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/adr-389-validate-ir-seam.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/adr-390-start-block-role.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/adr-392-trait-words-runtime.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/adr-400-perception-for-every-actor.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/adr-401-action-sounds.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/adr-401-hearing-is-authored.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/adr-401-hearing-words.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/adr-409-forms-runtime.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/adr-418-every-actor-remembers.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/adr-421-who-speaks.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/answered-prompt.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/arrange.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/authored-move-order.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/authorial-move-describes.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/bare-verb-dispatch.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/bare-verb-forms-retired.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/blocked-exit-compose.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/bracket-variants.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/change-match-undeclared-state.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/change-platform-state.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/channel-record.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/character-dialogue.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/closed-container-contents.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/composed-clause-order.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/cuttable.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/death-constructs.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/determiners-and-all.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/dispatch-slot-names.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/docs-examples-load.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/door-actions.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/entering-on-things.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/entity-scoped-refusal.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/entityless-dispatch.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/examine-self-detail.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/fixtures/snippet-gate.story
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/formatting.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/gate-asks-the-matcher.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/gate-failures.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/gerund-fail-fast.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/gh-1039-deflect-in-a-row.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/gh-275-subject-change-occasion.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/gh-364-entity-description-markers.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/gh-365-372-region-gate-offstage-timer.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/gh-370-366-select-on-state-collision.test.ts
[11:40:30] EDIT: File changed via Bash — packages/story-loader/tests/gh-371-strategy-progress-per-phrase.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/gh-572-emitted-nothing-variant.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/gh-711-spoken-lines-and-parting.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/gh-713-sound-heard-lines.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/gh-724-emit-prints-nothing.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/gone-semantics.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/held-command.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/ir-id-attribute.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/is-word-conformance.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/issue-1031-goal-line-variants.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/landing-runtime.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/language-words-at-install.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/lines-by-manner-real-path.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/lines-that-went-blank.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/list-separators.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/lists-and-pronouns.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/live-derived.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/loader.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/lockable-key.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/manner-beat-renders.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/npc-inventory-scope.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/npc-talks-to-player.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/offstage-phrase-renders.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/on-after-pair.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/one-way-exit.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/ownership-runtime.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/parser-words-and-sentences-from-language.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/passage-block-runtime.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/person-identity.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/phrasebooks-runtime.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/places-runtime.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/presence-sourcing.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/proper-things.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/publish-readiness-phase10.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/publish-readiness-phase11.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/publish-readiness-phase12.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/publish-readiness-phase3.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/pulling-every-time.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/quickwin-adjectives.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/ranking-skipped-optional.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/ranking-specificity-first.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/readings-ranked-by-nouns.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/region-is-in.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/rule-spec-registration.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/runtime-guards.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/runtime-sections.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/runtime.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/seat-registration.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/select-ids.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/servings-line.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/slot-extent-search.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/starts-state.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/story-is-state.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/take-from-container.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/trait-change-composer-state.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/two-pass-routing.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/two-traits-one-story-action.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/unlisted-holder.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/variant-markers.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/vehicle-commands.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/vehicle-facts.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/vehicle-lowering.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/vehicle-machine.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/while-gate-d8.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/world-build-steps.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/zoo-surfaces-phase1.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/zoo-surfaces-phase2.test.ts
[11:40:31] EDIT: File changed via Bash — packages/story-loader/tests/zoo-surfaces-phase3.test.ts
[11:40:31] EDIT: File changed via Bash — packages/world-index/tests/adr-409-forms.test.ts
[11:40:31] EDIT: File changed via Bash — packages/world-index/tests/branches.test.ts
[11:40:31] EDIT: File changed via Bash — packages/world-index/tests/endings.test.ts
[11:40:31] EDIT: File changed via Bash — packages/world-index/tests/incomplete.test.ts
[11:40:31] EDIT: File changed via Bash — packages/world-index/tests/loader-semantics.test.ts
[11:40:32] EDIT: File changed via Bash — packages/world-index/tests/locate.test.ts
[11:40:32] EDIT: File changed via Bash — packages/world-index/tests/multi-arm-gates.test.ts
[11:40:32] EDIT: File changed via Bash — packages/world-index/tests/outside-exits.test.ts
[11:40:32] EDIT: File changed via Bash — packages/world-index/tests/prose.test.ts
[11:40:32] EDIT: File changed via Bash — packages/world-index/tests/readers.test.ts
[11:40:32] EDIT: File changed via Bash — packages/world-index/tests/roles.test.ts
[11:40:32] EDIT: File changed via Bash — packages/world-index/tests/unnamed.test.ts
[11:40:32] EDIT: File changed via Bash — scripts/__tests__/cli-chord-seed.test.ts
[11:40:32] EDIT: File changed via Bash — scripts/__tests__/fixtures/check-chord-snippets/snapshots/chapter-01/fixture.story
[11:40:32] EDIT: File changed via Bash — stories/character-acceptance/chord/p10-threads.story
[11:40:32] EDIT: File changed via Bash — stories/character-acceptance/chord/phase8-scenes.story
[11:40:32] EDIT: File changed via Bash — stories/cloak-of-darkness/cloak.story
[11:40:32] EDIT: File changed via Bash — stories/eating-removal-test/eating-removal-test.story
[11:40:32] EDIT: File changed via Bash — stories/expanses/expanses.story
[11:40:32] EDIT: File changed via Bash — stories/friendly-zoo/zoo.story
[11:40:32] EDIT: File changed via Bash — stories/grammar-alterations/grammar-alterations.story
[11:40:32] EDIT: File changed via Bash — stories/hunger-demo/hunger-demo.story
[11:40:32] EDIT: File changed via Bash — stories/nautical/nautical.story
[11:40:32] EDIT: File changed via Bash — stories/presence-test/presence-test.story
[11:40:32] EDIT: File changed via Bash — stories/sailing/sailing.story
[11:40:32] EDIT: File changed via Bash — stories/thealderman/chord/thealderman.story
[11:40:32] EDIT: File changed via Bash — stories/trait-classification-test/trait-classification-test.story
[11:40:32] EDIT: File changed via Bash — stories/trait-field-test/trait-field-test.story
[11:40:32] EDIT: File changed via Bash — stories/vehicles/vehicles.story
[11:40:32] EDIT: File changed via Bash — test-stories/bazaar/bazaar.story
[11:40:32] EDIT: File changed via Bash — test-stories/drawing-room/drawing-room.story
[11:40:32] EDIT: File changed via Bash — test-stories/ferry/ferry.story
[11:40:32] EDIT: File changed via Bash — test-stories/guardroom/guardroom.story
[11:40:32] EDIT: File changed via Bash — test-stories/lodge/lodge.story
[11:40:32] EDIT: File changed via Bash — test-stories/orchard/orchard.story
[11:40:32] EDIT: File changed via Bash — test-stories/orchard/seeded/orchard-T.story
[11:40:32] EDIT: File changed via Bash — test-stories/orchard/seeded/orchard-U.story
[11:40:32] EDIT: File changed via Bash — test-stories/orchard/seeded/orchard-Z.story
[11:40:32] EDIT: File changed via Bash — test-stories/quay/quay.story
[11:40:32] EDIT: File changed via Bash — test-stories/quay/seeded/quay-clock.story
[11:40:32] EDIT: File changed via Bash — test-stories/quay/seeded/quay-empty.story
[11:40:32] EDIT: File changed via Bash — test-stories/quay/seeded/quay-no-banner.story
[11:40:32] EDIT: File changed via Bash — test-stories/quay/seeded/quay-no-look.story
[11:40:32] EDIT: File changed via Bash — test-stories/quay/seeded/quay-no-prologue.story
[11:40:32] EDIT: File changed via Bash — test-stories/quay/seeded/quay-prologue-cycling.story
[11:40:32] EDIT: File changed via Bash — test-stories/quay/seeded/quay-prologue-literal.story
[11:40:32] EDIT: File changed via Bash — test-stories/quay/seeded/quay-prologue-paragraphs.story
[11:40:32] EDIT: File changed via Bash — test-stories/quay/seeded/quay-prologue-verse.story
[11:40:32] EDIT: File changed via Bash — test-stories/quay/seeded/quay-reordered.story
[11:40:32] EDIT: File changed via Bash — test-stories/quay/seeded/quay-verse-turn.story
[11:40:32] EDIT: File changed via Bash — test-stories/refectory/refectory.story
[11:40:32] EDIT: File changed via Bash — test-stories/scullery/scullery.story
[11:40:32] EDIT: File changed via Bash — test-stories/signwriter/seeded/signwriter-block-platform.story
[11:40:32] EDIT: File changed via Bash — test-stories/signwriter/seeded/signwriter-block-prefix.story
[11:40:32] EDIT: File changed via Bash — test-stories/signwriter/seeded/signwriter-block-repeat.story
[11:40:32] EDIT: File changed via Bash — test-stories/signwriter/seeded/signwriter-block-spelling.story
[11:40:32] EDIT: File changed via Bash — test-stories/signwriter/seeded/signwriter-description-marker.story
[11:40:32] EDIT: File changed via Bash — test-stories/signwriter/seeded/signwriter-full-class.story
[11:40:32] EDIT: File changed via Bash — test-stories/signwriter/seeded/signwriter-present-marker.story
[11:40:32] EDIT: File changed via Bash — test-stories/signwriter/seeded/signwriter-prose-bracket.story
[11:40:32] EDIT: File changed via Bash — test-stories/signwriter/seeded/signwriter-second-block.story
[11:40:32] EDIT: File changed via Bash — test-stories/signwriter/seeded/signwriter-unregistered.story
[11:40:32] EDIT: File changed via Bash — test-stories/signwriter/signwriter.story
[11:40:32] EDIT: File changed via Bash — test-stories/stationer-outside.chord
[11:40:32] EDIT: File changed via Bash — test-stories/stationer/back-shelf.chord
[11:40:32] EDIT: File changed via Bash — test-stories/stationer/stationer.story
[11:40:32] EDIT: File changed via Bash — test-stories/stationer/stockroom/ledger.chord
[11:40:32] EDIT: File changed via Bash — test-stories/tollhouse/tollhouse.story
[11:40:32] EDIT: File changed via Bash — test-stories/typesetter/seeded/broken-and-error/typesetter.story
[11:40:32] EDIT: File changed via Bash — test-stories/typesetter/seeded/not-imported/typesetter.story
[11:40:32] EDIT: File changed via Bash — test-stories/typesetter/seeded/two-broken/typesetter.story
[11:40:32] EDIT: File changed via Bash — test-stories/typesetter/seeded/typed-in-story/typesetter.story
[11:40:32] EDIT: File changed via Bash — test-stories/typesetter/typesetter.story
[11:40:32] EDIT: File changed via Bash — tools/explorer-probe/fixtures/declared-state-fixture/declared-state-fixture.story
[11:40:32] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/ChordCompletionServiceRealPathTests.cs
[11:40:32] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/ComposeProblemsTests.cs
[11:40:32] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/EditorHighlightRouteTests.cs
[11:40:33] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/PhraseRenameTests.cs
[11:40:33] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/PhraseWrittenWhereUsedTests.cs
[11:40:33] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/StoryBuildReportTests.cs
[11:40:33] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/WorldIncompleteRealPathTests.cs
[11:40:33] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/WorldSourceEditTests.cs
[11:40:33] EDIT: File changed via Bash — tools/ide/web/testing-surface/tests/ac-signoff-cli.test.ts
[11:40:33] EDIT: File changed via Bash — tools/ide/web/testing-surface/tests/tree-session-real-path.test.ts
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/cookbook/containers-and-locks/locking-and-unlocking-with-a-key/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/cookbook/containers-and-locks/opening-with-a-tool-in-the-command/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/cookbook/devices-and-tools/cutting/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/cookbook/devices-and-tools/digging/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/cookbook/devices-and-tools/switching-on-and-off/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/cookbook/devices-and-tools/turning/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/cookbook/manipulation/putting-and-inserting/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/cookbook/manipulation/taking-and-dropping/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/cookbook/movement/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/cookbook/senses/examining-and-searching/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/cookbook/senses/listening-and-smelling/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/cookbook/social/attacking/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/cookbook/social/giving-and-showing/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/cookbook/social/throwing/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/cookbook/wearing/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/getting-started/first-story/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/guide/behavior/on-and-after/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/guide/behavior/the-statements/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/guide/behavior/topic-tables/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/guide/behavior/what-a-clause-can-bind/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/guide/characters-and-conversation/conscience/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/guide/characters-and-conversation/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/guide/characters-and-conversation/feelings-and-knowledge/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/guide/characters-and-conversation/goals/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/guide/characters-and-conversation/influence-and-face-acts/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/guide/characters-and-conversation/interruptions/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/guide/characters-and-conversation/memory/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/guide/characters-and-conversation/mood/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/guide/characters-and-conversation/personality-and-temperament/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/guide/characters-and-conversation/principles/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/guide/flow/scoring/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/guide/flow/state-machines/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/guide/vocabulary/comments/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/guide/vocabulary/define-trait/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/guide/vocabulary/use/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/guide/world/brackets-in-prose/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/guide/world/creating-things/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/guide/world/doors/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/guide/world/exits-and-blocked-exits/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/guide/world/expanses/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/guide/world/kinds-traits-and-settings/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/guide/world/people/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/guide/world/per-entity-phrase-overrides/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/guide/world/placing-and-wearing/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/guide/world/prose-paragraphs-and-markers/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/guide/world/sailing/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/guide/world/scores-live-on-owners/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/guide/world/sound-music-and-images/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/guide/world/starting-state/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/guide/world/states/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/guide/world/the-player-role/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/guide/world/vehicles/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/stdlib/containers/locking-and-unlocking/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/stdlib/containers/openable-lockable-door/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/stdlib/containers/opening-and-closing/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/stdlib/death/kill-the-player/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/stdlib/devices/switching-on-and-off/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/stdlib/manipulation/cutting-and-digging/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/stdlib/manipulation/giving-and-showing/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/stdlib/manipulation/lowering-and-raising/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/stdlib/manipulation/pushing-pulling-touching/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/stdlib/manipulation/putting-and-inserting/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/stdlib/manipulation/removing/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/stdlib/manipulation/taking-and-dropping/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/stdlib/manipulation/throwing/content.mdx
[11:40:33] EDIT: File changed via Bash — website/src/app/chord/stdlib/meta/content.mdx
[11:40:34] EDIT: File changed via Bash — website/src/app/chord/stdlib/movement/climbing/content.mdx
[11:40:34] EDIT: File changed via Bash — website/src/app/chord/stdlib/movement/entering-and-exiting/content.mdx
[11:40:34] EDIT: File changed via Bash — website/src/app/chord/stdlib/movement/going/content.mdx
[11:40:34] EDIT: File changed via Bash — website/src/app/chord/stdlib/npcs/attacking-and-combat/content.mdx
[11:40:34] EDIT: File changed via Bash — website/src/app/chord/stdlib/npcs/eating-and-drinking/content.mdx
[11:40:34] EDIT: File changed via Bash — website/src/app/chord/stdlib/npcs/hiding/content.mdx
[11:40:34] EDIT: File changed via Bash — website/src/app/chord/stdlib/npcs/talking-asking-telling/content.mdx
[11:40:34] EDIT: File changed via Bash — website/src/app/chord/stdlib/plugins/npc-and-state-machine-plugins/content.mdx
[11:40:34] EDIT: File changed via Bash — website/src/app/chord/stdlib/plugins/scheduler/content.mdx
[11:40:34] EDIT: File changed via Bash — website/src/app/chord/stdlib/senses/listening-and-smelling/content.mdx
[11:40:34] EDIT: File changed via Bash — website/src/app/chord/stdlib/senses/looking-and-examining/content.mdx
[11:40:34] EDIT: File changed via Bash — website/src/app/chord/stdlib/senses/searching-and-reading/content.mdx
[11:40:34] EDIT: File changed via Bash — website/src/app/chord/stdlib/traits/structural-traits/content.mdx
[11:40:34] EDIT: File changed via Bash — website/src/app/chord/stdlib/wearing/wearing-and-taking-off/content.mdx
[11:40:34] EDIT: File changed via Bash — website/src/app/learn/fernhill/browser/content.mdx
[11:40:34] EDIT: File changed via Bash — website/src/app/learn/fernhill/endings/content.mdx
[11:40:34] EDIT: File changed via Bash — website/src/app/learn/fernhill/people/content.mdx
[11:40:34] EDIT: File changed via Bash — website/src/app/learn/fernhill/state/content.mdx
[11:40:34] EDIT: File changed via Bash — website/src/app/learn/fernhill/things/content.mdx
[11:40:34] EDIT: File changed via Bash — website/src/app/learn/fernhill/world/content.mdx
[11:40:34] EDIT: File changed via Bash — website/src/app/playground/examples.ts
[11:41:40] EDIT: File changed via Bash — packages/chord/src/ir.ts
[11:42:28] TEST: Tests failed — 41 passed 610 passed
[11:46:29] EDIT: File changed via Bash — packages/chord/src/analyzer/entity/interrupts.ts
[11:46:29] EDIT: File changed via Bash — packages/chord/src/analyzer/entity/memory-lines.ts
[11:46:29] EDIT: File changed via Bash — packages/chord/src/analyzer/entity/prose.ts
[11:46:29] EDIT: File changed via Bash — packages/chord/src/name-in-sentence.ts
[11:46:29] EDIT: File changed via Bash — packages/if-domain/src/phrase.ts
[11:46:29] EDIT: File changed via Bash — packages/lang-en-us/src/assembler/english-assembler.ts
[11:46:29] EDIT: File changed via Bash — packages/stdlib/src/utils/noun-phrase.ts
[11:46:29] EDIT: File changed via Bash — packages/world-model/src/traits/identity/identityTrait.ts
[11:46:29] EDIT: File changed via Bash — tools/explorer-probe/plan.js
[11:46:42] EDIT: File changed via Bash — packages/story-loader/tests/player-timers-runtime.test.ts
[11:47:37] EDIT: File changed via Bash — packages/chord/tests/flag-entity.test.ts
[11:47:37] EDIT: File changed via Bash — packages/chord/tests/lexer-golden.test.ts
[11:48:18] TEST: Tests passed — 112 passed 1776 passed 41 passed 610 passed
[11:48:19] EDIT: File changed via Bash — packages/chord/tests/__snapshots__/analyzer-each-package.test.ts.snap
[11:48:19] EDIT: File changed via Bash — packages/chord/tests/__snapshots__/analyzer-phase-b.test.ts.snap
[11:48:19] EDIT: File changed via Bash — packages/chord/tests/__snapshots__/analyzer.test.ts.snap
[11:48:19] EDIT: File changed via Bash — packages/chord/tests/__snapshots__/parser-each-package.test.ts.snap
[11:48:19] EDIT: File changed via Bash — packages/chord/tests/__snapshots__/parser-phase-b.test.ts.snap
[11:48:19] EDIT: File changed via Bash — packages/chord/tests/__snapshots__/parser.test.ts.snap
[11:48:19] EDIT: File changed via Bash — packages/chord/tests/__snapshots__/zoo-phase-c-parse.test.ts.snap
[11:48:19] EDIT: File changed via Bash — packages/chord/tests/fixtures/lexer-golden/lexer-golden.json
[11:48:53] EDIT: File changed via Bash — packages/chord/tests/adr-276-acceptance.test.ts
[11:48:53] EDIT: File changed via Bash — packages/chord/tests/noun-dispatch-acceptance.test.ts
[11:48:53] EDIT: File changed via Bash — packages/story-loader/tests/topic-elegance.test.ts
[11:49:26] TEST: Tests passed — 136 passed 2359 passed 231 passed 2065 passed
[11:50:10] EDIT: File changed via Bash — packages/chord/chord.ebnf
[11:50:10] EDIT: File changed via Bash — packages/chord/src/version.ts
[11:50:10] EDIT: File changed via Bash — packages/chord/tests/language-version.test.ts
[11:50:10] EDIT: File changed via Bash — packages/devkit/templates/story-chord/story.story.template
[11:50:10] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/WorldSourceEdit.cs
[11:50:58] EDIT: File changed via Bash — docs/work/reduced-chord-syntax/capabilities.md
[11:50:58] EDIT: File changed via Bash — scripts/__tests__/reduce-chord.test.ts
[11:50:58] EDIT: File changed via Bash — test-stories/tollhouse/tollhouse.test-set.md
[11:50:58] EDIT: File changed via Bash — test-stories/tollhouse/tollhouse.tests/tllmain1.json
[11:51:47] BUILD: Build passed — cd /Users/david/repos/sharpee; S=/private/tmp/claude-501/s/464778316634/scratchp
[11:52:03] TEST: Tests failed — 2 failed 27 passed 7 failed 233 passed 1715 passed 10 failed 22 passed 1 passed
[11:52:03] EDIT: File changed via Bash — scripts/__tests__/fixtures/check-chord-snippets/edition/parts/part-1/01-fixture.md
[11:54:39] TEST: Tests ran (status unverified) — cd /Users/david/repos/sharpee; S=/private/tmp/claude-501/s/464778316634/scratchp
[11:58:55] TEST: Tests ran (status unverified) — cd /Users/david/repos/sharpee; S=/private/tmp/claude-501/s/464778316634/scratchp
[12:16:22] EDIT: File changed via Bash — capability-stories/e004-auction-lot-forty/e004-auction-lot-forty.tests/1qb4frgc.json
[12:16:22] EDIT: File changed via Bash — capability-stories/e026-whale-road/e026-whale-road.tests/4ovlhb1h.json
[12:16:22] EDIT: File changed via Bash — capability-stories/e026-whale-road/e026-whale-road.tests/64jii4vd.json
[12:16:22] EDIT: File changed via Bash — packages/branch-tester/src/claims/claim-vocabulary.ts
[12:16:22] EDIT: File changed via Bash — packages/chord/src/index.ts
[12:16:22] EDIT: File changed via Bash — packages/world-index/src/refusal.ts
[12:17:11] BUILD: Build passed — cd /Users/david/repos/sharpee; S=/private/tmp/claude-501/s/464778316634/scratchp
[12:19:04] TEST: Tests passed — 240 passed 29 passed
[12:23:30] BUILD: Build passed — cd /Users/david/repos/sharpee; S=/private/tmp/claude-501/s/464778316634/scratchp
[12:23:30] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/TransactionRouteTests.cs
[12:24:39] TEST: Tests ran (status unverified) — cd /Users/david/repos/sharpee; S=/private/tmp/claude-501/s/464778316634/scratchp
[12:24:40] EDIT: File changed via Bash — docs/architecture/chord-grammar-changes.md
[12:24:40] EDIT: File changed via Bash — docs/work/reduced-chord-syntax/by-hand.md
[12:24:40] EDIT: File changed via Bash — docs/work/reduced-chord-syntax/census.md
[12:24:40] EDIT: File changed via Bash — docs/work/reduced-chord-syntax/release-note-entries.md
[12:25:14] TEST: Tests passed — 2361 passed 14 passed 31 passed
[12:26:48] TEST: Tests failed — 1 failed 390 passed 1 failed 33 passed
[12:26:55] EDIT: File changed via Bash — tools/ide/web/testing-surface/tests/lens-real-path.test.ts
[12:26:59] TEST: Tests passed — 391 passed 34 passed
[12:29:01] EDIT: File changed via Bash — docs/context/session-20270101-0529-reduced-chord-syntax.md
[12:30:54] TEST: Tests passed — 14 passed 166 passed
[12:31:24] GIT: Git operation — bash /Users/david/.claude/scripts/git-commit.sh --push > /private/tmp/claude-501
```
