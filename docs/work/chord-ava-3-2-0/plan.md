# Session Plan: Sharpee 5.8.4, Chord 4.5.0 and Chord Ava 3.2.0 made ready together, then published

**Created**: 2026-12-28
**Plan Status**: ACTIVE
**Approved**: 2026-12-28, David, session f715a6: "approve the plan with all three recommendations". `/devarch:plan-review` found no contradiction before it.
**Overall scope**: Sharpee 5.8.4 and Chord 4.5.0 are cut and not published, and Chord Ava 3.2.0 (the Language tab, ADR-422) is set in the repository. They publish together (David, 2026-12-26). This plan gets everything built and checked before the npm publish: the workspace and the whole PaneHost suite at the release commit, the Language page's screenshot, the four installers, the download card, the release note's last line, and the language phase. After the language phase come the npm publish, the release note's move to `docs/releases/`, and the site deploy with the four files. Goal, David, 2026-12-28, answering "want me to run the npm publish for real?": "i would get everything lined up for the current version set". Issues 1043 and 1046.
**Bounded contexts touched**: N/A (a release: an npm publish, an app release built from code already on `main`, one screenshot on a site page, and a site deploy; no `packages/` change is planned)
**Key domain language**: N/A. Working vocabulary: release commit, build commit, bundled toolchain, Docs tab bundle, release folder, hand-off folder, download card, live check.

## References consulted
- `docs/architecture/adrs/INDEX.md`: the ADR index, rebuilt for this plan by `adr-index.sh`. 426 records: 49 OPEN, 298 IMPLEMENTED, 70 ABANDONED, 9 IGNORE, 0 unclassified; none of kind `product`, so every record was a candidate. Opened: all 49 OPEN records, read to their Consequences with a scratch script that printed every line naming a release, a download, the Docs tab, a deploy, the toolchain, Windows, npm, a version, a screenshot or the site (six have no Consequences section: ADR-016, 034, 100, 112, 127 and 364); and the 10 IMPLEMENTED records below, whose Summaries bear on an npm publish, an app release or the deploy. ABANDONED and IGNORE records were not opened. Since the 3.1.4 plan read the index on 2026-12-21, ADR-418 to ADR-422 were added.
- `docs/architecture/adrs/adr-081-npm-release-strategy.md` (IMPLEMENTED): every package publishes under `@sharpee` at one version, through tsf and `.github/workflows/publish-npm.yml`. The publish here is that workflow, not a step on the Mac.
- `docs/architecture/adrs/adr-257-chord-language-version.md` (IMPLEMENTED): the Chord version moves once per npm publish. It moved to 4.5.0 in the cut, so nothing moves here.
- `docs/architecture/adrs/adr-422-chord-ava-shows-a-language-packages-phrases.md` (IMPLEMENTED): the tab reads `sharpee messages` (schema 2) and `sharpee preview` from the toolchain, and with an older `sharpee` it asks for a newer one (criterion 31). So the tab works in an installed app only through the bundled 5.8.4 toolchain. Its Consequences also say the release note tells authors that removing a variable or marking one required can stop a story compiling; the draft's last Upgrading item does.
- `docs/architecture/adrs/adr-412-chord-ava-windows-release-by-hand.md` (IMPLEMENTED): a Windows release needs David's PC, a person at it, and the `.azure/` folder there; "The plan that makes a release says which commit each is built at." The publishing workflow publishes npm packages only.
- `docs/architecture/adrs/adr-279-chord-writer-packaging.md` (IMPLEMENTED): the app versions on its own line beside the Sharpee and Chord versions, packaging needs David's Apple credentials on the build Mac, and bundling ties toolchain updates to app updates. No update feed is published (its dated note of 2026-12-21).
- `docs/architecture/adrs/adr-281-chord-writer-embedded-help.md` (OPEN): pages reach writers only through app releases, which is why D1 matters; the packagers refuse a Docs tab bundle for another Chord version.
- `docs/architecture/adrs/adr-154-sharpee-ide.md` (OPEN): "a release cadence tied to Node/Sharpee releases" describes this release and does not constrain it.
- `docs/architecture/adrs/adr-417-the-workspace-compiles-with-typescript-7-1-only.md` (IMPLEMENTED): building needs Node 22.12 or later, on the deploy host and the Windows PC as well. The PC printed v24.19.0 at 3.1.4.
- `docs/architecture/adrs/adr-341-chord-writer-windows.md` and `docs/architecture/adrs/adr-351-chord-writer-host-shape.md` (IMPLEMENTED): one Avalonia codebase for three platforms, and the Windows file built on a Windows host with no cross-compile.
- `docs/architecture/adrs/adr-191-play-it-now-browser-playground.md` (IMPLEMENTED): the hosted playground is pinned to each platform release; `website/deploy.sh` builds it from the workspace and stops on a stale one unless `--allow-stale-playground` is given.
- `docs/architecture/adrs/adr-232-chord-first-web-presence.md` (IMPLEMENTED): one Next.js site on David's server; versions show as plain X.Y.Z.
- OPEN records read to their Consequences with no bearing on this plan, because each is an unbuilt engine, language, client or IDE proposal: ADR-016, 034, 040, 043, 049, 057, 061, 083, 098, 100, 102, 103, 111, 112, 116, 122, 127, 136, 139, 147, 171, 217, 219, 220, 223, 225, 243, 246, 263, 285, 311, 316, 317, 319, 323, 324, 331, 333, 354, 358, 359, 363, 364, 381, 406, 418, 419. The flagged lines of ADR-111, 171, 418 and 419 are about versions and downloads of things not built.
- `docs/work/archive/chord-ava-3-1-4/plan-20261221-chord-ava-3-1-4.md`: the last release plan, read in full. This plan reuses its commands, checks and order, and its Windows steps less issue 986's one-time rebuild, which is done. Its rulings applied to that plan alone.
- `docs/context/project-profile.md` (generated 2026-12-21, seven days old): `PaneHost.sln` sits outside `./repokit` and turbo; publishing is the only CI exception; `website/` is outside the workspace. Its version line predates the 5.8.3 and 5.8.4 cuts.
- `docs/context/session-20261228-0357-main.md` (this session, f715a6): the release commit, David's try of the tab ("looks good"), the merged release note, "Do not deploy sharpee.net from main yet", and PaneHost.Tests not yet run after the version change. `docs/context/session-20261227-0020-main.md`: the last full PaneHost pass, 1,439 of 1,439 in 13 parts. `docs/context/archive/session-20261221-2053-main.md`: how 5.8.3 was published and checked (dry run, publish, 34 packages, the registry's lag).
- `docs/work/release-5.8.4/release-note-draft.md`: the draft, which moves to `docs/releases/` once 5.8.4 is on npm.
- GitHub issues 1043 and 1046 with their comments; 878, 888, 917, 966, 967, 968, 975, 980, 985, 987, 988 and 1053, read with `gh issue view`.
- `docs/proposals/code-documentation-sweep.md` (P-1 to P-8 ACCEPTED) and `docs/proposals/docs-consolidation.md` (P-9 ACCEPTED, held by David). This plan implements no proposal item.
- Product ADRs not consulted (no Scope intersection): none

