# Session Summary: 2026-12-31 - reduced-chord-syntax (started 22:29 CST)

## Goals
- Review the unapproved plan to build ADR-423, the reduced Chord syntax, and correct it.
- After David's approval, do Phase 1: the census, the check of each change against the code, the target grammar and the list of capabilities.
- Do Phase 2: the conversion script, the comparison of compiled stories, and the capability stories with their check.
- Do Phase 3: take every `end` line out of Chord.

## Phase Context
- **Plan**: Build ADR-423, the reduced Chord syntax (`docs/work/reduced-chord-syntax/plan.md`), 17 phases
- **Phases executed**: Phase 1, "Census, the check of each change against the code, and the target grammar", Phase 2, "The conversion tool and the IR comparison", and Phase 3, "No block has an `end` line" (all Large). All three are DONE in the plan.
- **Tool calls used**: 272 of 400 in the state file at this write
- **Phase outcome**: All three completed. Phase 4 is CURRENT (since 2027-01-01) and not started.
- **Out-of-scope changes** (printed by the flip of Phase 3; the flip of Phase 2 printed none):
  - out of scope: packages/character/tests/roundtrip/{compiled-roundtrip,id-translation,normative-roundtrip}.test.ts
  - out of scope: packages/chord/src/{ast,claims,ir,version}.ts
  - out of scope: scripts/check-chord-snippets.cjs
  - out of scope: scripts/g3-fernhill-browser-proof.mjs
  - out of scope: scripts/reduce-chord.mjs
  - out of scope: tools/ide/PaneHost/README.md
  - out of scope: tools/ide/PaneHost/Shell/{OverrideSourceEdit,PhraseSourceEdit}.cs
  - out of scope: tools/ide/web/testing-surface/tests/{ac-signoff-cli,tree-session-real-path}.test.ts
  - out of scope: website/src/app/learn/fernhill/{browser,endings,people,state,things,time,world}/content.mdx
  - out of scope: website/src/app/playground/examples.ts

## Completed

### The plan reviewed, corrected and approved
- The review found five corrections the plan required, and several smaller ones. David asked for all of them, including splitting Phase 5 in two. Phase 5 is now "Each reason is a clause of its own" and Phase 6 is "A story's own action has default responses". The later phases were renumbered.
- The Secret Letter is out of the plan. David: "secret letter is not a complete story and not a testable line". Recorded under Ruling 2.
- David approved the plan ("approve", then "proceed" on 2027-01-01).

### Phase 1
- `census.md`: the old forms counted, the baselines, each change checked against the code, the files that do not compile, and what each open issue the plan meets does today.
- `capabilities.md`: 327 rows, 257 in part 1 (this plan) and 70 in part 2 (the gaps, a later plan).
- `reduced-chord.ebnf`: the target grammar, 231 productions, no defect found by the grammar reader.
- `check-target.mjs`: reads the examples of ADR-423 and the examination with the target grammar, and refuses a clause on asking or telling that does not say what it is about. The grammar's notation cannot say that rule.
- A dated note on ADR-423 names the working grammar.

### Baselines
Each was run once on 2027-01-01, at `88a226f10`, before Phase 1 was committed. The logs are in `logs/reduced-chord-syntax/`, which is not committed. The results were read from the logs.

| Suite | Result | Log written |
|---|---|---|
| `test:ci` | 74 of 74 tasks, 71 of them from turbo's cache | 03:38 |
| `pnpm test:scripts` | 201 tests passed | 03:39 |
| Testing surface | 386 tests passed | 03:40 |
| PaneHost.Tests | 1,439 tests passed | 03:49 |
| Dungeo chain | 949 tests passed | 03:37 |
| Dungeo unit transcripts, seed 42 | 1,715 of 1,737 passed, 10 failed, 10 expected failures, 2 skipped, 2 transcripts in error | 03:37 |
| The eight test stories with a tree | all passed | 03:37 |
| The four `./repokit` checks | all passed | 03:37 |

Later phases compare the Dungeo unit transcripts with these numbers, not with a clean run.

