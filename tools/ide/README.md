# Chord Ava

The desktop authoring environment for **Chord** stories. An author opens a
`.story` file, edits it with Chord highlighting, watches Problems and the
project tree update from the source, builds, plays, and runs the story's tests,
with no `package.json`, no `node_modules` and no npm step.

This directory holds **two heads**: Chord Ava, the app that ships, and the
Swift head it replaced, which was named Chord Writer. They are different programs
that host the same web panes and bundle the same toolchain:

| Head | Source | Stack | State |
|---|---|---|---|
| macOS (Swift) | `SharpeeIDE/`, built from `project.yml` | Swift 6 / AppKit, Sparkle | "Chord Writer". Retired on 2026-12-04 and kept as reference; it no longer builds from this checkout (issue 896). The download page has offered Chord Ava in its place since 2.0.0 |
| Avalonia | `PaneHost/`, `PaneHost.sln` | C# / .NET 10, Avalonia, Velopack | "Chord Ava", the cross-platform shell (ADR-351), published on sharpee.net: macOS arm64 and x86_64 disk images from 2.0.0, a Linux x86_64 AppImage from 2.0.1, and a Windows 11 x86_64 installer |

`PaneHost/README.md` covers the Avalonia head in detail. This file covers what
the two heads share and how each is built, tested and released.

## Building every head: a primer

The short version of the sections below, for someone starting from a clean
checkout on the Mac. Every build here is local; nothing runs in CI.

