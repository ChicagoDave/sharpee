# Session Summary: 2026-11-29 - description-noun-lens (started 2026-11-29 22:27 CST)

## Goals
- Commit the avalonia-feature-complete Phase 3 work that session 48017b left, and close #845 and #857.
- Complete Phase 4: build the Avalonia head's missing surfaces (parity rows 30, 38, 40, 42 to 46, 48).

## Phase Context
- **Plan**: The Avalonia head of Chord Writer is feature-complete against the macOS head (`docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md`).
- **Phase executed**: Phase 4 — "Missing surfaces: Game Errors, Diagnosis, Publish, the Play header, header edits, IFID, imports and Build Settings" (Large).
- **Tool calls used**: 411 / 400 (the session total, including the Phase 3 and Phase 4 commits).
- **Phase outcome**: Completed, slightly over budget. The session flipped Phase 4 DONE and advanced Phase 5 to CURRENT, and the writer marked Phase 4's Demonstrated line.
- **Out-of-scope changes**: the session's flip printed these lines.
  - out of scope: docs/work/avalonia-feature-complete/parity.md
  - out of scope: tools/ide/package-avalonia.sh
  - out of scope: tools/ide/PaneHost/Hosting/PaneServer.cs
  - out of scope: tools/ide/PaneHost/Hosting/RepoPaths.cs
  - out of scope: tools/ide/SharpeeIDE/Play/SourceMap.swift
  - out of scope: tools/ide/SharpeeIDETests/SourceMapTests.swift

## Completed

### Phase 3 commit
- 48017b's work was committed as `80354cd02`, and #845 and #857 were closed.

### Phase 4 commit
- Phase 4 was committed locally as `9038872f9`; this finalize pushes it.
- 858 (the SourceMap one-value-segment defect) was closed with a comment citing `9038872f9` and its tests, `SourceMapTests.swift` and `PlayErrorSymbolicator`'s C# cases [reported by session, unverified].

### Game Errors and Diagnosis (rows 38, 46)
- Added `SourceMap.cs`, `SharpeeErrorTranslator.cs`, `PlayErrorSymbolicator.cs`, `GameErrorsView.cs`, `ErrorDiagnosisView.cs` and `ShellWindow.PlayErrors.cs`, plus a Play console hook in `PaneServer.cs`.
- The C# decoder is checked against Node's own decoder at about 1,000 positions of a real build.
- That check found the macOS decoder's one-value-segment defect (#858). David's "2a" fixed it in both heads (`SourceMap.swift`, `SourceMapTests.swift`).

### Publish (row 42)
- Added `PublishController.cs`, `PublishView.cs`, `ShellWindow.Publish.cs` and `StoryHeaderPublishSource.cs`, plus the shared `StoryHeaderLines.cs`.
- The real toolchain publishes a zip.

### IFID and the config sidecar (row 44)
- Added `StoryHeaderIFID.cs` and `StoryConfig.cs`, which reconcile on save and on a dirty close.

### Right panel (row 45)
- The right panel has the macOS head's eight tabs.

### Play header (row 48)
- Added `PlayHeaderView.cs`, `PlayThemeCatalog.cs`, `PlaySurface.cs` and `ShellWindow.PlayHeader.cs`.
- The two Play settings live in `ShellState`, whose setter now keeps the other keys.
- `PaneServer` gained the surface script and a themes backfill. `RepoPaths.PlayThemes` was added, and `package-avalonia.sh` now stages `play-themes`.
- The Play page had lacked the macOS surface chrome entirely: seed 42, storage clear, a hidden menu bar, and themes.

### Header edits (row 43)
- Added `StoryHeaderLines.SetField`, `StoryHeaderThemes.cs`, `StoryHeaderAutoAssertion.cs` and `ShellWindow.HeaderEdits.cs`.
- Build ▸ Shipped Themes and Test ▸ Auto-Assertion replace their `NotYet` items with undoable edits.

### Imports (row 30)
- Added `ImportRefactor.cs` and `ShellWindow.Imports.cs`. No `NotYet(` call site remains.

