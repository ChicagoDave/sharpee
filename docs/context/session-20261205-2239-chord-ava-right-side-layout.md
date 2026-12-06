# Session Summary: 2026-12-05 - chord-ava-right-side-layout (started 22:39 CST)

## Goals
- Recap the previous session (8b2853).
- Run the plan's Phase 3, "One right-hand column — the project list and Index become the top group", on `chord-ava-right-side-layout` (David: "proceed").
- Run Phase 4, "Move the product assets out of the retired head's folder", after the Phase 3 commit (David's "commit" answered the session's "Say "commit" and I'll run the commit flow, then start Phase 4").

## Phase Context
- **Plan**: build ADR-411, Chord Ava's layout (`docs/work/chord-ava-right-side-layout/plan-20261205-build-adr-411.md`, via `docs/context/.current-plan`).
- **Phases executed**: Phase 3 — "One right-hand column — the project list and Index become the top group" (Large, 400); Phase 4 — "Move the product assets out of the retired head's folder" (Small, 100).
- **Tool calls used**: 311 for the session (`.session-state-30629e.json`); 203 at the Phase 3 write; Phase 4's event-log rows run from counter 224 (the Phase 3 commit's gate row) to 302 (the plan flip), about 80 of its 100.
- **Phase outcome**: both completed on budget; each flipped DONE and advanced by the session's own `plan-phase.sh flip` and `advance`; Phase 5 is CURRENT (since 2026-12-05); `checkpoint-due.sh` answered "not due" after each.
- **Out-of-scope changes**:
  - Phase 3: `out of scope: tools/ide/PaneHost/Theme/ThemeTokens.cs`
  - Phase 4: `out of scope: docs/architecture/adrs/adr-361-chord-syntax-is-closed-hatches-are-removed.md`
  - Phase 4: `out of scope: docs/architecture/adrs/adr-397-never-is-removed-from-the-claims-language.md`

## Completed
- `/devarch:recap` of 8b2853's summary; pre-session-audit ran (event row 2026-12-06T04:39:21Z) and its five lines were relayed; project profile 4 days old, not regenerated; gate cleared; `docs/core-concepts/README.md` read.

### Phase 3, built
- The pin re-read first: 4.3.0 in `tools/ide/PaneHost/Shell/ChordVersionCheck.cs:34` and `packages/chord/src/version.ts:431`.
- The canvas read for heights: the top group open is 250 px (board `Main`); its chevron points up while open, down while folded (board `ProblemsBottom`).
- `ShellWindow.axaml`: the body is the editor, the divide and the right column, both star-sized (50/50); the rail, its button, the left project pane and its splitter are gone; the right column is five rows (top group, splitter, work tabs, splitter, report group).
- `ShellWindow.TopGroup.cs` (new): Project and Index as two tabs on one strip, the fold, `SetTopGroupOpen`, `ShowTopTab`.
- `ShellWindow.RightColumn.cs` (new): the column's row constants and `FoldGroup`, the one binding of `GroupFoldRules` to the grid, used by the top group and `SetReportGroupOpen`; `GroupFold.cs`'s header now names both groups instead of the removed `ProjectPaneLayoutRules`.
- `ShellLayout.cs`, `ShellState.cs`, `ShellWindow.Layout.cs`: 3.0.0's layout under `windowLayout` (`frame`, `divide`, `topGroupOpen`, `workTab` by name, `storyFile`); 2.0.2's `layout` entry is never read or written.
- `ShellWindow.axaml.cs`: `RightTab` is Play, Tests, World, Build, Docs, Publish; View ▸ Project Pane is View ▸ Project and Index, folding the top group on the key it had; the exit-state probe opens the Index in the top group.
- `StoryIndex.cs`, `IndexPaneView.cs`, `ThemeTokens.cs`: ADR-360 D8's room lens (R-11), ported from the retired head with its wording; a room with no description is drawn in a new `Warning` ink (light and dark pair).
- `ProjectPaneView.cs`: measures its own height inside the top group's scroll viewer, and `Load` now calls `InvalidateMeasure()` (David's "a").
- `TabStripView.cs`: `StripBackground` and `ChevronInk`.
- No explainer: R-5 names none of Project, Index, Build, Docs or Publish.

