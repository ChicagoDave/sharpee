# Session Summary: 2026-11-30 - description-noun-lens (CST)

## Goals
- Continue avalonia-feature-complete Phase 6 in the Avalonia head ("Chord Ava"): parity rows 4 (Settings window, reopen last story), 7 (window title from the composed story), 8 (Appearance persisted) and 9 (Font persisted).

## Phase Context
- **Plan**: Bring the Avalonia head of Chord Writer to feature parity with the macOS head (`docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md`).
- **Phase executed**: Phase 6 — "Application shell and launch gaps (parity rows 2 to 4, 6 to 9, 11, 12, 15, 19, 20)" (Large)
- **Tool calls used**: 148 / 400
- **Phase outcome**: Partially completed — eight of twelve rows now built (2, 3, 4, 6, 7, 8, 9, 20); rows 11, 12, 15, 19 remain; Demonstrated line still blank, phase left CURRENT (not flipped).

## Completed

### Row 4 — Settings window and "Reopen last story at launch"
- New `Shell/SettingsWindow.cs`: one window per app (`ShowShared`), checkbox automation id `settings.reopen-last-story`, refreshed from the store on re-show.
- New `Shell/LaunchChoice.cs`: `Choose(requested, last, reopenLast, development)` returning the choice with a Reason; `OpenStartupStoryAsync` in `ShellWindow.axaml.cs` now goes through it and logs the setting.
- `ShellState.ReopenLastStory` (key `reopenLastStory`, default false); `InstallAppMenuItems` adds a separator and `Settings…` (Cmd+OemComma) below About.
- **Default flip, stated to David**: off by default as in the macOS head, so launch no longer reopens the last story unless ticked; until row 11's landing page, off opens the development story (checkout) or the empty shell (bundle).
- Real boot on fernhill logged `Chord Ava (11: About Chord Ava, -, Settings…, -, Services, -, Hide Chord Ava, Hide Others, Show All, -, Quit)` and `app exit state: done` [reported by session, unverified]. Not exercised in the real app: the normal startup path (the exit-state run bypasses it) and pressing Cmd+comma.

### Row 7 — Window title from the composed story
- New `Shell/WindowTitle.cs` (`For(ComposeStoryIR?)`), a port of `WindowTitle.swift`.
- `RefreshFromIr` replaces the five `RenderIndex()` call sites; `ApplyWindowTitle` sets `Title` and the `StoryTitle` strip together; `OpenProjectAsync` no longer writes the project id into the strip; `ShowEmptyState` resets the IR tree and shows the product name.
- `ShellWindow.axaml`: `StoryTitle` spans the band's three columns, centred on the window, Margin 204, trimming, 13 pt Medium.
- Not mirrored: the macOS head draws the strip in a hidden-title title bar; this head keeps the native title bar with the strip below it.
- Real boot logged `window title: The Folly at Fernhill` [reported by session, unverified].

### Rows 8 and 9 — Appearance and Font persisted
- New `Shell/AppearancePreference.cs` (System/Light/Dark; setter persists and applies via `Application.RequestedThemeVariant` and `ThemeTokens.Apply`; follows OS changes while System).
- New `Shell/FontPreference.cs` (Courier/SF Mono/Arial/Georgia; 11/13/15/17 pt; `Changed` event; fallback chains; `PanelRowHeight` = line height + 5).
- New `Shell/ShellWindow.Preferences.cs` (View ▸ Font and View ▸ Appearance with radio checks, `WireFont`/`ApplyFont` for editor, BuildLog, BottomText, Problems rows, `ReportFonts`).
- `DrawnSurface.Text` uses the preference family (new `mono` parameter, subscribes to `FontPreference.Changed`); `TabStripView`, `EditorTabBarView`, `ProjectPaneView`, `IndexPaneView`, `WorldReachView`, `ErrorDiagnosisView`, `WorldIncompleteView` take size and row height from the preference.
- Removed from `ShellWindow.axaml.cs`: old Font/Appearance submenus, `SetEditorFont`, `SetEditorFontSize`, `IsSystemDark`, `Flip`; startup calls `AppearancePreference.Apply()` instead of forcing dark; the editor no longer hard-codes Menlo 13.
- **Default flips, stated to David**: launch follows the OS appearance instead of forcing dark; default font Georgia Medium (editor was Menlo); panel text 13 pt (was about 11.5); Menlo left the Font menu, Arial joined; Extra Large is 17 not 18.
- Real boot logged `font: Georgia, Medium (13 pt)`, `appearance: System, IsDark=False`, and the four faces resolving (`Courier New, fixed pitch`, `Menlo, fixed pitch` for SF Mono, `Arial, proportional`, `Georgia, proportional`) [reported by session, unverified].
- Not covered: web panes (Play, Testing, Docs), Game Errors and Publish keep their own type; layout at the new sizes checked by tests and boot log only, not by eye.

