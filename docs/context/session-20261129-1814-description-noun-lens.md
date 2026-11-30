# Session Summary: 2026-11-29 - description-noun-lens (CST)

## Goals
- Complete avalonia-feature-complete Phase 3: port the macOS head's World ▸ Incomplete view and its fix workflow to the Avalonia head (parity row 53).
- Fix the two macOS-head defects the port surfaced (#845, #857) in both heads, on David's "Proceed".

## Phase Context
- **Plan**: avalonia-feature-complete — bring the Avalonia head (PaneHost) to parity with the macOS head (`docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md`).
- **Phase executed**: Phase 3 — "World tab: the Incomplete view and its fix workflow (parity row 53)" (Large).
- **Tool calls used**: 170 / 400
- **Phase outcome**: Completed under budget; the session flipped Phase 3 DONE and advanced Phase 4 to CURRENT, and `checkpoint-due.sh` said "not due".
- **Out-of-scope changes**:
  - `out of scope: docs/work/avalonia-feature-complete/parity.md`
  - `out of scope: tools/ide/PaneHost/README.md`

## Completed

### Phase 3 — the Incomplete view in PaneHost
- `Shell/WorldIndexDocument.cs` types the Incomplete half of the `sharpee world-index` document; `Shell/WorldIgnoreStore.cs` reads and writes `<story>.world-ignore.json` byte-identical to Swift's `JSONEncoder` output (ADR-321 D22).
- `Shell/WorldPhraseLocator.cs` and `Shell/WorldSourceEdit.cs` port the locator and the source edits: aka on the `create` line (ADR-410), scenery next to its host (D24), the opening description, and `DeclarationFix`.
- `Shell/WorldCandidates.cs` builds rows, role bands (D21), offers, and `WorldCandidateSession` for the "finished?" check (D25); `Shell/WorldIncompleteView.cs` is the control.
- `Shell/ShellWindow.Incomplete.cs` is the window partial: load, apply offers, #845's declaration fix through compose, reveal, and the `--app-exit-state` Incomplete probe.
- `ShellWindow.axaml` replaces the stub; `ShellWindow.axaml.cs` wires it, makes `LoadWorldViews` internal, sets the Incomplete tab count to the three prose classes, and calls the probe.
- `PaneHost/README.md` records the NLTagger difference (ruling (d)); `parity.md` marks row 53 built with its test mapping.
- The macOS `WorldPhraseLocatorTests`, `WorldSourceEditTests` and `WorldIndexTests` are ported, and `WorldIncompleteRealPathTests.cs` drives the real vendored toolchain's compose and world-index on scratch copies of `test-stories/lodge` and `test-stories/scullery`, with headless-window cases.

### #845 and #857 — fixed in both heads (open; the main session closes them after the commit)
- #857 (`WorldSourceEdit.swift`): an `atEnd` helper; a host that is the last block takes the declaration at the end instead of past the text.
- #857 (`WorldFindingTable.swift`): a declared-awaiting-description card sets `targetName = phrase ?? targetName`, so its Write the description button works.
- #845 (`WorldSourceEdit.swift`, `MainWindow.swift`): new static `declarationFix(in:for:inFile:)`. `MainSplitViewController.applyWorldOffer` guards `replaceText`, and after `defineScenery` it sets `pendingDeclaration` and calls `composeNow`. `takeDeclarationFix(from:)` then applies compose's in-block fix while the buffer is unchanged.
- C# mirrors the #845 fix: `WorldSourceEdit.DeclarationFix` is used by `TakeDeclarationFixAsync`.
- New tests:
  - `WorldSourceEditTests.swift`: `testAHostThatIsTheLastBlockTakesTheDeclarationAtTheEnd`, `testTheDeclarationTakesOnlyTheFixInsideItsOwnBlock`, and a targetName assertion in `testDefiningSceneryTurnsTheCardIntoADescriptionCard`.
  - `DiagnosticFixTests.swift`: `testADeclarationOnAnUnsafeEndingTakesTheLanguagesFormAndOnlyThatFix`, through real compose.
  - PaneHost.Tests: `WorldSourceEditTests.the_declaration_takes_only_the_fix_inside_its_own_block`.

## Key Decisions

### 1. No NLTagger port (David's Q3 ruling (d))
The view lists the world-index document's candidates, which already carry ADR-407's portable tagger. All three role bands are ported because they come from the document's role table, not from `NLTagger`.

### 2. Port fixes beyond Swift, then back-ported
When the host is the last block, the declaration is appended at the end. A declared card's `TargetName` is the phrase. The port found both as macOS defects (filed #857), and both heads now share the behaviour.

## Next Phase
- **Phase 4**: "Missing surfaces: Game Errors, Diagnosis, Publish, the Play header, header edits, IFID, imports and Build Settings (parity rows 30, 38, 40, 42 to 46, 48)". It ports the macOS head's Game Errors and Diagnosis, Publish, the eight right-panel tabs, the Play header, undoable header edits, IFID, imports and the Build Settings sheet, with their tests.
- **Tier**: Large (400 tool-call budget)
- **Entry state**: Phases 1 to 3 are DONE, and Phase 4 reads `CURRENT (since 2026-11-29)` in the plan.

## Open Items

### Short Term
- None filed this session. #845 and #857 are fixed, and the main session closes them after the commit.

### Long Term
- 531: ADR-321 D6a (suppression is source, not sidecar) is contradicted by its own D22 (world-ignore.json), with no note beside D6a. The port follows D22, as the plan directs, and D6a is to be amended afterwards.

## Files Modified

**PaneHost (Avalonia head)** (10 files):
- `tools/ide/PaneHost/Shell/WorldIndexDocument.cs`, `WorldIgnoreStore.cs`, `WorldPhraseLocator.cs`, `WorldSourceEdit.cs`, `WorldCandidates.cs`, `WorldIncompleteView.cs`, `ShellWindow.Incomplete.cs` (new)
- `tools/ide/PaneHost/Shell/ShellWindow.axaml`, `ShellWindow.axaml.cs`: stub replaced, wiring, tab count, probe
- `tools/ide/PaneHost/README.md`: NLTagger difference section

**PaneHost.Tests** (3 files):
- `tools/ide/PaneHost.Tests/WorldSourceEditTests.cs`, `WorldPhraseLocatorTests.cs`, `WorldIncompleteRealPathTests.cs` (new)

**macOS head** (5 files):
- `tools/ide/SharpeeIDE/World/WorldSourceEdit.swift`, `World/WorldFindingTable.swift`, `MainWindow.swift`: #857 and #845
- `tools/ide/SharpeeIDETests/WorldSourceEditTests.swift`, `DiagnosticFixTests.swift`: new cases

**Plan** (2 files):
- `docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md`: Phase 3 Demonstrated and DONE, Phase 4 CURRENT
- `docs/work/avalonia-feature-complete/parity.md`: row 53 built

## Notes

**Session duration**: ~4 hours (18:14 to 22:14 CST).

**Approach**: Phase 3 was a straight port from the Swift sources with real-path tests on scratch test-story copies. The fixes the port surfaced went back into Swift after David's "Proceed".

- The first full SharpeeIDE scheme run (668 total, 659 passed, 2 failed, 7 skipped) failed only because David closed the IDE test host mid-run: both failures read "The test runner exited with code 0 before finishing running tests". The host was stuck on Open Story. It was rerun at David's request ("c"). The host sitting on Open Story during a full scheme run is worth watching and was deliberately not filed.
- lang-en-us suggests "rooves" as roof's plural. This is noted in the #845 comment and not filed.
- Behavior Statements and an Integration Reality Statement were produced in conversation. Rule 15's mutation check did not fire, because no changed function name matches the side-effect signal.
- `docs/context/session-20261129-1735-description-noun-lens.md` was dirty at session start (the previous session's Activity Log). It is not this session's change.

---

## Session Metadata

- **Session**: 48017b
- **Status**: COMPLETE (unverified: Phase 3's two `--app-exit-state` launches on scratch lodge — counts equal, fix and declare gate-clean, dismissal survives relaunch, reveal — have no event row)
- **Blocker** (if any): N/A
- **Blocker Category**: N/A
- **Estimated Remaining** (if incomplete): N/A
- **Rollback Safety**: safe to revert
- **Commits**: none before this write. This write is staged by the next commit (rule 18), and its hash is in `git log -- docs/context/session-20261129-1814-description-noun-lens.md`.

## Dependency/Prerequisite Check

- **Prerequisites met**: the vendored toolchain at `SHARPEE_IDE_TOOLCHAIN`, the capability fixture variables, and `test-stories/lodge` and `test-stories/scullery` for the scratch copies.
- **Prerequisites discovered**: None.

## Architectural Decisions

- ADR-321 D21 to D26 applied as the macOS head ships them; D22's sidecar is followed over D6a's stale line (#531).
- ADR-410's aka-on-create-line form for `create` lines; ADR-407's portable tagger, through the world-index document, in place of `NLTagger` (Q3 ruling (d)).

## Mutation Audit

- Files with state-changing logic modified: `WorldSourceEdit.cs`/`.swift` (source text edits), `WorldIgnoreStore.cs` (writes `world-ignore.json`), `ShellWindow.Incomplete.cs` and `MainWindow.swift` (apply offers and declaration fixes to the buffer).
- Tests verify actual state mutations (not just events): YES. The evidence is the summary writer's run of `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj`, which read `Passed!  - Failed: 0, Passed: 312, Skipped: 0, Total: 312` at 2026-11-30T04:14:35Z. That run covers the edited text, the written ignore file and the real-path recompile cases.
- Gap: `MainSplitViewController`'s #845 window glue (`pendingDeclaration`, `takeDeclarationFix(from:)`) has no Swift test, because the class is private. `declarationFix(in:for:inFile:)`, which the glue calls, is tested.

## Test Coverage Delta

- Tests added: 43 PaneHost.Tests cases (269 at session start, 312 now), plus 3 Swift test methods and one assertion.
- PaneHost.Tests went from 269 passing to 312. The evidence is the summary writer's own run with the three real-path variables, on code last edited at 2026-11-29T21:31 CST: `Passed!  - Failed: 0, Passed: 312, Skipped: 0, Total: 312`, finished 2026-11-30T04:14:35Z. The 269 baseline is [reported by session, unverified].
- SharpeeIDE full scheme: `xcrun xcresulttool get test-results summary` on `tools/ide/DerivedData/Logs/Test/Test-SharpeeIDE-2026.11.29_22-11-49--0600.xcresult` reads result Passed, 661 passed, 0 failed, 7 skipped. It started at 2026-11-30T04:11:49Z, after the last Swift edit at 2026-11-29T21:31 CST.
- Known untested areas: the macOS `MainSplitViewController` #845 glue (see Mutation Audit).

---

**Progressive update**: session completed 2026-11-29 22:13 — Phase 3 (Incomplete view port) DONE, #845 and #857 fixed in both heads, test counts corroborated by the writer's own PaneHost.Tests run and the full-scheme xcresult.

## Activity Log (auto-captured)
```
[00:15:21] BUILD: Build passed — grep -n -B2 -A6 "CURRENT" docs/work/avalonia-feature-complete/plan-20261129-aval
[00:19:49] EDIT: File written — tools/ide/PaneHost/Shell/WorldIndexDocument.cs
[00:20:14] EDIT: File written — tools/ide/PaneHost/Shell/WorldIgnoreStore.cs
[00:20:27] EDIT: File written — tools/ide/PaneHost/Shell/WorldPhraseLocator.cs
[00:20:59] EDIT: File written — tools/ide/PaneHost/Shell/WorldSourceEdit.cs
[00:21:12] EDIT: File edited — tools/ide/PaneHost/Shell/WorldSourceEdit.cs
[00:22:15] EDIT: File written — tools/ide/PaneHost/Shell/WorldCandidates.cs
[00:22:33] EDIT: File edited — tools/ide/PaneHost/Shell/WorldCandidates.cs
[00:23:22] EDIT: File written — tools/ide/PaneHost/Shell/WorldIncompleteView.cs
[00:23:44] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/WorldCandidates.cs
[00:23:44] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/WorldIgnoreStore.cs
[00:23:44] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/WorldIncompleteView.cs
[00:23:44] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/WorldIndexDocument.cs
[00:23:44] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/WorldPhraseLocator.cs
[00:23:44] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/WorldSourceEdit.cs
[00:24:00] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml
[00:24:00] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml
[00:24:01] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[00:24:01] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[00:24:01] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[00:24:29] EDIT: File written — tools/ide/PaneHost/Shell/ShellWindow.Incomplete.cs
[00:24:38] BUILD: Build passed — cd /Users/david/repos/sharpee && DOTNET_ROOT=/opt/homebrew/Cellar/dotnet/10.0.30
[00:24:38] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/ShellWindow.Incomplete.cs
[00:24:38] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/ShellWindow.axaml
[00:24:38] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[00:25:41] EDIT: File written — tools/ide/PaneHost.Tests/WorldSourceEditTests.cs
[00:25:41] EDIT: File written — tools/ide/PaneHost.Tests/WorldPhraseLocatorTests.cs
[00:25:51] EDIT: File edited — tools/ide/PaneHost.Tests/WorldPhraseLocatorTests.cs
[00:25:55] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/WorldPhraseLocatorTests.cs
[00:25:55] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/WorldSourceEditTests.cs
[00:26:29] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[00:27:36] EDIT: File written — tools/ide/PaneHost.Tests/WorldIncompleteRealPathTests.cs
[00:27:47] EDIT: File edited — tools/ide/PaneHost/Shell/WorldIncompleteView.cs
[00:27:58] EDIT: File edited — tools/ide/PaneHost.Tests/WorldIncompleteRealPathTests.cs
[00:27:59] EDIT: File edited — tools/ide/PaneHost.Tests/WorldIncompleteRealPathTests.cs
[00:27:59] EDIT: File edited — tools/ide/PaneHost.Tests/WorldIncompleteRealPathTests.cs
[00:27:59] EDIT: File edited — tools/ide/PaneHost.Tests/WorldIncompleteRealPathTests.cs
[00:27:59] EDIT: File edited — tools/ide/PaneHost.Tests/WorldIncompleteRealPathTests.cs
[00:28:16] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/WorldIncompleteRealPathTests.cs
[00:28:25] EDIT: File edited — tools/ide/PaneHost.Tests/WorldIncompleteRealPathTests.cs
[00:28:48] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[00:29:07] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.Incomplete.cs
[00:29:29] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.Incomplete.cs
[00:29:29] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.Incomplete.cs
[00:29:29] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.Incomplete.cs
[00:29:29] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.Incomplete.cs
[00:29:46] EDIT: File edited — tools/ide/PaneHost/README.md
[00:30:06] EDIT: File changed via Bash — tools/ide/PaneHost/README.md
[00:32:03] EDIT: File edited — tools/ide/PaneHost/Shell/WorldIncompleteView.cs
[00:32:03] EDIT: File edited — tools/ide/PaneHost/Shell/WorldIncompleteView.cs
[00:32:03] EDIT: File edited — tools/ide/PaneHost/Shell/WorldIncompleteView.cs
[00:32:04] EDIT: File edited — tools/ide/PaneHost/Shell/WorldIncompleteView.cs
[00:32:04] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.Incomplete.cs
[00:33:44] EDIT: File edited — docs/work/avalonia-feature-complete/parity.md
[00:33:44] EDIT: File edited — docs/work/avalonia-feature-complete/parity.md
[00:33:45] EDIT: File edited — docs/work/avalonia-feature-complete/parity.md
[00:33:49] EDIT: File edited — docs/work/avalonia-feature-complete/parity.md
[00:34:02] EDIT: File edited — docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md
[00:34:09] EDIT: File changed via Bash — docs/work/avalonia-feature-complete/parity.md
[00:34:10] EDIT: File changed via Bash — docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md
[03:30:17] EDIT: File edited — tools/ide/SharpeeIDE/World/WorldSourceEdit.swift
[03:30:17] EDIT: File edited — tools/ide/SharpeeIDE/World/WorldSourceEdit.swift
[03:30:17] EDIT: File edited — tools/ide/SharpeeIDE/World/WorldFindingTable.swift
[03:30:30] EDIT: File edited — tools/ide/SharpeeIDE/MainWindow.swift
[03:30:30] EDIT: File edited — tools/ide/SharpeeIDE/MainWindow.swift
[03:30:42] EDIT: File edited — tools/ide/PaneHost/Shell/WorldSourceEdit.cs
[03:30:43] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.Incomplete.cs
[03:30:43] EDIT: File edited — tools/ide/PaneHost/Shell/WorldSourceEdit.cs
[03:30:59] EDIT: File edited — tools/ide/SharpeeIDETests/WorldSourceEditTests.swift
[03:30:59] EDIT: File edited — tools/ide/SharpeeIDETests/WorldSourceEditTests.swift
[03:31:10] EDIT: File edited — tools/ide/SharpeeIDETests/WorldSourceEditTests.swift
[03:31:24] EDIT: File edited — tools/ide/SharpeeIDETests/DiagnosticFixTests.swift
[03:31:24] EDIT: File edited — tools/ide/PaneHost.Tests/WorldSourceEditTests.cs
[03:31:32] EDIT: File changed via Bash — tools/ide/SharpeeIDE/MainWindow.swift
[03:31:32] EDIT: File changed via Bash — tools/ide/SharpeeIDE/World/WorldFindingTable.swift
[03:31:32] EDIT: File changed via Bash — tools/ide/SharpeeIDE/World/WorldSourceEdit.swift
[03:31:32] EDIT: File changed via Bash — tools/ide/SharpeeIDETests/DiagnosticFixTests.swift
[03:31:32] EDIT: File changed via Bash — tools/ide/SharpeeIDETests/WorldSourceEditTests.swift
[04:15:05] EDIT: File edited — docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md
[04:15:42] EDIT: File written — docs/context/session-20261129-1814-description-noun-lens.md
[04:15:50] EDIT: File changed via Bash — docs/context/session-20261129-1814-description-noun-lens.md
[04:17:01] TEST: Tests failed — 7 passed 70 passed
```
