# PaneHost — the Avalonia desktop head

Chord Ava, the desktop app for Chord stories: one codebase for Windows, macOS and Linux,
natively rendered by Avalonia's own Skia renderer. It lives beside `SharpeeIDE/`, the Swift
head it replaced (retired on 2026-12-04 and kept as reference), and hosts the three web panes
under `tools/ide/web/`.

Ported into the repository 2026-09-16 from the evaluation spike at
`/Users/david/repos/spikes/avalonia-ide/pane/`, with no capability added beyond what that
spike proved. The shape ruling is ADR-351 D2; the plan is
`docs/work/chord-writer-avalonia-production/plan.md`.

## Pinned versions

These are the versions Phases 7 and 8 of the evaluation validated on Windows and Linux.
Changing one is a decision, not an upgrade chore.

| | Version |
| --- | --- |
| .NET SDK | 10.0.300 |
| .NET runtime the packaged app carries | 10.0.16 |
| Avalonia | 12.1.2 |
| `Avalonia.Controls.WebView` | 12.1.0 |
| `Avalonia.AvaloniaEdit` | 12.0.0 |
| `vpk` (Velopack) | 1.2.0 |

The runtime has its own row because the SDK no longer decides it. `PaneHost.csproj` sets
`RuntimeFrameworkVersion` to 10.0.16 for self-contained publishes, which is how all three
packagers publish, so the macOS, Windows and Linux apps carry the same runtime whichever
SDK built them. A build or test run from a checkout is not self-contained and uses the
runtime installed on the machine. The SDK row stays 10.0.300.

The app needs 10.0.15 or later to start on Fedora 45, which ships only OpenSSL 4: earlier
.NET 10 runtimes cannot load it, and the app stopped there with "No usable version of libssl
was found". Each packager runs `tools/ide/check-runtime-pin.sh` on its publish and stops
when the publish carries any other runtime than the one this table names.

## The build gate is local, and deliberately so

This project is **not** built by `./repokit`, `tsf` or `turbo`, and **not** wired into CI.
Per CLAUDE.md, the publishing workflow is the one CI exception this project makes; everything
else is a local guard or a documented manual step. So the gate is two commands you run:

```bash
export DOTNET_ROOT=/opt/homebrew/Cellar/dotnet/10.0.300/libexec   # vpk and dotnet both need this
dotnet build tools/ide/PaneHost.sln
dotnet test  tools/ide/PaneHost.Tests/PaneHost.Tests.csproj
```

The generated protocol types below ride a **third** gate, which is not local to this project:
`repokit protocol --check`, run by `repokit verify`.

`DOTNET_ROOT` is **not** set in a fresh shell on this machine. Without it, `dotnet` fails with
`You must install .NET to run this application` — a misleading error, since .NET 10.0.300 is
installed at `/opt/homebrew/bin/dotnet`.

## The editor's lexer bridge

The editor colours Chord by running the **real compiler lexer** (`packages/chord/src/lexer.ts`)
as a Node service over NDJSON — there is no C# port of the grammar, which is what ADR-341 D4
was reaching for. Build it before running the editor:

```bash
node tools/ide/editor-bridge/build.mjs     # → editor-bridge/dist/lexer-server.js, completion-server.js
```

The same build writes the completion service (ADR-415 D8): the whole compiler behind one
request, "may a phrase name stand at this caret, and which names". `ChordCompletionService`
starts it, as `ChordLexerService` starts the lexer. The window starts one when its first
story opens and asks it as the author types: where it says a phrase name may stand, a list of
the story's phrase names opens under the caret, with "Write new text" at its foot
(`Shell/ShellWindow.PhraseTypeAhead.cs`). Without the bundle no list opens and editing goes on.

It bundles from `packages/chord/src` **from source**, the way the testing surface does, so a
grammar change reaches the editor on the next bridge build with nothing to keep in sync.

## Machine-local dependencies

No source file names a developer's home directory. Paths resolve through
`PaneHost/Hosting/RepoPaths.cs`, which finds the repository root by walking up for
`pnpm-workspace.yaml`. Four dependencies cannot live in the repository and are named by
environment variable instead:

| Variable | What it points at | Required by |
| --- | --- | --- |
| `SHARPEE_IDE_TOOLCHAIN` | a `toolchain/` directory as `vendor-toolchain.sh` produces (~175 MB) | the capability tests; the editor falls back to PATH `node` |
| `SHARPEE_IDE_CAPABILITY_FIXTURE` | a dedicated Documents story folder — **never a real story**, the tests write into it | the capability tests |
| `SHARPEE_IDE_CAPABILITY_STORY` | that fixture's `.story` file | the capability tests |
| `SHARPEE_IDE_WORLD_INDEX` | a world-index JSON for the map surface | optional — the map draws empty and logs why |