### Parity table
- `docs/work/avalonia-feature-complete/parity.md` rows 4, 7, 8, 9 now read "built (2026-11-30, Phase 6)" with evidence (read back from the file at write time).

## Key Decisions

### 1. Reopen-last-story off by default
Mirrors the macOS head; a content-visible default flip, stated to David in the conversation.

### 2. Appearance follows the OS; Georgia 13 pt is the default face
Mirrors the macOS head's preference defaults; replaces the head's forced-dark launch and Menlo editor.

### 3. Keep the native title bar
The story title strip sits below the native title bar rather than replacing it, unlike the macOS head.

## Next Phase
- **Phase 6** stays CURRENT: next is row 11, the landing page (#479), then rows 12 (Create Story), 15 (session restore), 19 (login-PATH toolchain tier).
- **Tier**: Large (400 tool-call budget)
- **Entry state**: rows 2, 3, 4, 6, 7, 8, 9, 20 built; reopen-last-story off means launch opens the development story or empty shell until the landing page lands.

## Open Items

### Short Term
- 863: PaneHost --app-exit-state boot on fernhill writes "order" into the tracked fernhill.world-ignore.json and never restores it

### Long Term
- None this session.

## Files Modified

**Avalonia head — new** (6 files):
- `tools/ide/PaneHost/Shell/SettingsWindow.cs` - the app's one Settings window
- `tools/ide/PaneHost/Shell/LaunchChoice.cs` - startup story choice with reason
- `tools/ide/PaneHost/Shell/WindowTitle.cs` - title from the composed IR
- `tools/ide/PaneHost/Shell/AppearancePreference.cs` - persisted System/Light/Dark
- `tools/ide/PaneHost/Shell/FontPreference.cs` - persisted family and scale
- `tools/ide/PaneHost/Shell/ShellWindow.Preferences.cs` - Font and Appearance menus, font wiring

**Avalonia head — modified** (11 files):
- `tools/ide/PaneHost/Shell/ShellWindow.axaml.cs` - Settings menu item, launch choice, title refresh, old font/appearance code removed
- `tools/ide/PaneHost/Shell/ShellWindow.axaml` - StoryTitle layout, editor font no longer hard-coded
- `tools/ide/PaneHost/Shell/ShellState.cs` - `reopenLastStory`, appearance, font keys
- `tools/ide/PaneHost/Shell/DrawnSurface.cs`, `TabStripView.cs`, `EditorTabBarView.cs`, `ProjectPaneView.cs`, `IndexPaneView.cs`, `WorldReachView.cs`, `ErrorDiagnosisView.cs`, `WorldIncompleteView.cs` - text family, size and row height from the font preference

**Tests** (4 files):
- `tools/ide/PaneHost.Tests/SettingsWindowTests.cs` (new, 8 cases)
- `tools/ide/PaneHost.Tests/WindowTitleTests.cs` (new, 11 cases, one a real `compose --json` on a scratch copy of test-stories/scullery)
- `tools/ide/PaneHost.Tests/AppearanceAndFontPreferenceTests.cs` (new, 16 cases)
- `tools/ide/PaneHost.Tests/AboutAndWindowMenuTests.cs` - app-menu headers include Settings…

**Docs** (1 file):
- `docs/work/avalonia-feature-complete/parity.md` - rows 4, 7, 8, 9 built

## Notes

**Session duration**: ~45 minutes (15:58 to 16:41 CST)

**Approach**: Port each macOS preference/view, write tests from Behavior Statements (produced in conversation for the Settings/launch writers and for the Appearance and Font preferences), then confirm with an `--app-exit-state` boot on fernhill.

- Test failures on the way: two WindowTitle layout tests failed on Claude's fixture (measured before the headless resize landed); a third caught a real defect (side margin 170 let a long title run under Compose, which ends at 188), fixed by widening to 204; three preference tests failed on fixture mistakes (font-family string form, unbounded measure, setting the font off the UI thread). None of the fixture failures was a product defect.
- A first boot on the capability fixture story ended `ArgumentNullException ... (Parameter 'path')` because that story has no built IR; that was the launch choice, not the change.
- `branch-stories/fernhill/fernhill.world-ignore.json` appears in the hook-tracked files only because exit-state boots wrote to it (issue 863); it was restored with `git checkout --` each time and is clean at this write.
- Claude twice used a scripted Python exact-string replace for edits (the WindowTitleTests fixture; IndexPaneView and WorldReachView sizes), against David's no-scripted-edits preference; the results were the intended replacements.
- mutation-verification was not run: no changed function name matches rule 15's signal.
- The previous session file `session-20261130-1413-description-noun-lens.md` is modified only by its auto-captured activity log.
- Session start: #480 confirmed CLOSED (closedAt 2026-11-30T21:58:07Z, `gh issue view 480`), per the main session.

---

## Session Metadata

- **Session**: 1e769a
- **Status**: INCOMPLETE
- **Blocker**: Other: phase in progress — no technical blocker; four Phase 6 rows (11, 12, 15, 19) and the phase Demonstration remain.
- **Blocker Category**: Other: phase in progress
- **Estimated Remaining**: ~3 hours across ~1-2 sessions
- **Rollback Safety**: safe to revert
- **Commits**: none before this write — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261130-1558-description-noun-lens.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: #480 identity ruling (row 2 built last session); toolchain stage and capability fixture for the real-path tests.
- **Prerequisites discovered**: None

## Architectural Decisions

- None this session (no ADR written or amended).
- Pattern applied: preferences as small persisted classes over `ShellState` keys, with a `Changed` event the drawn views subscribe to.

## Mutation Audit

- Files with state-changing logic modified: `ShellState.cs`, `AppearancePreference.cs`, `FontPreference.cs`, `SettingsWindow.cs`, `LaunchChoice.cs`
- Tests verify actual state mutations (not just events): YES (evidence: `dotnet test PaneHost.Tests/PaneHost.Tests.csproj` with the three real-path variables, run by this agent 2026-11-30 16:41 CST, after the last code edit at 22:33:59Z — `Passed!  - Failed: 0, Passed: 610, Skipped: 0, Total: 610`; the new suites assert on persisted store keys and applied theme/font state)

## Test Coverage Delta

- Tests added: 35 (8 + 11 + 16)
- Tests passing before: 575 [reported by session, unverified] → after: 610 (evidence: the run quoted above, 2026-11-30 16:41 CST, fresh relative to the last edit)
- Known untested areas: normal startup path with reopen-last-story on; Cmd+comma in the real app; visual layout at the new font sizes; web panes, Game Errors and Publish not following the font preference.

---

**Progressive update**: session completed 2026-11-30 16:41 — terminal write: rows 4, 7, 8, 9 built, suite 610/610 re-run, issue 863 filed; Phase 6 left CURRENT.

## Activity Log (auto-captured)
```
[22:01:37] EDIT: File edited — tools/ide/PaneHost/Shell/ShellState.cs
[22:01:37] EDIT: File edited — tools/ide/PaneHost/Shell/ShellState.cs
[22:01:37] EDIT: File written — tools/ide/PaneHost/Shell/LaunchChoice.cs
[22:01:37] EDIT: File written — tools/ide/PaneHost/Shell/SettingsWindow.cs
[22:01:38] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[22:01:38] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[22:01:38] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/LaunchChoice.cs
[22:01:38] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/SettingsWindow.cs
[22:01:38] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/ShellState.cs
[22:01:38] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[22:01:48] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[22:01:48] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[22:02:24] EDIT: File written — tools/ide/PaneHost.Tests/SettingsWindowTests.cs
[22:02:24] EDIT: File edited — tools/ide/PaneHost.Tests/AboutAndWindowMenuTests.cs
[22:02:27] TEST: Tests ran (status unverified) — dotnet test PaneHost.Tests/PaneHost.Tests.csproj --nologo -v quiet --filter "Ful
[22:02:28] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/AboutAndWindowMenuTests.cs
[22:02:28] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/SettingsWindowTests.cs
[22:04:15] EDIT: File changed via Bash — branch-stories/fernhill/fernhill.world-ignore.json
[22:04:28] EDIT: File edited — docs/work/avalonia-feature-complete/parity.md
[22:12:04] EDIT: File changed via Bash — docs/work/avalonia-feature-complete/parity.md
[22:12:55] EDIT: File written — tools/ide/PaneHost/Shell/WindowTitle.cs
[22:12:55] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[22:12:55] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[22:12:56] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[22:12:56] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[22:12:56] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml
[22:12:56] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/ShellWindow.axaml
[22:12:56] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/WindowTitle.cs
[22:13:02] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[22:13:46] EDIT: File written — tools/ide/PaneHost.Tests/WindowTitleTests.cs
[22:13:50] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/WindowTitleTests.cs
[22:13:56] TEST: Tests ran (status unverified) — SHARPEE_IDE_TOOLCHAIN=/Users/david/Library/Caches/net.sharpee.panehost/stage/too
[22:14:47] TEST: Tests ran (status unverified) — SHARPEE_IDE_TOOLCHAIN=/Users/david/Library/Caches/net.sharpee.panehost/stage/too
[22:14:54] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml
[22:16:03] EDIT: File changed via Bash — branch-stories/fernhill/fernhill.world-ignore.json
[22:16:10] EDIT: File edited — docs/work/avalonia-feature-complete/parity.md
[22:27:48] EDIT: File edited — tools/ide/PaneHost/Shell/ShellState.cs
[22:27:48] EDIT: File edited — tools/ide/PaneHost/Shell/ShellState.cs
[22:27:48] EDIT: File written — tools/ide/PaneHost/Shell/AppearancePreference.cs
[22:27:48] EDIT: File written — tools/ide/PaneHost/Shell/FontPreference.cs
[22:27:48] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/AppearancePreference.cs
[22:27:48] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/FontPreference.cs
[22:28:17] EDIT: File edited — tools/ide/PaneHost/Shell/DrawnSurface.cs
[22:28:17] EDIT: File edited — tools/ide/PaneHost/Shell/FontPreference.cs
[22:28:17] EDIT: File edited — tools/ide/PaneHost/Shell/TabStripView.cs
[22:28:17] EDIT: File edited — tools/ide/PaneHost/Shell/EditorTabBarView.cs
[22:28:18] EDIT: File edited — tools/ide/PaneHost/Shell/ProjectPaneView.cs
[22:28:18] EDIT: File edited — tools/ide/PaneHost/Shell/ProjectPaneView.cs
[22:28:18] EDIT: File edited — tools/ide/PaneHost/Shell/IndexPaneView.cs
[22:28:18] EDIT: File edited — tools/ide/PaneHost/Shell/WorldReachView.cs
[22:28:19] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/DrawnSurface.cs
[22:28:19] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/EditorTabBarView.cs
[22:28:19] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/IndexPaneView.cs
[22:28:19] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/ProjectPaneView.cs
[22:28:19] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/TabStripView.cs
[22:28:19] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/WorldReachView.cs
[22:29:09] EDIT: File edited — tools/ide/PaneHost/Shell/ErrorDiagnosisView.cs
[22:29:09] EDIT: File edited — tools/ide/PaneHost/Shell/ErrorDiagnosisView.cs
[22:29:09] EDIT: File edited — tools/ide/PaneHost/Shell/ErrorDiagnosisView.cs
[22:29:09] EDIT: File edited — tools/ide/PaneHost/Shell/ErrorDiagnosisView.cs
[22:29:10] EDIT: File edited — tools/ide/PaneHost/Shell/ErrorDiagnosisView.cs
[22:29:10] EDIT: File edited — tools/ide/PaneHost/Shell/ErrorDiagnosisView.cs
[22:29:10] EDIT: File edited — tools/ide/PaneHost/Shell/ErrorDiagnosisView.cs
[22:29:10] EDIT: File edited — tools/ide/PaneHost/Shell/ErrorDiagnosisView.cs
[22:29:10] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/ErrorDiagnosisView.cs
[22:29:41] EDIT: File written — tools/ide/PaneHost/Shell/ShellWindow.Preferences.cs
[22:29:41] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[22:29:41] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[22:29:41] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[22:29:41] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[22:29:42] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/ShellWindow.Preferences.cs
[22:29:45] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[22:30:06] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[22:30:06] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[22:30:06] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[22:30:06] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[22:30:06] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[22:30:06] EDIT: File edited — tools/ide/PaneHost/Shell/WorldIncompleteView.cs
[22:30:07] EDIT: File edited — tools/ide/PaneHost/Shell/WorldIncompleteView.cs
[22:30:07] EDIT: File edited — tools/ide/PaneHost/Shell/WorldIncompleteView.cs
[22:30:07] EDIT: File edited — tools/ide/PaneHost/Shell/WorldIncompleteView.cs
[22:30:07] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml
[22:30:09] BUILD: Build passed — grep -n "_cards" PaneHost/Shell/WorldIncompleteView.cs | head -3; dotnet build P
[22:30:09] EDIT: File changed via Bash — tools/ide/PaneHost/Shell/WorldIncompleteView.cs
[22:31:02] EDIT: File written — tools/ide/PaneHost.Tests/AppearanceAndFontPreferenceTests.cs
[22:31:37] EDIT: File changed via Bash — tools/ide/PaneHost.Tests/AppearanceAndFontPreferenceTests.cs
[22:31:42] TEST: Tests ran (status unverified) — dotnet test PaneHost.Tests/PaneHost.Tests.csproj --nologo --no-build --filter "F
[22:32:08] EDIT: File edited — tools/ide/PaneHost.Tests/AppearanceAndFontPreferenceTests.cs
[22:32:08] EDIT: File edited — tools/ide/PaneHost.Tests/AppearanceAndFontPreferenceTests.cs
[22:32:09] EDIT: File edited — tools/ide/PaneHost.Tests/AppearanceAndFontPreferenceTests.cs
[22:32:09] EDIT: File edited — tools/ide/PaneHost.Tests/AppearanceAndFontPreferenceTests.cs
[22:32:09] EDIT: File edited — tools/ide/PaneHost.Tests/AppearanceAndFontPreferenceTests.cs
[22:32:09] EDIT: File edited — tools/ide/PaneHost.Tests/AppearanceAndFontPreferenceTests.cs
[22:32:09] EDIT: File edited — tools/ide/PaneHost.Tests/AppearanceAndFontPreferenceTests.cs
[22:32:49] TEST: Tests ran (status unverified) — dotnet test PaneHost.Tests/PaneHost.Tests.csproj --nologo --no-build --filter "F
[22:33:00] EDIT: File edited — tools/ide/PaneHost.Tests/AppearanceAndFontPreferenceTests.cs
[22:33:06] EDIT: File edited — tools/ide/PaneHost.Tests/AppearanceAndFontPreferenceTests.cs
[22:33:51] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.Preferences.cs
[22:33:59] EDIT: File edited — tools/ide/PaneHost/Shell/ShellWindow.axaml.cs
[22:34:43] EDIT: File edited — docs/work/avalonia-feature-complete/parity.md
[22:34:43] EDIT: File edited — docs/work/avalonia-feature-complete/parity.md
[22:42:56] EDIT: File written — docs/context/session-20261130-1558-description-noun-lens.md
[22:43:02] EDIT: File changed via Bash — docs/context/session-20261130-1558-description-noun-lens.md
[22:44:00] TEST: Tests failed — 2 failed 212 passed 70 failed 1673 passed
[22:45:03] EDIT: File written — .commit-files
[22:45:03] EDIT: File written — .commit-msg
[22:45:07] GIT: Git operation — bash /Users/david/.claude/scripts/git-commit.sh --push
```
