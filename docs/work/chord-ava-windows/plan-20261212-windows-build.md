# Session Plan: Chord Ava for Windows x64 — built, packed and proven on David's Windows PC, collected and published from the Mac

**Created**: 2026-12-12
**Revised**: 2026-12-12, session 208556. The plan was rewritten from "everything that can run on the Mac runs there" to two machines. A Claude Code session on David's Windows PC makes the head's code changes and builds, packs, installs and runs the app. The Mac session only collects the file beside the 3.0.0 macOS and Linux files and deploys it. David's words: "before we do this, I _can_ run the plan on windows if that's better", then, to "Do you want me to have the planner revise the plan so a session on the PC does the code changes, the pack, the install and the run, and the Mac does only the collection and the deploy?": "yes, revise the plan for the PC". That answers D-3. Because of it, D-2 shrinks, D-5's Azure route needs no third-party signer, and the Velopack gate becomes decision D-8.
**Revised**: 2026-12-14, session aacb03 (on the Mac). David ruled D-6 as (b): all three platforms move to 3.0.1. Phase 3 gains the version line and packs at 3.0.1 from a pushed commit. Phase 4 rebuilds the macOS and Linux files at that commit, collects all four into a 3.0.1 release folder, and grows from Medium to Large.
**Plan Status**: ACTIVE
**Overall scope**: Take the Avalonia head (`tools/ide/PaneHost`) to a released Windows x64 installer. A Claude Code session on David's Windows PC does the head's Windows changes, the native `win-x64` publish, the `vpk` pack, the install on a clean machine, and the installed app's run, in which a story is opened, built and a turn played. The Mac session rebuilds the macOS and Linux files at 3.0.1 from the same commit (D-6), collects that exact Windows file beside them in the 3.0.1 release folder, and offers all four on sharpee.net. A last PC phase proves a reader's download. Tracking issue: #915.
**Bounded contexts touched**: N/A — packaging and release tooling for Chord Ava (`tools/ide`, `website/`). There is no domain-model change, and nothing under `packages/` is planned.
**Key domain language**: N/A (technical terms used throughout: head, bundle marker, toolchain, Setup.exe, exit-state run, clean machine, hand-off folder, release folder)

## References consulted
- `docs/architecture/adrs/INDEX.md` — the ADR index, rebuilt for this plan by `adr-index.sh`. It has 415 records: 32 OPEN, 151 IMPLEMENTED, 52 ABANDONED, 7 IGNORE and 173 unclassified, with 4 `technical` and 0 `product` by Kind. Seven were opened: ADR-409 and ADR-410 (OPEN, technical); ADR-411 (OPEN); and ADR-279, 280, 341 and 351 (unclassified). They were picked because their titles, Summaries or Scope lines name Windows, packaging, Chord Ava, `tools/ide/PaneHost` or `tools/ide/PaneHost.Tests`. The other 29 OPEN records were triaged by Summary: unbuilt engine, language and client features, or the superseded IDE framing of ADR-154. ADR-112 concerns signing *story* builds, not the app. The remaining unclassified records have no Summary line, so they were triaged by title only (the backfill is #766). ABANDONED and IGNORE records were not opened.
- `docs/architecture/adrs/adr-341-chord-writer-windows.md` — Building on a Windows host now honours D7's "Built on a Windows host (no cross-compile …)" (line 56). Three clauses still differ from this plan, and they are D-2:
  - D7's signing step "run by the publishing workflow on its Windows runner";
  - D7's "installer with an update channel that mirrors Sparkle's role on macOS";
  - AC-7's "signed installer built by the publishing workflow on a Windows runner" (line 76), which covers the build as well as the signing.

  Still in force: D6's x64 only (Windows on ARM deferred indefinitely), D6's real project folders under `Documents\<Story Title>\`, and Q-3's choice of Azure Trusted Signing under David's account (2026-09-08), now option (c) of D-5. D1, D2 and AC-6 carry dated "no longer holds" notes.
- `docs/architecture/adrs/adr-351-chord-writer-host-shape.md` — DRAFT. D2 carries Chord Writer forward on Avalonia + Velopack as one codebase for all three systems, so the Windows app is `tools/ide/PaneHost` and not a second codebase. Its Phase 7 record (`docs/work/archive/avalonia-ide-evaluation/phase-7-windows-check.md:121`) found `vpk pack --azureTrustedSignFile` in vpk 1.2.0 on Windows. The Consequences say "`tools/winide` stays reserved and empty" (D-7). It still owes "a signed installer and an actual install run, both needing David's Azure Trusted Signing identity and his machine". This plan is that run.
- `docs/architecture/adrs/adr-279-chord-writer-packaging.md` — The app bundles its exact toolchain (D4), so the packed `sharpee --version` must read the workspace's own line. Amendment A2 makes sharpee.net the front door and the file host (`website/deploy-remote.sh --downloads`). No GitHub release is used.
- `docs/architecture/adrs/adr-280-chord-writer-project-model.md` — Amendment A1 (lines 174-176): "`StoryLocationMirror.folderName` is the single folder-naming rule, and `StoryHome` delegates to it so the app cannot grow a second one." That text names the Swift head's method. The C# head keeps the same shape: `StoryHome.ProjectDirectory` delegates to `StoryLocationMirror.FolderName` (`tools/ide/PaneHost/Shell/StoryHome.cs:55`). So the Windows character rule goes inside `FolderName`, never beside it. The default home is `Documents/<Story Title>/`.
- `docs/architecture/adrs/adr-409-singular-and-plural-forms.md` — OPEN, technical; its Scope names `tools/ide/PaneHost` and `tools/ide/PaneHost.Tests`. Its PaneHost obligations (D7, AC-9 to AC-11: the version check and lexer corpus at the Chord version, the singular/plural fix and its World Index marks) are language-surface work, owned by its own implementing plan. **It constrains nothing here** beyond what the packagers already enforce: the packed app must carry the workspace's own Chord version (the Documentation tab's `chordLanguageVersion` check and the toolchain's version line). This plan changes no lexer corpus, template or language surface.
- `docs/architecture/adrs/adr-410-create-line-holds-name-and-aka.md` — OPEN, technical; its Scope names `tools/ide/PaneHost` and `tools/ide/PaneHost.Tests`. Its PaneHost obligation (line 78: the IDE heads' New Story template, generators and lexer corpus write the head form) is language work. **It constrains nothing here.** The Windows hand check's New Story uses whatever template the bundled devkit carries, and this plan does not edit it.
- `docs/architecture/adrs/adr-411-chord-ava-right-side-layout.md` — OPEN. D11 makes this release Chord Ava 3.0.0. Its Scope includes `tools/ide/check-real-pages.sh`, which Phase 1 extends with one required line.
- `docs/context/project-profile.md` — The stack is .NET 10, Avalonia 12.1.2, AvaloniaEdit 12.0.0 and Avalonia.Controls.WebView 12.1.0. `tools/ide/PaneHost.sln` sits outside the pnpm and turbo graph. No CI gates. **Line 13 wrongly says 2.0.2 shipped "for macOS, Windows and Linux"**: no Windows file has ever shipped. Phase 4 corrects it.
- `docs/context/session-20261212-1312-main.md` — Open items: when that summary was written the 3.0.0 macOS and Linux files were built but not yet uploaded. They were uploaded and sharpee.net deployed later the same day, in session 208556 (the outgoing plan's Phase 9, step 5, "Published"), so the 3.0.0 release folder and the live download page are what Phase 4 adds the Windows file to. #915 is the long-term item this plan answers.
- `docs/work/archive/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md` and `docs/work/archive/avalonia-feature-complete/parity.md` — **That plan's Phase 7 is carried into this one.** Phase 7 (line 262) covered the same Windows work, parity rows 54 to 59, and was CURRENT from 2026-11-30 until David's answer to D-1 on 2026-12-12; it now reads ABANDONED, carried here, and that plan is archived. It also carries two of David's rulings:
  - "2 a" (`docs/work/archive/avalonia-feature-complete/parity.md:232`, 2026-11-29): Windows work over SSH. It was never set up, and D-3 below replaces it.
  - "Row 55" (2026-12-01): Windows ships on `LoopbackPaneDoor`, and no WebView2 door is built.
- `docs/work/archive/avalonia-ide-evaluation/phase-7-windows-check.md` — On 2026-09-14, on Windows 11 Pro 10.0.26200 x64, `PaneHost` built with 0 warnings and 0 errors, and vpk produced `Setup.exe`, a portable zip and a delta package in 8.4 s. That pack was of a spike whose `Main` called `VelopackApp.Build().Run()`. Line 125: vpk on Windows "refuses to pack an app that does not call `VelopackApp.Build().Run()` in `Main` … It is a hard gate, not a warning" (D-8).
- `docs/work/archive/chord-writer-avalonia-production/evidence/phase-3b-toolchain-portability.md` — Ruling of 2026-09-16: "cross-assemble from macOS, defer Authenticode signing to the Windows box". The cross-assembled win32 toolchain was checked on the Mac only. Line 145 lists as unproven "Whether pnpm's junctions on Windows survive the seal's symlink-escape scan".
- `docs/proposals/` — Scanned. No accepted item bears on Windows packaging.
- Product ADRs not consulted (no Scope intersection): none

## Measured or read for this plan (2026-12-12, on the Mac)

- `~/.dotnet/tools/vpk "[win]" pack -h` printed "Directive enabled for cross-compiling from OSX (current os) to Windows."
- **The VelopackApp check exists only for Windows targets.** `--skipVeloAppCheck` ("Skip the VelopackApp builder verification") appears in the `-H` listing of `vpk "[win]" pack`. It does not appear in the macOS pack's listing or in `vpk "[linux]" pack`'s. So the macOS and Linux packagers do not get past the gate; they never meet it. `tools/ide/package-avalonia.sh` passes no skip flag (its vpk arguments are listed under step 6), and the Linux pack line in `tools/ide/linux/run-in-container.sh` passes none either. `PaneHost` references no Velopack package, so the Windows pack will meet the gate.
- `tools/ide/vendor-toolchain.sh` refuses any host but Darwin (`tools/ide/vendor-toolchain.sh:118`), by design: "Refusing elsewhere is not portability theatre". Its host-esbuild detection (`tools/ide/vendor-toolchain.sh:304`) assumes a darwin host. It also leans on `file -b`, `shasum`, `perl`, `unzip` and `pnpm`.
- `tools/ide/toolchain-realpath-test.sh` is POSIX-shaped. It looks for `bin/sharpee` and scrubs the environment with `env -i` (`tools/ide/toolchain-realpath-test.sh:59`), which on Windows would also remove `SystemRoot` and `ComSpec`.
- `tools/ide/check-real-pages.sh` runs the checkout build with `dotnet run` (`tools/ide/check-real-pages.sh:506`). Its `--plant` and `--log` forms judge a run made elsewhere, which is how the Linux container is judged.
- The head's Windows state:
  - `RepoPaths#CurrentBundleLayout` returns `BundleLayout.None` on Windows (`tools/ide/PaneHost/Hosting/RepoPaths.cs:319`), so an installed app would throw resolving its assets (parity row 54).
  - `RepoPaths#DefaultDevOut` gives Windows a macOS `Library/Caches` path.
  - `StoryLocationMirror#FolderName` rewrites only `/`, `:` and `\`.
  - No `.ico` exists, and no `ApplicationIcon` is set.
  - The Windows branches that exist were written on the Mac and have never run on Windows: `ToolchainResolution` (`sharpee.cmd`, `node.exe`, the process PATH at `tools/ide/PaneHost/Hosting/ToolchainResolution.cs:111`), `NativeHostServices#NeedsCommandProcessor`, `FileReveal` (`explorer.exe /select,`) and `MenuShape.Windows`.
- `tools/ide/README.md:59` names .NET SDK 10.0.300, but no `global.json` pins it. The September PC run used 10.0.401 and recorded it as a deviation.
- `tools/ide/release-collect.sh` takes `--kind exe` unchanged.
- `docs/context/.current-plan` is tracked in git, so a pushed commit carries this plan and its pointer to the PC.

## Two machines, one plan

- **Who runs what.** Phases 1, 2, 3 and 5 run on the PC, in a Claude Code session that has none of this conversation; each phase is written to stand alone. Phase 4 runs on the Mac. The gitignored release folder (`tools/ide/release-avalonia/`) lives only on the Mac, and `website/deploy-remote.sh` rides the Mac's SSH master connection to the server.
- **Who writes which record.** Each phase's own session writes its `**Demonstrated**` line in this file: the PC session for Phases 1, 2, 3 and 5, the Mac session for Phase 4. Each also runs `plan-phase.sh flip` and `advance` for its phase, if DevArch's scripts run on its machine (Phase 1 step 1 records whether they do on the PC). If they do not, the PC session writes the Demonstrated line and the Mac session runs the flip and advance after it pulls.
- **Git.** Every session pulls `main` before it starts. When a phase's evidence is written, the session asks David to commit and push. Commits happen only at David's word; they carry all changes unless he says otherwise, on `main`, since this is release work. The other machine reads the evidence from `origin/main`.
- **Files that cross between machines.** Each one crosses with a SHA-256 written beside it on the sending machine and checked on arrival before it is used. David carries it, by Remote Desktop folder redirection or a share, unless he says otherwise:
  1. *Mac → PC, only if D-9 falls back to the Mac:* the win32 toolchain as a `.tar.gz` named with the commit it was assembled at.
  2. *PC → Mac, the end of Phase 3:* the hand-off folder. It holds the release Setup.exe, the clean-machine result (shell log, toolchain lines, machine facts, signature status), and a `SHA256SUMS` file in `sha256sum` format, which the Mac checks with `shasum -a 256 -c`.
  3. *Mac → PC, after Phase 4:* no file crosses. The Mac writes the published file's SHA-256 into Phase 4's Demonstrated line and pushes. The PC reads it from origin and compares it with the file it downloads from sharpee.net.

## Decisions needed from David

Answered:

- **D-3 (answered 2026-12-12, session 208556): Claude Code runs on the PC**, option (c) of the first draft. David: "before we do this, I _can_ run the plan on windows if that's better", then "yes, revise the plan for the PC". This replaces "2 a" (`docs/work/archive/avalonia-feature-complete/parity.md:232`, 2026-11-29: Windows work over SSH), which was never set up.

- **D-1 (answered 2026-12-12, session 208556): the feature-complete plan's Phase 7 is ABANDONED there and carried into this plan**, option (a). Offered (a) "mark it ABANDONED, carried into this plan" or (b) "leave it live and have this plan cite it", David: "a". That phase now reads ABANDONED, its plan reads DONE (Phases 1 to 6 DONE, 7 and 8 ABANDONED), and the plan was moved by hand to `docs/work/archive/avalonia-feature-complete/`. Row 59 (#452, #453, #454, the repository's own test gates run on Windows) is not carried: it changes `packages/` and `scripts/` and concerns building the repository on Windows, not the app. Whether it gets its own plan is David's call, and he has not been asked.

