# Session Plan: Chord Ava for Linux, built in a container on this Mac, proven as shipped, and offered on sharpee.net's download page

**Created**: 2026-12-02
**Plan Status**: ACTIVE
**Overall scope**: Chord Ava (the Avalonia head, `tools/ide/PaneHost/`) gains a Linux x86_64 release beside the two macOS disk images. Every Linux compile, pack and run happens in a container on this Mac (David, 2026-12-02: "now we need to add the linux download (use a container to build it)"). The head's Linux gaps are closed, the artifact is proven as shipped, and sharpee.net's download page offers it. Linux is its own plan by David's Q1 and Q6 rulings of 2026-11-29 (`docs/work/avalonia-feature-complete/parity.md`).
**Bounded contexts touched**: N/A (packaging and tooling for the Avalonia head under `tools/ide/`, and the download pages under `website/`; no `packages/` change is expected)
**Key domain language**: N/A. Working vocabulary: Chord Ava, head, pane door, shim route, bundled toolchain, build container, runtime image, release folder.

## References consulted
- `docs/architecture/adrs/INDEX.md`: rebuilt for this plan by `adr-index.sh`. 414 records (31 OPEN, 151 IMPLEMENTED, 52 ABANDONED, 7 IGNORE, 173 unclassified), 0 `product`. 4 opened, all unclassified: 279, 341, 351, 244. The unclassified records were triaged by title and Scope line, as the Avalonia plan triaged them: the rest name language, engine, stdlib, testing-surface or identity work, which this plan does not touch. The OPEN records were triaged by Summary: 154 is the superseded IDE framing, 111 and 112 are the extension ecosystem and story-signing for CLI and Electron builds (not Chord Ava's packaging), and 409 and 410 are language changes. IMPLEMENTED 185 and 408 were triaged by Summary: 185's "one project is one story, built by the project's own `sharpee`" is unchanged by Linux, and 408 is lens findings. ABANDONED and IGNORE records were not opened.
- `docs/architecture/adrs/adr-351-chord-writer-host-shape.md` (DRAFT): D2 carries Chord Writer forward on Avalonia + Velopack, "one codebase for Windows, macOS and Linux". Its Consequences record the Linux evidence: a pane door exists as a custom URI scheme (`webkit_web_context_register_uri_scheme`, not bound by Avalonia), `vpk` produces a working AppImage, the toolchain gap was a missing Node asset, and signing, the update round trip, the real panes over the scheme and the felt question were never attempted. Its 2026-09-22 amendment says the Avalonia head "ships arm64 only", and that no longer matches the release (see Dependencies).
- `docs/architecture/adrs/adr-341-chord-writer-windows.md` (ACCEPTED; D2 superseded by ADR-351): D3 says the three web panes are shared behind one host contract and served unchanged by every host. D1 makes parity the bar. Its Consequences say "Linux is not addressed ... Linux waits for its own decision". That is why D-8 below asks whether this plan records that decision as an ADR.
- `docs/architecture/adrs/adr-279-chord-writer-packaging.md` (ACCEPTED, Amendments A1 to A3): the app versions independently on its own line (Consequences), and bundles the exact toolchain it was built against (D4). Amendment A2 makes sharpee.net both the front door and the artifact host: the files live on the server and are not committed, and no GitHub release carries them.
- `docs/architecture/adrs/adr-409-singular-and-plural-forms.md` and `docs/architecture/adrs/adr-410-create-line-holds-name-and-aka.md` (both OPEN, both with `tools/ide/PaneHost` and `tools/ide/PaneHost.Tests` in Scope; opened after plan-review's MISSING finding, 2026-12-02): they reach the Avalonia head through the lens's `singular-plural` kind and the fix workflow, and ADR-409's Amendment 1 says both heads ship each capability. Neither constrains packaging or the host layer. What they mean here: any story a Linux run composes is written in Chord 4.3.0 forms, and Phase 2 ports no capability to Linux alone.
- `docs/architecture/adrs/adr-244-website-minimal-scroll-ia.md` (ACCEPTED): new reference and guide material lands as §-sized pages. Phase 4 keeps the Linux install steps short enough to sit in the download page. If they outgrow it, they become their own page.
- `docs/work/archive/avalonia-ide-evaluation/phase-8-linux-check.md`: the evaluation's Linux evidence, 2026-09-15. It has an arm64 leg in Docker under colima and an x64 leg in WSL2 Ubuntu 24.04 on David's PC, both on `libwebkit2gtk-4.1` 2.52.6. On Linux `vpk` offers one format, the AppImage. A missing `mksquashfs` aborts the pack, and a missing `zstd` falls back to bsdiff without failing, at 8.5 times the pack time. The x64 AppImage ran off FUSE and reached WebKitGTK. The real panes were never served on Linux, and its run died on a spike path that handed Linux the macOS path.
- `docs/work/avalonia-feature-complete/parity.md`: Q1 ("MacOS and Windows", 2026-11-29) and Q6 send Linux to its own plan. Row 5: Check for Updates is out of Chord Ava for now, so there is no update feed. The Row 55 ruling (2026-12-01): Windows ships on `LoopbackPaneDoor`, and the native door is a recorded upgrade. The reason given against the Windows folder mapping is that it cannot serve `PaneServer`'s serve-time pages.
- `docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md` (ACTIVE; Phase 7 Windows CURRENT): this plan does not edit it. The overlap is named under Dependencies.
- `docs/work/archive/chord-writer-avalonia-production/plan.md` (ABANDONED 2026-11-29): its Linux slice is the Linux half of Phase 3b (vendoring done, real-path test owed), Phase 4's WebKitGTK door and Phase 7 (signing, update round trip, real panes). All of it "returns with Linux's own plan", which is this one.
- `docs/context/project-profile.md` (2026-12-01): PaneHost is a separate .NET solution (`tools/ide/PaneHost.sln`) outside pnpm and Turborepo. Its tests are xUnit under headless Avalonia, and no suite runs in CI.
- `docs/context/session-20261202-1947-main.md`: the only open item is #878 (the server's `./repokit build` reads stale dists in its manifest step, and it blocked two deploys on 2026-12-02).
- `tools/ide/PaneHost/README.md`: the pins are .NET SDK 10.0.300, Avalonia 12.1.2, Avalonia.Controls.WebView 12.1.0, AvaloniaEdit 12.0.0 and `vpk` 1.2.0, and changing a pin is David's decision. Its "Machine-local dependencies" table lists the three variables PaneHost.Tests' real-path cases read.
- `docs/proposals/`: six files hold ACCEPTED items. None concerns IDE packaging or the site's downloads, and this plan implements none of them.
- Product ADRs not consulted (no Scope intersection): none

## Approach

- **What was read at plan time, and what it says about Linux today.** Each statement below cites code read on 2026-12-02.
  - **The app does not know it is installed on Linux.** `tools/ide/PaneHost/Hosting/RepoPaths.cs#ResolveBundleResources` accepts only a `Contents/Resources` directory with an `Info.plist` beside it. A Linux package would therefore resolve no panes, no docs, no play themes, no editor bridge and no bundled toolchain. That is GH #474's failure, on a new platform.
  - **Pane posts would go nowhere.** The shim posts through `window.webkit.messageHandlers.sharpeeAvaloniaHost` (`tools/ide/PaneHost/Hosting/PaneServer.cs#HostHandlerName`) or through `chrome.webview`. Otherwise it sets its route to `missing` (`tools/ide/PaneHost/Hosting/PaneServer.cs:269`). `LoopbackPaneDoor` names that handler only for `AppleWKWebViewEnvironmentRequestedEventArgs` (`tools/ide/PaneHost/Hosting/LoopbackPaneDoor.cs#OnEnvironmentRequested`). Reflection over Avalonia.Controls.WebView 12.1.0 shows that `GtkWebViewEnvironmentRequestedEventArgs` has no handler-name property, only `ExperimentalOffscreen` and `ForceX11GdkBackend`. The assembly's strings show the GTK backend registering `script-message-received::postAvWebViewMessage` and injecting `invokeCSharpAction`, so on Linux the shim would report `missing`. That last step is inferred from the strings and has not been run. Phase 1's run confirms or corrects it.
  - **The X11 requirement.** The same assembly carries the message "the GTK web view requires the x11 GDK backend". It loads `libwebkit2gtk-4.1.so.0` or `libwebkit2gtk-4.0.so.37`, with libsoup 3 or 2.4 and GTK 3.
  - **macOS-only behaviour Linux would inherit.** Reveal runs `open -R` and is titled "Reveal in Finder" (`tools/ide/PaneHost/Shell/ShellWindow.Publish.cs#RevealFile`, `tools/ide/PaneHost/Shell/PublishView.cs#RevealTitle`). The default author comes from `id -F`, which GNU `id` does not have, so it falls back to the login name (`tools/ide/PaneHost/Shell/StoryScaffold.cs#FullUserName`). Development output, including the shell's own `shell-log.txt` (`tools/ide/PaneHost/Shell/ShellWindow.axaml.cs:170`), goes to `~/Library/Caches` on every platform (`tools/ide/PaneHost/Hosting/RepoPaths.cs#DevOut`). The editor's fixed-pitch chain is "Menlo, Consolas, monospace" (`tools/ide/PaneHost/Shell/FontPreference.cs#MonoChain`). Linux gets the Windows menu shape, because `tools/ide/PaneHost/Shell/MenuShape.cs` tests only for macOS.
  - **What already reaches Linux.** The shell constructs `LoopbackPaneDoor` on every platform (`tools/ide/PaneHost/Shell/ShellWindow.axaml.cs:224`). `tools/ide/vendor-toolchain.sh` already has `--target linux` (x86_64 only), with `tools/ide/vendor/node/node-v22.23.1-linux-x64.tar.xz` committed and checksummed. The toolchain shim is POSIX. ApplicationData resolves to the platform's local app-data directory off macOS.
  - **`vpk` 1.2.0 can pack Linux from macOS.** `vpk "[linux]" pack -H` prints "Directive enabled for cross-compiling from OSX (current os) to Linux" and "Create a Linux .AppImage bundle from application files". It has `--categories` and `--compression` and no signing option. PaneHost has no Velopack package reference and no `VelopackApp` call, and the macOS pack works without one.
  - **This machine.** Docker Desktop 29.6.1 is arm64 with 18 CPUs and 8.3 GB. It holds `sharpee-linux-check:1` to `:3`, the evaluation's arm64 images of 2026-09-15 (Ubuntu 24.04, .NET 10, `libwebkit2gtk-4.1-0`, Xvfb, `squashfs-tools`, `zstd`). Whether Docker Desktop runs amd64 containers through Rosetta or QEMU could not be read from here, because its settings file is not readable to this session. Phase 1 measures it.
- **Built in a container, with two host steps.** `tools/ide/vendor-toolchain.sh` assembles the Linux toolchain on macOS by design (its header and `uname` guard), and the editor's lexer bridge is plain JavaScript built by `node tools/ide/editor-bridge/build.mjs`. Both stay host steps. Everything that compiles, packs or runs Linux code happens in the container. The image is built locally from a committed Dockerfile and is never pushed to a registry. Building it pulls the base image and packages from public mirrors.
- **Real paths only (rule 13a).** The OWNED dependencies are the published head, the vendored toolchain, the AppImage and its runtime, and the panes as the package serves them. Each one is proven against the real artifact in a container that holds only what a user's machine holds. Headless flags the web engine needs inside a container (its sandbox, its DMA-BUF renderer) are set by the test harness only and never by the shipped app.
- **Standing constraints.** No build or test is auto-retried: a red result is recorded and reported. Exploring runs use a scratch copy of a test story under `test-stories/` outside the repository, never a real story, and Dungeo is not an input. The pins in `tools/ide/PaneHost/README.md` change only at David's word. (The evaluation's Linux runs used SDK 10.0.401. This plan uses the pinned 10.0.300.) `documentationStandard` is `always`: every new file has a header, and every public member has a doc comment. No file is deleted without David's confirmation. No CI gate is added. A phase completion never commits. Uploading to the server and deploying the site are outward-facing and wait for David's word (Phase 4).

## Decisions for David

**D-1. The artifact format.** Needed before Phase 3.
- (a) An AppImage only. It is `vpk`'s one Linux output: one file the user makes executable and runs. It carries everything except GTK and WebKitGTK, and it leaves Velopack's update path open if Check for Updates returns. What it needs from the host's FUSE depends on the runtime `vpk` embeds, which Phase 1 records.
- (b) A tarball: the published app, the toolchain, a launcher and a `.desktop` file, which the user unpacks and runs. It needs no FUSE, and it is assembled by hand without `vpk`.
- (c) A `.deb`, which declares WebKitGTK and GTK as dependencies so `apt` installs them. It serves Debian and Ubuntu only, and it is built with `dpkg-deb` in the container.
- (d) An AppImage and a `.deb`.
- Recommendation: (a). It is what the pipeline already makes, and it is the one Linux artifact this head has ever run. The `.deb`'s real advantage (installing WebKitGTK for the user) is answered by the requirement line naming the package to install.
- **Ruled, David, 2026-12-03 (session b861ec): (a), an AppImage only.** His "a" to "AppImage only, unsigned with its SHA-256 on the page, and 2.0.1 for all three platforms."

**D-2. The container's architecture.** Needed before Phase 1 closes. Phase 1 measures enough to apply the rule below without asking again.
- (a) One `linux/amd64` image does everything (publish, pack, tests and the app's launch) under Docker Desktop's x86_64 emulation. The x64 artifact runs on an x64 userspace. It is slower, and .NET is unreliable under QEMU user-mode emulation, though expected to work under Rosetta.
- (b) A native `linux/arm64` image cross-publishes `-r linux-x64` and packs. A second, `linux/amd64` image only runs the artifact and the tests.
- (c) arm64 throughout, with no x64 execution in any container, so the only x64 run is D-5's real machine.
- Recommendation: (a) if Phase 1's emulated SDK builds and runs PaneHost.Tests cleanly, otherwise (b). Approving that rule lets Phase 1 take the fallback without stopping. (c) leaves the shipped architecture unrun until D-5.
- **Ruled, David, 2026-12-02 (session b861ec): "a"** to the choice "fix the macOS downloads first, then apply the review's fixes and start Phase 1 with D-2's rule approved". The rule stands: (a) if the emulated SDK builds and tests cleanly, otherwise (b), with no stop between them.

**D-3. The Linux pane door.** Needed before Phase 2.
- (a) `LoopbackPaneDoor`, as on macOS and on Windows now (Row 55). Linux adds two small things: the shim's GTK message route, and the X11 GDK backend setting. The macOS tests keep exercising the door Linux ships.
- (b) A WebKitGTK custom-scheme door: `webkit_web_context_register_uri_scheme`, reached through Avalonia's `IGtkWebViewPlatformHandle` and answering each request from `PaneServer.Resolve`. Unlike Windows' folder mapping, it can serve serve-time pages, so Row 55's objection does not apply. It has no listening socket and a stable origin. The costs are hand-written interop against `libwebkit2gtk-4.1` (Avalonia binds none of it), registering the scheme as secure and CORS-enabled so the panes' fetches work, GLib-thread marshalling (one probe so far, `marshalPath: direct`), a stable origin that keeps localStorage between runs (Row 55's question 2), and a backend no macOS test reaches.
- Recommendation: (a) now, with (b) recorded as the upgrade, matching Row 55.
- **Taken as (a), 2026-12-03 (session b861ec).** David's words were "phase 2", in reply to a message that ended "Linux Phase 2 … waits on your pane-door ruling (D-3). My recommendation stands: the loopback door that macOS and Windows already use, with the WebKitGTK custom-scheme door recorded as a later upgrade." That is Claude's reading of two words, not a ruling in his own terms, and it is said to him at the start of the phase. (b) stays the recorded upgrade. D-1 and D-7 are still unruled; Phase 3 needs them.

**D-4. The version the Linux download carries.** Needed before Phase 3. *(Rewritten 2026-12-02, session b861ec, after plan-review's CONTRADICTION against #869. As first written, this said the 2.0.0 disk images of 2026-12-01 were the release. They were not: they bundled Sharpee 5.7.1 / Chord 4.2.0 and were never uploaded, and the site's tiles returned 404 from today's first deploy until 21:10 CST.)* The published disk images are 2.0.0, rebuilt and uploaded on 2026-12-02 at David's "a": `tools/ide/release-avalonia.sh` on `main` at `4b0e1675e` after `./repokit build dungeo`, both slices printing "bundled toolchain is the workspace's own: Sharpee 5.8.0 · Chord 4.3.0", notarized and stapled. `ChordAva-2.0.0-arm64.dmg` is 111,590,123 bytes (sha256 `fb1daa33…d424`) and `ChordAva-2.0.0-x86_64.dmg` is 119,389,020 bytes (sha256 `9dafd3ee…7526`); fresh downloads of both live files pass `shasum -a 256 -c` against CHECKSUMS.txt (21:14 CST). #869 and #868 are closed on that evidence. Phase 2 changes PaneHost source, including the pane shim that macOS also runs, so a Linux build made after it is not the source these two images were built from.
- (a) Linux ships as 2.0.0 from the tree as Phase 2 leaves it, and the disk images stay as they are. Then one version number covers two different sources.
- (b) A new version (2.0.1, or what David names) for all three. `tools/ide/project.yml` moves, `tools/ide/release-avalonia.sh` rebuilds and notarizes both disk images with David's notary credentials, Linux is built from the same commit, and the site's version follows.
- (c) Only Linux gets a new version, and the disk images stay 2.0.0. The site's single `chordWriter` version splits into one per platform.
- Recommendation: (b). One number then names one source, which is what ADR-279's independent version line is for. The cost is one notarization round, which `release-avalonia.sh` already automates.
- **Ruled, David, 2026-12-03 (session b861ec): (b), 2.0.1 for all three platforms, released together.** The same "a". What he was told it means: the macOS disk images are rebuilt at 2.0.1 with the Documentation tab fix (#880) and released with the Linux AppImage, so the macOS fix waits on the Linux proof, which waits on the PC run after 2026-12-04. `tools/ide/project.yml` moves to 2.0.1 at that release, not before (versions move at publish). Until then the Linux pipeline is built and proven with the version passed explicitly, and nothing it produces is the release artifact.

**D-5. What "tested" means for Linux.** Needed before Phase 3 closes.
- (a) The container only. Every build gets the toolchain real-path test, PaneHost.Tests, and the packaged AppImage launched under Xvfb in a runtime-only image, ending "app exit state: done". This has no real kernel, no real desktop and an emulated CPU, and nobody looks at the window.
- (b) (a), plus one run on David's Windows PC in WSL2 Ubuntu 24.04: real x86_64 hardware with a WSLg display, where the evaluation's x64 leg ran. It goes over the SSH access the Avalonia plan's Phase 7 sets up (the PC is reachable after 2026-12-04). The AppImage is copied over and run, a scratch test story is opened, composed, played and its tree run, and David looks at the window.
- (c) (a), plus a Linux VM on this Mac. Lima and Tart run arm64 guests on Apple silicon, so the x64 AppImage would need Rosetta inside the guest or full x86_64 emulation under QEMU, which is slow.
- (d) (a), plus a Linux machine of David's own, if he has one.
- Recommendation: (b). It is the only option that runs the shipped architecture on real hardware with a person looking, and the access is already planned.
- **Taken as (b), 2026-12-03 (session b861ec).** David's "a" closed Phase 2 on the words "settled in the real-hardware run on your PC (D-5 (b))". That acceptance names (b) as the run that owns two of Phase 2's gaps, so (b) is what Phase 3 plans for. He was not asked D-5 as its own question; this is Claude's reading and is said to him. The run also carries, from Phase 2: PaneHost.Tests with parallel collections, the Reveal button, and the default author on an account with a full name.
- **Ruled, David, 2026-12-03 (session 7b37e3): (c), an x86_64 guest under QEMU on this Mac.** His words: "record it in findings and use the vm for D-5", after a timed probe (findings, section 10) in which the AppImage file executed in a Lima guest with a real x86_64 kernel and reached "app exit state: done" in 101.9 s. What (c) said when it was written, "which is slow", is now measured: about 4.6 times the Rosetta container. What he was told before ruling: the guest's CPU is still emulated, so this is not real hardware, and a parallel-collections result there says little about the stall. **Claude's reading, said to him:** the guest's run is D-5's run and replaces the PC run, so Phase 3 no longer waits on the PC. The three items carried from Phase 2 go to the guest's run, and the findings say where each one landed.

**D-6. The requirement line.** Needed before Phase 4. Phase 3 launches the AppImage in each candidate distribution's stock image after installing only the packages the page would name, so the ruling chooses from results.
- (a) A floor proven per distribution, for example "x86_64 · Ubuntu 22.04+, Debian 12+, Fedora 40+ · WebKitGTK 4.1", with the package to install for each family. The candidates are exactly the images Phase 3 ran.
- (b) Only what was run on real hardware: "x86_64 · tested on Ubuntu 24.04", plus the packages.
- (c) A generic line: "x86_64 Linux with GTK 3 and WebKitGTK 4.1".
- Recommendation: (a), limited to the distributions whose container launch passed. Phase 1 records what the AppImage runtime needs from FUSE, and Phase 3's stock images show whether each distribution has it out of the box. If one does not, the line names the package to add.

**D-7. Signing.** Needed before Phase 3.
- (a) Unsigned, with its SHA-256 in CHECKSUMS.txt and on the page beside a `sha256sum` check. "Linux ships unsigned by convention" (`tools/ide/vendor-toolchain.sh:654`).
- (b) (a), plus a detached GPG signature from a key David creates and publishes on the site.
- (c) An AppImage-embedded signature. `vpk` 1.2.0's Linux pack has no signing option, so this means repacking with `appimagetool`.
- Recommendation: (a). The hash on an HTTPS page is the check Linux users expect from a small project, and (b) adds a key David must keep for good.
- **Ruled, David, 2026-12-03 (session b861ec): (a), unsigned, with the SHA-256 in CHECKSUMS.txt and on the page.** The same "a".

**D-8. Record the Linux rulings as an ADR?** Needed once D-1 to D-7 are ruled. ADR-341's Consequences defer Linux to "its own decision", and ADR-351 D2 names Linux in the shape but decides nothing about shipping it.
- (a) Yes. One ADR (the next number is 411) records the format, architecture, signing, pane door and floor. It is written at the end of Phase 1, or when the last of D-1 to D-7 is ruled, and rule 11a applies.
- (b) No. The rulings live in this plan and in the findings.
- Recommendation: (a). Linux release choices will be relitigated every release without a record, which is the rule-11 bar. Plan-review adds: ADR-341's Consequences say Linux "waits for its own decision", and only (a) answers that line.

## Dependencies and out of scope

- **The Avalonia feature-complete plan** (`docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md`, ACTIVE, Phase 7 Windows CURRENT, not the pointed-to plan). This plan does not edit it. The two plans overlap in three places:
  - Bundle detection in `tools/ide/PaneHost/Hosting/RepoPaths.cs`. An installed Windows app has no `Contents/Resources` either, so its Phase 7 hits the same gap.
  - The shim and door in `tools/ide/PaneHost/Hosting/PaneServer.cs` and `tools/ide/PaneHost/Hosting/LoopbackPaneDoor.cs`.
  - The release folder's collection step in `tools/ide/release-avalonia.sh`, which a Windows installer will also join.

  Whichever plan lands first makes each of these a per-platform rule, and the other extends it. Neither replaces the other's case.
- **The PC.** D-5 (b)'s run needs the SSH access the Avalonia plan's Phase 7 sets up, and the PC is reachable after 2026-12-04. *(No longer a dependency of this plan: D-5 was ruled (c) on 2026-12-03.)*
- **The guest.** D-5 (c)'s run uses machine-local state outside the repository: QEMU from Homebrew and the Lima instance `chord-ava-x86` (`~/.lima/chord-ava-x86`, stopped between runs). Findings section 10 gives the commands that made it.
- **#878.** The site deploy in Phase 4 may meet it again. If it does, the deploy stops, and the report goes to David. No `tools/repokit` fix is planned here.
- **Open issues on this plan's path** (from plan-review, 2026-12-02):
  - #867: its remaining item, the "macOS 11 or later" line and the Swift app's pictures in `website/src/app/chord-writer/content.mdx`, sits in the same page Phase 4 edits. Phase 4 corrects the platform sentences there and says on #867 what it left.
  - #661: `tools/ide/toolchain-realpath-test.sh` fails on a relative path, so Phases 1 and 3 pass absolute paths.
  - #703: `tools/ide/vendor-toolchain.sh` fails when called from outside the workspace, so every call runs with the repository as the working directory.
  - #865: the bundle toolchain tier has never run in an installed app. Phase 3's packaged exit-state run exercises it on Linux and says so on the issue.
  - #868: `website/deploy-remote.sh --downloads` is exercised for the first time by the macOS disk images' upload that precedes this plan (David's "a", 2026-12-02). Phase 4 reads that run's result before it relies on the path.
- **David's hands.** He opens the SSH connection to the server once for Phase 4's upload and deploy, gives his word before either runs, and provides the notary credentials if D-4 is (b).
- **Found while planning, outside this plan's edits:**
  - ADR-351's 2026-09-22 amendment says the Avalonia head "ships arm64 only", but the 2.0.0 release ships an x86_64 disk image (`tools/ide/release-avalonia/2.0.0/downloads/`) and the site offers it. The amendment is stale. Amending it is David's call and not part of this plan.
  - The Avalonia plan's `**Superseded by**` stamp names `docs/work/chord-manual-4-3-0/plan-20261201-chord-manual-4-3-0.md`. That path moved to `docs/work/archive/` when the plan was archived on 2026-12-02, so the staleness sweep no longer sees its incoming plan and may ask for a disposition again.
- **Out of scope:**
  - linux-arm64 (David, 2026-09-16; `tools/ide/vendor-toolchain.sh` refuses it).
  - An update feed and Check for Updates (parity row 5).
  - The custom-scheme door, unless D-3 is (b).
  - Flatpak and Snap, and a `.deb` unless D-1 picks it.
  - Any `packages/` change. None is expected, and a platform defect Phase 1 finds is discussed with David before any edit.
  - The Swift head.
  - Product-name changes on site pages beyond the platform sentences Phase 4 corrects.
  - Release notes.
  - CI gates, Dungeo and `docs/unofficial/`.

## Phases

### Phase 1: The Linux build container, and what today's head does on Linux x86_64
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: Build infrastructure: an x86_64 Linux build and test environment on this Mac, and a measured baseline of the head on it.
- **Entry state**: The plan is approved. Docker Desktop is running. `./repokit build` is current, so `packages/devkit/dist/cli.js` and `packages/platform-browser/dist/index.js` exist (the preconditions of `tools/ide/vendor-toolchain.sh`). D-2 is ruled, or its rule is approved.
- **Deliverable**:
  - **`tools/ide/linux/Dockerfile` (new).** Ubuntu 24.04, on the platform D-2 names. It installs:
    - .NET SDK 10.0.300 by exact version, and `vpk` 1.2.0 as a dotnet tool.
    - `squashfs-tools` and `zstd` (the evaluation's two traps), and `file`.
    - Xvfb, the GTK 3 and `libwebkit2gtk-4.1` runtime, and one fixed-pitch font.

    There is no Node in the image, so every `node` a run uses comes from the vendored toolchain.
  - **`tools/ide/linux/run-in-container.sh` (new).** The one entry point to the container. It has an image subcommand that builds the image on the host, and subcommands for build, test, exit-state and pack that run inside it. It mounts the checkout read-only, writes only to an output directory outside the repository, and names every input it reads.
  - **The Linux toolchain**, assembled on the host by `tools/ide/vendor-toolchain.sh` with `--target linux --arch x86_64` into a staging directory outside the repository.
  - **`docs/work/chord-ava-linux-download/findings.md` (new).** Each item below is recorded with its command and output inline and dated:
    1. Which emulation runs the amd64 container (Rosetta or QEMU). Whether `dotnet --info`, restore and build of `tools/ide/PaneHost.sln` succeed under it, and the warning count.
    2. `tools/ide/toolchain-realpath-test.sh` against the Linux toolchain in the container: the bundled x64 Node builds a story with no `node` on PATH.
    3. PaneHost.Tests in the container, with `SHARPEE_IDE_TOOLCHAIN` pointing at the Linux toolchain and the fixture variables at a scratch copy of a test story. The pass and fail counts, with each red named. This is the baseline Phase 2 works from.
    4. One `--app-exit-state` run of a `linux-x64` publish under Xvfb, on a scratch copy of `test-stories/scullery`. It records the shim's route read back from the page, the WebKitGTK version from the live adapter, the editor's resolved face, the menu shape, the resolved toolchain tier, and whether Play's posts arrive.
    5. `vpk` 1.2.0's Linux pack of that publish: the files it emits and their sizes, the AppImage runtime and what it needs from the host's FUSE, and whether the AppImage runs in the container (directly, or extracted).
    6. The test-only flags the web engine needs in a container (sandbox, DMA-BUF renderer).
  - **D-1, D-3 and D-7** go to David with these findings. D-2's rule is applied, and the ADR per D-8 follows his rulings.
- **Files**: `tools/ide/linux/` (new), `tools/ide/linux/Dockerfile` (new), `tools/ide/linux/run-in-container.sh` (new), `docs/work/chord-ava-linux-download/findings.md` (new), `tools/ide/.gitignore`
- **Exit state**: The image builds from the committed Dockerfile in one command. `docs/work/chord-ava-linux-download/findings.md` answers items 1 to 6 with quoted output, including PaneHost.Tests' baseline counts. D-1, D-3 and D-7 are ruled or asked.
- **Demonstration**: `bash tools/ide/linux/run-in-container.sh image` builds the image from the committed Dockerfile, and `dotnet --version` run inside it prints "10.0.300". `docs/work/chord-ava-linux-download/findings.md` quotes the container's PaneHost.Tests summary line, the exit-state log's route, adapter and tier lines, and the list of files the Linux pack emitted.
- **Demonstrated**: 2026-12-02 (session b861ec), on `main` at `4b0e1675e` plus this phase's uncommitted files (the Dockerfile is not committed yet: a phase completion never commits). `bash tools/ide/linux/run-in-container.sh image` → exit 0, printing `architecture: x86_64`, `dotnet: 10.0.300`, `Velopack CLI 1.2.0, for distributing applications.`, `node: none on PATH` (22:00 CST). `docs/work/chord-ava-linux-download/findings.md` answers items 1 to 6 with quoted output: (1) Rosetta, and `dotnet build` of the solution from a read-only checkout → `0 Warning(s)`, `0 Error(s)`; (2) `toolchain-realpath-test.sh` in the container → "PASS — the bundled toolchain is self-contained"; (3) PaneHost.Tests through the script → `Failed: 15, Passed: 700, Total: 715, Duration: 2 m 15 s` with collections in series, and a stall that never finishes with them in parallel, the 15 named in three causes; (4) the exit-state log's `shim={"via":"missing",…}` and "page → host, ping DID NOT arrive" in all three panes, `toolchain: /toolchain/bin/sharpee (tier: SHARPEE_IDE_TOOLCHAIN)`, `menu shape: Windows`, and the fixed-pitch chain resolving to "DejaVu Sans, proportional"; the log prints no adapter or WebKitGTK version line, so the package version (2.52.6) is quoted in its place; (5) the pack's five files, `ChordAva.AppImage` at 50,178,552 bytes, and the finding that the AppImage file cannot be executed under Rosetta ("Exec format error", bytes 8 to 10 of its header against the emulator's binfmt mask); (6) no web engine switch needed. **Departures from the plan as written:** the script has a `publish` subcommand beside the four the plan named, because `exit-state` and `pack` both consume a publish; its `test` runs collections in series with a hang limit, because the parallel run stalls; a refusal suite, `tools/ide/linux/run-in-container-test.sh` ("28 passing, 0 failures"), was added after `mutation-verification`'s nine warnings, all of which are answered in the script or named in the suite's header; a native arm64 probe image was built to place the stall (it does not stall there, with a caveat recorded in the findings); `tools/ide/.gitignore` needed no change, since nothing is written inside the repository. **D-2 applied as (a)**, Claude's reading, flagged in the findings. D-1, D-3 and D-7 are put to David with the findings at the end of this phase. [reported by session, unverified — no event-log row is expected for container runs]
- **Status**: DONE

### Phase 2: Chord Ava runs on Linux: the head's Linux gaps closed
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: The Avalonia head's host layer and shell, on Linux. Platform-varying decisions stay at the sites that already hold them.
- **Entry state**: Phase 1 is DONE. D-3 is ruled.
- **Deliverable** (written for D-3 (a); under (b) the second item becomes the custom-scheme door behind `IPaneDoor`, with its own door tests):
  - **Installed on Linux.** `tools/ide/PaneHost/Hosting/RepoPaths.cs#ResolveBundleResources` recognizes the Linux package's layout by a marker file the Linux packager writes, not by guessing a path. The panes, docs, play themes, editor bridge and bundled toolchain then resolve from the package. The rule is per-platform, so Windows extends it (see Dependencies).
  - **Pane posts on WebKitGTK.** The shim in `tools/ide/PaneHost/Hosting/PaneServer.cs` gains the GTK route Phase 1 recorded, tried after the WKWebView and WebView2 routes so neither of those changes. `tools/ide/PaneHost/Hosting/LoopbackPaneDoor.cs#OnEnvironmentRequested` sets ForceX11GdkBackend on the GTK environment arguments. PaneServerTests pins the shim's three routes and its `missing` fallback. PaneDoorTests pins the GTK configuration.
  - **The Linux file manager.** Reveal gets a Linux title and mechanism in `tools/ide/PaneHost/Shell/PublishView.cs#RevealTitle` and `tools/ide/PaneHost/Shell/ShellWindow.Publish.cs#RevealFile`. The mechanism is the freedesktop FileManager1 ShowItems call over D-Bus, falling back to opening the containing folder with xdg-open. A failure is reported as it is today.
  - **Linux defaults.**
    - `tools/ide/PaneHost/Shell/StoryScaffold.cs#FullUserName` reads the account's full name from the password database where `id -F` does not exist.
    - `tools/ide/PaneHost/Hosting/RepoPaths.cs#DevOut` moves to the XDG cache directory off macOS.
    - `tools/ide/PaneHost/Shell/FontPreference.cs#MonoChain` names a face Linux ships before the generic family.
    - `tools/ide/PaneHost/Shell/MenuShape.cs` gives Linux the in-window shape with Ctrl gestures, pinned by a test that names Linux.
  - **Real path.** PaneHost.Tests is green on macOS and in the container, or each red is named with an owner. An `--app-exit-state` run of the publish under Xvfb ends "app exit state: done". In that run, the shim's route names the GTK handler, Play's turn events arrive, and the testing surface's posts arrive.
  - **Record.** `docs/work/chord-ava-linux-download/findings.md` lists each Linux gap Phase 1 found, with its fix and evidence.
- **Files**: `tools/ide/PaneHost/Hosting/RepoPaths.cs`, `tools/ide/PaneHost/Hosting/PaneServer.cs`, `tools/ide/PaneHost/Hosting/LoopbackPaneDoor.cs`, `tools/ide/PaneHost/Shell/ShellWindow.Publish.cs`, `tools/ide/PaneHost/Shell/PublishView.cs`, `tools/ide/PaneHost/Shell/StoryScaffold.cs`, `tools/ide/PaneHost/Shell/MenuShape.cs`, `tools/ide/PaneHost/Shell/FontPreference.cs`, `tools/ide/PaneHost.Tests/`, `tools/ide/PaneHost/README.md`, `tools/ide/linux/run-in-container.sh`, `docs/work/chord-ava-linux-download/findings.md`
- **Exit state**: Every gap in the findings reads closed with evidence, or is an owned and dated gap David has accepted. Both suites are green. The container's exit-state run shows panes posting over the GTK route.
- **Demonstration**: `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` on macOS, with the three real-path variables set, prints "Passed!" with "Failed: 0". `bash tools/ide/linux/run-in-container.sh test` prints the same suite's "Passed!" line from Linux. `bash tools/ide/linux/run-in-container.sh exit-state` logs the shim route naming the GTK handler and a received Play post, and ends "app exit state: done".
- **Owned gaps, accepted by David, 2026-12-03 (session b861ec): "a"**, to "Accept all three as owned gaps and close Phase 2. The stall and gap 3 are settled in the real-hardware run on your PC (D-5 (b)), and gap 2 by Phase 3's packaged launch." The three, each with its owner:
  1. The parallel-collections stall under emulation (cause unknown; the Linux run is in series). Owner: D-5's real-hardware run, which runs the suite with parallel collections on x86_64.
  2. The installed Linux layout, pinned by tests and never run. Owner: Phase 3, proof 2 (the packaged launch logs `bundled: True` and the bundled toolchain tier).
  3. Reveal and the full-name lookup, which no container can show. Owner: D-5's real-hardware run (a file manager, and an account with a full name).
- **Demonstrated**: 2026-12-03 (session b861ec), on `main` at `aed5537a8` plus this phase's uncommitted edits, after the last edit to `tools/ide/` (03:14:35 CST by file times; the macOS run ended 03:15:22, the Linux exit-state log was written 03:18:42, and the macOS suite was run again at 09:41 CST with the same line). macOS: `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` with the three real-path variables → `Passed!  - Failed:     0, Passed:   755, Skipped:     0, Total:   755, Duration: 42 s`. Linux: `bash tools/ide/linux/run-in-container.sh test` → `Passed!  - Failed:     0, Passed:   755, Skipped:     0, Total:   755, Duration: 2 m 20 s`. `bash tools/ide/linux/run-in-container.sh exit-state test-stories/scullery --timeout 300` → `Play: host → page, shim={"via":"webkit.messageHandlers.postAvWebViewMessage",…}`, "Play: page → host, ping arrived — exit-state:Play" (and the same for Docs and Testing), "round trip (testing pane only): boot replay posted 1 turn record(s) … 1 delivered here in total", "tests: status=tests passed, streamed=27 line(s)", `app exit state: done` at 21.9 s, and the script's "exit-state reached "app exit state: done" and exited 0". `bash tools/ide/linux/run-in-container-test.sh` → "29 passing, 0 failures". Every gap, fix and its evidence is in `docs/work/chord-ava-linux-download/findings.md`, section 8. **Departures from the plan as written:** `ForceX11GdkBackend` turned out to default to true already, so the door's line states the requirement and changes nothing; the Linux menu shape needed a decision recorded and no behaviour change; `tools/ide/package-avalonia.sh` was changed too (it rebuilds and asserts the Documentation tab bundle, #880, David's report mid-phase), which this phase's Files did not list; `mutation-verification` found a Windows regression in the first Reveal change, fixed before any commit. [reported by session, unverified]
- **Status**: DONE

### Phase 3: The Linux release artifact, built in the container and proven as shipped
- **Tier**: Medium
- **Budget**: 250
- **Domain focus**: Linux packaging and its real-path proof (rule 13a, packaging and runtime class): the AppImage as a user receives it.
- **Entry state**: Phase 2 is DONE. D-1, D-4 and D-7 are ruled. D-5 (b)'s run also needs the PC reachable over SSH. *(2026-12-03: D-5 is now (c), so the phase no longer waits on the PC.)*
- **Deliverable**:
  - **`tools/ide/package-avalonia-linux.sh` (new).** The macOS host driver, parallel to `tools/ide/package-avalonia.sh` and sharing no code with it. Its steps:
    1. Read the version from `tools/ide/project.yml`.
    2. Build the editor bridge with `tools/ide/editor-bridge/build.mjs`, and assemble the Linux toolchain.
    3. In the container: publish `linux-x64` self-contained with -p:Version, and stage the testing surface, docs tab, play themes, the bridge's lexer server, the toolchain and the bundle marker beside the app.
    4. Pack with `vpk` "[linux]": packId ChordAva, title "Chord Ava", main exe PaneHost, the icon from `tools/ide/SharpeeIDE/Resources/Assets.xcassets/AppIcon.appiconset/icon_512x512.png`, and the freedesktop category Development.
    5. Name the artifact ChordAva-(version)-x86_64.AppImage.

    It fails loudly at every step, as the macOS script does.
  - **A runtime-only image** (a second stage of `tools/ide/linux/Dockerfile`, or a second file beside it). It holds the GTK and WebKitGTK runtime, Xvfb and nothing else: no SDK, no `vpk` and no Node.
  - **Exact pairing (ADR-279 D4), asserted by the packager before any proof runs.** The toolchain inside the packed AppImage answers `sharpee --version` with the workspace's own line (the version in `packages/devkit/package.json` and `CHORD_LANGUAGE_VERSION` in `packages/chord/src/version.ts`), as `tools/ide/package-avalonia.sh` step 7 asserts for macOS. A mismatch stops the script. This is the check #869's stale toolchain would have tripped.
  - **Proofs against the artifact itself**, in that image:
    1. `tools/ide/toolchain-realpath-test.sh` against the toolchain inside the extracted AppImage, given an absolute path (#661).
    2. The AppImage launched under Xvfb with `--app-exit-state` on a scratch copy of `test-stories/scullery`. It ends "app exit state: done", logs the bundled toolchain tier and panes served from the package, and logs posts over the GTK route.
    3. The same launch in each D-6 candidate distribution's stock image (Ubuntu 22.04, Ubuntu 24.04, Debian 12 and a current Fedora), after installing only the packages the page would name. The result for each distribution goes in the findings.
  - **The release folder.** The AppImage joins the disk images in tools/ide/release-avalonia/(version)/downloads/, and CHECKSUMS.txt covers every file there. Today `tools/ide/release-avalonia.sh:198` deletes the version folder, and its checksum step covers only the disk images. Both drivers are changed so neither destroys the other's artifact. If D-4 is (b), `tools/ide/release-avalonia.sh` rebuilds and notarizes the disk images at the new version first.
  - **D-5's real-machine run** (under (b)): the AppImage copied to the PC's WSL2 Ubuntu 24.04 and run there. A scratch test story is opened, composed, played and its tree run, with output quoted and David's look recorded.
    - **Under (c), ruled 2026-12-03: done in the x86_64 QEMU guest on this Mac**, and recorded in findings section 10 (the file executed, FUSE mount and extract-and-run both to "app exit state: done", exit 0). Left open by that run, for David: the Reveal button opens two file-manager windows when none is running; PaneHost.Tests with parallel collections was not run there; David has not looked at the window himself, only at Claude's screenshots if he chooses to.
    - **The same day, on David's "a" ("Fix both, then build"):** Reveal fixed and the Documentation tab's macOS-only wording corrected, `tools/ide/project.yml` moved to 2.0.1, both disk images rebuilt and notarized, `release-avalonia-linux.sh` run end to end, and D-5's run repeated on the release AppImage with one file-manager window from a cold press (findings section 11). The release folder holds all three files and `shasum -c` prints OK for each. **The phase is not flipped:** section 9's named gaps are still owed (no test suite for `package-avalonia-linux.sh` or `release-avalonia-linux.sh`, the packed launch's two refusals never produced, Ubuntu 22.04's hang undiagnosed), and the `**Demonstrated**` line stays blank until they are closed or David rules on them.
  - **Docs.** `tools/ide/README.md` and `tools/ide/PaneHost/README.md` name the Linux release command and its prerequisites.
- **Files**: `tools/ide/package-avalonia-linux.sh` (new), `tools/ide/linux/`, `tools/ide/release-avalonia.sh`, `tools/ide/toolchain-realpath-test.sh`, `tools/ide/project.yml`, `tools/ide/README.md`, `tools/ide/PaneHost/README.md`, `docs/work/chord-ava-linux-download/findings.md`
- **Exit state**: The AppImage exists in the release folder, and CHECKSUMS.txt lists it with both disk images. Proofs 1 to 3 pass in the container, with a recorded result per distribution. D-5's chosen run is recorded.
- **Demonstration**: `bash tools/ide/package-avalonia-linux.sh` ends with its OK line naming the AppImage and its byte size. The runtime-image exit-state log ends "app exit state: done" and names the bundled toolchain tier. A SHA-256 check over the release folder's CHECKSUMS.txt prints "OK" for the AppImage and both disk images. The findings quote D-5's run.
- **Demonstrated**: 
- **Status**: CURRENT (since 2026-12-03)

### Phase 4: The download page offers Linux, and the release is published on sharpee.net
- **Tier**: Medium
- **Budget**: 250
- **Domain focus**: The website's download pages, and the outward-facing publish.
- **Entry state**: Phase 3 is DONE. D-6 is ruled. The relevant guides under `website/node_modules/next/dist/docs/` are read before any site edit (`website/AGENTS.md`).
- **Deliverable**:
  - **`website/src/components/download-card.tsx`.**
    - Each registry entry carries its own format instead of the hard-coded ".dmg".
    - A Linux entry is added: label "Linux", D-6's requirement line, and a size measured from the real artifact, as the disk image sizes were.
    - The grid lays out three tiles.
    - The header comment says what the Linux entry is and how its size was measured.
  - **`website/src/app/chord-writer/download/content.mdx`.**
    - The "two downloads rather than one" passage and the About This Mac callout are reworded for three downloads.
    - A Linux install section covers: the packages to install (D-6), making the file executable, running it, and the unsigned build's `sha256sum` check against the published hash (D-7).
    - The ⌘B instructions say Ctrl+B on Linux.
    - The section stays within ADR-244's minimal-scroll rule.
  - **Platform sentences elsewhere.** `website/src/app/chord-writer/content.mdx` (its opening line and "What you need") and `website/src/app/chord/content.mdx:105` name the platforms Chord Ava runs on. If D-4 moved the version, `website/src/lib/versions.json` follows `tools/ide/project.yml` through the site's sync step.
  - **The site check.** `npm run build` in `website/`. The built download page then holds all three /downloads/ links and the Linux requirement line, checked by a search of the prerendered HTML.
  - **Publish, after David's word.**
    1. The work is on `main` by his commit.
    2. Over the SSH connection he opens, `website/deploy-remote.sh` runs with `--downloads` pointed at the release folder. Its own check asks for a 200 on each uploaded file.
    3. The live checks: the download page carries the AppImage link, the AppImage answers 200, and the live file's SHA-256 equals its CHECKSUMS.txt line.

    If #878 stops the deploy, the work stops and is reported.
- **Files**: `website/src/components/download-card.tsx`, `website/src/app/chord-writer/download/content.mdx`, `website/src/app/chord-writer/content.mdx`, `website/src/app/chord/content.mdx`, `website/src/lib/versions.json`
- **Exit state**: sharpee.net's download page shows three tiles. The Linux link serves the artifact, its live SHA-256 matches CHECKSUMS.txt, and the platform sentences name Linux.
- **Demonstration**: `curl -s https://sharpee.net/chord-writer/download` contains the AppImage's /downloads/ link and the Linux requirement line. `curl -sI -L https://sharpee.net/chord-writer/download` answers 200. A HEAD request for the AppImage answers 200. The SHA-256 of a fresh download of the live AppImage equals its CHECKSUMS.txt line. Each check is quoted with its time.
- **Demonstrated**: 
- **Status**: PENDING
