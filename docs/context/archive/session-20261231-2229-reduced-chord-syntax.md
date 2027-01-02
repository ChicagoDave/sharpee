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

## Activity Log (auto-captured)
```
[04:30:41] BUILD: Build passed — npx tsc --noEmit 2>&1 | tail -20; grep -h 'BUILD:' docs/context/*.log docs/conte
[04:30:46] BUILD: Build passed — ls -l tsconfig.json; npx tsc --noEmit >/dev/null; echo exit $?; grep -rh 'BUILD'
[04:36:20] BUILD: Build passed — rm /Users/david/repos/sharpee/docs/context/.devarch-gate-d79eb4
cat > /private/t
[04:36:20] EDIT: File changed via Bash — docs/work/reduced-chord-syntax/plan.md
[09:36:30] EDIT: File changed via Bash — stories/dungeo/src/version.ts
[09:37:20] EDIT: File changed via Bash — docs/work/reduced-chord-syntax/reduced-chord.ebnf
[09:38:06] EDIT: File changed via Bash — docs/work/reduced-chord-syntax/check-target.mjs
[09:38:47] TEST: Tests ran (status unverified) — (pnpm test:scripts > logs/reduced-chord-syntax/phase-1-test-scripts.log; echo "s
[09:40:44] TEST: Tests ran (status unverified) — npx vitest run --root tools/ide/web/testing-surface 2>/dev/null > logs/reduced-c
[09:41:18] EDIT: File changed via Bash — docs/work/reduced-chord-syntax/capabilities.md
[09:42:29] EDIT: File changed via Bash — docs/architecture/adrs/adr-423-the-reduced-chord-syntax.md
[09:42:29] EDIT: File changed via Bash — docs/work/reduced-chord-syntax/census.md
[09:51:32] EDIT: File changed via Bash — docs/context/session-20261231-2229-reduced-chord-syntax.md
[09:55:42] TEST: Tests passed — 14 passed 166 passed
[09:55:48] EDIT: File written — .commit-files
[09:55:48] EDIT: File written — .commit-msg
[09:55:50] GIT: Git operation — bash /Users/david/.claude/scripts/git-commit.sh
[09:58:08] EDIT: File written — scripts/reduce-chord.mjs
[09:58:10] EDIT: File changed via Bash — scripts/reduce-chord.mjs
[09:58:50] TEST: Tests passed — 1 passed 21 passed
[09:58:50] EDIT: File changed via Bash — scripts/__tests__/reduce-chord.test.ts
[09:59:38] EDIT: File changed via Bash — capability-stories/e001-surveyors-chest/e001-surveyors-chest.story
[09:59:38] EDIT: File changed via Bash — capability-stories/e001-surveyors-chest/e001-surveyors-chest.tests/1oa98mwk.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e001-surveyors-chest/e001-surveyors-chest.tests/2680h6w5.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e001-surveyors-chest/e001-surveyors-chest.tests/26ucsc8r.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e001-surveyors-chest/e001-surveyors-chest.tests/2eqlij3b.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e001-surveyors-chest/e001-surveyors-chest.tests/2tjtw9vr.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e001-surveyors-chest/e001-surveyors-chest.tests/3mnbhhk0.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e001-surveyors-chest/e001-surveyors-chest.tests/3qdybgg3.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e001-surveyors-chest/e001-surveyors-chest.tests/3ri129n3.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e001-surveyors-chest/e001-surveyors-chest.tests/3w7a0aaw.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e001-surveyors-chest/e001-surveyors-chest.tests/49p0mviz.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e001-surveyors-chest/e001-surveyors-chest.tests/49xk5iwm.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e001-surveyors-chest/e001-surveyors-chest.tests/4d2r23x6.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e001-surveyors-chest/e001-surveyors-chest.tests/4kqx2ozx.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e001-surveyors-chest/e001-surveyors-chest.tests/52u3upyo.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e001-surveyors-chest/e001-surveyors-chest.tests/53oxx7o0.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e001-surveyors-chest/e001-surveyors-chest.tests/5485uy07.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e001-surveyors-chest/e001-surveyors-chest.tests/557ac4jg.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e001-surveyors-chest/e001-surveyors-chest.tests/5t8ijbgl.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e001-surveyors-chest/e001-surveyors-chest.tests/5xpf7qen.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e001-surveyors-chest/e001-surveyors-chest.tests/64gxh4jx.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e001-surveyors-chest/e001-surveyors-chest.tests/90d0aajh.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e001-surveyors-chest/e001-surveyors-chest.tests/kut080jl.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e001-surveyors-chest/e001-surveyors-chest.tests/manifest.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e001-surveyors-chest/e001-surveyors-chest.tests/oj4q5zao.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e001-surveyors-chest/e001-surveyors-chest.tests/pylrcusj.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e001-surveyors-chest/e001-surveyors-chest.tests/qe7uno9s.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e001-surveyors-chest/e001-surveyors-chest.tests/t06clhrw.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e001-surveyors-chest/e001-surveyors-chest.tests/vjrf1dku.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e001-surveyors-chest/e001-surveyors-chest.tests/xi5uh9zu.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.story
[09:59:38] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/13ickibx.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/196y3u2u.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/1dqnn83f.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/1hl44egd.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/1maxa5u2.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/1oa98mwk.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/1s4tu2kp.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/1uv3n0ez.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/25wfaizj.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/27vlfs8y.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/29u1zib4.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/2culwtv2.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/2nsy98r2.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/2tcbrxzw.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/3g1ccg24.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/3jescwx7.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/3nkcyard.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/3r6t1j37.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/3ri129n3.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/3soi3m0b.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/3wyetvgk.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/3yee04a4.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/49p0mviz.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/4c8eqb2s.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/4f3k4so3.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/50k43n4h.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/543ogd8g.json
[09:59:38] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/58e5j2de.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/5jawgp66.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/c0y9dbbi.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/eufw85k0.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/gjdqlq76.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/kut080jl.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/manifest.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.tests/mxyoome1.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/house.chord
[09:59:39] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/hunt.chord
[09:59:39] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/people.chord
[09:59:39] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/words.chord
[09:59:39] EDIT: File changed via Bash — capability-stories/e003-desert-caravan-cache/e003-desert-caravan-cache.story
[09:59:39] EDIT: File changed via Bash — capability-stories/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/1m1dkbwd.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/1oa98mwk.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/1sh9xli2.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/1skspg6e.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/216phe2y.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/26uv1y8h.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/2ndlb0ei.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/2xkn0ibd.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/34xn4z9n.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/35kl8ali.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/3iwx547y.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/3mtdwsal.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/3ri129n3.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/3zrh44hk.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/4ed4n2np.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/4t0fde4f.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/4x4z2mbk.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/58e5j2de.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/5oqq05ks.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/6aueqze9.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/bhmn6z4f.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/fys74z3x.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e003-desert-caravan-cache/e003-desert-caravan-cache.tests/manifest.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e004-auction-lot-forty/e004-auction-lot-forty.story
[09:59:39] EDIT: File changed via Bash — capability-stories/e004-auction-lot-forty/e004-auction-lot-forty.tests/1c8tjhyy.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e004-auction-lot-forty/e004-auction-lot-forty.tests/1qb4frgc.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e004-auction-lot-forty/e004-auction-lot-forty.tests/1sh9xli2.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e004-auction-lot-forty/e004-auction-lot-forty.tests/215mz8nk.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e004-auction-lot-forty/e004-auction-lot-forty.tests/2h62epsl.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e004-auction-lot-forty/e004-auction-lot-forty.tests/32jdslxc.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e004-auction-lot-forty/e004-auction-lot-forty.tests/3k0youmz.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e004-auction-lot-forty/e004-auction-lot-forty.tests/3lukissu.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e004-auction-lot-forty/e004-auction-lot-forty.tests/3qf6m887.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e004-auction-lot-forty/e004-auction-lot-forty.tests/3ri129n3.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e004-auction-lot-forty/e004-auction-lot-forty.tests/3su4er5x.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e004-auction-lot-forty/e004-auction-lot-forty.tests/3xeqkuvz.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e004-auction-lot-forty/e004-auction-lot-forty.tests/5akk8zz7.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e004-auction-lot-forty/e004-auction-lot-forty.tests/5f5kqfxv.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e004-auction-lot-forty/e004-auction-lot-forty.tests/62mf81u7.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e004-auction-lot-forty/e004-auction-lot-forty.tests/62p828fq.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e004-auction-lot-forty/e004-auction-lot-forty.tests/75hbaj85.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e004-auction-lot-forty/e004-auction-lot-forty.tests/manifest.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e005-cartographers-children/e005-cartographers-children.claims.chord
[09:59:39] EDIT: File changed via Bash — capability-stories/e005-cartographers-children/e005-cartographers-children.story
[09:59:39] EDIT: File changed via Bash — capability-stories/e005-cartographers-children/e005-cartographers-children.tests/12wkn7re.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e005-cartographers-children/e005-cartographers-children.tests/1c7vdi6q.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e005-cartographers-children/e005-cartographers-children.tests/1d4iyrf5.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e005-cartographers-children/e005-cartographers-children.tests/1ebuavaj.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e005-cartographers-children/e005-cartographers-children.tests/1hcib608.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e005-cartographers-children/e005-cartographers-children.tests/1i1d3okc.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e005-cartographers-children/e005-cartographers-children.tests/1ml01pwu.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e005-cartographers-children/e005-cartographers-children.tests/1oa98mwk.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e005-cartographers-children/e005-cartographers-children.tests/1sds09es.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e005-cartographers-children/e005-cartographers-children.tests/1xx6j28l.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e005-cartographers-children/e005-cartographers-children.tests/2680h6w5.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e005-cartographers-children/e005-cartographers-children.tests/337wfikj.json
[09:59:39] EDIT: File changed via Bash — capability-stories/e005-cartographers-children/e005-cartographers-children.tests/3em92f42.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e005-cartographers-children/e005-cartographers-children.tests/3f74w261.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e005-cartographers-children/e005-cartographers-children.tests/3l7cvc7l.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e005-cartographers-children/e005-cartographers-children.tests/3ri129n3.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e005-cartographers-children/e005-cartographers-children.tests/3vu9685n.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e005-cartographers-children/e005-cartographers-children.tests/4rzdndz1.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e005-cartographers-children/e005-cartographers-children.tests/4wh35ku6.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e005-cartographers-children/e005-cartographers-children.tests/52u3upyo.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e005-cartographers-children/e005-cartographers-children.tests/5g8ao9ih.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e005-cartographers-children/e005-cartographers-children.tests/5pktle5c.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e005-cartographers-children/e005-cartographers-children.tests/60gc0hgh.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e005-cartographers-children/e005-cartographers-children.tests/60tkbme5.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e005-cartographers-children/e005-cartographers-children.tests/62f7z874.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e005-cartographers-children/e005-cartographers-children.tests/66e1twtw.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e005-cartographers-children/e005-cartographers-children.tests/7k55s52k.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e005-cartographers-children/e005-cartographers-children.tests/d4r5vyxl.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e005-cartographers-children/e005-cartographers-children.tests/d622czhq.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e005-cartographers-children/e005-cartographers-children.tests/manifest.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e005-cartographers-children/e005-cartographers-children.tests/oef2vupt.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e005-cartographers-children/e005-cartographers-children.tests/wvwj7ia6.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e006-metal-detector-club/e006-metal-detector-club.story
[09:59:40] EDIT: File changed via Bash — capability-stories/e006-metal-detector-club/e006-metal-detector-club.tests/12fr4cw9.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e006-metal-detector-club/e006-metal-detector-club.tests/12wkn7re.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e006-metal-detector-club/e006-metal-detector-club.tests/1gp39tbo.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e006-metal-detector-club/e006-metal-detector-club.tests/1ljwqsmj.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e006-metal-detector-club/e006-metal-detector-club.tests/2ebo8y42.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e006-metal-detector-club/e006-metal-detector-club.tests/2g3sowa3.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e006-metal-detector-club/e006-metal-detector-club.tests/2gf5s1if.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e006-metal-detector-club/e006-metal-detector-club.tests/3kfpa0r0.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e006-metal-detector-club/e006-metal-detector-club.tests/3r6t1j37.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e006-metal-detector-club/e006-metal-detector-club.tests/3ri129n3.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e006-metal-detector-club/e006-metal-detector-club.tests/4c7kztf2.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e006-metal-detector-club/e006-metal-detector-club.tests/4xmelnnu.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e006-metal-detector-club/e006-metal-detector-club.tests/4zm1sc0r.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e006-metal-detector-club/e006-metal-detector-club.tests/5iq6iouh.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e006-metal-detector-club/e006-metal-detector-club.tests/5pruvu0i.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e006-metal-detector-club/e006-metal-detector-club.tests/5tacnvr0.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e006-metal-detector-club/e006-metal-detector-club.tests/5yrnsc3h.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e006-metal-detector-club/e006-metal-detector-club.tests/62t2qy9j.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e006-metal-detector-club/e006-metal-detector-club.tests/67qhvcc0.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e006-metal-detector-club/e006-metal-detector-club.tests/8nqed4vk.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e006-metal-detector-club/e006-metal-detector-club.tests/jp3sbna6.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e006-metal-detector-club/e006-metal-detector-club.tests/manifest.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e006-metal-detector-club/e006-metal-detector-club.tests/ofyamyfl.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e006-metal-detector-club/e006-metal-detector-club.tests/uiu8iau3.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e007-dinner-at-harrow-lock/canal.chord
[09:59:40] EDIT: File changed via Bash — capability-stories/e007-dinner-at-harrow-lock/e007-dinner-at-harrow-lock.story
[09:59:40] EDIT: File changed via Bash — capability-stories/e007-dinner-at-harrow-lock/e007-dinner-at-harrow-lock.tests/13o2p10t.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e007-dinner-at-harrow-lock/e007-dinner-at-harrow-lock.tests/1iu0yv28.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e007-dinner-at-harrow-lock/e007-dinner-at-harrow-lock.tests/1pgh22o3.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e007-dinner-at-harrow-lock/e007-dinner-at-harrow-lock.tests/1ykdjt7u.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e007-dinner-at-harrow-lock/e007-dinner-at-harrow-lock.tests/2680h6w5.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e007-dinner-at-harrow-lock/e007-dinner-at-harrow-lock.tests/2a2dwmul.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e007-dinner-at-harrow-lock/e007-dinner-at-harrow-lock.tests/2tps4x3c.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e007-dinner-at-harrow-lock/e007-dinner-at-harrow-lock.tests/2zaw40sl.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e007-dinner-at-harrow-lock/e007-dinner-at-harrow-lock.tests/30wu6ijx.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e007-dinner-at-harrow-lock/e007-dinner-at-harrow-lock.tests/32858hoy.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e007-dinner-at-harrow-lock/e007-dinner-at-harrow-lock.tests/39ki3l5f.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e007-dinner-at-harrow-lock/e007-dinner-at-harrow-lock.tests/3gqr3vlo.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e007-dinner-at-harrow-lock/e007-dinner-at-harrow-lock.tests/3k4xcet9.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e007-dinner-at-harrow-lock/e007-dinner-at-harrow-lock.tests/3ri129n3.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e007-dinner-at-harrow-lock/e007-dinner-at-harrow-lock.tests/3tcg8kmf.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e007-dinner-at-harrow-lock/e007-dinner-at-harrow-lock.tests/4n3ste3z.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e007-dinner-at-harrow-lock/e007-dinner-at-harrow-lock.tests/52u3upyo.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e007-dinner-at-harrow-lock/e007-dinner-at-harrow-lock.tests/62f7z874.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e007-dinner-at-harrow-lock/e007-dinner-at-harrow-lock.tests/65xepmzk.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e007-dinner-at-harrow-lock/e007-dinner-at-harrow-lock.tests/69m07y4v.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e007-dinner-at-harrow-lock/e007-dinner-at-harrow-lock.tests/manifest.json
[09:59:40] EDIT: File changed via Bash — capability-stories/e007-dinner-at-harrow-lock/house.chord
[09:59:40] EDIT: File changed via Bash — capability-stories/e007-dinner-at-harrow-lock/yard.chord
[09:59:41] EDIT: File changed via Bash — capability-stories/e008-the-understudy/e008-the-understudy.story
[09:59:41] EDIT: File changed via Bash — capability-stories/e008-the-understudy/e008-the-understudy.tests/1gtzr6hw.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e008-the-understudy/e008-the-understudy.tests/1j7wp2z9.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e008-the-understudy/e008-the-understudy.tests/1odnpeli.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e008-the-understudy/e008-the-understudy.tests/1sds09es.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e008-the-understudy/e008-the-understudy.tests/2ix5emta.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e008-the-understudy/e008-the-understudy.tests/2klwvs44.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e008-the-understudy/e008-the-understudy.tests/2kmazn6v.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e008-the-understudy/e008-the-understudy.tests/2mm50gei.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e008-the-understudy/e008-the-understudy.tests/2qy54l06.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e008-the-understudy/e008-the-understudy.tests/3cejhpw7.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e008-the-understudy/e008-the-understudy.tests/3ri129n3.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e008-the-understudy/e008-the-understudy.tests/4wyi7qdl.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e008-the-understudy/e008-the-understudy.tests/5ovvqs72.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e008-the-understudy/e008-the-understudy.tests/6k66d7ys.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e008-the-understudy/e008-the-understudy.tests/brpr9zuy.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e008-the-understudy/e008-the-understudy.tests/g1wawtgi.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e008-the-understudy/e008-the-understudy.tests/manifest.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e009-glasshouse-nine/e009-glasshouse-nine.story
[09:59:41] EDIT: File changed via Bash — capability-stories/e009-glasshouse-nine/e009-glasshouse-nine.tests/151tv042.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e009-glasshouse-nine/e009-glasshouse-nine.tests/1oa98mwk.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e009-glasshouse-nine/e009-glasshouse-nine.tests/1tb60410.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e009-glasshouse-nine/e009-glasshouse-nine.tests/2k9ol0tp.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e009-glasshouse-nine/e009-glasshouse-nine.tests/2zwtuk72.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e009-glasshouse-nine/e009-glasshouse-nine.tests/3qf6m887.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e009-glasshouse-nine/e009-glasshouse-nine.tests/3ri129n3.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e009-glasshouse-nine/e009-glasshouse-nine.tests/3rtv3g7g.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e009-glasshouse-nine/e009-glasshouse-nine.tests/4qzydy9c.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e009-glasshouse-nine/e009-glasshouse-nine.tests/4trl3b9v.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e009-glasshouse-nine/e009-glasshouse-nine.tests/53z1snqh.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e009-glasshouse-nine/e009-glasshouse-nine.tests/58e5j2de.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e009-glasshouse-nine/e009-glasshouse-nine.tests/5igsfvoa.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e009-glasshouse-nine/e009-glasshouse-nine.tests/5n13wt2h.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e009-glasshouse-nine/e009-glasshouse-nine.tests/5p4vh7tp.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e009-glasshouse-nine/e009-glasshouse-nine.tests/62mf81u7.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e009-glasshouse-nine/e009-glasshouse-nine.tests/644gc7ns.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e009-glasshouse-nine/e009-glasshouse-nine.tests/6aif8t89.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e009-glasshouse-nine/e009-glasshouse-nine.tests/6c4pv212.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e009-glasshouse-nine/e009-glasshouse-nine.tests/d4r5vyxl.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e009-glasshouse-nine/e009-glasshouse-nine.tests/evc5wwoa.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e009-glasshouse-nine/e009-glasshouse-nine.tests/manifest.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e009-glasshouse-nine/e009-glasshouse-nine.tests/oef2vupt.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e010-snowbound-chess-club/e010-snowbound-chess-club.story
[09:59:41] EDIT: File changed via Bash — capability-stories/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/1hfa9qyr.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/1oa98mwk.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/1s4tu2kp.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/1uu5xlvd.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/1xaf6qvg.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/2amviiwx.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/3a12p9ea.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/3d8leiya.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/3i0qdx19.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/3iws8b3c.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/3m1vxx0s.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/3ri129n3.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/4cxgayer.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/4fz9dz1m.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/4qzydy9c.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/4wwvgfzt.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/51unj2bq.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/53oxx7o0.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/5s1x8y1j.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/5wbecp7a.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/5wlj3hky.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/5y5s077c.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/60war39o.json
[09:59:41] EDIT: File changed via Bash — capability-stories/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/bhmn6z4f.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/manifest.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/wth73opi.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e010-snowbound-chess-club/e010-snowbound-chess-club.tests/xkbozuhb.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e011-the-fifth-bellringer/e011-the-fifth-bellringer.story
[09:59:42] EDIT: File changed via Bash — capability-stories/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/196y3u2u.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/1h0668sj.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/1oa98mwk.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/1qb4frgc.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/1s4tu2kp.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/1u20wvva.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/1z9e71y6.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/233k9hre.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/2ik3m3bn.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/2m581k0y.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/33mcgvyn.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/3lukissu.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/3ri129n3.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/42950w6m.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/49p0mviz.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/4edl698z.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/4eyjtvnf.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/52u3upyo.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/53oxx7o0.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/5cvpsydp.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/5d7ecz0y.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/5wdlu6dt.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/6rm819dc.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/b0vrkgui.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/eg3gnqqm.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e011-the-fifth-bellringer/e011-the-fifth-bellringer.tests/manifest.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/aprons.chord
[09:59:42] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/benny.chord
[09:59:42] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/curtis.chord
[09:59:42] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/e012-death-on-the-night-shift.story
[09:59:42] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/13jw4ead.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/13poufvn.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/1d4iyrf5.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/1fjhwgid.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/1hl44egd.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/1s4tu2kp.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/1wvk2df6.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/26ielhjl.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/26uv1y8h.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/2dl3vseh.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/2kt1rgzp.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/337m97kw.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/3e0llhg5.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/3ikrlorh.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/3mnbhhk0.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/3ri129n3.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/4af13lva.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/58s705kz.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/5ehykn43.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/5jt18uja.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/5oxmc5so.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/5rujydc9.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/683z5v0c.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/6r1ik5ql.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/6rm819dc.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/f0gkltza.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/k92hzds1.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/manifest.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/vtx9p81b.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/e012-death-on-the-night-shift.tests/znm27ga6.json
[09:59:42] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/ground-floor.chord
[09:59:42] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/magda.chord
[09:59:42] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/oven-and-mixer.chord
[09:59:42] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/shireen.chord
[09:59:42] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/upstairs.chord
[09:59:43] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/verbs.chord
[09:59:43] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/words.chord
[09:59:43] EDIT: File changed via Bash — capability-stories/e013-scribe-of-the-silent-tomb/e013-scribe-of-the-silent-tomb.story
[09:59:43] EDIT: File changed via Bash — capability-stories/e013-scribe-of-the-silent-tomb/e013-scribe-of-the-silent-tomb.tests/17adkpr5.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e013-scribe-of-the-silent-tomb/e013-scribe-of-the-silent-tomb.tests/1a53gurz.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e013-scribe-of-the-silent-tomb/e013-scribe-of-the-silent-tomb.tests/1ff2cv4f.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e013-scribe-of-the-silent-tomb/e013-scribe-of-the-silent-tomb.tests/1oa98mwk.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e013-scribe-of-the-silent-tomb/e013-scribe-of-the-silent-tomb.tests/1sl83yo3.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e013-scribe-of-the-silent-tomb/e013-scribe-of-the-silent-tomb.tests/1x3r5ium.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e013-scribe-of-the-silent-tomb/e013-scribe-of-the-silent-tomb.tests/2680h6w5.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e013-scribe-of-the-silent-tomb/e013-scribe-of-the-silent-tomb.tests/2amwb5ch.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e013-scribe-of-the-silent-tomb/e013-scribe-of-the-silent-tomb.tests/2g9e9yxs.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e013-scribe-of-the-silent-tomb/e013-scribe-of-the-silent-tomb.tests/30xwixs6.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e013-scribe-of-the-silent-tomb/e013-scribe-of-the-silent-tomb.tests/31z4q8g9.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e013-scribe-of-the-silent-tomb/e013-scribe-of-the-silent-tomb.tests/327u6g99.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e013-scribe-of-the-silent-tomb/e013-scribe-of-the-silent-tomb.tests/3i86qv1b.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e013-scribe-of-the-silent-tomb/e013-scribe-of-the-silent-tomb.tests/3k4xcet9.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e013-scribe-of-the-silent-tomb/e013-scribe-of-the-silent-tomb.tests/3ri129n3.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e013-scribe-of-the-silent-tomb/e013-scribe-of-the-silent-tomb.tests/3tj4182j.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e013-scribe-of-the-silent-tomb/e013-scribe-of-the-silent-tomb.tests/3upmy08j.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e013-scribe-of-the-silent-tomb/e013-scribe-of-the-silent-tomb.tests/4cyshw0a.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e013-scribe-of-the-silent-tomb/e013-scribe-of-the-silent-tomb.tests/4tyis6tm.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e013-scribe-of-the-silent-tomb/e013-scribe-of-the-silent-tomb.tests/53oxx7o0.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e013-scribe-of-the-silent-tomb/e013-scribe-of-the-silent-tomb.tests/5k4vih44.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e013-scribe-of-the-silent-tomb/e013-scribe-of-the-silent-tomb.tests/621tvex6.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e013-scribe-of-the-silent-tomb/e013-scribe-of-the-silent-tomb.tests/k6w6z3g3.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e013-scribe-of-the-silent-tomb/e013-scribe-of-the-silent-tomb.tests/manifest.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e014-the-false-door/e014-the-false-door.story
[09:59:43] EDIT: File changed via Bash — capability-stories/e014-the-false-door/e014-the-false-door.tests/1xgwy6f5.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e014-the-false-door/e014-the-false-door.tests/2xjdx88u.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e014-the-false-door/e014-the-false-door.tests/3iwx547y.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e014-the-false-door/e014-the-false-door.tests/3ri129n3.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e014-the-false-door/e014-the-false-door.tests/40zojepn.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e014-the-false-door/e014-the-false-door.tests/4bm44w35.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e014-the-false-door/e014-the-false-door.tests/4dvyr49q.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e014-the-false-door/e014-the-false-door.tests/4mvrl8mb.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e014-the-false-door/e014-the-false-door.tests/4zhg2cqp.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e014-the-false-door/e014-the-false-door.tests/517i7mxp.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e014-the-false-door/e014-the-false-door.tests/5abwpyd1.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e014-the-false-door/e014-the-false-door.tests/5ni7dfcv.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e014-the-false-door/e014-the-false-door.tests/5rgowlaz.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e014-the-false-door/e014-the-false-door.tests/ajzztvko.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e014-the-false-door/e014-the-false-door.tests/kn8p6102.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e014-the-false-door/e014-the-false-door.tests/manifest.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e015-nile-in-flood/e015-nile-in-flood.story
[09:59:43] EDIT: File changed via Bash — capability-stories/e015-nile-in-flood/e015-nile-in-flood.tests/13poufvn.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e015-nile-in-flood/e015-nile-in-flood.tests/156rjkzy.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e015-nile-in-flood/e015-nile-in-flood.tests/1duiqcl1.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e015-nile-in-flood/e015-nile-in-flood.tests/1s4tu2kp.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e015-nile-in-flood/e015-nile-in-flood.tests/2qoozzjf.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e015-nile-in-flood/e015-nile-in-flood.tests/2yo8yy0s.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e015-nile-in-flood/e015-nile-in-flood.tests/2z55vahc.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e015-nile-in-flood/e015-nile-in-flood.tests/3963ki3f.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e015-nile-in-flood/e015-nile-in-flood.tests/3r6t1j37.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e015-nile-in-flood/e015-nile-in-flood.tests/3ri129n3.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e015-nile-in-flood/e015-nile-in-flood.tests/3x18biu6.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e015-nile-in-flood/e015-nile-in-flood.tests/42t6qc9l.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e015-nile-in-flood/e015-nile-in-flood.tests/4e7vfi7v.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e015-nile-in-flood/e015-nile-in-flood.tests/4my6xlc6.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e015-nile-in-flood/e015-nile-in-flood.tests/5cie7gff.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e015-nile-in-flood/e015-nile-in-flood.tests/5tf4n7an.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e015-nile-in-flood/e015-nile-in-flood.tests/5tmojt9b.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e015-nile-in-flood/e015-nile-in-flood.tests/6ojf6u71.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e015-nile-in-flood/e015-nile-in-flood.tests/manifest.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e015-nile-in-flood/e015-nile-in-flood.tests/vjdnxbbr.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e016-archaeologists-cipher/e016-archaeologists-cipher.story
[09:59:43] EDIT: File changed via Bash — capability-stories/e016-archaeologists-cipher/e016-archaeologists-cipher.tests/26uv1y8h.json
[09:59:43] EDIT: File changed via Bash — capability-stories/e016-archaeologists-cipher/e016-archaeologists-cipher.tests/2sy1970m.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e016-archaeologists-cipher/e016-archaeologists-cipher.tests/2wbgh0pt.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e016-archaeologists-cipher/e016-archaeologists-cipher.tests/36ufj7tt.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e016-archaeologists-cipher/e016-archaeologists-cipher.tests/3ri129n3.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e016-archaeologists-cipher/e016-archaeologists-cipher.tests/3s8chna0.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e016-archaeologists-cipher/e016-archaeologists-cipher.tests/42wsz1s4.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e016-archaeologists-cipher/e016-archaeologists-cipher.tests/4c9o9c2i.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e016-archaeologists-cipher/e016-archaeologists-cipher.tests/4p0no7x3.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e016-archaeologists-cipher/e016-archaeologists-cipher.tests/53oxx7o0.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e016-archaeologists-cipher/e016-archaeologists-cipher.tests/5n6uzm4j.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e016-archaeologists-cipher/e016-archaeologists-cipher.tests/5vld150v.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e016-archaeologists-cipher/e016-archaeologists-cipher.tests/5zz76ejn.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e016-archaeologists-cipher/e016-archaeologists-cipher.tests/67ea1jhb.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e016-archaeologists-cipher/e016-archaeologists-cipher.tests/6cquril8.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e016-archaeologists-cipher/e016-archaeologists-cipher.tests/8wz6fw38.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e016-archaeologists-cipher/e016-archaeologists-cipher.tests/k6w6z3g3.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e016-archaeologists-cipher/e016-archaeologists-cipher.tests/manifest.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e016-archaeologists-cipher/e016-archaeologists-cipher.tests/oibuxak1.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/e017-feather-and-scale.story
[09:59:44] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/e017-feather-and-scale.tests/1zcwh8a8.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/e017-feather-and-scale.tests/216phe2y.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/e017-feather-and-scale.tests/220nn2y9.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/e017-feather-and-scale.tests/24mbpwma.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/e017-feather-and-scale.tests/298l66pk.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/e017-feather-and-scale.tests/38nsib9l.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/e017-feather-and-scale.tests/39klqzzq.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/e017-feather-and-scale.tests/3a470ve3.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/e017-feather-and-scale.tests/3ku62f0x.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/e017-feather-and-scale.tests/3ri129n3.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/e017-feather-and-scale.tests/4xoaqvvn.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/e017-feather-and-scale.tests/695gkj0n.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/e017-feather-and-scale.tests/manifest.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/e017-feather-and-scale.tests/opaoawn4.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/e017-feather-and-scale.tests/xctvhj41.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/regions/baker.chord
[09:59:44] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/regions/court.chord
[09:59:44] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/regions/gates.chord
[09:59:44] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/regions/reeds.chord
[09:59:44] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/regions/river.chord
[09:59:44] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/regions/tomb.chord
[09:59:44] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/regions/words.chord
[09:59:44] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/regions/wrongs.chord
[09:59:44] EDIT: File changed via Bash — capability-stories/e018-airless/e018-airless.story
[09:59:44] EDIT: File changed via Bash — capability-stories/e018-airless/e018-airless.tests/10doyq8a.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e018-airless/e018-airless.tests/1n8b9k2l.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e018-airless/e018-airless.tests/1oa98mwk.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e018-airless/e018-airless.tests/1sh9xli2.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e018-airless/e018-airless.tests/1z9e71y6.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e018-airless/e018-airless.tests/216phe2y.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e018-airless/e018-airless.tests/250dl7j6.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e018-airless/e018-airless.tests/25fcdvb5.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e018-airless/e018-airless.tests/2a2dwmul.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e018-airless/e018-airless.tests/2m2vm39b.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e018-airless/e018-airless.tests/2rjqt7bo.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e018-airless/e018-airless.tests/3jmo06ck.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e018-airless/e018-airless.tests/3k0pb487.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e018-airless/e018-airless.tests/3ri129n3.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e018-airless/e018-airless.tests/44h71ro4.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e018-airless/e018-airless.tests/4bn4e3zz.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e018-airless/e018-airless.tests/50rvenko.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e018-airless/e018-airless.tests/52u3upyo.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e018-airless/e018-airless.tests/57txvlir.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e018-airless/e018-airless.tests/6dgfnh4v.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e018-airless/e018-airless.tests/beci72a9.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e018-airless/e018-airless.tests/i1gv2oke.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e018-airless/e018-airless.tests/manifest.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e018-airless/e018-airless.tests/v4l3v44l.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e018-airless/e018-airless.tests/zw692ki6.json
[09:59:44] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/decks/aft.chord
[09:59:44] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/decks/empty.chord
[09:59:45] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/decks/garden.chord
[09:59:45] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/decks/sleepers.chord
[09:59:45] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/decks/watch.chord
[09:59:45] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/e019-the-long-sleepers.story
[09:59:45] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/e019-the-long-sleepers.tests/11i91m8x.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/e019-the-long-sleepers.tests/19u7ue1n.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/e019-the-long-sleepers.tests/1f3b7pkr.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/e019-the-long-sleepers.tests/1kqtko55.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/e019-the-long-sleepers.tests/23c4vg0i.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/e019-the-long-sleepers.tests/2ozuqs5k.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/e019-the-long-sleepers.tests/32juvzkg.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/e019-the-long-sleepers.tests/3p4di1fm.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/e019-the-long-sleepers.tests/3ri129n3.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/e019-the-long-sleepers.tests/3uz6v35k.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/e019-the-long-sleepers.tests/44h71ro4.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/e019-the-long-sleepers.tests/57nw5dr6.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/e019-the-long-sleepers.tests/5nsir3i3.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/e019-the-long-sleepers.tests/hj05owf2.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/e019-the-long-sleepers.tests/kn8p6102.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/e019-the-long-sleepers.tests/manifest.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/people/gardener.chord
[09:59:45] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/people/marguerite.chord
[09:59:45] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/people/osei.chord
[09:59:45] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/people/wen.chord
[09:59:45] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/traits.chord
[09:59:45] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/words.chord
[09:59:45] EDIT: File changed via Bash — capability-stories/e020-salvage-rights/e020-salvage-rights.story
[09:59:45] EDIT: File changed via Bash — capability-stories/e020-salvage-rights/e020-salvage-rights.tests/17lkfhtm.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e020-salvage-rights/e020-salvage-rights.tests/1oa98mwk.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e020-salvage-rights/e020-salvage-rights.tests/1oqv7cor.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e020-salvage-rights/e020-salvage-rights.tests/22c2nn1c.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e020-salvage-rights/e020-salvage-rights.tests/2lf7l94s.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e020-salvage-rights/e020-salvage-rights.tests/2ou7ayyf.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e020-salvage-rights/e020-salvage-rights.tests/2q1wx7k2.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e020-salvage-rights/e020-salvage-rights.tests/304ju19d.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e020-salvage-rights/e020-salvage-rights.tests/394iuboz.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e020-salvage-rights/e020-salvage-rights.tests/3q8s7gul.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e020-salvage-rights/e020-salvage-rights.tests/3ri129n3.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e020-salvage-rights/e020-salvage-rights.tests/3xeqkuvz.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e020-salvage-rights/e020-salvage-rights.tests/44o0tefn.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e020-salvage-rights/e020-salvage-rights.tests/4e7vfi7v.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e020-salvage-rights/e020-salvage-rights.tests/4jedyvvc.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e020-salvage-rights/e020-salvage-rights.tests/4okbzdey.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e020-salvage-rights/e020-salvage-rights.tests/4spnvuj6.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e020-salvage-rights/e020-salvage-rights.tests/5c8fb102.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e020-salvage-rights/e020-salvage-rights.tests/5hqswxyk.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e020-salvage-rights/e020-salvage-rights.tests/awe8z9mw.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e020-salvage-rights/e020-salvage-rights.tests/fbwfn775.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e020-salvage-rights/e020-salvage-rights.tests/m64iltbk.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e020-salvage-rights/e020-salvage-rights.tests/manifest.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e021-low-gravity-olympics/e021-low-gravity-olympics.story
[09:59:45] EDIT: File changed via Bash — capability-stories/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/23qevbym.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/294d13hi.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/2tjtw9vr.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/2y77al4q.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/31z4q8g9.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/353l1vsw.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/3jcaw7d5.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/3k0pb487.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/3k4xcet9.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/3ri129n3.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/40203oce.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/4bx452cp.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/50yzqaup.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/538xenkh.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/53bkqxmh.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/5o74h3kk.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/65loyjla.json
[09:59:45] EDIT: File changed via Bash — capability-stories/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/65vutxvg.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/77iur5t4.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/manifest.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e021-low-gravity-olympics/e021-low-gravity-olympics.tests/smg9gt2k.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e022-first-contact-kitchen/e022-first-contact-kitchen.story
[09:59:46] EDIT: File changed via Bash — capability-stories/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/14nii5jp.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/159mg8vn.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/1d4iyrf5.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/1iazods2.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/1oa98mwk.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/1qb4frgc.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/1uv3n0ez.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/216phe2y.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/27oyqu7v.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/29re0xyw.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/2hopzti2.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/2ou7ayyf.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/2xkvwioy.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/33bypdph.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/3emal21a.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/3go838bw.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/3ri129n3.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/4ce7tlj4.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/4z78towx.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/5q7w0vor.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/5xf8ylyr.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/658qj40s.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e022-first-contact-kitchen/e022-first-contact-kitchen.tests/manifest.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e023-doldrums/e023-doldrums.story
[09:59:46] EDIT: File changed via Bash — capability-stories/e023-doldrums/e023-doldrums.tests/12zn1soq.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e023-doldrums/e023-doldrums.tests/137pkmc0.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e023-doldrums/e023-doldrums.tests/1oa98mwk.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e023-doldrums/e023-doldrums.tests/1qb4frgc.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e023-doldrums/e023-doldrums.tests/1rmvno2e.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e023-doldrums/e023-doldrums.tests/216phe2y.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e023-doldrums/e023-doldrums.tests/2cf826cq.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e023-doldrums/e023-doldrums.tests/2g3sowa3.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e023-doldrums/e023-doldrums.tests/2t02n69w.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e023-doldrums/e023-doldrums.tests/2tjtw9vr.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e023-doldrums/e023-doldrums.tests/2ww1f9s4.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e023-doldrums/e023-doldrums.tests/2y2jg4tp.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e023-doldrums/e023-doldrums.tests/39l9hct8.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e023-doldrums/e023-doldrums.tests/3iwx547y.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e023-doldrums/e023-doldrums.tests/3lukissu.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e023-doldrums/e023-doldrums.tests/3ri129n3.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e023-doldrums/e023-doldrums.tests/42si2bp5.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e023-doldrums/e023-doldrums.tests/4e16444j.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e023-doldrums/e023-doldrums.tests/52u3upyo.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e023-doldrums/e023-doldrums.tests/54mu5bbc.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e023-doldrums/e023-doldrums.tests/5dqe18yo.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e023-doldrums/e023-doldrums.tests/5e32euc7.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e023-doldrums/e023-doldrums.tests/5kx6hjru.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e023-doldrums/e023-doldrums.tests/5mcgrlk0.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e023-doldrums/e023-doldrums.tests/5rkwn846.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e023-doldrums/e023-doldrums.tests/63n6vmxn.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e023-doldrums/e023-doldrums.tests/manifest.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e023-doldrums/e023-doldrums.tests/ncij72mp.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e023-doldrums/e023-doldrums.tests/oyqd4tgj.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e023-doldrums/e023-doldrums.tests/wvwj7ia6.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e024-chronometer/e024-chronometer.story
[09:59:46] EDIT: File changed via Bash — capability-stories/e024-chronometer/e024-chronometer.tests/12wkn7re.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e024-chronometer/e024-chronometer.tests/137pkmc0.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e024-chronometer/e024-chronometer.tests/13poufvn.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e024-chronometer/e024-chronometer.tests/162fbo0v.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e024-chronometer/e024-chronometer.tests/1wvcvesg.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e024-chronometer/e024-chronometer.tests/2255ouz3.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e024-chronometer/e024-chronometer.tests/2gkssw4r.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e024-chronometer/e024-chronometer.tests/2rc3eyuy.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e024-chronometer/e024-chronometer.tests/2t02n69w.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e024-chronometer/e024-chronometer.tests/3guzgyxk.json
[09:59:46] EDIT: File changed via Bash — capability-stories/e024-chronometer/e024-chronometer.tests/3lukissu.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e024-chronometer/e024-chronometer.tests/3ri129n3.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e024-chronometer/e024-chronometer.tests/4cpwndef.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e024-chronometer/e024-chronometer.tests/4eug8x6r.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e024-chronometer/e024-chronometer.tests/4mqjkn9l.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e024-chronometer/e024-chronometer.tests/4qzydy9c.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e024-chronometer/e024-chronometer.tests/5rgowlaz.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e024-chronometer/e024-chronometer.tests/5xpf7qen.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e024-chronometer/e024-chronometer.tests/609ub642.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e024-chronometer/e024-chronometer.tests/manifest.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e025-mail-ship-to-tristan/assets/images/compass-card.png
[09:59:47] EDIT: File changed via Bash — capability-stories/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.story
[09:59:47] EDIT: File changed via Bash — capability-stories/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/1n1zj0ey.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/1oa98mwk.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/1sl83yo3.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/1x3r5ium.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/20brslis.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/216phe2y.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/2dggasvn.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/2ny5w7td.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/2wg3022i.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/2zkiciqr.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/36yoh8ap.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/3evmzf3z.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/3fd2rm4m.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/3mnbhhk0.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/3ri129n3.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/4tl60bqy.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/4u2z1wls.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/4wyjzlqa.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/4z0nz835.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/51wvltkf.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/54zye5e7.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/6q76don9.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/b0lc82yo.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/hada1ll3.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/m2w2l8uo.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/manifest.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/t3l17gm2.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/uaij8krs.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.tests/zw75d26s.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e026-whale-road/e026-whale-road.story
[09:59:47] EDIT: File changed via Bash — capability-stories/e026-whale-road/e026-whale-road.tests/12ci9vwq.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e026-whale-road/e026-whale-road.tests/1akndted.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e026-whale-road/e026-whale-road.tests/1xhos7lf.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e026-whale-road/e026-whale-road.tests/2ebo8y42.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e026-whale-road/e026-whale-road.tests/2xfm8st4.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e026-whale-road/e026-whale-road.tests/3ri129n3.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e026-whale-road/e026-whale-road.tests/4ovlhb1h.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e026-whale-road/e026-whale-road.tests/4s2z29a4.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e026-whale-road/e026-whale-road.tests/4y35h01n.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e026-whale-road/e026-whale-road.tests/52trcyua.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e026-whale-road/e026-whale-road.tests/5822e9pc.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e026-whale-road/e026-whale-road.tests/5ni7dfcv.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e026-whale-road/e026-whale-road.tests/64jii4vd.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e026-whale-road/e026-whale-road.tests/67gajejw.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e026-whale-road/e026-whale-road.tests/hxeks4va.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e026-whale-road/e026-whale-road.tests/manifest.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e027-cable-layer/below.chord
[09:59:47] EDIT: File changed via Bash — capability-stories/e027-cable-layer/deck.chord
[09:59:47] EDIT: File changed via Bash — capability-stories/e027-cable-layer/drum.chord
[09:59:47] EDIT: File changed via Bash — capability-stories/e027-cable-layer/e027-cable-layer.story
[09:59:47] EDIT: File changed via Bash — capability-stories/e027-cable-layer/e027-cable-layer.tests/1oa98mwk.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e027-cable-layer/e027-cable-layer.tests/247lan12.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e027-cable-layer/e027-cable-layer.tests/2680h6w5.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e027-cable-layer/e027-cable-layer.tests/29pow9fn.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e027-cable-layer/e027-cable-layer.tests/2f109cff.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e027-cable-layer/e027-cable-layer.tests/2g0ofe9c.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e027-cable-layer/e027-cable-layer.tests/2ibdi79a.json
[09:59:47] EDIT: File changed via Bash — capability-stories/e027-cable-layer/e027-cable-layer.tests/2n8kg0c6.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e027-cable-layer/e027-cable-layer.tests/3civbvak.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e027-cable-layer/e027-cable-layer.tests/3l34qbbm.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e027-cable-layer/e027-cable-layer.tests/3lsrj6om.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e027-cable-layer/e027-cable-layer.tests/3lukissu.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e027-cable-layer/e027-cable-layer.tests/3qf6m887.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e027-cable-layer/e027-cable-layer.tests/3qvivb1i.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e027-cable-layer/e027-cable-layer.tests/3ri129n3.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e027-cable-layer/e027-cable-layer.tests/3v8ho4ia.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e027-cable-layer/e027-cable-layer.tests/4davucp4.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e027-cable-layer/e027-cable-layer.tests/4kkt4ke2.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e027-cable-layer/e027-cable-layer.tests/51q5ouod.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e027-cable-layer/e027-cable-layer.tests/5n76wjn4.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e027-cable-layer/e027-cable-layer.tests/5rkwn846.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e027-cable-layer/e027-cable-layer.tests/64gxh4jx.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e027-cable-layer/e027-cable-layer.tests/663khxu0.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e027-cable-layer/e027-cable-layer.tests/66szsf6l.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e027-cable-layer/e027-cable-layer.tests/67hq95on.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e027-cable-layer/e027-cable-layer.tests/6rm819dc.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e027-cable-layer/e027-cable-layer.tests/d622czhq.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e027-cable-layer/e027-cable-layer.tests/manifest.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e027-cable-layer/e027-cable-layer.tests/ys0tl5j1.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e027-cable-layer/people.chord
[09:59:48] EDIT: File changed via Bash — capability-stories/e027-cable-layer/proof.chord
[09:59:48] EDIT: File changed via Bash — capability-stories/e027-cable-layer/splice.chord
[09:59:48] EDIT: File changed via Bash — capability-stories/e027-cable-layer/water.chord
[09:59:48] EDIT: File changed via Bash — capability-stories/e027-cable-layer/wire.chord
[09:59:48] EDIT: File changed via Bash — capability-stories/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.story
[09:59:48] EDIT: File changed via Bash — capability-stories/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.tests/1ixc0dlr.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.tests/1p5arjmu.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.tests/1qb4frgc.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.tests/1s21pmzs.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.tests/1s4tu2kp.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.tests/286653e4.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.tests/2bj30jmz.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.tests/2ck6h81h.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.tests/2jh4jlbx.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.tests/2ou7ayyf.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.tests/2y2bohk3.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.tests/2z94igse.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.tests/31y6d8ht.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.tests/32858hoy.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.tests/33asl2mn.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.tests/3g8idhgg.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.tests/3mnbhhk0.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.tests/3ri129n3.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.tests/44h71ro4.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.tests/4w5x0xxj.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.tests/4ysbqfmo.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.tests/5485uy07.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.tests/5kx6hjru.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.tests/5msntw2b.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.tests/5pqwofzr.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.tests/5tk5so0u.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.tests/605kjm9f.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.tests/7elopv37.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.tests/e6wgl4vr.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.tests/isejck49.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.tests/kut080jl.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.tests/manifest.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.tests/oef2vupt.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.tests/r9nh5pkx.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.tests/van2xeda.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e029-bus-driver-strike/e029-bus-driver-strike.story
[09:59:48] EDIT: File changed via Bash — capability-stories/e029-bus-driver-strike/e029-bus-driver-strike.tests/1a08zor8.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e029-bus-driver-strike/e029-bus-driver-strike.tests/1d4iyrf5.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e029-bus-driver-strike/e029-bus-driver-strike.tests/1pjmmmzl.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e029-bus-driver-strike/e029-bus-driver-strike.tests/1qb4frgc.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e029-bus-driver-strike/e029-bus-driver-strike.tests/243ke6oz.json
[09:59:48] EDIT: File changed via Bash — capability-stories/e029-bus-driver-strike/e029-bus-driver-strike.tests/2d0fygys.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e029-bus-driver-strike/e029-bus-driver-strike.tests/2ebo8y42.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e029-bus-driver-strike/e029-bus-driver-strike.tests/3biug2xx.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e029-bus-driver-strike/e029-bus-driver-strike.tests/3ce8rpzn.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e029-bus-driver-strike/e029-bus-driver-strike.tests/3e5pu9q8.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e029-bus-driver-strike/e029-bus-driver-strike.tests/3ki7mr7p.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e029-bus-driver-strike/e029-bus-driver-strike.tests/3ri129n3.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e029-bus-driver-strike/e029-bus-driver-strike.tests/3s7kynps.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e029-bus-driver-strike/e029-bus-driver-strike.tests/4a8jd2gf.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e029-bus-driver-strike/e029-bus-driver-strike.tests/4o7ao60u.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e029-bus-driver-strike/e029-bus-driver-strike.tests/4pttcmuv.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e029-bus-driver-strike/e029-bus-driver-strike.tests/4uxq8vox.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e029-bus-driver-strike/e029-bus-driver-strike.tests/4v37b284.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e029-bus-driver-strike/e029-bus-driver-strike.tests/4yknto87.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e029-bus-driver-strike/e029-bus-driver-strike.tests/4zya4wpe.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e029-bus-driver-strike/e029-bus-driver-strike.tests/5e15xqni.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e029-bus-driver-strike/e029-bus-driver-strike.tests/5n683zkh.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e029-bus-driver-strike/e029-bus-driver-strike.tests/5q4dcf91.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e029-bus-driver-strike/e029-bus-driver-strike.tests/61gaw01m.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e029-bus-driver-strike/e029-bus-driver-strike.tests/66szsf6l.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e029-bus-driver-strike/e029-bus-driver-strike.tests/e0wkpm2n.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e029-bus-driver-strike/e029-bus-driver-strike.tests/manifest.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e029-bus-driver-strike/e029-bus-driver-strike.tests/pj5rajp6.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e030-signal-box-at-crewhurst/e030-signal-box-at-crewhurst.story
[09:59:49] EDIT: File changed via Bash — capability-stories/e030-signal-box-at-crewhurst/e030-signal-box-at-crewhurst.tests/108d2va1.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e030-signal-box-at-crewhurst/e030-signal-box-at-crewhurst.tests/2irqj0h5.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e030-signal-box-at-crewhurst/e030-signal-box-at-crewhurst.tests/2say9wj5.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e030-signal-box-at-crewhurst/e030-signal-box-at-crewhurst.tests/3e0ylbpk.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e030-signal-box-at-crewhurst/e030-signal-box-at-crewhurst.tests/3kfpa0r0.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e030-signal-box-at-crewhurst/e030-signal-box-at-crewhurst.tests/3ri129n3.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e030-signal-box-at-crewhurst/e030-signal-box-at-crewhurst.tests/4bgvll62.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e030-signal-box-at-crewhurst/e030-signal-box-at-crewhurst.tests/4cq9ny4f.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e030-signal-box-at-crewhurst/e030-signal-box-at-crewhurst.tests/4g94fnkx.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e030-signal-box-at-crewhurst/e030-signal-box-at-crewhurst.tests/4vfz6lwq.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e030-signal-box-at-crewhurst/e030-signal-box-at-crewhurst.tests/5e15xqni.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e030-signal-box-at-crewhurst/e030-signal-box-at-crewhurst.tests/5ni7dfcv.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e030-signal-box-at-crewhurst/e030-signal-box-at-crewhurst.tests/677uweh3.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e030-signal-box-at-crewhurst/e030-signal-box-at-crewhurst.tests/8t3xon2j.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e030-signal-box-at-crewhurst/e030-signal-box-at-crewhurst.tests/manifest.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e031-taxi-in-the-rain/browser/e031-taxi-in-the-rain.css
[09:59:49] EDIT: File changed via Bash — capability-stories/e031-taxi-in-the-rain/e031-taxi-in-the-rain.story
[09:59:49] EDIT: File changed via Bash — capability-stories/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/18o7alrc.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/1hl44egd.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/1l2xst8o.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/1oa98mwk.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/1qb4frgc.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/1uh8t4u1.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/2fbksi26.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/2rho9oz7.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/2tjtw9vr.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/3963ki3f.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/3e69fqys.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/3f2r8ik5.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/3ri129n3.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/3rtlptga.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/3ta7m7sc.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/4e3qm2fn.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/4f4fxenk.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/4ovlhb1h.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/57dd8r9g.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/5rgowlaz.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/5xpf7qen.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/6rm819dc.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/87smhj1i.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/bm0jg9xp.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/cuooacxd.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/e0wkpm2n.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/kylef5yk.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e031-taxi-in-the-rain/e031-taxi-in-the-rain.tests/manifest.json
[09:59:49] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/e032-metro-ghost-station.story
[09:59:50] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/e032-metro-ghost-station.tests/137pkmc0.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/e032-metro-ghost-station.tests/1epo29rv.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/e032-metro-ghost-station.tests/1j53hx6x.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/e032-metro-ghost-station.tests/26po4v2n.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/e032-metro-ghost-station.tests/2z6yasfa.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/e032-metro-ghost-station.tests/365idl1w.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/e032-metro-ghost-station.tests/3bgt75ho.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/e032-metro-ghost-station.tests/3c529sbf.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/e032-metro-ghost-station.tests/3owj9ab8.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/e032-metro-ghost-station.tests/3ri129n3.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/e032-metro-ghost-station.tests/3s8p9wkn.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/e032-metro-ghost-station.tests/3x5bgh0i.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/e032-metro-ghost-station.tests/4cq9ny4f.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/e032-metro-ghost-station.tests/66o1if6h.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/e032-metro-ghost-station.tests/7nipf1fb.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/e032-metro-ghost-station.tests/g66odegw.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/e032-metro-ghost-station.tests/kut080jl.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/e032-metro-ghost-station.tests/manifest.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/e032-metro-ghost-station.tests/ny2x83wq.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/people/colette.chord
[09:59:50] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/people/railway.chord
[09:59:50] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/places/archive.chord
[09:59:50] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/places/cordwain.chord
[09:59:50] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/places/tunnels.chord
[09:59:50] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/places/vesper.chord
[09:59:50] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/words/colette-voices.chord
[09:59:50] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/words/phrases.chord
[09:59:50] EDIT: File changed via Bash — capability-stories/e033-parade-day-gridlock/e033-parade-day-gridlock.story
[09:59:50] EDIT: File changed via Bash — capability-stories/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/1na91d9e.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/1x98fy10.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/220nn2y9.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/26ielhjl.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/2donq9ga.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/322h90om.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/32858hoy.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/3dm82zox.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/3iwx547y.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/3mnbhhk0.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/3ri129n3.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/3xeqkuvz.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/432fm9iu.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/46bta6cn.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/4fiagpj9.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/4l0xnmcy.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/4nh5uxgx.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/4vwtzno9.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/5e15xqni.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/5n683zkh.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/5sqnkpvg.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/6d4knix7.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/manifest.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/o9w1sd2l.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e033-parade-day-gridlock/e033-parade-day-gridlock.tests/wth73opi.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.story
[09:59:50] EDIT: File changed via Bash — capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/1hl44egd.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/2dtp68io.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/2gkssw4r.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/2m581k0y.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/2opqv9sh.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/2ot4dunu.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/2tn9102j.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/32csdhvz.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/33c8o6rb.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/3au8k2dy.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/3gns6f3a.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/3hl4nfej.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/3oqs9g4l.json
[09:59:50] EDIT: File changed via Bash — capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/3ri129n3.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/3tdlbal5.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/3xcf15sc.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/3xeqkuvz.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/3yg5gt2p.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/47o7jc83.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/4hkfvetu.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/4nh5uxgx.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/4v5fdynn.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/4zrj2bdj.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/50s6dqfd.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/5fwbju9k.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/5kx6hjru.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/5kxwqpk4.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/5ni7dfcv.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/5qzxll3v.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/5ss37olc.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/5tkm3nox.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/5xpf7qen.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/d1l0ee25.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/gqucv2sf.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/manifest.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/v78ww1lz.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.tests/wvwj7ia6.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e035-hedge-witch-exam/assets/images/nether-thrumble.svg
[09:59:51] EDIT: File changed via Bash — capability-stories/e035-hedge-witch-exam/e035-hedge-witch-exam.story
[09:59:51] EDIT: File changed via Bash — capability-stories/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/1d4iyrf5.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/1oa98mwk.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/1tfpv6g4.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/1xv0asmo.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/216bj1yw.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/21luxe4i.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/26uv1y8h.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/28n8qxog.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/30x6w7qj.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/327u312c.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/3ri129n3.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/44h71ro4.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/4c1w7qz6.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/4jqfni8f.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/4n29dl1g.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/4nh5uxgx.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/4tthabfy.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/543ogd8g.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/5gsmeacc.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/67hq95on.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/69iixcxu.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/manifest.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e035-hedge-witch-exam/e035-hedge-witch-exam.tests/xp9rregw.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e036-mirror-court/browser/e036-mirror-court.css
[09:59:51] EDIT: File changed via Bash — capability-stories/e036-mirror-court/e036-mirror-court.story
[09:59:51] EDIT: File changed via Bash — capability-stories/e036-mirror-court/e036-mirror-court.tests/13ev399h.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e036-mirror-court/e036-mirror-court.tests/1sl83yo3.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e036-mirror-court/e036-mirror-court.tests/275ac41m.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e036-mirror-court/e036-mirror-court.tests/2be3d0yu.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e036-mirror-court/e036-mirror-court.tests/2k751ik3.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e036-mirror-court/e036-mirror-court.tests/32nj21oe.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e036-mirror-court/e036-mirror-court.tests/3ri129n3.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e036-mirror-court/e036-mirror-court.tests/45q8gtrj.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e036-mirror-court/e036-mirror-court.tests/4iq3kyv4.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e036-mirror-court/e036-mirror-court.tests/4lmv55wk.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e036-mirror-court/e036-mirror-court.tests/5ealezel.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e036-mirror-court/e036-mirror-court.tests/5kx6hjru.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e036-mirror-court/e036-mirror-court.tests/5qshjztk.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e036-mirror-court/e036-mirror-court.tests/64hgh06c.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e036-mirror-court/e036-mirror-court.tests/baes95uw.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e036-mirror-court/e036-mirror-court.tests/dsflaq0j.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e036-mirror-court/e036-mirror-court.tests/manifest.json
[09:59:51] EDIT: File changed via Bash — capability-stories/e036-mirror-court/e036-mirror-court.tests/yjdv4661.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/e037-alchemists-tenement.story
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/e037-alchemists-tenement.tests/11revgx8.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/e037-alchemists-tenement.tests/1fawk3rp.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/e037-alchemists-tenement.tests/1hdd1fle.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/e037-alchemists-tenement.tests/1k6pq9wa.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/e037-alchemists-tenement.tests/1nwigd2y.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/e037-alchemists-tenement.tests/1qb4frgc.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/e037-alchemists-tenement.tests/1sds09es.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/e037-alchemists-tenement.tests/1sl83yo3.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/e037-alchemists-tenement.tests/24qt44k9.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/e037-alchemists-tenement.tests/26vxw6b3.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/e037-alchemists-tenement.tests/27a4mbio.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/e037-alchemists-tenement.tests/29lwromf.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/e037-alchemists-tenement.tests/2d9fd9m4.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/e037-alchemists-tenement.tests/2ew3labp.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/e037-alchemists-tenement.tests/2uwaf1t8.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/e037-alchemists-tenement.tests/2yy94o14.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/e037-alchemists-tenement.tests/3bz22lvi.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/e037-alchemists-tenement.tests/3g6tyf25.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/e037-alchemists-tenement.tests/3i65gl9n.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/e037-alchemists-tenement.tests/3ri129n3.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/e037-alchemists-tenement.tests/3x6r9zxu.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/e037-alchemists-tenement.tests/44ehd0rx.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/e037-alchemists-tenement.tests/4dujc1nt.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/e037-alchemists-tenement.tests/4jrbth1m.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/e037-alchemists-tenement.tests/4lwwakpl.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/e037-alchemists-tenement.tests/58jo6608.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/e037-alchemists-tenement.tests/5axsowzl.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/e037-alchemists-tenement.tests/5n683zkh.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/e037-alchemists-tenement.tests/5tacnvr0.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/e037-alchemists-tenement.tests/8e5c16me.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/e037-alchemists-tenement.tests/d622czhq.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/e037-alchemists-tenement.tests/manifest.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/e037-alchemists-tenement.tests/nak5zpyk.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/e037-alchemists-tenement.tests/uaij8krs.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/e037-alchemists-tenement.tests/wvwj7ia6.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/floors/basement.chord
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/floors/first.chord
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/floors/ground.chord
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/floors/second.chord
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/floors/top.chord
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/tenants/achterberg.chord
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/tenants/dragomir.chord
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/tenants/felix.chord
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/tenants/hasp.chord
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/tenants/ola.chord
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/verbs.chord
[09:59:52] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/voices/house.chord
[09:59:52] EDIT: File changed via Bash — capability-stories/e038-the-weather-guild/assets/audio/bell.wav
[09:59:52] EDIT: File changed via Bash — capability-stories/e038-the-weather-guild/assets/audio/thunder.wav
[09:59:52] EDIT: File changed via Bash — capability-stories/e038-the-weather-guild/assets/images/guildhall.png
[09:59:52] EDIT: File changed via Bash — capability-stories/e038-the-weather-guild/e038-the-weather-guild.story
[09:59:52] EDIT: File changed via Bash — capability-stories/e038-the-weather-guild/e038-the-weather-guild.tests/17l35hyp.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e038-the-weather-guild/e038-the-weather-guild.tests/196y3u2u.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e038-the-weather-guild/e038-the-weather-guild.tests/1bg9zo2a.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e038-the-weather-guild/e038-the-weather-guild.tests/1d4iyrf5.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e038-the-weather-guild/e038-the-weather-guild.tests/1fcqtye7.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e038-the-weather-guild/e038-the-weather-guild.tests/1mauwcmt.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e038-the-weather-guild/e038-the-weather-guild.tests/1sa4so1h.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e038-the-weather-guild/e038-the-weather-guild.tests/216phe2y.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e038-the-weather-guild/e038-the-weather-guild.tests/220nn2y9.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e038-the-weather-guild/e038-the-weather-guild.tests/2680h6w5.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e038-the-weather-guild/e038-the-weather-guild.tests/294oeltp.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e038-the-weather-guild/e038-the-weather-guild.tests/2a2dwmul.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e038-the-weather-guild/e038-the-weather-guild.tests/2nhn5uoh.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e038-the-weather-guild/e038-the-weather-guild.tests/3bpncj0y.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e038-the-weather-guild/e038-the-weather-guild.tests/3c56cnm5.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e038-the-weather-guild/e038-the-weather-guild.tests/3mnbhhk0.json
[09:59:52] EDIT: File changed via Bash — capability-stories/e038-the-weather-guild/e038-the-weather-guild.tests/3ri129n3.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e038-the-weather-guild/e038-the-weather-guild.tests/3xeqkuvz.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e038-the-weather-guild/e038-the-weather-guild.tests/4ovlhb1h.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e038-the-weather-guild/e038-the-weather-guild.tests/525481ez.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e038-the-weather-guild/e038-the-weather-guild.tests/5485uy07.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e038-the-weather-guild/e038-the-weather-guild.tests/54rctspp.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e038-the-weather-guild/e038-the-weather-guild.tests/5iq6iouh.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e038-the-weather-guild/e038-the-weather-guild.tests/5jkby0xv.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e038-the-weather-guild/e038-the-weather-guild.tests/5vz1ymcs.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e038-the-weather-guild/e038-the-weather-guild.tests/b7wn37fh.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e038-the-weather-guild/e038-the-weather-guild.tests/ht006nk1.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e038-the-weather-guild/e038-the-weather-guild.tests/manifest.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e039-clockmakers-bridge/assets/audio/bearing-knock.wav
[09:59:53] EDIT: File changed via Bash — capability-stories/e039-clockmakers-bridge/assets/audio/engine-beat.wav
[09:59:53] EDIT: File changed via Bash — capability-stories/e039-clockmakers-bridge/assets/audio/ship-whistle.wav
[09:59:53] EDIT: File changed via Bash — capability-stories/e039-clockmakers-bridge/e039-clockmakers-bridge.story
[09:59:53] EDIT: File changed via Bash — capability-stories/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/11y7bo1s.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/1cdkn1od.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/1uv3n0ez.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/20mt0jdf.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/23qftu79.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/2ebo8y42.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/2g3sowa3.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/2r04xm85.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/3h1xc1wh.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/3njsymzc.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/3ri129n3.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/3s8chna0.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/40ch7h7e.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/43dvjw5m.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/4gdg91mx.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/4h6oqlf9.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/4uuypztc.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/51uedwcr.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/578zbwv1.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/5e15xqni.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/60rxhs4e.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/fmopbfgl.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/kxkitmtc.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/lp2baxb5.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/manifest.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/nu1uqxke.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/r6wfd60c.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e039-clockmakers-bridge/e039-clockmakers-bridge.tests/uie6ob4s.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e040-automaton-orchestra/e040-automaton-orchestra.story
[09:59:53] EDIT: File changed via Bash — capability-stories/e040-automaton-orchestra/e040-automaton-orchestra.tests/1065l8f0.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e040-automaton-orchestra/e040-automaton-orchestra.tests/11bvhfee.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e040-automaton-orchestra/e040-automaton-orchestra.tests/1n1f7adl.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e040-automaton-orchestra/e040-automaton-orchestra.tests/2jedx4ek.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e040-automaton-orchestra/e040-automaton-orchestra.tests/3fh8roe3.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e040-automaton-orchestra/e040-automaton-orchestra.tests/3ri129n3.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e040-automaton-orchestra/e040-automaton-orchestra.tests/5r7v3xof.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e040-automaton-orchestra/e040-automaton-orchestra.tests/64gxh4jx.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e040-automaton-orchestra/e040-automaton-orchestra.tests/manifest.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e041-mill-at-stonebeck/assets/audio/mill-beat.wav
[09:59:53] EDIT: File changed via Bash — capability-stories/e041-mill-at-stonebeck/assets/audio/trip-clang.wav
[09:59:53] EDIT: File changed via Bash — capability-stories/e041-mill-at-stonebeck/browser/e041-mill-at-stonebeck.css
[09:59:53] EDIT: File changed via Bash — capability-stories/e041-mill-at-stonebeck/e041-mill-at-stonebeck.story
[09:59:53] EDIT: File changed via Bash — capability-stories/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/1exqztjx.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/1fcqtye7.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/1s8uop5t.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/26uv1y8h.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/275elzxx.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/2ge23czn.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/2koigwwb.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/2kzpxnv9.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/3294wya3.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/39csvdtb.json
[09:59:53] EDIT: File changed via Bash — capability-stories/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/3iwthkhg.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/3ri129n3.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/42pay800.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/46bta6cn.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/4ffqx7d5.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/4pxieav7.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/5cie7gff.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/5e3wc2lf.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/5gnphtqy.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/5xpf7qen.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/61uulsub.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/cykvpcqb.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/jepju831.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/manifest.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/oyqd4tgj.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e041-mill-at-stonebeck/e041-mill-at-stonebeck.tests/uaij8krs.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e042-elevator-inspector/e042-elevator-inspector.story
[09:59:54] EDIT: File changed via Bash — capability-stories/e042-elevator-inspector/e042-elevator-inspector.tests/1hcxiqrn.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e042-elevator-inspector/e042-elevator-inspector.tests/1ihv7jfk.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e042-elevator-inspector/e042-elevator-inspector.tests/1oa98mwk.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e042-elevator-inspector/e042-elevator-inspector.tests/1r1ayi8s.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e042-elevator-inspector/e042-elevator-inspector.tests/239itjx0.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e042-elevator-inspector/e042-elevator-inspector.tests/2680h6w5.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e042-elevator-inspector/e042-elevator-inspector.tests/2fkdqksg.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e042-elevator-inspector/e042-elevator-inspector.tests/2vrjydww.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e042-elevator-inspector/e042-elevator-inspector.tests/3i5pqqyf.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e042-elevator-inspector/e042-elevator-inspector.tests/3iwx547y.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e042-elevator-inspector/e042-elevator-inspector.tests/3kfpa0r0.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e042-elevator-inspector/e042-elevator-inspector.tests/3m1its5g.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e042-elevator-inspector/e042-elevator-inspector.tests/3ri129n3.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e042-elevator-inspector/e042-elevator-inspector.tests/4b211tf8.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e042-elevator-inspector/e042-elevator-inspector.tests/4f3z0r1i.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e042-elevator-inspector/e042-elevator-inspector.tests/4ljj9wpt.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e042-elevator-inspector/e042-elevator-inspector.tests/58e5j2de.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e042-elevator-inspector/e042-elevator-inspector.tests/5kx6hjru.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e042-elevator-inspector/e042-elevator-inspector.tests/5t3xusxp.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e042-elevator-inspector/e042-elevator-inspector.tests/61dmo9le.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e042-elevator-inspector/e042-elevator-inspector.tests/622gzdfq.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e042-elevator-inspector/e042-elevator-inspector.tests/69bckuz5.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e042-elevator-inspector/e042-elevator-inspector.tests/9j9pzjmi.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e042-elevator-inspector/e042-elevator-inspector.tests/geh5yfxz.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e042-elevator-inspector/e042-elevator-inspector.tests/manifest.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e042-elevator-inspector/e042-elevator-inspector.tests/n7xwjjdt.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e044-apothecarys-fire/e044-apothecarys-fire.story
[09:59:54] EDIT: File changed via Bash — capability-stories/e044-apothecarys-fire/e044-apothecarys-fire.tests/13btkuxc.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e044-apothecarys-fire/e044-apothecarys-fire.tests/1avszyym.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e044-apothecarys-fire/e044-apothecarys-fire.tests/1jtf2yp3.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e044-apothecarys-fire/e044-apothecarys-fire.tests/2culwtv2.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e044-apothecarys-fire/e044-apothecarys-fire.tests/2g7dxdwl.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e044-apothecarys-fire/e044-apothecarys-fire.tests/30r18qjs.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e044-apothecarys-fire/e044-apothecarys-fire.tests/33asl2mn.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e044-apothecarys-fire/e044-apothecarys-fire.tests/38pem4r3.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e044-apothecarys-fire/e044-apothecarys-fire.tests/3cj0pimw.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e044-apothecarys-fire/e044-apothecarys-fire.tests/3gg9tt8p.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e044-apothecarys-fire/e044-apothecarys-fire.tests/3i86qv1b.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e044-apothecarys-fire/e044-apothecarys-fire.tests/3r6t1j37.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e044-apothecarys-fire/e044-apothecarys-fire.tests/3ri129n3.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e044-apothecarys-fire/e044-apothecarys-fire.tests/3rolgssj.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e044-apothecarys-fire/e044-apothecarys-fire.tests/44fxnchu.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e044-apothecarys-fire/e044-apothecarys-fire.tests/44h71ro4.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e044-apothecarys-fire/e044-apothecarys-fire.tests/47t675wr.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e044-apothecarys-fire/e044-apothecarys-fire.tests/4qzydy9c.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e044-apothecarys-fire/e044-apothecarys-fire.tests/54rctspp.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e044-apothecarys-fire/e044-apothecarys-fire.tests/57dd8r9g.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e044-apothecarys-fire/e044-apothecarys-fire.tests/5e34clh0.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e044-apothecarys-fire/e044-apothecarys-fire.tests/5hcsaxyb.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e044-apothecarys-fire/e044-apothecarys-fire.tests/j0xmm3iz.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e044-apothecarys-fire/e044-apothecarys-fire.tests/manifest.json
[09:59:54] EDIT: File changed via Bash — capability-stories/e044-apothecarys-fire/e044-apothecarys-fire.tests/tzs23hsy.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e044-apothecarys-fire/e044-apothecarys-fire.tests/vif5o3rm.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e053-snow-school/e053-snow-school.story
[09:59:55] EDIT: File changed via Bash — capability-stories/e053-snow-school/e053-snow-school.tests/13poufvn.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e053-snow-school/e053-snow-school.tests/1lprul7z.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e053-snow-school/e053-snow-school.tests/1nuegyxz.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e053-snow-school/e053-snow-school.tests/1oa98mwk.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e053-snow-school/e053-snow-school.tests/1oob9wqi.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e053-snow-school/e053-snow-school.tests/1rtwumpe.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e053-snow-school/e053-snow-school.tests/1tcishlo.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e053-snow-school/e053-snow-school.tests/1wfiwhxs.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e053-snow-school/e053-snow-school.tests/221t1ll1.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e053-snow-school/e053-snow-school.tests/26uv1y8h.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e053-snow-school/e053-snow-school.tests/2oceimz9.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e053-snow-school/e053-snow-school.tests/3f9xdtjf.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e053-snow-school/e053-snow-school.tests/3iwx547y.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e053-snow-school/e053-snow-school.tests/3mqutzyv.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e053-snow-school/e053-snow-school.tests/3n4ag0lv.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e053-snow-school/e053-snow-school.tests/3ri129n3.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e053-snow-school/e053-snow-school.tests/4adzpj4x.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e053-snow-school/e053-snow-school.tests/4konudxj.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e053-snow-school/e053-snow-school.tests/58evgz8m.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e053-snow-school/e053-snow-school.tests/591asuyg.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e053-snow-school/e053-snow-school.tests/5o7vurr1.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e053-snow-school/e053-snow-school.tests/5w2gs2eg.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e053-snow-school/e053-snow-school.tests/lginncwr.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e053-snow-school/e053-snow-school.tests/manifest.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e053-snow-school/e053-snow-school.tests/xz112d3e.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e053-snow-school/e053-snow-school.tests/z1rpvj73.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e056-hospital-in-the-church/e056-hospital-in-the-church.story
[09:59:55] EDIT: File changed via Bash — capability-stories/e056-hospital-in-the-church/e056-hospital-in-the-church.tests/1as8lwh5.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e056-hospital-in-the-church/e056-hospital-in-the-church.tests/1oa98mwk.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e056-hospital-in-the-church/e056-hospital-in-the-church.tests/1q95xp70.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e056-hospital-in-the-church/e056-hospital-in-the-church.tests/294d13hi.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e056-hospital-in-the-church/e056-hospital-in-the-church.tests/2xk6hy9q.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e056-hospital-in-the-church/e056-hospital-in-the-church.tests/3ip4r3pm.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e056-hospital-in-the-church/e056-hospital-in-the-church.tests/3qruemxg.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e056-hospital-in-the-church/e056-hospital-in-the-church.tests/3ri129n3.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e056-hospital-in-the-church/e056-hospital-in-the-church.tests/4h740cty.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e056-hospital-in-the-church/e056-hospital-in-the-church.tests/4jedyvvc.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e056-hospital-in-the-church/e056-hospital-in-the-church.tests/4t3kom89.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e056-hospital-in-the-church/e056-hospital-in-the-church.tests/4xexgrfm.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e056-hospital-in-the-church/e056-hospital-in-the-church.tests/5bfdumym.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e056-hospital-in-the-church/e056-hospital-in-the-church.tests/5optlhb2.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e056-hospital-in-the-church/e056-hospital-in-the-church.tests/5q8ru3qv.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e056-hospital-in-the-church/e056-hospital-in-the-church.tests/5qk6crc0.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e056-hospital-in-the-church/e056-hospital-in-the-church.tests/5zz76ejn.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e056-hospital-in-the-church/e056-hospital-in-the-church.tests/6c0slnvp.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e056-hospital-in-the-church/e056-hospital-in-the-church.tests/6do84ixf.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e056-hospital-in-the-church/e056-hospital-in-the-church.tests/7iqglsfu.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e056-hospital-in-the-church/e056-hospital-in-the-church.tests/hada1ll3.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e056-hospital-in-the-church/e056-hospital-in-the-church.tests/manifest.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e056-hospital-in-the-church/e056-hospital-in-the-church.tests/oyqd4tgj.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e056-hospital-in-the-church/e056-hospital-in-the-church.tests/urccuyk4.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e056-hospital-in-the-church/e056-hospital-in-the-church.tests/yq1s1dna.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e059-ice-road-sled/e059-ice-road-sled.story
[09:59:55] EDIT: File changed via Bash — capability-stories/e059-ice-road-sled/e059-ice-road-sled.tests/137pkmc0.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e059-ice-road-sled/e059-ice-road-sled.tests/1aafnxq3.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e059-ice-road-sled/e059-ice-road-sled.tests/1ljwqsmj.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e059-ice-road-sled/e059-ice-road-sled.tests/1sc0ratz.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e059-ice-road-sled/e059-ice-road-sled.tests/20hzwzyq.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e059-ice-road-sled/e059-ice-road-sled.tests/2e06rjua.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e059-ice-road-sled/e059-ice-road-sled.tests/341s4sv6.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e059-ice-road-sled/e059-ice-road-sled.tests/37zltgas.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e059-ice-road-sled/e059-ice-road-sled.tests/3la5mbmp.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e059-ice-road-sled/e059-ice-road-sled.tests/3r6t1j37.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e059-ice-road-sled/e059-ice-road-sled.tests/3ri129n3.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e059-ice-road-sled/e059-ice-road-sled.tests/4olqp695.json
[09:59:55] EDIT: File changed via Bash — capability-stories/e059-ice-road-sled/e059-ice-road-sled.tests/543ogd8g.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e059-ice-road-sled/e059-ice-road-sled.tests/55br0wxh.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e059-ice-road-sled/e059-ice-road-sled.tests/5cie7gff.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e059-ice-road-sled/e059-ice-road-sled.tests/5luwr0ej.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e059-ice-road-sled/e059-ice-road-sled.tests/8wz9q6in.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e059-ice-road-sled/e059-ice-road-sled.tests/bm0jg9xp.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e059-ice-road-sled/e059-ice-road-sled.tests/j42dtral.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e059-ice-road-sled/e059-ice-road-sled.tests/manifest.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e059-ice-road-sled/e059-ice-road-sled.tests/swyspt9l.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e059-ice-road-sled/e059-ice-road-sled.tests/wth73opi.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e059-ice-road-sled/e059-ice-road-sled.tests/ys0tl5j1.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/e068-breadfruit-and-radio.story
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/e068-breadfruit-and-radio.tests/1d4iyrf5.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/e068-breadfruit-and-radio.tests/1rgzy63n.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/e068-breadfruit-and-radio.tests/1sds09es.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/e068-breadfruit-and-radio.tests/1wyehmb9.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/e068-breadfruit-and-radio.tests/1x3r5ium.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/e068-breadfruit-and-radio.tests/1xtzfgal.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/e068-breadfruit-and-radio.tests/23jfc19x.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/e068-breadfruit-and-radio.tests/2a2dwmul.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/e068-breadfruit-and-radio.tests/2bajvw7g.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/e068-breadfruit-and-radio.tests/2k6fcrj9.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/e068-breadfruit-and-radio.tests/2paa4zbk.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/e068-breadfruit-and-radio.tests/2q5thyuh.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/e068-breadfruit-and-radio.tests/2spoznvl.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/e068-breadfruit-and-radio.tests/2tjtw9vr.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/e068-breadfruit-and-radio.tests/3drmkz5z.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/e068-breadfruit-and-radio.tests/3et6g86g.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/e068-breadfruit-and-radio.tests/3lukissu.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/e068-breadfruit-and-radio.tests/3qf6m887.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/e068-breadfruit-and-radio.tests/3ri129n3.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/e068-breadfruit-and-radio.tests/452zf1lp.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/e068-breadfruit-and-radio.tests/46mayvcn.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/e068-breadfruit-and-radio.tests/4kemg1oa.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/e068-breadfruit-and-radio.tests/4o71o4hz.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/e068-breadfruit-and-radio.tests/4pm5dpuf.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/e068-breadfruit-and-radio.tests/4xkvxea2.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/e068-breadfruit-and-radio.tests/543ogd8g.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/e068-breadfruit-and-radio.tests/5fwbju9k.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/e068-breadfruit-and-radio.tests/5iq6iouh.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/e068-breadfruit-and-radio.tests/5kx6hjru.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/e068-breadfruit-and-radio.tests/5o13316l.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/e068-breadfruit-and-radio.tests/69tzouy5.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/e068-breadfruit-and-radio.tests/6dp9d52i.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/e068-breadfruit-and-radio.tests/manifest.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/e068-breadfruit-and-radio.tests/uie6ob4s.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/e068-breadfruit-and-radio.tests/yd8jpmqe.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/people/fetu.chord
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/people/moana.chord
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/people/neighbours.chord
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/people/sterling.chord
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/people/tomasi.chord
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/regions/lagoon.chord
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/regions/shore.chord
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/regions/station.chord
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/regions/village.chord
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/the-day.chord
[09:59:56] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/verbs.chord
[09:59:56] EDIT: File changed via Bash — capability-stories/e072-ghost-of-the-galleon/e072-ghost-of-the-galleon.story
[09:59:56] EDIT: File changed via Bash — capability-stories/e072-ghost-of-the-galleon/e072-ghost-of-the-galleon.tests/13jw4ead.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e072-ghost-of-the-galleon/e072-ghost-of-the-galleon.tests/196y3u2u.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e072-ghost-of-the-galleon/e072-ghost-of-the-galleon.tests/1hl44egd.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e072-ghost-of-the-galleon/e072-ghost-of-the-galleon.tests/1qb4frgc.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e072-ghost-of-the-galleon/e072-ghost-of-the-galleon.tests/1rbooigl.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e072-ghost-of-the-galleon/e072-ghost-of-the-galleon.tests/2co619qs.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e072-ghost-of-the-galleon/e072-ghost-of-the-galleon.tests/2eqd5m82.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e072-ghost-of-the-galleon/e072-ghost-of-the-galleon.tests/2hqcug3h.json
[09:59:56] EDIT: File changed via Bash — capability-stories/e072-ghost-of-the-galleon/e072-ghost-of-the-galleon.tests/30apf19f.json
[09:59:57] EDIT: File changed via Bash — capability-stories/e072-ghost-of-the-galleon/e072-ghost-of-the-galleon.tests/3enig27b.json
[09:59:57] EDIT: File changed via Bash — capability-stories/e072-ghost-of-the-galleon/e072-ghost-of-the-galleon.tests/3ri129n3.json
[09:59:57] EDIT: File changed via Bash — capability-stories/e072-ghost-of-the-galleon/e072-ghost-of-the-galleon.tests/3tmfahpq.json
[09:59:57] EDIT: File changed via Bash — capability-stories/e072-ghost-of-the-galleon/e072-ghost-of-the-galleon.tests/4yntdjgq.json
[09:59:57] EDIT: File changed via Bash — capability-stories/e072-ghost-of-the-galleon/e072-ghost-of-the-galleon.tests/5f79ocff.json
[09:59:57] EDIT: File changed via Bash — capability-stories/e072-ghost-of-the-galleon/e072-ghost-of-the-galleon.tests/5ofu9tsw.json
[09:59:57] EDIT: File changed via Bash — capability-stories/e072-ghost-of-the-galleon/e072-ghost-of-the-galleon.tests/5t6km89x.json
[09:59:57] EDIT: File changed via Bash — capability-stories/e072-ghost-of-the-galleon/e072-ghost-of-the-galleon.tests/67hq95on.json
[09:59:57] EDIT: File changed via Bash — capability-stories/e072-ghost-of-the-galleon/e072-ghost-of-the-galleon.tests/7ldojf8e.json
[09:59:57] EDIT: File changed via Bash — capability-stories/e072-ghost-of-the-galleon/e072-ghost-of-the-galleon.tests/manifest.json
[09:59:57] EDIT: File changed via Bash — capability-stories/e072-ghost-of-the-galleon/e072-ghost-of-the-galleon.tests/ntyifkmf.json
[09:59:57] EDIT: File changed via Bash — capability-stories/e072-ghost-of-the-galleon/e072-ghost-of-the-galleon.tests/oijl9ont.json
[09:59:57] EDIT: File changed via Bash — capability-stories/e072-ghost-of-the-galleon/e072-ghost-of-the-galleon.tests/t8txa764.json
[10:01:47] EDIT: File changed via Bash — docs/work/reduced-chord-syntax/capabilities.md
[10:01:47] EDIT: File changed via Bash — scripts/check-capabilities.mjs
[10:02:13] TEST: Tests failed — 1 failed 1 failed 1 failed 7 passed
[10:02:13] EDIT: File changed via Bash — scripts/__tests__/check-capabilities.test.ts
[10:09:05] TEST: Tests passed — 1 passed 8 passed
[10:09:40] TEST: Tests passed — 29 passed 230 passed
[10:10:16] EDIT: File changed via Bash — docs/work/reduced-chord-syntax/census.md
[10:10:16] EDIT: File changed via Bash — docs/work/reduced-chord-syntax/plan.md
[10:11:18] EDIT: File edited — docs/work/reduced-chord-syntax/plan.md
[10:11:49] EDIT: File changed via Bash — docs/context/session-20261231-2229-reduced-chord-syntax.md
[10:12:55] TEST: Tests passed — 1 passed 25 passed
[10:14:25] TEST: Tests passed — 14 passed 166 passed
[10:14:53] GIT: Git operation — bash /Users/david/.claude/scripts/git-commit.sh
[10:16:02] EDIT: File changed via Bash — packages/chord/src/parser.ts
[10:17:14] EDIT: File changed via Bash — packages/branch-tester/src/claims/claim-fragment-gate.ts
[10:17:15] EDIT: File changed via Bash — packages/branch-tester/src/claims/claim-lock.ts
[10:17:15] EDIT: File changed via Bash — packages/chord/chord.ebnf
[10:17:15] EDIT: File changed via Bash — packages/chord/src/ast.ts
[10:17:15] EDIT: File changed via Bash — packages/chord/src/claims.ts
[10:17:15] EDIT: File changed via Bash — packages/chord/src/completion.ts
[10:17:15] EDIT: File changed via Bash — packages/chord/src/ir.ts
[10:17:15] EDIT: File changed via Bash — packages/chord/src/removed-forms.ts
[10:17:15] EDIT: File changed via Bash — packages/devkit/templates/story-chord/story.story.template
[10:17:15] EDIT: File changed via Bash — scripts/check-chord-snippets.cjs
[10:17:15] EDIT: File changed via Bash — scripts/g3-fernhill-browser-proof.mjs
[10:17:15] EDIT: File changed via Bash — tools/ide/PaneHost/README.md
[10:17:15] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/ImportRefactor.cs
[10:17:15] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/OverrideSourceEdit.cs
[10:17:15] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/PhraseSourceEdit.cs
[10:17:29] EDIT: File changed via Bash — branch-stories/familyzoo-v01/familyzoo-v01.story
[10:17:29] EDIT: File changed via Bash — branch-stories/familyzoo-v02/familyzoo-v02.story
[10:17:29] EDIT: File changed via Bash — branch-stories/familyzoo-v03/familyzoo-v03.story
[10:17:29] EDIT: File changed via Bash — branch-stories/familyzoo-v04/familyzoo-v04.story
[10:17:29] EDIT: File changed via Bash — branch-stories/familyzoo-v05/familyzoo-v05.story
[10:17:29] EDIT: File changed via Bash — branch-stories/familyzoo-v06/familyzoo-v06.story
[10:17:29] EDIT: File changed via Bash — branch-stories/familyzoo-v07/familyzoo-v07.story
[10:17:29] EDIT: File changed via Bash — branch-stories/familyzoo-v08/familyzoo-v08.story
[10:17:29] EDIT: File changed via Bash — branch-stories/familyzoo-v09/familyzoo-v09.story
[10:17:29] EDIT: File changed via Bash — branch-stories/familyzoo-v10/familyzoo-v10.story
[10:17:29] EDIT: File changed via Bash — branch-stories/familyzoo-v11/familyzoo-v11.story
[10:17:29] EDIT: File changed via Bash — branch-stories/familyzoo-v12/familyzoo-v12.story
[10:17:29] EDIT: File changed via Bash — branch-stories/familyzoo-v13/familyzoo-v13.story
[10:17:29] EDIT: File changed via Bash — branch-stories/familyzoo-v14/familyzoo-v14.story
[10:17:29] EDIT: File changed via Bash — branch-stories/familyzoo-v15/familyzoo-v15.story
[10:17:29] EDIT: File changed via Bash — branch-stories/familyzoo-v16/familyzoo-v16.story
[10:17:29] EDIT: File changed via Bash — branch-stories/familyzoo/familyzoo.story
[10:17:29] EDIT: File changed via Bash — branch-stories/fernhill/fernhill.claims.chord
[10:17:29] EDIT: File changed via Bash — branch-stories/fernhill/fernhill.story
[10:17:29] EDIT: File changed via Bash — branch-stories/ides-of-march/ides-of-march.story
[10:17:29] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-A.story
[10:17:29] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-B.story
[10:17:29] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-C.story
[10:17:29] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-D.story
[10:17:29] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-E.story
[10:17:29] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-F.story
[10:17:29] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-G.story
[10:17:29] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-H.story
[10:17:29] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-I.story
[10:17:29] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-J.story
[10:17:29] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-K.story
[10:17:29] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-L.story
[10:17:29] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-M.story
[10:17:29] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-N.story
[10:17:29] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-O.story
[10:17:29] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-P.story
[10:17:29] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-Q.story
[10:17:29] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-R.story
[10:17:29] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-S.story
[10:17:29] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-T.story
[10:17:29] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-U.story
[10:17:29] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-V.story
[10:17:29] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-W.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-X.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-Y.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-01/TEST-001-Z.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-A.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-B.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-C.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-D.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-E.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-F.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-G.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-H.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-I.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-J.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-K.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-L.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-M.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-N.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-O.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-P.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-Q.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-R.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-S.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-T.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-U.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-V.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-02/TEST-002-Z.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-A.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-B.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-C.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-D.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-E.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-F.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-G.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-H.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-I.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-J.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-K.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-L.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-M.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-N.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-O.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-P.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-Q.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-R.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-S.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-T.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-U.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-V.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-03/TEST-003-Z.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-A.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-B.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-C.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-D.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-E.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-F.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-G.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-H.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-I.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-J.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-K.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-L.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-M.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-N.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-O.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-P.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-Q.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-R.story
[10:17:30] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-S.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-T.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-U.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-V.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-04/TEST-004-Z.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-A.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-B.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-C.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-D.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-E.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-F.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-G.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-H.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-I.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-J.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-K.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-L.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-M.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-N.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-O.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-P.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-Q.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-R.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-S.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-T.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-U.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-V.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-05/TEST-005-Z.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-A.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-B.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-C.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-D.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-E.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-F.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-G.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-H.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-I.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-J.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-K.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-L.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-M.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-N.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-O.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-P.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-Q.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-R.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-S.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-T.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-U.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-V.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/seeded/room-06/TEST-006-Z.story
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/upps.claims.chord
[10:17:31] EDIT: File changed via Bash — branch-stories/upps/upps.story
[10:17:31] EDIT: File changed via Bash — branch-stories/wumpus/wumpus.claims.chord
[10:17:31] EDIT: File changed via Bash — branch-stories/wumpus/wumpus.story
[10:17:31] EDIT: File changed via Bash — capability-stories/e001-surveyors-chest/e001-surveyors-chest.story
[10:17:31] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/e002-paper-trail-of-aunt-ida.story
[10:17:31] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/house.chord
[10:17:31] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/hunt.chord
[10:17:31] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/people.chord
[10:17:31] EDIT: File changed via Bash — capability-stories/e002-paper-trail-of-aunt-ida/words.chord
[10:17:31] EDIT: File changed via Bash — capability-stories/e003-desert-caravan-cache/e003-desert-caravan-cache.story
[10:17:31] EDIT: File changed via Bash — capability-stories/e004-auction-lot-forty/e004-auction-lot-forty.story
[10:17:31] EDIT: File changed via Bash — capability-stories/e005-cartographers-children/e005-cartographers-children.claims.chord
[10:17:31] EDIT: File changed via Bash — capability-stories/e005-cartographers-children/e005-cartographers-children.story
[10:17:31] EDIT: File changed via Bash — capability-stories/e006-metal-detector-club/e006-metal-detector-club.story
[10:17:31] EDIT: File changed via Bash — capability-stories/e007-dinner-at-harrow-lock/canal.chord
[10:17:31] EDIT: File changed via Bash — capability-stories/e007-dinner-at-harrow-lock/e007-dinner-at-harrow-lock.story
[10:17:31] EDIT: File changed via Bash — capability-stories/e007-dinner-at-harrow-lock/house.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e007-dinner-at-harrow-lock/yard.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e008-the-understudy/e008-the-understudy.story
[10:17:32] EDIT: File changed via Bash — capability-stories/e009-glasshouse-nine/e009-glasshouse-nine.story
[10:17:32] EDIT: File changed via Bash — capability-stories/e010-snowbound-chess-club/e010-snowbound-chess-club.story
[10:17:32] EDIT: File changed via Bash — capability-stories/e011-the-fifth-bellringer/e011-the-fifth-bellringer.story
[10:17:32] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/aprons.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/benny.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/curtis.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/e012-death-on-the-night-shift.story
[10:17:32] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/ground-floor.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/magda.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/oven-and-mixer.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/shireen.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/verbs.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e012-death-on-the-night-shift/words.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e013-scribe-of-the-silent-tomb/e013-scribe-of-the-silent-tomb.story
[10:17:32] EDIT: File changed via Bash — capability-stories/e014-the-false-door/e014-the-false-door.story
[10:17:32] EDIT: File changed via Bash — capability-stories/e015-nile-in-flood/e015-nile-in-flood.story
[10:17:32] EDIT: File changed via Bash — capability-stories/e016-archaeologists-cipher/e016-archaeologists-cipher.story
[10:17:32] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/e017-feather-and-scale.story
[10:17:32] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/regions/baker.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/regions/court.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/regions/gates.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/regions/reeds.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/regions/river.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/regions/tomb.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/regions/words.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e017-feather-and-scale/regions/wrongs.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e018-airless/e018-airless.story
[10:17:32] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/decks/aft.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/decks/empty.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/decks/garden.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/decks/sleepers.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/decks/watch.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/e019-the-long-sleepers.story
[10:17:32] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/people/gardener.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/people/marguerite.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/people/osei.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/people/wen.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/traits.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e019-the-long-sleepers/words.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e020-salvage-rights/e020-salvage-rights.story
[10:17:32] EDIT: File changed via Bash — capability-stories/e021-low-gravity-olympics/e021-low-gravity-olympics.story
[10:17:32] EDIT: File changed via Bash — capability-stories/e022-first-contact-kitchen/e022-first-contact-kitchen.story
[10:17:32] EDIT: File changed via Bash — capability-stories/e023-doldrums/e023-doldrums.story
[10:17:32] EDIT: File changed via Bash — capability-stories/e024-chronometer/e024-chronometer.story
[10:17:32] EDIT: File changed via Bash — capability-stories/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.story
[10:17:32] EDIT: File changed via Bash — capability-stories/e026-whale-road/e026-whale-road.story
[10:17:32] EDIT: File changed via Bash — capability-stories/e027-cable-layer/below.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e027-cable-layer/deck.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e027-cable-layer/drum.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e027-cable-layer/e027-cable-layer.story
[10:17:32] EDIT: File changed via Bash — capability-stories/e027-cable-layer/people.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e027-cable-layer/proof.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e027-cable-layer/splice.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e027-cable-layer/water.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e027-cable-layer/wire.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.story
[10:17:32] EDIT: File changed via Bash — capability-stories/e029-bus-driver-strike/e029-bus-driver-strike.story
[10:17:32] EDIT: File changed via Bash — capability-stories/e030-signal-box-at-crewhurst/e030-signal-box-at-crewhurst.story
[10:17:32] EDIT: File changed via Bash — capability-stories/e031-taxi-in-the-rain/e031-taxi-in-the-rain.story
[10:17:32] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/e032-metro-ghost-station.story
[10:17:32] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/people/colette.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/people/railway.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/places/archive.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/places/cordwain.chord
[10:17:32] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/places/tunnels.chord
[10:17:33] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/words/colette-voices.chord
[10:17:33] EDIT: File changed via Bash — capability-stories/e032-metro-ghost-station/words/phrases.chord
[10:17:33] EDIT: File changed via Bash — capability-stories/e033-parade-day-gridlock/e033-parade-day-gridlock.story
[10:17:33] EDIT: File changed via Bash — capability-stories/e034-the-borrowed-spell/e034-the-borrowed-spell.story
[10:17:33] EDIT: File changed via Bash — capability-stories/e035-hedge-witch-exam/e035-hedge-witch-exam.story
[10:17:33] EDIT: File changed via Bash — capability-stories/e036-mirror-court/e036-mirror-court.story
[10:17:33] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/e037-alchemists-tenement.story
[10:17:33] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/floors/basement.chord
[10:17:33] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/floors/first.chord
[10:17:33] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/floors/ground.chord
[10:17:33] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/tenants/achterberg.chord
[10:17:33] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/tenants/dragomir.chord
[10:17:33] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/tenants/felix.chord
[10:17:33] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/tenants/hasp.chord
[10:17:33] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/tenants/ola.chord
[10:17:33] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/verbs.chord
[10:17:33] EDIT: File changed via Bash — capability-stories/e037-alchemists-tenement/voices/house.chord
[10:17:33] EDIT: File changed via Bash — capability-stories/e038-the-weather-guild/e038-the-weather-guild.story
[10:17:33] EDIT: File changed via Bash — capability-stories/e039-clockmakers-bridge/e039-clockmakers-bridge.story
[10:17:33] EDIT: File changed via Bash — capability-stories/e040-automaton-orchestra/e040-automaton-orchestra.story
[10:17:33] EDIT: File changed via Bash — capability-stories/e041-mill-at-stonebeck/e041-mill-at-stonebeck.story
[10:17:33] EDIT: File changed via Bash — capability-stories/e042-elevator-inspector/e042-elevator-inspector.story
[10:17:33] EDIT: File changed via Bash — capability-stories/e044-apothecarys-fire/e044-apothecarys-fire.story
[10:17:33] EDIT: File changed via Bash — capability-stories/e053-snow-school/e053-snow-school.story
[10:17:33] EDIT: File changed via Bash — capability-stories/e056-hospital-in-the-church/e056-hospital-in-the-church.story
[10:17:33] EDIT: File changed via Bash — capability-stories/e059-ice-road-sled/e059-ice-road-sled.story
[10:17:33] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/e068-breadfruit-and-radio.story
[10:17:33] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/people/fetu.chord
[10:17:33] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/people/moana.chord
[10:17:33] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/people/neighbours.chord
[10:17:33] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/people/sterling.chord
[10:17:33] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/people/tomasi.chord
[10:17:33] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/regions/lagoon.chord
[10:17:33] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/regions/shore.chord
[10:17:33] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/regions/station.chord
[10:17:33] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/regions/village.chord
[10:17:33] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/the-day.chord
[10:17:33] EDIT: File changed via Bash — capability-stories/e068-breadfruit-and-radio/verbs.chord
[10:17:33] EDIT: File changed via Bash — capability-stories/e072-ghost-of-the-galleon/e072-ghost-of-the-galleon.story
[10:17:33] EDIT: File changed via Bash — packages/bootstrap/src/adr-327-phase3-role.test.ts
[10:17:33] EDIT: File changed via Bash — packages/branch-tester/tests/adr-418-memory-in-walks.test.ts
[10:17:33] EDIT: File changed via Bash — packages/branch-tester/tests/character-words.test.ts
[10:17:33] EDIT: File changed via Bash — packages/branch-tester/tests/claim-fragment-gate.test.ts
[10:17:33] EDIT: File changed via Bash — packages/branch-tester/tests/claim-lock.test.ts
[10:17:33] EDIT: File changed via Bash — packages/branch-tester/tests/claim-predicates.test.ts
[10:17:33] EDIT: File changed via Bash — packages/branch-tester/tests/derived-shared-game-rows.test.ts
[10:17:33] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/claims/claim-bits-fixture.story
[10:17:33] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/claims/counter-fixture.story
[10:17:33] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/claims/inert-line-fixture.story
[10:17:33] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/claims/outside-set-fixture.story
[10:17:33] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/action-guards.story
[10:17:33] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/compose.story
[10:17:33] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/counterpart.story
[10:17:33] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/guard-defect.story
[10:17:33] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/identical-heads.story
[10:17:33] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/intercepting.story
[10:17:33] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/keys-and-names.story
[10:17:33] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/must-order.story
[10:17:33] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/no-vocabulary.story
[10:17:33] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/occurrence-ordinals.story
[10:17:33] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/phrase-ladder.story
[10:17:33] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/physical-state.story
[10:17:33] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/platform-words.story
[10:17:33] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/reach-nobody.story
[10:17:33] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/reach-nouns.story
[10:17:33] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/reach.story
[10:17:33] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/refused-body.story
[10:17:33] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/region-guard.story
[10:17:34] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/skip.story
[10:17:34] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/vine-defect.story
[10:17:34] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/derived/vine.story
[10:17:34] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/end-state/end-state.story
[10:17:34] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/lens-ended/lens-ended.story
[10:17:34] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/lens-fixture/lens-fixture.story
[10:17:34] EDIT: File changed via Bash — packages/branch-tester/tests/fixtures/state-pins/state-pins.story
[10:17:34] EDIT: File changed via Bash — packages/character/tests/roundtrip/compiled-roundtrip.test.ts
[10:17:34] EDIT: File changed via Bash — packages/character/tests/roundtrip/id-translation.test.ts
[10:17:34] EDIT: File changed via Bash — packages/character/tests/roundtrip/normative-roundtrip.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/act-seats.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/act-statement.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/action-about-rows.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/action-pattern-articles.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/adjacent-room.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/adr-276-acceptance.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/adr-289-d3-d10.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/adr-289-d5-d6.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/adr-289-d8.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/adr-320-phase3.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/adr-320-phase4.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/adr-320-threads.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/adr-325-w1-make-wear.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/adr-327-phase1.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/adr-327-phase3.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/adr-329-d10-perform-step.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/adr-330-chapters.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/adr-349-room-name.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/adr-359-d1-thing.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/adr-360-d3a-duplicate-exit.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/adr-360-exit-table.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/adr-360-room-groups.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/adr-361-hatches-removed.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/adr-362-d5-trailing-words.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/adr-362-folds.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/adr-366-vehicle-front-end.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/adr-368-gerund-list.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/adr-369-container-settings.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/adr-371-settable-and-value-tail.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/adr-372-counterpart-tail.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/adr-372-topics-and-costs.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/adr-373-physical-state.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/adr-374-scope-senses.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/adr-375-sailing-front-end.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/adr-376-expanses-front-end.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/adr-378-passages-front-end.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/adr-392-trait-words.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/adr-400-hearing-a-line-and-make-know.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/adr-401-hearing-words.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/adr-409-singular-plural-forms.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/adr-418-memory-lines.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/adr-421-who-speaks.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/aka-placement.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/alteration-targets.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/analyzer-each-package.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/analyzer-one-rule.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/analyzer-phase-b.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/analyzer-phase-c.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/announce-mode.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/blocked-exit-unreachable.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/browser-classes.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/change-state-pairing.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/channel-capability.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/channel-record.test.ts
[10:17:34] EDIT: File changed via Bash — packages/chord/tests/channel-return.test.ts
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/character-declarations.test.ts
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/claims-cone.test.ts
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/claims.test.ts
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/clause-ids.test.ts
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/comments.test.ts
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/compile-gate-sweep.test.ts
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/completion.test.ts
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/composition-legality.test.ts
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/counter.test.ts
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/define-sound-heard.test.ts
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/dialogue-only-forms.test.ts
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/doors.test.ts
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/dotted-key-rejection.test.ts
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/dynamic-channels.test.ts
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/emit-payload.test.ts
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/ac5-random.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/cloak.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/comments-golden.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/compass.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/death.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/door-basic.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/door-redundant.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/door-vignette.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/drawbridge.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/drawing-room.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/each-compile.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/each-iteration.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/each-package.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/emit-payload.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/gatehouse.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/action-refusal-misplaced.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/ambiguous-ref.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/boolean-state.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/duplicate-clause.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/flag-entity.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/irreversible-state.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/is-word-readers.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/match-outside-each.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/missing-phrase.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/negated-requirement.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/negated-state.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/noun-dispatch.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/phrase-in-phrase.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/quantifier-closed.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/refusal-after-mutation.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/repeats-standard-grammar.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/shadow-state.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/slot-identity-test.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/state-collision.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/trait-name-taken.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/unbound-marker.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/undeclared-state.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/unknown-classifier.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/gates/unknown-value.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/lexer-golden/alterations-counters.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/lexer-golden/browser-classes-surface.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/lexer-golden/chord-4-0-3-surface.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/lexer-golden/chord-4-2-0-surface.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/lexer-golden/chord-4-claims.chord
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/lexer-golden/chord-4-surface.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/lexer-golden/conversation-surface.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/lexer-golden/folds-surface.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/lexer-golden/presence-and-chapters-surface.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/lexer-golden/regions-surface.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/lexer-golden/story-core.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/malformed/action-bad-refusal.story
[10:17:35] EDIT: File changed via Bash — packages/chord/tests/fixtures/malformed/end-mismatch.story
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/fixtures/malformed/every-bad-header.story
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/fixtures/malformed/missing-end-after.story
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/fixtures/malformed/missing-end-when.story
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/fixtures/malformed/sequence-bad-step.story
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/fixtures/malformed/trait-unterminated.story
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/fixtures/malformed/unknown-statement.story
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/fixtures/malformed/unterminated-string.story
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/fixtures/maze-sixteen.story
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/fixtures/media-sugar.story
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/fixtures/npc-behaviors.story
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/fixtures/owner-dispatch.story
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/fixtures/region-forest.story
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/fixtures/region-nesting.story
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/fixtures/topic-basic.story
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/fixtures/topic-vignette.story
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/fixtures/trait-classification.story
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/fixtures/traits-basic.story
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/fixtures/use-combat.story
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/fixtures/zoo-actions.story
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/fixtures/zoo-phase-c.story
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/fixtures/zoo-timeline.story
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/formatting.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/gh-359-detail-gate-timer-read.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/gh-709-reversible-and-trait-change.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/grammar-alterations.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/grammar-file.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/hunger.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/identity.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/import.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/landing.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/media-sugar.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/message-contract.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/message-override.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/movement-clauses.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/opening-block.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/parser-death.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/parser-each-package.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/parser-phase-b.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/parser.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/pattern-constructs.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/patterns.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/person-identity.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/phrase-overlap.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/phrase-uses.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/phrasebooks.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/places.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/player-timers.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/publish-readiness-phase3.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/rank-ladder-analysis.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/rank-ladder-parse.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/region-membership.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/scope-requirements.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/scoring-gate.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/seat-tables.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/secret-letter-phase4-resolution.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/servings-line.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/setting-domains.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/slot-spelling.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/starts-state.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/state-machine.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/story-block-fields.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/story-daemon.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/story-events-ir.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/story-is-state.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/timers.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/topics.test.ts
[10:17:36] EDIT: File changed via Bash — packages/chord/tests/use-extensions.test.ts
[10:17:37] EDIT: File changed via Bash — packages/chord/tests/validate-ir.test.ts
[10:17:37] EDIT: File changed via Bash — packages/chord/tests/zoo-surfaces-phase1.test.ts
[10:17:37] EDIT: File changed via Bash — packages/chord/tests/zoo-surfaces-phase2.test.ts
[10:17:37] EDIT: File changed via Bash — packages/chord/tests/zoo-surfaces-phase3.test.ts
[10:17:37] EDIT: File changed via Bash — packages/devkit/src/commands/compose.test.ts
[10:17:37] EDIT: File changed via Bash — packages/devkit/src/commands/lens-fix.test.ts
[10:17:37] EDIT: File changed via Bash — packages/devkit/src/commands/play.test.ts
[10:17:37] EDIT: File changed via Bash — packages/devkit/src/commands/test-tree-document.test.ts
[10:17:37] EDIT: File changed via Bash — packages/devkit/src/commands/test.test.ts
[10:17:37] EDIT: File changed via Bash — packages/devkit/src/standalone/browser-core-build.test.ts
[10:17:37] EDIT: File changed via Bash — packages/devkit/src/standalone/chord-build.test.ts
[10:17:37] EDIT: File changed via Bash — packages/devkit/src/standalone/chord-import-browser.test.ts
[10:17:37] EDIT: File changed via Bash — packages/devkit/src/standalone/publish.test.ts
[10:17:37] EDIT: File changed via Bash — packages/devkit/src/standalone/story-config.test.ts
[10:17:37] EDIT: File changed via Bash — packages/devkit/tests/claim-command.test.ts
[10:17:37] EDIT: File changed via Bash — packages/devkit/tests/compose-json.test.ts
[10:17:37] EDIT: File changed via Bash — packages/devkit/tests/fixtures/adr-276-composite.story
[10:17:37] EDIT: File changed via Bash — packages/devkit/tests/fixtures/claims-tier/claims-tier.claims.chord
[10:17:37] EDIT: File changed via Bash — packages/devkit/tests/fixtures/claims-tier/claims-tier.story
[10:17:37] EDIT: File changed via Bash — packages/devkit/tests/fixtures/derived-fail/derived-no-vocabulary.story
[10:17:37] EDIT: File changed via Bash — packages/devkit/tests/fixtures/derived-pass/derived-skip.story
[10:17:37] EDIT: File changed via Bash — packages/devkit/tests/fixtures/import-basic/harbor.story
[10:17:37] EDIT: File changed via Bash — packages/devkit/tests/import-fs-resolver.test.ts
[10:17:37] EDIT: File changed via Bash — packages/devkit/tests/overrides.test.ts
[10:17:37] EDIT: File changed via Bash — packages/devkit/tests/preview.test.ts
[10:17:37] EDIT: File changed via Bash — packages/devkit/tests/test-claims.test.ts
[10:17:37] EDIT: File changed via Bash — packages/platform-browser/tests/channel-restore-real-path.test.ts
[10:17:37] EDIT: File changed via Bash — packages/platform-browser/tests/chapter-before-room.test.ts
[10:17:37] EDIT: File changed via Bash — packages/platform-browser/tests/fixtures/capture-parity.story
[10:17:37] EDIT: File changed via Bash — packages/platform-browser/tests/visual/fixtures/slot-visibility.story
[10:17:37] EDIT: File changed via Bash — packages/story-loader/tests/act-seat-table.test.ts
[10:17:37] EDIT: File changed via Bash — packages/story-loader/tests/action-about-rows.test.ts
[10:17:37] EDIT: File changed via Bash — packages/story-loader/tests/action-body.test.ts
[10:17:37] EDIT: File changed via Bash — packages/story-loader/tests/actor-target-collision.test.ts
[10:17:37] EDIT: File changed via Bash — packages/story-loader/tests/adjacent-room-runtime.test.ts
[10:17:37] EDIT: File changed via Bash — packages/story-loader/tests/admittance-and-passage-key.test.ts
[10:17:37] EDIT: File changed via Bash — packages/story-loader/tests/adr-289-d10-runtime.test.ts
[10:17:37] EDIT: File changed via Bash — packages/story-loader/tests/adr-289-d4-player.test.ts
[10:17:37] EDIT: File changed via Bash — packages/story-loader/tests/adr-289-d6-backstop.test.ts
[10:17:37] EDIT: File changed via Bash — packages/story-loader/tests/adr-289-d8.test.ts
[10:17:37] EDIT: File changed via Bash — packages/story-loader/tests/adr-320-d10-interruption.test.ts
[10:17:37] EDIT: File changed via Bash — packages/story-loader/tests/adr-320-phase10-threads.test.ts
[10:17:37] EDIT: File changed via Bash — packages/story-loader/tests/adr-320-phase7.test.ts
[10:17:37] EDIT: File changed via Bash — packages/story-loader/tests/adr-320-phase8.test.ts
[10:17:37] EDIT: File changed via Bash — packages/story-loader/tests/adr-320-phase9.test.ts
[10:17:37] EDIT: File changed via Bash — packages/story-loader/tests/adr-325-w1-make-wear.test.ts
[10:17:37] EDIT: File changed via Bash — packages/story-loader/tests/adr-327-ac2-execution-entry.test.ts
[10:17:37] EDIT: File changed via Bash — packages/story-loader/tests/adr-327-actor-match.test.ts
[10:17:37] EDIT: File changed via Bash — packages/story-loader/tests/adr-328-npc-dialogue-scene.test.ts
[10:17:37] EDIT: File changed via Bash — packages/story-loader/tests/adr-329-act-statement.test.ts
[10:17:37] EDIT: File changed via Bash — packages/story-loader/tests/adr-329-d10-perform-step.test.ts
[10:17:37] EDIT: File changed via Bash — packages/story-loader/tests/adr-329-goal-steps.test.ts
[10:17:37] EDIT: File changed via Bash — packages/story-loader/tests/adr-330-chapters.test.ts
[10:17:37] EDIT: File changed via Bash — packages/story-loader/tests/adr-332-arrival-reaction.test.ts
[10:17:37] EDIT: File changed via Bash — packages/story-loader/tests/adr-332-turn-bands.test.ts
[10:17:37] EDIT: File changed via Bash — packages/story-loader/tests/adr-333-descriptions-id-mode.test.ts
[10:17:37] EDIT: File changed via Bash — packages/story-loader/tests/adr-333-provenance-stamp.test.ts
[10:17:37] EDIT: File changed via Bash — packages/story-loader/tests/adr-333-source-facts.test.ts
[10:17:37] EDIT: File changed via Bash — packages/story-loader/tests/adr-344-d5-install-refuses-unplaced-player.test.ts
[10:17:37] EDIT: File changed via Bash — packages/story-loader/tests/adr-344-d7-playable-reaches-runtime.test.ts
[10:17:37] EDIT: File changed via Bash — packages/story-loader/tests/adr-349-location-names.test.ts
[10:17:37] EDIT: File changed via Bash — packages/story-loader/tests/adr-359-d1-thing.test.ts
[10:17:37] EDIT: File changed via Bash — packages/story-loader/tests/adr-360-region-exit-table.test.ts
[10:17:37] EDIT: File changed via Bash — packages/story-loader/tests/adr-360-room-groups-look.test.ts
[10:17:37] EDIT: File changed via Bash — packages/story-loader/tests/adr-362-folds-load.test.ts
[10:17:37] EDIT: File changed via Bash — packages/story-loader/tests/adr-368-action-span.test.ts
[10:17:37] EDIT: File changed via Bash — packages/story-loader/tests/adr-371-settable.test.ts
[10:17:37] EDIT: File changed via Bash — packages/story-loader/tests/adr-372-counterpart-runtime.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/adr-372-request-consult-buy-runtime.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/adr-373-physical-state-runtime.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/adr-374-lamps-sound-runtime.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/adr-374-scope-senses-runtime.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/adr-375-sailing-runtime.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/adr-376-expanses-player.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/adr-376-expanses-runtime.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/adr-378-passages-runtime.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/adr-388-identity-stamp.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/adr-388-keys-by-name.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/adr-388-reconcile.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/adr-388-save-edit-restore.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/adr-389-one-identity.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/adr-389-validate-ir-seam.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/adr-390-start-block-role.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/adr-392-trait-words-runtime.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/adr-400-perception-for-every-actor.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/adr-401-action-sounds.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/adr-401-hearing-is-authored.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/adr-401-hearing-words.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/adr-409-forms-runtime.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/adr-418-every-actor-remembers.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/adr-421-who-speaks.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/answered-prompt.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/arrange.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/authored-move-order.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/authorial-move-describes.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/bare-verb-dispatch.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/bare-verb-forms-retired.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/blocked-exit-compose.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/bracket-variants.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/brackets-real-path.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/change-match-undeclared-state.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/change-platform-state.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/channel-record.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/character-dialogue.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/character-loading.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/character-transitions.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/closed-container-contents.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/composed-clause-order.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/conversation-predicates-not-wired.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/counter-loader.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/cuttable.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/death-constructs.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/determiners-and-all.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/direction-table-from-language.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/dispatch-slot-names.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/docs-adr-362-folds-load.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/docs-examples-load.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/door-actions.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/duplicate-exit-agreeing-reverse.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/engine-ready-steps.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/entering-on-things.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/entity-scoped-refusal.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/entityless-dispatch.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/event-id-map-machine.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/examine-self-detail.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/extension-install.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/family-channels.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/first-time-on-arrival.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/fixtures/snippet-gate.story
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/formatting.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/gate-asks-the-matcher.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/gate-failures.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/gerund-fail-fast.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/gh-1039-deflect-in-a-row.test.ts
[10:17:38] EDIT: File changed via Bash — packages/story-loader/tests/gh-275-subject-change-occasion.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/gh-362-sleeping-waking-standard.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/gh-364-entity-description-markers.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/gh-365-372-region-gate-offstage-timer.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/gh-370-366-select-on-state-collision.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/gh-371-strategy-progress-per-phrase.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/gh-572-emitted-nothing-variant.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/gh-711-spoken-lines-and-parting.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/gh-712-machine-trigger-answers-verb.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/gh-713-sound-heard-lines.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/gh-724-emit-prints-nothing.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/gone-semantics.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/grammar-alterations.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/held-command.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/hunger-loader.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/ir-id-attribute.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/is-word-conformance.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/issue-1031-goal-line-variants.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/landing-runtime.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/language-version.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/language-words-at-install.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/lines-by-manner-real-path.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/lines-that-went-blank.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/list-separators.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/lists-and-pronouns.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/live-derived.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/loader.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/lockable-key.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/manner-beat-renders.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/message-override.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/movement-clauses-runtime.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/npc-inventory-scope.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/npc-talks-to-player.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/offstage-phrase-renders.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/on-after-pair.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/one-way-exit.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/override-reach.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/ownership-runtime.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/parser-words-and-sentences-from-language.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/passage-block-runtime.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/pattern-constructs-emission.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/person-identity.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/phrasebooks-runtime.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/places-runtime.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/player-timers-runtime.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/presence-sourcing.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/proper-things.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/publish-readiness-phase10.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/publish-readiness-phase11.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/publish-readiness-phase12.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/publish-readiness-phase3.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/pulling-every-time.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/quickwin-adjectives.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/rank-ladder.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/ranking-skipped-optional.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/ranking-specificity-first.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/readings-ranked-by-nouns.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/region-crossing.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/region-daemon.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/region-is-in.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/region-membership.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/rule-spec-registration.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/runtime-guards.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/runtime-sections.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/runtime.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/scope-constraint-emission.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/seat-registration.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/select-ids.test.ts
[10:17:39] EDIT: File changed via Bash — packages/story-loader/tests/servings-line.test.ts
[10:17:40] EDIT: File changed via Bash — packages/story-loader/tests/slot-extent-search.test.ts
[10:17:40] EDIT: File changed via Bash — packages/story-loader/tests/starts-state.test.ts
[10:17:40] EDIT: File changed via Bash — packages/story-loader/tests/story-daemon.test.ts
[10:17:40] EDIT: File changed via Bash — packages/story-loader/tests/story-is-state.test.ts
[10:17:40] EDIT: File changed via Bash — packages/story-loader/tests/take-from-container.test.ts
[10:17:40] EDIT: File changed via Bash — packages/story-loader/tests/timers-runtime.test.ts
[10:17:40] EDIT: File changed via Bash — packages/story-loader/tests/trait-change-composer-state.test.ts
[10:17:40] EDIT: File changed via Bash — packages/story-loader/tests/two-engines-one-process.test.ts
[10:17:40] EDIT: File changed via Bash — packages/story-loader/tests/two-pass-routing.test.ts
[10:17:40] EDIT: File changed via Bash — packages/story-loader/tests/two-traits-one-story-action.test.ts
[10:17:40] EDIT: File changed via Bash — packages/story-loader/tests/unlisted-holder.test.ts
[10:17:40] EDIT: File changed via Bash — packages/story-loader/tests/variant-markers.test.ts
[10:17:40] EDIT: File changed via Bash — packages/story-loader/tests/vehicle-commands.test.ts
[10:17:40] EDIT: File changed via Bash — packages/story-loader/tests/vehicle-facts.test.ts
[10:17:40] EDIT: File changed via Bash — packages/story-loader/tests/vehicle-lowering.test.ts
[10:17:40] EDIT: File changed via Bash — packages/story-loader/tests/vehicle-machine.test.ts
[10:17:40] EDIT: File changed via Bash — packages/story-loader/tests/while-gate-d8.test.ts
[10:17:40] EDIT: File changed via Bash — packages/story-loader/tests/world-build-steps.test.ts
[10:17:40] EDIT: File changed via Bash — packages/story-loader/tests/zoo-surfaces-phase1.test.ts
[10:17:40] EDIT: File changed via Bash — packages/story-loader/tests/zoo-surfaces-phase2.test.ts
[10:17:40] EDIT: File changed via Bash — packages/story-loader/tests/zoo-surfaces-phase3.test.ts
[10:17:40] EDIT: File changed via Bash — packages/world-index/tests/adr-409-forms.test.ts
[10:17:40] EDIT: File changed via Bash — packages/world-index/tests/branches.test.ts
[10:17:40] EDIT: File changed via Bash — packages/world-index/tests/endings.test.ts
[10:17:40] EDIT: File changed via Bash — packages/world-index/tests/incomplete.test.ts
[10:17:40] EDIT: File changed via Bash — packages/world-index/tests/loader-semantics.test.ts
[10:17:40] EDIT: File changed via Bash — packages/world-index/tests/locate.test.ts
[10:17:40] EDIT: File changed via Bash — packages/world-index/tests/multi-arm-gates.test.ts
[10:17:40] EDIT: File changed via Bash — packages/world-index/tests/outside-exits.test.ts
[10:17:40] EDIT: File changed via Bash — packages/world-index/tests/prose.test.ts
[10:17:40] EDIT: File changed via Bash — packages/world-index/tests/readers.test.ts
[10:17:40] EDIT: File changed via Bash — packages/world-index/tests/roles.test.ts
[10:17:40] EDIT: File changed via Bash — packages/world-index/tests/statements.test.ts
[10:17:40] EDIT: File changed via Bash — packages/world-index/tests/synthetic-corpus.ts
[10:17:40] EDIT: File changed via Bash — packages/world-index/tests/timer-clause-gate.test.ts
[10:17:40] EDIT: File changed via Bash — packages/world-index/tests/unnamed.test.ts
[10:17:40] EDIT: File changed via Bash — scripts/__tests__/check-chord-snippets.test.ts
[10:17:40] EDIT: File changed via Bash — scripts/__tests__/cli-chord-import.test.ts
[10:17:40] EDIT: File changed via Bash — scripts/__tests__/cli-chord-seed.test.ts
[10:17:40] EDIT: File changed via Bash — scripts/__tests__/fixtures/check-chord-snippets/edition/snippet-harness/world.story
[10:17:40] EDIT: File changed via Bash — scripts/__tests__/fixtures/check-chord-snippets/snapshots/chapter-01/fixture.story
[10:17:40] EDIT: File changed via Bash — scripts/__tests__/narrative-rule-tests-itself.test.ts
[10:17:40] EDIT: File changed via Bash — stories/character-acceptance/chord/b1-no-principle.story
[10:17:40] EDIT: File changed via Bash — stories/character-acceptance/chord/b1-no-temperament.story
[10:17:40] EDIT: File changed via Bash — stories/character-acceptance/chord/b3-conscience.story
[10:17:40] EDIT: File changed via Bash — stories/character-acceptance/chord/character-acceptance.story
[10:17:40] EDIT: File changed via Bash — stories/character-acceptance/chord/p10-threads.story
[10:17:40] EDIT: File changed via Bash — stories/character-acceptance/chord/phase8-scenes.story
[10:17:40] EDIT: File changed via Bash — stories/cloak-of-darkness/cloak.story
[10:17:40] EDIT: File changed via Bash — stories/counter-demo/counter-demo.story
[10:17:40] EDIT: File changed via Bash — stories/eating-removal-test/eating-removal-test.story
[10:17:40] EDIT: File changed via Bash — stories/expanses/expanses.story
[10:17:40] EDIT: File changed via Bash — stories/friendly-zoo/zoo.story
[10:17:40] EDIT: File changed via Bash — stories/grammar-alterations/grammar-alterations.story
[10:17:40] EDIT: File changed via Bash — stories/hunger-demo/hunger-demo.story
[10:17:40] EDIT: File changed via Bash — stories/nautical/nautical.story
[10:17:40] EDIT: File changed via Bash — stories/presence-test/presence-test.story
[10:17:40] EDIT: File changed via Bash — stories/sailing/sailing.story
[10:17:40] EDIT: File changed via Bash — stories/thealderman/chord/thealderman.story
[10:17:40] EDIT: File changed via Bash — stories/trait-classification-test/trait-classification-test.story
[10:17:40] EDIT: File changed via Bash — stories/trait-field-test/trait-field-test.story
[10:17:40] EDIT: File changed via Bash — stories/vehicles/vehicles.story
[10:17:40] EDIT: File changed via Bash — test-stories/bazaar/bazaar.claims.chord
[10:17:40] EDIT: File changed via Bash — test-stories/bazaar/bazaar.story
[10:17:40] EDIT: File changed via Bash — test-stories/drawing-room/drawing-room.claims.chord
[10:17:40] EDIT: File changed via Bash — test-stories/drawing-room/drawing-room.story
[10:17:40] EDIT: File changed via Bash — test-stories/ferry/ferry.claims.chord
[10:17:40] EDIT: File changed via Bash — test-stories/ferry/ferry.story
[10:17:41] EDIT: File changed via Bash — test-stories/guardroom/guardroom.story
[10:17:41] EDIT: File changed via Bash — test-stories/lodge/lodge.claims.chord
[10:17:41] EDIT: File changed via Bash — test-stories/lodge/lodge.story
[10:17:41] EDIT: File changed via Bash — test-stories/orchard/orchard.story
[10:17:41] EDIT: File changed via Bash — test-stories/orchard/seeded/orchard-T.story
[10:17:41] EDIT: File changed via Bash — test-stories/orchard/seeded/orchard-U.story
[10:17:41] EDIT: File changed via Bash — test-stories/orchard/seeded/orchard-Z.story
[10:17:41] EDIT: File changed via Bash — test-stories/quay/quay.story
[10:17:41] EDIT: File changed via Bash — test-stories/quay/seeded/quay-clock.story
[10:17:41] EDIT: File changed via Bash — test-stories/quay/seeded/quay-empty.story
[10:17:41] EDIT: File changed via Bash — test-stories/quay/seeded/quay-no-banner.story
[10:17:41] EDIT: File changed via Bash — test-stories/quay/seeded/quay-no-look.story
[10:17:41] EDIT: File changed via Bash — test-stories/quay/seeded/quay-no-prologue.story
[10:17:41] EDIT: File changed via Bash — test-stories/quay/seeded/quay-prologue-cycling.story
[10:17:41] EDIT: File changed via Bash — test-stories/quay/seeded/quay-prologue-literal.story
[10:17:41] EDIT: File changed via Bash — test-stories/quay/seeded/quay-prologue-paragraphs.story
[10:17:41] EDIT: File changed via Bash — test-stories/quay/seeded/quay-prologue-verse.story
[10:17:41] EDIT: File changed via Bash — test-stories/quay/seeded/quay-reordered.story
[10:17:41] EDIT: File changed via Bash — test-stories/quay/seeded/quay-verse-turn.story
[10:17:41] EDIT: File changed via Bash — test-stories/refectory/refectory.story
[10:17:41] EDIT: File changed via Bash — test-stories/scullery/scullery.story
[10:17:41] EDIT: File changed via Bash — test-stories/signwriter/seeded/signwriter-block-platform.story
[10:17:41] EDIT: File changed via Bash — test-stories/signwriter/seeded/signwriter-block-prefix.story
[10:17:41] EDIT: File changed via Bash — test-stories/signwriter/seeded/signwriter-block-repeat.story
[10:17:41] EDIT: File changed via Bash — test-stories/signwriter/seeded/signwriter-block-spelling.story
[10:17:41] EDIT: File changed via Bash — test-stories/signwriter/seeded/signwriter-description-marker.story
[10:17:41] EDIT: File changed via Bash — test-stories/signwriter/seeded/signwriter-full-class.story
[10:17:41] EDIT: File changed via Bash — test-stories/signwriter/seeded/signwriter-present-marker.story
[10:17:41] EDIT: File changed via Bash — test-stories/signwriter/seeded/signwriter-prose-bracket.story
[10:17:41] EDIT: File changed via Bash — test-stories/signwriter/seeded/signwriter-second-block.story
[10:17:41] EDIT: File changed via Bash — test-stories/signwriter/seeded/signwriter-unregistered.story
[10:17:41] EDIT: File changed via Bash — test-stories/signwriter/signwriter.story
[10:17:41] EDIT: File changed via Bash — test-stories/stationer-outside.chord
[10:17:41] EDIT: File changed via Bash — test-stories/stationer/back-shelf.chord
[10:17:41] EDIT: File changed via Bash — test-stories/stationer/spare.chord
[10:17:41] EDIT: File changed via Bash — test-stories/stationer/stationer.claims.chord
[10:17:41] EDIT: File changed via Bash — test-stories/stationer/stationer.story
[10:17:41] EDIT: File changed via Bash — test-stories/stationer/stockroom/ledger.chord
[10:17:41] EDIT: File changed via Bash — test-stories/typesetter/seeded/broken-and-error/en-us-lang.chord
[10:17:41] EDIT: File changed via Bash — test-stories/typesetter/seeded/broken-and-error/typesetter.story
[10:17:41] EDIT: File changed via Bash — test-stories/typesetter/seeded/not-imported/en-us-lang.chord
[10:17:41] EDIT: File changed via Bash — test-stories/typesetter/seeded/not-imported/typesetter.story
[10:17:41] EDIT: File changed via Bash — test-stories/typesetter/seeded/two-broken/en-us-lang.chord
[10:17:41] EDIT: File changed via Bash — test-stories/typesetter/seeded/two-broken/typesetter.story
[10:17:41] EDIT: File changed via Bash — test-stories/typesetter/seeded/typed-in-story/typesetter.story
[10:17:41] EDIT: File changed via Bash — test-stories/typesetter/typesetter.story
[10:17:41] EDIT: File changed via Bash — tools/explorer-probe/fixtures/declared-state-fixture/declared-state-fixture.story
[10:17:41] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/CheckCostMeasurementTests.cs
[10:17:41] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/ComposeProblemsTests.cs
[10:17:41] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/IRTreeStateTests.cs
[10:17:41] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/ImportTests.cs
[10:17:41] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/IndexRoomLensRealPathTests.cs
[10:17:41] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/LanguageTabEditRealPathTests.cs
[10:17:41] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/LanguageTabScene.cs
[10:17:41] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/PhraseGridRouteTests.cs
[10:17:41] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/PhraseListFileRealPathTests.cs
[10:17:41] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/PhraseSourceEditTests.cs
[10:17:41] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/StoryBuildReportTests.cs
[10:17:41] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/StoryFilesTests.cs
[10:17:41] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/StoryIdentityTests.cs
[10:17:41] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/WorldSourceEditTests.cs
[10:17:41] EDIT: File changed via Bash — tools/ide/web/testing-surface/tests/ac-signoff-cli.test.ts
[10:17:41] EDIT: File changed via Bash — tools/ide/web/testing-surface/tests/tree-session-real-path.test.ts
[10:17:41] EDIT: File changed via Bash — website/src/app/chord/content.mdx
[10:17:41] EDIT: File changed via Bash — website/src/app/chord/cookbook/containers-and-locks/locking-and-unlocking-with-a-key/content.mdx
[10:17:41] EDIT: File changed via Bash — website/src/app/chord/cookbook/containers-and-locks/opening-with-a-tool-in-the-command/content.mdx
[10:17:41] EDIT: File changed via Bash — website/src/app/chord/cookbook/devices-and-tools/cutting/content.mdx
[10:17:41] EDIT: File changed via Bash — website/src/app/chord/cookbook/devices-and-tools/digging/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/cookbook/devices-and-tools/switching-on-and-off/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/cookbook/devices-and-tools/turning/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/cookbook/manipulation/putting-and-inserting/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/cookbook/manipulation/taking-and-dropping/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/cookbook/movement/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/cookbook/senses/examining-and-searching/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/cookbook/senses/listening-and-smelling/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/cookbook/social/asking-and-telling/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/cookbook/social/attacking/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/cookbook/social/giving-and-showing/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/cookbook/social/throwing/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/cookbook/wearing/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/getting-started/first-story/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/behavior/conditions/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/behavior/on-and-after/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/behavior/refusals/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/behavior/requirements/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/behavior/the-statements/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/behavior/topic-tables/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/behavior/what-a-clause-can-bind/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/behavior/while-once-before-after/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/characters-and-conversation/conscience/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/characters-and-conversation/conversation-threads/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/characters-and-conversation/exchanges/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/characters-and-conversation/goals/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/characters-and-conversation/greetings/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/characters-and-conversation/influence-and-face-acts/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/characters-and-conversation/initiative/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/characters-and-conversation/interruptions/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/characters-and-conversation/manner/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/characters-and-conversation/memory/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/characters-and-conversation/mood/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/characters-and-conversation/personality-and-temperament/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/characters-and-conversation/topic-recency/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/flow/chapters/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/flow/death/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/flow/each-blocks/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/flow/endings/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/flow/ordinal-blocks/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/flow/scoring/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/flow/select-on-a-value/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/flow/select-with-a-strategy/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/flow/sequences/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/flow/state-machines/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/flow/timers/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/reading/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/tooling/claims/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/tooling/migrating-from-removed-constructs/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/vocabulary/comments/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/vocabulary/define-action/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/vocabulary/define-browser-classes/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/vocabulary/define-condition/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/vocabulary/define-phrase/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/vocabulary/define-phrasebook/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/vocabulary/define-pronouns/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/vocabulary/define-trait/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/vocabulary/use/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/world/brackets-in-prose/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/world/exits-and-blocked-exits/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/world/expanses/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/world/kinds-traits-and-settings/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/world/per-entity-phrase-overrides/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/world/placing-and-wearing/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/world/prose-paragraphs-and-markers/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/world/regions/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/world/sailing/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/world/scores-live-on-owners/content.mdx
[10:17:42] EDIT: File changed via Bash — website/src/app/chord/guide/world/sound-music-and-images/content.mdx
[10:17:43] EDIT: File changed via Bash — website/src/app/chord/guide/world/states/content.mdx
[10:17:43] EDIT: File changed via Bash — website/src/app/chord/guide/world/the-player-role/content.mdx
[10:17:43] EDIT: File changed via Bash — website/src/app/chord/guide/world/the-story-header/content.mdx
[10:17:43] EDIT: File changed via Bash — website/src/app/chord/guide/world/vehicles/content.mdx
[10:17:43] EDIT: File changed via Bash — website/src/app/chord/reference/grammar/content.mdx
[10:17:43] EDIT: File changed via Bash — website/src/app/chord/stdlib/containers/locking-and-unlocking/content.mdx
[10:17:43] EDIT: File changed via Bash — website/src/app/chord/stdlib/containers/openable-lockable-door/content.mdx
[10:17:43] EDIT: File changed via Bash — website/src/app/chord/stdlib/containers/opening-and-closing/content.mdx
[10:17:43] EDIT: File changed via Bash — website/src/app/chord/stdlib/death/deadly-exits-and-rooms/content.mdx
[10:17:43] EDIT: File changed via Bash — website/src/app/chord/stdlib/death/kill-the-player/content.mdx
[10:17:43] EDIT: File changed via Bash — website/src/app/chord/stdlib/devices/switching-on-and-off/content.mdx
[10:17:43] EDIT: File changed via Bash — website/src/app/chord/stdlib/manipulation/cutting-and-digging/content.mdx
[10:17:43] EDIT: File changed via Bash — website/src/app/chord/stdlib/manipulation/giving-and-showing/content.mdx
[10:17:43] EDIT: File changed via Bash — website/src/app/chord/stdlib/manipulation/lowering-and-raising/content.mdx
[10:17:43] EDIT: File changed via Bash — website/src/app/chord/stdlib/manipulation/pushing-pulling-touching/content.mdx
[10:17:43] EDIT: File changed via Bash — website/src/app/chord/stdlib/manipulation/putting-and-inserting/content.mdx
[10:17:43] EDIT: File changed via Bash — website/src/app/chord/stdlib/manipulation/removing/content.mdx
[10:17:43] EDIT: File changed via Bash — website/src/app/chord/stdlib/manipulation/taking-and-dropping/content.mdx
[10:17:43] EDIT: File changed via Bash — website/src/app/chord/stdlib/manipulation/throwing/content.mdx
[10:17:43] EDIT: File changed via Bash — website/src/app/chord/stdlib/meta/content.mdx
[10:17:43] EDIT: File changed via Bash — website/src/app/chord/stdlib/movement/climbing/content.mdx
[10:17:43] EDIT: File changed via Bash — website/src/app/chord/stdlib/movement/entering-and-exiting/content.mdx
[10:17:43] EDIT: File changed via Bash — website/src/app/chord/stdlib/movement/going/content.mdx
[10:17:43] EDIT: File changed via Bash — website/src/app/chord/stdlib/npcs/attacking-and-combat/content.mdx
[10:17:43] EDIT: File changed via Bash — website/src/app/chord/stdlib/npcs/eating-and-drinking/content.mdx
[10:17:43] EDIT: File changed via Bash — website/src/app/chord/stdlib/npcs/hiding/content.mdx
[10:17:43] EDIT: File changed via Bash — website/src/app/chord/stdlib/npcs/talking-asking-telling/content.mdx
[10:17:43] EDIT: File changed via Bash — website/src/app/chord/stdlib/plugins/npc-and-state-machine-plugins/content.mdx
[10:17:43] EDIT: File changed via Bash — website/src/app/chord/stdlib/plugins/scheduler/content.mdx
[10:17:43] EDIT: File changed via Bash — website/src/app/chord/stdlib/senses/listening-and-smelling/content.mdx
[10:17:43] EDIT: File changed via Bash — website/src/app/chord/stdlib/senses/looking-and-examining/content.mdx
[10:17:43] EDIT: File changed via Bash — website/src/app/chord/stdlib/senses/searching-and-reading/content.mdx
[10:17:43] EDIT: File changed via Bash — website/src/app/chord/stdlib/traits/structural-traits/content.mdx
[10:17:43] EDIT: File changed via Bash — website/src/app/chord/stdlib/wearing/wearing-and-taking-off/content.mdx
[10:20:11] EDIT: File changed via Bash — packages/chord/tests/lexer-golden.test.ts
[10:20:11] EDIT: File changed via Bash — packages/story-loader/tests/topic-dispatch.test.ts
[10:20:11] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/PhraseWriteInPlaceRouteTests.cs
[10:20:35] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/PhraseText.cs
[10:20:57] EDIT: File changed via Bash — docs/architecture/chord-grammar-changes.md
[10:20:57] EDIT: File changed via Bash — packages/chord/src/version.ts
[10:20:57] EDIT: File changed via Bash — packages/chord/tests/language-version.test.ts
[10:20:57] EDIT: File changed via Bash — test-stories/tollhouse/tollhouse.story
[10:20:57] EDIT: File changed via Bash — test-stories/tollhouse/tollhouse.test-set.md
[10:21:12] EDIT: File changed via Bash — docs/work/reduced-chord-syntax/capabilities.md
[10:21:12] EDIT: File changed via Bash — test-stories/README.md
[10:21:12] EDIT: File changed via Bash — test-stories/tollhouse/tollhouse.tests/manifest.json
[10:21:12] EDIT: File changed via Bash — test-stories/tollhouse/tollhouse.tests/tllmain1.json
[10:24:01] TEST: Tests failed — 386 passed 6 failed 228 passed 9 failed 2049 passed
[10:24:47] EDIT: File changed via Bash — scripts/__tests__/reduce-chord.test.ts
[10:24:47] EDIT: File changed via Bash — scripts/reduce-chord.mjs
[10:24:47] EDIT: File changed via Bash — website/src/app/learn/fernhill/browser/content.mdx
[10:24:47] EDIT: File changed via Bash — website/src/app/learn/fernhill/endings/content.mdx
[10:24:47] EDIT: File changed via Bash — website/src/app/learn/fernhill/people/content.mdx
[10:24:47] EDIT: File changed via Bash — website/src/app/learn/fernhill/state/content.mdx
[10:24:47] EDIT: File changed via Bash — website/src/app/learn/fernhill/things/content.mdx
[10:24:47] EDIT: File changed via Bash — website/src/app/learn/fernhill/time/content.mdx
[10:24:47] EDIT: File changed via Bash — website/src/app/learn/fernhill/world/content.mdx
[10:24:47] EDIT: File changed via Bash — website/src/app/playground/examples.ts
[10:25:37] EDIT: File changed via Bash — packages/chord/tests/ac3-cloak-sweep.test.ts
[10:25:37] EDIT: File changed via Bash — packages/chord/tests/action-block-guards.test.ts
[10:25:37] EDIT: File changed via Bash — packages/chord/tests/adr-362-corpus-fold.test.ts
[10:25:37] EDIT: File changed via Bash — packages/chord/tests/noun-dispatch-acceptance.test.ts
[10:25:37] EDIT: File changed via Bash — packages/chord/tests/trait-classification.test.ts
[10:25:37] EDIT: File changed via Bash — scripts/__tests__/narrative-coverage-numbers.test.ts
[10:25:37] EDIT: File changed via Bash — scripts/__tests__/narrative-endings.test.ts
[10:25:58] TEST: Tests failed — 27 failed 2314 passed 371 passed
[10:25:58] EDIT: File changed via Bash — scripts/__tests__/narrative-holds.test.ts
[10:25:58] EDIT: File changed via Bash — tools/explorer-probe/tests/lens-declared-state.test.js
[10:25:58] EDIT: File changed via Bash — tools/ide/web/testing-surface/tests/outline.test.ts
[10:26:37] TEST: Tests failed — 6 failed 1 failed 2 failed 5 passed 7 failed 139 passed
[10:26:58] TEST: Tests passed — 144 passed 2 passed
[10:26:58] EDIT: File changed via Bash — packages/chord/tests/__snapshots__/analyzer-each-package.test.ts.snap
[10:26:58] EDIT: File changed via Bash — packages/chord/tests/__snapshots__/analyzer-phase-b.test.ts.snap
[10:26:58] EDIT: File changed via Bash — packages/chord/tests/__snapshots__/analyzer.test.ts.snap
[10:26:58] EDIT: File changed via Bash — packages/chord/tests/__snapshots__/parser-each-package.test.ts.snap
[10:26:58] EDIT: File changed via Bash — packages/chord/tests/__snapshots__/parser-phase-b.test.ts.snap
[10:26:58] EDIT: File changed via Bash — packages/chord/tests/__snapshots__/parser.test.ts.snap
[10:26:58] EDIT: File changed via Bash — packages/chord/tests/__snapshots__/zoo-phase-c-parse.test.ts.snap
[10:26:58] EDIT: File changed via Bash — packages/chord/tests/fixtures/lexer-golden/lexer-golden.json
[10:27:48] TEST: Tests ran (status unverified) — cd /Users/david/repos/sharpee; L=logs/reduced-chord-syntax; pnpm exec turbo run 
[10:30:42] TEST: Tests failed — 1715 passed 10 failed 949 passed
[10:31:07] EDIT: File changed via Bash — docs/work/reduced-chord-syntax/census.md
[10:31:07] EDIT: File changed via Bash — docs/work/reduced-chord-syntax/release-note-entries.md
[10:31:34] BUILD: Build passed — python3 -I - <<'EOF'
R='/Users/david/repos/sharpee/tools/ide/PaneHost.Tests/'
de
[10:43:34] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/LanguageTabRealPathTests.cs
[10:43:34] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/WorldPhraseLocatorTests.cs
[10:47:11] EDIT: File changed via Bash — docs/work/reduced-chord-syntax/plan.md
[10:49:07] EDIT: File changed via Bash — docs/context/session-20261231-2229-reduced-chord-syntax.md
[11:28:27] TEST: Tests passed — 14 passed 166 passed
[11:29:05] GIT: Git operation — bash /Users/david/.claude/scripts/git-commit.sh --push > /private/tmp/claude-501
```
