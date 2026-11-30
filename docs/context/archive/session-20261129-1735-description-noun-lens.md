# Session Summary: 2026-11-29 - description-noun-lens (CST)

## Goals
- Finish avalonia-feature-complete Phase 2: a headless test harness for ShellWindow's pane-post routes, closing #854, #855 and #484.
- Act on #498 (parity R2): list the spike-era probes the harness replaces, get David's ruling, and carry it out.

## Phase Context
- **Plan**: avalonia-feature-complete (`docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md`) — bring the Avalonia head to feature parity with the macOS head on macOS and Windows.
- **Phase executed**: Phase 2 — "Test harness: ShellWindow's pane-post routes under headless Avalonia (#854, #855, #484)" (Medium)
- **Tool calls used**: 158 (state file, session-wide) / 250
- **Phase outcome**: Completed under budget; the session flipped Phase 2 DONE and advanced Phase 3 to CURRENT (since 2026-11-29), and `checkpoint-due.sh` said `not due`; this writer marked Phase 2's Demonstrated line `[reported by session, unverified]` (the event log's only test row is "Tests ran (status unverified)" at 2026-11-29T23:38:01Z, before the last source edits; the real-path runs have no row).
- **Out-of-scope changes**: the Phase 2 flip printed `out of scope:` for `tools/ide/PaneHost.Tests/HeadlessShell.cs`, `tools/ide/PaneHost.Tests/PaneDoorTests.cs`, `tools/ide/PaneHost.Tests/PaneServerTests.cs`, `tools/ide/PaneHost.Tests/ShellStateTests.cs`, `tools/ide/PaneHost.Tests/TestingSessionStoreTests.cs` (relayed by the main session as a list, not as the script's verbatim lines).

## Completed

### Session resume
- The Mac rebooted during a context pause; David said "skip the audit". The previous session (`session-20261129-0554-description-noun-lens.md`) left Phase 2 work uncommitted, so the working tree carried it in; that file's only change this session is its auto-captured activity log.

### Headless harness (#854, #484)
- Base `Avalonia.Headless` 12.1.2 with a hand-written xUnit 2 session in `tools/ide/PaneHost.Tests/HeadlessShell.cs` (David's ruling (a): no move to xUnit v3), and a `RecordingPaneDoor` as scaffolding.
- ShellWindow constructs headless with its `NativeWebView`s, so the routes stayed in ShellWindow: an internal constructor taking the door, application data and a run-startup flag is the seam, and several route methods became `internal`.
- `tools/ide/PaneHost.Tests/ShellWindowRouteTests.cs` (new): 27 `[Fact]`/`[Theory]` methods, 31 cases with theory rows — post-to-document tree write, state post-to-store, the lens finding's editor selection, save, open, build (a failed build does not re-serve), pane switch, the `_running` guard, compose clean/buffer, run tests, and turnEvents.
- `ShellStateTests` moved into the serial `AppStateCollection`; `TestingSessionStoreTests` header updated.

### Late state post across stories (#855)
- `PaneServer.LoadId` (one per server) is stamped by the host shim on every post `{handler, body, load}` and on `window.__sharpeeShim.load`; `LoopbackPaneDoor.ReadEnvelope` reads it; `NavigateAsync` moved into the door (`IPaneDoor`).
- ShellWindow keeps a `TestingLoad` (load id, story, sidecar store), refuses testing-pane posts from a non-current or missing load (logged and recorded in `_refusedTestingLoads`), routes state/tree posts to the load's own story, and requires that story to be the editor's for run/reveal/fix/lock.
- Load-stamp cases added to `PaneServerTests.cs` and `PaneDoorTests.cs`.
- macOS head checked, no race: `loadProject` calls `closeTestingSurface()` (`tools/ide/SharpeeIDE/MainWindow.swift:1094`) and the message proxy is weak (`TestingSurfaceViewController.swift:270`).

### Real path: `--app-exit-state <lodge> --then <scullery>`
- New `--then` step `RunSecondStoryAsync` arms a `pagehide` post on lodge's page, then opens scullery; the first design (polling) missed a ~120 ms window and was replaced.
- Log: lodge's load refused, `scullery sidecar: present, holds the late post=False`, `tests: status=tests passed` [reported by session, unverified: no event row].

### #498 probe removal (David ruled (a): remove all)
- Removed `ProbeDrawingModelAsync`, `ProbeLiveFlipAsync`, `ProbeReportedDefectsAsync`, `SamplePixel`, `Surfaces`, the `--shell-probe` and `--pane-exit-state` flags, and the driveFreshBoot samplers in `MeasureBranchVisitAsync`; `git rm` of `tools/ide/PaneHost/MainWindow.axaml(.cs)` and `tools/ide/PaneHost/Editor/EditorWindow.axaml(.cs)` (deletion David-confirmed); `App` always opens ShellWindow.
- The probe's two reported-defect checks (rail glyph contrast in both palettes; project column collapse to 0 and reopen at width) ported to headless cases; `ProjectPaneLayoutTests`/`StoryOpenRequestsTests` adjusted.
- Ruling recorded in the plan's Phase 2 and in `parity.md`'s R2 row.

### Issues
- #854, #855, #484 and #498 closed by the main session with evidence comments.
- 856 filed by this writer (vacuous D4 measurement on lodge); #496 commented that its diagnostic samplers were removed.

## Key Decisions

### 1. Routes stay in ShellWindow behind an internal test constructor
`NativeWebView` constructs under headless Avalonia, so the plan's fallback (moving routes into a separate class) was not needed; the door/application-data/run-startup constructor is the seam later phases pin routes through.

### 2. Testing-pane posts are owned by the load that served the page
A post is accepted only when its stamped load id matches the current `TestingLoad`, and it writes only to that load's story, which closes #855 without depending on navigation timing.

### 3. Spike-era probes removed (David, #498 ruling (a))
The headless harness owns host-side route checks; `--app-exit-state` keeps `RunPaneExitStateAsync`, `ReportMenu`, `Frames` and the D4 measurement; the boot dropped from 17.3 s to 9.3 s [reported by session, unverified].

## Next Phase
- **Phase 3**: "World tab: the Incomplete view and its fix workflow (parity row 53)" — port the macOS Incomplete surface (role bands as tabs, world-ignore.json dismissals, cards with fixes, `create` lines in ADR-410 form, the "finished?" check, Undescribed) onto the world-index document, without the `NLTagger` refinement, carrying #845's fix and porting the three World test files.
- **Tier**: Large (400 tool-call budget)
- **Entry state**: Phase 2 DONE (true); the headless harness is available to pin the Incomplete routes.

## Open Items

### Short Term
- 856: PaneHost --app-exit-state: the ADR-353 D4 branch-visit measurement exercises nothing on lodge (no fork points)
- 845: SharpeeIDE scenery generator emits a bare singular, so a phrase with an unsafe ending is refused
- 531: ADR-321 D6a (suppression is source, not sidecar) is contradicted by its own D22 (world-ignore.json), with no note beside D6a

### Long Term
- 496: driveFreshBoot fails on every branch visit — 'no boot look in 15s', deterministic

## Files Modified

**Avalonia host source** (6 files, 2 pairs deleted):
- `tools/ide/PaneHost/Shell/ShellWindow.axaml.cs` - test seam, `TestingLoad` gate, `--then` step, probe removal
- `tools/ide/PaneHost/Hosting/PaneServer.cs` - `LoadId` and its shim stamp
- `tools/ide/PaneHost/Hosting/IPaneDoor.cs`, `LoopbackPaneDoor.cs` - envelope load id, `NavigateAsync`
- `tools/ide/PaneHost/App.axaml.cs` - always opens ShellWindow
- `tools/ide/PaneHost/MainWindow.axaml(.cs)`, `tools/ide/PaneHost/Editor/EditorWindow.axaml(.cs)` - deleted

**Tests** (9 files):
- `tools/ide/PaneHost.Tests/HeadlessShell.cs` (new) - headless session and `RecordingPaneDoor`
- `tools/ide/PaneHost.Tests/ShellWindowRouteTests.cs` (new) - route cases
- `tools/ide/PaneHost.Tests/PaneServerTests.cs`, `PaneDoorTests.cs` - load-stamp cases
- `tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` - `Avalonia.Headless` 12.1.2
- `tools/ide/PaneHost.Tests/ShellStateTests.cs`, `TestingSessionStoreTests.cs`, `ProjectPaneLayoutTests.cs`, `StoryOpenRequestsTests.cs` - collection, header, removal fallout

**Plan docs** (2 files):
- `docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md` - Phase 2 rulings, Demonstrated, DONE; Phase 3 CURRENT
- `docs/work/avalonia-feature-complete/parity.md` - R2 row ruling

## Notes

**Session duration**: ~35 minutes (17:35 to 18:10 CST), finishing Phase 2 work an earlier session left uncommitted.

**Approach**: Behavior Statements and an Integration Reality Statement in conversation; `mutation-verification` raised four warnings (open-window gap untested, turnEvents untested, a YELLOW stamp assertion, the real-path step only logging) and all four were fixed before the final run.

Phase 2's Demonstrated line quotes the 266-pass run and 28 route cases; the session's final run after #498 reports 269, recorded in the Phase 2 deliverable.

---

## Session Metadata

- **Session**: e0c260
- **Status**: COMPLETE (unverified: the 269-pass PaneHost.Tests run and both `--app-exit-state … --then` real-path runs — no event row after the last edits)
- **Blocker**: N/A
- **Blocker Category**: N/A
- **Estimated Remaining**: N/A
- **Rollback Safety**: safe to revert
- **Commits**: none before this write — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261129-1735-description-noun-lens.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: `Avalonia.Headless` 12.1.2 at the pinned Avalonia line, compatible with xUnit 2.9.3; the scratch lodge and scullery copies; the PaneHost.Tests environment variables.
- **Prerequisites discovered**: a test story with a fork point, for the D4 measurement to mean anything (856).

## Architectural Decisions

- None this session (no ADR written); David's rulings on the headless package and on #498 are recorded in the plan.
- Pattern applied: a recording pane door as scaffolding, backed by the `--app-exit-state` real-path boot (rule 13a).

## Mutation Audit

- Files with state-changing logic modified: `ShellWindow.axaml.cs`, `PaneServer.cs`, `LoopbackPaneDoor.cs`, `App.axaml.cs`.
- Tests verify actual state mutations (not just events): YES [reported by session, unverified] — route cases assert on the written tree document, the sidecar store, the editor selection and `_refusedTestingLoads`.

## Test Coverage Delta

- Tests added: ~40 (route cases, load-stamp cases, the two ported reported-defect checks).
- Tests passing before: 229 (Phase 1 baseline) → after: 269 (`Passed! - Failed: 0, Passed: 269, Total: 269`) [reported by session, unverified].
- Known untested areas: the web-side probes the harness cannot reach (no web engine headless); the D4 branch visit on a forked tree (856, #496).

---

**Progressive update**: session completed 2026-11-29 18:10 — Phase 2 harness, #855 load gate and #498 probe removal recorded; Phase 3 CURRENT; 856 filed.

## Activity Log (auto-captured)
```
[23:37:04] BUILD: Build passed — DOTNET_ROOT=/opt/homebrew/Cellar/dotnet/10.0.300/libexec dotnet build tools/ide/
[23:37:55] EDIT: File written — tools/ide/PaneHost.Tests/ShellWindowRouteTests.cs
[23:37:55] EDIT: File edited — tools/ide/PaneHost.Tests/HeadlessShell.cs
[23:38:01] TEST: Tests ran (status unverified) — DOTNET_ROOT=/opt/homebrew/Cellar/dotnet/10.0.300/libexec dotnet test tools/ide/P
[23:38:01] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/ShellWindowRouteTests.cs
[23:39:58] EDIT: File written — tools/ide/PaneHost.Tests/ShellWindowRouteTests.cs
[23:40:24] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/PaneDoorTests.cs
[23:40:24] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/PaneServerTests.cs
[23:40:32] EDIT: File edited — tools/ide/PaneHost.Tests/PaneDoorTests.cs
[23:40:32] EDIT: File edited — tools/ide/PaneHost.Tests/ShellStateTests.cs
[23:40:41] EDIT: File edited — tools/ide/PaneHost.Tests/TestingSessionStoreTests.cs
[23:40:42] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/ShellStateTests.cs
[23:40:42] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/TestingSessionStoreTests.cs
[23:40:54] EDIT: File edited — tools/ide/PaneHost.Tests/ShellWindowRouteTests.cs
[23:41:08] EDIT: File edited — tools/ide/PaneHost.Tests/ShellWindowRouteTests.cs
[23:41:08] EDIT: File edited — tools/ide/PaneHost.Tests/ShellWindowRouteTests.cs
[23:41:08] EDIT: File edited — tools/ide/PaneHost.Tests/ShellWindowRouteTests.cs
[23:43:20] EDIT: File edited — tools/ide/PaneHost/Hosting/PaneServer.cs
[23:43:20] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[23:43:20] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[23:43:21] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[23:43:21] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[23:43:33] BUILD: Build passed — grep -n "HostServices.Current\|TOOLCHAIN\|Toolchain" tools/ide/PaneHost/Program.
[23:45:04] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[23:45:04] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[23:45:05] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[23:45:05] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[23:45:12] BUILD: Build passed — DOTNET_ROOT=/opt/homebrew/Cellar/dotnet/10.0.300/libexec dotnet build tools/ide/
[23:46:52] EDIT: File edited — docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md
[23:46:52] EDIT: File edited — tools/ide/PaneHost.Tests/HeadlessShell.cs
[23:48:22] EDIT: File edited — tools/ide/PaneHost.Tests/ShellWindowRouteTests.cs
[23:48:22] EDIT: File edited — tools/ide/PaneHost.Tests/PaneServerTests.cs
[23:48:22] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[23:49:26] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[23:49:26] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[23:49:26] EDIT: File edited — tools/ide/PaneHost.Tests/ShellWindowRouteTests.cs
[23:49:33] EDIT: File edited — tools/ide/PaneHost.Tests/ShellWindowRouteTests.cs
[23:49:53] EDIT: File edited — docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md
[00:00:04] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[00:00:04] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[00:00:43] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[00:00:52] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[00:00:52] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[00:00:52] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[00:01:03] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[00:01:04] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[00:01:04] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[00:01:18] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[00:01:18] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[00:01:18] EDIT: File edited — tools/ide/PaneHost/App.axaml.cs
[00:01:23] EDIT: File changed via Bash — tools/ide/PaneHost/App.axaml.cs
[00:01:23] EDIT: File changed via Bash — tools/ide/PaneHost/Editor/EditorWindow.axaml
[00:01:23] EDIT: File changed via Bash — tools/ide/PaneHost/Editor/EditorWindow.axaml.cs
[00:01:23] EDIT: File changed via Bash — tools/ide/PaneHost/MainWindow.axaml
[00:01:23] EDIT: File changed via Bash — tools/ide/PaneHost/MainWindow.axaml.cs
[00:01:41] EDIT: File edited — tools/ide/PaneHost.Tests/ShellWindowRouteTests.cs
[00:01:41] EDIT: File edited — tools/ide/PaneHost.Tests/ShellWindowRouteTests.cs
[00:01:41] EDIT: File edited — tools/ide/PaneHost.Tests/ProjectPaneLayoutTests.cs
[00:01:42] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/ProjectPaneLayoutTests.cs
[00:01:49] EDIT: File edited — tools/ide/PaneHost.Tests/StoryOpenRequestsTests.cs
[00:01:50] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/StoryOpenRequestsTests.cs
[00:02:18] BUILD: Build passed — cd /private/tmp/claude-501/-Users-david-repos-sharpee/d047eeb2-9224-4c2a-8774-22
[00:02:54] EDIT: File edited — docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md
[00:03:06] EDIT: File edited — docs/work/avalonia-feature-complete/parity.md
[00:03:09] EDIT: File changed via Bash — docs/work/avalonia-feature-complete/parity.md
[00:11:00] EDIT: File edited — docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md
[00:11:59] EDIT: File written — docs/context/session-20261129-1735-description-noun-lens.md
[00:12:06] EDIT: File changed via Bash — docs/context/session-20261129-1735-description-noun-lens.md
[00:13:07] EDIT: File written — .commit-files
[00:13:08] EDIT: File written — .commit-msg
[00:13:14] GIT: Git operation — bash /Users/david/.claude/scripts/git-commit.sh --push
```