### Phase 3, tested
- `ShellLayoutTests.cs` rewritten for the new record, with the AC-11 case over the committed fixture `fixtures/shell-state-2-0-2.json`; `RightColumnRouteTests.cs` (new) for AC-1, AC-2 and the top group; `IndexRoomLensRealPathTests.cs` (new) over the real CLI; five other test files follow the moved surfaces.
- Deleted with David's approval and added to the plan's deletion list: `tools/ide/PaneHost/Shell/ProjectPaneLayout.cs`, `tools/ide/PaneHost.Tests/ProjectPaneLayoutTests.cs` (5 tests).

### Phase 3, committed
- `8eefb4f1b`, at David's "commit": `feat(chord-ava-right-side-layout): Phase 3 complete — One right-hand column — the project list and Index become the top group`; not pushed.
- The repository gate closed "72 successful, 73 total", the one failure `@sharpee/story-loader#test:ci`, the accepted-red pair [reported by session, unverified]; the commit agent's event row (2026-12-06T05:17:35Z) reads "Tests failed — 2 failed 212 passed 70 failed 1673 passed", whose second pair matches the baseline's story-loader count.
- The commit script archived `docs/context/session-20261203-2126-main.md` and `session-20261204-0430-main.md` into `docs/context/archive/`.

### Phase 4, the asset move (uncommitted over `8eefb4f1b`)
- 196 files moved with `git mv` into `tools/ide/PaneHost/Resources/`: `testing-surface/` (2), `docs-tab/` (177), `play-themes/` (7), `app-icon/` (10 icon images); `tools/ide/SharpeeIDE/Resources/` keeps only `Assets.xcassets` (two `Contents.json`) and `story-templates`.
- Every reader and writer follows: the two `build.mjs` files, `vendor-play-themes.sh`, `RepoPaths.cs`, `package-avalonia.sh`, `package-avalonia-linux.sh` and its test, `linux/run-in-container.sh`, `art/make-app-icon.sh`, the two build scripts' header comments, the two analysis exclusion files and `tools/ide/README.md`.
- ADR-361 and ADR-397 name the folder in their Scope lines; each gives the new path with a dated line; ADR-404 is left as written; ADR-411's Scope gains eleven paths; `INDEX.md` rebuilt.
- Changes from the plan as written: `make-app-icon.sh` no longer writes `Contents.json`; the packagers' `SWIFT_RESOURCES` is `PRODUCT_ASSETS`; the Docs rebuild changed one committed page (`docs-tab/pages/chord-writer.html`, "2.0.1" to "2.0.2" in its status-bar example); `tools/ide/README.md` says the macOS head no longer builds from this checkout (issue 896); the Linux container's `pack` was not run.
- Phase 4's `**Demonstrated**` line written; `plan-phase.sh flip` (Phase 4 DONE, the two out-of-scope lines above) and `advance` (Phase 5 CURRENT); `checkpoint-due.sh` answered "not due".
- No mutation check: the phase changed paths and comments, and no function that changes state.

## Key Decisions

### 1. The divide is a share, not a width
Stored as the editor's share of the width (0 to 1, used between 0.15 and 0.85), because both columns are star-sized, so a window of any size opens with the divide in the same place.

### 2. No saved layout opens at the defaults
A story with no saved layout opens with the top group open (ADR-411 D11), where 2.0.2 opened another story as the window stood.

### 3. An unbuilt story still opens on Docs
There is nothing to play until Phase 8 makes opening a story build it (R-2).

### 4. The icon folder is plain images
`make-app-icon.sh` writes only the PNGs into `app-icon/`, because `Contents.json` is Xcode metadata that stays with the retired head.

