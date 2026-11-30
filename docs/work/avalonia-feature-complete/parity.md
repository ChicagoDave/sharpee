# Chord Writer parity: the Avalonia head against the macOS head (Phase 1)

**Plan**: `docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md`, Phase 1
**Measured**: 2026-11-29, session 2d0adf, on `description-noun-lens` at `849aca1a3`.
**Shape**: ADR-341 AC-1. One row per feature. Status is one of built, partial, stub, missing or n/a. Evidence is a PaneHost test, an `--app-exit-state` log line, or "code reading". Size is S, M or L.

**How to rank**: write **now**, **later** or **not now** in the Rank column beside each gap (partial, stub or missing), plus anything you want said differently. The seven questions at the end each need a ruling.

## Baseline

| Check (one run each, `DOTNET_ROOT=/opt/homebrew/Cellar/dotnet/10.0.300/libexec`) | Result |
|---|---|
| `dotnet build tools/ide/PaneHost.sln` | `0 Warning(s)`, `0 Error(s)` |
| PaneHost.Tests, with `SHARPEE_IDE_TOOLCHAIN`, `SHARPEE_IDE_CAPABILITY_FIXTURE` and `SHARPEE_IDE_CAPABILITY_STORY` set | `Passed!  - Failed: 0, Passed: 229, Skipped: 0, Total: 229` |
| `node tools/repokit/dist/cli.js protocol --check` | `protocol --check: generated protocol types match the TypeScript wire contract` |
| `dotnet run --project tools/ide/PaneHost/PaneHost.csproj -- --app-exit-state <scratch>/lodge/lodge.story` (scratchpad copy, outside the repo) | exit 0. Last line `app exit state: done` (`logs/avalonia-audit-boot.log`). The log reports `native menu: 6 top-level, 34 enabled, 4 disabled` and `world tabs: Map · 5 \| Reach · 0 \| Incomplete · 35`. |
| macOS head reference | ide-stable Phase 6, 2026-11-29: `Executed 665 tests, with 7 tests skipped and 0 failures`. Re-run in Phase 6, not here. |

No failure needed attributing.

**Inventory size.** `find tools/ide/SharpeeIDE -name '*.swift' -not -path '*Generated*' | wc -l` → 108. Every one of the 108 is cited in the table below. The Avalonia head has 40 C# files, and most of its behaviour is in `PaneHost/Shell/ShellWindow.axaml.cs` (2,662 lines). The 84 macOS test files are mapped in the last section.

## Parity table

### Application shell

