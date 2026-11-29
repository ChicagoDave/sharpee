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

## Stability

**T-1. A `.story` file can't be opened from Finder or with "Open With".** `open -a "…/Chord Writer.app" orchard.story` showed: "The document "orchard.story" could not be opened. Chord Writer cannot open files of this type." The built app's Info.plist has no `CFBundleDocumentTypes` (`PlistBuddy -c 'Print :CFBundleDocumentTypes'` gives "Does Not Exist"), and `project.yml` declares none. File › Open Project… is the only way in. *Size: S.*

**T-2. The in-app walk wasn't finished.** I launched the debug build (it reads "Chord Writer 1.4.0" and restored the last project, UPPS) on a scratch orchard copy outside the repo. I drove it with System Events keystrokes, which went to the window you were using. I stopped and terminated the debug app. Two things I could see:
- Outside the repo, the debug build resolves no `sharpee`: no workspace shim, none on the login PATH, and no vendored toolchain unless `SHARPEE_VENDOR_TOOLCHAIN=1`. That is the environment, not a defect.
- The installed `/Applications/Chord Writer.app` carries a pre-4.0 toolchain (#653), so it can't build any current story.

Question 3 below asks how to finish this.

**T-3. #782: `sharpee claim` hangs at or after a line's first `put`.** The Testing tab's Lock… gesture spawns `sharpee claim`, so a hang there leaves the tab waiting. I didn't reproduce it this session. *Size: M; cause not traced.*

**T-4. #550 (slow boot on secret-letter)** doesn't reproduce on any story that compiles today. Fernhill boots in 0.5 s and runs in 1.8 s. secret-letter doesn't compile under 4.2.0 (#847). My recommendation is to close #550 as not reproduced, or keep it until a large tree exists again.

**T-5. #581 (TestRunnerTests cancel timeout under load)** didn't recur in this baseline. It stays open as a known flake.

## Suite health

- **S-1.** The scheme's one failure and vitest's two are lens pins owned by the outgoing plan's lens step. They get fixed there, not here.
- **S-2. #809:** the opening card's State… and Event… pickers, and `addOpeningCard`'s append branch, have no test.
- **S-3. #662:** the Avalonia editor bridge, Avalonia packaging and the C# protocol round trip have no automated check. This depends on question 1.
- **S-4. #846:** PaneHost's out-of-repo capability fixture is still at Chord 4.1.0. This depends on question 1.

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