### Phase 2
- `scripts/reduce-chord.mjs` has four commands. `ir` compiles every Chord file in the set and writes the result without source positions. `compare` lists what differs between two such sets. `rewrite` applies a named rewrite, and writes only when given `--write`. `census` counts the old forms.
- Its first rewrite takes out `end` lines. The dry run in Phase 2 found 8,584 in 471 Chord files, 4,752 of them in the 351 files the census counted. Phase 3 then ran it.
- `capability-stories/` holds the examination's 48 stories, copied from the archive with their test trees: 13,133 cards. Their personal content is all invented by the examination, and nothing private is in them. 150 claims were added, and the cards were pinned through branch-tester's canonical writer [reported by session, unverified].
- `scripts/check-capabilities.mjs` plays those stories and checks each row of `capabilities.md` that is due. The "Shown by" column is filled for the 199 rows of 4.5.0: 186 name a card and 13 name a package test. The other 128 rows were not due in Phase 2.
- The check was run twice, the second time with a log (`logs/reduced-chord-syntax/phase-2-check-capabilities.log`): 199 rows passed, and all 13,133 cards passed. The second run also reported C38 as having no card, because Phase 3 had become CURRENT. Phase 3 wrote that card.
- `pnpm test:scripts`: 230 tests in 29 files passed (event log, 2027-01-01 04:09:40; `phase-2-test-scripts.log`). Phase 1 had 201 in 27. Four more tests were added after this run.
- The compiled stories from before Phase 3 are in `logs/reduced-chord-syntax/ir-before-phase-3/`: 395 compiled files, not committed. The ones after it are in `ir-after-phase-3/` beside it, for Phase 4 to compare with.

### Phase 3
- A block now ends where its indent does. A line with only `or`, at the indent of the block's first line, carries the block on. The compiler refuses every `end` line with `parse.removed-end-line` and says to take it out.
- Lines taken out: 8,584 in 471 Chord files, 318 in 114 website pages, and 2,485 in 377 test files and the playground.
- The compare command, repeated at 04:48, covers 396 files. Seven differ: the new `tollhouse`, and six files whose planted mistake was in their `end` lines. Every file that compiled before gives the same result, positions aside.
- `TEST-001-J` and `TEST-002-E` of the seeded UPPS stories now compile, so they no longer hold the mistake their README names. They were left as they are, as the record of a finished study. Three malformed fixtures were rewritten to hold an `end` line that is refused.
- `test-stories/tollhouse/` is new, with six cards. Among them are TOUCH BELL three times and LOOK, whose paragraph has a source line starting with "end".
- A clause with nothing under it is now refused. It used to compile as an empty clause that did nothing in play.
- The plan had missed the code that writes and checks claims files, two writers in Chord Ava, the Fernhill tutorial and the playground. All were converted.
- The Secret Letter is out of the four suites that read it.
- `release-note-entries.md` is new and holds what authors will see.
- The last runs, all 2027-01-01, read from the logs in `logs/reduced-chord-syntax/`:

| Suite | Phase 1 | Phase 3 | Log written |
|---|---|---|---|
| `test:ci` | 74 of 74 tasks | 74 of 74 tasks, 46 from turbo's cache | 04:28 |
| `pnpm test:scripts` | 201 tests | 234 tests | 04:29 |
| Testing surface | 386 tests | 391 tests | 04:29 |
| PaneHost.Tests, whole run | 1,439 tests | 1,436 of 1,440 | 04:43 |
| PaneHost.Tests, the four classes corrected afterwards | | 94 of 94 | 04:46 |
| Dungeo chain | 949 tests | 949 tests | 04:30 |
| Dungeo unit transcripts, seed 42 | 1,715 of 1,737 | the same counts and the same failures | 04:30 |
| Test stories with a tree | eight pass | nine pass, `tollhouse` among them | 04:23 |
| `check-capabilities.mjs` | | 200 rows and 13,139 cards pass, 127 rows not due, 89 derived rule tests fail as before | 04:30 |
| The four `./repokit` checks (aliases, grammar, protocol, manifest) | pass | each exits 0 (`phase-3-checks.log`) | 04:49 |

PaneHost.Tests has not had a whole run in which every test passed since the last corrections. Those corrections were in test files only. Phase 4 changes Chord Ava and will run the suite whole.

## Key Decisions

### 1. The corrected grammar is a working copy (Ruling 1, answered by David)
It lives in the plan's folder, is used only during the build, and is archived with the plan. Each phase copies its part into `packages/chord/chord.ebnf`. The draft in the archive is unchanged.

### 2. The Secret Letter is not converted or used as a test (David)
It is listed with the files the plan leaves alone.

### 3. Every story but the Secret Letter is converted (Ruling 2)
David: "convert all except secret letter, keep the script, and commit". The session read this as option a of Ruling 2: choices of content in Fernhill, the Family Zoo and Wumpus are listed for David and not made by Claude. David was told of that reading and did not object.

### 4. The conversion script stays in `scripts/` (Ruling 3, answered by David)
Nothing reads it after the merge.

### 5. Phase 3 includes the claims files
David said "commit phase 2, rewrite the fixtures". The session read this as their go for Phase 3, with the claims code included.

### 6. The failing tests were corrected, and more was converted (David)
After the first round of failures David answered "a": correct them all, convert the tutorial and the playground, and refresh Chord Ava's toolchain. The later PaneHost corrections were made under the same answer.

## Findings to carry forward
The detail is in `census.md`, sections 3 to 8.