| # | Feature | macOS source | Avalonia | Avalonia source | Evidence | Size | Blockers · ADR | Rank |
|---|---|---|---|---|---|---|---|---|
| 1 | Window shell: four-pane split over the bottom dock, theme tokens, tab strips, dividers | `AppDelegate.swift`, `main.swift`, `MainWindow.swift`, `Theme.swift`, `UI/ThemedPane.swift`, `UI/TabStripView.swift` | built | `Shell/ShellWindow.axaml(.cs)`, `Theme/ThemeTokens.cs`, `Shell/TabStripView.cs`, `Program.cs`, `App.axaml.cs` | boot log; `ProjectPaneLayoutTests` | — | · 341 | |
| 2 | App identity and version line | `AppIdentity.swift` | built (2026-11-30, Phase 6): "Chord Ava", `net.sharpee.chord-ava`, data folder `ChordAva`, version from `project.yml` via `-p:Version`. The status bar's toolchain half fills when row 20's version check lands. | `Shell/AppIdentity.cs`, `package-avalonia.sh`, `App.axaml`, `Shell/ShellWindow.axaml(.cs)`, `Hosting/RepoPaths.cs` | `AppIdentityTests` (17); `dotnet build -p:Version=1.4.0` stamped `1.4.0+bf0aee400…` | S | David's ruling on #480, 2026-11-30 · 279 D1 | now |
| 3 | App menu: About | `Menus/MenuBuilder.swift` | built (2026-11-30, Phase 6): "About Chord Ava" replaces Avalonia's "About Avalonia" in the app-name menu; the About window shows name, version, toolchain line and copyright, one at a time. The bar now lives on the window menu only (the application-level replacement was never rendered; see `InstallMenu`). No app icon yet (PaneHost carries none). | `Shell/AboutWindow.cs`, `Shell/ShellWindow.axaml.cs` (`InstallAppMenuItems`, `ShowAbout`) | `AboutAndWindowMenuTests` (4 About and app-menu cases); boot log `Chord Ava (9: About Chord Ava, -, Services, -, Hide Chord Ava, Hide Others, Show All, -, Quit)`; System Events read of the running app's menu, same items | S | · 279 | now |
| 4 | App menu: Settings window, with "reopen last story at launch" | `Settings/SettingsWindowController.swift`, `Settings/ReopenLastStoryPreference.swift` | built (2026-11-30, Phase 6): "Settings…" (⌘,) sits below About in the app-name menu and opens the app's one Settings window, holding "Reopen last story at launch". The preference is `reopenLastStory` in `shell-state.json`, off by default as in the macOS head. The launch now reopens the last story only when it is on; off stops at the launch gate, which is the development story or the empty shell until row 11's landing page. | `Shell/SettingsWindow.cs`, `Shell/LaunchChoice.cs`, `Shell/ShellState.cs` (`ReopenLastStory`), `Shell/ShellWindow.axaml.cs` (`InstallAppMenuItems`, `OpenStartupStoryAsync`) | `SettingsWindowTests` (8 cases: the stored preference, the checkbox through a real key press, one window refreshed from the store, the menu item and its gesture, the launch rule); boot log `Chord Ava (11: About Chord Ava, -, Settings…, -, Services, -, Hide Chord Ava, Hide Others, Show All, -, Quit)` | M | · | now |
| 5 | App menu: Check for Updates… | `Updates/UpdateController.swift` (Sparkle) | missing | — | code reading | L | no Velopack feed or hosting; question 2 · 279 | |
| 6 | Window ▸ Bring All to Front | `Menus/MenuBuilder.swift` | built (2026-11-30, Phase 6): after Minimize and Zoom, raises every open window | `Shell/ShellWindow.axaml.cs` (`BringAllToFront`) | `AboutAndWindowMenuTests`; boot log `Window (4: Minimize, Zoom, -, Bring All to Front)` | S | · | now |
| 7 | Window title and story title bar, from the composed story | `UI/WindowTitle.swift`, `UI/StoryTitleBarViewController.swift` | built (2026-11-30, Phase 6): the window title and the chrome band's strip both show the composed story's title, set together wherever the IR changes (a check, a build's IR on open, a story switch, the empty shell). The product name stands for no IR, a grammar file or a blank title; a failed check keeps the last good title. The strip spans the band, so it is centred on the window, and trims a long title clear of the buttons. The native title bar stays visible above the band, where the macOS head hides it and puts the strip in the bar. | `Shell/WindowTitle.cs`, `Shell/ShellWindow.axaml.cs` (`RefreshFromIr`, `ApplyWindowTitle`), `Shell/ShellWindow.axaml` (`StoryTitle`) | `WindowTitleTests` (11 cases: the five ported derivation cases, the title through a real `compose --json`, a failed check, an edited title, a story switch, centring across a resize, a long title against the buttons); boot log `window title: The Folly at Fernhill` | S | · | now |
| 8 | Appearance: System, Light or Dark, persisted | `UI/AppearancePreference.swift` | built (2026-11-30, Phase 6): View ▸ Appearance is built from the three cases with the stored one checked; a choice is stored as `appearance` in `shell-state.json` and applied at once to the application's theme variant and the theme tokens, and at launch from the stored value. System, the default, follows the OS and its changes; the launch no longer forces dark. The band's Light and Dark buttons make the same choice. | `Shell/AppearancePreference.cs`, `Shell/ShellWindow.Preferences.cs` (`AppearanceMenu`), `Shell/ShellState.cs` (`Appearance`) | `AppearanceAndFontPreferenceTests` (8 appearance cases: the seven ported, and the menu's check with the band button); boot log `appearance: System, IsDark=False` on a Mac in the light appearance | S | · 297 | now |
| 9 | Font, persisted, applied to the editor, the story pane and the right panel | `UI/FontPreference.swift` | built (2026-11-30, Phase 6): View ▸ Font offers Courier, SF Mono, Arial and Georgia at Small, Medium, Large and Extra Large (11, 13, 15, 17 pt), the stored pair checked, Georgia at Medium by default. The choice is stored as `fontFamily` and `fontScale` in `shell-state.json` and reaches the editor, the Build and Log text, the Problems rows, the project pane, the Index, the tab strips, the editor tabs, Reach, the Incomplete cards and Diagnosis, with list rows sized from the chosen face. Code identifiers stay fixed pitch. The web panes (Play, Testing, Docs), Game Errors and Publish keep their own type. | `Shell/FontPreference.cs`, `Shell/ShellWindow.Preferences.cs` (`FontMenu`, `ApplyFont`), `Shell/DrawnSurface.cs` (`Text`), `Shell/ShellState.cs` (`FontFamily`, `FontScale`) | `AppearanceAndFontPreferenceTests` (8 font cases: the menu's cases and sizes, defaults and corrupt values, persistence and the change announcement, the fixed-pitch fallback chains, row height by size, the editor and logs following a choice, the menu's checks, the project pane re-measuring); boot log `font Courier: Courier New, fixed pitch`, `font SF Mono: Menlo, fixed pitch`, `font Arial: Arial, proportional`, `font Georgia: Georgia, proportional` | S | · 297 | now |
| 10 | Defaults migration across the bundle-identity change | `Persistence/DefaultsMigration.swift` | n/a | — | the Avalonia head never had the old identity | — | · 279 D1 | |

### Launch and project

| # | Feature | macOS source | Avalonia | Avalonia source | Evidence | Size | Blockers · ADR | Rank |
|---|---|---|---|---|---|---|---|---|
| 11 | Landing page: product name, the five most recent projects, Create, Open | `Launch/LandingPageViewController.swift`, `Launch/LandingRecents.swift` | missing | — (the first launch opens empty, #479) | code reading | M | your ruling (#479) · 280 | |
| 12 | Create Story: title and location, default `~/Documents/<Story Title>/`, location mirrors the title, bundled template | `Launch/CreateStoryViewController.swift`, `Launch/StoryLocationMirror.swift`, `Workspace/StoryHome.swift`, `Workspace/StoryScaffold.swift` | partial | File ▸ New Story… asks for a folder, then a name, then runs `sharpee init` (`NewStoryAsync`) | code reading | M | · 280 | |
| 13 | Open a story: Open Project, Finder double-click, Open With, argv | `Launch/LaunchCoordinator.swift`, `Workspace/StoryTarget.swift` | built | `Shell/StoryProject.cs`, `Shell/StoryOpenRequests.cs` | `StoryProjectTests`, `StoryOpenRequestsTests`; your T-2 check, 2026-11-28 | — | · 258 D2 | |
| 14 | Open Recent | `Persistence/RecentProjectsStore.swift` | built | `ShellState.Recent` | `ShellStateTests` | — | · | |
| 15 | Session restore: open documents and the active tab, beyond the last story | `Persistence/SessionState.swift` | partial | only the last story file is kept | `ShellStateTests` (last story only) | M | · | |
| 16 | Project tree in typed artifact groups | `Project/Project.swift`, `Project/ProjectArtifacts.swift`, `Project/ProjectTreeViewController.swift`, `Project/ProjectPaneViewController.swift` | built | `Shell/ProjectPaneView.cs`, `Shell/ProjectPaneLayout.cs` | boot log `project pane: 4 file(s)`; `ProjectPaneLayoutTests` | — | · 280 D1 | |
| 17 | `--introspect` and the project manifest | `Project/IntrospectionRunner.swift`, `Project/ProjectManifest.swift` | n/a | — | TypeScript stories only since ADR-258 | — | · 184 | |
| 18 | Monorepo workspace discovery | `Workspace/WorkspaceRoot.swift`, `Workspace/StoryDetector.swift`, `Workspace/PackageDetector.swift` | n/a — **don't mirror** | — | one project is one story; monorepo mode is out of scope for the IDE | — | · 185 | |
| 19 | Toolchain resolution | `Compose/BundledToolchain.swift`, `Build/ShellEnvironment.swift`, `ComposeRunner.resolveSharpee` (workspace shim, login PATH, bundle) | partial | `RepoPaths.ToolchainRoot`: `SHARPEE_IDE_TOOLCHAIN`, then the bundle. No login-PATH tier. | `HostCapabilityTests`; boot log `toolchain:` line | S | the workspace-shim tier is **don't mirror** (ADR-185); the PATH tier is the gap · 279, 185 | |
| 20 | Chord version check and pin, with its launch warning | `Compose/ChordVersionCheck.swift` | built (2026-11-30, Phase 6): pin 4.2.0 in both heads, one `--version` read per window feeding the status bar and the About line, a non-blocking notice when the toolchain's Chord is ahead | `Shell/ChordVersionCheck.cs`, `Shell/ShellWindow.Toolchain.cs`, `Shell/NoticeDialog.cs` | `ChordVersionCheckTests` (11, incl. the real devkit `--version` equality and the cross-head pin check); boot log `chord version check: toolchain Sharpee 5.7.1 · Chord 4.2.0, app supports Chord 4.2.0 — no warning` | S | · 258 D9, 409 D7 | now |

### Editor

| # | Feature | macOS source | Avalonia | Avalonia source | Evidence | Size | Blockers · ADR | Rank |
|---|---|---|---|---|---|---|---|---|
| 21 | Editor tabs, documents, dirty state, save | `Editor/EditorViewController.swift`, `Editor/Document.swift`, `Editor/TabBarView.swift`, `Editor/SourceLocation.swift`, `Editor/ChordSource.swift` | built | AvaloniaEdit in `ShellWindow`, `Shell/EditorTabBarView.cs` | boot log `editor: lodge.story — 154 lines`; save logged by the exit-state run | — | · | |
| 22 | Syntax highlighting: dark palette | `Editor/ChordLexer.swift` (a Swift port), `Editor/SyntaxHighlighter.swift` | built | `Editor/ChordColorizer.cs` over `Hosting/ChordLexerService.cs` (the real lexer through `editor-bridge`) | `ChordLexerServiceRealPathTests`, `ChordColorizerTests` | — | · 258 D7, 351 D3 | |
| 23 | Syntax highlighting: light palette | `Editor/SyntaxHighlighter.swift`, `Theme.swift` | built (Phase 5) | `Editor/ChordColorizer.cs` draws with `ThemeTokens`' live brushes (new `tokenType`) and SyntaxHighlighter.swift's rules (properties fused to their colon, comparisons as keywords, an IFID's digits plain); the editor redraws on a flip and now re-colours on every edit, coalesced (it never did — colours went stale until a tab switch). Cost: the bridge sends the token array as base64 int32s in its one JSON line, and the index rebuild reads spans from one text snapshot | `ChordColorizerRealPathTests` (real lexer; flip to light and back), `EditorHighlightRouteTests` (typed text coloured, a burst ends right), `ChordColorizerTests` (set parity); capture `phase-5-editor-light.png` (`--light`, window only). Re-measured on the spikes' own `measure-1755.story` (frozen at `tools/ide/test-fixtures/editor-measure/`, 8,545 tokens), `EditorStylePassMeasureTests`, 2026-11-30: **2.78 ms per pass** (lexer 0.43, bridge round trip 1.33, index 1.33) and **2.48 ms per typed character**, against the spike's 7.96 ms / 7.41 ms and today's pre-change 7.85 ms / 5.76 ms | S | · 297 | |
| 24 | `of` coloured with `singular` and `plural` (#844) | `Editor/SyntaxHighlighter.swift` | built in both (Phase 5) | `Editor/ChordColorizer.cs` `FormDeclarations`; `SyntaxHighlighter.swift` `formDeclarations`. `of` is coloured only as the word straight after `singular`/`plural`, never as a keyword: prose `of` (in names, descriptions) stays plain | `SyntaxHighlighterTests.testTheWrittenFormOfColorsWithItsDeclarationAndProseOfDoesNot`, `ChordColorizerRealPathTests.the_written_form_of_colors_with_its_declaration_and_prose_of_does_not`, `ChordColorizerTests.the_form_declaration_set_equals_the_macos_heads` | S | lands in both · 409 D7.1 | |
| 25 | Line numbers | `Editor/LineNumberRulerView.swift` | built | AvaloniaEdit `ShowLineNumbers` | code reading | — | · | |
| 26 | Word wrap | `MenuBuilder.swift` View ▸ Word Wrap | built | View ▸ Word Wrap | boot log menu | — | · | |
| 27 | Auto-indent on newline | `Editor/AutoIndenter.swift` | built (Phase 5) | `Editor/AutoIndenter.cs` (`AutoIndenter`, `ChordIndentationStrategy`) | `AutoIndenterTests` (the Swift cases, ported); `EditorHighlightRouteTests.return_carries_the_indent_adds_a_level_after_a_bracket_and_undoes_as_one_edit` (Return through the headless keyboard) | S | · | |
| 28 | Bracket matching | `Editor/BracketMatcher.swift` | built (Phase 5) | `Editor/BracketMatcher.cs` (`BracketMatcher`, `BracketHighlight` — Theme.swift's translucent pair) | `BracketMatcherTests` (the Swift cases, ported); `EditorHighlightRouteTests.a_caret_beside_a_bracket_marks_its_partner_and_moving_off_clears_it` | S | · | |
| 29 | External-change detection (a file changed on disk) | `Editor/EditorViewController.swift` | built (Phase 5) | `Shell/ExternalChangeRule.cs`, `Shell/ShellWindow.ExternalChanges.cs`: a folder watcher per open file (atomic replaces seen), a burst settled 75 ms, the D9 rule; the macOS wording on the dialog. One addition: the editor's own save is told apart by the text it last read or wrote, closing a false-conflict race the macOS head has in a far smaller window | `ExternalChangeTests` (the five Swift cases, both answers, the conflict clearing while asked, save-then-type, close-tab and close-window) | M | · 306 D9 | |
| 30 | File ▸ New Import…, Edit ▸ Extract Selection to Import… | `Editor/ImportCommands.swift`, `Editor/ImportRefactor.swift` | built (Phase 4) | `Shell/ImportRefactor.cs`, `Shell/ShellWindow.Imports.cs` (menu items enabled only while a Chord file of the open story is active) | `ImportRefactorTests`, `ImportCommandTests` (including a real compose of an extracted lodge declaration); boot log `native menu: … 0 disabled` | M | · 280 | |
| 31 | Opening another story keeps or closes open files (#390) | `Editor/EditorViewController.swift`, `MainWindow.swift` | built in both (Phase 5) | `Shell/ShellState.cs` (`OpenFilesOf`, `RememberOpenFiles`), `ShellWindow.LeaveStoryAsync`/`RestoreOpenFilesAsync`; macOS `Persistence/ProjectOpenFiles.swift`, `MainSplitViewController.loadProject`. Settled as #390 asks: a switch saves the left story's unsaved edits, remembers its tabs and active tab, closes them, and reopens the arriving story's (files deleted since are skipped, the active tab kept by file). Before: the Avalonia head dropped the tabs with their unsaved edits; the macOS head kept the old story's tabs beside the new one's | `StoryOpenFilesTests`; `ProjectSwitchTabsTests` (5). Untested: the macOS failed-save branch, which raises a modal alert | S | lands in both · | |

### Compose, Problems and the bottom dock

| # | Feature | macOS source | Avalonia | Avalonia source | Evidence | Size | Blockers · ADR | Rank |
|---|---|---|---|---|---|---|---|---|
| 32 | Live compose loop and its payload | `Compose/ComposeScheduler.swift`, `Compose/ComposeRunner.swift`, `Compose/ComposeDiagnostics.swift`, `Compose/SpanText.swift` | built | `Shell/ComposeCheck.cs`, `Shell/ComposeProblems.cs`, generated `SharpeeProtocol.cs` | `ComposeProblemsTests`, `ProtocolRealPathTests` | — | · 258 D5, 352 | |
| 33 | Last-good IR retention behind the project tree | `Compose/IRTreeState.swift` | built (Phase 5) | `Shell/IRTreeState.cs` behind the Index tab, which a check now feeds: `ComposeCheck` runs `compose --json` without `--check`, as the macOS head's ComposeRunner does, so a clean compile returns its IR; a failed one keeps the last good index with a stale notice | `IRTreeStateTests` (the Swift cases, over IRs from a real compose); `ShellWindowRouteTests.a_check_keeps_the_last_good_index_stale_over_a_broken_edit` (real toolchain). The pipeline-failure path is covered by the state machine only | S | · 258 D6 | |
| 34 | Problems tab, diagnostic fixes, Fix all | `Compose/ProblemsView.swift`, `Compose/DiagnosticFixes.swift` | built | `ComposeProblems.cs`, Fix all in `ShellWindow` | `ComposeProblemsTests` | — | · 409 D7.2 | |
| 35 | Diagnostic underlines in the editor | `Editor/EditorViewController.swift` | built | `Shell/DiagnosticUnderlines.cs` | code reading | — | · 258 D5 | |
| 36 | Story index projections | `Compose/StoryIndex.swift` | built | `Shell/StoryIndex.cs` (generated `ComposeStoryIR`) | `StoryIndexTests`, `IndexNamingRealPathTests` | — | · | |
| 37 | Bottom dock: Problems, Game Errors, Log | `Build/BottomPanelViewController.swift` | built | `BottomTabs` | boot log | — | · | |
| 38 | Game Errors: Play errors symbolicated through the source map and translated | `Build/GameErrorsView.swift`, `Play/PlayErrorSymbolicator.swift`, `Play/SourceMap.swift`, `Play/SharpeeErrorTranslator.swift` | built (Phase 4) | `Shell/SourceMap.cs`, `Shell/SharpeeErrorTranslator.cs`, `Shell/PlayErrorSymbolicator.cs`, `Shell/GameErrorsView.cs`, `Shell/ShellWindow.PlayErrors.cs`; the Play page's console hook (`Hosting/PaneServer.cs`) | `SourceMapTests`, `SourceMapRealPathTests` (≈1,000 positions of a real build against Node's own decoder), `SharpeeErrorTranslatorTests`, `PlayErrorSymbolicatorTests` (WebKit and WebView2 frames), `PlayErrorsRouteTests`; boot log `game errors: 1 listed, badge 1, tab Game Errors selected` from a real thrown TypeError | M | · 181. The port found the macOS decoder's one-value-segment defect (#858), fixed in both heads (David's "2a", 2026-11-30; `SourceMapTests.testASegmentWithNoSourceEndsTheMappingBeforeIt`) | |

### Build, Test and Publish

| # | Feature | macOS source | Avalonia | Avalonia source | Evidence | Size | Blockers · ADR | Rank |
|---|---|---|---|---|---|---|---|---|
| 39 | Build: runner, Build tab output, status, closing report | `Build/BuildRunner.swift`, `Build/BuildController.swift`, `Build/BuildPanelView.swift`, `Build/BuildStatus.swift`, `Build/DataBuffer.swift` | built | `RunToolchainAsync("build")`, `Shell/StoryBuildReport.cs` | boot log `after build: built=True`; `StoryBuildReportTests` | — | · 258 D4 | |
| 40 | Build Settings sheet, persisted per project | `Build/BuildSettings.swift`, `Build/BuildSettingsStore.swift`, `Build/BuildSettingsViewController.swift` | don't mirror — **David, 2026-11-30 ("1a")** | — | code reading: nothing in the macOS head presents `BuildSettingsViewController` (no caller outside its own file) and no test references it; it builds a monorepo `./sharpee build` with a Zifmia client | M | · 180, 185 (monorepo mode out of the IDE); Zifmia is retired | |
| 41 | Run Tests with streamed results | `Test/TestRunner.swift`, `Test/NDJSONLineBuffer.swift` (`sharpee test … --json`) | built (Phase 5) | Test ▸ Run Tests (⌘U) presses the Testing tab's Run button, as the macOS head's `runTestsInSurface` does, so the tree run streams into the run column (`RunTreeTestsForSurfaceAsync`, `--tree --capture-output --capture-world --json`, lines whole through the process runner). The flat `sharpee test <folder>` into the log is gone | `ShellWindowRouteTests.running_a_built_storys_tests_streams_the_tree_run_into_the_testing_tab` (real toolchain: every line JSON, last `run-end`, exit behind the stream) and three refusal cases; boot log `— tests passed: 27 line(s) streamed into the Testing tab` | S | · 277 | |
| 42 | Publish tab: destination, streamed output, artifact with Reveal, `publish-source:` header | `Publish/PublishView.swift`, `Publish/PublishController.swift`, `Workspace/StoryHeaderPublishSource.swift` | built (Phase 4) | `Shell/PublishController.cs`, `Shell/PublishView.cs`, `Shell/ShellWindow.Publish.cs`, `Shell/StoryHeaderPublishSource.cs` (no UI reads it — none does in the macOS head either) | `PublishTabTests` (real toolchain zip, real refusal), `PublishRouteTests`, `StoryHeaderPublishSourceTests`; boot log `publish: … succeeded=True, artifact lodge-exit-state.zip 499926 bytes` | M | · 284. The save dialog is reached only by hand (no headless storage provider) | |
| 43 | Shipped Themes and Auto-Assertion: undoable story-header edits | `Workspace/StoryHeaderThemes.swift`, `Workspace/StoryHeaderAutoAssertion.swift`, `Workspace/StoryHeaderLines.swift` | built (Phase 4) | `Shell/StoryHeaderLines.cs` (`SetField`), `Shell/StoryHeaderThemes.cs`, `Shell/StoryHeaderAutoAssertion.cs`, `Shell/ShellWindow.HeaderEdits.cs` | `StoryHeaderThemesTests`, `StoryHeaderAutoAssertionTests`, `HeaderEditRouteTests` (a real build ships exactly the toggled themes); boot log `header edit: … disk untouched=True` then `undone: buffer as it was=True` | M | · 188, phase-6-fallout P-1, P-6 | |
| 44 | IFID minting and the story config sidecar | `Workspace/StoryHeaderIFID.swift`, `Workspace/StoryConfig.swift` | built (Phase 4) | `Shell/StoryHeaderIFID.cs`, `Shell/StoryConfig.cs`; reconciled on save and on a dirty close (`ShellWindow.ReconcileIdentity`) | `StoryHeaderIFIDTests`, `StoryIdentityTests` (devkit's pinned bytes; the real toolchain publishes on a save-minted identity) | M | · 309, 074 | |

### Right panel

| # | Feature | macOS source | Avalonia | Avalonia source | Evidence | Size | Blockers · ADR | Rank |
|---|---|---|---|---|---|---|---|---|
| 45 | Right-panel tab strip: Build, Play, Testing, Index, Diagnosis, Documentation, Publish, World | `Play/RightPanelViewController.swift` | built (Phase 4) | `ShellWindow.RightTab`, its names the strip's titles (`Enum.GetNames`) | boot log `right panel: 8 tab(s) — Build, Play, Testing, Index, Diagnosis, Documentation, Publish, World` | — (rows 42, 46) | · | |
| 46 | Diagnosis tab: the focused Play error, explained | `Play/ErrorDiagnosisView.swift` | built (Phase 4) | `Shell/ErrorDiagnosisView.cs` | `PlayErrorsRouteTests`; boot log `diagnosis: tab Diagnosis shown=True, badge 1, sections title / What happened / How to fix / Original error` | M | · 181 | |
| 47 | Play pane: the story's web bundle served to a web view | `Play/PlayViewController.swift`, `Play/PlayURLSchemeHandler.swift`, `Play/WebBundle.swift` | built | `Hosting/LoopbackPaneDoor.cs`, `Hosting/LocalOrigin.cs`, `Hosting/PaneServer.cs` | `PaneDoorTests`, `LocalOriginHttpTests`, `PaneServerTests`; boot log. The Play page lacked the macOS head's surface chrome (pinned seed, storage cleared before boot, client menu bar hidden, theme backfill) until Phase 4 ported it with row 48 | — | · 341 D3 | |
| 48 | Play header: status dot, Restart, Play after build, theme picker | `Play/PlayHeaderView.swift`, `Play/PlayThemeCatalog.swift` | built (Phase 4) | `Shell/PlayHeaderView.cs`, `Shell/PlayThemeCatalog.cs`, `Shell/PlaySurface.cs`, `Shell/ShellWindow.PlayHeader.cs`; the two settings in `ShellState`; `play-themes` staged by `package-avalonia.sh` | `PlayThemeCatalogTests`, `PlayHeaderViewTests`, `PlayHeaderRouteTests`, `ShellStatePlaySettingsTests`; boot log `play surface: seed=42, client menu bar display=none, data-theme=paper`, `play theme: picked modern-dark → data-theme=modern-dark, stylesheet linked=true`, `play restart: … storage marker after the reboot=null` | M | · 188 | |
| 49 | Testing tab and its view-state sidecar | `TestingSurface/TestingSurfaceViewController.swift`, `TestingSurface/TestingSessionStore.swift`, `TestingSurface/TestingBuildIdentity.swift`, `TestingSurface/TestingSurfaceWebRoot.swift` | built | `Shell/TestingSession.cs`, `Shell/TestingSessionStore.cs`, `Shell/TestingSurfacePosts.cs`, `Shell/LockStep.cs`, `Hosting/PaneRelay.cs` | `TestingSessionTests`, `TestingSessionStoreTests`, `TestingSurfacePostsTests`, `PaneRelayTests`, `LockStepTests`; boot log `cards 22`, `✓ The 1 line passes` | — | the post routes have no test (#854); a late post can cross stories (#855) · 307, 357 | |
| 50 | Index tab | `Play/IndexView.swift` | built | `Shell/IndexPaneView.cs` | boot log `index: 22 declaration(s)`; `IndexNamingRealPathTests` | — | · | |
| 51 | Documentation tab | `Docs/DocsTabViewController.swift`, `Docs/DocsTabSchemeHandler.swift`, `Docs/DocsTabWebRoot.swift` | built | served by `PaneServer` | boot log `Docs: rendered … navLinks 108`; external-link interception unverified (ADR-351 R11) | — | · 281 | |
| 52 | World tab: the strip, Map, Reach, the document and its runner | `World/WorldView.swift`, `World/WorldMapView.swift`, `World/WorldReachView.swift`, `World/WorldIndexDocument.swift`, `World/WorldIndexRunner.swift` | built | `Shell/WorldMapView.cs`, `Shell/WorldReachView.cs`, `Shell/WorldIndexSchema.cs` | `WorldReachViewTests`, `WorldIndexSchemaTests`; boot log `map still holds 5 room(s)` | — | · 321 | |
| 53 | World ▸ Incomplete: the candidate list, role bands, cards with their own fix, dismissals in `world-ignore.json`, Undescribed, part-of-speech re-heading | `World/WorldIncompleteView.swift`, `World/WorldFindingTable.swift`, `World/WorldCandidateCard.swift`, `World/WorldPhraseLocator.swift`, `World/WorldProseChunker.swift`, `World/WorldSourceEdit.swift`, `World/WorldIgnoreStore.swift` | built (Phase 3, 2026-11-29), with no `NLTagger` re-heading by ruling (d) | `Shell/WorldIncompleteView.cs`, `Shell/WorldCandidates.cs`, `Shell/WorldIndexDocument.cs`, `Shell/WorldSourceEdit.cs`, `Shell/WorldPhraseLocator.cs`, `Shell/WorldIgnoreStore.cs`, `Shell/ShellWindow.Incomplete.cs` | `WorldIncompleteRealPathTests`, `WorldSourceEditTests`, `WorldPhraseLocatorTests`; `--app-exit-state` on lodge logs `view 4/0/31/0, document .incomplete.counts 4/0/31/0 — equal=True`, and on the second launch `“study door” dismissed=True` | L | question 3 · 321 D5, D6, D11, D12, D21 to D26; 407; 410; #845 fixed in this head; #857 (two macOS defects the port found) | |

### Windows (in scope by David's Q1 ruling, 2026-11-29)

These come from the archived production plan (`docs/work/archive/chord-writer-avalonia-production/plan.md`) and its open issues. Each needs a Windows machine for its real-path test. That plan's Phase 3b was BLOCKED on exactly that (2026-09-16: "needs a physical Windows machine").

| # | Feature | Source today | Avalonia on Windows | Evidence | Size | Blockers · ADR | Rank |
|---|---|---|---|---|---|---|---|
| 54 | The vendored toolchain on Windows: Node for win-x64, the `sharpee` launcher (`.cmd` shim), the spawn path | `tools/ide/vendor-toolchain.sh` (darwin/arm64), `RepoPaths.Node` (POSIX leaf, #478) | missing | archived Phase 3b: authored on macOS, never run on Windows | M | a Windows machine · 279, 351 | |
| 55 | The pane door on Windows: the WebView2 virtual-host backend behind `IPaneDoor` | `Hosting/IPaneDoor.cs`, `Hosting/LoopbackPaneDoor.cs` (macOS) | missing | archived Phase 4: "the Windows virtual-host backend … one implementation behind the `IPaneDoor` contract"; ADR-351 Phase 7 proved WebView2 supplies the response | M | a Windows machine · 341 D3, 351 | |
| 56 | Windows packaging: a signed `Setup.exe` (`vpk --azureTrustedSignFile`), installed on a clean machine | `tools/ide/package-avalonia.sh` (macOS only) | missing | archived Phase 6, PENDING | M | your Azure Trusted Signing identity; a clean Windows machine · 279, 351 | |
| 57 | Windows menus and window chrome: no macOS App menu, so About, Settings and Quit go under Help and File; title bar and shortcuts (Ctrl, not Cmd) | `ShellWindow` `NativeMenu` (macOS shape, `Cmd+` gestures) | missing | code reading | S | · 351 | |
| 58 | PaneHost.Tests and the `--app-exit-state` run on Windows | `PaneHost.Tests`, `RunAppExitStateAsync` | missing | never run on Windows | S | a Windows machine · | |
| 59 | Repo test gates on Windows (#452 path literals, #453 path separators in the API reference, #454 flakes under turbo load) | `packages/`, `scripts/` | open issues | #452, #453, #454 | S each | `packages/` changes are discussed first · | |

### Reverse rows (the Avalonia head has it, the macOS head does not)

| # | Feature | Avalonia source | Note | Rank |
|---|---|---|---|---|
| R1 | `--app-exit-state <story>`: an unattended run of the whole authoring loop | `ShellWindow.RunAppExitStateAsync` | the macOS head's equivalent is its XCTest real-path suites | — |
| R2 | `--shell-probe`, `--pane-exit-state` and `driveFreshBoot` diagnostic scaffolding | `ShellWindow.axaml.cs`, `MainWindow.axaml.cs`, `Editor/EditorWindow.axaml.cs` | spike-era probes; #498 asks for their fate | **Removed 2026-11-29** (David ruled (a)); the two reported-defect checks moved to headless cases in `ShellWindowRouteTests` |
| R3 | Velopack installers (`.pkg`, portable `.zip`, `.nupkg`) | `package-avalonia.sh` | the macOS head ships a signed `.app` with a Sparkle feed | — |

## Measurement for question 3: what `NLTagger` adds

Both heads get their Incomplete candidates from `sharpee world-index`. Since ADR-407, that document's English extractor already includes a portable part-of-speech tagger (`compromise`). The macOS head then re-heads the candidates with Apple's `NLTagger` (`WorldProseChunker.read`). To measure what that adds, the macOS head's own `WorldIndexDocument.swift` and `WorldProseChunker.swift` were compiled unchanged into a one-off tool in the session scratchpad and run on the same documents. No repository file was changed.

| Story | Source | missing word | ambiguous | no object | Total |
|---|---|---|---|---|---|
| fernhill | `sharpee world-index` alone (what the Avalonia head shows) | 54 | 24 | 295 | 373 |
| fernhill | after the macOS `NLTagger` pass | 67 | 25 | 378 | 470 |
| lodge | `sharpee world-index` alone | 4 | 0 | 31 | 35 |
| lodge | after the macOS `NLTagger` pass | 5 | 0 | 41 | 46 |

Commands: `<stage>/toolchain/bin/sharpee world-index branch-stories/fernhill/dist/fernhill.ir.json` and the scratch lodge's `dist/lodge.ir.json`, with `jq` over `.incomplete.counts`; then `measure <document>`.

The tagger adds 97 candidates on fernhill (26%) and 11 on lodge. Most of them are no-object rows, the class the macOS head ranks into Atmosphere bands (D12). Missing word, the class that is most often real work, gains 13 on fernhill and 1 on lodge. Undescribed is 0 in every run.

## The 84 macOS test files

**With an Avalonia counterpart (21; WorldPhraseLocatorTests and WorldSourceEditTests joined in Phase 3):** ChordLexerGoldenTests → ChordLexerServiceRealPathTests · ComposeDiagnosticsTests, DiagnosticFixTests, ProblemsVisibilityTests → ComposeProblemsTests · IndexNamingRealPathTests → IndexNamingRealPathTests · StoryIndexTests → StoryIndexTests · TestingSessionStoreTests → TestingSessionStoreTests · StoryTargetTests, LaunchFlowTests, StoryDocumentTypeRealPathTests → StoryProjectTests, StoryOpenRequestsTests · RecentProjectsStoreTests, SessionStateTests → ShellStateTests · ProjectPaneCollapseTests → ProjectPaneLayoutTests · SyntaxHighlighterTests → ChordColorizerTests · TestingSurfaceRealPathTests → TestingSurfacePostsTests, TestingSessionTests, PaneRelayTests, LockStepTests (partial: the post routes are #854) · WorldIndexTests → WorldReachViewTests, WorldIndexSchemaTests, WorldIncompleteRealPathTests (the tagger cases are not ported, by ruling (d)) · WorldPhraseLocatorTests → WorldPhraseLocatorTests · WorldSourceEditTests → WorldSourceEditTests · BundledToolchainTests → HostCapabilityTests · PlayURLSchemeHandlerTests → PaneDoorTests, LocalOriginHttpTests · DocsTabRealPathTests → PaneServerTests (partial).

**None, for a feature the Avalonia head has (rows marked built or partial):** BuildRunnerTests, BuildStateFormatterTests, ComposeRunnerTests, ComposeSchedulerTests, DocumentTests, EditorFragmentTests, EditorSaveAllTests, EditorStoryIdentityTests, EditorWrapWidthTests, FontFamilyTests, AppearancePreferenceTests, SpanTextTests, SpanTextUnderlineTests, IRTreeStateTests, ProjectArtifactsTests, ProjectTreeGroupingTests, ProjectTreeFontTests, PanelRowHeightTests, SplitDividerTests, StoryIdentityTests, WebBundleTests, WindowTitleTests, StoryTitleBarTests, CreateStorySheetTests, StoryScaffoldTests, DisambiguationTests, PlaySurfaceInvalidationTests, PlaySurfaceScriptTests, RoomTextSourceRealPathTests, TestingBuildIdentityTests, TestingSurfaceExitNoteTests, TestingSurfaceManifestSeedTests, TestRunnerTests, NDJSONLineBufferTests, ShellEnvironmentTests.

**None, because the feature is missing in the Avalonia head (each goes with its row):** AppIdentityTests (2), AutoAssertionMenuTests and StoryHeaderAutoAssertionTests (43), AutoIndenterTests (27), BracketMatcherTests (28), ChordVersionCheckTests (20), EditorExternalChangeTests (29), EditorImportCommandTests and ImportRefactorTests (30), LandingPageTests (11), StoryLocationMirrorTests and StoryHomeTests (12), PlayErrorSymbolicatorTests, SourceMapTests and SharpeeErrorTranslatorTests (38, 46), PlayHeaderViewTests and PlayThemeChromeTests (48), PublishTabTests and StoryHeaderPublishSourceTests (42), SettingsWindowTests (4), ShippedThemesRealPathTests and StoryHeaderThemesTests (43), StoryHeaderIFIDTests (44), SparkleIntegrationTests (5).

**Not applicable:** DefaultsMigrationTests (10), WorkspaceRootTests (18), TestingSurfaceDiagnosisTests (the macOS capture harness; the Avalonia side is R1), TestToolchain (a test helper).

That accounts for all 84.

## The issues

| Issue | Where it lands |
|---|---|
| #479 the installed app opens empty | row 11; question 5 |
| #480 provisional identity | row 2; question 5 |
| #484 ShellWindow's save, open, build and pane methods have no xunit coverage | Phase 2 |
| #488 the earlier parity audit | superseded by this file; updated to point here when Phase 1 closes |
| #495 the ephemeral-port localStorage finding | row 49's neighbour: the panes are served from a loopback origin on a new port each run, so page storage does not persist. Needs your call; it bears on any pane that keeps state in the page. |
| #498 the fate of `driveFreshBoot` and the probe scaffolding | R2 |
| #478 `RepoPaths.Node` hard-codes the POSIX node leaf | row 19 (a Windows concern; question 1) |
| #462 the spike's four owed items | item 3 (the editor palette) is row 23. Items 1, 2 and 4 (bundle layout, replay over-run, localStorage) belong with question 1, row 47 and #495. |
| #390 opening another story closes all open files | row 31 |
| #531 ADR-321 D6a against D22 | record fix; plan Phase 6 |
| #544 play-to-write | not in the macOS head today; out unless you rule it in (question 4) |
| #653, #703 the release pairing | outside this plan (the Chord Writer release) |
| #679 value completion | neither head's editor has completion; outside this plan |
| #841 persistent in-editor lens marks | a feature in neither head; out |
| #844 `of` colouring | row 24 |
| #845 the scenery generator's bare singular | carried into row 53's port |
| #854, #855 | row 49; Phase 2 |
| #289, #296, #297 (remove Testing Play Surface from the menu; the Diagnosis tab only for Play errors; remove the bottom panel) | **don't-mirror candidates**: open macOS-head redesigns. If any lands in the macOS head, the Avalonia head follows it rather than building the old shape first. See question 4. |

## Proposed grouping

- **Phase 2 (harness)**: #854, #855, #484. Already detailed.
- **Phase 3 (World ▸ Incomplete)**: row 53, sized by question 3.
- **Phase 4 (missing surfaces)**: rows 38, 42, 43, 44, 45, 46, 30, 40.
- **Phase 5 (editor and shell)**: rows 2 to 9, 11, 12, 15, 19, 20, 23, 24, 27, 28, 29, 31, 33, 41, 48; row 5 only if question 2 says yes.

## Questions for David

1. **Platform.** Is feature-complete measured on macOS arm64 only, with the Windows and Linux slices (the archived production plan's Phases 3b, 6 and 7, and #478) left outside this plan?
2. **Updates.** Does feature-complete include Check for Updates… (row 5)? It needs a Velopack feed and hosting that do not exist.
3. **Re-heading.** The measurement above shows what the macOS `NLTagger` pass adds: +97 candidates on fernhill, +11 on lodge, and +13 and +1 in the missing-word class. Options: (a) macOS-only interop with NaturalLanguage; (b) a cross-platform tagger in C#, with its dependency health checked; (c) move the refinement into the shared extractor in `packages/lang-en-us`, so every head and every lens gets it (a platform change, mostly built by ADR-407); (d) ship without the refinement and record the difference. **Recommendation: (d) now, with (c) as a later platform discussion.** The CLI document already carries a tagger, the gain is mostly in the class the view ranks lowest, and (c) is the only option that does not leave the two heads reading different lists.
4. **Bar.** Is parity measured against today's macOS head rather than the unbuilt drafts (ADR-358, ADR-324, #544)? Which don't-mirror rows do you accept: row 18 (monorepo discovery), row 19's workspace-shim tier, and #289, #296 and #297 as "follow the redesign, not the old shape"?
5. **Identity and first launch.** Are #480 (the provisional identity) and #479 (the empty first launch) in or out?
6. **The archived production plan.** `docs/work/archive/chord-writer-avalonia-production/plan.md` still reads ACTIVE. This plan takes over its Phases 8, 10, 11, 12 and 15. Should the rest (3b, 6, 7, 9: Windows, Linux and platform findings) be marked ABANDONED, or left for a later platform plan?
7. **ADR-351 Q-4: when does the macOS app retire, and at what bar?** The evidence:
   - 53 rows: 19 built, 11 partial, 4 stub, 15 missing (row 24 is missing in both heads), 1 the same in both (row 31), and 3 n/a.
   - The gaps are 15 S, 13 M and 2 L (rows 5 and 53).
   - The Apple-only blockers are Sparkle (row 5) and NaturalLanguage (row 53, settled by question 3).
   - Everything else is a port of code the macOS head already has, with its tests.

   **Recommendation:** retire the macOS app when every "now" row reads built and Phase 6's AC-4 table matches on every test story, not at a fixed date. Until then, a macOS-head change names its Avalonia counterpart (the standing rule), and new features land in the Avalonia head first. That way the gap only closes.

## Rankings and rulings

*(David's, with the date. Phase 1 closes when every gap row has a rank and every question a ruling.)*

**Q1, 2026-11-29: "MacOS and Windows".** Feature-complete covers macOS and Windows. Rows 54 to 59 come in. Linux stays outside this plan, along with the archived production plan's Linux slice (its Phase 7 and the Linux halves of Phases 3b and 4).

**The ranking and Q2 to Q7, 2026-11-29: "1 yes".** David accepted the recommendations as written above:
- **Ranking:** every gap row is **now** (rows 2 to 4, 6 to 9, 11, 12, 15, 19, 20, 23, 24, 27 to 31, 33, 38, 40 to 46, 48, 53, and the Windows rows 54 to 59), except row 5 (Check for Updates…), which is **not now**. R2 (#498) is decided inside Phase 2.
- **Q2:** updates are out.
- **Q3:** (d). The Avalonia Incomplete view ships on the `sharpee world-index` candidates without the `NLTagger` refinement, and records the measured difference (+97 on fernhill, +11 on lodge). Moving the refinement into the shared extractor in `packages/lang-en-us` (c) is a later platform discussion.
- **Q4:** parity is measured against today's macOS head, not the drafts (ADR-358, ADR-324, #544). The don't-mirror rows are accepted: row 18 (monorepo discovery) and row 19's workspace-shim tier. For #289, #296 and #297, the Avalonia head follows the redesign if it lands, and does not build the old shape first.
- **Q5:** #479 and #480 are in. Row 2 needs David's final name, bundle id and version when its phase starts.
- **Q6:** in the archived production plan, the Linux work (Phase 7, the Linux halves of 3b and 4) and the platform findings (Phase 9) are ABANDONED, to return as their own plans. The Windows work (the Windows halves of 3b and 4, and Phase 6) and Phases 8, 10, 11, 12 and 15 are carried into this plan.
- **Q7 (ADR-351 Q-4):** the macOS app retires when every "now" row reads built and the final phase's both-heads table matches on every test story, not at a fixed date. Until then, a macOS-head change names its Avalonia counterpart, and new features land in the Avalonia head first.

**Windows access, 2026-11-29: "2 a".** The Windows real-path work runs on David's PC over SSH: Claude runs the builds, tests and installer there and quotes the output. Before the Windows phase starts, the PC needs OpenSSH Server enabled, and Claude needs its address and user.
