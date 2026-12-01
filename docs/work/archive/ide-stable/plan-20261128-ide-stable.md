# Session Plan: Chord Writer reaches a stable state, with a Testing tab that works without its current confusion

**Created**: 2026-11-28
**Plan Status**: DONE
**Overall scope**: Find out, with evidence, what is unstable in Chord Writer and what makes the Testing tab confusing, have David rank the findings, fix what he ranks in, and end at his approval of the IDE's state. Nothing is fixed before the ranked list exists.
**Bounded contexts touched**: Chord Writer (`tools/ide/`): the macOS head, the Testing surface shared by both heads, and the Avalonia head if David rules it in. Platform packages are touched only after a discussion with David.
**Key domain language**: test tree, line, card, run column, tier (claims, derived, lens), staleness

## References consulted
- `docs/architecture/adrs/INDEX.md`: rebuilt for this plan. It has 414 records (31 OPEN, 151 IMPLEMENTED, 52 ABANDONED, 7 IGNORE, 173 unclassified) and no `product` ADRs. 25 were opened: 3 OPEN (154, 409, 410), 2 IMPLEMENTED (181, 408) and 20 unclassified, chosen as the ones whose titles name the IDE, the Testing tab, the test tree, claims or test stories. The other roughly 150 unclassified records have no Summary line, were triaged by title only and were not opened; their classification is the outstanding backfill, #766. The other 28 OPEN records (016 to 223, 400, 401, 406) were triaged by their Summary and not opened: each is an unbuilt engine, language or client feature that this plan does not touch. ABANDONED and IGNORE records were not opened.
- `docs/architecture/adrs/adr-154-sharpee-ide.md` (OPEN): maintaining the IDE is a long-term commitment and its bugs are Sharpee's bugs. Nothing in it binds this plan's fixes.
- `docs/architecture/adrs/adr-181-sharpee-error-translation.md`: a Play-pane error fix adds a unit-tested rule to `SharpeeErrorTranslator` and always keeps the raw error.
- `docs/architecture/adrs/adr-185-ide-standalone-authoring-tool.md`: the IDE serves a story outside the monorepo, built by that project's own `sharpee`. The app-boot diagnosis therefore opens a scratch copy of a test story outside the repo.
- `docs/architecture/adrs/adr-301-sharpee-transcript-editor.md`: the Testing tab is a web bundle whose build output is committed. A surface fix rebuilds and commits `tools/ide/SharpeeIDE/Resources/testing-surface/surface.js`.
- `docs/architecture/adrs/adr-304-testing-workspace-layout.md` (superseded by ADR-306): read as history only. The Play header's controls may not be silently dropped.
- `docs/architecture/adrs/adr-306-testing-play-surface-revamp.md`: the revamp stands as built, except for the range/tick model that ADR-307 replaced. This is the baseline that Phase 1 compares the surface against.
- `docs/architecture/adrs/adr-307-testing-tree-model-v2.md`: the always-recording tree, the replay determinism contract and assertions-in-cards survive. A fix must not reintroduce v1 machinery.
- `docs/architecture/adrs/adr-308-testing-navigation.md` (superseded by ADR-357): history only.
- `docs/architecture/adrs/adr-324-ide-error-surfaces.md` (PROPOSED, with open questions): an unaccepted redesign of the error surfaces. A finding may cite it, but no phase builds it unless David accepts it.
- `docs/architecture/adrs/adr-333-prose-provenance-and-play-to-write.md`: play-to-write is #544's re-land. It is an IDE feature, not a stability fix, so it is out of this plan unless David ranks it in.
- `docs/architecture/adrs/adr-340-testing-assertion-core.md`: one assertion core, in transcript-tester, imported by branch-tester. The tab's claim wording comes from that contract.
- `docs/architecture/adrs/adr-341-chord-writer-windows.md`: two native shells are held to parity by a table and by tests. A host-side fix in Swift names its PaneHost counterpart.
- `docs/architecture/adrs/adr-351-chord-writer-host-shape.md` (DRAFT): it puts the macOS app on a path to replacement by the Avalonia head. Which heads "stable" covers is therefore David's ruling at Phase 1.
- `docs/architecture/adrs/adr-352-protocol-type-generation.md`: a wire-field change means changing the TypeScript, running `repokit protocol` and committing the regenerated targets. The Testing tab imports the wire directly (rule 8b).
- `docs/architecture/adrs/adr-353-the-testing-pane-visits-one-line.md` (DRAFT): the pane is live for one line and the CLI is complete for the whole tree. "Slow on big trees" is not a pane defect. The ending seam is a named defect.
- `docs/architecture/adrs/adr-355-the-test-tree-is-segmented.md`: the tree is a `<story>.tests/` directory of segments, and both heads resolve it by name. The tree format is durable.
- `docs/architecture/adrs/adr-356-the-story-is-the-test-suite.md`: the tiers are separate on purpose (derived tests, reachability, lenses). Every decision in it is a `packages/` change that needs discussion.
- `docs/architecture/adrs/adr-357-finding-your-way-in-a-large-test-tree.md`: navigation is IDE-only work, with no wire, tests-directory or IR writes. Aids that read run results must say when they are stale.
- `docs/architecture/adrs/adr-358-new-story-starts-and-teaching-completion.md` (DRAFT): it would remove the bottom dock in both heads. Not built here unless David ranks it in.
- `docs/architecture/adrs/adr-367-a-reached-state-can-be-locked-as-a-claim.md`: the lock gesture, and a card's failure that names the lock it broke, are tree and wire contracts. Durable.
- `docs/architecture/adrs/adr-395-exploring-tests-run-on-test-stories.md`: tests that explore a story run on `test-stories/`. A test story is edited only for its test set.
- `docs/architecture/adrs/adr-397-never-is-removed-from-the-claims-language.md`: claims are held or unproven, as one ratio. The tab must not reintroduce a `never` or violated verdict.
- `docs/architecture/adrs/adr-408-lens-findings-in-chord-writer.md`: the lens section never gates. Its vocabulary comes from branch-tester, so renaming its words is a `packages/` change. Every Run pays the lens's budget.
- `docs/architecture/adrs/adr-409-singular-and-plural-forms.md` (OPEN): Chord 4.2.0. Both heads' version check and the lexer corpus move first. The lens kind becomes `singular-plural`, and its pins are re-recorded by the outgoing plan.
- `docs/architecture/adrs/adr-410-create-line-holds-name-and-aka.md` (OPEN): its scope includes `tools/ide/SharpeeIDE`, `tools/ide/web/testing-surface` and both test projects, and its migration is the outgoing plan's live Phase 5.
- `docs/context/project-profile.md`: two heads (`tools/ide/SharpeeIDE` with XCTest, `tools/ide/PaneHost` with xUnit). `TestingSurfaceRealPathTests` is the Swift real-path assertion surface. No suite runs in CI.
- `docs/context/session-20261128-1557-description-noun-lens.md`: thing-answers-both-numbers Phase 5 is still CURRENT. Its open items are #845 and #846. Known-red pins (devkit 5, branch-tester 5, story-loader 70 website-reading tests) belong to that plan. Website, book and guide wait for David's approval of the IDE.
- `docs/proposals/code-documentation-sweep.md`: P-1 to P-8 are ACCEPTED and unplanned. None is IDE stability, and this plan implements none.
- `docs/proposals/docs-consolidation.md`: P-9 is ACCEPTED and unplanned ("`docs/work/` holds the one active plan"). The outgoing plan stays in `docs/work/` as still live by David's 18b ruling, and this plan does not implement P-9.
- Product ADRs not consulted (no Scope intersection): none