- **D-9 (answered 2026-12-13, session d9d6bd, on the PC): the win32 toolchain is assembled on the PC.** The two planned changes were not enough (Phase 1 step 2's record). Offered (a) the Mac assembles and hands the archive across, or (b) make the assembler run on Windows, David: "make the assembler run on Windows". This amends the 2026-09-16 ruling "cross-assemble from macOS": the Mac still can, and the Windows installer's toolchain now comes from the PC. Hand-off 1 is not used.

- **D-8 (answered 2026-12-13, session 72f58b, on the PC): add the Velopack package and the `Main` call**, option (a). Offered (a) "Add Velopack", confined to the Windows build if it can be, or (b) "Skip the check", David: "Add Velopack". If the package or the call reaches macOS and Linux, the session stops and D-6 returns.

- **D-4 (answered 2026-12-13, session 72f58b, on the PC): Windows Sandbox**, option (a). Offered Windows Sandbox, this PC, or another Windows machine, David: "Windows Sandbox". The feature is off on this PC (Phase 1 step 1), and turning it on is David's (elevated, and usually a restart), before Phase 2 step 4.

- **D-6 (answered 2026-12-14, session aacb03, on the Mac): all three platforms move to 3.0.1, and the macOS and Linux files are rebuilt**, option (b). The question came back as its last line below said it would. `git diff 73a566f04 655bf754e -- tools/ide/PaneHost/Hosting/NativeHostServices.cs` shows two changes to `RunAsync`, which every platform runs: Phase 1's `cancellation.ThrowIfCancellationRequested()` after `WaitForExitAsync` (a run cancelled while the process was starting used to return the killed process's exit code and now throws), and Phase 2's UTF-8 on both pipes. The published macOS and Linux 3.0.0 files were built before both. Offered (a) Windows ships as 3.0.0, (b) all three move to 3.0.1, or (c) Windows alone ships as 3.0.1, with (b) recommended, David: "b". Phase 3 moves the version line and packs at 3.0.1. Phase 4 rebuilds the macOS and Linux files at the PC's release commit and collects all four into `tools/ide/release-avalonia/3.0.1/`.

- **D-5 (answered 2026-12-14, session aacb03, on the Mac): Azure Trusted Signing**, option (c), which ADR-341 Q-3 chose on 2026-09-08. Told that D-5 was next, David: "we already covered this - I have an Azure account and we did all the setup - I just need to connect it to the Windows box". The setup was done from a Claude Desktop session. Its record is kept out of the repository on David's word ("move the Azure details to .azure and scrub anything that might get pushed"): the checkout's `.azure/` folder on the Mac, which git ignores whole (`.gitignore:220-224`), holds the runbook, the sign-in, and the metadata file that `vpk pack --azureTrustedSignFile` reads. No account name, id, address or secret from that folder is written into this plan, a session record, a log or a commit. The PC gets none of it by a pull: David carries the folder to the PC checkout.

  - The runbook's per-release route signs one executable with a different tool, driven from the Mac, and predates D-3 and D-8. This plan packs on the PC and signs through `vpk`, which covers Setup.exe and the files it installs. The runbook's setup holds, and Phase 3 step 1 rewrites its per-release section once a signature reads Valid.
  - The runbook's open items stand as of this date: a secret rotation that is David's to run, and the first signature, which nobody has made or verified (`docs/work/archive/avalonia-ide-evaluation/phase-7-windows-check.md:123`). What `vpk` needs installed on the PC to sign is unknown. Phase 3 step 1 records what the PC needed and the first Valid signature.

- **D-2 (answered 2026-12-14, session aacb03, on the Mac): proceed, and a new ADR supersedes the three clauses**, option (a). Offered (a) a new ADR that supersedes ADR-341 D7's signing and update-channel clauses and AC-7, written in Phase 4, (b) a dated note on ADR-341, or (c) keep ADR-341 as written and make Phase 3 a Windows-runner publishing workflow, with (a) recommended, David: "a". Phase 3 runs as planned: packed and signed by hand on the PC, no CI, no update feed. Phase 4 step 8 writes the ADR.