- This plan settles 15 gaps, not 17. The other two (G5 and G17) belong to ADR-424, which this plan does not build.
- Change 20 (several exits in one direction) starts from ADR-378 D3's condition on an exit. A computed exit has one door for each direction, so two lines through two doors also need a change in world-model.
- Change 22 (a vehicle's arrival) needs stdlib, because a vehicle the player drives records no arrival.
- Phase 10 now also mends `when <vehicle> moves` (issue 1079). David was told and did not object.
- Issue 999 does not behave as filed for a clause that refuses: the trait on the second thing was asked all three times. Phase 7 checks the other kinds of clause before the issue is closed or corrected.
- ADR-220 is out of date about exits (issue 1019). What it should say waits for David.
- Some planted mistakes in the seeded stories and fixtures stop being mistakes under the new syntax. Each phase lists the ones it touches, and David says what happens to each.
- 89 derived rule tests fail in 26 of the capability stories before any change (the same log). These are the tests `./sharpee test` works out from a story's clauses. `check-capabilities.mjs` prints their number and does not fail on it. Later phases compare with 89.

## Next Phase
- **Phase 4**: "Names". The article on the `create` line is printed as written, `singular` and `plural` are written only where the article does not tell, a name is read with or without its article, and a long list of rooms gets an indented section.
- **Tier**: Large (400 tool-call budget)
- **Entry state**: not met. Phase 3 is DONE, and Phase 4 has not started. It waits for David's answers to three questions, which were put to him and not answered before he finalized:
  1. **Ruling 4**: what the compiler does with `singular` or `plural` where the article already says the number. Recommended, option a: accept a redundant `singular` after `create a` or `create an`, refuse `plural` there, and have the script take the redundant word out.
  2. **People created with `the` and without `proper`**, such as `create the zookeeper`, which print "a zookeeper" today. Recommended: convert them to `create a zookeeper`, so that nothing printed changes. The plan's Rd6 says otherwise: they would print "the zookeeper", and each would be listed in the census. Choosing the recommendation means changing Rd6. The session put the number at about 250 [reported by session, unverified]. The census does not hold this count, and a rough text search at this write found about 350 in the tracked Chord files outside the archives and the Secret Letter, so Phase 4 should count them.
  3. **Permission to start Phase 4** in chord, story-loader and Chord Ava, including the loader's change to how a name and its article are built.

## Open Items

Nothing was filed or closed this session, as instructed. The ids below are issues already open.

### Not filed
- The website's guide, tutorial and playground now use syntax that the published Chord 4.5.0 cannot read. The site must not be deployed from this branch before the new version is published.
- David's fixture `~/Documents/Sharpee Capability Fixture/capability-fixture.story` still has one `end before` line, at line 22. It has to come out before PaneHost.Tests is run on that folder. The suite ran on a converted copy.
- The staged toolchain at `~/Library/Caches/net.sharpee.panehost/stage` now holds this branch's compiler.

### Short Term
- 999: A trait on the second noun of a standard two-noun action is never asked (PUT X IN Y, THROW X AT Y)
- 1079: Chord: when <vehicle> moves and on arrival compile and never run
- 1022: chord: an exit through a door cannot take `while`: the condition is read as part of the door's name

### Long Term
- 1019: ADR-220 says the exit data model does not grow, and later records add to it
- 818: Dungeo unit transcripts: five fail on every run and three fail intermittently

## Files Modified

**Committed in `78aa5fe94`** (Phase 1, and this file's first write):
- `docs/work/reduced-chord-syntax/plan.md`, `census.md`, `capabilities.md`, `reduced-chord.ebnf` and `check-target.mjs`
- `docs/architecture/adrs/adr-423-the-reduced-chord-syntax.md` - the dated note

**Committed in `8fff3acfa`** (Phase 2):
- `scripts/reduce-chord.mjs`, `scripts/check-capabilities.mjs` and their two test files - new
- `capability-stories/` - new, 48 stories
- `capabilities.md`, `census.md` and `plan.md` in `docs/work/reduced-chord-syntax/`

**Phase 3** (staged by the next commit, about 1,015 files):
- `packages/chord/src/` - `parser.ts`, `removed-forms.ts`, `completion.ts`, `claims.ts`, `ast.ts`, `ir.ts`, `version.ts`, and `packages/chord/chord.ebnf`
- `packages/branch-tester/src/claims/` - `claim-fragment-gate.ts` and `claim-lock.ts`
- `tools/ide/PaneHost/Shell/` - `ImportRefactor.cs`, `OverrideSourceEdit.cs`, `PhraseSourceEdit.cs`, `PhraseText.cs`
- `test-stories/tollhouse/` and `docs/work/reduced-chord-syntax/release-note-entries.md` - new
- The Chord stories, the tests that hold Chord, and 115 files under `website/`
- `docs/architecture/chord-grammar-changes.md`, and the census, capabilities and plan. Census section 9 lists the tests corrected by hand.

The four `tollhouse` files were added with `git add -N`, which records their names and not their contents, and `release-note-entries.md` is untracked. The commit has to add all five in full.

## Notes

**Session duration**: about 7 hours from start to this write, including a gap of several hours.

**Approach**: Each change was checked by reading the code. Where the code did not settle the question, a small story was played on the bundle.

**A mistake**: the first run of the testing-surface suite used a wrong command and found no tests. The documented command, `npx vitest run --root tools/ide/web/testing-surface`, was then run and 386 tests passed.

**A test that failed**: one new test in `check-capabilities.test.ts` failed on its first run (event log, 04:02:13), because it planted a card with its keys out of order. Work stopped, David said to fix it, and it passed when run again (04:09:05).

**Failures in Phase 3**: 66 tests failed in the first round: 60 in `test:ci` (`phase-3-test-ci.log`) and 6 in `test:scripts` (`phase-3-test-scripts.log`). The causes were old expectations and lines the script had damaged. Work stopped until David answered. Later the PaneHost tests did not build, because the script had damaged two lines (`phase-3-panehost.log`), and then four tests failed on old expectations (`phase-3-panehost-2.log`).

**A fault in the script**: its rule for a string in a list also changed the arguments of a call. Four lines were damaged and mended by hand. Census section 9 has this and two smaller faults. Read the script's changes to test files before trusting them in later phases.

**Rulings**: 4 to 9 are open. Ruling 4 is needed before Phase 4, 5 before Phase 11, 6 and 7 before Phase 12, and 8 and 9 before Phase 16.

**Issue 818**: it names five transcripts that fail every time and three that fail sometimes, in runs with no fixed seed. This session's figure is 10 failed tests at seed 42. The two counts measure different things.

---

## Session Metadata

- **Session**: d79eb4
- **Status**: COMPLETE (unverified: how the capability cards were pinned, and the number of people created with `the` and without `proper`)
- **Blocker**: N/A
- **Blocker Category**: N/A
- **Estimated Remaining**: N/A
- **Rollback Safety**: safe to revert
- **Commits**: 78aa5fe94 (Phase 1) and 8fff3acfa (Phase 2), neither pushed — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261231-2229-reduced-chord-syntax.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: David's approval of the plan, answers to Rulings 1, 2 and 3, and the bundle built with `./repokit build dungeo`
- **Prerequisites discovered**: David's answers to the three questions under Next Phase

## Architectural Decisions

- ADR-423: a note was added that names the working grammar. The decision is unchanged. Phase 3 builds its change 38.

## Mutation Audit

- Files with state-changing logic modified: `scripts/reduce-chord.mjs`, whose `rewrite --write` changes source files and whose `ir` writes files. `check-capabilities.mjs` only reads and plays stories. In Phase 3, Chord Ava's `ImportRefactor.cs`, `OverrideSourceEdit.cs` and `PhraseSourceEdit.cs`, which change an author's source, and the claims writer in `packages/chord/src/claims.ts`.
- Tests verify actual state mutations (not just events): yes. Four tests added after the first write of this section run the script on a scratch repository and read the files back.
- The tests cover `rewrite` with `--write`, without it, within given paths, and for a rewrite that does not exist. They are in the 234 that passed at 04:29.
- Phase 3's Chord Ava writers are covered by PaneHost.Tests, and `claims.ts` by `test:ci`. Whether each changed line is asserted on was not checked at this write.
- `mutation-verification` was not run on the scripts or on Phase 3's source.

## Test Coverage Delta

- Tests added: 33 in two new script test files (25 for `reduce-chord`, 8 for `check-capabilities`), and the `tollhouse` story with six cards. Phase 3's other changes to test counts are in the table under Phase 3.
- `pnpm test:scripts` passing before: 201, after: 234 (evidence: `phase-1-test-scripts.log` 03:39 and `phase-3-test-scripts-2.log` 04:29, both 2027-01-01)
- Known untested areas: the 127 capability rows that are not due have no story yet, and PaneHost.Tests needs a whole run.

---

**Progressive update**: checkpoint 2027-01-01 03:51 — the plan reviewed, corrected and approved, and Phase 1 done

**Progressive update**: checkpoint 2027-01-01 04:11 — Rulings 2 and 3 answered, Phase 1 committed, and Phase 2 done

**Progressive update**: checkpoint 2027-01-01 04:49 — Phase 2 committed, Phase 3 done, and Phase 4 waiting for Ruling 4 and David's word

**Progressive update**: session completed 2027-01-01 05:28 — the four repository checks confirmed from their log, the first round's failures confirmed from the logs, and the three questions Phase 4 waits for recorded