### 5. Rulings taken this session, in David's words
- "proceed" — start Phase 3.
- "a" to "Add the line, delete the two unused files, and run the gates" — the one-line product fix in `ProjectPaneView.Load` and the two deletions above.
- "commit" — the Phase 3 commit, which also answered "Say "commit" and I'll run the commit flow, then start Phase 4".
- "commit" — this checkpoint, for Phase 4.

## Next Phase
- **Phase 5**: "Tests becomes Lines and Cards, and the run becomes a log the page owns" — the Testing surface split on D3 and D4's one-owner boundary, D10's third trigger, and the real Testing page under an automated check (the AC-3 gap).
- **Tier**: Large (400 tool-call budget); to start in a new session.
- **Entry state**: Phase 2's and Phase 4's exits hold on the branch; R-1 and R-4 are ruled; Phase 4's work committed; the surface bundle now builds into `tools/ide/PaneHost/Resources/testing-surface/`.

## Open Items

### Short Term
- Still pending from session 8b2853: David's ruling on the six members removed with the bottom panel in Phase 2 (`SetBottomPanelVisible`, `ShowBottomTab`, the three `Bottom…Tab` constants, the private `SetBadge`).
- Left as mutation-verification reported them in Phase 3: no test draws the warning ink, and `ProjectPaneView.MeasureOverride`'s infinite-width branch has none.

### Long Term
- 886: the rail button's glyph — nothing left to fix on this branch; stays open until the branch merges.
- 896: the retired Swift head no longer builds from this checkout — now a fact on this branch after Phase 4, not a forecast.

## Files Modified

**Phase 3 — product** (`tools/ide/PaneHost/`, 15 files, in `8eefb4f1b`):
- `Shell/ShellWindow.axaml`, `Shell/ShellWindow.axaml.cs`, `Shell/ShellWindow.Layout.cs`, `Shell/ShellWindow.ReportGroup.cs` - the body and the column.
- `Shell/ShellWindow.TopGroup.cs`, `Shell/ShellWindow.RightColumn.cs` (new) - the top group and the column's rows and fold.
- `Shell/ShellLayout.cs`, `Shell/ShellState.cs` - 3.0.0's `windowLayout` record.
- `Shell/StoryIndex.cs`, `Shell/IndexPaneView.cs`, `Theme/ThemeTokens.cs` - the room lens and its warning ink.
- `Shell/ProjectPaneView.cs`, `Shell/TabStripView.cs`, `Shell/GroupFold.cs` (header only) - measure, strip ink, comment.
- `Shell/ProjectPaneLayout.cs` - deleted.

**Phase 3 — tests** (`tools/ide/PaneHost.Tests/`, 10 files, in `8eefb4f1b`):
- `ShellLayoutTests.cs`, `ShellWindowRouteTests.cs`, `ReportGroupRouteTests.cs`, `WindowsMenuShapeTests.cs`, `PublishTests.cs`, `PlayHeaderTests.cs` - follow the moved surfaces.
- `RightColumnRouteTests.cs`, `IndexRoomLensRealPathTests.cs`, `fixtures/shell-state-2-0-2.json` (new) - AC-1, AC-2, AC-11 and the lens.
- `ProjectPaneLayoutTests.cs` - deleted.

**Phase 4 — the move** (196 renames, staged):
- `tools/ide/SharpeeIDE/Resources/{testing-surface,docs-tab,play-themes}/` and `Assets.xcassets/AppIcon.appiconset/*.png` → `tools/ide/PaneHost/Resources/{testing-surface,docs-tab,play-themes,app-icon}/`; `docs-tab/pages/chord-writer.html` also rebuilt.

