# Session Summary: 2026-12-05 - chord-ava-right-side-layout (started 22:39 CST)

## Goals
- Recap the previous session (8b2853).
- Run the plan's Phase 3, "One right-hand column — the project list and Index become the top group", on `chord-ava-right-side-layout` (David: "proceed").

## Phase Context
- **Plan**: build ADR-411, Chord Ava's layout (`docs/work/chord-ava-right-side-layout/plan-20261205-build-adr-411.md`, via `docs/context/.current-plan`).
- **Phase executed**: Phase 3 — "One right-hand column — the project list and Index become the top group" (Large).
- **Tool calls used**: 203 (session counter, `.session-state-30629e.json`) / 400.
- **Phase outcome**: Completed on budget; flipped DONE and Phase 4 advanced to CURRENT by the session's own `plan-phase.sh flip` and `advance`; `checkpoint-due.sh` answered "not due".
- **Out-of-scope changes**: `out of scope: tools/ide/PaneHost/Theme/ThemeTokens.cs`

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

## Key Decisions

### 1. The divide is a share, not a width
Stored as the editor's share of the width (0 to 1, used between 0.15 and 0.85), because both columns are star-sized, so a window of any size opens with the divide in the same place.

### 2. No saved layout opens at the defaults
A story with no saved layout opens with the top group open (ADR-411 D11), where 2.0.2 opened another story as the window stood.

### 3. An unbuilt story still opens on Docs
There is nothing to play until Phase 8 makes opening a story build it (R-2).

### 4. Rulings taken this session, in David's words
- "proceed" — start Phase 3.
- "a" to "Add the line, delete the two unused files, and run the gates" — the one-line product fix in `ProjectPaneView.Load` and the two deletions above.
- "commit" — this checkpoint.

## Next Phase
- **Phase 4**: "Move the product assets out of the retired head's folder" — `git mv` the testing-surface, Docs and play-theme bundles and the ten icon PNGs into `tools/ide/PaneHost/Resources/`, and point every reader and writer at the new paths.
- **Tier**: Small (100 tool-call budget).
- **Entry state**: Phase 1's exit holds on the branch, R-10 ruled yes, R-8 approved the moved paths as deletions; Phase 3's work committed.

## Open Items

### Short Term
- Still pending from session 8b2853: David's ruling on the six members removed with the bottom panel in Phase 2 (`SetBottomPanelVisible`, `ShowBottomTab`, the three `Bottom…Tab` constants, the private `SetBadge`).
- Left as mutation-verification reported them: no test draws the warning ink, and `ProjectPaneView.MeasureOverride`'s infinite-width branch has none.

### Long Term
- None.

## Files Modified

**Product** (`tools/ide/PaneHost/`, 15 files):
- `Shell/ShellWindow.axaml`, `Shell/ShellWindow.axaml.cs`, `Shell/ShellWindow.Layout.cs`, `Shell/ShellWindow.ReportGroup.cs` - the body and the column.
- `Shell/ShellWindow.TopGroup.cs`, `Shell/ShellWindow.RightColumn.cs` (new) - the top group and the column's rows and fold.
- `Shell/ShellLayout.cs`, `Shell/ShellState.cs` - 3.0.0's `windowLayout` record.
- `Shell/StoryIndex.cs`, `Shell/IndexPaneView.cs`, `Theme/ThemeTokens.cs` - the room lens and its warning ink.
- `Shell/ProjectPaneView.cs`, `Shell/TabStripView.cs`, `Shell/GroupFold.cs` (header only) - measure, strip ink, comment.
- `Shell/ProjectPaneLayout.cs` - deleted.

**Tests** (`tools/ide/PaneHost.Tests/`, 10 files):
- `ShellLayoutTests.cs`, `ShellWindowRouteTests.cs`, `ReportGroupRouteTests.cs`, `WindowsMenuShapeTests.cs`, `PublishTests.cs`, `PlayHeaderTests.cs` - follow the moved surfaces.
- `RightColumnRouteTests.cs`, `IndexRoomLensRealPathTests.cs`, `fixtures/shell-state-2-0-2.json` (new) - AC-1, AC-2, AC-11 and the lens.
- `ProjectPaneLayoutTests.cs` - deleted.

**Plan**: `docs/work/chord-ava-right-side-layout/plan-20261205-build-adr-411.md` - Phase 3 Demonstrated line, the deletion list, the flip and the advance.

## Notes

**Session duration**: ~35 minutes (22:39 to 23:15 CST).

