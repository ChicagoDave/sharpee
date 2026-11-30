# Session Summary: 2026-11-28 - description-noun-lens (CST)

## Goals
- Execute ide-stable Phase 2: T-1 (#850, `.story` opens from Finder in both heads), T-3 (#782, Lock… cannot hang the Testing tab), and T-2 (a manual checklist for David).

## Phase Context
- **Plan**: docs/work/ide-stable/plan-20261128-ide-stable.md — make Chord Writer stable and the Testing tab clear.
- **Phase executed**: Phase 2 — "Stability: a story opens from Finder in both heads, and Lock… cannot hang the tab" (Medium)
- **Tool calls used**: 117 / 250
- **Phase outcome**: Partially completed — T-1 and T-3 deliverables are built and pinned in both heads; the Exit state also needs David's T-2 result, which is pending, so the phase stays CURRENT and was not flipped, and its `**Demonstrated**` line is still blank.

## Completed

### T-1 (#850): a `.story` opens from Finder, Open With and `open -a`
- Swift head: `project.yml` declares `CFBundleDocumentTypes` and `UTExportedTypeDeclarations` (`net.sharpee.chord-story`, extension `story`). `StoryTarget.openTarget(for:)` resolves a file to its project; `LaunchCoordinator` gains `begin(opening:)` (cold launch, replaces the landing page) and `open(_:)`; `AppDelegate.application(_:open:)` holds `pendingOpenURL` for a cold launch, and the opened story becomes the Build target and is shown in the editor. `loadProject(at:story:)` added; `currentRepoRoot`/`currentStoryURL` are now `private(set)`.
- Avalonia head: new `PaneHost/Shell/StoryOpenRequests.cs`, fed by `App.axaml.cs` from argv and the `IActivatableLifetime` File activation; `ShellWindow` opens a held request first and listens for later ones; `package-avalonia.sh` writes the same two plist keys.
- Tests: 3 `StoryTargetTests`, 3 `LaunchFlowTests`, new `StoryDocumentTypeRealPathTests` (4; reads the built plist and registers the debug bundle with `LSRegisterURL`, so Launch Services lists it for `.story`), new `PaneHost.Tests/StoryOpenRequestsTests` (5).

### T-3 (#782): bounded wait on Lock…
- Reproduction: the relighting chapter-38 snapshot (`tutorials/relighting/chord-v4.1.0`) now fails the load gate with 77 ADR-410 errors, so turn 104 cannot be tried; a scratch lodge copy with a `put` turn answered `claim` and `sharpee test` in about 1 s. Not reproduced; no claims-cone changes since 2026-11-16.
- Swift head: `TestingSurfaceViewController` gains `lockTimeout` (60 s), `armLockDeadline`, `lockTimedOutMessage` and `isLockRunning`. Avalonia head: new `PaneHost/Shell/LockStep.cs`, used by `ShellWindow.RunLockForSurfaceAsync`.
- Tests: `testALockStepThatNeverAnswersIsStoppedAndNamed` (Swift, stub node script, justified in the file; real-CLI lock path stays `testLockPostsSpawnTheRealClaimCommandAndHandBackItsObject`) and `PaneHost.Tests/LockStepTests` (4).
- David ruled "a": #782 stays open with the evidence (comment https://github.com/ChicagoDave/sharpee/issues/782#issuecomment-7249726860).

### T-2: checklist for David
- Written into `docs/work/ide-stable/findings.md` (Stability › T-2); his result is pending.

## Key Decisions

### 1. #782 stays open; the bounded wait is the deliverable
Cause tracing waits for whoever migrates the relighting snapshot under ADR-410 (David's ruling "a").

### 2. Avalonia `TryGetFeature` is non-generic in 12.1.2
The first PaneHost build failed with CS0308; the fix `TryGetFeature(typeof(IActivatableLifetime))` was rebuilt only after David said "yes" (no-auto-retry rule).

## Next Phase
- **Phase 2** stays CURRENT: record David's T-2 result in `findings.md`, write the `**Demonstrated**` line, then flip and advance.
- **Then Phase 3**: "Testing tab clarity: one name per line, an outline that shows the tree, and the small wording fixes" — Medium (250); entry state Phase 1 DONE.

## Open Items

### Short Term
- 850: Chord Writer cannot open a .story file from Finder, Open With, or open -a: no CFBundleDocumentTypes (fix built; stays open until David's T-2 Finder check — commented this write)
- 782: sharpee claim hangs at or after a line's first put, and a claim whose verbs list put hangs sharpee test

### Long Term
- 662: Chord Writer seams with no automated check: the Avalonia editor bridge, Avalonia packaging, and the C# protocol round trip (no test reads the Avalonia Info.plist — commented this write)
- 581: IDE: TestRunnerTests.testCancelTerminatesAndKeepsDeliveredLines timed out at 30s in a full-suite run under load (recurrence after the 30s bump) (watched; did not recur)

## Files Modified

**Swift head** (9 files):
- `tools/ide/project.yml` - document type and UTI declaration
- `tools/ide/SharpeeIDE/AppDelegate.swift` - `application(_:open:)`, cold-launch open
- `tools/ide/SharpeeIDE/Launch/LaunchCoordinator.swift` - `begin(opening:)`, `open(_:)`
- `tools/ide/SharpeeIDE/Workspace/StoryTarget.swift` - `openTarget(for:)`
- `tools/ide/SharpeeIDE/TestingSurface/TestingSurfaceViewController.swift` - lock deadline
- `tools/ide/SharpeeIDETests/StoryTargetTests.swift`, `LaunchFlowTests.swift`, `TestingSurfaceRealPathTests.swift` - new cases
- `tools/ide/SharpeeIDETests/StoryDocumentTypeRealPathTests.swift` - new

**Avalonia head** (7 files):
- `tools/ide/PaneHost/App.axaml.cs`, `PaneHost/Shell/ShellWindow.axaml.cs` - open-file and lock wiring
- `tools/ide/PaneHost/Shell/StoryOpenRequests.cs`, `PaneHost/Shell/LockStep.cs` - new
- `tools/ide/PaneHost.Tests/StoryOpenRequestsTests.cs`, `PaneHost.Tests/LockStepTests.cs` - new
- `tools/ide/package-avalonia.sh` - plist keys

**Docs** (1 file):
- `docs/work/ide-stable/findings.md` - T-1 After, T-2 checklist, T-3 reproduction/After/ruling, Phase 2 full-suite runs

## Notes

**Session duration**: ~0.5 hours (20:37–20:59 CST)

**Approach**: Both heads changed in step for each finding; each finding's before/after evidence is in `findings.md`. No `packages/` changes.

**Gaps**: no test reads the Avalonia Info.plist (#662); a real Finder double-click into either head is not automated (David's T-2 checklist, #850).

---

## Session Metadata

- **Session**: 568216
- **Status**: INCOMPLETE
- **Blocker**: Other: owner check — Phase 2's Exit state needs David's manual T-2 result (Finder/Open With/`open -a` in both heads, menus and chrome), which only he can run.
- **Blocker Category**: Other: awaiting the owner's manual check
- **Estimated Remaining**: ~0.5 hours across 1 session (record T-2, write Demonstrated, flip, advance)
- **Rollback Safety**: safe to revert
- **Commits**: none before this write — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261128-2037-description-noun-lens.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Phase 1 DONE with David's ranking in `findings.md`; xcodegen, xcodebuild, dotnet available.
- **Prerequisites discovered**: the relighting snapshot must be migrated to ADR-410 before #782's original repro can be retried.

## Architectural Decisions

- None this session (no ADR written or changed).

## Mutation Audit

- Files with state-changing logic modified: `AppDelegate.swift`, `LaunchCoordinator.swift`, `TestingSurfaceViewController.swift`, `StoryOpenRequests.cs`, `LockStep.cs`, `ShellWindow.axaml.cs`.
- Tests verify actual state mutations (not just events): YES (evidence: writer's own `xcodebuild test -scheme SharpeeIDE -only-testing:` StoryTargetTests, LaunchFlowTests, StoryDocumentTypeRealPathTests and the two lock tests → "Executed 29 tests, with 0 failures (0 unexpected) in 16.148 (16.160) seconds", `** TEST SUCCEEDED **`, 2026-11-29T02:58:55Z; `dotnet test PaneHost.Tests` → "Failed: 8, Passed: 174, Skipped: 0, Total: 182", 2026-11-29T02:58:30Z — both after the last code edit at 02:50:43Z)

## Test Coverage Delta

- Tests added: 20 (11 Swift, 9 C#).
- PaneHost.Tests passing before: 165 (8 env-gated failures) → after: 174 (same 8) (evidence: writer's run above, 2026-11-29T02:58:30Z).
- SharpeeIDE scheme before: 641 with 1 failure → after: 659, 7 skipped, 1 failure — the baseline scullery lens pin `testRealSculleryRunsWhetstoneCardSelectsThePhraseInTheEditor` (34 vs 35, Phase 4 owns it); the 7 skipped are `TestingSurfaceDiagnosisTests`, newly counted after `xcodegen generate` [reported by session, unverified — the full-scheme run has no event-log row; the 29 new-and-touched Swift cases are corroborated above].
- Known untested areas: Avalonia Info.plist contents; real Finder double-click into either head.

---

**Progressive update**: session completed 2026-11-28 20:59 — Phase 2 T-1 and T-3 built and pinned in both heads, T-2 checklist awaiting David; phase left CURRENT.

## Activity Log (auto-captured)
```
[02:38:18] BUILD: Build passed — grep -n "^## Phase 2\|^### Phase 2" docs/work/ide-stable/plan-20261128-ide-stabl
[02:39:46] EDIT: File edited — tools/ide/SharpeeIDE/Workspace/StoryTarget.swift
[02:39:46] EDIT: File edited — tools/ide/SharpeeIDE/Workspace/StoryTarget.swift
[02:39:50] EDIT: File edited — tools/ide/SharpeeIDE/Workspace/StoryTarget.swift
[02:40:03] EDIT: File edited — tools/ide/SharpeeIDE/Launch/LaunchCoordinator.swift
[02:40:03] EDIT: File edited — tools/ide/SharpeeIDE/Launch/LaunchCoordinator.swift
[02:40:03] EDIT: File edited — tools/ide/SharpeeIDE/Launch/LaunchCoordinator.swift
[02:40:25] EDIT: File edited — tools/ide/SharpeeIDE/AppDelegate.swift
[02:40:26] EDIT: File edited — tools/ide/SharpeeIDE/AppDelegate.swift
[02:40:26] EDIT: File edited — tools/ide/SharpeeIDE/AppDelegate.swift
[02:40:26] EDIT: File edited — tools/ide/SharpeeIDE/AppDelegate.swift
[02:40:39] EDIT: File edited — tools/ide/project.yml
[02:40:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/AppDelegate.swift
[02:40:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Launch/LaunchCoordinator.swift
[02:40:42] EDIT: File changed via Bash — tools/ide/SharpeeIDE/Workspace/StoryTarget.swift
[02:40:42] EDIT: File changed via Bash — tools/ide/project.yml
[02:41:44] EDIT: File written — tools/ide/PaneHost/Shell/StoryOpenRequests.cs
[02:41:50] EDIT: File edited — tools/ide/PaneHost/App.axaml.cs
[02:41:50] EDIT: File edited — tools/ide/PaneHost/App.axaml.cs
[02:42:03] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[02:42:03] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[02:42:03] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[02:42:04] EDIT: File changed via Bash — tools/ide/PaneHost/App.axaml.cs
[02:42:04] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[02:42:04] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/StoryOpenRequests.cs
[02:42:12] EDIT: File edited — tools/ide/package-avalonia.sh
[02:42:12] EDIT: File edited — tools/ide/project.yml
[02:42:16] EDIT: File changed via Bash — tools/ide/package-avalonia.sh
[02:42:57] EDIT: File edited — tools/ide/SharpeeIDETests/StoryTargetTests.swift
[02:42:57] EDIT: File edited — tools/ide/SharpeeIDETests/LaunchFlowTests.swift
[02:43:30] EDIT: File written — tools/ide/SharpeeIDETests/StoryDocumentTypeRealPathTests.swift
[02:43:50] EDIT: File written — tools/ide/PaneHost.Tests/StoryOpenRequestsTests.cs
[02:43:57] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/StoryOpenRequestsTests.cs
[02:43:57] EDIT: File changed via Bash — tools/ide/SharpeeIDETests/LaunchFlowTests.swift
[02:43:57] EDIT: File changed via Bash — tools/ide/SharpeeIDETests/StoryDocumentTypeRealPathTests.swift
[02:43:57] EDIT: File changed via Bash — tools/ide/SharpeeIDETests/StoryTargetTests.swift
[02:44:05] TEST: Tests ran (status unverified) — cd /Users/david/repos/sharpee/tools/ide && dotnet test PaneHost.Tests/PaneHost.T
[02:44:15] EDIT: File edited — tools/ide/PaneHost/App.axaml.cs
[02:46:04] TEST: Tests ran (status unverified) — dotnet test PaneHost.Tests/PaneHost.Tests.csproj --filter "FullyQualifiedName~St
[02:46:46] EDIT: File edited — docs/work/ide-stable/findings.md
[02:46:51] EDIT: File changed via Bash — docs/work/ide-stable/findings.md
[02:49:22] EDIT: File written — tools/ide/PaneHost/Shell/LockStep.cs
[02:49:22] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[02:49:26] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/LockStep.cs
[02:49:43] EDIT: File edited — tools/ide/SharpeeIDE/TestingSurface/TestingSurfaceViewController.swift
[02:49:43] EDIT: File edited — tools/ide/SharpeeIDE/TestingSurface/TestingSurfaceViewController.swift
[02:49:44] EDIT: File edited — tools/ide/SharpeeIDE/TestingSurface/TestingSurfaceViewController.swift
[02:49:44] EDIT: File edited — tools/ide/SharpeeIDE/TestingSurface/TestingSurfaceViewController.swift
[02:49:50] EDIT: File changed via Bash — tools/ide/SharpeeIDE/TestingSurface/TestingSurfaceViewController.swift
[02:50:15] EDIT: File edited — tools/ide/SharpeeIDETests/TestingSurfaceRealPathTests.swift
[02:50:15] EDIT: File written — tools/ide/PaneHost.Tests/LockStepTests.cs
[02:50:24] EDIT: File edited — tools/ide/PaneHost.Tests/LockStepTests.cs
[02:50:32] EDIT: File edited — tools/ide/PaneHost.Tests/LockStepTests.cs
[02:50:43] TEST: Tests ran (status unverified) — dotnet test PaneHost.Tests/PaneHost.Tests.csproj --filter "FullyQualifiedName~Lo
[02:50:43] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/LockStepTests.cs
[02:50:43] EDIT: File changed via Bash — tools/ide/SharpeeIDETests/TestingSurfaceRealPathTests.swift
[02:51:17] EDIT: File edited — docs/work/ide-stable/findings.md
[02:51:18] EDIT: File edited — docs/work/ide-stable/findings.md
[02:51:26] TEST: Tests ran (status unverified) — dotnet test PaneHost.Tests/PaneHost.Tests.csproj 2>&1 | grep -E "^\s+Failed [A-Z
[02:53:16] EDIT: File edited — docs/work/ide-stable/findings.md
[02:55:11] EDIT: File edited — docs/work/ide-stable/findings.md
[02:58:30] TEST: Tests ran (status unverified) — cd /Users/david/repos/sharpee/tools/ide && dotnet test PaneHost.Tests/PaneHost.T
[02:59:49] EDIT: File written — docs/context/session-20261128-2037-description-noun-lens.md
[02:59:56] EDIT: File changed via Bash — docs/context/session-20261128-2037-description-noun-lens.md
[03:01:01] TEST: Tests failed — 2 failed 212 passed 70 failed 1673 passed
```
