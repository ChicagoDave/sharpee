# Session Plan: The Avalonia head of Chord Writer is feature-complete against the macOS head

**Created**: 2026-11-29
**Plan Status**: DONE (2026-12-12, session 208556. Phases 1 to 6 are DONE. Phase 7, the Windows work, is ABANDONED here and carried into `docs/work/chord-ava-windows/plan-20261212-windows-build.md` at David's answer "a" to that plan's decision D-1. Phase 8 was ABANDONED on 2026-12-04. Every phase is terminal, so the plan is archived to `docs/work/archive/avalonia-feature-complete/`.)
**Superseded by**: docs/work/chord-manual-4-3-0/plan-20261201-chord-manual-4-3-0.md (David, 2026-12-01: "still live". The current-plan pointer moves to the Chord 4.3.0 manual; every phase here is untouched, and Phase 7 stays CURRENT and resumable once the Windows PC is reachable after 2026-12-04.)
**Overall scope**: Bring the Avalonia head (`tools/ide/PaneHost/`) to feature parity with the macOS head (`tools/ide/SharpeeIDE/`, the reference implementation), as ADR-341 D1 and AC-1 define parity: every feature of the macOS head is built in the Avalonia head or recorded as an owned, dated gap, on macOS and on Windows (David's Q1 ruling, 2026-11-29). Phase 1 audits every feature and David ranks the gaps. The build phases are then rewritten from his ranking, and the plan ends at his acceptance.
**Bounded contexts touched**: Chord Writer (`tools/ide/`): mainly the Avalonia head, measured against the macOS head. The shared web panes under `tools/ide/web/` are touched only where a host contract needs it. `packages/` is touched only after a discussion with David.
**Key domain language**: head, parity row, pane post, sidecar, Incomplete finding, candidate card

## References consulted
- `docs/architecture/adrs/INDEX.md`: rebuilt for this plan by `adr-index.sh`. It has 414 records (31 OPEN, 151 IMPLEMENTED, 52 ABANDONED, 7 IGNORE, 173 unclassified) and 0 `product` ADRs. 22 were opened: 4 IMPLEMENTED (181, 184, 185, 408), 2 OPEN (409, 410) and 16 unclassified (258, 277, 279, 280, 281, 284, 285, 297, 309, 321, 324, 333, 341, 351, 352, 358). They were chosen because their titles, Summaries or Scope lines name the IDE, Chord Writer or PaneHost. The status lines of the testing-surface records (301, 302, 304 to 308, 353, 355 to 357, 395) were read, and those records were not opened. Their constraints reach the Avalonia head only through the shared Testing pane, which this plan does not redesign. The other unclassified records have no Summary line, so they were triaged by title only (the outstanding backfill, #766). The other 29 OPEN records, including 154, were triaged by Summary: each is an unbuilt engine, language or client feature, or the superseded IDE framing. ABANDONED and IGNORE records were not opened.
- `docs/architecture/adrs/adr-351-chord-writer-host-shape.md` (DRAFT; Q-2, Q-4 and Q-6 are open): Chord Writer is carried forward on Avalonia + Velopack (D2), and the macOS app is on a path to replacement. Nothing in the ADR authorizes retiring it, and Q-4 (when it retires, and at what parity bar) is David's decision. This plan therefore ends by giving Q-4 its evidence, not by deciding it. The ADR scored R11 (Documentation tab) at 3 for "external-link interception unverified" and R17 (Appearance) at 3 for "the editor's syntax colours do not flip". Both are audit rows.
- `docs/architecture/adrs/adr-341-chord-writer-windows.md` (ACCEPTED; D2 is superseded by ADR-351): D1 makes parity the acceptance bar, with the macOS app as the reference implementation and each feature "designed once, landing twice". AC-1 sets the shape of the parity table: one row per feature under ADRs 277, 280, 281, 284, 285 and 297 and the Play, Test, Docs and World Index panes, each row either shipped or an owned, dated gap. AC-4 requires that a story opens, composes, plays and runs its test tree with the same results in both heads. D5 says protocol types are generated, never hand-mirrored.
- `docs/architecture/adrs/adr-321-world-index.md` (ACCEPTED; Amendments 1 to 3): Incomplete is a vocabulary check shipped as a candidate list with a permanent false-positive budget (D5, D6). D22 to D26 make the list act: dismissals live with the story (`world-ignore.json`), each card carries its fix, a new thing goes next to what named it, and Undescribed is a fourth class. D11's part-of-speech re-heading uses Apple's `NLTagger`, which `tools/ide/SharpeeIDE/World/WorldProseChunker.swift` imports from NaturalLanguage. There is no cross-platform equivalent, so this is a scoping question for David.
- `docs/architecture/adrs/adr-407-a-lens-reads-prose-through-the-story-language.md` (IMPLEMENTED; added by plan-review, 2026-11-29): the English noun extractor that `sharpee world-index` runs is `compromise`, a portable part-of-speech tagger, unioned with ADR-321's heuristic (D4). Both heads spawn that command, so the Avalonia head already receives tagged candidates. The Consequences say D11's `NLTagger` "now re-heads the combined English extractor's candidates", so the macOS pass is a refinement on top, and D1 lets a host refine its own view "with whatever it has". Amendment 3 has the world-index document publish the extractor's head `filters` (`headStopwords`, `minHeadLength`, `maxPhraseWords`) to Chord Writer: a head's part-of-speech pass must agree with them, and no head keeps its own copy.
- `docs/architecture/adrs/adr-358-new-story-starts-and-teaching-completion.md` (DRAFT): it would give New Story three starts, add completion, and remove the bottom dock in both heads. It is unbuilt in the macOS head, so parity is measured against today's macOS head, not against this draft.
- `docs/architecture/adrs/adr-324-ide-error-surfaces.md` (PROPOSED, with open questions): it would redesign the error surfaces and make the tab strip dynamic. It is not built in either head and is not a parity target.
- `docs/architecture/adrs/adr-181-sharpee-error-translation.md`: the Diagnosis tab's translator is a curated rule table. Each rule is unit-tested and the raw error is always kept, so a C# port carries the rules together with their tests.
- `docs/architecture/adrs/adr-185-ide-standalone-authoring-tool.md` (IMPLEMENTED): one project is one story, built by that project's own `sharpee`, and monorepo mode is out of scope for the IDE. So the scratch copy of a test story outside the repository is the author's path, and the macOS head's first toolchain tier (the workspace's own shim) is a development convenience that may be marked "don't mirror".
- `docs/architecture/adrs/adr-184-ide-project-introspection.md` (IMPLEMENTED): `--introspect` and `ProjectManifest` now serve compiled TypeScript stories only, since ADR-258 sources the tree from Chord IR. The macOS head's `IntrospectionRunner` and `ProjectManifest` are audit rows, likely "not applicable" in a Chord-only head.
- `docs/architecture/adrs/adr-297-ide-appearance.md`: appearance has System, Light and Dark, and the choice persists. The tests assert on the persisted key and on the applied appearance.
- `docs/architecture/adrs/adr-277-ide-integrated-testing.md`, `docs/architecture/adrs/adr-280-chord-writer-project-model.md`, `docs/architecture/adrs/adr-281-chord-writer-embedded-help.md`, `docs/architecture/adrs/adr-284-chord-writer-publishing.md`, `docs/architecture/adrs/adr-285-chord-writer-asset-management.md`: these are AC-1's named product ADRs, and each gets its own rows. Publish runs the resolved toolchain. The project is a real folder (`~/Documents/<Story Title>/`). The Docs tab ships inside the app. The asset kind mapping lives in one place the IDE reads, not in either head's code.
- `docs/architecture/adrs/adr-279-chord-writer-packaging.md`: the app has its own version line, bundles the exact toolchain it was built against, and updates through Sparkle on macOS. The Avalonia head has no update feed or hosting (`tools/ide/README.md`), so whether updates are in scope is a question for David.
- `docs/architecture/adrs/adr-258-ide-chord-authoring-environment.md`: Problems is fed by `compose --json`. The Avalonia editor runs the real Chord lexer through `tools/ide/editor-bridge/`, not a port.
- `docs/architecture/adrs/adr-309-tool-owned-ifid.md`: hosts mint and reconcile the IFID on their write paths. That is a header-edit capability the Avalonia head needs, and the audit checks whether it has one.
- `docs/architecture/adrs/adr-333-prose-provenance-and-play-to-write.md`: play-to-write is #544's re-land and is not built in the macOS head today. It is a row only if David rules it into parity.
- `docs/architecture/adrs/adr-352-protocol-type-generation.md`: adding a wire field means changing the TypeScript, running `repokit protocol` and committing both regenerated targets. The C# emission flattens nesting.
- `docs/architecture/adrs/adr-408-lens-findings-in-chord-writer.md` (IMPLEMENTED): a capability in one head only is not done (D1). Its record notes that PaneHost's `Editor.Select` is the one step no test reaches, for want of a headless harness. Phase 2 closes that gap.
- `docs/architecture/adrs/adr-409-singular-and-plural-forms.md` (OPEN): Amendment 1's D7 has both heads ship each Chord Writer surface: the version pin moves with the language, the fix and Fix all, the forms in the World Index, and the lens edit. #844 (`of` is not coloured) is a twin-keyword-set row.
- `docs/architecture/adrs/adr-410-create-line-holds-name-and-aka.md` (OPEN): its Scope includes `tools/ide/PaneHost` and `tools/ide/PaneHost.Tests`. Any Incomplete fix that writes a `create` line writes the new form.
- `docs/context/project-profile.md` (2026-11-24): PaneHost runs on Avalonia 12.1.2, .NET 10 and xUnit 2.9.3, in a separate .NET solution outside pnpm and Turborepo. No suite runs in CI. Its line about the macOS head's Chord pin (4.1.0) predates the ide-stable plan, which moved the pin to 4.2.0.
- `docs/context/session-20261129-0554-description-noun-lens.md`: no plan is current. Open items are #653, #703, #762 (the release pairing, released by David's approval) and #852 to #855. `plan-archive.sh` refused the dated `plan-YYYYMMDD-*.md` name, so this plan is also archived by hand.
- `docs/work/archive/ide-stable/findings.md`: the last state of both heads. PaneHost.Tests passed 229 of 229 with its variables set, and the SharpeeIDE scheme ran 665 tests with 7 skipped and 0 failures (2026-11-29). #586, #657 and #702 are fixed. The named gaps are the missing headless harness (#854), the late state post (#855) and no automated test of `--no-sign`.
- `docs/work/archive/chord-writer-avalonia-production/plan.md` (archived, still marked ACTIVE, superseded by the testing-explorer plan): its PENDING Phases 10 (shell parity audit), 11 (parity implementation), 12 (parity evidence and Q-4), 15 (Incomplete) and 8 (editor palette and cost) are the work this plan takes over. Phases 3b, 6, 7 and 9 (Windows, Linux, platform findings) are platform reach, not features.
- GH #488 (open): the menu stubs are New Import…, Extract Selection to Import…, Shipped Themes and Auto-Assertion. The last two share one missing capability: an undoable story-header edit through the editor. The right panel is missing Diagnosis and Publish; Index has been built since #488 was written. The editor, the project pane, the status bar and Settings were never compared.
- `docs/proposals/code-documentation-sweep.md` (P-1 to P-8 ACCEPTED, not planned) and `docs/proposals/docs-consolidation.md` (P-9 ACCEPTED, not planned): none of these items is IDE parity, and this plan implements none of them. `docs/proposals/phase-6-fallout.md` P-1 (theme corral) and P-6 (auto-assertion) are PLANNED under the go-live plan and are built in the macOS head. The Avalonia head's greyed Shipped Themes and Auto-Assertion items are their counterparts, and this plan does not change their proposal status.
- Product ADRs not consulted (no Scope intersection): none

## How this plan runs

Phase 1 was an audit only. Phases 2 to 8 were rewritten from David's ranking and rulings of 2026-11-29 (recorded in `docs/work/avalonia-feature-complete/parity.md`). The platform is macOS and Windows, and Linux is out. Phase 2's harness comes first, because Phases 3 to 6 pin their routes with it. Phases 3 to 6 do not depend on one another and run in number order unless David reorders them. Phase 7 takes the finished features to Windows on David's PC over SSH. Phase 8 is the evidence and his acceptance.

Standing constraints for every phase:
- `packages/` changes are discussed with David first. No file is deleted without his confirmation.
- No build or test is auto-retried. A red result is recorded and reported, and a run is never repeated to check for a flake.
- Exploring tests run on `test-stories/`. Real stories other than Dungeo do not gate, and Dungeo is not an IDE design input. No CI gate is added.
- IDE checks are automated through real-path harnesses. In the macOS head that means `TestingSurfaceRealPathTests` and its siblings. In the Avalonia head it means PaneHost.Tests run with `SHARPEE_IDE_TOOLCHAIN`, `SHARPEE_IDE_CAPABILITY_FIXTURE` and `SHARPEE_IDE_CAPABILITY_STORY` set (reference: the memory note `reference_panehost_test_env`), and `dotnet run --project tools/ide/PaneHost/PaneHost.csproj -- --app-exit-state <story>` on a scratch copy of a test story outside the repository. `DOTNET_ROOT` must be set (`tools/ide/PaneHost/README.md`). A launch that takes the desktop is announced first. David checks only native menus and window chrome, and Claude does not drive the desktop.
- The Avalonia head mirrors the macOS head: the same wording, the same refusals and the same sidecar formats. A Swift host fix names its PaneHost counterpart, and a capability in one head only is not done (ADR-408 D1).
- Testing-tab chrome is replaceable. Wire shapes and the tree format are durable, and changing them is a platform discussion. IDE protocol types are generated (`repokit protocol`), and the Avalonia head reads through the generated types (ComposeStoryIR) since #657.
- A change under `tools/ide/web/` lands in both heads: it rebuilds the bundle and runs the macOS head's real-path tests too.
- PaneHost's pinned versions (`tools/ide/PaneHost/README.md`: .NET SDK 10.0.300, Avalonia 12.1.2, WebView 12.1.0, AvaloniaEdit 12.0.0, vpk 1.2.0) change only by David's decision. A new dependency's health is checked before it is recommended.
- Every new PaneHost file carries a header comment, and every public member a doc comment (`documentationStandard` is `always`).
- Judge each choice by whether it makes a great IDE. ADR imperatives do not block it, and the ADR is amended afterwards. Where mirroring a macOS wart would make a worse IDE, the row says "don't mirror", gives the reason, and goes to David.
- Packaging: `bash tools/ide/package-avalonia.sh --arch arm64 [--no-sign]` writes `release-avalonia/arm64/work/Chord Ava.app`, and the Velopack installers go to `Releases/`.

## Phases

### Phase 1: Parity audit: every macOS-head feature against the Avalonia head, ranked by David
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: The whole product surface of the macOS head (about 19,850 lines in 17 folders and 5 root files, excluding `Generated/`), measured against the Avalonia head (about 7,760 lines in `Shell/`, `Hosting/`, `Editor/` and `Theme/`).
- **Entry state**: No plan is current. The ide-stable plan is DONE and archived, with both heads approved by David on 2026-11-29. The workspace is built (`./repokit build`) and the PaneHost capability fixture and toolchain stage are at `Sharpee 5.7.1 · Chord 4.2.0`.
- **Deliverable**: Five steps, in this order:
  - (a) **Baseline.** Set `DOTNET_ROOT`, then run each of these once and record the result:
    - `dotnet build tools/ide/PaneHost.sln`;
    - PaneHost.Tests, with its three variables set;
    - `node tools/repokit/dist/cli.js protocol --check`;
    - one `--app-exit-state` boot on a scratch copy of `test-stories/lodge` outside the repository, announced first.

    The macOS head's reference count is the ide-stable Phase 6 run (665 executed, 7 skipped, 0 failures). It is re-run in Phase 6, not here. Every failure is attributed to an IDE defect or to the environment.
  - (b) **Inventory, built mechanically, so that no source is sampled from memory.**
    - Every Swift source file under `tools/ide/SharpeeIDE/` (except `tools/ide/SharpeeIDE/Generated/`) maps to at least one row.
    - Every item in `tools/ide/SharpeeIDE/Menus/MenuBuilder.swift` gets a row. That includes the App menu (About, Check for Updates…, Settings…) and Window ▸ Bring All to Front.
    - The eight right-panel tabs in `tools/ide/SharpeeIDE/Play/RightPanelViewController.swift` (Build, Play, Testing, Index, Diagnosis, Documentation, Publish, World) and the bottom dock (Problems, Game Errors, Log) each get a row.
    - The pane message kinds each head handles for Play, Testing and Docs are compared as two lists.
    - Every sidecar and preference the macOS head writes is compared with PaneHost's by path, format and key. That includes the testing session, the World tab's ignore file (world-ignore.json), build settings, session and layout state, recents, the story location mirror and the defaults migration.
    - Every launch path is compared: the landing page, Create Story, Open Project, Finder and Open With, recents, reopen-last-story, and toolchain resolution (the macOS head's three tiers against PaneHost's variable and bundle).
    - Every editor capability is compared: highlighting, auto-indent, bracket matching, the ruler, tabs, imports, diagnostic fixes and Fix all, external-change detection, and the light palette's syntax colours.
    - The Chord version pin and its launch warning get a row.
    - The 84 files in `tools/ide/SharpeeIDETests/` are each mapped to their PaneHost.Tests counterpart or to "none", so that a behaviour pinned in one head only is visible.
  - (c) **Parity table.** Write `docs/work/avalonia-feature-complete/parity.md` (new), in the shape of ADR-341 AC-1, with one row per feature. Each row gives:
    - the macOS source;
    - the Avalonia status: built, partial, stub, missing, or not applicable;
    - the Avalonia source;
    - the evidence: a PaneHost test, an `--app-exit-state` log line, or "code reading only";
    - a size (S, M or L);
    - any blockers: an Apple-only framework (NaturalLanguage, Sparkle, CryptoKit), a `packages/` change, or a hosting need;
    - the owning ADR;
    - "don't mirror", with a reason, where mirroring would make a worse IDE (candidates include #289, #296 and #297).

    Reverse rows record what the Avalonia head does that the macOS head does not (AC-4's "the reverse holds"). Each of these issues gets a row, or a line saying why it is outside the plan: #479, #480, #484, #488 (refreshed: Index is built), #495, #498, #478, #462 (its four items), #390, #531, #544, #653, #679, #703, #841, #844, #845, #854 and #855.
  - (d) **Grouping.** The gaps are grouped into proposed build phases with tiers. The starting grouping is Phases 3 to 5 below.
  - (e) **Scoping questions for David**, at the end of `docs/work/avalonia-feature-complete/parity.md`:
    1. Is feature-complete measured on macOS arm64 only, with the Windows and Linux slices (the archived production plan's Phases 3b, 6 and 7) left outside this plan?
    2. Does it include Check for Updates…, which needs a Velopack feed and hosting that do not exist?
    3. What does the macOS head's `NLTagger` refinement (ADR-321 D11) add on top of the `compromise`-tagged candidates that `sharpee world-index` already gives both heads (ADR-407 D4)? The audit measures it on fernhill and lodge: the Incomplete candidate count from the world-index document alone, against the macOS head's count after its `NLTagger` pass. The options are then: (a) macOS-only interop with NaturalLanguage; (b) a cross-platform tagger in C#, with its dependency health checked; (c) move the remaining refinement into the shared extractor in `packages/lang-en-us` (a platform change, mostly built by ADR-407); (d) ship without the refinement and record the measured recall difference.
    4. Is parity measured against today's macOS head rather than the unbuilt drafts (ADR-358, ADR-324, #544)? And which of the "don't mirror" rows does he accept?
    5. Are the provisional identity (#480) and the empty first launch (#479) in or out?
    6. How are the archived production plan's PENDING phases dispositioned, now that this plan takes over Phases 8, 10, 11, 12 and 15?
    7. **ADR-351 Q-4, brought forward by David's ruling "b" (2026-11-29):** when does the macOS app retire, and at what parity bar? The audit's evidence goes to David with a recommendation: the gap rows and their sizes, the Apple-only blockers, and what "don't mirror" saves under each answer. It is his decision. His answer is recorded beside ADR-351 Q-4 and decides how much each "don't mirror" row is worth.

  Phase 1 ends when David has ranked every gap row (now, later or not now) and answered the seven questions. Phases 2 to 5 are then rewritten from his ranking, and #488 is updated to point at `docs/work/avalonia-feature-complete/parity.md`.
- **Files**: `docs/work/avalonia-feature-complete/parity.md` (new), `docs/work/avalonia-feature-complete/`
- **Exit state**:
  - `docs/work/avalonia-feature-complete/parity.md` holds the baseline, every row with its evidence, and David's rank beside every gap.
  - It records his dated rulings on the seven questions, Q-4 among them.
  - Phases 2 to 5 of this plan are rewritten from the ranking.
- **Demonstration**: `docs/work/avalonia-feature-complete/parity.md` shows David's rank on every gap row, with his rulings dated. Its baseline quotes:
  - one run of `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` with the variables set (its "Passed!" or "Failed!" line);
  - the protocol check's result;
  - the boot log's last line, "app exit state: done", from `dotnet run --project tools/ide/PaneHost/PaneHost.csproj -- --app-exit-state <scratch>/lodge/lodge.story`.

  The number of Swift files in the inventory equals the count printed by `find tools/ide/SharpeeIDE -name *.swift -not -path *Generated*`.
- **Demonstrated**: 2026-11-29, session 2d0adf. `docs/work/avalonia-feature-complete/parity.md` carries David's rulings of 2026-11-29. Q1 "MacOS and Windows" brought rows 54 to 59 in. "1 yes" accepted the ranking (every gap row "now" except row 5, "not now") and Q2 to Q7 as recommended. Q3 (d) means no `NLTagger` port, with the measured difference recorded (fernhill 373 → 470, lodge 35 → 46). Q7 sets the macOS app's retirement at parity, not a date. "2 a" puts Windows on David's PC over SSH. Its baseline quotes, from one run each: `Passed!  - Failed: 0, Passed: 229, Skipped: 0, Total: 229`; `protocol --check: generated protocol types match the TypeScript wire contract`; and the boot log's last line `app exit state: done` (`dotnet run --project tools/ide/PaneHost/PaneHost.csproj -- --app-exit-state <scratch>/lodge/lodge.story`). The inventory cites all 108 Swift files, matching `find tools/ide/SharpeeIDE -name '*.swift' -not -path '*Generated*' | wc -l` → 108, and maps all 84 test files. Phases 2 to 8 are rewritten from the ranking. #488 now points at `parity.md` (comment of 2026-11-29). The archived production plan's remaining phases are dispositioned per Q6. [reported by session, unverified: no event row for the PaneHost.Tests run, the protocol check or the boot; the event log holds only `dotnet build tools/ide/` "Build passed", 2026-11-29T12:48:11Z]
- **Status**: DONE

### Phase 2: Test harness: ShellWindow's pane-post routes under headless Avalonia (#854, #855, #484)
- **Tier**: Medium
- **Budget**: 250
- **Domain focus**: The routes inside `tools/ide/PaneHost/Shell/ShellWindow.axaml.cs` that take a pane post to its effect (a document write, a sidecar write, an editor selection), made testable without a desktop. Every later build phase pins its routes with this harness.
- **Entry state**: Phase 1 is DONE, and David has not ranked this phase out.
- **Deliverable**:
  - **Dependency check first.** Check the Avalonia.Headless.XUnit package at the pinned Avalonia 12.1.2 against PaneHost.Tests' xUnit 2.9.3: release date, maintenance, and whether it supports that xUnit version. If it needs a version move, stop and ask David, because a pinned version is a decision. **Checked 2026-11-29:** Avalonia.Headless.XUnit 12.1.2 depends on `xunit.v3.extensibility.core` 3.2.2, so it would move PaneHost.Tests to xUnit v3. **David ruled (a), 2026-11-29:** use the base `Avalonia.Headless` 12.1.2 (depends only on Avalonia, Avalonia.Fonts.Inter and Avalonia.HarfBuzz at 12.1.2; published 2026-09-02; 12.2.0 is the line's latest) with a hand-written xUnit 2 fixture over `HeadlessUnitTestSession.StartNew`/`Dispatch`. xUnit stays at 2.9.3.
  - **A headless harness.** It drives ShellWindow with the pane door (`tools/ide/PaneHost/Hosting/IPaneDoor.cs`) replaced by a recording door. If `NativeWebView` cannot be constructed headless, the post routes move out of ShellWindow into a class that both the window and the tests drive.
  - **#854.** Cases for the post-to-document route (the Testing tab's tree write) and the state post-to-store route (`tools/ide/PaneHost/Shell/TestingSessionStore.cs`). A case also covers the lens finding's editor selection, which is the step ADR-408's record says no test reaches.
  - **#855.** A state post from a page loaded for a previous story is dropped, not written into the next story's sidecar, and a case pins this. The macOS head is checked for the same race. If it has it, it is fixed there too, or filed.
  - **#484.** Cases for the save, open, build and pane-switch routes.
  - **#498 (parity R2).** Once the harness covers what the spike-era probes (`--shell-probe`, `--pane-exit-state`, `driveFreshBoot`) were for, list which probes the harness replaces and which `--app-exit-state` still needs. Removing any of them is a deletion, so it goes to David first. **Listed 2026-11-29 (read from `ShellWindow.axaml.cs`):** the headless harness has no web engine, so it replaces none of the web-side probes. It takes over the host-side route checks (post routes, open, save, build, pane switch). `--app-exit-state` still needs `RunPaneExitStateAsync` (its step 3), `ReportMenu`, `Frames` and `MeasureBranchVisitAsync`'s ADR-353 D4 measurement. Needed by neither: the `--shell-probe` probes (`ProbeDrawingModelAsync`, `ProbeLiveFlipAsync`, `ProbeReportedDefectsAsync`, `SamplePixel`, `Surfaces`); the standalone `--pane-exit-state` flag (its body is step 3 of `--app-exit-state`); the driveFreshBoot samplers inside `MeasureBranchVisitAsync` (the localStorage clear, the `unhandledrejection` hook, the dialog census), which still run on every `--app-exit-state`; and the `--pane-probe` (`MainWindow`) and `--editor` (`EditorWindow`) evaluation windows. Which to remove is David's ruling. **David ruled (a), 2026-11-29: remove all of it.** Done the same day: the three probes, `SamplePixel`, `Surfaces`, both flags, the samplers, and the files `MainWindow.axaml(.cs)` and `Editor/EditorWindow.axaml(.cs)`. The probe's two reported-defect checks (rail glyph contrast in both palettes, the project column collapsing to 0 and reopening at its width) moved into `ShellWindowRouteTests` as headless cases. After the removal: `dotnet test` gave `Passed! - Failed: 0, Passed: 269`, and the `--app-exit-state <lodge> --then <scullery>` run read `tests: status=tests passed`, `late post: refused as it should be — scullery's sidecar never took it.` and `app exit state: done`, in 9.3 s against 17.3 s before. The D4 measurement read `1 line · 0 fork points … clicked: no-unselected-branch-chip` on lodge, so it measures nothing on a tree without forks.
  - A Behavior Statement for each changed route, `mutation-verification` on the changed source, and an Integration Reality Statement. The recording door is scaffolding, and its real path is the `--app-exit-state` boot, extended to open a second story in the same run.
- **Files**: `tools/ide/PaneHost.Tests/PaneHost.Tests.csproj`, `tools/ide/PaneHost.Tests/ShellWindowRouteTests.cs` (new), `tools/ide/PaneHost/Shell/ShellWindow.axaml.cs`, `tools/ide/PaneHost/Shell/TestingSessionStore.cs`, `tools/ide/PaneHost/Shell/`, `tools/ide/PaneHost/Hosting/`, `tools/ide/PaneHost/Program.cs`
- **Exit state**: #854, #855 and #484 are closed with evidence. Phases 3 to 5 can pin a ShellWindow route with a test, without a desktop.
- **Demonstration**:
  - One run of `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj`, with the variables set, shows the new route cases passing and 0 failures.
  - One `dotnet run --project tools/ide/PaneHost/PaneHost.csproj -- --app-exit-state <scratch story>` opens lodge and then a second test story. Its log shows the first story's late state post refused, and the second story's sidecar unchanged by it.
- **Demonstrated**: 2026-11-29. (1) `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` with `SHARPEE_IDE_TOOLCHAIN`, `SHARPEE_IDE_CAPABILITY_FIXTURE`, `SHARPEE_IDE_CAPABILITY_STORY` and `DOTNET_ROOT` set: `Passed! - Failed: 0, Passed: 266, Skipped: 0, Total: 266`, including the 28 cases in `ShellWindowRouteTests.cs` (headless Avalonia 12.1.2, base package, xUnit 2.9.3). (2) `dotnet run --no-build --project tools/ide/PaneHost/PaneHost.csproj -- --app-exit-state <scratch>/lodge/lodge.story --then <scratch>/scullery/scullery.story`, both unbuilt scratch copies outside the repository. Its shell log reads `panes: door open for scullery, load 09d953d0…` then `testing: refused a testingSurface post from load 62af964b… — the pane shows 09d953d0…`, `late post: armed on the page of load 62af964b… (lodge's page); refused=True, refused load(s): 62af964b…` and `scullery sidecar: present, holds the late post=False`. Lodge's own loop in the same run read `tests: status=tests passed` and `test tree at exit: restored … (0 rewritten, 0 removed)`. The FAILED/OK verdict line was added to `RunSecondStoryAsync` after this run, and it changes logging only. The macOS head has no such race: `loadProject` calls `closeTestingSurface()` (`tools/ide/SharpeeIDE/MainWindow.swift:1094`), so each story gets its own controller, WKWebView, sidecar and tree URL, and the message proxy holds it weakly (`TestingSurfaceViewController.swift:270`). [reported by session, unverified: the event log's only test row is "Tests ran (status unverified)" at 2026-11-29T23:38:01Z, before the session's last source edits at 2026-11-30T00:01:50Z; the `--app-exit-state … --then` runs have no event row]
- **Status**: DONE

### Phase 3: World tab: the Incomplete view and its fix workflow (parity row 53)
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: World ▸ Incomplete, under ADR-321 D5, D6, D11, D12 and Amendment 3:
  - the role bands as tabs (D21);
  - dismissals that live with the story (D22);
  - cards that carry their own fix (D23);
  - a new thing placed next to what named it (D24);
  - the "finished?" check after each tap (D25);
  - Undescribed as the fourth class (D26).
- **Entry state**: Phase 1 is DONE (ranked "now", 2026-11-29). Phase 2 is DONE.
- **Deliverable**:
  - Replace the stub at `tools/ide/PaneHost/Shell/ShellWindow.axaml:138` with a port of the macOS head's Incomplete surface: `tools/ide/SharpeeIDE/World/WorldIncompleteView.swift`, `tools/ide/SharpeeIDE/World/WorldFindingTable.swift`, `tools/ide/SharpeeIDE/World/WorldCandidateCard.swift`, `tools/ide/SharpeeIDE/World/WorldIgnoreStore.swift`, `tools/ide/SharpeeIDE/World/WorldPhraseLocator.swift` and `tools/ide/SharpeeIDE/World/WorldSourceEdit.swift`.
  - **Re-heading, by David's Q3 ruling (d):** `WorldProseChunker.swift`'s `NLTagger` refinement is not ported. The view lists the `sharpee world-index` document's candidates, which already carry ADR-407's portable tagger. The difference measured in `parity.md` (+97 on fernhill, +11 on lodge) is recorded in the view's header comment and in PaneHost's README. The role bands (D12) are kept: whatever ranking the macOS head applies that does not depend on `NLTagger` is ported. Where a band does depend on it, the row says so and goes to David. Moving the refinement into `packages/lang-en-us` is a later platform discussion, not this phase.
  - It uses the same wording, the same world-ignore.json format, and `create` lines written in ADR-410's form. #845's fix is carried into the port.
  - The dismissal file follows ADR-321 D22, as the macOS head ships it. D6a's contrary line ("suppression is source, not sidecar") and the "stateless" Consequence are the stale record #531 names, and they are amended afterwards rather than followed.
  - The macOS head's `WorldPhraseLocatorTests`, `WorldSourceEditTests` and `WorldIndexTests` are ported to PaneHost.Tests.
  - The `--app-exit-state` probe gains the Incomplete states.
- **Files**: `tools/ide/PaneHost/Shell/ShellWindow.axaml`, `tools/ide/PaneHost/Shell/`, `tools/ide/PaneHost.Tests/`
- **Exit state**: On a test story with Incomplete findings, the Avalonia view lists the world-index document's findings (lodge: 4 missing word, 0 ambiguous, 31 no object, 0 undescribed). A card's fix applies and the story recompiles clean. A dismissal survives a relaunch. A finding reveals its source.
- **Demonstration**: `dotnet run --project tools/ide/PaneHost/PaneHost.csproj -- --app-exit-state <scratch story>` logs the Incomplete class counts, and they equal the document's `.incomplete.counts` for the same story. The log also shows a card's fix applied with a clean recompile, and a dismissal still present on a second launch. One run of `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` passes.
- **Demonstrated**: 2026-11-29, session 48017b. [reported by session, unverified: no event row for the two `--app-exit-state` launches or the 311-pass run; the summary writer's own run of `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` with the three real-path variables on the final code read `Passed!  - Failed: 0, Passed: 312, Skipped: 0, Total: 312`, finished 2026-11-30T04:14:35Z]
  - Two launches of `dotnet run --project tools/ide/PaneHost/PaneHost.csproj -- --app-exit-state <scratchpad>/stories/lodge/lodge.story` (with `SHARPEE_IDE_TOOLCHAIN` set), each ending `app exit state: done`, exit 0.
  - Launch 1 logged:
    - `incomplete counts: view 4/0/31/0, document .incomplete.counts 4/0/31/0 — equal=True; … world strip: Incomplete · 35`
    - `incomplete fix: “brass valve” + brass → line 75: "create the valve aka brass"; check: gate-clean`
    - `incomplete declare: “steps” → create the steps / a thing, singular, scenery / in the Hall; check: gate-clean`
    - `incomplete dismissed “study door” — lodge.world-ignore.json present=True`
  - Launch 2 logged:
    - `incomplete dismissal at launch: “study door” dismissed=True, lodge.world-ignore.json present=True`
    - `incomplete reveal: “study door” → selected "study door" at line 68`
  - One run of `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` with the three real-path variables set, on the final code: `Passed!  - Failed: 0, Passed: 311, Skipped: 0, Total: 311`.
  - #845 is carried in this head: declaring "tin roof" takes compose's `singular of tin rooves` fix and checks gate-clean (`WorldIncompleteRealPathTests.declaring_scenery_with_an_unsafe_ending_takes_the_languages_form_and_checks_clean`). The macOS head is still open on #845.
  - The port found two macOS defects, filed as #857.
  - All three role bands are ported: none depends on `NLTagger`, since they come from the document's role table.
- **Status**: DONE

### Phase 4: Missing surfaces: Game Errors, Diagnosis, Publish, the Play header, header edits, IFID, imports and Build Settings (parity rows 30, 38, 40, 42 to 46, 48)
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: Everything the macOS head shows that the Avalonia head greys out, stubs or omits: two right-panel tabs, the Game Errors list, the Play header, and the four `NotYet` menu items.
- **Entry state**: Phase 1 is DONE (all ranked "now", 2026-11-29). Phase 2 is DONE.
- **Deliverable**:
  - **Game Errors and the Diagnosis tab (rows 38, 46).** Ports of `tools/ide/SharpeeIDE/Build/GameErrorsView.swift`, `tools/ide/SharpeeIDE/Play/ErrorDiagnosisView.swift`, `PlayErrorSymbolicator.swift`, `SourceMap.swift` and `SharpeeErrorTranslator.swift`. The translator rules come with their tests (ADR-181): `SharpeeErrorTranslatorTests`, `SourceMapTests` and `PlayErrorSymbolicatorTests` are ported. If #296 lands in the macOS head first, the Diagnosis tab follows its redesign (Q4).
  - **The Publish tab (row 42).** A port of `tools/ide/SharpeeIDE/Publish/PublishView.swift` and `PublishController.swift`, with a destination, the toolchain's streamed output, the artifact with Reveal, and the `publish-source:` header (`StoryHeaderPublishSource.swift`). Build ▸ Publish… opens the tab. `PublishTabTests` and `StoryHeaderPublishSourceTests` are ported.
  - **The right panel's eight tabs (row 45).**
  - **The Play header (row 48).** A port of `tools/ide/SharpeeIDE/Play/PlayHeaderView.swift` and `PlayThemeCatalog.swift`: the status dot, Restart, Play after build, and the theme picker.
  - **Undoable story-header edits through the editor (row 43).** These unlock Build ▸ Shipped Themes and Test ▸ Auto-Assertion (`StoryHeaderThemes.swift`, `StoryHeaderAutoAssertion.swift`, `StoryHeaderLines.swift`).
  - **IFID and the story config sidecar (row 44).** IFID minting and reconciliation on the write paths (ADR-309): `StoryHeaderIFID.swift`, `StoryConfig.swift`.
  - **File ▸ New Import… and Edit ▸ Extract Selection to Import… (row 30).** Ports of `tools/ide/SharpeeIDE/Editor/ImportCommands.swift` and `ImportRefactor.swift`.
  - **The Build Settings sheet, persisted per project (row 40).** A port of `BuildSettings.swift`, `BuildSettingsStore.swift` and `BuildSettingsViewController.swift`, stored in the Avalonia head's application-data directory.
  - Each port uses the macOS head's wording, and its macOS tests are ported beside it. A Behavior Statement, `mutation-verification` and an Integration Reality Statement cover each surface that writes a file.
- **Files**: `tools/ide/PaneHost/Shell/`, `tools/ide/PaneHost/Editor/`, `tools/ide/PaneHost.Tests/`
- **Exit state**: The right panel has the macOS head's eight tabs. No `NotYet` item remains in the menu bar. Game Errors shows symbolicated, translated Play errors. Rows 30, 38, 40 and 42 to 46, and 48 read "built" in `docs/work/avalonia-feature-complete/parity.md`, each with its evidence.
- **Demonstration**: `grep -n "NotYet(" tools/ide/PaneHost/Shell/ShellWindow.axaml.cs` finds no call site. An `--app-exit-state` boot logs the eight right-panel tabs, a publish artifact written, the Play header's controls, and a header edit applied and undone. One run of `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` passes, with the ported translator, source-map, publish, header-edit, IFID, import and build-settings cases among the passing tests.
- **Demonstrated**: 2026-11-30, session ec784f. [verified: the summary writer's own run of `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` with the three real-path variables on the final code read `Passed!  - Failed: 0, Passed: 487, Skipped: 0, Total: 487`, finished 2026-11-30T05:15:59Z] [reported by session, unverified: the `--app-exit-state` boot and the `xcodebuild` SourceMapTests/PlayErrorSymbolicatorTests run have no event row; the log's last test row is "Tests ran (status unverified)" at 2026-11-30T04:45:24Z, before the session's last edits]
  - Rows 30, 38, 42 to 46 and 48 read "built (Phase 4)" in `parity.md`, each with its evidence.
  - Row 40 (Build Settings) reads "don't mirror", by David's ruling "1a" (2026-11-30). Nothing in the macOS head presents the sheet; it builds a monorepo command (ADR-185) with a retired Zifmia client.
  - `grep -n "NotYet(" tools/ide/PaneHost/Shell/ShellWindow.axaml.cs` finds only the helper's definition (line 400), no call site.
  - One run of `dotnet run --no-build --project tools/ide/PaneHost/PaneHost.csproj -- --app-exit-state <scratchpad>/stories/lodge/lodge.story` (with `SHARPEE_IDE_TOOLCHAIN`), exit 0, ended `app exit state: done`. It logged:
    - `native menu: 6 top-level, 38 enabled, 0 disabled`
    - `right panel: 8 tab(s) — Build, Play, Testing, Index, Diagnosis, Documentation, Publish, World`
    - `game errors: 1 listed, badge 1, tab Game Errors selected, panel shown=True`
    - `diagnosis: tab Diagnosis shown=True, badge 1, sections title / What happened / How to fix / Original error`
    - `play header: visible=True, loaded=True, restart=True, play after build=True, themes Story Default | Classic | Modern Dark | Paper | Retro Terminal | System 6`
    - `play surface: seed=42, client menu bar display=none, data-theme=paper`
    - `play theme: picked modern-dark → data-theme=modern-dark, stylesheet linked=true`
    - `play restart: loaded=True, storage marker after the reboot=null`
    - `header edit: shipped themes toggle applied=True → themes: paper; auto-assertion applied=True → room-description; disk untouched=True`
    - `header edit undone: buffer as it was=True`
    - `publish: … succeeded=True, artifact lodge-exit-state.zip 499926 bytes`
  - One run of `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` with the three real-path variables set: `Passed!  - Failed: 0, Passed: 487, Skipped: 0, Total: 487`. The passing cases include the ported translator, source-map, symbolicator, publish, publish-source, IFID and identity, themes, auto-assertion, import and Play-header cases.
  - Real-path cases on the vendored toolchain cover:
    - a published zip;
    - a refusal for a story with no identity;
    - publishing on a save-minted identity;
    - a build shipping exactly the toggled themes;
    - an extracted declaration composing clean;
    - the decoder agreeing with Node's on about 1,000 positions of a real build.
  - #858 is fixed in both heads by David's "2a": `xcodebuild … -only-testing:SharpeeIDETests/SourceMapTests -only-testing:SharpeeIDETests/PlayErrorSymbolicatorTests` gave `Executed 11 tests, with 0 failures`, `TEST SUCCEEDED`.
- **Status**: DONE

### Phase 5: Editor and compose gaps (parity rows 23, 24, 27 to 29, 31, 33, 41)
- **Tier**: Medium
- **Budget**: 250
- **Domain focus**: The Avalonia editor and the compose and test loops behind it.
- **Entry state**: Phase 1 is DONE (all ranked "now", 2026-11-29). Phase 2 is DONE.
- **Deliverable**:
  - **The light palette (row 23).** `ChordColorizer` reads `ThemeTokens` instead of its own dark constants, so the syntax colours flip with Appearance (#462 item 3, ADR-351 R17). The archived production plan's Phase 8 cost work comes with it: re-measure the per-keystroke style pass on the same 1,755-line file, then attack the two costs it attributed, the line-JSON transport to the lexer bridge and the whole-document index rebuild. The new number is recorded the way the original 7.41 ms was. This is optimization with no pass/fail bar.
  - **`of` coloured with `singular` and `plural` (row 24, #844).** This lands in both heads' keyword sets.
  - **Auto-indent and bracket matching (rows 27, 28).** Ports of `AutoIndenter.swift` and `BracketMatcher.swift`, with `AutoIndenterTests` and `BracketMatcherTests`.
  - **External-change detection (row 29).** Same behaviour and wording as the macOS head, with `EditorExternalChangeTests` ported.
  - **Opening another story keeps or closes open files (row 31, #390).** Settled once, and the same in both heads.
  - **Last-good IR retention (row 33).** A port of `IRTreeState.swift`, wherever the Avalonia head shows IR-derived structure, with `IRTreeStateTests`.
  - **Run Tests with streamed results (row 41).** `sharpee test … --json`, read with an NDJSON line buffer as `TestRunner.swift` does, with `TestRunnerTests` and `NDJSONLineBufferTests` ported.
- **Files**: `tools/ide/PaneHost/Editor/`, `tools/ide/PaneHost/Shell/`, `tools/ide/PaneHost/Hosting/ChordLexerService.cs`, `tools/ide/editor-bridge/`, `tools/ide/PaneHost.Tests/`; for row 24, `tools/ide/SharpeeIDE/Editor/SyntaxHighlighter.swift` too
- **Exit state**: Rows 23, 24, 27 to 29, 31, 33 and 41 read "built" in `docs/work/avalonia-feature-complete/parity.md`, each with its evidence. The light palette is shown in a capture of the window.
- **Demonstration**: One run of `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` passes with the ported cases. An `--app-exit-state` boot logs Run Tests' streamed results. The re-measured style-pass figure is quoted beside the original 7.41 ms. A light-appearance capture of the Avalonia window is in `docs/work/avalonia-feature-complete/`. For #844, the SharpeeIDE scheme's `SyntaxHighlighterTests` pass.
- **Demonstrated**: 2026-11-30 (session 34b89f). `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` with the three real-path variables: `Passed!  - Failed: 0, Passed: 541, Skipped: 0, Total: 541`. The SharpeeIDE scheme (full): 666 passed, 7 skipped, 0 failed, `** TEST SUCCEEDED **`, including `SyntaxHighlighterTests` (13, with the #844 case) and the new `ProjectSwitchTabsTests` (5, later run alone: 5 passed). `--app-exit-state` on a scratch copy of `test-stories/scullery` exited 0 (`app exit state: done`) and logged `— tests passed: 27 line(s) streamed into the Testing tab`. Style pass on `measure-1755.story`: 2.78 ms per pass and 2.48 ms per typed character, against the original 7.96 ms / 7.41 ms (`EditorStylePassMeasureTests`). Light capture: `docs/work/avalonia-feature-complete/phase-5-editor-light.png`. Rows 23, 24, 27 to 29, 31, 33 and 41 read "built" in `parity.md`. [verified: the summary writer's own run of `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` with the three real-path variables on the final code read `Passed!  - Failed: 0, Passed: 541, Skipped: 0, Total: 541`, finished 2026-11-30T09:48:05Z, after the last source edit at 09:38:17Z] [reported by session, unverified: the SharpeeIDE scheme run, the `ProjectSwitchTabsTests` re-run, the `--app-exit-state` boot and the `EditorStylePassMeasureTests` figures have no passing event row; the log's last test row is "Tests ran (status unverified)" at 2026-11-30T05:48:36Z]
- **Status**: DONE

### Phase 6: Application shell and launch gaps (parity rows 2 to 4, 6 to 9, 11, 12, 15, 19, 20)
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: The window around the panes and the way an author gets into a story.
- **Entry state**: Phase 1 is DONE (all ranked "now", 2026-11-29). Phase 2 is DONE. For row 2, David supplies the final name, bundle id and version (#480).
- **Deliverable**:
  - **Identity (row 2, #480).** David's name, bundle id and version, set in `package-avalonia.sh` and wherever the app shows them, with `AppIdentityTests` ported. **David ruled, 2026-11-30:** the name is "Chord Ava" (chosen after a "web version" qualifier was set aside, the head being a native desktop app). The bundle id follows as `net.sharpee.chord-ava`, the application-data folder as `ChordAva`, and the version stays on Chord Writer's `project.yml` line, so the head sits beside the Swift app until it retires.
  - **About and Settings (rows 3, 4).** An About window, and a Settings window holding the macOS head's sections, including "reopen last story at launch", with `SettingsWindowTests` ported. On macOS they live in the App menu.
  - **Window ▸ Bring All to Front (row 6).**
  - **The window title from the composed story (row 7).** With `WindowTitleTests` and `StoryTitleBarTests` ported.
  - **Appearance and Font persisted (rows 8, 9).** In the Avalonia head's application-data directory. Font applies to the editor, the story pane and the right panel's text, as in the macOS head. `AppearancePreferenceTests` and `FontFamilyTests` are ported.
  - **The landing page and first launch (row 11, #479).** A port of `LandingPageViewController.swift` and `LandingRecents.swift`, with `LandingPageTests`.
  - **Create Story (row 12).** Title and location, defaulting to `~/Documents/<Story Title>/`, with the location mirroring the title and the bundled template (`CreateStoryViewController.swift`, `StoryLocationMirror.swift`, `StoryHome.swift`, `StoryScaffold.swift`). `CreateStorySheetTests`, `StoryLocationMirrorTests`, `StoryHomeTests` and `StoryScaffoldTests` are ported.
  - **Session restore (row 15).** Open documents and the active tab, as `SessionState.swift` keeps them.
  - **Visual session state (row 15a, added 2026-11-30).** The rest of `SessionState.swift`: the window frame, the two pane widths, the project pane and bottom panel shown or hidden, and the right panel's tab. The audit missed it; David ruled it into this phase ("a", 2026-11-30), since the Settings window already says it is remembered.
  - **Toolchain resolution (row 19).** The login-PATH tier is added after the environment variable and before the bundle. The workspace-shim tier is not mirrored (Q4).
  - **The Chord version check and pin (row 20).** A port of `ChordVersionCheck.swift` with its launch warning and `ChordVersionCheckTests`. The pin moves with the language from now on, in both heads (ADR-409 D7).
- **Files**: `tools/ide/PaneHost/`, `tools/ide/PaneHost.Tests/`, `tools/ide/package-avalonia.sh`
- **Exit state**: Rows 2 to 4, 6 to 9, 11, 12, 15, 19 and 20 read "built" in `docs/work/avalonia-feature-complete/parity.md`, each with its evidence.
- **Demonstration**: One run of `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` passes with the ported cases. An `--app-exit-state` boot on a fresh scratch story logs the landing page, Create Story writing `~/Documents`-shaped defaults (into a scratch home), the version check's result, the resolved toolchain tier, and a session restored on a second launch. The macOS App menu's About and Settings items appear in the boot log's menu dump.
- **Demonstrated**: 2026-11-30, session 97b0a9. `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` with the three real-path variables, 23:07 CST, after the last source edit: `Passed!  - Failed:     0, Passed:   701, Skipped:     0, Total:   701`. Two `--app-exit-state` boots on a fresh scratch copy of `test-stories/scullery`, 23:06 CST (before the last edit, which added a save counter read only by a test), both exit 0 and ending `app exit state: done`. First boot: `chord version check: toolchain Sharpee 5.7.1 · Chord 4.2.0, app supports Chord 4.2.0 — no warning`; `toolchain: …/stage/toolchain/bin/sharpee (tier: SHARPEE_IDE_TOOLCHAIN)`; `Chord Ava (11: About Chord Ava, -, Settings…, -, Services, -, Hide Chord Ava, Hide Others, Show All, -, Quit)`; `landing page: Chord Ava — Recent Projects (3: fernhill, Sharpee Capability Fixture, lodge); buttons: Close Chord Ava, Open…, Create Story`; `create story: “The Probe: Part 1” defaults to ~/Documents/The Probe- Part 1`; `create story: scaffolded into the scratch home …/create-story-home/The Probe- Part 1 — .gitignore, the-probe-part-1.config.json, the-probe-part-1.story`. Second boot: `layout: restored window 1400x900, project pane 220px, right panel 440px`; `editor: reopened 1 file(s) scullery had open`; `layout: replayed for scullery — project pane shown, bottom panel shown, right tab Testing`. Rows 2 to 4, 6 to 9, 11, 12, 15, 15a, 19 and 20 read "built" in `parity.md`. Not demonstrated: the login-PATH and bundle toolchain tiers in an installed app (no `sharpee` on this machine's PATH, no bundle packaged). [verified: the summary writer's own run of `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` with the three real-path variables on the final code read `Passed!  - Failed:     0, Passed:   701, Skipped:     0, Total:   701`, finished 2026-12-01T05:09:30Z, after the last source edit at 05:07:16Z] [reported by session, unverified: the two `--app-exit-state` boots have no event row; the log's last test row is "Tests ran (status unverified)" at 2026-12-01T05:07:51Z]
- **Status**: DONE

### Phase 7: Windows: toolchain, pane door, menus, tests and the signed installer (parity rows 54 to 59)
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: The Avalonia head on Windows, run on David's PC over SSH (his ruling "2 a", 2026-11-29).
- **Entry state**: Phase 1 is DONE. Phases 3 to 6 are DONE, so the features being taken to Windows exist. The PC has OpenSSH Server enabled, and Claude has its address and user. For row 56, David's Azure Trusted Signing identity is available.
- **Deliverable**:
  - **Access check first.** One SSH round trip to the PC records its Windows version, architecture, .NET SDK, and whether `vpk` and Node are present. A missing prerequisite is installed only with David's yes.
  - **The toolchain on Windows (row 54).** `vendor-toolchain.sh`'s Windows half (Node for win-x64, the `sharpee` launcher as a `.cmd` shim, the spawn path), and `RepoPaths.Node` resolving the platform's leaf (#478). The archived production plan's Phase 3b evidence (`evidence/phase-3b-toolchain-portability.md`) is the starting point. Real path: one `compose` and one `build` from the assembled toolchain on the PC.
  - **The pane door on Windows (row 55).** `LoopbackPaneDoor`, the door macOS uses, with `PaneDoorTests` and `PaneServerTests` passing on the PC. *(Changed by David's ruling of 2026-12-01, recorded under "Row 55" in `docs/work/avalonia-feature-complete/parity.md`. This line first read "The WebView2 virtual-host backend behind `IPaneDoor`". That backend is now a recorded upgrade outside this phase, and row 55 reads "don't mirror, for now" in place of "built".)*
  - **Windows menus and chrome (row 57).** Ctrl gestures. About and Settings under Help and File. A Windows title bar.
  - **The suites on Windows (row 58).** PaneHost.Tests and one `--app-exit-state` run on a scratch test story, both on the PC.
  - **Repo test gates on Windows (row 59, #452, #453, #454).** These touch `packages/` and `scripts/`, so they are discussed with David before any edit.
  - **The signed installer (row 56).** `vpk --azureTrustedSignFile` builds a signed `Setup.exe` against David's identity, which is installed on a clean Windows machine (not the PC that built it, unless David rules otherwise). A story created on macOS opens, composes and plays unchanged in the installed app (AC-4). Rule 13a applies ("deploy" class): the real-path test is the actual signed installer, actually run.
  - David checks the Windows menus and window chrome himself.
- **Files**: `tools/ide/vendor-toolchain.sh`, `tools/ide/package-avalonia.sh` (or a Windows sibling), `tools/ide/PaneHost/Hosting/`, `tools/ide/PaneHost/Shell/ShellWindow.axaml.cs`, `tools/ide/PaneHost.Tests/`
- **Exit state**: Rows 54 to 59 read "built" in `docs/work/avalonia-feature-complete/parity.md`, each with output quoted from the PC. The signed installer has been run on a clean machine, and David has checked the Windows chrome.
- **Demonstration**: Quoted from the PC over SSH: one run of `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` with its "Passed!" line; one `--app-exit-state` run ending `app exit state: done`; the toolchain's `sharpee --version`; and the signed `Setup.exe`'s signature check and install log from the clean machine. David's dated result on the Windows chrome is recorded.
- **Demonstrated**: 
- **Status**: ABANDONED (2026-12-12, session 208556, carried into `docs/work/chord-ava-windows/plan-20261212-windows-build.md`. Offered "mark it ABANDONED, carried into this plan" or "leave it live and have this plan cite it" as that plan's decision D-1, David: "a". Rows 54 to 58 go with it. Row 59 (#452, #453, #454) is not carried and stays as those three open issues. Nothing in this phase was demonstrated here: rows 54 and 57 read "partial" in `parity.md` from 2026-11-30, written and tested on the Mac only. It was CURRENT from 2026-11-30.)

### Phase 8: Parity evidence and David's acceptance
- **Tier**: Medium
- **Budget**: 250
- **Domain focus**: Both heads as a whole, on macOS and Windows, judged against `docs/work/avalonia-feature-complete/parity.md`.
- **Entry state**: Phases 2 to 7 are each DONE, or ABANDONED by David's ruling.
- **Deliverable**:
  - **AC-1.** Every row in `docs/work/avalonia-feature-complete/parity.md` reads "built" or is an owned, dated gap.
  - **AC-4.** A scratch copy of each test story with a tree is opened in both heads, composes, plays and runs its test tree, with the same results. The macOS side comes from the capture harness (`tools/ide/SharpeeIDETests/TestingSurfaceDiagnosisTests.swift`, run with `SHARPEE_DIAGNOSIS_OUT` set) and the Avalonia side from `--app-exit-state` logs on macOS and on the PC. The results are compared in one table.
  - **Suites, one run each:** the SharpeeIDE scheme (pinned invocation), the surface vitest suite, PaneHost.Tests with its variables set (on macOS and on the PC), and `bash tools/ide/package-avalonia.sh --arch arm64 --no-sign`, followed by an `--app-exit-state` launch of the packaged bundle.
  - **David's check.** A checklist of the Avalonia head's native menus and window chrome for David to check himself, with his result recorded.
  - **Documents.** `tools/ide/PaneHost/README.md`'s "What is not here yet" and `tools/ide/README.md`'s table of heads are updated, and #488 is closed.
  - **Q-4.** David ruled on ADR-351 Q-4 in Phase 1 (question 7). Here the parity evidence is checked against that ruling, and if it no longer holds, that goes to him. ADRs whose imperatives the build departed from are listed for amendment and amended at his word: ADR-341 (D4, AC-2, AC-5 and the tree-sitter Consequence point to ADR-351 D3 and `tools/ide/PaneHost`) and ADR-321 (a note beside D6a and the "stateless" Consequence pointing to D22, closing #531), unless David has had them amended earlier.
  - **Acceptance.** David's acceptance, or the gaps he still wants closed, is recorded in his words with the date. The gaps he names reopen as new phases. On acceptance the plan is archived by hand (`git mv` to `docs/work/archive/`, then remove `docs/context/.current-plan`), because `plan-archive.sh` refuses the dated name.
- **Files**: `docs/work/avalonia-feature-complete/parity.md`, `tools/ide/PaneHost/README.md`, `tools/ide/README.md`
- **Exit state**: `docs/work/avalonia-feature-complete/parity.md` carries David's dated acceptance, the AC-4 table and the final suite counts. The plan is ready to archive.
- **Demonstration**: `docs/work/avalonia-feature-complete/parity.md` shows David's dated acceptance beside the AC-4 table, which has matching results per test story in both heads. It also quotes one run each of `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj`, `npx vitest run --root tools/ide/web/testing-surface`, the SharpeeIDE scheme's "Executed N tests" line, and `bash tools/ide/package-avalonia.sh --arch arm64 --no-sign` ending "package-avalonia: OK (arm64)".
- **Demonstrated**: 
- **Abandoned, 2026-12-04 (session cb5dbb), on David's ruling.** His words: "for now, let's retire the Swift work. it's unofficially reference material"; "we don't need parity anymore - the Ava IDE seems to be feature complete"; and, asked whether to mark this phase abandoned with those words as the acceptance and leave Windows live, "yes, abandon phase 8 and keep windows". The both-heads comparison (AC-4) was never run and now has no second head to run against. The ruling is recorded in `docs/work/avalonia-feature-complete/parity.md` under "Parity retired".
  - **Left without an owner by this, and not done:** the Documents bullet (`tools/ide/PaneHost/README.md`'s "What is not here yet", `tools/ide/README.md`'s table of heads, closing #488) and the Q-4 bullet's ADR amendments (ADR-341, and ADR-321 for #531).
  - **Phase 7 (Windows) is untouched and stays CURRENT.** Its entry state does not depend on this phase.
- **Status**: ABANDONED (2026-12-04, David: "yes, abandon phase 8 and keep windows")
