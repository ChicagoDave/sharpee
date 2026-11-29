# Chord Writer stability: findings (Phase 1)

**Plan**: `docs/work/ide-stable/plan-20261128-ide-stable.md`, Phase 1
**Measured**: 2026-11-28, session e772e9, on branch `description-noun-lens` at `73844423b` plus a fresh `./repokit build dungeo` (exit 0, about 20:00 CST)
**Captures**: `docs/work/ide-stable/captures/<story>/`. Each holds `01-boot`, `02-run`, `03-next-failure` and `04-stale-after-edit`, as a PNG of the Testing tab at 1440×900 plus a `.txt` of its visible text, along with `timings.txt` and `00-build.log`. They were made by `tools/ide/SharpeeIDETests/TestingSurfaceDiagnosisTests.swift`, which used the real WKWebView, the committed surface bundle, each story's real devkit-built testing page, and the real devkit CLI for Run. Each story was a scratch copy.

**How to rank**: beside each finding, write **now**, **later** or **not now**, plus anything you want said differently. The three questions at the end need a ruling each.

## Baseline

| Suite | Result (one run each) | Every failure, and whose it is |
|---|---|---|
| SharpeeIDE scheme (pinned xcodebuild invocation) | `Executed 641 tests, with 1 failure (0 unexpected) in 67.584 (67.742) seconds` | `TestingSurfaceRealPathTests.testRealSculleryRunsWhetstoneCardSelectsThePhraseInTheEditor`, line 1268: the lens offer opened line 34, but the test expects 35. ADR-410's migration moved scullery's create line, so this belongs to the outgoing plan's lens step (thing-answers-both-numbers Phase 5). |
| Testing surface vitest (`npx vitest run --root tools/ide/web/testing-surface`) | `Tests  2 failed \| 278 passed (280)` | `lens-real-path.test.ts` expects 16 lens rows and gets 18. `lens.test.ts` has a changed strip order and contents. Both are lens pins owned by the outgoing plan's lens step. |
| PaneHost.Tests (`dotnet test`) | `Failed: 8, Passed: 165, Skipped: 0, Total: 173` | All 8 are the env-gated tests (toolchain, documents folder, subprocess), which fail by design when their variables are unset. |
| Capture harness (`-only-testing:SharpeeIDETests/TestingSurfaceDiagnosisTests`, with `TEST_RUNNER_SHARPEE_DIAGNOSIS_OUT` set) | `Executed 7 tests, with 0 failures` | The harness skips when the variable is unset, so the full scheme count stays 641. |
| Chord pin | `ChordVersionCheck.swift:106` reads 4.2.0, and so does `packages/chord/src/version.ts:418` | No bump needed. |

The #581 flake did not recur in this run.

**Speed on the stories the harness drove** (from each `timings.txt`):

| Story | Boot to a settled board | Run to a tally |
|---|---|---|
| fernhill (11 lines, 7 fork points) | 0.5 s | 1.8 s |
| orchard | 0.3 s | 0.5 s |
| the other test stories | 0.1 to 0.2 s | 0.4 to 0.5 s |

Nothing here is slow.

## Testing tab clarity

These are the confusion. Each one is visible in the captures.

**C-1. One line has three names.** In fernhill, the outline calls the main line `root`, the header above the cards calls it `main line`, and the Run column and the fork row call it `opening-iron-gates`. The claims section adds the raw line id: `by line weefpbmr "opening-iron-gates" at turn 29`. See `fernhill/02-run.png` and `02-run.txt` line 587 onward. The names come from `outline-view.ts:111` (`root`), `outline-view.ts:198` (`main line`), and the tree's derived line names in the run and claims sections. *Size: S to M.*

**C-2. Fork headings in the outline look like disabled buttons, and the tree's shape is hidden.** Fernhill reads `11 lines · 7 fork points` but shows 8 pills: one `root` and seven filled grey bars such as `east — ⌁ 1` or `north — ⌁ 2`.
- The grey bar is a collapsed fork point. Its count is the number of lines at that fork, with no label saying so.
- `— ⌁` means "no location asserted, inherited from the fork" (`outline-view.ts:239-245`).
- No turn number says where the fork is.
- The lines stay hidden until you expand the fork.
- Labels repeat: `east` twice and `north` twice. #551 is one instance.

See `fernhill/01-boot.png` and `orchard/01-boot.png`. *Size: M.*

**C-3. On orchard's fork row, the main line's chip shows a different command from its siblings.** The fork row after turn 15 (`> west`, into Hive Yard) shows these chips:
- `opening-gate > west`
- `hive-yard · take honeycomb > take honeycomb`
- `hive-yard · examine hive > examine hive`
- `hive-yard · wait > wait`

The main line actually continues with turn 16, `> east`. Its chip shows the fork turn's own command, while the siblings show what they play next. I saw this but haven't read the cause in `cards.ts`. See `orchard/01-boot.png`. *Size: S.*

**C-4. The Run column is five reports stacked in one narrow column.** In order: Coverage, Tree, Derived rules, Claims, Examinable lens.
- On fernhill after Run it holds 848 lines of text (`fernhill/02-run.txt` from line 587).
- The Tree section repeats every passing check of every line: 126 `✓` rows, which restate what the cards already show.
- The August design gave this column one question: "do my transcripts still pass?" One row per line, the first failure on one line, and a tally. "This column is not a copy of the IDE's testing UI, by ruling." (`docs/work/archive/testing/design-testing-play-surface.md` §7.)

*Size: L. This is the biggest single source of confusion.*

**C-5. The lens tier fills the Run column, and most of it isn't something an author would act on.**
- On fernhill it reports 138 findings. 134 are "Not answered" for words like `dawn`, `fernhill`, `house` and `order`.
- Above them sits a standing caveat paragraph: "Findings are real… Absence is not proof…".
- It never gates, yet it shows on every Run, and every Run pays its 30 s budget (ADR-408 D8).