## How this plan runs

Phase 1 is diagnosis only. Phases 2 to 4 are placeholders, sized by category, and **they are rewritten from David's ranked findings list before any of them starts**. They do not depend on each other: David's ranking sets their order, and each may split, merge or be dropped when it is detailed. Phase 5 depends on whichever of them survive.

Standing constraints for every phase:
- `packages/` changes are discussed with David first.
- No file is deleted without his confirmation.
- No build or test is auto-retried. A red result is recorded and reported, and a run is never repeated to check for a flake.
- Exploring tests run on `test-stories/`.
- No CI gate is added.
- IDE checks are automated through the real-path harness. David is handed only what the harness cannot see: native menus and window chrome.
- Testing-tab chrome is replaceable. Wire shapes and the tree format are durable, and changing them means a platform discussion.
- Judge each choice by whether it makes a great IDE. ADR imperatives do not block it, and an ADR is amended after the fact.

## Phases

### Phase 1: Diagnose Chord Writer and the Testing tab, and have David rank the findings
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: The whole IDE as an author meets it: the Testing tab (its tree, run column and tiers), the shell around it, and the health of its suites.
- **Entry state**: The outgoing plan, `docs/work/thing-answers-both-numbers/plan-20261124-thing-answers-both-numbers.md`, is stamped superseded and still live. The workspace is built, as `tools/ide/README.md` requires, so the real-path tests' devkit CLI is current.
- **Deliverable**: Six steps, in this order:
  - (a) **Version pin.** Compare `ChordVersionCheck.supportedLanguageVersion` in `tools/ide/SharpeeIDE/Compose/ChordVersionCheck.swift` with `packages/chord/src/version.ts`. Both read 4.2.0 when this plan was written. If the IDE lags at the start, bump it first, with a lexer-golden corpus file in `packages/chord/tests/fixtures/lexer-golden/` (standing permission).
  - (b) **Baseline.** Run each suite once and record its pass/fail count:
    - the full SharpeeIDE xcodebuild test scheme, with the pinned invocation (`-derivedDataPath ./DerivedData` plus the SYMROOT/OBJROOT overrides, run from `tools/ide/`);
    - the Testing surface's vitest suite;
    - `tools/ide/PaneHost.Tests/PaneHost.Tests.csproj`, whose 8 env-gated failures are by design when the variables are unset, and whose fixture is still at Chord 4.1.0 (#846).

    Attribute every failure to one of these: an IDE defect; the outgoing plan's known-red lens pins; the #581 flake; or the environment.
  - (c) **Capture harness.** Add `tools/ide/SharpeeIDETests/TestingSurfaceDiagnosisTests.swift` (new), then run `xcodegen generate`. It drives the real Testing surface on scratch copies of the test stories that have trees or claims: scullery, lodge, orchard, ferry and quay, with bazaar for claims. It uses a real WKWebView, the committed bundle, the real devkit CLI and the real sidecar. It goes through boot, the opening card, playing and branching, Run, each tier's section (run column, derived, claims, lens), a failing card, next-failure, and staleness after an edit. For each state it writes a snapshot and a DOM text dump into `docs/work/ide-stable/captures/` (new). It is skipped unless its output directory is set, so the full scheme's count does not move.
  - (d) **App boot.** Launch the built app on a scratch copy of a test story outside the repo (the author's path, ADR-185). Walk open, Build, Play and the Testing tab, capturing the window with `screencapture`. Record which `sharpee` resolution tier the app used: a development build vendors no toolchain unless `SHARPEE_VENDOR_TOOLCHAIN=1`, and devkit outside the repo needs `NODE_PATH`. A failure caused by the environment is recorded as an environment finding, not as a defect. Tell David before the app takes the desktop. Ask him to look only at native menus and window chrome.
  - (e) **Prior intent, before any finding proposes a redesign.** List the published artifacts that hold IDE surface decisions with the Artifact tool's list action; the Miller-column branch view lives only there. Then read:
    - `docs/work/archive/testing/design-testing-play-surface.md`
    - `docs/work/archive/testing/mock-testing-play-surface.html`
    - `docs/work/archive/testing/plan-20260809-testing-surface-revamp.md`
    - ADR-357, ADR-367, ADR-397 and ADR-408
  - (f) **Findings list.** Write `docs/work/ide-stable/findings.md` (new). It has a baseline section (the counts, quoted from each run, with a date). Each finding F-n gets:
    - a category: stability, Testing tab clarity, or suite health;
    - what was seen, with the evidence inline (command and result, dated) and its capture path;
    - where it is in the code, when known;
    - its issue number;
    - a size.

    Each of #544, #550 (secret-letter is on hold and fails to compile under 4.2.0, #847, so the slow boot is measured on the largest test-story tree instead), #551, #557, #581, #586, #653, #654, #657, #662, #679, #695 (every Run walks every claim), #702, #703, #762, #782 (`sharpee claim` hangs, which the Testing tab's lock gesture spawns), #809, #841, #844, #845 and #846 gets a finding row, or a line saying why it is outside this plan. The list ends with three scoping questions for David:
    - which heads "stable" covers (ADR-351);
    - whether "stable" includes a shipped Chord Writer build paired with the current toolchain (#653);
    - whether the outgoing plan's lens step (kind `singular-plural` and the card edit in `tools/ide/web/testing-surface/src/lens.ts`) lands before or after the Testing-tab fixes.

  Phase 1 ends when David ranks the findings and rules on the three questions. Phases 2 to 4 of this plan are then rewritten from the ranking.
- **Files**: `tools/ide/SharpeeIDETests/TestingSurfaceDiagnosisTests.swift` (new), `docs/work/ide-stable/findings.md` (new), `docs/work/ide-stable/captures/` (new), `docs/work/ide-stable/`, `tools/ide/SharpeeIDE/Compose/ChordVersionCheck.swift`, `packages/chord/tests/fixtures/lexer-golden/`
- **Exit state**:
  - `docs/work/ide-stable/findings.md` holds the baseline counts, every finding with its evidence, and David's rank (or "not now") beside each finding.
  - It records his three scoping rulings.
  - Phases 2 to 4 below are detailed from the ranking.
  - The capture harness is committed and the full scheme's count is unchanged by it.
- **Demonstration**: The findings doc shows David's rank on every finding, with his rulings dated. Its baseline quotes the scheme's "Executed N tests, with M failures" line from a single run of `xcodebuild test -project tools/ide/SharpeeIDE.xcodeproj -scheme SharpeeIDE -destination platform=macOS -derivedDataPath tools/ide/DerivedData`, run with the SYMROOT/OBJROOT overrides, plus the counts from `npx vitest run --root tools/ide/web/testing-surface` and from PaneHost.Tests. Running `ls docs/work/ide-stable/captures/` lists a capture for each test story the harness drove.
- **Demonstrated**: 2026-11-28, session e772e9. `findings.md` carries David's rulings and ranking, dated 2026-11-28: Q1 "both"; Q2 "not important until the IDEs are stable"; Q3 "I will verify"; Q4 "the missing examine descriptions is included", confirmed; the ranking "agree". It quotes the baseline from one run each: the scheme reported `Executed 641 tests, with 1 failure (0 unexpected) in 67.584 (67.742) seconds`, vitest `Tests  2 failed | 278 passed (280)`, and PaneHost.Tests `Failed: 8, Passed: 165, Total: 173`. Running `ls docs/work/ide-stable/captures/` lists bazaar, fernhill, ferry, lodge, orchard, quay and scullery, from a harness run that reported `Executed 7 tests, with 0 failures`. The harness skips unless `SHARPEE_DIAGNOSIS_OUT` is set, so the baseline scheme count of 641 excludes it. The harness file is in the working tree, for the next commit. Step (d), the app boot, stopped partway after keystrokes reached David's window; T-2 hands the native-chrome check to David, by ruling 3. [verified: vitest run, event "Tests failed — 2 failed 278 passed", 2026-11-29T02:02:33Z] [reported by session, unverified: the scheme's 641/1, PaneHost's 165/8 and the harness's 7/0 have no passing event row; the PaneHost row at 2026-11-29T02:04:33Z is "status unverified"]
- **Status**: DONE

### Phase 2: Stability: a story opens from Finder in both heads, and Lock… cannot hang the tab
- **Tier**: Medium
- **Budget**: 250
- **Domain focus**: The IDE staying up and responsive in both heads (David, 2026-11-28: "both"): opening a story, and the one spawn in the Testing tab known to hang.
- **Entry state**: Phase 1 is DONE. `findings.md` records David's ranking: T-1, T-3 and T-2 are now, T-5 is later, T-4 is not now (#550 closed as not reproduced).
- **Deliverable**:
  - **T-1:** a `.story` file opens from Finder, from "Open With" and from `open -a`, in both heads.
    - macOS: add `CFBundleDocumentTypes` (and a `.story` type declaration if one is needed) in `tools/ide/project.yml`, and handle `application(_:open:)` by opening the story's project.
    - Avalonia: add the matching file association in its packaging, plus its open-file handling.
    - Each head gets a test proving that an opened `.story` URL lands on its project.
  - **T-3 (#782):** reproduce `sharpee claim` hanging on a test story, through the tab's Lock… gesture and the CLI. Fix the cause if it is in the claim walk (a `packages/` change, discussed with David first). Either way, give the host a bounded wait, so a lock that does not return names itself in the tab instead of leaving it spinning. Each head gets a real-path case.
  - **T-2:** a short checklist of native menus and window chrome for David's own check, with his result recorded in `findings.md`. Claude does not drive the desktop (David, 2026-11-28).
  - **T-5 (#581):** watched only. If it recurs in any run in this plan, it is fixed here.
- **Exit state**: T-1 and T-3 are fixed and pinned in both heads. David's T-2 result is recorded.
- **Demonstration**: One run of the full SharpeeIDE scheme, and one of PaneHost.Tests, shows the new T-1 and T-3 cases passing. `findings.md` records each finding's before and after evidence (command and result, dated) and David's T-2 note.
- **Demonstrated**: 2026-11-28, sessions 568216 and 73c1cd. T-1 (#850) and T-3 (#782) are built in both heads and pinned. In the Swift head the pins are `StoryTargetTests`, `LaunchFlowTests`, `StoryDocumentTypeRealPathTests` (which reads the built plist and registers the bundle with Launch Services) and `testALockStepThatNeverAnswersIsStoppedAndNamed`. In the Avalonia head they are `StoryOpenRequestsTests` and `LockStepTests`. Session 568216 reported `Executed 29 tests, with 0 failures (0 unexpected)`, `** TEST SUCCEEDED **` for the new and touched Swift cases, and `Failed: 8, Passed: 174, Total: 182` for PaneHost.Tests; the 8 failures are the env-gated ones that fail by design. Both runs were at 2026-11-29T02:58Z, after the last code edit. `findings.md` records David's T-2 result: all passed in both heads (Finder cold and warm, Open With, `open -a`, menus and chrome). #782 stays open with evidence, by David's ruling "a". [reported by session, unverified: the two test runs are quoted from session 568216's summary; neither has a passing event row]
- **Status**: DONE

### Phase 3: Testing tab clarity: one name per line, an outline that shows the tree, and the small wording fixes
- **Tier**: Medium
- **Budget**: 250
- **Domain focus**: What an author reads in the outline, the header, the fork row and the input bar: findings C-1, C-2, C-3, C-6, C-8 and C-9.
- **Entry state**: Phase 1 is DONE.
- **Deliverable**: Changes to the Testing surface in `tools/ide/web/testing-surface/src/`. The surface is shared, so each change lands in both heads.
  - **C-1:** one name for one line everywhere: the outline, the position header, the fork row, the Run column and the claims section. No raw line id is shown to the author.
  - **C-2:** a fork point says what it is and where it is: "fork at turn N", the room, and "N lines". It reads as live, not disabled. The `⌁` glyph is replaced by words or removed. Repeated sibling names are made distinct (#551).
  - **C-3:** the fork row's main-line chip shows what the main line does next, as its siblings do. The cause is read in `cards.ts` first.
  - **C-6:** the rule branches in Coverage take a word that is not "branch". The repeated 63 and the bare `◌` go.
  - **C-8:** the player's end-of-story prompt is replaced in the Testing tab by words that say what the tab does.
  - **C-9 (#557):** pass and fail carry a cue besides colour.
  - The bundle is rebuilt with `tools/ide/build-testing-surface.sh`, and `surface.js` is committed with the change. A word that comes from branch-tester's vocabulary changes in `packages/` only after a discussion with David.
  - Each change gets a vitest case. A change that crosses the bridge also gets a case in `TestingSurfaceRealPathTests.swift`.
- **Exit state**: The six findings read clearly in fresh captures, as David judges from the captures. The surface suites pass.
- **Demonstration**: Phase 1's capture harness is re-run on the same stories, and `findings.md` shows each finding's before and after capture side by side. `npx vitest run --root tools/ide/web/testing-surface` and `TestingSurfaceRealPathTests` each pass in a single run, apart from any lens pin that Phase 4 still owns, which is named.
- **Demonstrated**: 2026-11-28, session 73c1cd. David judged the fresh captures with "a" ("They read clearly"). The capture harness was re-run on the same stories into `captures-phase3/`: `Executed 7 tests, with 0 failures (0 unexpected) in 27.126 (27.128) seconds`. `findings.md` (under C-9) sets each finding's before and after side by side: `main line` and `by line "west" at turn 15` against `root` and `by line weefpbmr "opening-iron-gates"`; `fork at turn 21 · 3 lines` against `north — ⌁ 2`; the main chip's `> east` against `> west`; `Rule paths 37 / 63` and `37 PASS 26 SKIPPED` against `Branches` and `DERIVED RULES · 63`; `ended` against the player's end prompt; and leading `✓`/`✗` marks. In one run each, `npx vitest run --root tools/ide/web/testing-surface` reported `Tests  2 failed | 287 passed (289)` and `TestingSurfaceRealPathTests` reported `Executed 30 tests, with 1 failure (0 unexpected)`. Every remaining red is a lens pin Phase 4 owns: `lens.test.ts`, `lens-real-path.test.ts` and `testRealSculleryRunsWhetstoneCardSelectsThePhraseInTheEditor` (34 vs 35). The branch-tester change is David's ruling "a" on C-1. [reported by session, unverified: the run counts are quoted from this session's tool output; no event-log row was checked]
- **Status**: DONE

### Phase 4: Testing tab clarity: the Run column answers "do my tests pass?", the lens shows the missing descriptions, and cards stop shouting
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: The Run column, the lens tier and the card controls: C-4, C-5 and C-7. The outgoing plan's lens step moves in here (David, 2026-11-28, ruling 4).
- **Entry state**: Phase 3 is DONE. Before any code, a mock of the Run column, the lens section and the card controls has been published as an artifact, checked against the published testing artifacts ("Testing Pane Derived Tier", "Sharpee IDE — Testing tab") and the August design's §7, and approved by David.
- **Deliverable**:
  - **C-4:** the Run column leads with one row per line, its verdict and its first failure. The passing checks it repeats from the cards are folded away or dropped. Coverage, derived rules and claims become collapsible sections, ordered by the approved mock.
  - **C-5:** the lens section leads with the missing descriptions ("No text") as findings an author acts on. "Not answered" rows and the caveat paragraph fold behind one line. The outgoing plan's lens step lands too: the `singular-plural` kind, the card's edit in `tools/ide/web/testing-surface/src/lens.ts`, and re-recording its pins (scheme `testRealSculleryRunsWhetstoneCardSelectsThePhraseInTheEditor`, vitest `lens-real-path.test.ts` and `lens.test.ts`, plus the devkit, branch-tester and world-index lens pins that the outgoing plan lists). Taking the lens off the default Run is a separate `packages/` discussion and is not in this deliverable.
  - **C-7:** the card controls change to the approved mock's design (for example, on hover or on the selected card), with every authoring gesture still reachable.
  - The bundle is rebuilt and `surface.js` is committed. Real-path cases are updated in both the vitest suite and `TestingSurfaceRealPathTests.swift`.
  - The outgoing plan's Phase 5 records that its lens step was done here.
- **Exit state**: C-4, C-5 and C-7 match the approved mock in fresh captures. The lens pins are green. The surface suites pass.
- **Demonstration**: The capture harness is re-run, and `findings.md` shows fernhill's Run column before (848 lines) and after, with the new count quoted. `npx vitest run --root tools/ide/web/testing-surface`, the full SharpeeIDE scheme, and the outgoing plan's lens pins each pass in a single run.
- **Demonstrated**: 2026-11-29, session f11056. David approved the mock (https://claude.ai/artifact/RW5xwX93R3Wnk1u6Prv7HE) with "a". He ruled "a" again to keep the "failures only" switch, which is the build's one deliberate difference from the mock. Both rulings are recorded in `findings.md`. The capture harness was re-run into `captures-phase4/`: `Executed 7 tests, with 0 failures (0 unexpected) in 26.854 (26.857) seconds`. `findings.md` quotes fernhill's Run column going from 850 lines to 54. The 850 is counted from `TEST RUN`; Phase 1's 848 counted from line 587 of the same file. It also quotes the per-story table, and that fernhill's cards show one control row where they showed 30. Claude checked the captures against the mock; David has not reviewed them. Single runs: `npx vitest run --root tools/ide/web/testing-surface` → `Tests  296 passed (296)`, including the AC-12 real path. The full SharpeeIDE scheme → `Executed 662 tests, with 7 tests skipped and 0 failures (0 unexpected)`. The outgoing plan's lens pins: branch-tester `Tests  545 passed (545)`, devkit lens `Tests  21 passed (21)`, world-index locate `Tests  20 passed (20)`. PaneHost.Tests reads 184 passed and 8 failed: the environment-gated set Phase 5 owns. One defect the change exposed is filed as #852 (lens false positives on fernhill), a `packages/` fix still to be discussed. [verified: vitest run, event "Tests passed — 28 passed 296 passed", 2026-11-29T08:45:03Z, after the last surface edit at 08:26:58Z] [reported by session, unverified: the scheme's 662/7 skipped/0, the harness's 7/0, branch-tester 545, devkit lens 21 and PaneHost's 184/8 have no passing event row; the 2026-11-29T08:47:08Z row "1 passed 20 passed" is consistent with world-index locate 20/20 but does not name the suite]
- **Status**: DONE

### Phase 5: Suite health: every IDE suite in both heads passes, or each red is named
- **Tier**: Medium
- **Budget**: 250
- **Domain focus**: The IDE's own suites as a trustworthy signal of "stable", in both heads: S-2, S-3 and S-4.
- **Entry state**: Phase 1 is DONE. This phase does not depend on Phases 2 to 4 and may run before them.
- **Deliverable**:
  - **S-2 (#809):** tests for the opening card's State… and Event… pickers and for `addOpeningCard`'s append branch.
  - **S-3 (#662):** automated checks for the Avalonia editor bridge and for the C# protocol round trip. Packaging is checked as far as it runs without a release (#702's `--no-sign` launch failure is triaged; releases wait, by ruling 2).
  - **S-4 (#846):** the out-of-repo PaneHost capability fixture is re-staged at Chord 4.2.0. The 8 env-gated PaneHost tests run with their variables set, using the reference in the memory note `reference_panehost_test_env`, so they pass instead of failing by design.
  - The Avalonia items #586 and #657 are triaged into this phase or into a new phase, by David's call. **Ruled 2026-11-29 (David, "d"): #702, #657 and #586 all come into this phase.** #702 means a `--no-sign` bundle launches. #657 means the Avalonia head reads the IR and the world index through the generated types, with a version gate. #586 means the Avalonia head keeps a per-story view-state sidecar.
  - No CI gate is added.
- **Exit state**: One run of each suite passes in both heads, or every failure is listed in `findings.md` against an issue.
- **Demonstration**: `findings.md` quotes one dated run each of the SharpeeIDE scheme, the surface vitest suite and PaneHost.Tests with its variables set, and names every remaining failure against an issue.
- **Demonstrated**: 2026-11-29 (session 65b7ae). One run of each suite, quoted in `findings.md` under "Suite health":
  - **SharpeeIDE scheme** (pinned xcodebuild invocation) → `Executed 665 tests, with 7 tests skipped and 0 failures (0 unexpected)`, `** TEST SUCCEEDED **`. The 7 skips are the opt-in capture harness (`set SHARPEE_DIAGNOSIS_OUT to run it`).
  - **Surface vitest suite** → `Tests  296 passed (296)`.
  - **PaneHost.Tests, with its three variables set** → `Passed!  - Failed: 0, Passed: 229, Skipped: 0, Total: 229`.
  - No IDE suite has a remaining failure.
  - S-2 (#809), S-3 (#662 items 1 and 3), S-4 (#846, toolchain re-staged to `Sharpee 5.7.1 · Chord 4.2.0`), #702, #657 and #586 are each recorded there with their evidence. The #702 evidence: `package-avalonia.sh --arch arm64 --no-sign` → `package-avalonia: OK (arm64)`, `Signature=adhoc`, and the bundle's `--app-exit-state` on a scratch lodge → `app exit state: done`. The #586 evidence: the second `--app-exit-state` launch's first `state` post carried the restored `lastRun` before Run was pressed.
  - Named gaps: there is no headless Avalonia harness for ShellWindow's post routes, and no automated test of `--no-sign`. Known reds outside the IDE: #853, and the accepted `docs-adr-327-spelling`. [verified: surface vitest, event "Tests passed — 28 passed 296 passed", 2026-11-29T09:08:04Z, no surface source edited after it; `package-avalonia.sh --arch arm64 --no-sign`, event "Tests passed", 2026-11-29T11:29:57Z, after the last `package-avalonia.sh` edit at 11:28:46Z] [reported by session, unverified: the scheme's 665/7 skipped/0 and PaneHost's 229/229 have no passing event row; the PaneHost rows at 2026-11-29T11:22:43Z to 11:24:13Z are "status unverified" and precede the #657/#586 edits]
- **Status**: DONE

### Phase 6: David approves the IDE's state
- **Tier**: Small
- **Budget**: 100
- **Domain focus**: Both heads as a whole, judged against the ranked findings.
- **Entry state**: Phases 2 to 5 are each DONE, or ABANDONED by David's ruling.
- **Deliverable**:
  - Phase 1's baseline is re-run once per suite, and the capture harness and the app boot are re-run on the same test stories.
  - The findings doc gets an "after" entry for every ranked finding, and David reviews it.
  - His approval, or the findings he still wants fixed, is recorded in his words with the date. Findings he still wants fixed reopen as new phases.
  - The approval releases the website, book and guide work held behind it, and the Chord Writer release that pairs with the current toolchain (#653, #703, #762). That release is outside this plan (ruling 2: "not important until the IDEs are stable").
- **Exit state**: David's approval of the IDE's state is recorded in `docs/work/ide-stable/findings.md`, and the plan is ready to archive.
- **Demonstration**: The findings doc carries David's dated approval beside the final counts from one run of each suite and the final captures for each test story.
- **Demonstrated**: 2026-11-29, session 2d0adf. David approved the IDE's state with "a" on 2026-11-29, recorded in `findings.md` under "Phase 6: after, and David's review", beside the final counts from one run each: the SharpeeIDE scheme (pinned invocation) `Executed 665 tests, with 7 tests skipped and 0 failures (0 unexpected) in 72.393 (72.539) seconds`; the surface vitest `Tests  296 passed (296)`; PaneHost.Tests, variables set, `Passed!  - Failed: 0, Passed: 229, Skipped: 0, Total: 229`; the capture harness `Executed 7 tests, with 0 failures (0 unexpected) in 27.027 (27.030) seconds`. Final captures for each test story are in `captures-phase6/` (bazaar, fernhill, ferry, lodge, orchard, quay, scullery), and their 28 text dumps are byte-identical to `captures-phase4/`. App boot: the Avalonia `--app-exit-state` on a scratch lodge read `✓ The 1 line passes` and `app exit state: done`. The Swift cold launch opened onto `lodge.story` (`captures-phase6/app-boot/swift-lodge-open.png`), and Build was not walked because a debug build outside a checkout resolves no `sharpee` (environment, as in Phase 1). Every ranked finding has an "after" entry. [verified: surface vitest, event "Tests passed — 28 passed 296 passed", 2026-11-29T11:56:21Z, no source edited this session; the 28 text dumps, `diff -rq` of `captures-phase4/` against `captures-phase6/` run by the summary writer at 2026-11-29 06:06 CST, no `01`–`04` dump differs] [reported by session, unverified: the scheme's 665/7 skipped/0, the harness's 7/0 and the Avalonia boot have no event row (their lines are in `logs/ide-stable-phase6-scheme.log`, `-harness.log` and `-avalonia-boot-2.log`); PaneHost's 229/229 has no event row and no log]
- **Status**: DONE
