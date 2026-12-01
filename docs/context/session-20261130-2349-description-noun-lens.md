# Session Summary: 2026-11-30 - description-noun-lens (started 2026-11-30 23:49 CST)

## Goals
- Phase 7 row 55: decide how the Windows pane door is built, and record David's ruling.
- Release Chord Ava 2.0.0 for macOS (David: "tag it 2.0.0 and get it signed, then get it on plover and into the website. The Windows package will wait.").
- Give the website a full remote deploy path from the MacBook.

## Phase Context
- **Plan**: Bring the Avalonia head (Chord Ava) to feature parity with the macOS head (`docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md`).
- **Phase executed**: Phase 7 — "Windows: toolchain, pane door, menus, tests and the signed installer (parity rows 54 to 59)" (Large); row 55 ruled, no row built, and most of the session went to the macOS 2.0.0 release, which is outside the plan.
- **Tool calls used**: 128 / 400
- **Phase outcome**: Partially completed — Phase 7 stays CURRENT, its Demonstrated line is blank, and no flip was attempted.

## Completed

### Row 55: the Windows pane door ruled
- Finding: the plan's "WebView2 virtual-host backend" (`SetVirtualHostNameToFolderMapping`) serves a folder as it sits on disk, so it cannot serve `PaneServer.Resolve`'s serve-time pages (the shim with the load id, the testing session, the Play surface script, the `ide-testing-surface/` prefix, the theme backfill).
- Write-up published as the Claude Docs page "Row 55: how to build the Windows pane door" (https://claude.ai/artifact/Kfn19k5ZfeVvN6q1nD624j).
- David's ruling, 2026-12-01: "My pick would be C for now, with A as a later upgrade" — Windows ships on `LoopbackPaneDoor`, and a door wrapping Avalonia's `CoreWebView2` pointer with `Microsoft.Web.WebView2` is a recorded upgrade.
- Recorded in `parity.md` (row 55 reads "don't mirror, for now", plus a "Row 55" entry under Rankings and rulings with four questions to settle before the upgrade is built) and in the plan's Phase 7 row 55 deliverable line.
- Package check in a scratch `net10.0` project outside the repo (`Microsoft.Web.WebView2` 1.0.4191.47): it restored, built and ran, and reflection showed `CreateFromComICoreWebView2(IntPtr)`, both `AddWebResourceRequestedFilter` overloads, `WebResourceRequested`, `CreateWebResourceResponse` and `GetDeferral`; but the build copied the Wpf and WinForms assemblies into the output and raised MSB3277 (WindowsBase 4.0.0.0 vs 5.0.0.0).

### Chord Ava 2.0.0 release (in flight)
- `tools/ide/project.yml`: CFBundleShortVersionString 1.4.0 → 2.0.0, CFBundleVersion 7 → 8, the one version line both heads share.
- New `tools/ide/release-avalonia.sh` drives `package-avalonia.sh`: package signed, take the vpk-signed app out of the Portable zip, assert its Developer ID signature and version, notarize with `notary-submit.py`, staple, Gatekeeper-assess, build the DMG with `dmg/assemble-dmg.sh`, sign, notarize and staple the DMG, then collect `release-avalonia/<version>/downloads/` and CHECKSUMS.txt (flags `--arch-list`, `--version`, `--skip-package`, `--collect-only`). Running it found two bugs in the script, both fixed: it re-assigned the readonly `SIGN_IDENTITY` on the package call, and its `codesign | grep -q` signature check failed under pipefail.
- `tools/ide/notary-submit.py`: Apple's error JSON is now whitespace-collapsed before the 600-character cut, so the error `code` shows.
- arm64: signed (Developer ID Application RSNGKW5LNH, hardened runtime), bundled toolchain `Sharpee 5.7.1 · Chord 4.2.0`, real-path test PASS. Apple first refused notarization with 403 `FORBIDDEN.REQUIRED_AGREEMENTS_MISSING_OR_EXPIRED` until David signed the paid-apps agreement in App Store Connect; then submission `acaf6198-0d2b-4c35-9168-b52cef86e2dd` was Accepted and stapled, `spctl` reported accepted / `source=Notarized Developer ID`, the toolchain still answered after stapling, and `ChordAva-2.0.0-arm64.dmg` (112M) was assembled and submitted. [reported by session, unverified]
- x86_64: the first packaging run failed its toolchain proof with "Bad CPU type in executable" because Rosetta was missing (macOS 27.2.1); after David installed Rosetta the re-run packaged and signed it, the toolchain answered `Sharpee 5.7.1 · Chord 4.2.0`, and the real-path test passed. [reported by session, unverified]
- Account check: the notary key MASFPJ29HJ belongs to a team whose one user is David Cornelson (Account Holder), and that team's Developer ID certificate serial 1267543CA4918820 is the keychain's RSNGKW5LNH certificate; the 54CCCRZJ3X identity (the old Mach9 Poker account) is not used.
- Packaged binaries declare minos 12.0 (PaneHost, libcoreclr) and 11.0 (Avalonia native, Skia, node).

### Website
- `website/src/app/chord-writer/download/content.mdx` now says Chord Ava throughout; the version labels in `status-bar-example.tsx`, `roadmap/page.tsx` and `releases/page.tsx` say Chord Ava (David's option A: Chord Ava 2.0.0 replaces Chord Writer on the download page).
- New `website/deploy-remote.sh`: one SSH master connection reused for 8h; rsync a `downloads/` folder into the server's `public/downloads/`; run the server's `deploy.sh`; curl-check the home page and each uploaded file. It never deletes on the server and forwards only `--no-pull` and `--allow-stale-playground`.
- New `website/deploy/install-deploy-sudoers.sh`, run once on the server: NOPASSWD for exactly `systemctl restart sharpee-website` and `systemctl is-active --quiet sharpee-website`, checked with `visudo -c`. Both scripts are verified only by syntax checks and the three argument refusals.

## Key Decisions

### 1. Windows uses the loopback pane door for now (David, 2026-12-01)
Folder mapping cannot serve `PaneServer`'s serve-time pages, and a resource-request door would be a Windows-only serve path that only the PC can test, so Windows ships on the door macOS already tests. The WebView2-wrapper door is the upgrade if a stable origin or no listening socket is needed later; adding the package is David's pinned-set decision at that point. No ADR was written: the ruling lives in `parity.md`.

### 2. Chord Ava ships as 2.0.0 on the shared version line
The shared line (ADR-279 D1) moves to 2.0.0 for the Avalonia head's first release, and no Swift Chord Writer is built at that number; Windows packaging waits.

## Next Phase
- **Phase 7 stays CURRENT**: "Windows: toolchain, pane door, menus, tests and the signed installer (parity rows 54 to 59)". Rows 54, 56, 58 and 59 need the PC, which is reachable after 2026-12-04.
- **Tier**: Large (400 tool-call budget)
- **Entry state for the release**: the `release-avalonia.sh --skip-package` run finishes (arm64 DMG notarization, the whole x86_64 notarize/staple/DMG leg, then collection); then tag, upload to plover, update `download-card.tsx`, and deploy.

## Open Items

### Short Term
- 867: Website: Chord Ava 2.0.0 download tiles still link ChordWriter DMGs, and the Chord Writer section still shows the Swift app
- 868: website/deploy-remote.sh and deploy/install-deploy-sudoers.sh have never run against plover
- 865: Chord Ava (Avalonia): the login-PATH and bundle toolchain tiers (parity row 19) are not exercised in an installed app (commented this write with the 2.0.0 packaging evidence)

### Long Term
- 663: assemble-dmg.sh uses hdiutil verbs this macOS now reports as deprecated (the release DMGs use it)

## Files Modified

**Release tooling** (4 files):
- `tools/ide/project.yml` - version 2.0.0 (8)
- `tools/ide/release-avalonia.sh` - new release driver
- `tools/ide/notary-submit.py` - error JSON collapsed before truncation
- `stories/dungeo/src/version.ts` - restamped by `./repokit build dungeo`

**Pane door** (4 files):
- `tools/ide/PaneHost/Hosting/IPaneDoor.cs`, `LoopbackPaneDoor.cs` - header comments only (the loopback door serves both platforms)
- `docs/work/avalonia-feature-complete/parity.md` - row 55 and its ruling
- `docs/work/avalonia-feature-complete/plan-20261129-avalonia-feature-complete.md` - Phase 7 row 55 deliverable line

**Website** (6 files):
- `website/src/app/chord-writer/download/content.mdx`, `website/src/app/releases/page.tsx`, `website/src/app/roadmap/page.tsx`, `website/src/components/status-bar-example.tsx` - Chord Ava naming
- `website/deploy-remote.sh`, `website/deploy/install-deploy-sudoers.sh` - new deploy scripts

## Notes

**Session duration**: 2026-11-30 23:49 CST to 2026-12-01 ~15:45 CST wall clock, with long gaps.

**Approach**: Read the code to find what the plan's wording assumed, wrote it up for David, and recorded his ruling before touching code. For the release, ran the script end to end and fixed what the runs exposed.

- Not done: no tag, nothing uploaded, nothing deployed. The server deploys from `main`, and this branch is 45 commits ahead of it (`git rev-list --count main..HEAD` → 45); merging is David's call.
- `branch-stories/fernhill/fernhill.story` has a working-tree change this session did not make: four aliases added (`housekeepers`, `groundskeepers`, `stagings`, `coppers`), the same words open issue 852 names. It rides this commit under David's commit-all rule and was flagged to him.
- `tools/ide/__pycache__/` is an untracked bytecode cache left by a diagnostic; it is not staged.
- [Needs verification] The arm64 work directory's app bundle is named `Chord Writer (Avalonia).app` (`tools/ide/release-avalonia/arm64/`); check what name the DMG presents before it is published as Chord Ava.
- The modification to `docs/context/session-20261130-2326-description-noun-lens.md` is the harness's Activity Log append for session 27a0e1, not this session's edit.

---

## Session Metadata

- **Session**: 755939
- **Status**: IN-FLIGHT
- **Blocker** (if any): N/A
- **Blocker Category**: N/A
- **Estimated Remaining**: N/A
- **Rollback Safety**: safe to revert
- **Commits**: none before this write — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261130-2349-description-noun-lens.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Developer ID certificate and notary key on one account; .NET SDK 10.0.300; vpk.
- **Prerequisites discovered**: the App Store Connect paid-apps agreement (signed by David mid-session); Rosetta for the x86_64 toolchain proof (installed by David); key plus keyboard-interactive sign-in to plover, which this session cannot do; the PC for Phase 7's remaining rows (after 2026-12-04).

## Architectural Decisions

- None this session (no ADR); the row 55 ruling is recorded in `parity.md` and leaves ADR-341 D3 and ADR-351's door contract (`IPaneDoor`) unchanged.

## Mutation Audit

- Files with state-changing logic modified: `tools/ide/release-avalonia.sh`, `tools/ide/notary-submit.py`, `website/deploy-remote.sh`, `website/deploy/install-deploy-sudoers.sh`.
- Tests verify actual state mutations (not just events): NO
- If NO: these release and deploy scripts have no automated tests. The release script's checks are its own runtime assertions (signature, version, `spctl`, staple), and the deploy scripts have never run against the server (868).

## Test Coverage Delta

- Tests added: 0
- Tests passing before: 715 → after: 715 (`dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` with DOTNET_ROOT and the three real-path variables: `Passed!  - Failed: 0, Passed: 715, Skipped: 0, Total: 715`, 2026-12-01; this run was before the release scripts were written, and the only source edits after it were comment-only) [reported by session, unverified: the session event log has no row for this run]
- Other runs: the event log holds a "Tests passed" row for the `env DOTNET_ROOT=/opt/homebrew/Cellar/dotnet/10.0.300/libexec bash tools/ide/pack…` packaging run at 2026-12-01T21:29:45Z, after the last tooling edit (`notary-submit.py`, 21:28:12Z). `./repokit build dungeo` exit 0 [reported by session, unverified: no event row].
- Known untested areas: `release-avalonia.sh`, `deploy-remote.sh`, `install-deploy-sudoers.sh`.

---

**Progressive update**: checkpoint 2026-12-01 15:36 — first write: row 55 ruled (loopback door on Windows, WebView2 door as a recorded upgrade); Chord Ava 2.0.0 signed and the arm64 app notarized, with the release run still going; website renamed in part, and deploy scripts written but not run.