Moving it off the default Run is a `packages/` change (branch-tester and devkit's tier selection), so it needs a discussion first. Changing how the tab shows it is a surface change. See `fernhill/02-run.txt` from "EXAMINABLE LENS" onward, and `scullery/02-run.png`. *Size: M.*

**C-6. "Branch" means two different things side by side.**
- In Coverage, "Branches 37 / 63" counts the story's rule branches. That is the derived tier, which then repeats the number as "DERIVED RULES · 63 / 37 PASS 26 ◌".
- In the cards, a "BRANCH" card and the "Branch…" button mean forks in the test tree.
- The skipped glyph `◌` has no words.

See `fernhill/02-run.png`. *Size: S.*

**C-7. Every card carries seven authoring buttons, always visible.** They are Not contains…, Exact, State…, Event…, Lock…, Channel… and Branch…. On a 30-turn line, the story's own words are outnumbered by button rows. See any `01-boot.png`. *Size: M. This one touches the authoring gestures, so treat it as a design question, not a tweak.*

**C-8. The Testing tab shows the player's end-of-story prompt.** "[The story has ended. RESTART, RESTORE or UNDO]" appears in the input bar. In this tab a restart is a whole-tree replay (`main.ts` header, D4), so the player's words point the author at the wrong thing. See `orchard/02-run.png` and `fernhill/02-run.png`. *Size: S.*

**C-9. Pass and fail line tints differ only by colour (#557).** *Size: S.*

*Phase 3, 2026-11-28 (session 73c1cd) — after.* David ruled "a" on C-1: the outline's naming moves into `@sharpee/branch-tester` (`lineNamesOf` in `tree-document.ts`), so the tab and every CLI report share one name per line, and Coverage's "Branches" becomes "Rule paths" in both. Fresh captures are in `captures-phase3/`, from one run of the same harness: `TEST_RUNNER_SHARPEE_DIAGNOSIS_OUT=…/captures-phase3 xcodebuild test … -only-testing:SharpeeIDETests/TestingSurfaceDiagnosisTests` → `Executed 7 tests, with 0 failures (0 unexpected) in 27.126 (27.128) seconds`.

| Finding | Before (`captures/`) | After (`captures-phase3/`) |
|---|---|---|
| C-1 | fernhill `02-run.txt`: outline `root`, header `main line`, claims `by line weefpbmr "opening-iron-gates" at turn 29` | `main line` in the outline, the header, the chips and the claims: `by line "main line" at turn 29`, `by line "west" at turn 15`. No old label or raw id in any `02-run.txt` or `01-boot.txt`. |
| C-2 | fernhill `01-boot.txt`: `east — ⌁ 1`, `north — ⌁ 2` | `fork at turn 4 · 1 line` … `fork at turn 21 · 3 lines`. The room follows the turn when the tests assert one. The fork command is in the hover. `⌁` is gone, and the heading is outlined rather than filled grey. Same-named siblings get their position: `east (1)`, `east (2)` (#551). |
| C-3 | orchard `01-boot.txt` line 243: main chip `opening-gate` / `> west` | main chip `main line` / `> east`, which is what turn 15 plays. A main line that ends at the fork reads `ends here`. |
| C-6 | fernhill `02-run.txt` line 822: `Branches 37 / 63` and `DERIVED RULES · 63` / `37 PASS 26 ◌` | `Rule paths 37 / 63` and `DERIVED RULES` / `37 PASS 26 SKIPPED`. The CLI prints `Rule paths exercised: 37 / 63`. |
| C-8 | orchard `02-run.txt` line 285: `[The story has ended. RESTART, RESTORE or UNDO]` | `ended` in the prompt label, with the placeholder "the story ended on this line — branch from an earlier card to play on". |
| C-9 | outline pills: a 4-px tint stripe only | each tinted pill leads with `✓`, `✗`, `–` (unreached) or `?` (stale). See the `✓` beside `main line` in orchard `02-run.txt` line 3. |

Changes outside the surface (David's "a", 2026-11-28): in `packages/branch-tester`, `lineNamesOf`/`lineNameOf`/`MAIN_LINE_NAME` replace `roomSlugOf`/`mainLineLabelOf`/`branchLineLabelOf`, and the walker, `claim-lock`, `claimSentence` and `claimLockLine` (now without the raw id) and `coverage.ts` ("Rule paths") all read them. In `packages/devkit`, `sharpee claim` names the line without its id; the id stays only in the command to type.

Test runs, one each, 2026-11-28 (a re-run is named as one):
- `pnpm --filter '@sharpee/branch-tester' test`: 5 failures remain, all in `examinable-lens-real-path.test.ts`. They expect lens format 3 and get 4, which is the outgoing lens step and unchanged by this phase; the rest pass.
- `pnpm --filter '@sharpee/devkit' test test-tree-document claim` → `Tests  38 passed (38)` (after re-pinning one missed label).
- `npx vitest run --root tools/ide/web/testing-surface` → `Tests  2 failed | 287 passed (289)`. The 2 are the baseline's lens pins, `lens.test.ts` and `lens-real-path.test.ts`.
- `pnpm test:scripts` → `Tests  5 failed | 156 passed (161)`.
  - Three were label pins. They were re-pinned, and `narrative-endings`/`narrative-names-the-cause` then read `Tests  9 passed (9)`.
  - The other two are the "two processes produce the same events, timing aside" checks in `narrative-holds` and `narrative-playing-through`. `narrative-playing-through` passed alone (`Tests  4 passed (4)`), on a run made to check its re-pin. Not re-run for flakiness; open as a question below.
- `xcodebuild test … -only-testing:SharpeeIDETests/TestingSurfaceRealPathTests` → `Executed 30 tests, with 1 failure (0 unexpected)`. That failure is the baseline scullery lens pin, `testRealSculleryRunsWhetstoneCardSelectsThePhraseInTheEditor` (34 vs 35), which Phase 4 owns. Getting there took one earlier run that had 4 failures, 3 of them label and derived-header pins, which were then re-pinned.

*Phase 4, 2026-11-29 (session f11056) — the approved mock.* The mock for C-4, C-5 and C-7 is the Design canvas "Testing tab — Phase 4 mock" (https://claude.ai/artifact/RW5xwX93R3Wnk1u6Prv7HE), with five artboards. David answered "a" (approve as drawn) on 2026-11-29. It was checked against the August design's §7 (one row per line, the first failure on one line, a tally, no copy of the Testing UI), the "Testing Pane Derived Tier" canvas (subjects and "skipped, by shape" kept, now folded) and "Sharpee IDE — Testing tab" (its expected/got becomes the failing row's `got:` line). What it fixes:
- **C-4.** The column opens with the verdict ("✗ 1 of 11 lines fails" / "✓ All 11 lines pass"), then one row per line with its mark and turn count. A failing row adds its first failure and a `got:` line, and the passing checks are gone. Then come collapsed sections in this order, each with a one-line summary: Claims, Derived rules, Coverage, Lens. A section opens by itself only when it holds a failure. "Rule paths n / m" moves from Coverage into the Derived rules section. The "failures only" checkbox is dropped and ‹ › stays.
- **C-5.** The lens section leads with the findings to write, as cards with an action: No text's "Write the description", and Singular/plural's apply button (ADR-409 D7.4). The not-answered words, the rooms not reached and the caveat sit behind one fold line. The header says "never fails a run". With nothing to write, the section says so in one sentence.
- **C-7.** Only the selected card shows controls: "Assert" with Not contains…, Exact, State…, Event… and Channel… on the left, and Lock… and Branch… on the right. The end-state card has no Branch…, as today.
- Illustrative in the mock only: fernhill's failure, and the "mice" Singular/plural card.

*Phase 4, 2026-11-29 (session f11056) — after.* Fresh captures are in `captures-phase4/`, from one run of the same harness: `TEST_RUNNER_SHARPEE_DIAGNOSIS_OUT=…/captures-phase4 xcodebuild test … -only-testing:SharpeeIDETests/TestingSurfaceDiagnosisTests` → `Executed 7 tests, with 0 failures (0 unexpected) in 26.854 (26.857) seconds`. In the table, "Run column" counts lines from `TEST RUN` to the end of `02-run.txt`, and "control rows" counts `Not contains…` rows in `01-boot.txt`. Phase 1 quoted fernhill's column as 848, counting from `02-run.txt` line 587. Counted from `TEST RUN`, the same baseline file reads 850, so the table uses 850 → 54 for both.

**Ruled, 2026-11-29 (David, "a"): the "failures only" switch stays.** The approved mock dropped the switch and its filter field. They stay because the switch narrows the *outline* (left column) to failing lines, which is the one way to cut a large tree down to what fails (ADR-357 D6, `testNextFailureAndTheFailuresOnlySwitchOnARealRun`). This control is the build's one deliberate difference from the mock.

| Story | Run column (lines) | Control rows | Verdict | Lens header |
|---|---|---|---|---|
| fernhill | 850 → 54 | 30 → 1 | ✓ All 11 lines pass | 4 to write |
| orchard | 270 → 30 | 17 → 1 | ✓ All 4 lines pass | nothing to write |
| lodge | 176 → 24 | 10 → 1 | ✓ The 1 line passes | 1 to write |
| ferry | 125 → 27 | 7 → 1 | ✓ All 2 lines pass | nothing to write |
| scullery | 101 → 21 | 2 → 1 | ✓ The 1 line passes | 3 to write |
| bazaar | 92 → 20 | 1 → 1 | ✓ The 1 line passes | nothing to write |
| quay | 83 → 20 | 1 → 1 | ✓ The 1 line passes | nothing to write |

- **C-4.** `captures-phase4/fernhill/02-run.png` shows the verdict, eleven line rows, and Claims "8 of 8 held (seed 42)", Derived rules "37 pass · 26 skipped", Coverage "endings 2/3 · rooms 13/13" and Lens, each closed.
- **C-5.** Scullery's lens leads with the whetstone's No text, then `bunch` and `mice` (Singular/plural), each with its button. The mock's illustrative "mice" turned out to be real: scullery's OB-65 to OB-67 put the mouse and the onions in.
- **C-7.** Only the selected card carries "ASSERT Not contains… Exact State… Event… Channel… · Lock…". The end-state card has no Branch….
- **A finding the change exposed (#852).** fernhill's "4 to write" are lens false positives: "groundskeepers", "housekeepers", "stagings" and "coppers". The prose says each in the singular, and the lens reports the other number of an aka word that resolved. Before this phase the tab dropped every `singular-plural` row, because its strip order still read `number-form`. The fix is in branch-tester's classifier, a `packages/` change that needs discussion first.

Test runs, one each, 2026-11-29:
- `npx vitest run --root tools/ide/web/testing-surface` → `Test Files  28 passed (28)`, `Tests  296 passed (296)`. That includes the AC-12 real path (`lens-real-path.test.ts`): the card's edits applied to a copy of scullery, the lens re-run, and both Singular/plural findings gone.
- The full SharpeeIDE scheme (pinned invocation) → `Executed 662 tests, with 7 tests skipped and 0 failures (0 unexpected)`, `** TEST SUCCEEDED **`. `TestingSurfaceRealPathTests` is now 33 tests. New: the reader's refusals, `applyEdit` on an insert and on a stale span, and C-7's selection. The scullery case now presses the mice card, applies the edit through `routeFixes(to:)` into a real editor, and re-runs to see the finding gone.
- PaneHost.Tests, variables unset → `Failed: 8, Passed: 184, Total: 192`. The 8 are the environment-gated set that Phase 5's S-4 owns (DocumentsFolder 2, Subprocess 5, ToolchainResolution 1).
- `pnpm --filter '@sharpee/branch-tester' test` → `Tests  545 passed (545)`. This was the 5 lens pins: format 4, 48 forms, 18 findings and the counts.
- `pnpm --filter '@sharpee/devkit' test lens` → `Tests  21 passed (21)`. The pins: format 4, 48 forms, 18 findings, the chore list at line 59, and the whetstone's declaration at line 34.
- `npx vitest run locate` in `packages/world-index` → `Tests  20 passed (20)`. The scullery phrase count the outgoing plan listed (19 → 24) was already re-recorded, and `pnpm … test` there is watch mode, so it was run this way.

## Stability

**T-1. A `.story` file can't be opened from Finder or with "Open With".** `open -a "…/Chord Writer.app" orchard.story` showed: "The document "orchard.story" could not be opened. Chord Writer cannot open files of this type." The built app's Info.plist has no `CFBundleDocumentTypes` (`PlistBuddy -c 'Print :CFBundleDocumentTypes'` gives "Does Not Exist"), and `project.yml` declares none. File › Open Project… is the only way in. *Size: S.*

*After (Phase 2, 2026-11-28):*
- *Swift head:* `project.yml` declares the `Chord Story` document type (`net.sharpee.chord-story`, extension `story`, exported, Editor/Owner). After `xcodegen generate`, `PlistBuddy -c 'Print :CFBundleDocumentTypes' SharpeeIDE/Info.plist` prints the entry instead of "Does Not Exist". `AppDelegate.application(_:open:)` routes the file through `LaunchCoordinator.open` (or, on a cold launch, `begin(opening:)` in place of the landing page). The opened `.story` becomes the Build target and comes to the front in the editor.
- *Avalonia head:* `package-avalonia.sh` writes the same two keys. `StoryOpenRequests` carries the macOS File activation and the argv story to `ShellWindow`, which opens a held story before the last one.
- *Evidence:*
  - `xcodebuild test … -only-testing:SharpeeIDETests/StoryTargetTests -only-testing:SharpeeIDETests/LaunchFlowTests -only-testing:SharpeeIDETests/StoryDocumentTypeRealPathTests` → `Executed 27 tests, with 0 failures (0 unexpected) in 14.021 (14.031) seconds`, `** TEST SUCCEEDED **`. `StoryDocumentTypeRealPathTests` reads the built bundle's plist, asks Launch Services for the apps that open a `.story` (this build is listed), and hands the running host's own delegate a `.story`.
  - `dotnet test PaneHost.Tests --filter "StoryOpenRequestsTests|StoryProjectTests"` → `Passed! - Failed: 0, Passed: 16, Skipped: 0, Total: 16`.
- *Not automated:* AppKit and Avalonia turning a real Finder double-click into those calls. That goes on David's T-2 checklist.

**T-2. The in-app walk wasn't finished.** I launched the debug build (it reads "Chord Writer 1.4.0" and restored the last project, UPPS) on a scratch orchard copy outside the repo. I drove it with System Events keystrokes, which went to the window you were using. I stopped and terminated the debug app. Two things I could see:
- Outside the repo, the debug build resolves no `sharpee`: no workspace shim, none on the login PATH, and no vendored toolchain unless `SHARPEE_VENDOR_TOOLCHAIN=1`. That is the environment, not a defect.
- The installed `/Applications/Chord Writer.app` carries a pre-4.0 toolchain (#653), so it can't build any current story.

Question 3 below asks how to finish this.

*T-2 checklist for David (Phase 2, 2026-11-28).* Claude does not drive the desktop (ruling 3), so these are yours.
- **Before you start:** build the Swift head in Xcode, and the Avalonia head with `package-avalonia.sh --no-sign` (or use its last bundle under `tools/ide/release-avalonia/`). Use a scratch copy of a test story outside the repo, for example `test-stories/orchard`.
- **Swift head (Chord Writer):**
  1. With the app quit, double-click `orchard.story` in Finder. The app should open straight onto orchard, with `orchard.story` in the editor and no landing page.
  2. With the app running on the landing page, double-click it again. The landing page should go away, and orchard should open.
  3. With another story open, right-click `orchard.story`, choose Open With › Chord Writer, and check that orchard replaces it.
  4. Run `open -a "Chord Writer" orchard.story` and check that it opens.
  5. Menus and window chrome: File, Edit, View, Build, Test, Window. Do the items show and enable as you expect? Do the title strip and traffic lights look right in Light and Dark?
- **Avalonia head:** do steps 1, 3 and 4 with "Chord Writer (Avalonia)", and step 5 on its menu bar.
- **Lock… (either head):** a lock that answers looks as before. A hung lock now ends after 60 seconds with "The lock did not answer within 60 seconds…". You can only see that by luck, since nothing on the test stories hangs.
- **Your result (2026-11-28, session 73c1cd):** all passed in both heads. David answered "a" to "All passed in both heads" for the Swift head's steps 1 to 5 and the Avalonia head's steps 1, 3, 4 and 5.

**T-3. #782: `sharpee claim` hangs at or after a line's first `put`.** The Testing tab's Lock… gesture spawns `sharpee claim`, so a hang there leaves the tab waiting. I didn't reproduce it this session. *Size: M; cause not traced.*

*Phase 2, 2026-11-28 — reproduction:*
- **Where it was found, it no longer loads.** The story is the relighting snapshot (now `tutorials/relighting/chord-v4.1.0/chapter-38`, copied to scratch). `sharpee claim thelodge "the cistern is running" --at 104 --name probe-a --propose` stops at the load-time gate: "Chord load-time gate failed (77 error(s))" (ADR-410's removed folded kinds and `aka` lines, and missing `singular`/`plural`). Neither turn 104 nor 105 can be tried until the snapshot is migrated.
- **On a test story it does not reproduce.** I used a scratch copy of `test-stories/lodge` with `put deed in strongbox` and `take deed` inserted after turn 7 of `ldgmain1` (Sharpee 5.7.1 · Chord 4.2.0):
  - `timeout 60 sharpee claim ldgmain1 "the player has the deed" --at 9 --name probe-9 --propose` returned within the same second, with `needs verbs: turn, open, take, put`.
  - The real write (no `--propose`, the path Lock… runs) printed "Written: appended to lodge.claims.chord … Pinned "the deed went back in the box" on card ldgtake2."
  - `sharpee test lodge.story` then finished in about a second (exit 0), with a claim whose verbs list `put`.
  - No `packages/chord` change touched `claims-cone.ts` or `claims-cone-rules.ts` since the issue was filed (`git log --since=2026-11-16` is empty).
- **Cause:** still not traced. The hang either needs relighting's own world (the hoist), or it went away with an earlier change.
- **Ruling (David, 2026-11-28, "a"):** #782 stays open with this evidence (posted as a comment on #782). The bounded wait is Phase 2's deliverable. Tracing the cause waits for whoever migrates the relighting snapshot under the outgoing plan's ADR-410 work.

*After — the bounded wait (both heads):*
- **Swift head:** `TestingSurfaceViewController.startLock` arms a `lockTimeout` (60 s) deadline. A step still running then is cancelled (SIGTERM, then SIGKILL), and the page is handed `{"kind":"error","message":"The lock did not answer within 60 seconds, so it was stopped. Check the claims file before trying again, or try an earlier turn."}`.
- **Avalonia head:** `LockStep.RunAsync` does the same with a linked deadline token, killing the process tree. An author's own cancel still reads "The lock was cancelled.", and the shell's `_running` flag is released either way.
- *Evidence:*
  - `xcodebuild test … -only-testing:…/testALockStepThatNeverAnswersIsStoppedAndNamed -only-testing:…/testLockPostsSpawnTheRealClaimCommandAndHandBackItsObject` → `Executed 2 tests, with 0 failures (0 unexpected) in 2.077 (2.078) seconds`.
  - `dotnet test PaneHost.Tests --filter "LockStepTests|StoryOpenRequestsTests"` → `Passed! - Failed: 0, Passed: 9, Skipped: 0, Total: 9`.
  - The hung step in both is a stand-in process (a node script and `/bin/sh … exec sleep 30`), with each stub's justification in its test file. The real CLI on the Swift lock path is the existing `testLockPostsSpawnTheRealClaimCommandAndHandBackItsObject`.

*Phase 2 full-suite runs (2026-11-28, one each):*
- **SharpeeIDE scheme:** `Executed 659 tests, with 7 tests skipped and 1 failure (0 unexpected) in 71.128 (71.287) seconds`.
  - The one failure is the baseline's scullery lens pin: `testRealSculleryRunsWhetstoneCardSelectsThePhraseInTheEditor`, "XCTAssertEqual failed: ("Optional(34)") is not equal to ("Optional(35)")". Phase 4 owns it.
  - 659 is 641 plus the 11 new T-1/T-3 tests plus the 7 `TestingSurfaceDiagnosisTests`, which skip without their env var. Those 7 are counted now because `xcodegen generate` added the harness file to the project.
- **PaneHost.Tests:** `Failed: 8, Passed: 174, Skipped: 0, Total: 182`. The 8 are the baseline's env-gated `SubprocessTests`, `ToolchainResolutionTests` and `DocumentsFolderTests`. The 9 new tests pass.

**T-4. #550 (slow boot on secret-letter)** doesn't reproduce on any story that compiles today. Fernhill boots in 0.5 s and runs in 1.8 s. secret-letter doesn't compile under 4.2.0 (#847). My recommendation is to close #550 as not reproduced, or keep it until a large tree exists again.

**T-5. #581 (TestRunnerTests cancel timeout under load)** didn't recur in this baseline. It stays open as a known flake.

## Suite health

- **S-1.** The scheme's one failure and vitest's two are lens pins owned by the outgoing plan's lens step. They get fixed there, not here.
- **S-2. #809:** the opening card's State… and Event… pickers, and `addOpeningCard`'s append branch, have no test.
- **S-3. #662:** the Avalonia editor bridge, Avalonia packaging and the C# protocol round trip have no automated check. This depends on question 1.
- **S-4. #846:** PaneHost's out-of-repo capability fixture is still at Chord 4.1.0. This depends on question 1.

*Phase 5, 2026-11-29 (session 65b7ae) — S-2 done.* Three cases in `TestingSurfaceRealPathTests`, on the committed `surface.js` with the fixture client:
- `testOpeningStatePickerOffersTheWorldTheOpeningLeftAndWritesTheOpeningCard`: after two norths, the opening's State… lists only "Tobias — Iron Gates". That is the world of the record that seated the opening, not a later turn's world, and not the empty list `records.get(0)` would give. The pick writes `tobias.location = iron-gates` to the opening card on disk and to no turn card.
- `testOpeningEventPickerOffersTheOpeningsEventsAndWritesTheOpeningCard`: the head reads "events the opening emitted", the row is the opening record's event, and the pick writes it to the opening card on disk.
- `testASecondOpeningRecordAppendsItsProseToTheOneOpeningCard`: the fixture posts a second opening-marked record with no fence ahead of it (`window.fixturePostOpening`). Its prose is appended after the first record's, no row is built, and the tree is still the one opening card. No real client is known to send such a record. Every driver boot suppresses its opening record, and an author restart clears the board first. So the fixture is what reaches this branch.
- `xcodebuild test … -only-testing:SharpeeIDETests/TestingSurfaceRealPathTests` → `Executed 36 tests, with 0 failures (0 unexpected) in 12.911 (12.921) seconds`, `** TEST SUCCEEDED **`, none skipped.

*Phase 5, 2026-11-29 (session 65b7ae) — S-3: #662's two remaining items.* Item 2 (packaging) landed on 2026-11-13. #702 is untouched and waits on the triage below.
- **Item 1, the editor bridge.** New file `PaneHost.Tests/ChordLexerServiceRealPathTests.cs` has two cases. They build `editor-bridge/dist/lexer-server.js` with its own `build.mjs` and start the real `ChordLexerService` as `ShellWindow` does (`RepoPaths.Node`, `RepoPaths.EditorBridge`). They lex all 11 corpus files and compare every token's kind and span, the line count and the comment lines with `lexer-golden.json`. They also check that the service reports every kind the golden uses. Negative control: with `token.span.column + 1` in `lexer-server.ts`, the run fails with `alterations-counters.story: token 0 differs — golden … Column = 1 …, bridge … Column = 2`. The line was reverted, `git diff` on `editor-bridge/` is empty, and the cases pass again.
- **Item 3, the protocol round trip.** New file `PaneHost.Tests/ProtocolRealPathTests.cs` has eight cases. Seven compose each test story with the in-repo CLI and decode the real `--json` through `ComposeJsonPayload`. Each checks schema 2 and no errors, then compares format, language version, title, id and every entity's id, name, `isPlayable` and span line with the same field read from the raw JSON by key. The eighth composes a scratch story with `north to the Attic` and decodes `analysis.unknown-entity` with its message and its span (10:12–10:21), with no `ir`. These cases are not env-gated.

*Phase 5, 2026-11-29 (session 65b7ae) — S-4: #846.* The fixture needed no edit: `compose capability-fixture.story --check` → `Chord 4.2.0 — capability-fixture.story is gate-clean`. Its one room and one person carry nothing ADR-409 asks a declaration of. The toolchain was re-staged with `bash tools/ide/vendor-toolchain.sh ~/Library/Caches/net.sharpee.panehost/stage` → `vendor-toolchain: OK (darwin/arm64)`. `bin/sharpee --version` went from `Sharpee 5.4.1 · Chord 3.6.0` to `Sharpee 5.7.1 · Chord 4.2.0`.

*Phase 5 — the suite runs, one each, 2026-11-29 (session 65b7ae):*
- **The SharpeeIDE scheme** (pinned invocation) → `Executed 665 tests, with 7 tests skipped and 0 failures (0 unexpected) in 95.380 (95.538) seconds`, `** TEST SUCCEEDED **`. All 7 skips are `TestingSurfaceDiagnosisTests.testCapture*`: "capture harness: set SHARPEE_DIAGNOSIS_OUT to run it". That opt-in harness ran 7/0 in Phase 4.
- **The surface vitest suite** → `Test Files  28 passed (28)`, `Tests  296 passed (296)`. No surface source changed in this phase.
- **PaneHost.Tests**, with `SHARPEE_IDE_TOOLCHAIN`, `SHARPEE_IDE_CAPABILITY_FIXTURE` and `SHARPEE_IDE_CAPABILITY_STORY` set → `Passed!  - Failed: 0, Passed: 202, Skipped: 0, Total: 202` after S-3 and S-4. That is the earlier 192, with the 8 env-gated cases now passing, plus the 10 new cases. After #657 and #586, the same invocation → `Passed!  - Failed: 0, Passed: 229, Skipped: 0, Total: 229`. That adds #657's 5 (4 schema-gate cases and the missing-member case; `StoryBuildReportTests` was rewritten with the same 6 cases) and #586's 22.
- **Ruled, 2026-11-29 (David, "d"):** #702 (the `--no-sign` launch), #657 (the Avalonia head reads by key, with no version gate) and #586 (the Avalonia head has no view-state sidecar) all come into Phase 5.
- **#702, fixed.** In `package-avalonia.sh` step 5a, the `--no-sign` path now ad-hoc signs the arranged bundle (`codesign --force --deep -s -`) after `build-relocated-app.sh` has patched the AppHost. It then stops unless `codesign --verify --deep --strict` passes. The README line now describes this. Evidence:
  - `bash tools/ide/package-avalonia.sh --arch arm64 --no-sign --out <scratch>/avalonia` → `Ad-hoc signing the unsigned bundle so it launches`, `PASS — the bundled toolchain is self-contained`, `package-avalonia: OK (arm64)`.
  - On the bundle, `codesign --verify --deep --strict` passes, and `codesign -dv` on `Contents/MacOS/PaneHost` reads `Signature=adhoc`.
  - The bundle's `PaneHost --app-exit-state` ran on a scratch copy of `test-stories/lodge` outside the repository and exited 0. The build exited 0 and the panes loaded play, docs and testing. The Testing tab round trip ran, then Run printed "✓ The 1 line passes", and the log ends `app exit state: done`.
- **#657, fixed.**
  - `PaneHost/Shell/StoryIndex.cs` now decodes the IR into the generated `ComposeStoryIR`, through a new `StoryIndex.Decode`, and builds the index from its members. `NamingSummary` takes a `ComposeStoryIREntity`. A wire rename regenerates `SharpeeProtocol.cs`, and the reader then fails the build. An IR missing a required member yields no index; `an_ir_missing_a_member_the_projection_requires_yields_no_index` covers that on fernhill's real IR.
  - The IR's `format` is deliberately not gated, which is the generated type's own documented rule.
  - The world index is not in the generated protocol. A new `PaneHost/Shell/WorldIndexSchema.cs` gives the Avalonia head the Swift head's refusal: `WorldMapView.Load` refuses any schema but `world-index/4` before it changes the map, with the Swift wording. `WorldIndexSchemaTests` runs four cases on the analyzer's real lodge document: it passes, a changed schema and a missing schema are refused, and the constant equals the Swift one.
  - `StoryBuildReportTests` used to feed a hand-written IR shape, which stopped decoding. By David's ruling "a" (2026-11-29), it now composes a scratch story with one of each bucket through the real CLI. Chord requires `authors:`, so the no-authors case clears the authors of the real index instead.
- **#586, fixed.**
  - The new `PaneHost/Shell/TestingSessionStore.cs` ports the Swift `TestingSessionStore`: version 3, `{version, view}`, keyed by story id plus 8 hex digits of the project root's SHA-256. The file lives at `testing-sessions/<id>-<hash>.json` under the new `RepoPaths.ApplicationData`, the directory ShellState already used, which ShellState now reads from there too. A missing, corrupt or other-version file is discarded, and a failed write leaves the previous file in place.
  - `TestingSession.Build` puts the sidecar's view into the session as `view`. `ShellWindow` loads the store where it builds the session, and writes it from the testing pane's `state` posts. The surface needed no change.
  - `TestingSessionStoreTests` covers this in 22 cases. Ten of them cover `TestingSurfacePosts.ReadViewState`, the gate between a post and the disk write, which mutation-verification asked to move out of `ShellWindow`. A `state` post gives its snapshot. Every other post the page sends (`run`, `tree`, `lock`, `openSource`, `applyFix`, `forkBoot`), a non-object `state`, a non-object root and malformed JSON give null.
  - The real path took two `dotnet run --project PaneHost -- --app-exit-state` runs on a scratch copy of lodge. Run 1 wrote `~/Library/Application Support/ChordWriterAvalonia/testing-sessions/lodge-506930e0.json` (version 3, view keys `active, collapsed, dialogs, lastRun`). In run 2 the page's first post, at 0.856s and before Run was pressed, already carried `lastRun` with its baseline build: `{"state":{"active":"ldgmain1","dialogs":[],"collapsed":[],"lastRun":{"version":1,"baseline":{"build":"9fe983ab…`. The run-1 post had no `lastRun`.
  - Not covered by a unit test: ShellWindow's route from a post to the store. It needs a headless Avalonia harness, the same gap as Phase 4's post-to-document route. The two runs above are its evidence. Also unasserted: a late `state` post from the previous story's page, arriving after the panes reload for another story, would land in the new story's store.
- **Known gaps after mutation-verification, 2026-11-29.** No headless Avalonia harness exists, so nothing automated covers the two ShellWindow routes above. No automated test drives `package-avalonia.sh --no-sign`. The script's own `codesign --verify --deep --strict` stops on the regression that matters, and the dated run above is its evidence.
- **No IDE suite has a remaining failure.** Outside the IDE, the commit `89c70dd8b` named two known reds. One is devkit's `test-derived.test.ts`: 2 failures, #853. The other is story-loader's website-page tests, accepted red by David's 2026-11-28 ruling. `pnpm --filter '@sharpee/story-loader' test:ci` → `Tests  70 failed | 1673 passed | 1 skipped (1744)`: 68 in `docs-adr-327-spelling` and 2 in `docs-adr-362-folds-load`. Commits `89c70dd8b` and `653502e95` say "40". That number came from a `head -40` cutting a failure list short, and it is wrong. The same 70 is the unattributed "70 failed 1673 passed" run in session f11056's activity log at 08:55.

## Phase 6: after, and David's review

*2026-11-29, session 2d0adf, on `description-noun-lens` at `653502e95` (the two working-tree edits are docs only).*

**Phase 1's baseline, re-run once each:**

| Suite | Phase 1 (2026-11-28) | Phase 6 (2026-11-29) |
|---|---|---|
| SharpeeIDE scheme (pinned invocation) | `Executed 641 tests, with 1 failure (0 unexpected)` | `Executed 665 tests, with 7 tests skipped and 0 failures (0 unexpected) in 72.393 (72.539) seconds`, `** TEST SUCCEEDED **`. The 7 skips are the opt-in capture harness. |
| Testing surface vitest | `Tests  2 failed \| 278 passed (280)` | `Test Files  28 passed (28)`, `Tests  296 passed (296)` |
| PaneHost.Tests | `Failed: 8, Passed: 165, Total: 173` (variables unset) | `Passed!  - Failed: 0, Passed: 229, Skipped: 0, Total: 229` (the three `SHARPEE_IDE_*` variables set) |
| Capture harness | `Executed 7 tests, with 0 failures` | `Executed 7 tests, with 0 failures (0 unexpected) in 27.027 (27.030) seconds`, into `captures-phase6/` |
| Chord pin | 4.2.0 both | 4.2.0 both (`ChordVersionCheck.swift:106`, `version.ts:418`) |

**Captures.** `captures-phase6/` has the same seven stories. All 28 text dumps (`01-boot` to `04-stale-after-edit` × 7) are byte-identical to `captures-phase4/`, so what David is shown in Phase 4's PNGs is what the IDE shows today. fernhill's timings: boot 0.5 s, Run 1.8 s, F8 1.5 s, the same as Phase 1.

**Every ranked finding, after:**

| Finding | Rank | After | Where to see it |
|---|---|---|---|
| C-1 three names for one line | now | Fixed (Phase 3): one name per line, from branch-tester's `lineNamesOf`, in the tab and the CLI. | `captures-phase6/fernhill/02-run.png` |
| C-2 fork headings hide the tree | now | Fixed (Phase 3): `fork at turn 4 · 1 line` … `fork at turn 21 · 3 lines`, outlined, same-named siblings numbered. | fernhill `01-boot.txt` lines 7, 10, 25 |
| C-3 main chip shows the wrong command | now | Fixed (Phase 3): the main chip shows what the main line plays next. | orchard `01-boot.png` |
| C-4 Run column is five reports | now | Fixed (Phase 4, mock approved): verdict, one row per line, then folded Claims, Derived rules, Coverage, Lens. fernhill 850 lines → 54. | fernhill `02-run.txt` 394 (`✓ All 11 lines pass`), 432 (`8 of 8 held (seed 42)`), 435 (`37 pass · 26 skipped`), 438 (`endings 2/3 · rooms 13/13`) |
| C-5 lens fills the column | now | Fixed (Phase 4): the lens leads with findings to write; the rest is folded. The lens still runs on every Run (a separate platform discussion, not taken up). | scullery `02-run.txt` 62 (`3 to write`) |
| C-6 "Branch" means two things | now | Fixed (Phase 3): "Rule paths" in Coverage and Derived rules; `◌` became `SKIPPED`. | fernhill `02-run.txt` 435 |
| C-7 seven buttons on every card | now | Fixed (Phase 4, mock approved): only the selected card shows controls. fernhill's control rows 30 → 1. | any `01-boot.png` |
| C-8 player's end prompt | now | Fixed (Phase 3): `ended`, with the author's placeholder. | orchard `02-run.txt` 177 |
| C-9 pass/fail by colour only | now | Fixed (Phase 3): pills lead with `✓` `✗` `–` `?`. | orchard `02-run.txt` line 3 |
| T-1 `.story` won't open from Finder | now | Fixed (Phase 2) in both heads; David's T-2 check passed 2026-11-28. | `StoryDocumentTypeRealPathTests`, in today's 665 |
| T-2 in-app walk unfinished | now | Done by David's own check, 2026-11-28 ("a", all passed in both heads). | T-2 above |
| T-3 #782 claim hang | now | The bounded wait shipped in both heads (60 s, then named). The hang's cause stays open on #782 by David's ruling. | `LockStepTests`, `testALockStepThatNeverAnswersIsStoppedAndNamed` |
| T-4 #550 slow boot | not now | Closed as not reproduced. | — |
| T-5 #581 cancel-timeout flake | later | Did not recur in any Phase 2 to 6 scheme run. Still open, fixed on recurrence. | today's scheme run |
| S-1 lens pins red | settled by ruling 4 | Green: the scheme and vitest have no failures. | the table above |
| S-2 #809 | now | Fixed (Phase 5); closed. | `TestingSurfaceRealPathTests` |
| S-3 #662 | now | Fixed (Phase 5); closed. | `ChordLexerServiceRealPathTests`, `ProtocolRealPathTests` |
| S-4 #846 | now | Fixed (Phase 5); closed. Toolchain stage at `Sharpee 5.7.1 · Chord 4.2.0`. | PaneHost 229/0 above |

Also in by ruling "d" and closed: #702, #657, #586.

**Still open from this plan's work** (filed, not in any phase): #852 (lens false positives on fernhill's aka plurals, a `packages/` fix), #853 (devkit `test-derived.test.ts`, 2 failures), #854 (no headless Avalonia harness for ShellWindow's post routes), #855 (a late state post can land in the next story's sidecar).

**App boot** (David's go-ahead "a", 2026-11-29). Each head ran on a fresh scratch copy of `test-stories/lodge` in the session scratchpad, outside the repository (the author's path). No keystroke was sent to any window.
- **Avalonia head**, `SHARPEE_IDE_TOOLCHAIN=<stage>/toolchain dotnet run --project PaneHost -- --app-exit-state <scratch>/lodge/lodge.story` → exit 0. Log `logs/ide-stable-phase6-avalonia-boot-2.log`: `toolchain: …/stage/toolchain/bin/sharpee`; `after build: built=True`; testing round trip `boot replay posted 1 turn record(s)`, `type 'inventory' → typed`, `{"cards":22,"anchors":38}`; `tests: status=tests passed`; `map still holds 5 room(s)`; run column `✓ The 1 line passes` … `CLAIMS 8 of 8 held (seed 42)` … `DERIVED RULES 5 pass · 2 skipped` … `COVERAGE endings 1/1 · rooms 5/5` … `LENS 1 to wr…`; `app exit state: done`.
  - *Environment finding, mine:* the first run of the same command without `SHARPEE_IDE_TOOLCHAIN` also exited 0, but reported `toolchain: <none>` and `build: this build carries no toolchain, so it cannot run \`sharpee\``. With no build, the testing pane got no page (`ping DID NOT arrive`) and the run column was empty (`logs/ide-stable-phase6-avalonia-boot.log`). A `dotnet run` build has no bundled toolchain by design (`RepoPaths.ToolchainRoot`). The packaged bundle ships one, and Phase 5's #702 run used it.
- **Swift head**, `open -a "tools/ide/DerivedData/Build/Products/Debug/Chord Writer.app" <scratch>/lodge-swift/lodge.story` on a cold launch, with no other Chord Writer running. The window, captured alone (`screencapture -l`), is `captures-phase6/app-boot/swift-lodge-open.png`. It opened straight onto `lodge.story` in the editor, with no landing page and the project pane holding `lodge.claims.chord` and `lodge.story` (T-1's cold-launch path). The status bar reads `Chord Writer 1.4.0`. The Problems pane reads "sharpee not found — install the Sharpee CLI (or open a story inside a Sharpee checkout) to see problems". That is the environment fact Phase 1 recorded under T-2: outside a checkout, a debug build resolves no `sharpee` on any tier (workspace shim, login PATH, bundled), because it vendors no toolchain unless built with `SHARPEE_VENDOR_TOOLCHAIN=1`. So Build, Play and Testing were not walked in the app. The Swift head's build, play and testing paths with the real devkit CLI are today's scheme run (`TestingSurfaceRealPathTests`, inside the 665). The app was then quit by AppleScript `quit`, and `pgrep` found no Chord Writer process.

**David's approval, 2026-11-29: "a".** He was offered: "Approve it. I record your words and the date in `findings.md`, fill in Phase 6's Demonstrated line, close the phase and archive the plan. That releases the website, book and guide work, and the Chord Writer release (#653, #703, #762)." He chose that over pulling #852 to #855 into a new phase, or naming findings he still wants fixed. No finding reopens. #852, #853, #854 and #855 stay open as filed, outside this plan.

## The other open IDE issues

| Issue | Where it lands |
|---|---|
| #544 re-land play-to-write | A feature, not stability. Out unless you rank it in. |
| #586 Avalonia Testing-tab sidecar restore | Depends on question 1. |
| #653 Chord Writer 1.4.0 carries a pre-4.0 toolchain | Question 2. |
| #654 genai-api reaches no author | Docs. Out. |
| #657 Avalonia reads IR by hand-written key | Depends on question 1. |
| #679 value completion after `is a` | Editor. Small, out unless ranked. |
| #695 every Run walks every claim | Platform performance. At test-story and fernhill size the whole Run takes 0.4 to 1.8 s, so it isn't hurting yet. Out. |
| #702 Avalonia `--no-sign` bundle can't launch | Depends on question 1. |
| #703 vendor-toolchain.sh fails outside the workspace | Release tooling, tied to #653 (question 2). |
| #762 manual chapter 4's Chord Writer half | Waits on a Chord Writer release (question 2). |
| #841 persistent in-editor lens marks | A feature. Out. |
| #844 colouring of `of` | Editor. Small, out unless ranked. |
| #845 scenery generator emits a bare singular | Small IDE fix, tied to ADR-409. Out unless ranked. |

## Questions for David

1. **Which heads does "stable" cover?** Option (a) is the macOS app only. Option (b) is both: Avalonia's issues (#586, #657, #662, #702, #846) then come in, and every Swift host fix needs a PaneHost counterpart. ADR-351 (draft) puts the macOS app on a path to replacement.
2. **Does "stable" include shipping a Chord Writer build paired with the current toolchain (#653, #703, #762)?** Today the installed app can't build a current story.
3. **How should the in-app walk be finished?** (a) I run it while you're away from the machine. (b) You look at native menus and window chrome only, and I take the Testing tab from the harness.
4. Planned: **does the outgoing plan's lens step land before or after the Testing-tab fixes?** It touches the same `lens.ts` as C-5, and it owns S-1's red pins.

## Rankings and rulings

*(David's, with the date. Phase 1 closes when every finding above has one.)*

**Rulings, 2026-11-28** (David's words, then what they mean for the plan):
- Q1, "both": both heads are in scope. #586, #657, #662, #702 and #846 come in, and a Swift host fix names its PaneHost counterpart.
- Q2, "explain", then "this is not important until the IDEs are stable": no release in this plan. #653, #703 and #762 wait until David approves both heads as stable (Phase 5).
- Q3, "I will verify": David checks native menus and window chrome himself. The Testing tab is covered by the capture harness. Claude does not drive the desktop.
- Q4, "the missing examine descriptions is included": the examinable lens's missing-description findings ("No text") are in this plan's scope. The outgoing plan's lens step (the `singular-plural` kind, the card's edit and its red pins, S-1) lands as part of this plan's Testing-tab work. David confirmed this reading on 2026-11-28.

**Ranking, 2026-11-28.** David answered "agree" to Claude's recommended ranking:

| Rank | Findings |
|---|---|
| now | C-1, C-2, C-3, C-4, C-5, C-6, C-7, C-8, C-9; T-1, T-2 (David's own check), T-3; S-2, S-3, S-4 |
| later | T-5 (#581: watch for it, fix on recurrence) |
| not now | T-4 (#550: closed as not reproduced) |

Two of the "now" findings carry conditions:
- C-5 is a change to the tab: it surfaces the missing descriptions and folds the rest. Taking the lens off the default Run is a separate platform discussion.
- C-7 starts from a mock that David approves before any build.

S-1 is settled by ruling 4.