**Approach**: deliverable built in order, full gates run, stopped once on a product-code failure for David's ruling, then gates rerun.

- Removed from product code with the surfaces the approved list names: `SetProjectPaneVisible`, `_projectWidth`, `ProjectColumnIndex`, `ApplyStoredGeometry`'s pane-width lines, and `ShellLayout`'s `ProjectPaneWidth`, `PlayPaneWidth`, `ProjectPaneVisible`, `RightPanelTab` and `UsablePaneWidth`; David was told in the phase report.
- Test-side fixes under the plan's gate exception: the bare story lacked `end before`; `ctrl_1_hides_the_project_pane_once` is now `ctrl_1_folds_the_project_and_index_group_once`; the Index pane's containment is read from logical ancestors; `the_rail_glyphs_ink_differs_…` is now `the_fold_chevrons_ink_differs_from_its_strip_in_either_palette`.
- Issue 886 (the rail button's glyph) has nothing left to fix on this branch; it was left open because the fix is not on main and this write was told not to close issues.
- Phase 3's Demonstrated line carries no `[verified]`/`[reported]` mark in the plan: the event log has no test rows for its runs, so it is reported, and this write was told not to edit the plan.
- Open items are carried here as session and plan state, as the invoker directed, not filed in the issue store.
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
- **Commits**: none before this write — this write is staged by the next commit (rule 18), `feat(chord-ava-right-side-layout): Phase 3 complete — One right-hand column — the project list and Index become the top group`; its hash is in `git log -- docs/context/session-20261205-2239-chord-ava-right-side-layout.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Phase 2's exit held; R-11 ruled yes; the Chord pin read 4.3.0 in both places.
- **Prerequisites discovered**: the Linux container run needs the fixture variables set; the script refused a first attempt without them before running anything.

## Architectural Decisions

- ADR-411 D1, D2, D11: the editor and one right column, six work tabs in D2's order, 3.0.0's own saved layout.
- ADR-360 D8: the room lens, ported (R-11).
- ADR-297: `ThemeTokens.Warning` as a light and dark pair.
- Pattern applied: one fold binding (`FoldGroup` over `GroupFoldRules`) shared by both of the column's folding groups.

## Mutation Audit

- Files with state-changing logic modified: `ShellWindow.Layout.cs`, `ShellState.cs`, `ShellLayout.cs`, `ShellWindow.TopGroup.cs`, `ShellWindow.RightColumn.cs`, `ShellWindow.ReportGroup.cs`.
- Tests verify actual state mutations (not just events): YES [reported by session, unverified] — mutation-verification ran once (event row 2026-12-06T04:55:56Z), reported no RED, one assertion that could not fail and three gaps; all four closed with tests (`a_room_that_is_also_another_kind_reads_its_kind_and_then_its_lens`, `a_dragged_grip_leaves_the_work_tabs_and_an_open_group_their_least_heights`, a save count across an open that replays a fold, a lens-phrase check); the filtered rerun's "10 passing, 0 failures" has no event row.
- Left open: the warning ink as drawn; `ProjectPaneView.MeasureOverride`'s infinite-width branch.

## Test Coverage Delta

- Tests added: 27 (12 in `RightColumnRouteTests.cs`, 8 in `IndexRoomLensRealPathTests.cs`, 7 in `ShellLayoutTests.cs`); 5 removed with `ProjectPaneLayoutTests.cs`.
- Tests passing before: 787 (Phase 2's end) → after: 809 [reported by session, unverified] — Mac `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` printed "Passed!  - Failed: 0, Passed: 809, Skipped: 0, Total: 809"; `bash tools/ide/check-real-pages.sh` exited 0 with "passed — game errors: 1 listed in the Game errors tab, badge 1, report group open on Game errors, tabs Problems, Game errors"; Linux `bash tools/ide/linux/run-in-container.sh test` printed "Failed: 0, Passed: 809, Total: 809"; all 2026-12-05, none has an event-log test row. The only corroborating row is `dotnet build tools/ide/` "Build passed" at 2026-12-06T04:53:22Z.
- First full Mac run: 807 passing, 5 failures (four test-side, one product-side, above) [reported by session, unverified].
- Known untested areas: the warning ink as drawn; `MeasureOverride`'s infinite-width branch.

---

**Progressive update**: checkpoint 2026-12-05 23:15 — full-form rewrite for the Phase 3 commit: Phase Context, rulings in David's words, evidence marked against the event log, Status IN-FLIGHT.