### Build Settings (row 40)
- Marked "don't mirror" by David's ruling "1a" (2026-11-30): nothing in the macOS head presents the sheet, it builds a monorepo command (ADR-185), and it carries a retired Zifmia checkbox.

### parity.md
- Rows 30, 38, 42 to 46 and 48 read "built (Phase 4)" with their evidence, and row 40 reads "don't mirror".

## Key Decisions

### 1. Build Settings is not mirrored (David, "1a")
Row 40 is a "don't mirror" disposition, not a gap, so Phase 4's exit state holds without a Build Settings port.

### 2. #858 is fixed in both heads (David, "2a")
The macOS decoder's one-value-segment defect was back-ported rather than left as a macOS-only issue, so both heads decode alike.

### 3. Menu refresh steps are internal
`RefreshShippedThemesMenu`, `RefreshAutoAssertionMenu` and `RefreshImportItems` became internal methods so the route tests can reach them.

## Next Phase
- **Phase 5**: "Editor and compose gaps (parity rows 23, 24, 27 to 29, 31, 33, 41)". It covers the light palette and style-pass re-measure, `of` colouring (#844), auto-indent, bracket matching, external-change detection, open files on a story switch (#390), last-good IR, and streamed Run Tests.
- **Tier**: Medium (250 tool-call budget).
- **Entry state**: Phases 1 to 4 are DONE and committed (`9038872f9`). Phase 5 has been CURRENT since 2026-11-29, and its Demonstrated line is blank. PaneHost.Tests is green at 487. The next session resumes Phase 5.

## Open Items

### Short Term
- 844: Chord Writer colors singular and plural but not of, which diverges from ADR-409 D7.1's wording. This is Phase 5, row 24.

### Long Term
- 856: PaneHost --app-exit-state: the ADR-353 D4 branch-visit measurement exercises nothing on lodge (no fork points).

## Files Modified

**Avalonia shell, new** (27 files):
- `tools/ide/PaneHost/Shell/` — `SourceMap.cs`, `SharpeeErrorTranslator.cs`, `PlayErrorSymbolicator.cs`, `GameErrorsView.cs`, `ErrorDiagnosisView.cs`, `PublishController.cs`, `PublishView.cs`, `PlayHeaderView.cs`, `PlayThemeCatalog.cs`, `PlaySurface.cs`, `ImportRefactor.cs`, `StoryConfig.cs`, `StoryHeaderIFID.cs`, `StoryHeaderLines.cs`, `StoryHeaderPublishSource.cs`, `StoryHeaderThemes.cs`, `StoryHeaderAutoAssertion.cs`, and the `ShellWindow.{PlayErrors,Publish,PlayHeader,HeaderEdits,Imports}.cs` partials.

**Avalonia shell and hosting, modified** (6 files):
- `ShellWindow.axaml`/`.axaml.cs` — eight tabs and the menu wiring.
- `ShellState.cs` — the Play settings, with a setter that keeps the other keys.
- `PaneServer.cs` — the console hook, surface script and themes backfill.
- `RepoPaths.cs` — `PlayThemes`.
- `package-avalonia.sh` — stages `play-themes`.

**Tests, new** (9 files):
- `tools/ide/PaneHost.Tests/` — `HeaderEditTests.cs`, `ImportTests.cs`, `PlayErrorsRouteTests.cs`, `PlayErrorsTests.cs`, `PlayHeaderTests.cs`, `PublishTests.cs`, `ShellMenuAndReloadRouteTests.cs`, `ShellStatePlaySettingsTests.cs`, `StoryIdentityTests.cs`.

**macOS head** (2 files):
- `SharpeeIDE/Play/SourceMap.swift` and `SharpeeIDETests/SourceMapTests.swift` — the #858 fix.

**Docs** (2 files):
- `parity.md` and the plan, with Phase 4's Demonstrated line and its flip.

## Notes

**Session duration**: ~1 hour (22:27 to 23:19 CST).

**Approach**: Each macOS surface was ported with the macOS head's wording and its tests, then proven on a scratch lodge through `--app-exit-state` and the vendored toolchain.

**Commit gate, accepted red**: at `9038872f9`'s gate, the only failures were story-loader's `docs-adr-327-spelling` (68) and `docs-adr-362-folds-load` (2). Both are accepted red by David's 2026-11-28 ruling, because the guide pages wait for the IDE, and the commit body names them. Evidence: the commit-local agent's event rows read "Tests failed" at 2026-11-30T05:17:45Z and 05:18:22Z (story-loader `test:ci`). The per-suite counts are [reported by session, unverified].

No code changed after `9038872f9`, and the working tree was clean at this write.

The `.commit-files`/`.commit-msg` entries in the state file are scratch files from the Phase 3 commit, not work.

---

## Session Metadata

- **Session**: ec784f
- **Status**: COMPLETE (unverified: the final `--app-exit-state` boot, the `xcodebuild` SourceMapTests/PlayErrorSymbolicatorTests run, the commit gate's per-suite counts and the closure of 858 have no event row)
- **Blocker**: N/A
- **Blocker Category**: N/A
- **Estimated Remaining**: N/A
- **Rollback Safety**: safe to revert
- **Commits**: `80354cd02` (Phase 3, 48017b's work) and `9038872f9` (Phase 4). This write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261129-2227-description-noun-lens.md`.

## Dependency/Prerequisite Check

- **Prerequisites met**:
  - the vendored toolchain;
  - the three PaneHost real-path variables;
  - a scratch lodge outside the repository;
  - Node, for the decoder comparison.
- **Prerequisites discovered**:
  - David's ruling on row 40, which came as "1a";
  - his ruling on #858's Swift back-port, which came as "2a".

## Architectural Decisions

- ADR-185: Build Settings builds a monorepo command, which is part of why row 40 is not mirrored.
- ADR-309: IFID minting and reconciliation run on the write paths (row 44).
- ADR-181: the translator rules ship with their tests.
- Pattern applied: each surface is a `ShellWindow` partial plus a testable controller/view pair, matching Phases 2 and 3.

## Mutation Audit

- Files with state-changing logic modified:
  - `StoryConfig.cs` and `StoryHeaderIFID.cs`;
  - `PublishController.cs`;
  - `StoryHeaderLines.cs`, `StoryHeaderThemes.cs` and `StoryHeaderAutoAssertion.cs`;
  - `ImportRefactor.cs`;
  - `ShellState.cs`;
  - the `ShellWindow.*` partials.
- Two `mutation-verification` runs found 9 and 7 gaps. All were closed with tests, and the unused `StoryConfigStore.Mint` was removed.
- Tests verify actual state mutations: YES. Evidence: the writer's own `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` run read `Passed!  - Failed: 0, Passed: 487, Skipped: 0, Total: 487` at 2026-11-30T05:15:59Z, after the last edits.

## Test Coverage Delta

- Tests added: 175 PaneHost cases (312 → 487), plus the #858 cases in `SourceMapTests.swift`.
- Tests passing before → after: PaneHost.Tests went from 312 to 487. Evidence: the writer's run, `Passed!  - Failed: 0, Passed: 487, Skipped: 0, Total: 487`, at 2026-11-30T05:15:59Z.
- Swift: `xcodebuild … -only-testing:SharpeeIDETests/SourceMapTests -only-testing:SharpeeIDETests/PlayErrorSymbolicatorTests` gave `Executed 11 tests, with 0 failures` [reported by session, unverified].
- The final `--app-exit-state` boot exited 0 with `app exit state: done` [reported by session, unverified].
- Known untested areas: N/A.

---

**Progressive update**: checkpoint 2026-11-29 22:30 — first write: recap only, committing 48017b's Phase 3 work.
**Progressive update**: checkpoint 2026-11-29 23:16 — folded the main session's notes into a full summary of Phase 3's commit and Phase 4's completion. Re-ran PaneHost.Tests (487/487) and marked Phase 4's Demonstrated line.
**Progressive update**: session completed 2026-11-29 23:19 — terminal write. Recorded the Phase 4 commit `9038872f9`, the accepted-red commit gate and the closure of 858, and stamped COMPLETE (unverified).