Three more are overrides rather than requirements: `SHARPEE_REPO` (skip root discovery),
`SHARPEE_IDE_DEV_OUT` (where probe logs land; defaults to
`~/Library/Caches/net.sharpee.panehost/dev`, or on Linux to the XDG cache,
`$XDG_CACHE_HOME/net.sharpee.panehost/dev` with `~/.cache` when that is unset; never inside
the repository), and `SHARPEE_IDE_EDITOR_BRIDGE_PREBUILT=1`, which tells the tests the
editor bridge was built for them (see "Linux" below).

**The capability tests fail loudly when a variable is unset — they do not skip.** A skipped
real-path test reports green without exercising anything, which is the GH #435 pattern. Rule
13a applies here in full: these drive the real vendored `sharpee` shim, the real vendored
`node`, a real Documents folder and real processes, with nothing stubbed.

### Staging them on a fresh machine

The toolchain comes from the vendoring script; point the variable at the `toolchain/`
directory it reports, not at the staging root you passed it:

```bash
bash tools/ide/vendor-toolchain.sh ~/Library/Caches/net.sharpee.panehost/stage
export SHARPEE_IDE_TOOLCHAIN=~/Library/Caches/net.sharpee.panehost/stage/toolchain
```

`LanguageTabRealPathTests` also needs a Sharpee too old for the Language tab. The first run
installs the published `@sharpee/devkit@5.8.3` from npm (52 MB) into `older-sharpee-5.8.3/`
beside the staging root, and later runs use it from there, so only the first needs the network.

The fixture is a story you write once, in a Documents folder of its own. Make it trivial and
make it obviously not a sample — the tests write files beside it. Two forms that appear in
older stories no longer compile, and both fail the compose assertion rather than the parse:
the inline `story "Title" by "Author"` header was removed (use the fielded form), and
`create the player` was removed (name a `playable` character and assign the role in a
`before the game starts` block).

```
story
  title: Capability Fixture
  authors:
    Sharpee
  id: pane-host-capability-fixture
  story-version: 1.0.0
  description: Trivial by design — the host's capability tests compose it and write beside it.

create the Fixture Room
  a room

  A bare room with nothing in it but the fact that it loaded.

create Fixture
  a person
  playable
  starts in the Fixture Room

before the game starts
  change the player to Fixture
end before
```

Verify it before running the suite; the test asserts exactly this much — exit 0, one line of
stdout, `schemaVersion` 2, no diagnostics, and a non-blank `ir.meta.title`:

```bash
"$SHARPEE_IDE_TOOLCHAIN/bin/sharpee" compose "$SHARPEE_IDE_CAPABILITY_STORY" --json
```

## The real pages

The headless tests have no web engine, so nothing in `dotnet test` runs a real page. One
script does: it runs the checkout build's `--app-exit-state` on a scratch copy of a test
story and passes only when the log shows all of these (ADR-411 D12; AC-3, AC-4, AC-6;
ADR-415 criteria 21, 22, 24):

- **The game error.** The Play page itself throws, and one error is listed in the Game
  errors tab with the report group open on it.
- **The Tests tab and the Test run log.** The Testing page shows its Lines and Cards tabs
  and no run column; a line other than the first is picked in Lines and its cards show
  under a Cards title naming it; a run started from the report group's strip with Play
  selected finishes with Play still selected; and the Test run log's own page draws that
  run's verdict, in the strip's words, over a row per line.
- **A phrase renamed, with its test claims.** A phrase that a test card claims was emitted
  is renamed with nothing saved, and the Testing page renames the claim on disk before it
  answers; with a card recorded through the page after the rename, one undo puts the
  editor and the claim back and leaves that card alone; and a name the compiler refuses
  leaves everything as it was, with the compiler's message in the grid. The script plants
  the `emitted` claim in its copy of the orchard story, whose own tree has none.

```bash
bash tools/ide/check-real-pages.sh                    # test-stories/orchard; the app window opens
bash tools/ide/check-real-pages.sh --log <shell-log>  # judge a log a run already wrote
bash tools/ide/check-real-pages-test.sh               # the judge's own tests; no app is launched
```

It needs `DOTNET_ROOT` and `SHARPEE_IDE_TOOLCHAIN` set, and it is a local gate: it opens a
window, so it is not part of `dotnet test`. The container's `exit-state` (below) calls the
`--log` form on its own run, so the Mac and Linux are judged by the same lines.

The story needs a test tree of at least two lines, because picking a line other than the
first is part of what is judged. `test-stories/orchard` has four; `test-stories/scullery`
has one, and a run on it fails the judge by design.

## Linux

Linux x86_64 is built, tested and launched in a container on the Mac, through one script.
`linux-arm64` is out of scope. The image carries the pins above and no Node, so every
`node` a run uses is the vendored toolchain's.

```bash
bash tools/ide/vendor-toolchain.sh ~/Library/Caches/net.sharpee.panehost/linux/stage --target linux --arch x86_64
bash tools/ide/linux/run-in-container.sh image       # once, and after a Dockerfile change
bash tools/ide/linux/run-in-container.sh test        # PaneHost.Tests on Linux
bash tools/ide/linux/run-in-container.sh publish     # self-contained linux-x64
bash tools/ide/linux/run-in-container.sh exit-state test-stories/orchard
```