## Where things stand (measured 2026-12-28)

- **The release commit is `898568e66`**, pushed. It sets `CFBundleShortVersionString` "3.2.0" and `CFBundleVersion` "19" (`tools/ide/project.yml:277` and `:278`), `website/src/lib/versions.json` (sharpee 5.8.4, chord 4.5.0, chordWriter 3.2.0), and the Docs tab bundle (173 pages, Chord 4.5.0). `HEAD`, `e4d59608c`, adds only a session file. After it: the Docs tab suite 58 of 58, the website build exit 0, `test:ci` 74 of 74.
- **The versions agree.** `packages/chord/src/version.ts:544` reads 4.5.0 and the app's pin, `tools/ide/PaneHost/Shell/ChordVersionCheck.cs:41`, reads "4.5.0". `packages/devkit/package.json` and the other packages read 5.8.4 (cut `22023f659`, 2026-12-25). npm has 5.8.3 for all 34. The dry run 52275621290 on `e4d59608c` succeeded with 34 packages at 5.8.4; nothing is published.
- **The installers do not wait for npm.** `tools/ide/vendor-toolchain.sh:290` builds the bundled toolchain with `pnpm --filter @sharpee/devkit deploy --prod` from the workspace, and the Node runtime is the committed 22.23.1 archive (`:86`). Its one registry fetch is `npm pack` of esbuild's compiler for another architecture (`:377`), a third-party package checked against the lockfile's hash. No `@sharpee` package is fetched.
- **What 3.2.0 carries that 3.1.4 lacks**: the Language tab and the 5.8.4 toolchain. `git diff --stat cc5b15377 898568e66` (3.1.4's release commit) changes 63 files under `tools/ide` and 435 under `packages`. The .NET runtime pin stays 10.0.16 (`tools/ide/PaneHost/PaneHost.csproj:23`). Since 3.1.4 the lockfile gained one workspace link and `tools/repokit` changed in six files, so the PC runs `pnpm install` and rebuilds repokit before it builds.
- **The Language page has no screenshot.** `website/src/components/screenshot.tsx` registers seven images; its line 33 says "All are of Chord Ava 3.1.1". The Docs tab build copies `website/src/images` whole (`tools/ide/web/docs-tab/build.mjs:334`, 11 images today) and takes alt text from that registry (`:199`). Every packager rebuilds the bundle from the checkout (`tools/ide/package-avalonia.sh:185`), so a screenshot committed after the build commit is not in the 3.2.0 apps. PaneHost.Tests reads nothing from the Docs tab bundle (no test file names it).
- **The release note** has Status DRAFT. The site shows only the first paragraph under "What shipped" and the Details bullets (`website/scripts/sync-releases.mjs`). Both name Chord Ava; neither names 3.2.0 (D2). The title does not name the Language tab; David approved the draft as it reads on 2026-12-28 ("yes, set Chord Ava to 3.2.0 and commit"), so it stays. The Docs tab has no releases page, so the note is not in the app.
- **No deploy from `main` yet.** Since `898568e66`, `versions.json` names 3.2.0 and 5.8.4 while the server holds the 3.1.4 files and npm 5.8.3. A deploy now would link four files the server does not have and teach 4.5.0 words the published compiler does not know (issue 1043).
- **The download card** (`website/src/components/download-card.tsx`): sizes at lines 86, 106, 120 and 127; the Linux SHA-256 at 87; the byte-count comment at 57 and 58; the macOS minimum comment at 59 and 60; the Linux survey date at 72; the Windows Sandbox date at 98. Every file name is built from `versions.chordWriter`.

## Decisions for David

**D1. When the Language page's screenshot goes in (issue 1046).** Needed before Phase 2.
- (a) Before the installers. The screenshot, its caption and its alt text are committed with the rebuilt Docs tab bundle, and that commit is the one all four installers are built at, so the app's Docs tab and the site show the same page. The PC and the Mac wait for the capture and one commit. If the language phase rewords the caption or alt text, the 3.2.0 apps keep the earlier words.
- (b) After the installers, before the deploy. The installers are built at `898568e66`, and the screenshot reaches the site only. The app's Language page has no picture until the next Chord Ava release. Phase 2 moves after Phase 4.
- Recommendation: (a). It is one image and one commit, and pages reach the app only through a release (ADR-281).
- **Ruling**: (a), David, 2026-12-28 (session f715a6): "approve the plan with all three recommendations".

**D2. The release note names Chord Ava 3.2.0.** Needed before Phase 4.
- (a) The Details bullet "**Chord Ava has a Language tab.**" begins "**Chord Ava 3.2.0 has a Language tab.**", in wording David approves; nothing else in the note changes.
- (b) The note stays as it is.
- Recommendation: (a), so an author can tell which download has the tab.
- **Ruling**: (a), David, 2026-12-28 (session f715a6): "approve the plan with all three recommendations". The words shown to David were "Chord Ava 3.2.0 has a Language tab".

**D3. Issue 1053, the stdlib reference page's message names.** Needed before Phase 2, because a fix would have to be in the build commit to reach the app.
- The page lists nine message names that no message has and leaves out 42. The names were wrong before this release and are on the live site now, so the deploy makes nothing worse.
- (a) Leave it out of this release; the issue stays open.
- (b) Correct the page by hand against `sharpee messages`, as a phase before Phase 2, so the correction is in the build commit.
- Recommendation: (a). The issue's own fix is to generate the tables, which is separate work.
- **Ruling**: (a), David, 2026-12-28 (session f715a6): "approve the plan with all three recommendations".

## Approach

- **The plan is pushed when David approves it**, so the PC can read Phase 3 after a pull. That commit changes nothing the apps are built from.
- **The build commit.** All four installers are built at one commit (ADR-412): Phase 2's commit under D1 (a), `898568e66` under D1 (b). Either way it is the last commit that changed `tools/ide/project.yml` or `tools/ide/PaneHost/Resources/docs-tab/`, which is how the PC finds it, and the main session also sends David its hash. Phase 1's results hold for it, because the two commits differ only under `website/`, the Docs tab bundle and `docs/`. The Mac does not pull until its runs are done; if it must, `git diff --stat` from the build commit to `HEAD`, outside `docs/`, prints nothing, and anything else stops for David.
- **Order.** Phases 1 and 2, then Phases 3 and 4, which run on different machines and may overlap; they are completed in order. The card needs Phase 3's file. Phase 5, the language phase, is the last phase and comes before anything is published. All four files go up together (David's ruling "a" on issue 929).
- **The release comes after the phases.** ADR-0065 puts no phase after the language phase, so the npm publish, the release note's move and the deploy are written below the phases, under "The release, after Phase 5". Each step has its checks and a Record line. The plan stays ACTIVE until the last step is recorded, and is archived then. The order is fixed: the npm publish first, because the site's guide teaches Chord 4.5.0 and only a published 5.8.4 compiler reads it; then the release note moved to `docs/releases/`, because the site's /releases page is built from that folder; then the deploy.
- **A rewrite in Phase 5 after the installers are built** reaches the site at the deploy. Under D1 (a), a reworded caption or alt text is not in the 3.2.0 apps, and the commit that carries it rebuilds the Docs tab bundle so the repository matches the site (issue 889).
- **Steps that need David.** The rulings and approval. His word for each commit and push. Phase 2: at the keyboard for the capture (or he takes it himself). Phase 3: the whole of it, at the PC. Phase 4: the Mac unlocked for the disk image step and the app launch, a keychain prompt if one appears, the transfers share mounted, and the D2 wording. Phase 5: a ruling on each sentence the second reading reports in the plan's own lines. The release: his word for the npm publish and for the deploy, the plover SSH master connection opened from a terminal, and his word before anything on the server is restored.
- **The server's checkout (issue 980).** It is read before the deploy without change; a modified tracked file stops the deploy for David. Issue 878's signature in the server's client build also stops it.
- **Platform and versions.** No change under `packages/`, to the Chord language or to the app's Chord pin. No version moves: 5.8.4, 4.5.0 and 3.2.0 (build 19) are set.
- **Tests.** Phase 1 runs the whole PaneHost suite and the workspace build at the release commit. The commit gate runs `test:ci` before each commit. The bundled toolchain is an owned dependency (rule 13a), tested where it ships: each packager's proof, the macOS app's launch with the real-page judge, its `sharpee messages` from inside the app, the Linux launch and six-distribution survey, and the Windows clean-machine run.
- **Edits** are exact strings with the Edit tool. **Failures** are reported and the work waits; nothing is retried in a loop, and a notarization left "In Progress" past the script's 15 minutes is re-run only at David's word. Findings go to GitHub issues.
- **Deletions.** None by Claude. The PC's restores of the files its build rewrites are David's steps. The deploy deletes nothing, so the 3.1.4 files stay on sharpee.net. The release note's `git mv` leaves `docs/work/release-5.8.4/` empty, and git drops the empty folder.
- **Commits.** A phase completion never commits. Work is committed at David's word, on `main`.

