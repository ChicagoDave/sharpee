# ADR-412: Chord Ava for Windows is packed and signed by hand on the PC, and ships without an update channel

**Planning**: IMPLEMENTED

**Summary**: The Windows release of Chord Ava is packed and signed on David's Windows PC by running the repository's scripts, with no publishing workflow and no CI runner, and it ships as a Setup.exe with no update feed. This replaces three clauses of ADR-341 and nothing else: D7's signing "run by the publishing workflow on its Windows runner", D7's "installer with an update channel that mirrors Sparkle's role on macOS", and AC-7's "built by the publishing workflow on a Windows runner". ADR-341's other rulings on the release stand: built on a Windows host with no cross-compile, x64 only, signed through Azure under David's own account. A plan that changes how a Windows installer is built, signed, proven, handed to the Mac or updated bears on this record.

**Status**: **ACCEPTED** (2026-12-14, session aacb03, at David's "a" to "Accept ADR-412 as written", after he was shown D1 to D4 in four lines; he did not say he had read the whole record). Written the same day and session on his ruling of the Windows plan's decision D-2, option (a): "a". The ruling is his; the wording of this record is Claude's. It carries no open questions, and no `adr-review` was run on it. The three dated lines its Parent calls for were added to ADR-341 in the same change as this flip.

**Date**: 2026-12-14

**Kind**: process

**Scope**: tools/ide/package-avalonia-windows.sh, tools/ide/package-avalonia-windows-test.sh, tools/ide/windows, tools/ide/release-avalonia-windows.sh, tools/ide/release-avalonia-windows-test.sh

## Parent

- **Replaces three clauses of ADR-341, and no more.**
  - In D7: "the signing step run by the publishing workflow on its Windows runner". D1 below replaces it.
  - In D7: "delivered as an installer with an update channel that mirrors Sparkle's role on macOS", and with it the sentence that the installer format and update mechanism are decided in the plan after the spike phase. D2 below replaces it.
  - AC-7: "a signed installer built by the publishing workflow on a Windows runner installs on a clean Windows machine and passes AC-4 there". D3 below replaces it.
- **What stands in ADR-341 D7.** "Built on a Windows host (no cross-compile)". Signing "through Azure Trusted Signing under David's own account", with his identity validated once and the signing key held by the service. "None of this touches the macOS app's release scripts."
- **ADR-341 is not replaced whole**, so its `**Planning**` line does not change. Whoever flips this record from DRAFT to ACCEPTED adds, in the same commit, a dated line at each of the three clauses saying ADR-412 replaces it.
- **ADR-351 D2** already replaced ADR-341's separate Windows codebase with the one Avalonia codebase in `tools/ide/PaneHost`. This record is about how that codebase's Windows installer is released, not about the app.

## Context

ADR-341 was accepted on 2026-09-08, before any Windows build existed. Its D7 assumed a publishing workflow on a Windows runner would build and sign the installer, and that the installer would carry an update channel.

The Windows plan (`docs/work/archive/chord-ava-windows/plan-20261212-windows-build.md`) built the release a different way, and named the difference as its decision D-2 before doing so:

- On 2026-12-12 David ruled that a Claude Code session on his Windows PC does the Windows work (the plan's D-3: "yes, revise the plan for the PC"). That replaced an earlier ruling to drive the PC over SSH.
- The macOS and Linux files of Chord Ava ship with no update feed. `tools/ide/release-avalonia.sh` says so in its header: "NO UPDATE FEED. Check for Updates is out of Chord Ava for now (parity row 5)".
- On 2026-12-14 David ruled D-2 as option (a): proceed, and record the change in a new ADR that supersedes those clauses. Offered a dated note on ADR-341 or keeping D7 and building the workflow instead, he answered "a".

The route was then built and run, in the plan's Phase 3, before this record was written. What Phase 3 recorded, on the PC, 2026-12-14:

- `bash tools/ide/package-avalonia-windows.sh` packed `ChordAva-3.0.1-x86_64-Setup.exe` at commit `d57bb27ed` and signed it through `vpk pack --azureTrustedSignFile`: "Code-signed 34/34 files", "Code-signed 1/1 files", and a Valid signature on Setup.exe and on the packed `PaneHost.exe`.
- `bash tools/ide/windows/run-clean.sh <Setup.exe> --release <folder>` installed it in Windows Sandbox, ran the installed app, judged its log with `tools/ide/check-real-pages.sh --log`, and wrote the hand-off folder. The clean machine read both signatures as Valid and timestamped.
- On the Mac, `shasum -a 256 -c SHA256SUMS` in the arrived folder printed OK for all nine lines.

## Decision

### D1 — A person runs the Windows release on the PC; no workflow does

The Windows installer is packed and signed on David's Windows PC by running `tools/ide/package-avalonia-windows.sh`, and proven there by running `tools/ide/windows/run-clean.sh`. No GitHub Actions workflow and no CI runner builds, signs or publishes it.

- The packager always signs, and refuses to write an artifact unless Setup.exe and the packed executable read Valid.
- Signing stays with Azure, as ADR-341 Q-3 chose. The signing key never leaves the service.
- What the PC holds is a sign-in to that service, not a certificate. It lives in the checkout's `.azure/` folder, which git ignores whole, and is saved for the Windows user. Nothing from that folder is written into a script, a log, a plan or a commit. This is a credential on a machine, which ADR-341 D7's "no certificate file or hardware token in the repository or on any machine" did not have in view. It is the cost of having no runner with its own identity.

### D2 — Setup.exe ships with no update channel

Chord Ava for Windows is delivered as one file, Setup.exe, downloaded from sharpee.net. Nothing polls for updates. A new version is a new download, as it is on macOS and Linux.

- The installer is a Velopack Setup.exe (the Windows plan's D-8), so the installed app carries Velopack's updater. It is given no feed.
- This is the state of all three platforms, not a Windows exception. If Check for Updates returns to Chord Ava, it is decided for the three together, in its own record.

### D3 — The acceptance that replaces AC-7

A signed installer, packed and signed on a Windows PC by `tools/ide/package-avalonia-windows.sh`, installs on a clean Windows machine, and the installed app's run passes the real-page judge there. The evidence is inline in the plan with the command, the installer's size and SHA-256, and the date.

- "A clean Windows machine" is Windows Sandbox (the Windows plan's D-4), which has no .NET SDK, Node, Git Bash or checkout.
- "Passes AC-4 there" becomes "passes `tools/ide/check-real-pages.sh --log`", the same judge the Mac and the Linux container use. It reads the installed app's own log of a run in which a story is opened, built and a turn is played.

### D4 — The proven file is the collected file

The Mac never rebuilds or re-signs the Windows installer. It collects the exact file the PC proved.

- The PC writes a hand-off folder only after the judge has passed: the Setup.exe, the clean machine's record, the commit it was packed at, and `SHA256SUMS` over every file.
- A person carries the folder to the Mac. `tools/ide/release-avalonia-windows.sh` collects the Setup.exe into the release folder only when every file matches its checksum line, the record is of that file, both signatures read Valid, the toolchain line is the workspace's, and the log passes the judge again on the Mac.

## Consequences

- **A Windows release needs David's PC, a person at it, and the `.azure/` folder on it.** It cannot be made from the Mac, and it cannot be made unattended.
- **Two machines hold a sign-in.** Rotating it is a step on the Mac followed by a step on the PC, described in the `.azure/` folder's runbook, which does not travel by git.
- **The three platform files of one version come from more than one machine.** The plan that makes a release says which commit each is built at.
- **No Windows user is told about a new version by the app.**
- **The publishing workflow stays what it was**: it publishes npm packages, and no desktop release goes through it. A later decision to build the Windows installer on a runner would replace D1, and would need a way for the runner to sign.
- **ADR-341 AC-7 as written is never met**, and D3 is what the Windows release is held to.

## Session

Written 2026-12-14, session aacb03, on the Mac, in the Windows plan's Phase 4 (`docs/work/archive/chord-ava-windows/plan-20261212-windows-build.md`, step 8). The route it records was built and run on the PC in that plan's Phases 1 to 3, sessions d9d6bd, a32e07, 8544b4, e28456, 72f58b, bd86f1 and 8ab966.