- **D-7 (answered 2026-12-14, session aacb03, on the Mac): delete it**, option (a). David, after Phase 3 was committed and told that Phase 4 waited on this ruling: "delete tools/winide". The directory held one tracked file, `tools/winide/README.md` (1253 bytes, read before the deletion), and `git rm -r tools/winide` removed it the same session. Two live documents that said the directory exists were corrected with it: `tools/ide/README.md` (the sentence under "Chord Ava for Windows") and `docs/core-concepts/prerequisites.md` (the Windows paragraph, which now names `tools/ide/PaneHost` and points at the README's list). The decision records that still name the directory are Phase 4 step 8's.

Not answered (every decision below is answered above and is kept as it was asked). Each names the phase it blocks:

- **D-8 (blocks Phase 2): the Velopack app check.** vpk on Windows refuses to pack an app whose `Main` does not call `VelopackApp.Build().Run()`. This was measured on Windows on 2026-09-14 (`docs/work/archive/avalonia-ide-evaluation/phase-7-windows-check.md:125`). `PaneHost` has never called it, and the macOS and Linux packagers never meet the check (see "Measured" above). Options:
  - (a) Add the Velopack package at a pinned version and call `VelopackApp.Build().Run()` first thing in `Main`. Setup's install and uninstall hooks are then handled, which is what the September spike did. This adds a package to the pinned set, the same kind of decision as Row 55's upgrade. Phase 2 checks whether the package and the call can be limited to Windows. If they reach macOS and Linux, they change those builds' startup, and D-6 returns.
  - (b) Pack with `--skipVeloAppCheck`. No code changes. Setup still runs the app with its install and uninstall hook arguments, which `PaneHost` does not know. Whether the window opens during install and uninstall, and whether Setup waits on it, is unmeasured, and Phase 2 measures it.
- **D-4 (blocks Phase 2): the clean machine.** The installed app must lean on nothing it does not ship. Options:
  - (a) Windows Sandbox on the PC. It is built into Windows 11 Pro, disposable, and has no Git Bash, .NET SDK or Node. The PC session can start it with a `.wsb` configuration that maps the hand-off folder and runs the runner at logon, so no hands are needed. Whether its image carries the WebView2 runtime is checked, not assumed.
  - (b) The PC itself. It has the .NET SDK, Node and a checkout, so the run proves less. The run's log names the toolchain tier it used, so a leak through PATH would show.
  - (c) Another Windows machine.
- **D-9 (raised in Phase 1 and answered above, 2026-12-13; kept here as it was asked): where the win32 toolchain is assembled.** See Phase 1 step 2. If making `tools/ide/vendor-toolchain.sh` run on Windows takes more than lifting the host guard and teaching the host-esbuild detection about Windows, it re-opens the 2026-09-16 ruling. The fallback is the Mac assembling the toolchain and sending it across as hand-off 1.
- **D-2 (blocks Phase 3): ADR-341 D7 and AC-7.** Building on the PC honours D7's "no cross-compile". Three clauses still differ:
  1. D7's signing "run by the publishing workflow on its Windows runner" (this plan signs, if at all, by hand on the PC, with no CI);
  2. D7's "installer with an update channel that mirrors Sparkle's role on macOS" (this plan ships Setup.exe with no update feed, as the macOS and Linux files ship);
  3. AC-7's "built by the publishing workflow on a Windows runner".

  Options:
  - (a) Proceed, and record the change in a new ADR that supersedes those clauses, written in Phase 4.
  - (b) Proceed, and add a dated note to ADR-341.
  - (c) Keep D7. Publishing CI is the one CI exception this project allows, so a Windows-runner workflow that builds and signs is permitted. Phase 3 would become that workflow, and the update channel would need a plan of its own.

  Recommended: (a). David's standing practice is to supersede an ADR rather than work around it.
- **D-5 (blocks Phase 3): signing.** ADR-341 Q-3 already chose (c) on 2026-09-08. With the pack on Windows, vpk's own `--azureTrustedSignFile` is available (`docs/work/archive/avalonia-ide-evaluation/phase-7-windows-check.md:121`), so that route needs no third-party signer. Confirm or change it:
  - (a) Unsigned. Free. SmartScreen shows "Windows protected your PC" and needs "More info" then "Run anyway", and browsers may warn on the download. The download page says so and publishes the SHA-256, as the Linux tile does.
  - (b) A code-signing certificate from a commercial certificate authority. Roughly a few hundred US dollars a year (check current prices). The key must sit on a hardware token or a cloud HSM, so signing happens on the PC with the token present, through vpk's signtool parameters. SmartScreen reputation builds with downloads rather than arriving with the certificate.
  - (c) Azure Trusted Signing (Q-3's choice). A monthly Azure fee (the Basic tier was about US$10 a month at last public pricing; check the current name, terms and individual-developer eligibility at sign-up), a one-time identity validation of David, and a signing account and certificate profile described in a `metadata.json`. No key on any machine. Signing runs on the PC through `vpk pack --azureTrustedSignFile`; what that needs installed on the PC is checked at setup.

  With any route, SmartScreen behaviour for a new publisher is observed in Phase 5, not promised.
- **D-6 (blocks Phase 3): the version.** This plan assumes **Windows joins 3.0.0**. Phase 1 changes shared source files, but every behaviour change is a Windows-only branch or exists only in an `--app-exit-state` run, so macOS and Linux behave as their 3.0.0 files do. The Windows 3.0.0 is still built from later source than those files. Options:
  - (a) Windows ships as 3.0.0 (assumed).
  - (b) All three move to 3.0.1, and the macOS and Linux files are rebuilt.
  - (c) Windows alone ships as 3.0.1. A release folder holds one version (`tools/ide/release-collect.sh:39`), and the download card builds every file name from one version (`website/src/components/download-card.tsx:71`), so the card would need a version per file.

  If D-8 (a) reaches macOS and Linux, or D-5 adds shared code, (a) no longer describes those files honestly, and this question comes back.
- **D-7 (blocks Phase 4's records): `tools/winide`.** It is a reserved, empty directory with one README (`tools/winide/README.md`), written for the WPF mirror that ADR-351 D2 replaced with one codebase. Options:
  - (a) Delete it. Deletion is David's to confirm.
  - (b) Keep it, with its README rewritten to point at `tools/ide/PaneHost`.

  Either way, ADR-351's "stays reserved and empty" and ADR-341's Scope line get a dated note. Recommended: (a).

## Open issues these phases bear on

- **#478 (OPEN)**, `RepoPaths.Node` and the platform leaf. Closed by Phase 1's Windows evidence, where the editor bridge runs under the vendored `node.exe` in a real run.
- **#865 (OPEN)**, the login-PATH and bundle toolchain tiers not exercised in an installed app. Phase 2's installed run logs the tier it resolved (`tools/ide/PaneHost/Shell/ShellWindow.axaml.cs:2735`). On the clean machine that is the bundle tier, which is #865's evidence for Windows. The login-PATH tier on Windows is the process PATH, and Phase 2 records it only if the PC has a `sharpee` on PATH. The evidence is posted to #865, which stays open for macOS unless that evidence exists already.
- **#914 (OPEN)**, the real-page gate does not judge a run in which every line passes. Phase 1 extends the gate with a played-turn line on the planted run. It adds no all-pass run, so it does not touch #914, which stays open.
- **#462 (OPEN)**. Item 1 is the macOS bundle post-processing before notarization, which `tools/ide/package-avalonia.sh`'s relocation recipe already does (ADR-351 Q-5). It does not bear on Windows, and the Windows install layout in Phase 1 does not close it.
- **#915.** Closed by Phase 5.
- **#452, #453, #454.** Left open (D-1).

## Out of scope

- Windows on ARM (ADR-341 D6, deferred indefinitely).
- An update feed (no Chord Ava head has one; see D-2).
- The WebView2 pane door (the "Row 55" ruling keeps `LoopbackPaneDoor`).
- Keyboard-shortcut design (issue 897; a shortcut finding on Windows is recorded there).
- CI, unless D-2 (c) is chosen.
- Anything under `packages/` without a discussion gate first.

## Phases

### Phase 1: The PC is ready, and the head runs on Windows from a checkout (PC)
- **Tier**: Large
- **Budget**: 400
- **Machine**: the Windows PC, in a Claude Code session started fresh. Read this whole plan first; it is the only context that session has.
- **Domain focus**: The PC's prerequisites, the win32 toolchain assembled and run on Windows, and the head's Windows install layout and path rules, run for real on Windows from a checkout.
- **Entry state**:
  - David has answered D-1 (he has: "a", 2026-12-12).
  - This plan and `docs/context/.current-plan` are on `origin/main`: the Mac session's commit carrying them has been pushed at David's word.
  - David is reachable for stop-and-ask questions.
- **Deliverable**:
  1. **Prerequisites, checked and recorded before anything else. Nothing is installed without David's yes; a missing item stops the phase and is reported.** Record each with its output:
     - Windows edition, version and build, and the architecture;
     - Git and Git Bash versions;
     - the checkout's path, a clean `git status`, and `HEAD` equal to `origin/main` after `git pull`;
     - Node and pnpm versions (pnpm 10.13.1 is the workspace's);
     - `./repokit build` exiting 0 (it is a bash shim, so Git Bash is required);
     - `dotnet --list-sdks`, against the 10.0.300 that `tools/ide/README.md:59` names (a different 10.0 SDK is a recorded deviation, as in September, not a stop);
     - vpk 1.2.0 under the user's `.dotnet\tools`;
     - the WebView2 runtime version;
     - whether `gh` is installed and signed in;
     - whether DevArch's hooks fire in this session and whether `~/.claude/scripts/plan-phase.sh` runs under Git Bash;
     - if D-4 is (a), whether the Windows Sandbox feature is on.

     **Recorded, 2026-12-13, session d9d6bd (on the PC). Every item is recorded; the build ran after David's "yes, run pnpm install and the build steps".**
     - Windows 11 Pro 10.0.26300, 64-bit (`Get-CimInstance Win32_OperatingSystem`); AMD Ryzen 5 6600H.
     - `git version 2.55.0.windows.3`; `GNU bash, version 5.3.15(1)-release (x86_64-pc-cygwin)`.
     - Checkout `C:\Users\David\repos\sharpee`; `git pull --ff-only` printed "Already up to date."; `git rev-parse HEAD origin/main` printed `a30a80bfd72e8760f84d6701366263f46b652f69` twice. `git status -sb` is not clean: untracked `tools/spikes/` (holding `adr-341`, there before this session) and a hook temp file `docs/context/.session-state-d9d6bd.json.7sIcZz`.
     - Node v24.19.0; pnpm 10.13.1; jq 1.8.2 (`jq -b -n 0` printed 0).
     - `dotnet --list-sdks` printed only `10.0.401` — a deviation from the README's 10.0.300, as in September.
     - `dotnet tool list -g` lists vpk 1.2.0; `vpk.exe` is in `C:\Users\David\.dotnet\tools`.
     - WebView2 runtime 158.0.4370.61 (the EdgeUpdate client key under `HKLM:\SOFTWARE\WOW6432Node`).
     - `gh` 2.100.0, signed in to github.com as ChicagoDave, scopes `gist`, `read:org`, `repo`, `workflow`.
     - DevArch 9.5.5: the hooks fire (`docs/context/.devarch-events-d9d6bd.jsonl` has session-start and post-tool-use rows). `plan-phase.sh` is in neither `~/.claude/scripts` nor `~/.devarch/scripts`, so the Mac session runs the flip and advance for the PC phases.
     - Windows Sandbox: `C:\Windows\System32\WindowsSandbox.exe` is absent, so the feature reads as off; the elevated `Get-WindowsOptionalFeature` query was not run.
     - `./repokit build` exited 0, ending "bundle: dist/cli/sharpee.js (5428480 bytes)" and "=== build complete ===", version 5.8.1. Before it, the clone was stale: `node_modules/.modules.yaml` was dated 2026-09-12 and `node_modules/.pnpm/lock.yaml` differed from `pnpm-lock.yaml` (256 differing lines), and the `dist` folders were from September. So, in the order of `docs/core-concepts/prerequisites.md` §2: `pnpm install` ("Packages: +4 -1", `@davidcornelson/tsf` 1.0.4 → 1.1.0; build scripts of `@vscode/vsce-sign` and `keytar` ignored), `npx tsf build` ("✓ Build complete", 35 packages), `pnpm --filter @sharpee/repokit build` (`tsc`, no output), then `./repokit build`. The build rewrote 11 files under `packages/sharpee/docs/genai-api/` (issue 453); they were discarded with `git checkout --`.

     Evidence that this PC built the repository before: issue 454 records full `turbo run test:ci --continue` gates "on the Windows clone" on 2026-09-12, and the Phase 7 record above built `PaneHost` and packed with vpk there on 2026-09-14. That is three months old, so treat it as likely, not verified.
  2. **The toolchain assembly, measured.** As written, `tools/ide/vendor-toolchain.sh` stops on any host but Darwin (line 118), and its host-esbuild detection assumes darwin (line 304). The probe:
     - In the working tree only, uncommitted, lift the host guard and make the host-esbuild detection recognise Windows.
     - Run `vendor-toolchain.sh <dir> --target win32 --arch x86_64` under Git Bash, and record each step's result, including the open question of whether pnpm on Windows leaves junctions that the seal's symlink scan does or does not see.
     - If the run is clean with only those two changes, **ask David** whether to commit them, because they amend the 2026-09-16 design.
     - If it needs more, restore the file and **stop and ask: that is D-9**. The fallback is hand-off 1: the Mac assembles the toolchain at the PC's `HEAD`, writes the `.tar.gz` and its SHA-256, David carries it, and the PC checks the hash and refuses an archive named for another commit.
     **Measured, 2026-12-13, session d9d6bd (on the PC): the two changes are not enough, so this is D-9. The file is restored.**
     - The host reads `MINGW64_NT-10.0-26300`, `x86_64`. `shasum`, `perl`, `unzip`, `file`, `tar`, `mktemp`, `du` and `readlink` are all under Git Bash's `/usr/bin`; `node-v22.23.1-win-x64.zip` and its `SHASUMS256.txt` line are in `tools/ide/vendor/node/`.
     - With the host guard lifted for `MINGW*|MSYS*` and the host esbuild set to `@esbuild/win32-x64`, `bash -x tools/ide/vendor-toolchain.sh <scratch> --target win32 --arch x86_64` exited 1 before step 1, at line 202: `node -p "require('/c/Users/David/repos/sharpee/packages/devkit/package.json').version"` threw "Cannot find module '/c/Users/David/repos/sharpee/packages/devkit/package.json'". The script splices its Git Bash path into inline node code, where Git Bash does not convert it and Node on Windows cannot read it. The same splice is at lines 312, 318 and 337.
     - Nothing past that line ran: the checksum, the unzip, the two `pnpm deploy` runs, the seal scan and the junction question are all unmeasured on Windows. A third working-tree change (repo paths taken with `pwd -W`) was written but its run was not made, and it was discarded with the other two by `git checkout -- tools/ide/vendor-toolchain.sh`.

     **Made to run on Windows, 2026-12-13, session d9d6bd, after D-9's answer. Uncommitted; the macOS paths have not been re-run since the change.**
     - Five changes to `tools/ide/vendor-toolchain.sh`:
       1. The host guard accepts `MINGW*|MSYS*` as a Windows host, and a Windows host refuses every target but `win32`.
       2. The host esbuild is `@esbuild/win32-x64` on a Windows host, so no graft runs.
       3. `IDE_DIR` and `REPO_ROOT` are taken with `pwd -W` where it exists (`C:/...`), which fixes the line 202 failure.
       4. **The junction question, answered.** `pnpm deploy` of platform-browser on Windows leaves three junctions into the checkout (`core`, `engine`, `world-model`), and the seal scan does see junctions. But Git Bash's `cp -R` copies everything behind a junction, so the graft carried whole packages with 110 links into the checkout, and the scan refused one (`@playwright/test`). On a Windows host the junctions are now dropped before the copy, each only when the devkit closure holds the sealed package, with `rm -f` and never `-r`.
       5. On a win32 target the files pnpm writes under `node_modules/.bin` on Windows (18 of them) are removed, so `.bin` is empty whichever host assembled it; and the last gate judges `bin/sharpee.cmd` by size, because Git Bash answers `-x` false for a `.cmd`.
     - `bash tools/ide/vendor-toolchain.sh <scratch> --target win32 --arch x86_64 --force` exited 0, printing "dropped 3 workspace junction(s)", "seal verified", "0 removed — zero symlinks remain", "18 .bin shim file(s) removed (Windows host)" and "vendor-toolchain: OK (win32/x86_64) — 164M".
     - `--target linux` and no `--target` each exited 1 with "a Windows host assembles --target win32 only", and wrote nothing.
     - The assembled `bin\sharpee.cmd --version` printed "Sharpee 5.8.1 · Chord 4.3.0", exit 0, which is the workspace's line (`packages/devkit/package.json` 5.8.1, `CHORD_LANGUAGE_VERSION` 4.3.0). The launcher has CRLF line endings; `esbuild.exe` reads "PE32+ executable … x86-64".
     - `git status -sb` after the runs shows only this plan and `tools/ide/vendor-toolchain.sh` modified; the three junction targets' `dist/index.js` are still in the checkout.
     - Not done: the assembler on macOS after these changes (changes 1, 2, 4 and the `.bin` removal are no-ops there by construction; change 3 falls back to plain `pwd`; the last gate's `-x` is now `-s` for the cmd launcher on macOS too). The Mac session should run one win32 and one darwin assembly before the next macOS or Linux release.

  3. **The toolchain runs on Windows.** The assembled `bin\sharpee.cmd --version` prints the workspace's line, "Sharpee <packages/devkit version> · Chord <CHORD_LANGUAGE_VERSION>". The toolchain scaffolds and builds a story with nothing else on PATH. `tools/ide/toolchain-realpath-test.sh` gains a win32 branch: it finds `bin/sharpee.cmd`, and its scrub keeps `SystemRoot`, `ComSpec`, `TEMP` and `PATHEXT` with a System32-only PATH. It also gains a committed fixture it must fail on (a toolchain whose `node.exe` is missing). A defect in devkit on Windows (#448 closed but never ran in a shipped toolchain) is a `packages/` change and stops at a discussion gate with David.
     **Done, 2026-12-13, session a32e07 (on the PC). Uncommitted. No devkit defect was found on Windows, so no `packages/` gate was reached.**
     - The toolchain used is the one step 2 assembled, still in session d9d6bd's scratchpad (`…\Temp\claude\s\434420716444\scratchpad\tc-probe\toolchain`). It was not re-assembled, and it is still not somewhere durable; that is owed before step 8.
     - `tools/ide/toolchain-realpath-test.sh` picks its platform from the launcher it finds. A `bin/sharpee.cmd` is the win32 branch, which refuses any host but Git Bash on Windows. Its scrub is `env -i` with `SystemRoot`, `ComSpec`, `TEMP` (and `TMP`, set to the same value), `PATHEXT`, a PATH of System32 alone, and `USERPROFILE` pointed at an empty folder, which is the Windows peer of the POSIX branch's empty `HOME`. The child's environment was read with `cmd /c set`: those names, plus `MSYSTEM`, `PROMPT` and `WINDIR`, which Git Bash and `cmd` add themselves.
     - The scrub is asserted with `where.exe`, because Git Bash has no `/usr/bin/command`. The win32 branch first requires the probe to find `cmd`, so a probe that cannot run does not read as "nothing forbidden is reachable". Unscrubbed, `where.exe node` on this PC finds `C:\Program Files\nodejs\node.exe`; scrubbed, it finds nothing.
     - The launcher is run directly, not through `cmd /c`. A scaffold and build from a folder with a space in its path exited 0 that way (run by hand, before the edit).
     - `bash tools/ide/toolchain-realpath-test.sh <scratch>/tc-probe` exited 0: "sharpee --version → Sharpee 5.8.1 · Chord 4.3.0", "sharpee init mystory -y → mystory.story", "sharpee build → mystory/game.js (1807854 bytes)", "platform-browser styles resolved from the sealed toolchain", "PASS — the bundled toolchain is self-contained (ADR-279 Acceptance 6)."
     - The fixture is `tools/ide/test-fixtures/toolchain-win32-no-node/`: the batch launcher alone, with no `node/`. `bash tools/ide/toolchain-realpath-test.sh` on it exited 1 after the scrub line, with "FAIL: bundled 'sharpee --version' exited non-zero" and the launcher's "sharpee: bundled Node runtime missing from …\node\bin\node.exe".
     - `tools/ide/toolchain-realpath-test-test.sh` (new) printed "11 passed, 0 failed", exit 0. It checks that the fixture's launcher equals the batch shim inside `vendor-toolchain.sh`, that the fixture is refused at the version step for the launcher's own reason, and that a folder with no launcher is refused. On a host that is not Windows it instead checks that the win32 fixture is refused by name; that half has not been run.
     - Not done: the POSIX branch after this change has not been run (no macOS or Linux here). Its PATH, `sealed` and scrub probe are the lines that were there before, moved into a `case`. The Mac session should run `toolchain-realpath-test.sh` on a darwin toolchain and `toolchain-realpath-test-test.sh` once.
     - Seen, not changed: the POSIX scrub probe is `env -i … command -v <name>`, which needs a `/usr/bin/command` program. macOS has one. If the Linux container image has none, the probe fails for its own reason there and reports every forbidden program as absent. Not measured; it is for the Mac session to check in the container.

  4. **The head recognises an installed Windows app.** A Windows package layout in `tools/ide/PaneHost/Hosting/RepoPaths.cs` reads the marker file the Linux package uses (`chord-ava.bundle`, beside the executable). Tests sit beside `tools/ide/PaneHost.Tests/LinuxHostTests.cs` and include the refusal: a folder without the marker is not a package.
     **Done, 2026-12-13, session a32e07 (on the PC). Uncommitted.**
     - `BundleLayout` gains `WindowsPackage`, and `RepoPaths.CurrentBundleLayout` returns it on Windows. Its rule is the Linux one: the directory holding the executable is the package when `chord-ava.bundle` is a file in it. `RepoPaths.WindowsBundleMarker` is declared as `LinuxBundleMarker`, so the two cannot differ; `LinuxBundleMarker` keeps its name because `package-avalonia-linux-test.sh` greps for that declaration.
     - `BundleLayout.None` stays for a platform the app is not released for; none of the three released platforms returns it now.
     - `tools/ide/PaneHost.Tests/WindowsHostTests.cs` (new, 8 cases): the marker makes the package, with and without the trailing separator; no marker is not a package (the refusal); a folder named like the marker is not the marker; a marker in the parent folder does not count; the macOS shape is nothing on Windows; the two marker names are one file; the running platform has a layout; the suite's own build folder is not a package.
     - `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj --filter` on those 8 and the 4 installed-layout cases in `LinuxHostTests.cs` printed "Passed!  - Failed: 0, Passed: 12, Skipped: 0, Total: 12". The build printed one warning that was there before (CS0108 in `WorldIncompleteView.cs:94`). The whole suite is step 8's.
     - Not done here, by design: no installed app exists yet, so the rule has only run against scratch folders. Phase 2's installed run is its real path.
     - Seen for step 6: this PC has no Python (`python` resolves only to the Microsoft Store alias), and `make-windows-icon.py` is planned as a Python script. That needs David's word before step 6: install Python here, or have the Mac write the `.ico` and commit it.

  5. **Windows path rules.**
     - `DefaultDevOut` gives Windows its local app-data directory.
     - The Windows character rule goes **inside** `StoryLocationMirror.FolderName`, the single folder-naming rule that ADR-280 A1 requires and `StoryHome` delegates to. It covers `< > " | ? *`, a trailing dot or space, and the reserved device names (CON, PRN, AUX, NUL, COM1 and the rest). It is a parameter of the platform, so macOS and Linux naming is unchanged, and both rules are tested on Windows and on the Mac.
     **Written and tested, 2026-12-13, session a32e07 (on the PC). Uncommitted. The Mac half of "tested on Windows and on the Mac" is not done.**
     - `RepoPaths.DefaultDevOut` now takes the platform, and on Windows answers `<local app data>\net.sharpee.panehost\dev`, or `AppData\Local` under the home folder when Windows reports no local app-data directory. macOS and Linux answers are unchanged; the four Linux cases in `LinuxHostTests.cs` were changed only to pass the platform.
     - `StoryLocationMirror.FolderName(title)` now answers for the running platform through `FolderName(title, platform)`, inside the one rule. The Windows side:
       - `<`, `>` and `|` become a dash, as the separators do ("Cat|Dog" is "Cat-Dog"); `"`, `?` and `*` are dropped ("Who Goes There?" is "Who Goes There"). **This split is this session's choice, not David's ruling.**
       - a trailing dot or space is removed after truncation as well as before it;
       - a device name (CON, PRN, AUX, NUL, CONIN$, CONOUT$, COM or LPT with 1 to 9 or ¹ ² ³, whatever the case and whatever follows a dot) gets an underscore after it ("Con" is "Con_", "aux.power" is "aux_.power"). **The underscore is also this session's choice.**
     - One existing case changed: `StoryScaffoldTests` expected the title "***" to make the folder "***" on every platform. On Windows it now makes "My Story", and the case says so per platform.
     - `WindowsHostTests.cs` gains the cases for both, each naming its platform, so they assert the Windows rule and the macOS and Linux rule on any host. One case is a real path: it makes the folder the rule named with `Directory.CreateDirectory` and asserts the folder on disk has that name and holds a file. On this PC that ran against NTFS.
     - The run: `dotnet test … --filter` over `WindowsHostTests`, `StoryLocationMirrorTests`, `StoryScaffoldTests` and the layout and dev-out cases of `LinuxHostTests` printed "Failed!  - Failed: 2, Passed: 95, Skipped: 0, Total: 97". Both failures are `StoryScaffoldTests` real-path cases (`the_toolchains_template_is_the_checkouts_own_byte_for_byte`, `the_default_template_directory_is_the_toolchains_and_a_scaffold_from_it_composes_clean`) that stopped with "SHARPEE_IDE_TOOLCHAIN is not set": the filter took in step 8's cases and the variable was not set. Every case this step wrote or changed is among the 95. On David's "yes, re-run with the toolchain set", the same filter with `SHARPEE_IDE_TOOLCHAIN` naming step 2's toolchain printed "Passed!  - Failed: 0, Passed: 97, Skipped: 0, Total: 97".
     - Not done: the suite on the Mac.

  6. **App identity.** `tools/ide/make-windows-icon.py` (new) uses the standard library only. It writes an `.ico` from `tools/ide/PaneHost/Resources/app-icon/`, which the packager passes as `ApplicationIcon` and to vpk as `--icon`.
     **Moved to the Mac, 2026-12-13, session a32e07.** This PC has no Python. Offered "the Mac generates and commits the `.ico`, or Python gets installed on this PC", David: "the Mac generates the .ico". So the Mac session writes `make-windows-icon.py`, runs it, and commits the `.ico`; the PC pulls it. Setting `ApplicationIcon` and passing `--icon` to vpk are the packager's (Phase 2) and wait for that file. Nothing was written for this step on the PC.
     **Written on the Mac, 2026-12-13, session 208556. Uncommitted.** `python3 tools/ide/make-windows-icon.py` wrote `tools/ide/PaneHost/Resources/app-icon/chord-ava.ico`, 167275 bytes, five sizes: 16, 32, 64 and 128 as 32-bit bitmaps with a transparency mask (1128, 4264, 16936 and 67624 bytes), and 256 as the PNG file itself (77237 bytes). Each comes from the committed image of exactly that size; nothing is resized, and there is no 24 or 48 pixel picture because no source image has that size, so Windows scales one of the others where it wants those. `file` on it printed "MS Windows icon resource - 5 icons, 16x16, 32 bits/pixel, 32x32, 32 bits/pixel", and `sips -g format` printed "format: ico". `bash tools/ide/make-windows-icon-test.sh` (new) printed "make-windows-icon-test: 15 passed, 0 failed": the layout, a known pixel's position and mask bit, a byte-identical second run, the committed file equal to a fresh one, and three refusals (a missing image, a wrong-sized image, a PNG with no alpha channel), each with no file written. Not done: no Windows program has read the file; Phase 2's packager and hand check are the first.

  7. **A played turn in the exit-state run.** Today `RunAppExitStateAsync` (`tools/ide/PaneHost/Shell/ShellWindow.axaml.cs:2730`) loads the Play page and makes it throw, but types no command. It now types one command into the real Play page and logs the transcript growing. `tools/ide/check-real-pages.sh` requires that line, and `tools/ide/check-real-pages-test.sh` gains a log fixture without it that must fail. This does not touch #914.
     **Written, 2026-12-13, session a32e07 (on the PC). Uncommitted. The probe compiles and the judge's suite passes; the probe itself has not run in the app. Step 8's run is where it first does.**
     - `tools/ide/PaneHost/Shell/ShellWindow.PlayTurn.cs` (new) holds `ProbePlayTurnAsync`, called by `RunAppExitStateAsync` after the Play header probe, so the turn is played on the page that probe has just restarted. It waits for the page's input (`#sharpee-input-field`), waits for the opening to stop growing, sets the input to "look" and sends the input element an Enter key press, which is what platform-browser's `InputManager` listens for. Nothing is posted to the engine on the page's behalf. It logs one line: "play turn: typed "look" and pressed Enter in the Play page's input; transcript N → M character(s), the page answered "…", grew=…, input emptied=…", or "play turn: FAILED — …".
     - `tools/ide/check-real-pages.sh` requires that line: present, M greater than N by the line's own numbers, and ending "grew=True, input emptied=True". A FAILED line fails the run. A pass prints the line.
     - `tools/ide/check-real-pages-test.sh` gains seven cases, built in the suite like its others, not as a committed file: the passing log, and six that must fail (no turn line; lengths equal under a verdict that says grew; transcript shorter; nothing answered; input not emptied; the FAILED line). The passing log and its copy `tools/ide/test-fixtures/real-pages-passing-log.txt` each gain the turn line.
     - `bash tools/ide/check-real-pages-test.sh` printed "119 passed, 0 failed", exit 0. `dotnet build tools/ide/PaneHost/PaneHost.csproj` printed "Build succeeded", 0 errors, the one earlier warning.
     - Not done: no app run. The wording of the line, the element ids and the settle timing are untested against a real page until step 8. `tools/ide/linux/run-in-container-test.sh` reads the changed fixture log and was not run (it needs Docker).
     - Seen for step 8: `check-real-pages.sh` refuses a toolchain without an executable `bin/sharpee` (its line "no toolchain at"), so on Windows it stops before launching. It needs the `sharpee.cmd` leaf, a `tools/ide` fix that belongs to step 8.

  8. **Real runs on Windows, from the checkout, with `SHARPEE_IDE_TOOLCHAIN` set to the win32 toolchain:**
     - `PaneHost.Tests` with the three real-path variables, in a story folder under Documents (parity row 58). This is the first run of the batch-shim spawn path and of `FileReveal`'s Explorer command on Windows.
     - `bash tools/ide/check-real-pages.sh` on a planted copy of `test-stories/orchard`, which opens a story, builds it, plays a turn and runs its tests on Windows.
     **Started, 2026-12-13, session 8544b4 (on the PC). Uncommitted. The first full suite run failed and waits for David; the real-page run has not been made.**
     - The toolchain is re-assembled somewhere durable: `bash tools/ide/vendor-toolchain.sh /c/Users/David/AppData/Local/net.sharpee.panehost/stage --target win32 --arch x86_64` exited 0, "vendor-toolchain: OK (win32/x86_64) — 164M", and `stage\toolchain\bin\sharpee.cmd --version` printed "Sharpee 5.8.1 · Chord 4.3.0".
     - `tools/ide/check-real-pages.sh` accepts a toolchain by an executable `bin/sharpee` or a non-empty `bin/sharpee.cmd`. `check-real-pages-test.sh` gained two refusals (no launcher; an empty `.cmd`) and printed "121 passed, 0 failed". The accepting half is the real run's.
     - The capability fixture did not exist on this PC (Documents was empty). It is now `C:\Users\David\Documents\Capability Fixture\capability-fixture.story`, the README's story; `sharpee.cmd compose … --json` printed `schemaVersion` 2 with no diagnostics.
     - `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` with the three variables printed "Failed!  - Failed: 300, Passed: 685, Skipped: 0, Total: 985, Duration: 1 m 18 s". Not re-run. By message, read from the one run's output:
       - 247: "COMException : Cannot change thread mode after it is set. (0x80010106 (RPC_E_CHANGED_MODE))" at `Avalonia.Controls.Win.WebView2.WebView2HwndAdapter.CreateBuilder`, across the shell-window route suites. The cause is not yet read from source.
       - 13: "editor-bridge build.mjs exited 1 … ERR_UNSUPPORTED_ESM_URL_SCHEME".
       - 9: "Could not find a part of the path '…\branch-stories\fernhill\dist\fernhill.ir.json'" (`StoryIndexTests`): that story is not built on this clone.
       - 6: "PlatformNotSupportedException : Unix file modes are not supported on this platform" (`File.SetUnixFileMode` in tests).
       - 4: tests that start `/bin/sleep`, `/bin/sh`, `/bin/ps`, `/bin/echo`.
       - about 21 others, not yet sorted: 404s from the local origin and pane server, a PATH split on `:` that cuts `C:` from its path, an expected "/usr/bin", an expected "/s\harbor.config.json", three `Assert.Null` cases answered with the new Windows dev-out path, and build-report lines expected with `\n`.

     - **The 247, found and fixed in the harness (same session, on David's "yes, add the Windows-only switch and re-run the suite").** `ShellWindow.axaml` holds four real `NativeWebView` controls. On Windows each asks for a WebView2 adapter when attached, which needs a single-threaded COM thread; `HeadlessUnitTestSession`'s thread is not one, and Avalonia.Headless 12.1.2 gives no way to make it one (`StartNew` takes a type and an isolation level; the constructor is private). The throw left `OnAttached` as a queued job and surfaced at each test's teardown. Avalonia.Controls.WebView 12.1.0 has an internal `HeadlessWebViewAdapter`, chosen by a static `WebViewAdapter.UseHeadless` that nothing public sets. `PaneHost.Tests/HeadlessShell.cs` now sets it by reflection, on Windows only, before the session starts, and throws by name when the property is not there. Read from member lists and call references, not from decompiled bodies.
     - The second full run printed "Failed!  - Failed: 52, Passed: 933, Skipped: 0, Total: 985, Duration: 7 m 35 s", with no RPC_E_CHANGED_MODE line. The run took 7 m 35 s against the first's 1 m 18 s; why is not measured. The 52 wait for David: the 13 editor-bridge, 9 fernhill, 6 Unix-file-mode and 4 `/bin/*` cases above, and about 20 others (local-origin and pane-server 404s, the PATH split on `:`, two cancellations that threw nothing, three build-report lines, "first-to-third spread was 479 ms — lines look batched").
     - **The 13 editor-bridge cases, found and fixed (same session, on David's "yes, fix build.mjs and re-run the suite").** `tools/ide/editor-bridge/build.mjs` loaded esbuild with `import(resolve(…))`; on Windows that is `C:\…`, and Node refuses it: "On Windows, absolute paths must be valid file:// URLs. Received protocol 'c:'". It now imports `pathToFileURL(…).href`. `node build.mjs` printed "dist\lexer-server.js  6.8kb" and "bundled 4 modules; chord sources: …span.ts, …lexer.ts, …diagnostics.ts". This script also builds the bridge the packager ships, so Phase 2 would have met it.
     - The third full run printed "Failed!  - Failed: 38, Passed: 947, Skipped: 0, Total: 985, Duration: 7 m 18 s". The 38, by class: `StoryIndexTests` 9 (fernhill's IR is not built here), `ToolchainTierTests` 7, `LocalOriginHttpTests` 5, `LockStepTests` 3, `PaneServerTests` 3, `StoryBuildReportTests` 3, `EditCheckRouteTests` 2, `PaneDoorTests` 2, and one each in `LocalOriginTests`, `ShellLayoutTests`, `StoryIdentityTests`, `SubprocessTests`. They wait for David. The timing case of the second run ("lines look batched") passed in the third; it was not looked into.
     - **Twenty of the 38 were one missing prerequisite (same session, on David's "yes, build fernhill and re-run the suite").** The eleven 404 cases and the nine `StoryIndexTests` cases all read `branch-stories\fernhill\dist\`, which is gitignored build output and had never been built on this clone. `./repokit build fernhill --browser` is not what makes it: that writes the repo-root `dist/web/fernhill` and mirrors into `website/`. The folder the app reads is the author tool's, so it was built as the app's own Build does: the staged toolchain's `sharpee.cmd build <fernhill.story>` from the story folder, ending "✅ Build complete! (game.js 1900.3 KB)". It wrote `dist\fernhill.ir.json` and `dist\web\fernhill\`; `git status` showed no tracked file changed. No README names this as a prerequisite of the suite; that is owed.
     - The fourth full run printed "Failed!  - Failed: 18, Passed: 967, Skipped: 0, Total: 985, Duration: 7 m 18 s". The 18, which wait for David: `ToolchainTierTests` 7 (six "Unix file modes are not supported on this platform"; one PATH split on `:`), `LockStepTests` 3 (`/bin/sh`, `/bin/sleep`, `/bin/echo`), `StoryBuildReportTests` 3 (lines expected with `\n`), `EditCheckRouteTests` 2 (no `OperationCanceledException` thrown), and one each in `SubprocessTests` (`/bin/ps`), `ShellLayoutTests` and `StoryIdentityTests`.
     - **A cancellation race in the app's process runner, found and fixed (same session, on David's "yes, add the cancellation check and re-run the suite").** `ComposeCheck.RunAsync` writes its snapshot before it starts the process, so a stop can land before `NativeHostServices.RunAsync` has registered its kill. The registration then kills the process at once, `WaitForExitAsync` does not look at the token for a process that has already exited, and the method returned the killed process's exit code, against its own header ("OperationCanceledException: The token fired before the process exited"). It now throws when the token fired. The window is on every platform; Windows makes it wide. Reasoned from the source, not reproduced alone; the two `EditCheckRouteTests` cancellation cases pass with it. What the window showed for such a check before the fix was not traced.
     - `ToolchainTierTests.the_real_login_shell_yields_a_path_with_the_system_directories` split PATH on `:` and expected `/usr/bin`. The app is right (`Path.PathSeparator`; on Windows the process PATH); the test now splits on the platform's separator and on Windows expects the system directory.
     - The fifth full run printed "Failed!  - Failed: 15, Passed: 970, Skipped: 0, Total: 985, Duration: 7 m 19 s". The 15, which wait for David: `ToolchainTierTests` 6 ("Unix file modes are not supported on this platform", in the tests' own `WriteScript`), `LockStepTests` 3 (`/bin/sh`, `/bin/sleep`, `/bin/echo`), `StoryBuildReportTests` 3, `SubprocessTests` 1 (`/bin/ps`), `ShellLayoutTests` 1, `StoryIdentityTests` 1.
     - Not done: the Mac and Linux suites after the `HeadlessShell.cs` and `build.mjs` changes (the switch is not set there; the file URL form is the same on every platform).

     **The first real-page run on Windows, 2026-12-13, session e28456 (on the PC): it failed, and waits for David. Not re-run; nothing is fixed.**
     - `bash tools/ide/check-real-pages.sh`, with `DOTNET_ROOT` set to `C:/Program Files/dotnet` and `SHARPEE_IDE_TOOLCHAIN` to the staged toolchain, exited 1: "FAILED — Story Default did not put the story's own theme back on the Play page: … pick worn=False, story theme back=True". The app opened the planted orchard copy, built it, ran its tests and logged "app exit state: done" at 48.5 s. The toolchain line reads "(tier: SHARPEE_IDE_TOOLCHAIN)".
     - Two lines of the log fail the judge. The judge stops at the first, so the second was read from the log:
       1. "play theme: at boot the page wore "paper" → picked modern-dark, the page wore "modern-dark" → …; pick worn=False". On Windows the web view answers a string as a JSON string literal, quotes included. `ProbePlayHeaderAsync` (`tools/ide/PaneHost/Shell/ShellWindow.PlayHeader.cs:88-95`) compares those raw answers with plain strings. The page did wear the picked theme; the probe's comparison is wrong on Windows. `AnswerAsync` (`ShellWindow.TestRun.cs:530`) already exists for this.
       2. "play turn: FAILED — the Play page has no command input that accepts typing", after its 15 s wait. Step 7's probe looks for `#sharpee-input-field` and `#sharpee-main`. platform-browser makes those only for a page with none of its own (`packages/platform-browser/src/BrowserClient.ts:519`, `:550-557`); the built page's are `#command-input` and `#text-content`. Wrong on every platform, and this was its first run anywhere.
     - Every other judged line reads as a pass in that log: game errors (1 listed), fonts (5 of 5), editor indent, the Tests tabs, the picked line's visit ("ok"), the run from the strip, the Test run log and its tabs, the span click, the row click, the failures-only switch, the build reset and the run reset. The judge itself has not said so, because it stopped at the theme line.
     - Seen: New Story's default home here is `~\OneDrive\Documents\…`, so Documents is redirected to OneDrive on this PC (Phase 2's hand check asks).

     **Both probes fixed, and the real-page run passes on Windows (same session, on David's "yes, fix both probes and re-run check-real-pages"). Uncommitted.**
     - `ShellWindow.PlayHeader.cs`: `ApplyThemeChoiceAsync` and the probe's boot-theme read go through `AnswerAsync`, so the theme id is plain on every platform. The log's "play: theme … data-theme=" lines lose their quotes on Windows, as on the Mac.
     - `ShellWindow.PlayTurn.cs`: the probe uses the page's own `#command-input` and `#text-content`, and falls back to `#sharpee-input-field` and `#sharpee-main` for a page that has none.
     - `bash tools/ide/check-real-pages.sh` exited 0 with eight "passed" lines, among them:
       - "play theme: at boot the page wore paper → picked modern-dark, the page wore modern-dark → story default again, the page wears paper; pick worn=True, story theme back=True"
       - "play turn: typed "look" and pressed Enter in the Play page's input; transcript 128 → 224 character(s), the page answered "> look Gate The orchard gate stands open on the lane. A pain …", grew=True, input emptied=True"
       - "tests: picked line 4 of 4 (wait), settled=True; Cards title "Cards (wait)", names the picked line=True, showing cards, 17 card(s) shown"
       - "game errors: 1 listed in the Game errors tab, badge 1, report group open on Game errors, tabs Problems, Test run, Game errors"
     - This is the first time a built story's bundle was played in the web view on Windows, and the first run of step 7's probe that typed anything.
     - Not done: the same run on the Mac and in the Linux container after the two probe changes. Step 7's probe has still never passed there.
     - `dotnet test … --filter` over `PlayHeaderTests` and `ShellMenuAndReloadRouteTests`, the callers of the changed theme method, printed "Passed!  - Failed: 0, Passed: 7, Skipped: 0, Total: 7".

     **The 15 remaining suite failures, read (same session). Nothing changed; they wait for David.** `dotnet test … --no-build --filter` over their six classes printed "Failed!  - Failed: 15, Passed: 55, Skipped: 0, Total: 70", the same 15. By cause, read from each message and the test's source:
     - `ToolchainTierTests` 6: the tests' own `WriteScript` (`ToolchainTierTests.cs:57`) calls `File.SetUnixFileMode` and writes `#!/bin/sh` scripts named `sharpee`. No app code is reached.
     - `LockStepTests` 3 and `HostCapabilityTests`' `SubprocessTests.cancellation_kills_the_process_and_throws` 1: the tests start `/bin/sh`, `/bin/sleep`, `/bin/echo` and `/bin/ps` as their stand-in processes. No app code fails.
     - `StoryBuildReportTests` 3: the tests expect lines ending `\n`; `StoryBuildReport.From` builds its text with `AppendLine` (`StoryBuildReport.cs:50-62`), which is `\r\n` on Windows. Whether the report should carry the platform's line ending or `\n` everywhere is a choice; nothing that reads the report was traced.
     - `StoryIdentityTests` 1: the test expects `Path.Combine("/s", "harbor.config.json")`, which keeps the `/`; `StoryConfigStore.PathFor` answers `\s\harbor.config.json`. The same file on Windows; the test's expected string is POSIX-spelled.
     - `ShellLayoutTests` 1 (`a_2_0_2_state_file_…`, line 538): the recent list holds three entries where two are expected. The committed fixture's paths use `/` under a root replaced with a `C:\…` path, so each is spelled with both separators. Likely the opened story's path, spelled with `\` alone, was added beside its mixed spelling. Not confirmed: the run's output cuts the three values short. If so, it also says recent stories are matched by spelling, which on Windows would list one file twice under two spellings.

     **Fourteen of the 15 fixed in the tests, and the suite is at 984 of 985 (same session, on David's "yes, fix the 14 tests and re-run the suite"). Uncommitted. No app file changed.**
     - `ToolchainTierTests.cs`: the helpers write the platform's leaf (`ToolchainResolution.ShimLeaf`) as a batch file on Windows and set no file mode there; PATHs are joined with `Path.PathSeparator`; the spawn case's pair on Windows is `node.cmd` and `sharpee.cmd` on a scratch PATH with System32, reporting `USERPROFILE`. The not-executable case asserts the Windows rule instead (a shim that exists is a candidate), since Windows has no executable bit. The class's "not run on Windows" header and attribute are gone. The Unix scripts are byte-for-byte what they were.
     - `LockStepTests.cs`: on Windows the three stand-in processes are run by `node` (`RepoPaths.Node`): one that writes its pid and waits, one that waits, one that prints a line.
     - `HostCapabilityTests.cs`: on Windows the running command lines are read from `Win32_Process` through `powershell.exe`.
     - `StoryBuildReportTests.cs`: the five expected lines end with `Environment.NewLine`. The report keeps the platform's line ending.
     - `StoryIdentityTests.cs`: the folder is spelled with the platform's separator on both sides.
     - The sixth full run printed "Failed!  - Failed: 1, Passed: 984, Skipped: 0, Total: 985, Duration: 7 m 33 s". The one is `ShellLayoutTests.a_2_0_2_state_file_opens_at_the_defaults_and_keeps_its_recent_stories_and_open_files`.
     - **That one, read from source; it waits for David.** `ShellState.LastStoryFile`'s setter drops the opened story from the old recent list with `string.Equals(p, value, StringComparison.Ordinal)` (`tools/ide/PaneHost/Shell/ShellState.cs:100`). The test's state file names harbor as `C:\…\stories/harbor/harbor.story` (the fixture's `/` under a Windows root); the story is opened as `C:\…\stories\harbor\harbor.story`; both exist, so both stay listed. In the test this is the fixture's spelling, and a 2.0.2 state file cannot exist on Windows, since 2.0.2 never shipped there. In the app the same line means one story opened under two spellings (another case, `/` for `\`) is listed twice on Windows. Not reproduced in the app.
     - Not done: the Mac and Linux suites after these five test files changed.

     **The last case fixed in the test, and the suite passes on Windows (same session, on David's "yes, fix the ShellLayoutTests fixture spelling and re-run the suite"). Uncommitted.**
     - `ShellLayoutTests.cs`: the 2.0.2 fixture's paths are written with the platform's separator, root and tail alike. On macOS and Linux the state file is byte-for-byte what it was.
     - The seventh full run printed "Passed!  - Failed: 0, Passed: 985, Skipped: 0, Total: 985, Duration: 7 m 31 s".
     - `tools/ide/README.md` now names fernhill's build as a prerequisite of the suite.
     - Open, for David: `ShellState.cs:100` matches a recent story by exact spelling, so on Windows one story opened under two spellings would be listed twice. Not reproduced in the app, not changed, not filed (the issue store is not written from this clone).
     - Not done: the Mac and Linux suites after this session's six test files and two probe files changed.

  9. **Defects.** A defect found inside `tools/ide` is fixed in this phase. A failed build or test is reported and waits for David; it is never retried in a loop. Anything under `packages/` stops at a discussion gate. Anything larger than the budget is filed.
  10. **#478 is closed** on step 8's evidence, by `gh` here if step 1 found it, otherwise by the Mac session after it pulls.
     **Done, 2026-12-13, session e28456 (on the PC), on David's "yes, commit and push, then close #478".** Closed by `gh` after commit 2a0e5f14b reached `origin/main`, with a comment naming the evidence: the full suite passing on Windows with the win32 toolchain set, which includes `ChordLexerServiceRealPathTests` starting the lexer service under `RepoPaths.Node`. The exit-state log does not name the bridge's node, so the suite is the evidence, not that log; the comment says so.
- **Files**: `tools/ide/vendor-toolchain.sh`, `tools/ide/toolchain-realpath-test.sh`, `tools/ide/PaneHost/Hosting/RepoPaths.cs`, `tools/ide/PaneHost/Shell/StoryLocationMirror.cs`, `tools/ide/PaneHost/Shell/ShellWindow.axaml.cs`, `tools/ide/PaneHost.Tests/`, `tools/ide/check-real-pages.sh`, `tools/ide/check-real-pages-test.sh`, `tools/ide/make-windows-icon.py` (new), `tools/ide/README.md`
- **Exit state**:
  - The PC's prerequisites are recorded.
  - The win32 toolchain is assembled (on the PC, or on the Mac by D-9), runs on Windows, and reports the workspace's version line.
  - The head's Windows layout and folder-name rule exist inside the one naming rule and are tested.
  - `PaneHost.Tests` and the real-page gate pass on Windows from a checkout, with a played turn judged.
  - Nothing is packed yet, so no installed-app claim is made.
- **Demonstration**: quoted from the PC, inline:
  - the prerequisite record;
  - `sharpee.cmd --version` printing the workspace's line, and the scaffolded story's build finishing;
  - `bash tools/ide/toolchain-realpath-test.sh` passing on the win32 toolchain and failing on its fixture;
  - `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` printing "Passed!" with "Failed: 0";
  - `bash tools/ide/check-real-pages.sh` exiting 0, with the played-turn line in its log;
  - `bash tools/ide/check-real-pages-test.sh` printing 0 failed, with the no-turn fixture refused.
- **Demonstrated**: On the PC, 2026-12-13, sessions d9d6bd, a32e07, 8544b4 and e28456; each line's full record is under its step above. When the PC wrote this line, steps 6 (the `.ico`, moved to the Mac) and 10 (closing #478) were not done and the phase flip was the Mac's; step 10 followed in `85475175c`, and step 6 and the macOS and Linux runs are the Mac's block at the end of this list (session 208556). [reported by session, unverified — the PC's runs have no row in the Mac's event log; of the Mac's block, only `check-real-pages-test.sh` and `toolchain-realpath-test-test.sh` have a row ("9 passed 0 failed 121 passed 0 failed", 2026-12-14T05:01:13Z), and the macOS and Linux suite and gate lines were read back from their run logs by the session-208556 summary writer]
  - The prerequisite record: step 1 (Windows 11 Pro 10.0.26300, .NET SDK 10.0.401, Node v24.19.0, pnpm 10.13.1, vpk 1.2.0, WebView2 158.0.4370.61; `./repokit build` exited 0).
  - `sharpee.cmd --version` printed "Sharpee 5.8.1 · Chord 4.3.0"; the scaffolded story's build printed "sharpee build → mystory/game.js (1807854 bytes)" (step 3).
  - `bash tools/ide/toolchain-realpath-test.sh` on the win32 toolchain: "PASS — the bundled toolchain is self-contained (ADR-279 Acceptance 6)."; on its fixture, exit 1 with "FAIL: bundled 'sharpee --version' exited non-zero" (step 3).
  - `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj`: "Passed!  - Failed: 0, Passed: 985, Skipped: 0, Total: 985, Duration: 7 m 31 s" (step 8, session e28456).
  - `bash tools/ide/check-real-pages.sh` exited 0, with "play turn: typed "look" and pressed Enter in the Play page's input; transcript 128 → 224 character(s), the page answered "> look Gate The orchard gate stands open on the lane. A pain …", grew=True, input emptied=True" (step 8, session e28456).
  - `bash tools/ide/check-real-pages-test.sh`: "121 passed, 0 failed", the no-turn log among the refused (steps 7 and 8, session 8544b4; not run again after session e28456's probe changes, which change no wording the judge reads).
  - Not run anywhere but this PC: nothing above has been run on macOS or Linux since these sessions' changes to shared files.
  - **On the Mac, 2026-12-13, session 208556, at `85475175c` (the PC's last commit) with the deep-dive commit on top; the PC changed nothing under `packages/`.**
    - `bash tools/ide/vendor-toolchain.sh <a fresh folder> --target darwin --arch arm64` ended "vendor-toolchain: OK (darwin/arm64) — 194M", with "seal verified" and "2 signed (Developer ID, hardened runtime, timestamped)"; its `bin/sharpee --version` printed "Sharpee 5.8.1 · Chord 4.3.0". The suite and the gate below ran against that toolchain. (The Mac's usual staged toolchain still reads 5.8.0 and was left alone.)
    - `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` with the three real-path variables: "Passed!  - Failed:     0, Passed:   985, Skipped:     0, Total:   985, Duration: 2 m 29 s".
    - `bash tools/ide/check-real-pages.sh` exited 0, with "play turn: typed "look" and pressed Enter in the Play page's input; transcript 128 → 224 character(s), the page answered "> look Gate The orchard gate stands open on the lane. A pain …", grew=True, input emptied=True". This is the first pass of step 7's probe on macOS.
    - `bash tools/ide/toolchain-realpath-test.sh` on that toolchain: "PASS — the bundled toolchain is self-contained (ADR-279 Acceptance 6)." `bash tools/ide/toolchain-realpath-test-test.sh`: "9 passed, 0 failed". `bash tools/ide/check-real-pages-test.sh`: "121 passed, 0 failed".
    - Step 6's icon is written here (see step 6).
    - **Linux, in the container on the Mac, same session and commit** (Docker engine 29.10.1; the first attempts got a 500 from `docker info` until Docker Desktop's engine was up). `bash tools/ide/vendor-toolchain.sh <a fresh folder> --target linux --arch x86_64` ended "vendor-toolchain: OK (linux/x86_64) — 207M" with "seal verified"; the two runs below used that toolchain.
      - `bash tools/ide/linux/run-in-container.sh test`: "Passed!  - Failed:     0, Passed:   985, Skipped:     0, Total:   985, Duration: 8 m 37 s" (collections in series).
      - `bash tools/ide/linux/run-in-container.sh publish` exited 0 ("224 entries, 108M"), then `bash tools/ide/linux/run-in-container.sh exit-state test-stories/orchard` ended "publish exit-state reached "app exit state: done", exited 0, and its real pages passed", with "play turn: typed "look" and pressed Enter in the Play page's input; transcript 125 → 219 character(s), the page answered "> look Gate The orchard gate stands open on the lane. A pain …", grew=True, input emptied=True". This is the first pass of step 7's probe on Linux.
    - So every shared file these sessions changed has now run on Windows, macOS and Linux. Not run: the packed macOS and Linux 3.0.0 files, which predate these changes and are untouched by them.
- **Status**: DONE

### Phase 2: The installer — packed on Windows, installed on a clean machine, and run (PC)
- **Tier**: Large
- **Budget**: 400
- **Machine**: the Windows PC. Pull `main` and read this plan first.
- **Domain focus**: The Windows packager and the rule 13a real path: the packed installer installed and launched on real Windows, with a story opened, built and a turn played.
- **Entry state**:
  - Phase 1 is DONE and its evidence is on `origin/main`.
  - David has answered D-8 and D-4.
  - David is available at the PC for the hand check. This phase needs his time, so it is said here.
- **Deliverable**:
  1. **Velopack per D-8.** Either the package and the `Main` call (checked for whether they can be confined to Windows), or the skip flag with the hook behaviour measured in step 5.
     **Done on Windows, 2026-12-13, session 72f58b (on the PC), on D-8 (a). Uncommitted. Confined to builds made on a Windows host.**
     - `PaneHost.csproj` references Velopack 1.2.0 (vpk's version; it was already in this PC's package cache) and defines `VELOPACK`, both under one condition, `$([MSBuild]::IsOSPlatform('Windows'))`. `Program.Main` calls `Velopack.VelopackApp.Build().Run()` first, inside `#if VELOPACK`. The condition is the build host, not the target: the Windows file is only ever built on Windows (ADR-341 D7), and a checkout build on Windows then runs the same `Main` the installer ships.
     - So a macOS or Linux build neither references the package nor compiles the call, and D-6 does not return on this account. `WindowsHostTests.the_app_references_velopack_on_a_windows_build_and_on_no_other` asserts the assembly reference both ways.
     - `dotnet test … --filter "FullyQualifiedName~WindowsHostTests"` printed "Passed!  - Failed:     0, Passed:    58, Skipped:     0, Total:    58".
     - The real path is step 2's pack: vpk printed "Verified VelopackApp.Run() in 'System.Void PaneHost.Program::Main(System.String)'."
     - The full suite after this change, with the three real-path variables: "Passed!  - Failed:     0, Passed:   986, Skipped:     0, Total:   986, Duration: 7 m 34 s" (985 and the new case).
     - Not done: the test's other branch (no reference) on the Mac and in the Linux container. Setup's hooks themselves first run in step 4.
  2. **The packager, `tools/ide/package-avalonia-windows.sh` (new), in bash under Git Bash.** Why bash and not PowerShell: it calls helpers that already exist in bash and have one owner each (`tools/ide/build-docs-tab.sh`, `tools/ide/stage-font-licences.sh`, `tools/ide/check-real-pages.sh --plant`, `tools/ide/toolchain-realpath-test.sh`, and `tools/ide/vendor-toolchain.sh` if D-9 kept it on the PC). A PowerShell packager would shell out to bash for each one or duplicate them. Git Bash is already required here by `./repokit`. And the stand-in test technique of `tools/ide/package-avalonia-linux-test.sh` carries over unchanged. It refuses to run on any host but Windows. It:
     - builds the editor bridge and the Documentation tab, with the Linux packager's freshness assertions;
     - takes the toolchain from Phase 1's assembly (or a checked hand-off 1);
     - runs `dotnet publish -r win-x64 --self-contained -p:Version=<version>` with the `.ico`;
     - stages the product assets, the toolchain, the marker and the font licences;
     - packs with vpk (unsigned here; signing is Phase 3);
     - names the result ChordAva-<version>-x86_64-Setup.exe under `tools/ide/release-avalonia/` on the PC.

     **Its proofs are runtime proofs.** The toolchain is extracted from vpk's full package, which holds the packed bytes, as the Linux packager proves the toolchain inside its AppImage. That toolchain's `sharpee.cmd --version` must equal the workspace's line, and `tools/ide/toolchain-realpath-test.sh` must scaffold and build a story with it. The structural checks that remain: the marker, the licences, and no symlink or junction in the payload.
     **Written and run, 2026-12-13, session 72f58b (on the PC). Uncommitted. The first real run passed.**
     - The toolchain is re-assembled by every run (`vendor-toolchain.sh … --target win32 --force`), not taken from Phase 1's folder on trust, as the Linux packager does (GH #869). The publish and the Releases folder are emptied first. The work directory is `%LOCALAPPDATA%\net.sharpee.panehost\windows\out`; the artifact goes to `tools/ide/release-avalonia/windows-x86_64/`.
     - The proofs are made of vpk's full package, unzipped: `lib/app/PaneHost.exe`, the marker, the font licences, no link under it, then `toolchain-realpath-test.sh` on `lib/app/toolchain` and the version-line comparison. The link check also runs on the payload before the pack.
     - `bash tools/ide/package-avalonia-windows.sh` exited 0. From its output: "Verified VelopackApp.Run() in 'System.Void PaneHost.Program::Main(System.String)'.", "Shortcuts: Desktop,StartMenuRoot", "No signing parameters provided, 226 file(s) will not be signed.", "Finished in 00:02:19.2681272."; then "✓ sharpee --version → Sharpee 5.8.1 · Chord 4.3.0", "✓ sharpee init mystory -y → mystory.story", "✓ sharpee build → mystory/game.js (1807854 bytes)", "PASS — the bundled toolchain is self-contained (ADR-279 Acceptance 6).", "packed toolchain is the workspace's own: Sharpee 5.8.1 · Chord 4.3.0"; and "package-avalonia-windows: OK (x86_64) — …/tools/ide/release-avalonia/windows-x86_64/ChordAva-3.0.0-x86_64-Setup.exe", "117878262 bytes, sha256 0fef35a3c1ab15bf4e7e9f1397687ecbe5d43b44e8458ef9867203aa06bd8c9a".
     - vpk's default shortcuts are kept: Desktop and the Start menu. Nobody chose the Desktop one; it is for David at the hand check.
     - Seen: the run's Documentation tab rebuild changed two tracked files, `docs-tab/docs-index.json` ("Chord Writer" → "Chord Ava" in the nav) and `docs-tab/pages/chord-writer__publishing.html`. The committed bundle was older than the website source; the rebuilt files are left in the working tree. vpk also says a newer vpk exists (1.2.161); 1.2.0 stays.
     - Not done: Setup.exe has not been run anywhere. No Windows program has shown the icon yet.
  3. **The packager's tests, `tools/ide/package-avalonia-windows-test.sh` (new)**, run on the PC under Git Bash with stand-ins for the build steps. Its committed failing fixtures are each refused by name:
     - no marker staged;
     - a packed toolchain whose version line is not the workspace's;
     - a packed toolchain that cannot build the scaffolded story;
     - a symlink or junction left in the payload;
     - a host that is not Windows.

     **Written and run, 2026-12-13, session 72f58b (on the PC). Uncommitted.** `bash tools/ide/package-avalonia-windows-test.sh` printed "71 passing, 0 failures", exit 0. The five refusals are cases built in the suite with stand-ins, as Phase 1 step 7's were, not committed files: "REFUSAL: no marker in the packed app", "REFUSAL: a packed toolchain whose version line is not the workspace's", "REFUSAL: a packed toolchain that cannot build the scaffolded story", "REFUSAL: a junction left in the payload" (a real NTFS junction, made with `mklink /J`), and "a host that is not Windows". The stand-in vpk writes a real zip, so the packager's unpacking runs on real bytes. On a host that is not Windows the suite runs only the real script's refusal of that host; that half has not been run.
  4. **The clean-machine run.**
     - `tools/ide/windows/run-installed.ps1` (new) is in PowerShell, because the clean machine has nothing else (D-4 (a): no Git Bash, no .NET, no Node). It runs Setup.exe (its own options are read from its help first; if it cannot install silently, it runs as an author would) and records Setup.exe's SHA-256. It runs the installed toolchain's `sharpee.cmd --version`. It launches the installed app with `--app-exit-state` on the copy of `test-stories/orchard` planted by `check-real-pages.sh --plant`, waits for it to exit, and writes the shell log, the toolchain lines, the machine facts (Windows build, WebView2 version) and any `node.exe` still running after exit into a result folder.
     - `tools/ide/windows/run-clean.sh` (new) runs on the PC. It stages the hand-off folder. For D-4 (a) it writes a `.wsb` that maps that folder and runs the runner at logon, starts Windows Sandbox, and waits for the result. Then it judges the log with `tools/ide/check-real-pages.sh --log`, the same judge the Mac and the Linux container use.

     **Both written, 2026-12-13, session 72f58b (on the PC). Uncommitted. Neither has run: Windows Sandbox is off on this PC, and turning it on is David's.**
     - `run-installed.ps1` is Windows PowerShell 5.1 and plain ASCII. It writes `machine.txt`, `setup.txt`, `toolchain.txt`, `run.txt`, `shell-log.txt`, with `-Uninstall` an `uninstall.txt`, and `done.txt` last. It runs `Setup.exe --silent`; Setup.exe was not run to read its help; its own text was searched instead and holds `silent` "Hides all dialogs and answers 'yes' to all prompts", `installto` "Installation directory to install the application", and the uninstall command `--uninstall --silent`. The script parses under 5.1 (checked with the language parser); nothing else of it has run.
     - `run-clean.sh` stages the hand-off folder (`%LOCALAPPDATA%\net.sharpee.panehost\windows\handoff`), writes the `.wsb`, starts the sandbox, waits for `result/done.txt`, and judges: the installed file's SHA-256 is the handed file's, Setup exited 0, none of node, dotnet, git, bash, sharpee or pnpm was on the sandbox's PATH, the installed toolchain's line is the workspace's, the log's toolchain line reads "(tier: bundled)", nothing outlived the run, and `check-real-pages.sh --log` passes. `--judge <folder>` judges a result already written. The sandbox is left open.
     - Run so far: `bash -n`, the usage refusal, and "no Setup.exe at" for a missing file. It has no test suite of its own, and its judge has not seen a result folder.

     **Run, 2026-12-13, session bd86f1 (on the PC), after David turned Windows Sandbox on. Passed on the first run; neither script was changed.** `bash tools/ide/windows/run-clean.sh tools/ide/release-avalonia/windows-x86_64/ChordAva-3.0.0-x86_64-Setup.exe` (no `--uninstall`) exited 0 and printed "run-clean: OK — the installed app passed on the clean machine". The sandbox finished after about 100 s.
     - Machine: "Microsoft Windows 11 Enterprise 10.0.26100 build 26100 64-bit"; WebView2 runtime 158.0.4370.61, already in the sandbox image; Documents at `C:\Users\WDAGUtilityAccount\Documents`. None of node, dotnet, git, bash, sharpee or pnpm was on its PATH (the judge fails otherwise).
     - Setup: `ChordAva-3.0.0-x86_64-Setup.exe`, 117878262 bytes, sha256 `0fef35a3c1ab15bf4e7e9f1397687ecbe5d43b44e8458ef9867203aa06bd8c9a`, the file step 3 packed. `Setup.exe --silent` exited 0, so the silent switch is now measured. It installed to `C:\Users\WDAGUtilityAccount\AppData\Local\ChordAva` (`current`, `packages`, `PaneHost.exe`, `Update.exe`), made `Chord Ava.lnk` on the Desktop and in Start Menu ▸ Programs, and the app was not running once Setup returned.
     - Installed toolchain: "Sharpee 5.8.1 · Chord 4.3.0", the workspace's line; the app's log reads "toolchain: C:\Users\WDAGUtilityAccount\AppData\Local\ChordAva\current\toolchain\bin\sharpee.cmd (tier: bundled)".
     - The installed app's exit-state run exited 0 with "app exit state: done" in its log, nothing outlived it, and `check-real-pages.sh --log` printed eight "check-real-pages: passed" lines (tests picked line, test run log, test run log tabs, fonts, game errors, play theme, play turn — typed "look", transcript 128 → 224 characters — and editor indent).
     - The runner lists the Start-menu shortcut twice: it searches both the Start Menu folder and its Programs subfolder recursively. One shortcut, a reporting duplicate in `run-installed.ps1`, not fixed.
     - Result folder: `%LOCALAPPDATA%\net.sharpee.panehost\windows\handoff\result` (emptied by the next run). The sandbox was left open with the app installed.

     **A defect David saw in that sandbox, 2026-12-13, session bd86f1: "there's an A with an emlaut in every story rule". Fixed in source and re-packed (step 7); the re-run on the clean machine has not been made.**
     - Cause: `NativeHostServices.RunAsync` set no encoding on the child's pipes, so on a stock Windows (code page 1252) the toolchain's UTF-8 was mis-decoded. The first run's shell log shows it throughout: "âœ“ sign Â· on reading", "â€”" for "—". The judge passed anyway: `check-real-pages.sh --log` checks none of that text. That gap in the judge is open.
     - Fix: `StandardOutputEncoding` and `StandardErrorEncoding` set to UTF-8 in `tools/ide/PaneHost/Hosting/NativeHostServices.cs`. New test `SubprocessTests.both_pipes_are_read_as_utf8_whatever_the_machines_code_page` in `HostCapabilityTests.cs`. `ChordLexerService` was left alone: its requests are JSON with non-ASCII escaped.
     - `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` with the three real-path variables: "Passed!  - Failed:     0, Passed:   987, Skipped:     0, Total:   987, Duration: 9 m 2 s". (An earlier filtered run printed "Failed: 2, Passed: 4" because the two fixture variables were not set; David approved the re-run.) The fixture is `C:\Users\David\Documents\Capability Fixture`, not the OneDrive Documents folder.
     - Re-pack: `bash tools/ide/package-avalonia-windows.sh` exited 0, "package-avalonia-windows: OK (x86_64)", 117878297 bytes, sha256 `aa59cec6c857d6b8c529d000a45225b1653ba4d326cf2173119e313d997b17fa`, "PASS — the bundled toolchain is self-contained (ADR-279 Acceptance 6)", "packed toolchain is the workspace's own: Sharpee 5.8.1 · Chord 4.3.0". This file replaces the `0fef35a3…` one the first run installed.

     **Re-run on the clean machine, 2026-12-14, session bd86f1: the encoding fix is proven in the installed app; `run-clean.sh` exited 1 on a second `PaneHost.exe` whose origin is not known. Waits for David.**
     - A first attempt wrote no result: the old sandbox had been closed by ending its window processes, the script printed "rm: cannot remove '…/handoff': Device or resource busy", and the new sandbox ended without running the runner. The cause is inferred from that line, not confirmed. The run was started again with David's approval.
     - Second attempt: the sandbox finished after about 80 s. Setup's sha256 is `aa59cec6…17fa` (the re-packed file), `Setup.exe --silent` exited 0, the toolchain line is "Sharpee 5.8.1 · Chord 4.3.0", the app's run exited 0 in 37 s with "app exit state: done".
     - The rule lines now read correctly in the installed app's log: "✓ sign · on reading", "◌ Gate · after entering — SKIPPED command-lifecycle: …". No "Â" or "â" is left in them.
     - `bash tools/ide/check-real-pages.sh --log` on that log, run by hand afterwards, printed the same eight "check-real-pages: passed" lines.
     - The failure: "run-clean: FAILED — a process outlived the installed app's run: still running afterwards: PaneHost pid 5856 C:\Users\WDAGUtilityAccount\AppData\Local\ChordAva\current\PaneHost.exe". The exit-state run's own process was pid 8076 (its log's host line) and it exited 0, so pid 5856 is a second instance. Setup had not started one 3 s after it returned ("app running once Setup returned: no"), and the first run left none. Whether it was opened by hand in the sandbox window or started late by Setup was not known from the result.
     - **Settled by David, 2026-12-14: "yes, I opened it myself".** Pid 5856 was his copy, opened in the sandbox window during the run. Every other check of the judge passed on this run, so step 4 stands as passed on the fixed installer; the script's own exit 0 on that file has not been printed, and no third run was made for it.
  5. **What Setup does,** recorded: the install location, the Start-menu entry, whether the app's window opened during install or uninstall (relevant to D-8 (b)), and uninstall.

     **Recorded, 2026-12-14, session bd86f1 (on the PC), from a third sandbox run after David's hand check and his closing of the sandbox.** `bash tools/ide/windows/run-clean.sh tools/ide/release-avalonia/windows-x86_64/ChordAva-3.0.0-x86_64-Setup.exe --uninstall` exited 0 with "run-clean: OK — the installed app passed on the clean machine". This is also the script's own pass on the fixed installer (sha256 `aa59cec6…17fa`), which step 4's re-run had not printed.
     - Install location: `C:\Users\WDAGUtilityAccount\AppData\Local\ChordAva`, per user, holding `current`, `packages`, `PaneHost.exe` and `Update.exe`. The folder did not exist before.
     - Shortcuts: `Chord Ava.lnk` on the Desktop and in Start Menu ▸ Programs (vpk's defaults; nobody chose the Desktop one).
     - During install: no `PaneHost` process was running 3 s after `Setup.exe --silent` returned, on all three runs. That is a process check at one moment, not a watch of the screen.
     - Uninstall: `Update.exe --uninstall --silent` exited 0; "left behind: nothing; the install folder is gone".
     - Not measured: whether a window showed during the uninstall, and whether the two shortcuts were removed by it. The runner looks only at the install folder afterwards.
  6. **David's hand check at the PC**, dated in this plan:
     - the window, title bar and menus (parity row 57: Settings and Exit under File, About under Help, Ctrl gestures as written);
     - New Story under Documents (noting whether Documents is redirected to OneDrive);
     - build;
     - one command typed in Play and answered;
     - Show in Explorer;
     - uninstall from Settings ▸ Apps.

     Shortcut findings go to issue 897.

     **Done by David, 2026-12-14 (session bd86f1), in the Windows Sandbox holding the fixed installer (sha256 `aa59cec6…17fa`): "everything in the hand check worked".** That is his one sentence for the six items above, asked of him by name; no item was reported separately.
     - Seen in the same sandbox before the fix, on the first installer: "there's an A with an emlaut in every story rule" (step 4's defect, fixed and re-packed before this check).
     - He also asked whether orchard is meant to have one error; the sandbox's copy carries the failing line `check-real-pages.sh --plant` puts in it.
     - Not reported: whether Documents is redirected to OneDrive (in the sandbox it is `C:\Users\WDAGUtilityAccount\Documents`, not redirected, by the runner's record), and any shortcut finding for issue 897. Nothing was posted to 897.
     - The check was on the sandbox, not on this PC itself: the app has not been installed on the PC.
  7. **Defects.** A defect inside `tools/ide` is fixed in this phase, then re-packed and re-run. A failed build or test is reported and waits for David; it is never retried in a loop. Anything under `packages/` stops at a discussion gate. Anything larger than the budget is filed.
  8. **The evidence for #865** (the bundle tier, from the installed run's toolchain line) is posted to that issue.

     **Posted, 2026-12-14, session bd86f1, with David's approval ("yes, post the evidence to #865"):** https://github.com/ChicagoDave/sharpee/issues/865#issuecomment-7707257918. It quotes the installed run's "(tier: bundled)" line, the toolchain's version line, the Windows build, the WebView2 version and the installer's sha256, and says the macOS installed-app run and the login-PATH tier are still not exercised. The issue was left open.

     **Steps 1-8 all carry a record. Phase 2 is not flipped to DONE here: `plan-phase.sh` is absent on this PC, so the flip is the Mac's. Nothing is committed.**
- **Files**: `tools/ide/package-avalonia-windows.sh` (new), `tools/ide/package-avalonia-windows-test.sh` (new), `tools/ide/windows/run-installed.ps1` (new), `tools/ide/windows/run-clean.sh` (new), `tools/ide/toolchain-realpath-test.sh`, `tools/ide/PaneHost/`, `tools/ide/README.md`
- **Exit state**:
  - An unsigned Setup.exe packed on Windows is installed on the clean machine.
  - The installed app's exit-state run (open, build, panes, a played turn, tests) passes `check-real-pages.sh --log`.
  - The packed toolchain reports the workspace's version line and builds a story.
  - David's hand check is recorded with its date.
  - This is the real-path test for the integration.
- **Demonstration**: quoted from the PC, inline:
  - `bash tools/ide/package-avalonia-windows-test.sh` printing 0 failed, with each fixture refused by name;
  - the packager ending with "package-avalonia-windows: OK (x86_64)", the file's bytes and sha256, and its packed-toolchain proof lines;
  - `bash tools/ide/check-real-pages.sh --log` on the clean machine's shell log exiting 0, the log ending with "app exit state: done";
  - the installed toolchain's version line;
  - the Windows build, the WebView2 version and the Setup.exe SHA-256;
  - David's dated hand-check line.
- **Demonstrated**: On the PC, 2026-12-13 and 2026-12-14, sessions 72f58b and bd86f1; each line's full record is under its step above. The PC sessions wrote those records and left this line blank for the flip, which is the Mac's; the Mac session (208556, 2026-12-14) assembled the PC lines below from them word for word and re-ran none of them [reported by the PC's sessions, unverified by the Mac]. David, 2026-12-14, to the Mac session: "phase 2 on windows is complete". [reported by session, unverified — the PC's runs and David's hand check have no row in the Mac's event log; of the Mac's block, only `package-avalonia-windows-test.sh` has a row ("Tests passed — 2 passing", 2026-12-14T17:14:53Z), and the macOS and Linux suite and gate lines were read back from their run logs by the session-208556 summary writer]
  - `bash tools/ide/package-avalonia-windows-test.sh`: "71 passing, 0 failures", exit 0, with the five refusals by name: no marker, a wrong version line, a toolchain that cannot build the scaffolded story, a junction left in the payload, and a host that is not Windows (step 3).
  - The packager, on the installer that ships from this phase (the re-pack after step 7's fix): `bash tools/ide/package-avalonia-windows.sh` exited 0, "package-avalonia-windows: OK (x86_64)", 117878297 bytes, sha256 `aa59cec6c857d6b8c529d000a45225b1653ba4d326cf2173119e313d997b17fa`, "PASS — the bundled toolchain is self-contained (ADR-279 Acceptance 6)", "packed toolchain is the workspace's own: Sharpee 5.8.1 · Chord 4.3.0" (step 4; the first pack was 117878262 bytes, sha256 `0fef35a3…8c9a`, step 2).
  - The clean machine, on that installer: `bash tools/ide/windows/run-clean.sh … --uninstall` exited 0 with "run-clean: OK — the installed app passed on the clean machine" (step 5), which includes `check-real-pages.sh --log` passing on the installed app's log; the run before it, judged by hand after David's own second copy of the app tripped the script, printed the same eight "check-real-pages: passed" lines, with "app exit state: done" in the log (step 4).
  - The installed toolchain: "Sharpee 5.8.1 · Chord 4.3.0", and the app's log reads "(tier: bundled)" (step 4).
  - The machine: Windows Sandbox, "Microsoft Windows 11 Enterprise 10.0.26100 build 26100 64-bit", WebView2 runtime 158.0.4370.61, with none of node, dotnet, git, bash, sharpee or pnpm on its PATH; Setup.exe sha256 `aa59cec6…17fa` (step 4).
  - David's hand check, 2026-12-14, in that sandbox on that installer: "everything in the hand check worked" (step 6).
  - A defect found and fixed on the way: the toolchain's UTF-8 output was mis-decoded on Windows ("an A with an emlaut in every story rule"); `NativeHostServices.RunAsync` now reads both pipes as UTF-8, with a test; the installed app's log reads "✓ sign · on reading" after the fix (steps 4 and 7).
  - Not shown by any of this: the app installed on a machine that is not the sandbox; a window during uninstall, and whether uninstall removed the two shortcuts; the judge reading any of the toolchain's text (it passed the mis-decoded build); a signed installer (Phase 3).
  - **On the Mac, 2026-12-14, session 208556, at `655bf754e`; the PC's Phase 2 commit changed nothing under `packages/`.** The shared files it changed are `NativeHostServices.cs`, `PaneHost.csproj`, `Program.cs` and two tests.
    - macOS: `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` with the three real-path variables: "Passed!  - Failed:     0, Passed:   987, Skipped:     0, Total:   987, Duration: 2 m 26 s". That run includes `the_app_references_velopack_on_a_windows_build_and_on_no_other` on a host that is not Windows, the branch step 1 listed as not done. `bash tools/ide/check-real-pages.sh` exited 0 with eight "check-real-pages: passed" lines, the played turn among them.
    - Linux, in the container: `bash tools/ide/linux/run-in-container.sh test`: "Passed!  - Failed:     0, Passed:   987, Skipped:     0, Total:   987, Duration: 8 m 29 s". `publish` exited 0, and `exit-state test-stories/orchard` ended "publish exit-state reached "app exit state: done", exited 0, and its real pages passed", eight passed lines, the played turn among them.
    - `bash tools/ide/package-avalonia-windows-test.sh` on the Mac: "2 passing, 0 failures", the host refusal, which is the half step 3 listed as not run; and `bash tools/ide/package-avalonia-windows.sh` on the Mac refused with "this packager runs on a Windows host under Git Bash (found Darwin)".
    - `tools/ide/package-avalonia-windows.sh` and `tools/ide/windows/run-clean.sh` were committed from Windows without the executable bit; it is set here, as `tools/ide/package-avalonia-linux.sh` has it.
- **Status**: DONE

### Phase 3: The release file — signed or deliberately unsigned — proven and handed to the Mac (PC)
- **Tier**: Medium
- **Budget**: 250
- **Machine**: the Windows PC. Pull `main` and read this plan first.
- **Domain focus**: Signing as D-5 rules, the version line and the release pack at 3.0.1 (D-6), and the hand-off folder that carries the exact proven file to the Mac.
- **Entry state**:
  - Phase 2 is DONE.
  - All three rulings are in, each dated 2026-12-14. D-2: proceed, with a superseding ADR in Phase 4. D-5: Azure Trusted Signing. D-6: 3.0.1 for all three platforms.
  - The Azure account is connected to the PC (D-5): David has copied the Mac's `.azure/` folder into the PC checkout, and the PC signs in as that folder's runbook describes, with the secret current after David's last rotation. `git status` on the PC does not show the folder.
- **Deliverable**:
  1. **Signing per D-5.**
     - Unsigned: nothing is built. The decision is written into the packager's header, as the Linux packager records "UNSIGNED, DELIBERATELY".
     - A certificate: vpk's signtool parameters.
     - Azure Trusted Signing: `vpk pack --azureTrustedSignFile`.

     With signing on, the runner records `Get-AuthenticodeSignature` reading Valid on Setup.exe and on the installed executable. Once it does, the runbook in the PC's `.azure/` folder has its per-release section rewritten to this route and its open items brought up to date (D-5). Git does not carry that change, so David copies the runbook back to the Mac. No value from the folder goes into the packager, its output as recorded here, or a commit: the packager reads the folder at run time.
  2. **The version line moves to 3.0.1** (D-6). In `tools/ide/project.yml`, `CFBundleShortVersionString` moves to "3.0.1" and `CFBundleVersion` moves on from "11", under a dated comment in the form of the earlier ones. The comment names the two repairs to how the app runs the toolchain (a run cancelled while starting no longer returns the killed process's exit code; the toolchain's text is read as UTF-8) and that Windows is built for the first time. `node website/scripts/sync-versions.mjs` then rewrites `website/src/lib/versions.json`, which the Documentation tab's build reads. This comes before step 3's rebuild, so the tab quotes 3.0.1. From this commit until Phase 4's deploy, main's download page names 3.0.1 files that are not yet published, so the site is not deployed in between.
  3. **The Chord Writer pages name Windows.** Where `website/src/app/chord-writer/content.mdx` and `website/src/app/chord-writer/publishing/content.mdx` name Linux's keys and paths, they name Windows too. This lands before the release pack, so the Documentation tab inside the Windows file says Windows. (The download page is excluded from that tab, `tools/ide/web/docs-tab/build.mjs:82`.) The rebuilt `tools/ide/PaneHost/Resources/docs-tab/` is committed.
  4. **The README.** `tools/ide/README.md` gains the Windows build and release sections, with the hand-off.
  5. **The release run.** Steps 1 to 4 are committed and pushed first, and the pack is made at that commit with a clean tree, because the Mac builds the macOS and Linux 3.0.1 files at the same commit (D-6). Pack at 3.0.1, run on the clean machine through `tools/ide/windows/run-clean.sh`, judged.
  6. **The hand-off folder** (hand-off 2, PC → Mac). It holds the release Setup.exe and the result folder (shell log, toolchain lines, machine facts, signature status, the PC's commit, which is the release commit of step 5), plus `SHA256SUMS` over every file in it. `run-clean.sh` writes it only after the judge has passed. David carries it to the Mac.

  **Record, 2026-12-14, session 8ab966, on the PC. Nothing is committed; the release run (steps 5 and 6) has not been made.**
  - **Entry state.** `main` pulled ("Already up to date", `5987af1bd`). `.azure/` is in the checkout with its five files and `git check-ignore -v .azure` prints `.gitignore:224:.azure/`; the copy in `C:\Users\Public\transfers` is gone. The sign-in file was read by a script that printed key names and true/false only; no value was shown.
  - **Step 1, what the PC needed to sign: nothing beyond `vpk` 1.2.0.** It carries its own signtool and Azure library ("Preparing to codesign using embedded signtool.exe"). The .NET 8 and 10 runtimes were already installed.
  - **Step 1, the first signature.** A throwaway one-file pack in the session's scratch folder (`--skipVeloAppCheck`, packId SignProbe) was first refused by Azure: "AADSTS7000215: Invalid client secret provided". The secret saved for the Windows user matched the sign-in file; the session's own environment held a different, older value (it was started before `set-secret.ps1` ran). With the saved value the same pack ended "Code-signed 3/3 files", "Code-signed 1/1 files", exit 0, and `Get-AuthenticodeSignature` on its Setup.exe read Status Valid, signer "CN=David Cornelson", timestamped. That is the first signature made and verified on this route.
  - **Step 1, the packager.** `package-avalonia-windows.sh` now always signs: `vpk pack --azureTrustedSignFile` on the checkout's metadata file, with the three values read from the user's saved environment at run time (so a stale terminal cannot repeat the refusal above), given to the `vpk` command alone and never printed. It refuses to start without the metadata file or a saved value, and writes no artifact unless Setup.exe and the packed `PaneHost.exe` read Valid. `bash tools/ide/package-avalonia-windows-test.sh`: "82 passing, 0 failures" (stand-ins; no Azure call).
  - **Step 1, the runner.** `run-installed.ps1` writes `result/signature.txt` (the clean machine's reading of Setup.exe and the installed executable), and `run-clean.sh`'s judge requires both Valid and timestamped. Judging Phase 2's unsigned result with it: "run-clean: FAILED — the result has no signature.txt", exit 1.
  - **Step 6's writer.** `run-clean.sh --release <folder>`, with a new suite, `bash tools/ide/windows/run-clean-test.sh`: "23 passing, 0 failures" (hand-made result folders through `--judge`; no sandbox).
  - **Steps 2 to 4.** `project.yml` reads "3.0.1" and CFBundleVersion "12" under a dated comment; `sync-versions.mjs` wrote `"chordWriter": "3.0.1"`. The two pages name Windows (64-bit Windows 11, Ctrl for Cmd by `MenuShape.cs:69`, "Show in Explorer" by `FileReveal.cs:91`). The rebuilt Documentation tab bundle reads "Chord Ava 3.0.1 · Sharpee 5.8.1 / Chord 4.3.0". `tools/ide/README.md` has the Windows build, test, release and hand-off sections.
  - **A rehearsal pack at 3.0.1, FAILED at the new check, and stopped for David.** `bash tools/ide/package-avalonia-windows.sh` signed ("Code-signed 34/34 files", then "Code-signed 1/1 files"; Setup.exe 118231248 bytes) and exited 1: "the signature on Setup.exe does not read Valid (Get-AuthenticodeSignature: '|')". The signature is Valid; the check is wrong. Git Bash started from a PowerShell 7 session passes Windows PowerShell a PowerShell 7 `PSModulePath`, and `Get-AuthenticodeSignature` "could not be loaded". Asked again with that variable removed (`env -u PSModulePath`), the same file read "Valid|CN=David Cornelson, …". The suite's stand-in loads no module, so it could not catch this.
  - **The fix, applied and re-run at David's word ("yes, apply the fix and re-run").** Both `powershell` calls in the packager now start without the caller's `PSModulePath`. Suite again: "82 passing, 0 failures". The pack again, `bash tools/ide/package-avalonia-windows.sh`: exit 0, "Code-signed 34/34 files", "Code-signed 1/1 files", "Setup.exe: signature Valid, signer CN=David Cornelson, …", "the packed PaneHost.exe: signature Valid, signer CN=David Cornelson, …", "PASS — the bundled toolchain is self-contained (ADR-279 Acceptance 6).", "packed toolchain is the workspace's own: Sharpee 5.8.1 · Chord 4.3.0", "package-avalonia-windows: OK (x86_64)", 118231208 bytes, sha256 `43affe2c7d099d1a5b40c79fb170e837ffa344256b3f93f33f8f2cdded9fe6be`. This is a rehearsal from an uncommitted tree, not the release file. Each pack spends 35 signatures.
  - **The rehearsal installer on the clean machine.** The first run, with David's word that the earlier sandbox was closed, FAILED: "run-clean: FAILED — no result from the sandbox after 1200s", and no result folder was written. David: "yeah it failed to init". One process with "sandbox" in its name was still present when that run was launched. Nothing was changed; with no sandbox process present, and at David's word ("yes, run it again"), `bash tools/ide/windows/run-clean.sh tools/ide/release-avalonia/windows-x86_64/ChordAva-3.0.1-x86_64-Setup.exe --uninstall` exited 0: "the sandbox finished after about 90s", eight "check-real-pages: passed" lines with the played turn among them, "run-clean: OK — the installed app passed on the clean machine".
    - The clean machine's reading: "signature — setup: Valid; signer: CN=David Cornelson, …; timestamped: True" and "signature — installed app: Valid; signer: CN=David Cornelson, …; timestamped: True".
    - "Microsoft Windows 11 Enterprise 10.0.26100 build 26100 64-bit", WebView2 runtime 158.0.4370.61; Setup.exe 118231208 bytes, sha256 `43affe2c…e6be`, the file packed above; "app running once Setup returned: no"; installed toolchain "Sharpee 5.8.1 · Chord 4.3.0", "(tier: bundled)"; uninstall exit 0, "left behind: nothing; the install folder is gone".
  - **The runbook.** With both readings Valid, the `.azure/` runbook's per-release section is rewritten to this route (pack and sign through `vpk` on the PC, verify in the sandbox), its first-signature item is ticked, and three troubleshooting rows are added. Git does not carry it: David copies it back to the Mac.
  - **The commit's test gate FAILED on a test this phase does not touch, and David ruled.** The commit agent's `pnpm exec turbo run test:ci` exited 1 on `@sharpee/world-model#test:ci` and nothing was committed. Run alone at David's word, `pnpm --filter '@sharpee/world-model' test:ci`: "Tests  1 failed | 1700 passed (1701)". The one failure is `packages/world-model/tests/unit/world/traversal-readers.test.ts`, "the scan sees the platform": "expected [] to include 'world-model/src/world/TraversalBehavi…'". Its file scan keeps only paths containing `/src/` (lines 82-83), and on Windows `path.join` writes backslashes, so it scans nothing; the suite's check that no other file reads a room's raw exits therefore passes on this PC without scanning a file. The same kind of defect as issue 452. Nothing under `packages/` was changed this session and the test is not fixed here: it is platform work, which is the Mac's. David, told this: "yes, commit and push despite the failure".
  - **Committed and pushed.** The commit agent declined a second time (its own rule: a failing suite is a hard stop, and it does not take David's word relayed by the session), so the session made the commit itself, staged by explicit path, with no path under `.azure` and `tools/spikes/` left out: `d57bb27ed`, "5987af1bd..d57bb27ed  main -> main", 16 files.
  - **Step 5, the release run, at `d57bb27ed2fc4efcb0616476365c7ea169ea1de1` with no tracked file changed before or after the pack.** `bash tools/ide/package-avalonia-windows.sh`: exit 0, "Code-signed 34/34 files", "Code-signed 1/1 files", both signatures Valid, "package-avalonia-windows: OK (x86_64)", 118231232 bytes, sha256 `38122a5aae519dc4c5cd205390e895554c260793ae25b6388b5c56e867a0b620`. Then `bash tools/ide/windows/run-clean.sh …/ChordAva-3.0.1-x86_64-Setup.exe --release <folder>`: exit 0, "the sandbox finished after about 80s", eight "check-real-pages: passed" lines, "run-clean: OK — the installed app passed on the clean machine", on that same file by its sha256. The run did not uninstall; the rehearsal above did.
  - **Step 6, the hand-off folder, written by that run after the judge passed:** `C:\Users\Public\transfers\chord-ava-3.0.1-windows` (113M; written to `%LOCALAPPDATA%\net.sharpee.panehost\windows\release-3.0.1` and moved whole at David's word, "move the installer to the transfers folder", with all nine lines OK again after the move), "commit: d57bb27ed2fc4efcb0616476365c7ea169ea1de1", which is `origin/main`. `sha256sum --check SHA256SUMS` there printed OK for all nine lines. It is on the PC; David carries it to the Mac, where `shasum -a 256 -c SHA256SUMS` is still to be run.
  - **Not done:** the folder's arrival and check on the Mac, and with it the `.azure/` runbook's copy back. The release run's sandbox is left open with the app installed.
  - **On the Mac, 2026-12-14, session aacb03: the folder arrived and was checked.** `git pull --ff-only origin main` brought `5987af1bd`, `d57bb27ed` and `3d25ef963`. The hand-off folder was in a shared folder on the PC, mounted on the Mac, and was copied from there with `cp -RX` to `tools/ide/release-avalonia/windows-hand-off/chord-ava-3.0.1-windows` (git-ignored, `tools/ide/.gitignore:23`), at David's word ("yes").
    - `shasum -a 256 -c SHA256SUMS` in the arrived folder: OK for all nine lines.
    - `shasum -a 256` on the arrived Setup.exe: `38122a5aae519dc4c5cd205390e895554c260793ae25b6388b5c56e867a0b620`, step 5's file, 118231232 bytes.
    - `result/commit.txt` reads `d57bb27ed2fc4efcb0616476365c7ea169ea1de1`; `result/signature.txt` reads Valid and timestamped for Setup.exe and for the installed app; `result/toolchain.txt` reads "Sharpee 5.8.1 · Chord 4.3.0".
    - `bash tools/ide/check-real-pages.sh --log` on the arrived `result/shell-log.txt` exited 0 with eight "check-real-pages: passed" lines, the played turn among them.
    - `bash tools/ide/package-avalonia-windows-test.sh` on the Mac: "2 passing, 0 failures" (only the host refusal runs off Windows). `bash tools/ide/windows/run-clean-test.sh` on the Mac: "nothing to test on Darwin".
    - The Windows-only failure of `traversal-readers.test.ts` recorded above is filed as #922, after its lines 82-83 were read on the Mac.
    - Not done on the Mac: nothing was installed or run here, and the `.azure/` runbook the PC rewrote has not been copied back.
- **Files**: `tools/ide/project.yml`, `website/src/lib/versions.json`, `tools/ide/package-avalonia-windows.sh`, `tools/ide/package-avalonia-windows-test.sh`, `tools/ide/windows/run-installed.ps1`, `tools/ide/windows/run-clean.sh`, `website/src/app/chord-writer/content.mdx`, `website/src/app/chord-writer/publishing/content.mdx`, `tools/ide/PaneHost/Resources/docs-tab/`, `tools/ide/README.md`
- **Exit state**:
  - The release Setup.exe, at 3.0.1, signed or deliberately unsigned as D-5 ruled, has passed the judge on the clean machine.
  - The commit it was packed at is on `origin/main`, and the hand-off result names it.
  - The hand-off folder holding exactly that file and its result is on the Mac.
- **Demonstration**: quoted from the PC, inline:
  - `bash tools/ide/check-real-pages.sh --log` on the release run's log exiting 0;
  - the hand-off folder's `SHA256SUMS`;
  - if D-5 chose signing, Status "Valid" for both files;
  - on the Mac, `shasum -a 256 -c SHA256SUMS` in the arrived folder printing OK for every line.
- **Demonstrated**: On the PC, 2026-12-14, session 8ab966; each line's full record is in the Record block above. The Mac's line is not yet made, so the phase is not flipped here (and `plan-phase.sh` is absent on this PC: the flip is the Mac's). [reported by the PC's session 8ab966, unverified by the Mac — the PC's runs, the PC's signature readings and the PC's commit have no row in the Mac's event log; the two lines below marked verified were re-run on the Mac against the arrived, checksum-matched files]
  - `bash tools/ide/check-real-pages.sh --log` on the release run's log (`release-3.0.1/result/shell-log.txt`): exit 0, and the log holds "app exit state: done". [verified: re-run on the Mac by session aacb03's summary writer on the arrived `result/shell-log.txt`, exit 0, eight "check-real-pages: passed" lines with the play turn among them, 2026-12-15T01:21Z]
  - The hand-off folder's `SHA256SUMS`: ChordAva-3.0.1-x86_64-Setup.exe `38122a5aae519dc4c5cd205390e895554c260793ae25b6388b5c56e867a0b620`; result/commit.txt `5b23dce7…e1f3`; result/done.txt `9f2a59a6…de13`; result/machine.txt `43c2ab50…03ed`; result/run.txt `710ed248…8891`; result/setup.txt `b324d977…1a46`; result/shell-log.txt `43e65c82…1e32`; result/signature.txt `ee7bde3b…574c`; result/toolchain.txt `8b4bbdd7…ee55`.
  - Signing (D-5, Azure Trusted Signing), as the clean machine read it: "setup: Valid; signer: CN=David Cornelson, …; timestamped: True" and "installed app: Valid; signer: CN=David Cornelson, …; timestamped: True".
  - The release commit: `d57bb27ed2fc4efcb0616476365c7ea169ea1de1`, on `origin/main`, named by `result/commit.txt`.
  - On the Mac, 2026-12-14, session aacb03, `shasum -a 256 -c SHA256SUMS` in the arrived folder (`tools/ide/release-avalonia/windows-hand-off/chord-ava-3.0.1-windows`): OK for all nine lines, and the arrived Setup.exe's own sha256 is `38122a5a…0b620`, the file above. (When the PC wrote this list the folder had not left the PC.) [verified: `shasum -a 256 -c SHA256SUMS` re-run in the arrived folder by session aacb03's summary writer, OK for all nine lines, 2026-12-15T01:21:26Z]
  - Not shown by any of this: a download from sharpee.net and SmartScreen's behaviour (Phase 5); the app installed on a machine that is not the sandbox; the full repository suite green on Windows (one `packages/world-model` test fails there, recorded above).
- **Status**: DONE

### Phase 4: macOS and Linux rebuilt at 3.0.1, all four files collected and offered on sharpee.net (Mac)
- **Tier**: Large
- **Budget**: 400
- **Machine**: the Mac. Pull `main` first.
- **Domain focus**: The macOS and Linux release builds at 3.0.1 (D-6), the Mac's collection driver, the download page, the deploy, and the records.
- **Entry state**:
  - Phase 3 is DONE, and the hand-off folder is on the Mac.
  - D-7 is ruled and carried out: `tools/winide` is deleted (2026-12-14). David has given his go to deploy.
  - The Developer ID certificate, the notary credential and `vpk` 1.2.0 are on the Mac, and the Docker engine is running.
- **Deliverable**:
  1. **The macOS and Linux files, rebuilt at 3.0.1 (D-6).** They are built at the commit the hand-off result names. If main has moved past it, `git diff --stat <that commit> HEAD` must list only files under `docs/`. Anything else stops the phase and is named to David. `NOTARY_ISSUER=<issuer id> bash tools/ide/release-avalonia.sh` packages, notarizes and staples both macOS slices, and `bash tools/ide/release-avalonia-linux.sh` packs the AppImage and launches the packed app. Each hands its files to `tools/ide/release-collect.sh`, which starts `tools/ide/release-avalonia/3.0.1/`. The 3.0.0 folder is left as it is. #887 and #888 were filed against earlier files and now ask the same of the 3.0.1 files. Whether either is run before the deploy is David's to say at step 7.
  2. **The collection driver, `tools/ide/release-avalonia-windows.sh` (new).** It is a driver, not a second pipeline, and it runs on the Mac. It takes the hand-off folder and collects only when all of these hold:
     - `shasum -a 256 -c` passes over `SHA256SUMS`;
     - the result's log passes `tools/ide/check-real-pages.sh --log` again, here;
     - the result's toolchain line equals the Mac checkout's workspace line;
     - the file name carries the version;
     - when D-5 chose signing, the recorded signature status is Valid.

     It then calls `tools/ide/release-collect.sh` with `--kind exe`, so nothing is collected that has not launched on Windows.
  3. **The driver's tests, `tools/ide/release-avalonia-windows-test.sh` (new)**, run on the Mac. Committed failing fixtures, each refused:
     - a `SHA256SUMS` line that does not match;
     - a log that fails the judge;
     - a wrong version line;
     - an unsigned result when signing is required;
     - a file name without the version.

     A scratch release folder's `dmg` and `AppImage` files are untouched in every case.
  4. **The judge's new line, proven on macOS.** Phase 1 changed the exit-state run and its judge, so `bash tools/ide/check-real-pages.sh` runs once on the Mac before collecting.
  5. **Collect the Windows file into the 3.0.1 release folder**, beside the three files step 1 put there.
  6. **The download page.**
     - `website/src/components/download-card.tsx` gains a Windows tile: label "Windows", format `.exe`, the measured size, and a requirement line naming only the Windows versions the file ran on.
     - If unsigned, the tile carries the SHA-256 and one SmartScreen sentence.
     - The three existing tiles move to the 3.0.1 files: their measured sizes, the Linux tile's SHA-256, and the comments that give each number's basis (`website/src/components/download-card.tsx:54-76`). The Linux requirement line names only the distributions the 3.0.1 file's contents were launched on.
     - `website/src/app/chord-writer/download/content.mdx` gains "Installing on Windows".
  7. **The deploy.** With David's go, run `website/deploy-remote.sh --downloads` on the 3.0.1 downloads folder. Its own check fetches every uploaded file through Apache at the public address and must print 200 for each. The upload is `rsync -a` with no `--delete` (`website/deploy-remote.sh:99`), so the three 3.0.0 files stay on the server with no page linking them. Removing them is a deletion and David's to order. The published Setup.exe's SHA-256 is written into this phase's Demonstrated line and pushed at David's word, for Phase 5.
  8. **The records.**
     - A new ADR, as D-2 ruled. It supersedes three clauses of ADR-341 and no more: D7's signing "run by the publishing workflow on its Windows runner", D7's "installer with an update channel that mirrors Sparkle's role on macOS", and AC-7's "built by the publishing workflow on a Windows runner". It records what was done instead: packed and signed by hand on the PC, and Setup.exe with no update feed, as the macOS and Linux files ship. ADR-341 gains a dated pointer to it at each of the three clauses.
     - `tools/winide` is deleted, as D-7 ruled (done 2026-12-14, before this phase started). The records that still name it each get a dated note, not a rewrite: ADR-351's Scope (line 5) and its consequence "`tools/winide` stays reserved and empty" (line 118); ADR-341's Scope (line 7), its 2026-09-11 amendment (line 5) and AC-2's `grep -rn 'ide-protocol' tools/winide` (line 70), which the new ADR above also touches; and ADR-154's Summary (line 4).
     - `tools/ide/README.md`.
     - Line 13 of `docs/context/project-profile.md` is corrected.
     - The ADR index is rebuilt if any header changed.
- **Files**: `tools/ide/release-avalonia-windows.sh` (new), `tools/ide/release-avalonia-windows-test.sh` (new), `website/src/components/download-card.tsx`, `website/src/app/chord-writer/download/content.mdx`, `docs/architecture/adrs/adr-341-chord-writer-windows.md`, `docs/architecture/adrs/adr-351-chord-writer-host-shape.md`, `docs/architecture/adrs/adr-154-sharpee-ide.md`, `docs/architecture/adrs/`, `tools/ide/README.md`, `docs/context/project-profile.md`
- **Exit state**:
  - The 3.0.1 release folder holds the Windows Setup.exe beside the rebuilt macOS and Linux files, all four built at one commit, and CHECKSUMS.txt covers all four.
  - sharpee.net serves the page and every file.
  - The published hash is on `origin/main` for the PC.
- **Demonstration**:
  - `git rev-parse HEAD` at the macOS and Linux builds, next to the commit in the hand-off result: equal, or the `git diff --stat` between them listing only `docs/`.
  - `tools/ide/release-avalonia/3.0.1/downloads/` listing `ChordAva-3.0.1-arm64.dmg`, `ChordAva-3.0.1-x86_64.dmg` and `ChordAva-3.0.1-x86_64.AppImage` after step 1.
  - `bash tools/ide/release-avalonia-windows-test.sh` prints 0 failed, with each fixture refused by name.
  - `bash tools/ide/check-real-pages.sh` exits 0 on the Mac.
  - The driver ends with "Done — Chord Ava <version> for Windows" and prints a four-line CHECKSUMS.txt.
  - The deploy's check prints 200 for each file.
  - `curl -sS https://sharpee.net/chord-writer/download` returns a page that links the Windows Setup.exe.
- **Demonstrated**: 
- **Status**: CURRENT (since 2026-12-14)

### Phase 5: A reader's download, proven on Windows (PC)
- **Tier**: Small
- **Budget**: 100
- **Machine**: the Windows PC. Pull `main` first: Phase 4's Demonstrated line holds the hash to compare.
- **Domain focus**: The deploy's real path. The file a reader gets from sharpee.net is the file that was proven, and it installs and runs on Windows.
- **Entry state**: Phase 4 is DONE and pushed.
- **Deliverable**:
  1. On the clean machine, download the Windows file from sharpee.net. Check its SHA-256 against Phase 4's recorded line.
  2. Install it and run `tools/ide/windows/run-installed.ps1` on it. The judge's pass, and SmartScreen's behaviour as a reader meets it, are recorded inline.
  3. Close #915 with the evidence, by `gh` here if Phase 1 found it, otherwise by the Mac session after it pulls.
- **Files**: none beyond this plan's record
- **Exit state**: A reader's download from sharpee.net matches the published hash, installs, and passes the same judge on Windows. #915 is closed.
- **Demonstration**: quoted from the PC, inline:
  - the downloaded file's SHA-256 next to Phase 4's line, equal;
  - `bash tools/ide/check-real-pages.sh --log` on that run's log exiting 0;
  - `gh issue view 915 --repo ChicagoDave/sharpee` showing CLOSED.
- **Demonstrated**: 
- **Status**: PENDING