`test` needs the same two capability-fixture variables as the Mac run; it copies the fixture
and never writes to yours. What is different about a Linux run, each with its reason in
`docs/work/chord-ava-linux-download/findings.md`:

- **The checkout is mounted read-only**, and build output goes outside it. So the editor
  bridge is built on the host first and the tests are told so
  (`SHARPEE_IDE_EDITOR_BRIDGE_PREBUILT=1`).
- **The test collections run in series.** With xUnit's default parallel collections the
  suite stalls in the emulated container. It does not stall on native arm64 Linux, and it
  has not been run on real x86_64 hardware.
- **An AppImage file cannot be executed in the container**, only its extracted payload:
  the emulator's binfmt rule does not match the AppImage marker in the file's header.
  The file itself is run in an x86_64 guest under QEMU (a Lima instance on the Mac,
  machine-local; findings section 10 gives the commands that make it).

The release command and its prerequisites are in `tools/ide/README.md`:
`bash tools/ide/release-avalonia-linux.sh`.

What the head does differently on Linux, each decided in one place and pinned in
`PaneHost.Tests/LinuxHostTests.cs`, `PaneShimRouteTests.cs` and `ChildExitSignalTests.cs`:

| | Linux | Where |
| --- | --- | --- |
| Pane messages | through `webkit.messageHandlers.postAvWebViewMessage`, the handler Avalonia's WebKitGTK backend names | `Hosting/PaneServer.cs` (the shim) |
| Installed app | recognized by a `chord-ava.bundle` file beside the executable | `Hosting/RepoPaths.cs` |
| Menu | the Windows shape: bar in the window, Ctrl shortcuts | `Shell/MenuShape.cs` |
| Fixed-pitch text | DejaVu Sans Mono, Liberation Mono or Noto Sans Mono, by name | `Shell/FontPreference.cs` |
| Reveal a file | the FileManager1 session-bus call; `xdg-open` on the folder only when the bus refuses it at once, never because the file manager is slow | `Shell/FileReveal.cs` |
| Default author | the password database's full name (`getent passwd`) | `Shell/StoryScaffold.cs` |
| Child process exits | .NET is told by the app itself whenever another library holds the SIGCHLD handler: GLib older than 2.74 takes it under WebKitGTK, and every toolchain call then waited for ever (GH #885) | `Hosting/ChildExitSignal.cs`, started first in `Program.cs` |

## Generated protocol types

`Generated/SharpeeProtocol.cs` is **generated, never edited** (ADR-341 D5). It is emitted by
`repokit protocol` from the TypeScript wire contract in `@sharpee/ide-protocol` plus the IDE's
declared Story IR projection, and the Swift shell's copy is emitted from the same model in the
same run — one definition, two targets, so the two shells cannot drift from each other or from
the platform.

```bash
node tools/repokit/dist/cli.js protocol           # regenerate both targets
node tools/repokit/dist/cli.js protocol --check   # the freshness gate; `repokit verify` runs it
```

Two things belong elsewhere, deliberately. Schema-version gates and reading conveniences go in
hand-written code beside the generated file, so the wire half regenerates without touching a
call site. And the C# emission **flattens** nesting the Swift emission keeps
(`ComposeStoryIRMeta`, not `ComposeStoryIR.Meta`), because C# forbids a nested type and a
property sharing a name and most of these shapes are named after the property that carries them.

## Research's noun list holds the analyzer's candidates, not the macOS head's

World is two tabs, Map and Research (ADR-411 D7). Research lists eight questions about the
story, each answered from the last build, and a click opens the list behind one
(`Shell/WorldResearch.cs`, `Shell/WorldResearchView.cs`). Both tabs read one typed document:
`Shell/WorldIndexDocument.cs` decodes `sharpee world-index`'s output into the generated
`PaneHost.Protocol.WorldIndexDocument`, and nothing reads it as untyped JSON.

The candidate list behind questions 3 and 4 (`Shell/WorldIncompleteView.cs`, once the
Incomplete tab) shows the `sharpee world-index` document's findings exactly as the analyzer
wrote them, so its class counts are the document's `.incomplete.counts`. The macOS head goes on to re-head every passage with
Apple's `NLTagger` (`SharpeeIDE/World/WorldProseChunker.swift`) and unions what that adds.
There is no cross-platform NLTagger, and by David's ruling (d) on question 3 (2026-11-29)
that pass is not ported. The document's English extractor already carries a portable
part-of-speech tagger (ADR-407).

For the same story, the macOS head therefore lists more candidates: 97 more on fernhill
(373 here against 470) and 11 more on lodge (35 against 46), almost all of them no-object
rows. The measurement is in `docs/work/avalonia-feature-complete/parity.md`. The role
bands, card fixes, dismissals (`<story>.world-ignore.json`, the same bytes the macOS head
writes) and the "finished?" check do not depend on the tagger, and are ported whole.

## What is not here yet

- Everything from the plan's Phase 3 onward: the Windows and Linux toolchain assets, the
  per-platform pane door as a contract module, the macOS relocation recipe in real release
  tooling, and shell parity with the Swift app.