## Out of scope
- `docs/unofficial/`; the Swift head; any change under `packages/`, to the Chord language or to the app's Chord pin.
- The book. Each edition is tied to its platform version, and the 4.4.0 edition stays as it is.
- Issue 1053 under D3 (a). Issues 966 (the Linux container run of the suite), 967, 968, 975, 980 and 878 (fixes), 985 and 988 (the npm consumer check and repokit's `test:npm`), 987, 888 and 917.
- Release notes for Chord Ava beyond D2's line; an update feed; CI gates; keyboard shortcuts (issue 897).

## Phases

### Phase 1: The workspace build and the whole PaneHost suite at the release commit
- **Tier**: Small
- **Budget**: 100
- **Domain focus**: The packages and Chord Ava's own code at `898568e66`, checked before anything is built from them.
- **Entry state**: The release commit `898568e66` is pushed, and `HEAD` differs from it only in session files under `docs/context/`. The working tree changes only `stories/dungeo/src/version.ts` (the build date). Begun in the main session before this plan was written.
- **Deliverable**:
  - `./repokit build dungeo` at the release commit, logged to `logs/` (git-ignored).
  - The PaneHost test toolchain restaged with `bash tools/ide/vendor-toolchain.sh ~/Library/Caches/net.sharpee.panehost/stage --force`, which assembles it again whatever its stamp says. The stamp's own test (the devkit version, and any built file newer than the stamp) would most likely catch the rebuild too; the force leaves no doubt.
  - `DOTNET_ROOT`, `SHARPEE_IDE_TOOLCHAIN`, `SHARPEE_IDE_CAPABILITY_FIXTURE` and `SHARPEE_IDE_CAPABILITY_STORY` set as in `tools/ide/PaneHost/README.md`; `dotnet build tools/ide/PaneHost.sln`.
  - The whole suite in independent parts run at once, each a `dotnet test` with a filter over whole test classes, every class in one part and only one, as on 2026-12-26 (15 parts) and 2026-12-27 (13 parts). The parts' totals are added up.
  - After it, `git status --short` lists only `stories/dungeo/src/version.ts`; anything else goes to David.
- **Files**: `stories/dungeo/src/version.ts`
- **Exit state**: The workspace builds at the release commit, the staged toolchain is 5.8.4 with Chord 4.5.0, every PaneHost test passes with none skipped, and no tracked file changed but the build date.
- **Demonstration**: `./repokit build dungeo` ends with "=== build complete ===". `~/Library/Caches/net.sharpee.panehost/stage/toolchain/bin/sharpee --version` prints "Sharpee 5.8.4 · Chord 4.5.0". The parts' passed counts add up to 1,439, the last full pass (2026-12-27), with 0 failed and 0 skipped in every part; no file under `tools/ide/PaneHost.Tests` has changed since commit 858ba7879, so the count should not move, and a different count is reported to David. `git status --short` lists only `stories/dungeo/src/version.ts`.
- **Demonstrated**: 2026-12-28, session f715a6, on the Mac, with `HEAD` at `e4d59608c` (the release commit plus one session file). `./repokit build dungeo` exited 0 and `logs/repokit-build-3.2.0-macos.log` ends "=== build complete ===". `bash tools/ide/vendor-toolchain.sh` with `--force` exited 0 (`logs/vendor-toolchain-3.2.0-tests.log`), and the staged `sharpee --version` printed "Sharpee 5.8.4 · Chord 4.5.0". `dotnet build tools/ide/PaneHost.Tests` (the test project and what it references, not the whole solution) reported 0 errors and 4 warnings. The suite ran in nine parts: eight at once, then the eight timing-sensitive classes by themselves (`logs/panehost-3.2.0-part1.log` to `part8.log` and `quiet.log`). `--list-tests` listed 1,439; 1,439 ran and 1,439 passed, with 0 failed, every part exiting 0, finished 04:38:23. `git status --short` then listed only `stories/dungeo/src/version.ts`. [verified: the nine result files in `logs/` each read "Passed!" with 0 failed and 0 skipped, and add up to 1,439, the last written 04:38:23; the build log ends "=== build complete ===" (04:33:54); the event log has the test project's build as passed at 04:34:26; the staged `sharpee --version`, run again by the summary writer, printed "Sharpee 5.8.4 · Chord 4.5.0". The event log has no row for the suite itself, and the `--list-tests` count was not checked again.]
- **Status**: DONE

### Phase 2: The Language tab's screenshot on its page, in the site and the Docs tab, as the build commit
- **Tier**: Small
- **Budget**: 100
- **Domain focus**: The Language page on sharpee.net and its offline copy in the app (ADR-281), issue 1046.
- **Entry state**: Phase 1 is DONE. D1 and D3 ruled; under D1 (b) this phase is moved after Phase 4 before the plan is pushed, and under D3 (b) the added phase is DONE. **Needs David**: at the keyboard for the capture, with screen recording allowed, or he takes the shot himself.
- **Deliverable**:
  - A detail capture of the Language tab from a Chord Ava built at the release commit, with The Folly at Fernhill open as in the other shots, saved as `website/src/images/chord-writer/language.png` (new). It shows no local folder path (the point issue 975 makes about `publish.png`).
  - `website/src/components/screenshot.tsx`: a `chord-writer/language` entry of kind "detail", with alt text written from the image; line 33 says this one is of 3.2.0. Before the edit, the guide on images under `website/node_modules/next/dist/docs/` is read, as `website/AGENTS.md` asks.
  - `website/src/app/chord-writer/language/content.mdx`: a `<Screenshot>` for it, with a caption, after the opening paragraph.
  - `bash tools/ide/build-docs-tab.sh`, then the bundle's diff read whole: the Language page, the new image and, at most, `docs-index.json`. Anything else goes to David before the phase goes on.
  - `npx vitest run --root tools/ide/web/docs-tab` and `npm --prefix website run build`; after them, `git status --porcelain website` lists the three files above and nothing else.
  - Committed and pushed at David's word. This commit is the build commit. Its hash goes in this phase's Demonstrated line and to David for Phase 3.
- **Files**: `website/src/images/chord-writer/language.png` (new), `website/src/components/screenshot.tsx`, `website/src/app/chord-writer/language/content.mdx`, `tools/ide/PaneHost/Resources/docs-tab/`
- **Exit state**: The Language page shows the screenshot in the site's build and in the Docs tab bundle, which still reads Chord 4.5.0 with 173 pages. The build commit is pushed and recorded, and it differs from `898568e66` only under `website/`, the Docs tab bundle and `docs/`.
- **Demonstration**: `bash tools/ide/build-docs-tab.sh` prints "173 pages", "12 images" and "(Chord 4.5.0)". The bundle's page `tools/ide/PaneHost/Resources/docs-tab/pages/chord-writer__language.html` holds one img tag, naming the new image with its alt text. `npx vitest run --root tools/ide/web/docs-tab` reports 58 passed. `npm --prefix website run build` exits 0. After the push, `git log -1 --format=%H -- tools/ide/project.yml tools/ide/PaneHost/Resources/docs-tab` prints the recorded hash, `git diff --stat 898568e66 HEAD -- packages tools/ide/PaneHost.Tests tools/ide/project.yml` prints nothing, and `git status -sb` shows no "ahead".
- **Demonstrated**: 
- **Status**: CURRENT (since 2026-12-28)

### Phase 3: Chord Ava 3.2.0 for Windows, built on David's PC and collected on the Mac
- **Tier**: Small
- **Budget**: 100
- **Domain focus**: The Windows release file, built and signed on the PC (ADR-412, ADR-341).
- **Entry state**: The build commit is on `main` (Phase 2's exit state, or Phase 1's under D1 (b)). **Needs David at the PC**: Git Bash in the checkout, his Azure sign-in in its git-ignored `.azure/` folder, Windows Sandbox, and the transfers share.
- **Deliverable**: Run at the PC, in Git Bash, from the checkout's root, in this order. **If a step does not print what it says, stop there, keep the output, tell the main session, and wait.** Nothing is retried, and nothing is restored beyond what a step says. A Claude session at the PC asks David before each restore. This phase changes no tracked file.
  1. `node --version` prints v22.12.0 or later (v24.19.0 at 3.1.4).
  2. `git switch main`, then `git pull --ff-only`; it fast-forwards.
  3. `pnpm install --frozen-lockfile` exits 0. The lockfile gained one workspace link since 3.1.4.
  4. `git log -1 --format=%H -- tools/ide/project.yml tools/ide/PaneHost/Resources/docs-tab` prints the build commit; it equals the hash the main session sent. Then `git checkout --detach` with it. `grep -n -A1 "CFBundleShortVersionString" tools/ide/project.yml` prints "3.2.0" and, on the next line, "19".
  5. `pnpm --filter "@sharpee/repokit..." run build` exits 0. tsf does not build repokit, and repokit changed since 3.1.4; this is the publish workflow's own step.
  6. `./repokit build` exits 0 with "=== build complete ===". Then `node packages/devkit/dist/cli.js --version` prints "Sharpee 5.8.4 · Chord 4.5.0".
  7. `git status --short --untracked-files=no` prints nothing. If it lists only files under `packages/sharpee/docs/genai-api/` and `stories/dungeo/src/version.ts`, which the build rewrites on Windows, restore them at David's word with `git checkout -- packages/sharpee/docs/genai-api stories/dungeo/src/version.ts` and run this step again. Any other file stops the phase. A session record written on the PC stays out of tracked files until step 10 is done.
  8. `dotnet --version`: note it (10.0.401 at 3.1.4). Step 9 stops any publish whose runtime is not 10.0.16.
  9. `bash tools/ide/package-avalonia-windows-test.sh` ends with "0 failures" (95 passing at 3.1.4). Then `bash tools/ide/package-avalonia-windows.sh` exits 0 and prints "runtime: .NET 10.0.16, the pinned one", "packed toolchain is the workspace's own: Sharpee 5.8.4 · Chord 4.5.0", signatures Valid for CN=David Cornelson, and "package-avalonia-windows: OK (x86_64)" with the path of ChordAva-3.2.0-x86_64-Setup.exe under `tools/ide/release-avalonia/windows-x86_64/`. No commit between this step and the next.
  10. Close any open Windows Sandbox window (issue 968). Then `bash tools/ide/windows/run-clean.sh tools/ide/release-avalonia/windows-x86_64/ChordAva-3.2.0-x86_64-Setup.exe --release /c/Users/David/AppData/Local/net.sharpee.panehost/windows/release-3.2.0` exits 0, with the release folder absent or empty before it. It prints that the installed app passed the judge, the installed toolchain "Sharpee 5.8.4 · Chord 4.5.0", both signatures Valid and timestamped, and the build commit.
  11. `cp -R /c/Users/David/AppData/Local/net.sharpee.panehost/windows/release-3.2.0 /c/Users/Public/transfers/chord-ava-3.2.0-windows`; in that folder `sha256sum -c SHA256SUMS` prints OK for nine files. Then `git switch main`.
  12. Tell the main session "windows installer is in transfers", with the build commit from step 4, what steps 1 and 8 printed, the last line of the test script, the runtime, toolchain and OK lines of the packager, step 10's result, and anything that went differently.
  - **Then, on the Mac:** `cp -RX /Volumes/transfers/chord-ava-3.2.0-windows tools/ide/release-avalonia/windows-hand-off/chord-ava-3.2.0-windows`, then `bash tools/ide/release-avalonia-windows.sh` on that folder, logged to `logs/`. It collects the Setup.exe into `tools/ide/release-avalonia/3.2.0/downloads` and writes `tools/ide/release-avalonia/3.2.0/CHECKSUMS.txt`. The "packed at commit" line it prints is compared with the build commit; any other commit stops the phase for David.
- **Exit state**: The 3.2.0 Windows installer was packed and proved at the build commit, carries runtime 10.0.16 and the toolchain "Sharpee 5.8.4 · Chord 4.5.0", and is collected into `tools/ide/release-avalonia/3.2.0/downloads` (new) on the Mac.
- **Demonstration**: On the PC, as reported from it: the Node version, the build's "=== build complete ===", the test script's "0 failures", the packager's runtime and toolchain lines, the clean-machine run's exit 0, and nine OK lines on the transfers share. On the Mac: `bash tools/ide/release-avalonia-windows.sh`, given the hand-off folder, exits 0 and prints nine lines ending ": OK", nine "check-real-pages: passed" lines, "runtime: .NET 10.0.16, the pinned one", "installed toolchain: Sharpee 5.8.4 · Chord 4.5.0", "packed at commit:" with the build commit, and "=== Done — Chord Ava 3.2.0 for Windows".
- **Demonstrated**: 
- **Status**: PENDING

### Phase 4: Chord Ava 3.2.0 for macOS and Linux on the Mac, the download card set from the four files, and the release note's Chord Ava line
- **Tier**: Medium
- **Budget**: 250
- **Domain focus**: The macOS and Linux release files, the toolchain each carries, and the page that offers all four (ADR-279).
- **Entry state**: The build commit is pushed. On the Mac, `HEAD` is the build commit or differs from it only under `docs/`, with no change under `tools/`, `website/` or `packages/`. Docker is running with the image `chord-ava-linux-runtime:1`. `NOTARY_ISSUER` is taken from `docs/work/archive/adr-279-chord-writer-packaging/plan.md`. D2 ruled. **Needs David**: the Mac unlocked for the disk image step and the app launch, and the transfers share mounted for Phase 3's folder. The card is finished only once Phase 3 is DONE.
- **Deliverable**:
  - macOS: `bash tools/ide/release-avalonia.sh` from the repository root, logged to `logs/`. Each slice is packed (the Docs tab rebuilt and its Chord version asserted, the runtime checked, the toolchain's version line asserted), notarized and stapled as an app and a disk image, and collected into `tools/ide/release-avalonia/3.2.0/downloads`. Then, in each stapled app: `PaneHost.deps.json` names the 10.0.16 runtime pack for its architecture; vtool on `libcoreclr.dylib` reports "minos 12.0" (any other value goes to David, since the card says macOS 12 or later); its Docs tab page holds "Chord Ava 3.2.0 · Sharpee 5.8.4 / Chord 4.5.0" once.
  - The stapled arm64 app launched once: `bash tools/ide/check-real-pages.sh --plant` on a scratch copy of `test-stories/orchard`, the app's own executable with `--app-exit-state` on it and only `SHARPEE_IDE_DEV_OUT` set, then `bash tools/ide/check-real-pages.sh --log` and `bash tools/ide/check-runtime-pin.sh --log` on its log, as at 3.1.4. Then the app's own `Contents/Resources/toolchain/bin/sharpee messages --json` reports schema version 2 and as many messages as the workspace's devkit lists, which is what the Language tab reads.
  - Linux, after the macOS run: `bash tools/ide/release-avalonia-linux.sh`, logged to `logs/`; the six survey rows and the launch log's host and toolchain lines are read.
  - After both runs, `git status --short` lists nothing under `tools/` or `website/`; anything there goes to David.
  - Under D2 (a): the Details bullet in `docs/work/release-5.8.4/release-note-draft.md`, in wording David approves.
  - `website/src/components/download-card.tsx`, once Phase 3's file is collected: the four sizes in decimal megabytes, rounded as before; the Linux SHA-256; the byte-count comment, measured from the 3.2.0 release folder; the macOS minimum comment, read again from both apps; the Linux survey date; the Windows Sandbox date and machine, from the hand-off folder's `result/machine.txt`. No change to the card's code is planned.
  - `npm --prefix website run build`, then committed and pushed at David's word with this plan's records of Phases 1 to 4 and `stories/dungeo/src/version.ts`.
- **Files**: `website/src/components/download-card.tsx`, `docs/work/release-5.8.4/release-note-draft.md`, `stories/dungeo/src/version.ts`
- **Exit state**: `tools/ide/release-avalonia/3.2.0/downloads` holds the four 3.2.0 files and nothing else, each built at the build commit, each carrying runtime 10.0.16 and the toolchain "Sharpee 5.8.4 · Chord 4.5.0". The card's sizes and Linux checksum are those files'. Under D2 (a) the note names Chord Ava 3.2.0. The commit is pushed.
- **Demonstration**: `bash tools/ide/release-avalonia.sh` exits 0, and its log has four "status: Accepted" lines (two apps, two disk images), "runtime: .NET 10.0.16, the pinned one" and "bundled toolchain is the workspace's own: Sharpee 5.8.4 · Chord 4.5.0" for both slices, and "=== Done — Chord Ava 3.2.0". The arm64 app's launch log reads "(tier: bundled)", "app supports Chord 4.5.0 — no warning" and "app exit state: done", and `bash tools/ide/check-real-pages.sh --log` on it prints nine "check-real-pages: passed" lines. `bash tools/ide/release-avalonia-linux.sh` exits 0, and its log reads ".NET 10.0.16" on its host line, "app exit state: done", six survey rows reading "launched: app exit state done, bundled, exited 0", "survey: all 6 distributions launched" and "=== Done — Chord Ava 3.2.0 for Linux". In the downloads folder the shasum check against the release's CHECKSUMS.txt prints OK for four files and a listing shows those four only. The card's Linux SHA-256 equals the AppImage's, and each size is its file's byte count in decimal megabytes, rounded. `npm --prefix website run build` exits 0. After the push, `git status -sb` shows no "ahead".
- **Demonstrated**: 
- **Status**: PENDING

### Phase 5: Language phase for the release note, the Language page's screenshot text and the download card
- **Tier**: Small
- **Budget**: 100
- **Domain focus**: The wording of the user-facing material this plan produces (ADR-0065)
- **Entry state**: Every other phase is DONE
- **Deliverable**: The release note is on the Files line whatever D2's ruling, because "The release, after Phase 5" publishes it as `docs/releases/release-5.8.4.md` (new). Its text was written by earlier plans, and the move does not make it this plan's; the plan's own lines in it are those D2 changes. What the reader reports in its other lines is listed for David in step 6 before the npm publish, so he can have any of it rewritten first. Generated copies are left off the Files line: the Docs tab bundle, `website/src/lib/versions.json` and `website/src/lib/releases-data.json`. Then:
  1. Run the `language-verification` agent on the files of the `**Files**:` line. Give it the list of files and nothing else: no account of what the text means and no note about which lines are new.
  2. Rewrite each sentence the agent reported that stands in the plan's own lines. The plan's own lines are every line of a file the plan created, and in a file that already existed, the lines that differ from the commit that added the plan's `plan.md`. When the plan is not committed yet, they are the lines that differ from the last commit.
  3. Leave every other sentence the agent reported exactly as it is. No sentence the plan did not write is changed by this phase.
  4. Run the agent a second time on the same files, again with only the list.
  5. List for the person each sentence the second reading still reports in the plan's own lines, with its file and its pattern, and ask for a ruling on each one, to keep it or to have it rewritten, in a selective prompt (ADR-0058). Never keep a reported sentence on the session's own judgement, whatever the reason for it. What the person said before the second reading is not a ruling, so a sentence they asked to keep is left as it is, listed with the others, and held for their answer to the prompt. The phase stays CURRENT until the person has ruled on every one.
  6. When the phase completes, list for the person what the agent reported in text the plan did not write. Those findings are left unchanged and do not hold the phase open.
  - A rewrite here is committed at David's word. Under D1 (a), a rewrite of the caption or alt text is committed with the Docs tab bundle rebuilt, and is not in the 3.2.0 apps.
- **Files**: `docs/work/release-5.8.4/release-note-draft.md`, `website/src/components/screenshot.tsx`, `website/src/app/chord-writer/language/content.mdx`, `website/src/components/download-card.tsx`
- **Exit state**: Nothing the reader reported in the plan's own lines is left without a rewrite or the person's ruling; what it reported in other text is listed for the person and unchanged
- **Demonstration**: The language-verification agent's two reports, the first before the rewrites and the second after them. The Demonstrated line names: the files read; how many instances of each pattern the agent reported and the session rewrote; how many were listed for the person and left; each ruling the person gave, with its sentence; and that nothing the agent reported in the plan's own lines is left without a rewrite or a ruling. The phase is not completed until every ruling is recorded on that line.
- **Demonstrated**: 
- **Status**: PENDING

## The release, after Phase 5

Run by the main session in this order once Phase 5 is DONE. Each step is recorded on its Record line with what was run and what it printed. A step that does not print what it says stops the release for David.

**R1. Ready.** `git status -sb` shows `main` even with `origin/main`. `git diff --stat` from the build commit to `HEAD` prints nothing under `packages/`, so npm gets the packages the installers carry. `git diff --stat e4d59608c HEAD -- packages pnpm-lock.yaml package.json .github` prints nothing, so the dry run 52275621290 still stands for `HEAD`.
- **Record**: 

**R2. The npm publish, at David's word.** `gh workflow run publish-npm.yml -f dry_run=false`, then the run's id from `gh run list --workflow publish-npm.yml --limit 1`, followed with `gh run watch`. `gh run view` lists "Build npm artifacts", "Validate" and "Publish" as passed, and its log has 34 lines "+ @sharpee/…@5.8.4" and "✓ Published 34 package(s)". Some minutes later (at 5.8.3 the last package showed after several), `npm view @sharpee/sharpee version`, `npm view @sharpee/devkit version` and `npm view @sharpee/chord version` each print 5.8.4, and in a scratch folder `npm exec --yes --package @sharpee/devkit@5.8.4 -- sharpee --version` prints "Sharpee 5.8.4 · Chord 4.5.0". A failed run is reported and not run again.
- **Record**: 

**R3. The release note finished.** `git mv docs/work/release-5.8.4/release-note-draft.md docs/releases/release-5.8.4.md`; the Status line reads PUBLISHED and the Published line the date of R2, and nothing else changes. Then `node website/scripts/sync-releases.mjs`, which refreshes `website/src/lib/releases-data.json` with 5.8.4 first, and `npm --prefix website run build`, which exits 0. Committed and pushed at David's word.
- **Record**: 

**R4. The deploy, at David's word.** `ssh -O check` confirms the plover master connection David opened. The server's checkout is read without change (`git status --porcelain`, `git log -1`); a modified tracked file stops the deploy (issue 980). `bash website/deploy-remote.sh --downloads tools/ide/release-avalonia/3.2.0/downloads`, logged to `logs/`, exits 0 and prints "=== Deployed" with R3's commit, 200 for the site root and each of the four files, and "=== Done". `--allow-stale-playground` is used only on David's word.
- **Record**: 

**R5. The live check.** With curl: https://sharpee.net/chord-writer/download names the four 3.2.0 files and no other version's, with the AppImage's SHA-256 and the four sizes; https://sharpee.net/chord-writer reads "Chord Ava 3.2.0 · Sharpee 5.8.4 / Chord 4.5.0"; https://sharpee.net/releases reads "Current: Sharpee 5.8.4 · Chord language 4.5.0 · Chord Ava 3.2.0" and holds the 5.8.4 note; https://sharpee.net/chord-writer/language holds the screenshot, and the image answers 200; https://sharpee.net/playground/current.json names 5.8.4; the four 3.1.4 files, /chord/manual, /play and /playground each answer 200. The server's checkout is read again, and whether the build left a tracked file modified is recorded.
- **Record**: 

**R6. Closing.** Issues 1043 and 1046 closed at David's word, each with the evidence above in its closing comment. In `docs/architecture/adrs/adr-422-chord-ava-shows-a-language-packages-phrases.md`, the Status line's "not yet published (issue 1043)" is changed to the date and versions published, and the ADR index is rebuilt with `bash ~/.claude/scripts/adr-index.sh`. Then the plan's Plan Status set to DONE and the plan archived with `bash ~/.claude/scripts/plan-archive.sh chord-ava-3-2-0`.
- **Record**: 