**Phase 4 — readers and writers** (13 files):
- `tools/ide/web/testing-surface/build.mjs`, `tools/ide/web/docs-tab/build.mjs`, `tools/ide/vendor-play-themes.sh`, `tools/ide/PaneHost/Hosting/RepoPaths.cs` - build output and checkout paths.
- `tools/ide/package-avalonia.sh`, `tools/ide/package-avalonia-linux.sh`, `tools/ide/package-avalonia-linux-test.sh`, `tools/ide/linux/run-in-container.sh`, `tools/ide/art/make-app-icon.sh` - packaging, container and icon.
- `tools/ide/build-testing-surface.sh`, `tools/ide/build-docs-tab.sh` - header comments.
- `sonar-project.properties`, `.sonarcloud.properties` - the generated bundle's exclusion.
- `tools/ide/README.md` - the layout description and issue 896's note.

**ADRs** (4 files): `adr-361-…`, `adr-397-…` (Scope lines, dated), `adr-411-chord-ava-right-side-layout.md` (Scope gains eleven paths), `INDEX.md` (rebuilt).

**Plan**: `docs/work/chord-ava-right-side-layout/plan-20261205-build-adr-411.md` - Phase 3 and Phase 4 Demonstrated lines, the deletion list, two flips and two advances.

## Notes

**Session duration**: ~65 minutes (22:39 to 23:43 CST).

**Approach**: each phase's deliverable built in order and its full gates run; Phase 3 stopped once on a product-code failure for David's ruling, then gates rerun.

- Removed from product code in Phase 3 with the surfaces the approved list names: `SetProjectPaneVisible`, `_projectWidth`, `ProjectColumnIndex`, `ApplyStoredGeometry`'s pane-width lines, and `ShellLayout`'s `ProjectPaneWidth`, `PlayPaneWidth`, `ProjectPaneVisible`, `RightPanelTab` and `UsablePaneWidth`; David was told in the phase report.
- Phase 3 test-side fixes under the plan's gate exception: the bare story lacked `end before`; `ctrl_1_hides_the_project_pane_once` is now `ctrl_1_folds_the_project_and_index_group_once`; the Index pane's containment is read from logical ancestors; `the_rail_glyphs_ink_differs_…` is now `the_fold_chevrons_ink_differs_from_its_strip_in_either_palette`.
- Neither Phase 3's nor Phase 4's Demonstrated line carries a `[verified]`/`[reported]` mark in the plan, because this write was told not to edit the plan; by the event log, Phase 4's line would be verified for the Linux packager tests only and reported for the rest, and Phase 3's reported throughout.
- Open items are carried here as session and plan state, as the invoker directed, not filed or closed in the issue store.
- A second session (8c9837, research) works in this checkout; its file `session-20261205-2254-chord-ava-right-side-layout.md` is in this session's tracked-files list by the hooks' difference rule but was not touched by this session.
- One Bash call sent `echo "exit code: $?"`, against the no-shell-expansion rule; it ran and was not repeated.
- One edit to `ShellWindow.axaml` was made with a Python script doing exact-string replacements, each asserted to match once; every later edit used the Edit tool.

---

## Session Metadata