**First, always: `./repokit build`.** Every head bundles a toolchain assembled
from the workspace's own `packages/*/dist`, and a stale `dist` vendors without
complaint. The release scripts check the result (the bundled `sharpee --version`
must read the workspace's own line) and stop when it does not match.

| What you are building | Runs on | Day-to-day build | Release build | What comes out |
|---|---|---|---|---|
| Chord Writer (Swift head) | macOS | Xcode, from the generated project | `release-all.sh` | `release/<version>/`: a disk image and a Sparkle payload per architecture |
| Chord Ava for macOS | macOS | `dotnet build`, `dotnet run` | `release-avalonia.sh` | `release-avalonia/<version>/downloads/ChordAva-<version>-<arch>.dmg`, arm64 and x86_64 |
| Chord Ava for Linux | a container on the Mac | `linux/run-in-container.sh` | `release-avalonia-linux.sh` | `release-avalonia/<version>/downloads/ChordAva-<version>-x86_64.AppImage` |
| Chord Ava for Windows | the Windows PC (Git Bash) | `dotnet build`, `dotnet run` | `package-avalonia-windows.sh`, then `windows/run-clean.sh --release`; on the Mac, `release-avalonia-windows.sh` | `release-avalonia/windows-x86_64/ChordAva-<version>-x86_64-Setup.exe`, and the hand-off folder carried to the Mac |

Every release script reads the version from `project.yml`
(`CFBundleShortVersionString`), so one edit there versions every artifact.

### Chord Writer, the Swift head

Needs Xcode and XcodeGen (`brew install xcodegen`).

```bash
./repokit build
xcodegen generate --spec tools/ide/project.yml
open tools/ide/SharpeeIDE.xcodeproj      # then ⌘R
```

To release, with David's Developer ID certificate, notary credential and
Sparkle key on the machine:

```bash
bash tools/ide/package.sh --arch arm64 --no-notarize   # rehearsal: signs, submits nothing
bash tools/ide/release-all.sh                          # both slices, notarized
```

### Chord Ava for macOS, the Avalonia head

Needs the .NET SDK 10.0.300 and Node. `DOTNET_ROOT` is not set in a fresh shell
here, and without it `dotnet` reports that .NET is not installed.

```bash
./repokit build
export DOTNET_ROOT=/opt/homebrew/opt/dotnet/libexec
node tools/ide/editor-bridge/build.mjs                 # the editor's lexer service
dotnet build tools/ide/PaneHost.sln
dotnet run --project tools/ide/PaneHost/PaneHost.csproj
```

To release, with `vpk` 1.2.0 at `~/.dotnet/tools/vpk`, the Developer ID
certificate and the notary credential:

```bash
bash tools/ide/package-avalonia.sh --arch arm64        # one signed slice; --no-sign for a rehearsal that cannot ship
NOTARY_ISSUER=<issuer id> bash tools/ide/release-avalonia.sh   # both slices: package, notarize, staple, disk images
```

### Chord Ava for Linux x86_64

Built, tested and launched from the Mac, in a container. Needs the Docker
engine running and Node on the host. Nothing is signed.

```bash
./repokit build
bash tools/ide/linux/run-in-container.sh image         # once, and after a Dockerfile change
bash tools/ide/vendor-toolchain.sh ~/Library/Caches/net.sharpee.panehost/linux/stage --target linux --arch x86_64
bash tools/ide/linux/run-in-container.sh build         # compile the solution
bash tools/ide/linux/run-in-container.sh publish       # a self-contained linux-x64 app
bash tools/ide/linux/run-in-container.sh exit-state test-stories/orchard    # launch it under Xvfb
```

To release:

```bash
bash tools/ide/release-avalonia-linux.sh               # package, launch the packed app, collect
```

The container cannot execute the AppImage file itself, only its payload. The
file is run by hand in an x86_64 guest under QEMU; see "Release" below.

### Chord Ava for Windows

Built, packed, signed and run on the Windows PC, never cross-compiled (ADR-341
D7), in Git Bash. Needs the .NET SDK, Node and pnpm, `vpk` 1.2.0
(`dotnet tool install -g vpk --version 1.2.0`), and Windows Sandbox turned on
for the clean-machine run. The head is the same codebase as macOS and Linux.

```bash
./repokit build
node tools/ide/editor-bridge/build.mjs                 # the editor's lexer service
dotnet build tools/ide/PaneHost.sln
dotnet run --project tools/ide/PaneHost/PaneHost.csproj
```

To release, with the `.azure/` folder in the checkout and its sign-in saved
for the Windows user (see "Release" below):

```bash
bash tools/ide/package-avalonia-windows.sh             # a signed Setup.exe, its packed bytes proven
bash tools/ide/windows/run-clean.sh <Setup.exe> --release <folder>   # install and run in Windows Sandbox, judge, write the hand-off folder
```

### After any release build

Each driver hands its files to `release-collect.sh`, which keeps one folder per
version and rewrites its `CHECKSUMS.txt`. A macOS run and a Linux run for one
version can happen on different days in either order. Publishing that folder is
`website/deploy-remote.sh --downloads <the folder's downloads/>`, which also
deploys the site.

### Not a head

`tools/vscode-ext/` is a VS Code extension (syntax, snippets and tooling), a
separate program from Chord Ava. `npm run build` in that folder bundles it
into `out/extension.js`, and `npm run package` runs `vsce package`.

## Identity and versions

Read from `project.yml`, which is the source of truth:

- The Swift head's product name is Chord Writer, and its bundle id is
  `net.sharpee.chord-writer`.
- Deployment target and `LSMinimumSystemVersion`: macOS 12.0. `package.sh`
  refuses a bundle whose declared floor differs from its binary's.
- The app has its own version line (ADR-279 D1):
  `CFBundleShortVersionString` and `CFBundleVersion` in `project.yml`. The
  platform and Chord versions are shown beside it, not folded into it.
- The Avalonia package takes its version from the same `project.yml` line and
  ships as "Chord Ava" (`net.sharpee.chord-ava`, set in `package-avalonia.sh`;
  David's ruling on #480, 2026-11-30), so it sits beside the Swift app until
  that app retires.

## The bundled toolchain

A packaged app carries the exact toolchain it was built against (ADR-279 D4):
a vendored Node runtime plus the sealed `@sharpee/devkit` closure, at
`Contents/Resources/toolchain`. `vendor-toolchain.sh` assembles it from the
workspace's own `packages/*/dist`, so **`./repokit build` comes first**: a
stale `dist` vendors without complaint.

The macOS head resolves `sharpee` in three tiers
(`SharpeeIDE/Compose/ComposeRunner.swift`, `resolveSharpee`):

1. the workspace's own `./sharpee` shim, when the story is inside this repository;
2. the first `sharpee` on the login-shell PATH;
3. the toolchain bundled in the app.

A development build does not vendor a toolchain unless
`SHARPEE_VENDOR_TOOLCHAIN=1` is set for `xcodebuild`. The Avalonia head reads
its toolchain from `SHARPEE_IDE_TOOLCHAIN` in a checkout and from the bundle
when packaged (`PaneHost/Hosting/RepoPaths.cs`).

## Requirements

- macOS, with Xcode and [XcodeGen](https://github.com/yonaskolb/XcodeGen)
  (`brew install xcodegen`) for the macOS head.
- The .NET 10 SDK for the Avalonia head, and `vpk` (Velopack) to package it.
  `package-avalonia.sh` looks for `vpk` at `~/.dotnet/tools/vpk`.
- For the Windows file: a Windows 11 PC with Git Bash, `vpk` on PATH, and
  Windows Sandbox turned on.
- Node and pnpm, with the workspace built (`./repokit build`).

## Build and run

macOS head:

```bash
xcodegen generate --spec tools/ide/project.yml
open tools/ide/SharpeeIDE.xcodeproj      # then ⌘R
```

`SharpeeIDE.xcodeproj` is generated and gitignored; edit `project.yml` and
regenerate. Every build runs four pre-build scripts that rewrite derived
bundles in place (`build-docs-tab.sh`, `vendor-play-themes.sh`,
`build-testing-surface.sh`, `vendor-story-templates.sh`). Those bundles are
committed, so a build can leave a diff; commit what it produces.

Since 2026-12-05 the first three write into `PaneHost/Resources/`, Chord Ava's
own folder, and the app-icon images live there too. `project.yml` still names
`docs-tab`, `testing-surface` and `play-themes` as folder resources of the
macOS head, so the retired macOS head no longer builds from this checkout
(issue 896). Only `vendor-story-templates.sh` still writes into the macOS
head's own resources folder.

Avalonia head:

```bash
dotnet build tools/ide/PaneHost.sln
dotnet run --project tools/ide/PaneHost/PaneHost.csproj
```

## Layout

| Path | Purpose |
|---|---|
| `project.yml` | XcodeGen spec for the macOS head: targets, versions, pre-build scripts |
| `SharpeeIDE/` | macOS head sources |
| `SharpeeIDE/Editor/` | Editor pane, `ChordLexer.swift`, `SyntaxHighlighter.swift` |
| `SharpeeIDE/Compose/` | `compose --json` runner and scheduler, Problems, tree state, `ChordVersionCheck.swift` (the pin) |
| `SharpeeIDE/Build/`, `Play/`, `Test/`, `TestingSurface/`, `Publish/` | Build, Play, the test runner, the Testing tab's surface, Publish |
| `SharpeeIDE/Docs/`, `World/`, `Project/`, `Launch/`, `Workspace/`, `Updates/` | Documentation tab, World tab, project pane, launch flow, story detection and headers, Sparkle updates |
| `SharpeeIDE/Generated/` | `SharpeeProtocol.swift`, generated; never edited by hand |
| `SharpeeIDE/` `Resources` folder | What the retired head keeps: its asset catalog's two `Contents.json` files and its `story-templates` mirror |
| `PaneHost/Resources/` | Chord Ava's product assets, committed: the derived bundles `docs-tab`, `testing-surface` and `play-themes`, and `app-icon` (the ten icon images, and `chord-ava.ico`, the Windows icon that `make-windows-icon.py` writes from five of them on the Mac) |
| `SharpeeIDETests/` | macOS head test suite |
| `PaneHost/` | Avalonia head: `Shell/`, `Hosting/`, `Editor/`, `Theme/`, and `Generated/SharpeeProtocol.cs` |
| `PaneHost.Tests/` | Avalonia head test suite (xunit) |
| `editor-bridge/` | The Avalonia editor's two Node services over the Chord compiler: `build.mjs` bundles `packages/chord/src` into `dist/lexer-server.js` (the lexer, for colouring) and `dist/completion-server.js` (where a phrase name may stand, ADR-415 D8); both gitignored. Its tests start the real service process |
| `web/docs-tab/`, `web/testing-surface/` | Sources and tests for the two web panes both heads host |
| `vendor/node/` | The vendored Node tarballs and their checksums |
| `vendor-toolchain.sh`, `toolchain-realpath-test.sh` | Assemble the bundled toolchain; prove it builds a story with nothing else installed |
| `package.sh`, `release-all.sh`, `dmg/`, `sparkle/` | macOS head packaging, the two-slice release driver, DMG assembly, Sparkle payloads |
| `package-avalonia.sh`, `build-relocated-app.sh`, `patch-apphost.py`, `presign-payload.sh` | Avalonia head packaging |
| `notary-submit.py` | Notarization through the Notary REST API, without `notarytool` |
| `test-fixtures/` | Frozen story fixtures for the test suites |
| `release/`, `release-avalonia/`, `DerivedData/` | Build and release output, gitignored |

## Generated protocol types

The wire types both heads decode are generated from the TypeScript contract
(ADR-352), never hand-mirrored:

```bash
./repokit protocol           # regenerate SharpeeIDE/Generated and PaneHost/Generated
./repokit protocol --check   # fail if either is stale
```

## Conformance obligations

Three things are duplicated on purpose and must move together.

- **The lexer golden.** `packages/chord/tests/fixtures/lexer-golden/` holds a
  corpus and its token streams. The TypeScript lexer is enforced against it by
  `packages/chord/tests/lexer-golden.test.ts`, and the Swift port by
  `ChordLexerGoldenTests` (ADR-258 D7). A lexer change regenerates the golden
  (`pnpm --filter '@sharpee/chord' golden:lexer`) and updates
  `ChordLexer.swift`. New syntax needs a corpus file that exercises it, or the
  golden proves nothing about it. The Avalonia editor does not port the lexer;
  it runs the real one through `editor-bridge`.
- **The twin keyword sets.** `SharpeeIDE/Editor/SyntaxHighlighter.swift` and
  `PaneHost/Editor/ChordColorizer.cs` each hold the keyword and property word
  lists. `PaneHost.Tests/ChordColorizerTests.cs` reads the Swift file from the
  checkout and fails when the two differ, so a new word goes into both in one
  commit.
- **The pin and the docs bundle.** `supportedLanguageVersion` in
  `ChordVersionCheck.swift` is the Chord language version the macOS head's
  language surfaces were written against; the app warns at launch when the
  installed toolchain speaks a newer one. `ChordVersionCheckTests` compares the
  pin with the workspace CLI, and `DocsTabRealPathTests` compares it with
  `chordLanguageVersion` in `Resources/docs-tab/docs-index.json`. The pin and a
  rebuilt docs tab therefore move in the same commit, after the golden covers
  the new surface.

## Tests

No suite here runs in CI; each is a local gate.

```bash
# macOS head. Opens the app on the desktop for about a minute, no clicks needed.
xcodebuild test -project tools/ide/SharpeeIDE.xcodeproj -scheme SharpeeIDE \
  -destination platform=macOS -derivedDataPath tools/ide/DerivedData

# Avalonia head. The capability tests need a vendored toolchain and a story
# folder in Documents, and fail by name when the variables are unset.
# The route and story-index tests read branch-stories/fernhill/dist/, which is
# gitignored build output: on a fresh clone, build it first with the staged
# toolchain's `sharpee build fernhill.story` (sharpee.cmd on Windows) from
# branch-stories/fernhill. `./repokit build fernhill --browser` writes elsewhere.
SHARPEE_IDE_TOOLCHAIN=<resources-dir>/toolchain \
SHARPEE_IDE_CAPABILITY_FIXTURE=<story folder in Documents> \
SHARPEE_IDE_CAPABILITY_STORY=<that folder's .story file> \
  dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj

# Web panes
npx vitest run --root tools/ide/web/docs-tab
npx vitest run --root tools/ide/web/testing-surface

# The editor bridge: builds the bundle and starts the real completion service
npx vitest run --root tools/ide/editor-bridge
npx tsc --noEmit -p tools/ide/editor-bridge/tsconfig.json

# The lexer golden, TypeScript side
pnpm --filter '@sharpee/chord' test:ci lexer-golden

# Packaging
bash tools/ide/vendor-toolchain.sh <resources-dir> --arch arm64
bash tools/ide/toolchain-realpath-test.sh <toolchain-dir | resources-dir | .app>
# The real-path test's own refusals. On Windows (Git Bash) it runs the win32
# fixture whose node.exe is missing; elsewhere it checks that fixture is refused.
bash tools/ide/toolchain-realpath-test-test.sh
bash tools/ide/dmg/dmg-layout-test.sh
bash tools/ide/sparkle/update-realpath-test.sh <stapled-app>

# The Avalonia head's release scripts, against scratch folders. None touches a
# real release folder or build output, and none starts a container. The two
# Linux suites run their script with stand-ins for the build steps, so they
# prove its order, refusals and staging, not that an AppImage builds.
bash tools/ide/release-collect-test.sh
bash tools/ide/package-avalonia-linux-test.sh
bash tools/ide/release-avalonia-linux-test.sh
# Needs the Docker engine, both images and a Linux toolchain at the default path.
bash tools/ide/linux/run-in-container-test.sh

# The Windows release scripts, on Windows under Git Bash, against scratch
# folders. Stand-ins take the place of the build steps, of vpk and of the
# sandbox, so nothing is signed, no Azure call is made and no installer runs.
bash tools/ide/package-avalonia-windows-test.sh
bash tools/ide/windows/run-clean-test.sh

# The Windows collection driver, on the Mac, against scratch folders. The
# driver, release-collect.sh and the real-page judge are the real files; the
# hand-off folders are made by hand, so no installer runs.
bash tools/ide/release-avalonia-windows-test.sh
```

`vendor-toolchain.sh` signs the vendored binaries with the Developer ID
certificate, so it needs that identity in the keychain.

## Release

Releasing is local and needs David's Apple credentials: the Developer ID
Application certificate (team RSNGKW5LNH), a notary credential, and the Sparkle
EdDSA key. Nothing here runs in CI.

Both package scripts end by proving the toolchain they bundled. The bundled
`sharpee --version` must read the workspace's own
`Sharpee <packages/devkit version> · Chord <CHORD_LANGUAGE_VERSION>`, and
`toolchain-realpath-test.sh` must scaffold and build a story with it in a
scrubbed environment outside the repository. Either failure stops the script.

**macOS head.** Set the version in `project.yml` and `chordWriter` in
`website/src/lib/versions.json`, commit, then:

```bash
bash tools/ide/release-all.sh        # both slices; drives package.sh per slice
bash tools/ide/package.sh --arch arm64 --no-notarize   # rehearsal: signs, submits nothing
```

`package.sh` runs the platform build, archives, vendors and signs inside out,
proves the toolchain, notarizes and staples the app, builds and notarizes the
DMG, and writes the Sparkle payload. It never waits on Apple: it records the
submission id under `release/<arch>/` and resumes on the next run.
`release-all.sh` polls and re-runs it, then collects everything under
`release/<version>/` with `UPLOAD.md` and `CHECKSUMS.txt`. The files are
uploaded to sharpee.net by hand (zips before appcasts), and the website deploy
serves them. Each architecture has its own Sparkle feed (ADR-279 A3).

**Avalonia head.**

```bash
bash tools/ide/package-avalonia.sh --arch arm64
```

It publishes `PaneHost`, vendors the toolchain, builds the editor bridge from
the workspace's Chord sources, relocates the bundle, signs, packs with `vpk`
and proves the toolchain. Output lands in `release-avalonia/<arch>/`.
Notarization is a separate step through `notary-submit.py`. `--no-sign`
produces a bundle for rehearsal only: it cannot be shipped. It is ad-hoc signed
after relocation, with no certificate, because patching the AppHost breaks the
signature `dotnet publish` gave it, and Apple silicon will not launch arm64 code
whose signature does not match (#702). No update feed exists for this head.
It also rebuilds the Documentation tab bundle and stops when that bundle was not
built in the same run for the workspace's Chord version (#880).
It stages the bundled fonts' licence texts as plain files in
`Contents/Resources/font-licences/` (`stage-font-licences.sh`, #909) and stops
when the packed bundle does not hold them; the Linux packager stages the same
folder beside the app.
`release-avalonia.sh` drives it for both architectures, notarizes, builds the
disk images and hands them to `release-collect.sh`.

**Avalonia head, Linux x86_64.** Built from the Mac, in a container. Unsigned
(the SHA-256 is published beside it); `linux-arm64` is out of scope.

```bash
bash tools/ide/linux/run-in-container.sh image   # once: the build and runtime images
bash tools/ide/release-avalonia-linux.sh         # package, launch, collect
bash tools/ide/package-avalonia-linux.sh         # the package alone
```

`package-avalonia-linux.sh` builds the editor bridge and the Documentation tab,
assembles the Linux toolchain, publishes in the container, stages the product
assets and a `chord-ava.bundle` marker beside the app, packs an AppImage with
`vpk`, and proves the toolchain inside it. `release-avalonia-linux.sh` then
launches the packed app in an image that holds no SDK, no Node and no checkout,
and collects the AppImage only if that launch completes. It needs the Docker
engine running, `node` on the host, and a current `./repokit build`.

Two limits of the container, so a green run is not over-read: it cannot execute
the AppImage file itself (only its payload), and it is an emulated x86_64. The
file itself is run in an x86_64 guest under QEMU on the Mac (the Linux download
plan's D-5; the guest is machine-local, and the plan's findings, section 10,
give the commands that make it and the run). That is a separate, manual step,
and it is still not real hardware. The per-distribution results that
the download page's requirement line comes from are printed by
`run-in-container.sh packaged-distributions <story-folder>`.

**Avalonia head, Windows x64.** Built on the Windows PC under Git Bash, and
signed through Azure Trusted Signing (the Windows plan's D-5). `win-arm64` is
out of scope, and there is no update feed.

```bash
bash tools/ide/package-avalonia-windows.sh
bash tools/ide/windows/run-clean.sh tools/ide/release-avalonia/windows-x86_64/ChordAva-<version>-x86_64-Setup.exe \
  --release <an empty folder>
```

`package-avalonia-windows.sh` builds the editor bridge and the Documentation
tab, assembles the win32 toolchain, publishes `win-x64`, stages the product
assets and a `chord-ava.bundle` marker beside the app, and packs with
`vpk pack --azureTrustedSignFile`, which signs the payload's executables and
libraries and then Setup.exe with the signtool and Azure library `vpk` carries.
It then unpacks what it packed and proves it: the marker, the font licences, no
link, the toolchain's version line, a story built by the packed toolchain, and
a signature Windows reads as Valid on Setup.exe and on the packed
`PaneHost.exe`. There is no unsigned mode.

The signing sign-in never enters the repository. The checkout's `.azure/`
folder, which git ignores whole and David carries between machines, holds the
runbook, the metadata file the pack reads, and a script that saves the three
`AZURE_*` values for the Windows user. The packager reads those saved values
at run time, gives them to the `vpk` command alone and prints none of them. It
reads the user's saved values and not the terminal's, because a terminal opened
before the last secret rotation still holds the old secret.

`windows/run-clean.sh` stages the Setup.exe into Windows Sandbox, which has no
Git Bash, .NET SDK, Node or checkout. `windows/run-installed.ps1` installs it
there, records how that machine reads both signatures, and runs the installed
app's exit-state run on a story; back on the PC the same judge macOS and Linux
use (`check-real-pages.sh --log`) reads the log. Windows runs one sandbox at a
time, and the script leaves its sandbox open: close it from its window before
the next run, not by ending its processes.

**The Windows hand-off.** The Mac publishes, so the proven file crosses to it.
The order is fixed: commit and push, pack at that commit with no tracked file
changed, then run with `--release <folder>`. Once the judge has passed, and
only then, the script writes the folder: the Setup.exe, `result/` (the shell
log, the toolchain line, the machine's facts, the signature status, and the
commit), and `SHA256SUMS` over every file. It refuses a folder with anything
in it, a tree with changed tracked files, and a commit that is not on
`origin/main`. David carries the folder to the Mac, where one command collects
it:

```bash
bash tools/ide/release-avalonia-windows.sh <the hand-off folder>
```

That driver builds and signs nothing. It hands the Setup.exe to
`release-collect.sh --kind exe` only when every file in the folder is named in
`SHA256SUMS` and matches its line, the clean machine's record is of that
Setup.exe, both signatures read Valid and timestamped, the installed
toolchain's version line is the workspace's, and the log passes
`check-real-pages.sh --log` again on the Mac. A refusal leaves the release
folder as it was. The macOS and Linux files for the same version are built on
the Mac at the commit `result/commit.txt` names.

**One release folder.** Every driver hands its finished artifacts to
`release-collect.sh <version> --kind <extension> <artifact>...`, which adds or replaces them under
`release-avalonia/<version>/downloads/` and rewrites `CHECKSUMS.txt` over every
file there. No driver deletes that folder, so a macOS run and a Linux run for
one version can happen on different days in either order.

## Decision records

ADR-258 (the Chord authoring environment), ADR-279 (packaging, the bundled
toolchain, Sparkle), ADR-341 (Windows), ADR-351 (host shape), ADR-352
(generated protocol types), ADR-412 (the Windows release, made by hand on the
PC with no update feed). They record decisions as made; read the code for
what is true now.