- **Session**: 30629e
- **Status**: IN-FLIGHT
- **Blocker**: N/A
- **Blocker Category**: N/A
- **Estimated Remaining**: N/A
- **Rollback Safety**: safe to revert
- **Commits**: `8eefb4f1b` (Phase 3) — this write is staged by the next commit (rule 18), `chore(chord-ava-right-side-layout): Phase 4 complete — Move the product assets out of the retired head's folder`; its hash is in `git log -- docs/context/session-20261205-2239-chord-ava-right-side-layout.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Phase 2's exit held; R-10 and R-11 ruled yes; R-8 approved the moved paths as deletions; the Chord pin read 4.3.0 in both places.
- **Prerequisites discovered**: the Linux container run needs the fixture variables set; the script refused a first attempt without them before running anything.

## Architectural Decisions

- ADR-411 D1, D2, D11: the editor and one right column, six work tabs in D2's order, 3.0.0's own saved layout.
- ADR-411 R-10: Chord Ava's product assets live under `tools/ide/PaneHost/Resources/`, at the cost of the retired Swift head's build.
- ADR-360 D8: the room lens, ported (R-11).
- ADR-297: `ThemeTokens.Warning` as a light and dark pair.
- Pattern applied: one fold binding (`FoldGroup` over `GroupFoldRules`) shared by both of the column's folding groups.

## Mutation Audit

- Files with state-changing logic modified: Phase 3's `ShellWindow.Layout.cs`, `ShellState.cs`, `ShellLayout.cs`, `ShellWindow.TopGroup.cs`, `ShellWindow.RightColumn.cs`, `ShellWindow.ReportGroup.cs`; Phase 4 none (paths and comments only).
- Tests verify actual state mutations (not just events): YES [reported by session, unverified] — mutation-verification ran once in Phase 3 (event row 2026-12-06T04:55:56Z), reported no RED, one assertion that could not fail and three gaps; all four closed with tests (`a_room_that_is_also_another_kind_reads_its_kind_and_then_its_lens`, `a_dragged_grip_leaves_the_work_tabs_and_an_open_group_their_least_heights`, a save count across an open that replays a fold, a lens-phrase check); the filtered rerun's "10 passing, 0 failures" has no event row.
- Left open: the warning ink as drawn; `ProjectPaneView.MeasureOverride`'s infinite-width branch.

## Test Coverage Delta

- Tests added: 27 in Phase 3 (12 in `RightColumnRouteTests.cs`, 8 in `IndexRoomLensRealPathTests.cs`, 7 in `ShellLayoutTests.cs`), 5 removed with `ProjectPaneLayoutTests.cs`; none in Phase 4.
- Phase 3, passing before: 787 (Phase 2's end) → after: 809 [reported by session, unverified] — Mac `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` "Passed!  - Failed: 0, Passed: 809, Skipped: 0, Total: 809"; `check-real-pages.sh` exited 0; Linux container "Failed: 0, Passed: 809, Total: 809"; all 2026-12-05, no event-log test rows; the only corroborating row is `dotnet build tools/ide/` "Build passed" at 2026-12-06T04:53:22Z.
- Phase 3's first full Mac run: 807 passing, 5 failures (four test-side, one product-side, above) [reported by session, unverified].
- Phase 4, unchanged at 809: Mac `dotnet test` "Failed: 0, Passed: 809, Total: 809" [reported by session, unverified]; `bash tools/ide/check-real-pages.sh` exited 0 [reported by session, unverified]; `bash tools/ide/linux/run-in-container.sh test` "Failed: 0, Passed: 809, Total: 809" [reported by session, unverified].
- Phase 4, the Linux packager: `bash tools/ide/package-avalonia-linux-test.sh` "61 passing, 0 failures" (evidence: event row "Tests passed — 61 passing" at 2026-12-06T05:21:50Z, after the last edits to the packager scripts at 05:20:26Z).
- Phase 4, builds: both bundle builds printed `tools/ide/PaneHost/Resources/…`; the `git grep` for `SharpeeIDE/Resources` outside the retired head printed nothing; `./repokit build` then `bash tools/ide/package-avalonia.sh --arch arm64 --no-sign` ended "package-avalonia: OK (arm64)"; all 2026-12-05 [reported by session, unverified].
- Known untested areas: the warning ink as drawn; `MeasureOverride`'s infinite-width branch; the Linux container's `pack` with the moved 512 px icon.

---

**Progressive update**: checkpoint 2026-12-05 23:15 — full-form rewrite for the Phase 3 commit: Phase Context, rulings in David's words, evidence marked against the event log, Status IN-FLIGHT.
**Progressive update**: checkpoint 2026-12-05 23:43 — Phase 3's commit `8eefb4f1b` and Phase 4 folded into every structured section; the Linux packager count corroborated by an event row; Phase 5 named next; Status IN-FLIGHT.
