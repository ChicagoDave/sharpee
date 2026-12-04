# Chord Ava on Linux x86_64: what was measured

Phase 1 of `plan-20261202-chord-ava-linux-download.md`. Every item is a command that was run and what it printed, on 2026-12-02 (session b861ec), on `main` at `4b0e1675e` plus this phase's uncommitted files. The machine is an Apple silicon Mac with Docker Desktop 29.6.1 (server arm64, 18 CPUs, 8.3 GB). The image is `chord-ava-linux-build:1`, built from `tools/ide/linux/Dockerfile` for `linux/amd64`. The Linux toolchain was assembled on the Mac with `bash tools/ide/vendor-toolchain.sh ~/Library/Caches/net.sharpee.panehost/linux/stage --target linux --arch x86_64` → "vendor-toolchain: OK (linux/x86_64) — 207M".

Nothing here was retried to make it pass. A red result is recorded as red.

## Summary

| # | Question | Answer |
| --- | --- | --- |
| 1 | Which emulation, and does the SDK work under it? | Rosetta. `dotnet build` of the solution: 0 warnings, 0 errors, 3 min 16 s. |
| 2 | Does the bundled x64 Node build a story with no `node` on PATH? | Yes. `toolchain-realpath-test.sh` → PASS. |
| 3 | PaneHost.Tests on Linux | Run in series: 715 total, 700 passing, 15 failures. Run with xUnit's default parallel collections: the suite stalls and never finishes. |
| 4 | Does the head start, and do the panes talk to it? | It starts and drives its authoring loop as far as the test run. The panes load, but no message from a pane reaches the host: the shim's route is `missing`. |
| 5 | What does the Linux pack emit? | `ChordAva.AppImage` (50,178,552 bytes for the bare publish) in 1.7 s, plus a `.nupkg` and three feed files. The AppImage file cannot be executed in this container. |
| 6 | Which test-only web engine switches are needed? | None. |

## 1. The emulation, and the SDK under it

x86_64 containers on this Mac run under **Rosetta**, not QEMU.

- `docker run --rm --platform linux/amd64 ubuntu:24.04 sh -c "uname -m; grep -m1 'model name' /proc/cpuinfo"` → `x86_64`, `model name : VirtualApple @ 2.50GHz`.
- In a privileged arm64 container, `cat /proc/sys/fs/binfmt_misc/rosetta` → `enabled`, `interpreter /run/rosetta/rosetta`, `flags: POCF`.

The image holds what the plan named, and no Node:

- `bash tools/ide/linux/run-in-container.sh image` → `architecture: x86_64`, `dotnet: 10.0.300`, `Velopack CLI 1.2.0, for distributing applications.`, `node: none on PATH`.
- `dpkg-query` in the image → `libwebkit2gtk-4.1-0 2.52.6-0ubuntu0.24.04.2`, `libgtk-3-0t64 3.24.41-4ubuntu1.3`, `squashfs-tools 1:4.6.1-1build1`, `zstd 1.5.5+dfsg2-2build1.1`, `xvfb 2:21.1.12-1ubuntu1.9`. The image is 2.75 GB. WebKitGTK is the same 2.52.6 the evaluation ran on.

The solution builds from a read-only checkout:

- `dotnet build /src/tools/ide/PaneHost.sln --artifacts-path /out/artifacts` in the container, with the repository mounted `:ro` → `PaneHost -> /out/artifacts/bin/PaneHost/debug/PaneHost.dll`, `PaneHost.Tests -> …/PaneHost.Tests.dll`, `Build succeeded.`, `0 Warning(s)`, `0 Error(s)`, `Time Elapsed 00:03:15.89`. `dotnet --info` there reports `OS Name: ubuntu`, `OS Version: 24.04`, `RID: linux-x64`.

`--artifacts-path` is what makes the read-only mount possible: `bin` and `obj` go to the output directory. Because the built assembly is then outside the checkout, every run sets `SHARPEE_REPO=/src` (`RepoPaths` otherwise walks up from the assembly for `pnpm-workspace.yaml`).

## 2. The toolchain's real path on Linux

`bash /src/tools/ide/toolchain-realpath-test.sh /toolchain` in the container, with the toolchain mounted read-only:

```
no node on PATH
ELF 64-bit LSB executable, x86-64, version 1 (GNU/Linux), dynamically
=== Real-path test: /toolchain ===
  ✓ scrubbed environment carries no node/npm/npx/sharpee/pnpm
  ✓ sharpee --version → Sharpee 5.8.0 · Chord 4.3.0
  ✓ sharpee init mystory -y → mystory.story
  ✓ sharpee build → mystory/game.js (1807769 bytes)
  ✓ platform-browser styles resolved from the sealed toolchain
PASS — the bundled toolchain is self-contained (ADR-279 Acceptance 6).
```

This is the Linux real-path test the archived production plan's Phase 3b left owed. The script needed no change to run on Linux.

## 3. PaneHost.Tests on Linux

The three real-path variables pointed at the Linux toolchain and at a copy of the Mac's capability fixture (`~/Documents/Sharpee Capability Fixture`, copied into the output directory; the original is never written to).

**With xUnit's default parallel collections the suite does not finish.** Two runs:

- First run, plain `dotnet test … --no-build`: no output after "A total of 1 test files matched". After nine minutes `docker stats` showed the container at `cpu=0.01%`. The test host (pid 55) held three zombie children: `sleep`, `node`, `node`. Stopped by hand.
- Second run, with `--blame-hang --blame-hang-timeout 120s`: "The specified inactivity time of 2 minutes has elapsed", then "The active test run was aborted. Reason: Test host process crashed". No test had reported.

**One collection at a time, it finishes.** With `parallelizeTestCollections: false` (an `xunit.runner.json` placed in the output directory for the probe, then removed):

```
Total tests: 715
     Passed: 700
     Failed: 15
 Total time: 2.1629 Minutes
```

On the Mac the same suite last ran 715 of 715 in 39 s (2026-12-01).

The 15 failures are three causes:

| Cause | Tests | What it is |
| --- | --- | --- |
| The editor bridge cannot be built in the container | 11: `ChordLexerServiceRealPathTests` (2), `EditorHighlightRouteTests` (4), `ChordColorizerRealPathTests` (4), `EditorStylePassMeasureTests` (1) | Each builds the bridge with the checkout's own esbuild: "editor-bridge build.mjs exited 1: /src/node_modules/.pnpm/esbuild@0.27.2/node_modules/esbuild/lib/main.js:1739". The checkout's `node_modules` holds the Mac's esbuild binary, and the build would also write `editor-bridge/dist/` into a read-only checkout. A harness gap, not a head defect: the bridge is plain JavaScript and the plan builds it on the host. |
| The tests assert the macOS menu on every platform | 3: `SettingsWindowTests.the_app_name_menu_offers_settings_below_about_with_command_comma`, `AboutAndWindowMenuTests.the_app_name_menu_offers_about_chord_ava_where_about_avalonia_was`, `AboutAndWindowMenuTests.the_window_menu_offers_bring_all_to_front_after_minimize_and_zoom` | "Expected: ["About Chord Ava", "-", "Settings…", "-", "Services", …]". Linux gets the Windows menu shape, which has no app-name menu. The Avalonia plan's Windows phase will meet the same three. |
| A test depends on `~/Documents` existing | 1: `StoryLocationMirrorTests.the_default_root_is_documents_itself_with_no_app_owned_folder` | "Expected: "" Actual: "/root/Documents"". The test asks .NET for the documents folder, which answers with an empty string when the folder does not exist, as in a fresh container. The head's own answer, `/root/Documents`, is the sensible one. |

**The stall is the open finding.** Its cause is not known. What is known: it needs parallel collections; the test host is idle, not busy; and it holds child processes that have exited and not been collected. Whether it is Linux or Rosetta is answered below.

**The same suite on native arm64 Linux does not stall.** The same Dockerfile built for `linux/arm64` (a probe image, `chord-ava-linux-build:arm64-probe`), the same checkout, parallel collections left at the default, with a 150-second hang limit:

```
Failed!  - Failed:    76, Passed:   639, Skipped:     0, Total:   715, Duration: 13 s - PaneHost.Tests.dll (net10.0)
```

It finished in 13 seconds. The 76 failures are not a baseline for anything: that container was handed the x86_64 toolchain, whose Node an arm64 userspace cannot start, so every real-toolchain test failed at once (`PublishTabTests.the_real_toolchain_publishes_a_zip…`, `ChordVersionCheckTests.real_toolchain_speaks_exactly_the_supported_chord` and the like), beside the same bridge and menu failures as above.

So the stall follows the emulator and not Linux, with one caveat that keeps this short of proof: the stalled host was holding finished `node` children, and on arm64 those children never started. A run that spawns working Node children in parallel on native Linux has not been made. Real x86_64 hardware (D-5) is where that is settled.

`run-in-container.sh test` therefore runs the collections in series, with a five-minute hang limit, and says so in its own comments.

## 4. The head, launched under Xvfb

A self-contained `linux-x64` publish (224 entries, 106 MB; `PaneHost` is "ELF 64-bit LSB pie executable, x86-64") was launched with:

```
timeout 240 xvfb-run -a /out/publish/PaneHost --app-exit-state /out/stories/scullery/scullery.story
```

on a scratch copy of `test-stories/scullery`, with `SHARPEE_REPO=/src` and `SHARPEE_IDE_TOOLCHAIN=/toolchain`. From its log:

```
[   2.358s] chord version check: toolchain Sharpee 5.8.0 · Chord 4.3.0, app supports Chord 4.3.0 — no warning
[   2.365s]   host: native host — .NET 10.0.8 on Ubuntu 24.04.5 LTS (X64); pid 21
[   2.365s]   toolchain: /toolchain/bin/sharpee (tier: SHARPEE_IDE_TOOLCHAIN)
[   2.365s]   bundled: False
[   2.368s] menu shape: Windows, 11 window key binding(s), in-window bar shown
[   2.381s]   font SF Mono: DejaVu Sans, proportional (from SF Mono, Menlo, Consolas, monospace)
[   3.493s]   opened: id=scullery, 2 file(s) in the pane, editor 72 lines, built=False
[   8.306s]   after build: built=True, bundle=/out/stories/scullery/dist/web/scullery, door open=True
[   8.309s]   door: token-scoped loopback origin (127.0.0.1, per-run token)
[   8.384s]   Play: readyState=complete, title=The Scullery
[   8.385s]   Play: host → page, shim={"via":"missing","strategy":"defineProperty","installed":true,…}
[  13.462s]   Play: page → host, ping DID NOT arrive
[  18.589s]   Docs: page → host, ping DID NOT arrive
[  24.995s]   Testing: page → host, ping DID NOT arrive
[  26.662s]   round trip (testing pane only): boot replay posted 0 turn record(s), relay delivered 0 of them
[  29.909s]   check: pill=gate-clean
[  29.918s] tests: running the suite in the Testing tab
```

The run then waited until the 240-second limit ended it (exit 124). It never printed "app exit state: done".

What that shows:

- **The head runs on Linux.** The window opens, the story opens, the vendored toolchain builds it, the loopback door serves all three panes, and compose, save and the world map work.
- **No pane message reaches the host.** The shim's route is `missing` in all three panes, as the plan inferred from the assembly's strings. Every pane-to-host feature is dead: turn records, the testing surface's cards, and the test run, which is why the run never ended. This is the gap D-3 and Phase 2 are about.
- **The fixed-pitch chain resolves to a proportional face.** "SF Mono, Menlo, Consolas, monospace" lands on "DejaVu Sans, proportional", though DejaVu Sans Mono is installed. The generic family name is not resolved, so the editor would not be fixed-pitch. Courier's chain does the same.
- **The menu is the Windows shape**, with the bar in the window.
- **The toolchain tier is the environment variable's**, and `bundled` is False: there is no Linux bundle layout to detect yet.
- The log does not print the WebKitGTK version. The image's package is 2.52.6.

## 5. The Linux pack

`vpk pack --packId ChordAva --packVersion 2.0.0 --packDir /out/publish --packTitle 'Chord Ava' --mainExe PaneHost --icon …/icon_512x512.png --categories Development --runtime linux-x64 --outputDir /out/pack-probe/Releases`, in the container:

```
[03:32:20 INF] Compressing AppDir into squashfs filesystem
[03:32:20 INF] Creating AppImage with appimagekit-runtime-x86_64 runtime
[03:32:21 INF] Finished in 00:00:01.6599355.
-rw-r--r-- 1 root root 49493637 ChordAva-2.0.0-linux-full.nupkg
-rwxr-xr-x 1 root root 50178552 ChordAva.AppImage
-rw-r--r-- 1 root root       84 RELEASES-linux
-rw-r--r-- 1 root root      129 assets.linux.json
-rw-r--r-- 1 root root      256 releases.linux.json
```

`file` → "ELF 64-bit LSB pie executable, x86-64 … static-pie linked". This is the bare publish: no toolchain, panes or docs are staged yet, so the shipped file will be larger by roughly the toolchain's 207 MB before compression. vpk warns that 1.2.161 exists; the pin stays 1.2.0.

Inside the payload: `AppRun`, `ChordAva.desktop` (`Name=Chord Ava`, `X-AppImage-Version=2.0.0`, `Exec=PaneHost`, `Categories=Development;`), `ChordAva.png`, and the app under `usr/bin/`.

**The AppImage file cannot be executed in this container, and that is the emulation, not the artifact.**

- `./ChordAva.AppImage --appimage-version` → "cannot execute binary file: Exec format error".
- `od -A d -t x1 -N 16 ChordAva.AppImage` → `7f 45 4c 46 02 01 01 00 41 49 02 00 …`. Bytes 8 to 10 are the AppImage marker, "AI" and 2.
- Rosetta's binfmt rule (`magic 7f454c4602010100000000000000000002003e00`, `mask fffffffffffefe00ffffffffffffffff…`) requires bytes 8 to 15 to be zero, so the kernel hands the file to nothing. A plain ELF (`/out/publish/PaneHost`, bytes 8 to 15 all zero) runs.

On real x86_64 hardware the kernel executes the file itself and this rule is never consulted. In this container, the packed app is launched from its payload instead: `unsquashfs -o 944632` (the runtime's length, read from the ELF header) extracts it, and `extracted/AppRun --app-exit-state …` under Xvfb starts the same head ("host: native host — .NET 10.0.8 on Ubuntu 24.04.5 LTS (X64)", "opened: id=scullery").

**What the runtime needs from the host, read from its bytes and not yet run.** The first 944,632 bytes contain `type2-runtime`, `squashfuse`, `fusermount` and `FUSERMOUNT_PROG`, plus `APPIMAGE_EXTRACT_AND_RUN` and `--appimage-extract-and-run`. They do not contain `libfuse.so.2`. So this is the static runtime: it needs the kernel's FUSE and a `fusermount` program on the host, not the libfuse2 library that older AppImages needed and that Ubuntu 22.04 and later do not install. With no FUSE at all, the extract-and-run switch is the way in. None of this could be run here, for the reason above. It is confirmed on real hardware in Phase 3 (D-5). *(Run on 2026-12-03 in an x86_64 guest: section 10.)*

## 6. Test-only web engine switches

None were needed. The head started under `xvfb-run -a` as root with WebKitGTK's defaults: no sandbox switch, no DMA-BUF switch. The only noise was two `libEGL warning: DRI3 error` lines, which are the virtual display having no GPU. `run-in-container.sh` passes no web engine switch, and its header says why.

## 7. The same runs, through `run-in-container.sh`

Items 1 to 6 were first measured with hand-typed container commands, so that the script could be written from what worked. Each subcommand was then run through the script itself (21:50 to 22:01 CST). The mutation check asked for exactly this record.

| Command | Result |
| --- | --- |
| `bash tools/ide/linux/run-in-container.sh image` | exit 0: `architecture: x86_64`, `dotnet: 10.0.300`, `Velopack CLI 1.2.0, for distributing applications.`, `node: none on PATH` |
| `… build` | exit 0: `Build succeeded.`, `0 Warning(s)`, `0 Error(s)` |
| `… test` | exit 1, as it should on a red suite: `Failed!  - Failed:    15, Passed:   700, Skipped:     0, Total:   715, Duration: 2 m 15 s`, then "run-in-container: PaneHost.Tests did not pass on Linux". The script's own `-- xUnit.ParallelizeTestCollections=false` gives the same counts as the probe's `xunit.runner.json` did. |
| `… publish` | exit 0: "ELF 64-bit LSB pie executable, x86-64 …", `224 entries, 106M`; `publish.version` reads `2.0.0` |
| `… pack` | exit 0: `Finished in 00:00:01.6921499.`, `ChordAva.AppImage` 50,178,552 bytes, `ChordAva-2.0.0-linux-full.nupkg` 49,493,631 bytes |
| `… exit-state test-stories/scullery --timeout 120` | exit 1, as it should until Phase 2: "run-in-container: the run did not reach 'app exit state: done' (exit 124). Its log: …/linux/out/dev-exit-state/shell-log.txt". The log exists where the script looks for it. |

The script's success path for `exit-state` has not been seen, because the head cannot finish that run on Linux yet. It is Phase 2's demonstration.

`bash tools/ide/linux/run-in-container-test.sh` → "28 passing, 0 failures": the script's refusals, each asserting exit 1, the message, and an untouched output directory.

## 8. Phase 2: each gap, its fix, and the evidence (2026-12-03)

D-3 was taken as (a), the loopback door, on David's "phase 2" (recorded as Claude's reading in the plan).

| Gap found in Phase 1 | Fix | Evidence |
| --- | --- | --- |
| No pane message reached the host (shim route `missing`) | The shim's third route posts to `webkit.messageHandlers.postAvWebViewMessage`, the handler Avalonia's WebKitGTK backend registers under its own name (`Hosting/PaneServer.cs`, `GtkHandlerName`). It is tried last, so the WKWebView and WebView2 routes are unchanged. | Container run, `run-in-container.sh exit-state test-stories/scullery`: `shim={"via":"webkit.messageHandlers.postAvWebViewMessage",…}` and "page → host, ping arrived" for Play, Docs and Testing; "round trip (testing pane only): boot replay posted 1 turn record(s) … 1 delivered here in total"; "tests: status=tests passed, streamed=27 line(s)"; `app exit state: done` at 21.8 s; the script printed "exit-state reached "app exit state: done" and exited 0". `PaneShimRouteTests` runs the real shim under the vendored Node for each engine. |
| The X11 GDK backend requirement | `LoopbackPaneDoor.ConfigureEnvironment` sets `ForceX11GdkBackend`. **Corrected by a test:** Avalonia.Controls.WebView 12.1.0 already defaults it to true, so the line states the requirement and changes nothing today. | `LinuxHostTests.the_gtk_web_view_is_told_to_use_the_x11_gdk_backend` (it switches the value off first). |
| An installed Linux app would find none of its assets | `RepoPaths.BundleResourcesFor` recognizes a Linux package by a `chord-ava.bundle` marker beside the executable; each platform is recognized by its own rule only. | `LinuxHostTests`, four cases. **Not yet seen for real:** the run above is a checkout run (`bundled: False`). The packaged run is Phase 3's proof 2, once the packager writes the marker. |
| The fixed-pitch chain drew a proportional face | `FontPreference.MonoChain` names DejaVu Sans Mono, Liberation Mono and Noto Sans Mono before the generic family; two views that carried their own copy of the chain now use the constant. | Container run: "font SF Mono: DejaVu Sans Mono, fixed pitch (from SF Mono, Menlo, Consolas, DejaVu Sans Mono, Liberation Mono, Noto Sans Mono, monospace)", and the same for Courier. Before: "DejaVu Sans, proportional". |
| Development output went to `~/Library/Caches` | `RepoPaths.DefaultDevOut`: the XDG cache on Linux. Other platforms are unchanged. | `LinuxHostTests`, three cases. |
| The default author was the login name | `StoryScaffold.DefaultAuthor` reads the password database's full name on Linux (`getent passwd`). | `LinuxHostTests`, eight cases on the entry's parsing. The `getent` call itself has run only inside the container's exit-state run, as root, whose entry has no full name. |
| Reveal ran macOS's `open` | `FileReveal`: the FileManager1 `ShowItems` session-bus call, then `xdg-open` on the folder; the button reads "Show in File Manager". | `LinuxHostTests`, six cases, two of them starting real processes. **Not seen for real:** no file manager exists in the container. It is a thing to look at in D-5's run. |
| Linux got the Windows menu shape by omission | Now by decision: `MenuShapes.For(OSPlatform.Linux)`. | `LinuxHostTests`; container run: "menu shape: Windows, 11 window key binding(s), in-window bar shown". |

**The 15 red tests from Phase 1 are green.** Eleven needed the editor bridge: `run-in-container.sh test` now builds it on the host and the tests accept it (`SHARPEE_IDE_EDITOR_BRIDGE_PREBUILT=1`). Three asserted the macOS menu on every platform and now name that shape. One assumed `~/Documents` exists.

**Both suites, after the last edit:**

- macOS, `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj` with the three real-path variables → `Passed!  - Failed:     0, Passed:   755, Skipped:     0, Total:   755, Duration: 42 s`. Run twice on the final code: once in the command that ended 03:15:22 CST, after the last edit to `tools/ide/` (03:14:35 CST by file times and the event log), and again at 09:41 CST with the same line. (This note first gave 03:08 and 03:10 for the edit and the run; those were from memory and wrong, and the summary writer caught it against the event log.)
- Linux, `bash tools/ide/linux/run-in-container.sh test` → `Passed!  - Failed:     0, Passed:   755, Skipped:     0, Total:   755, Duration: 2 m 20 s` (started after the macOS run; its exit-state log was written 03:18:42 CST), then `publish` and `exit-state test-stories/scullery` → "exit-state reached "app exit state: done" and exited 0" at 21.9 s.
- `bash tools/ide/linux/run-in-container-test.sh` → "29 passing, 0 failures".

755 is the 715 of Phase 1 plus 40 new cases.

**What `mutation-verification` found in this phase's code, and what was done** (six warnings):

- **A Windows regression in Reveal, caught before it shipped.** The first version passed Explorer's `/select,"path"` as an argument list, which makes .NET escape the quotes; Explorer parses its own command line and misreads that. The command now carries its text verbatim (`RevealCommand.RawArguments`), exactly as before this phase, and a case runs a real process to show the text arrives as written.
- `dbus-send` could answer after the fallback had already opened a window: it now gets `--reply-timeout=3000`, and a command that does not answer is stopped before the next is tried (a case checks the process is gone).
- `xdg-open` counted as taken the moment it started: it now fails on a non-zero exit, and counts as taken when it exits 0 or is still in the foreground.
- `RevealFile` reports every failure in the window again, whatever its type.
- The default-author lookup's two-second limit was not a real limit (it read all output first): it is now, on macOS and Linux.
- `package-avalonia.sh`'s documentation check compared a version label only: it now also requires that this run rewrote the bundle's index.

**Left as named gaps:** `package-avalonia.sh` has no test suite, so its new documentation check has no committed fixture that makes it fail (the script takes ten signed minutes to run and has never had one). `DefaultAuthor`'s Linux branch is tested through its parser, not through a real `getent` with a full name.

**Still open, and not closed by Phase 2:** the stall with parallel test collections under emulation (item 3). The Linux run is in series. Its cause is unknown, it does not occur on native arm64 Linux, and real x86_64 hardware has not been tried.

**Found on the way, outside Linux:** the app's Documentation tab was a stale committed bundle (#880, David's report). It is rebuilt, and `package-avalonia.sh` now rebuilds it and asserts its Chord version on every run. The Linux packager in Phase 3 must do the same.

## 9. Phase 3: the packed AppImage (2026-12-03)

Rulings this phase runs on: D-1 (a) an AppImage only, D-7 (a) unsigned with its SHA-256 published, D-4 (b) 2.0.1 for all three platforms. `tools/ide/project.yml` still reads 2.0.0 and moves at the release; every run below passes `--version 2.0.1`, and **nothing built here is the release artifact**.

**The packager.** `bash tools/ide/package-avalonia-linux.sh --version 2.0.1` (09:47 to 09:51 CST), on `main` at `aed5537a8` plus uncommitted work:

```
vendor-toolchain: OK (linux/x86_64) — 207M at …/linux/stage/toolchain
-rwxr-xr-x 1 root root 112527864 … ChordAva.AppImage
  → Proving the packed toolchain
      ✓ scrubbed environment carries no node/npm/npx/sharpee/pnpm
      ✓ sharpee --version → Sharpee 5.8.0 · Chord 4.3.0
      ✓ sharpee init mystory -y → mystory.story
      ✓ sharpee build → mystory/game.js (1807769 bytes)
      ✓ platform-browser styles resolved from the sealed toolchain
    PASS — the bundled toolchain is self-contained (ADR-279 Acceptance 6).
package-avalonia-linux: OK (x86_64) — …/release-avalonia/linux-x86_64/ChordAva-2.0.1-x86_64.AppImage
    112527864 bytes, sha256 3011e12bfa7786810644aaf95531ffe35a78d14fc9d001baac205ac81b1eb0a5
```

112.5 MB, against 111.6 and 119.4 MB for the two disk images. That proof ran against the toolchain inside the AppImage, in the runtime image, which holds no .NET, no vpk, no Node and no FUSE (`run-in-container.sh image` prints `dotnet: none on PATH`, `vpk: none on PATH`, `node: none on PATH`, `fuse: no /dev/fuse`).

The packager's first run stopped at its own Documentation tab check, which compared file times; a rebuild with identical output leaves the times alone. The check now requires the build's closing line ("docs tab: 167 pages … (Chord 4.3.0)"), in this script and in `package-avalonia.sh`, where the same mistake had been written an hour earlier and never run.

**The packed app, launched** (`bash tools/ide/linux/run-in-container.sh packaged-exit-state test-stories/scullery`). No checkout is mounted and no variable names a toolchain:

```
[   2.433s]   toolchain: /out/pack/extracted/usr/bin/toolchain/bin/sharpee (tier: bundled)
[   2.434s]   bundled: True
[   8.413s]   Play: host → page, shim={"via":"webkit.messageHandlers.postAvWebViewMessage",…}
[   8.415s]   Play: page → host, ping arrived — exit-state:Play
[  16.480s]   tests: status=tests passed, streamed=27 line(s)
[  22.143s] app exit state: done
run-in-container: packaged exit-state reached "app exit state: done" and exited 0
```

**This closes Phase 2's second owned gap**: the installed layout has now run. The same app without the marker, from a pack made before the packager existed, died at start with "No ancestor of '/out/pack/extracted/usr/bin/' contains pnpm-workspace.yaml", which is what every Linux user would have seen.

**The packed app on six distribution releases** (`… packaged-distributions test-stories/scullery`, 09:54 to 10:06 CST by its log files' times). Each image installs exactly one package, the one the page would name, plus the test harness (a display, a font, squashfs-tools):

| Release | The one package | WebKitGTK | Result |
| --- | --- | --- | --- |
| Ubuntu 24.04 | `libwebkit2gtk-4.1-0` | 2.52.6 | launched: `app exit state: done`, bundled, exited 0 |
| Ubuntu 26.04 | `libwebkit2gtk-4.1-0` | 2.52.6 | launched |
| Debian 12 | `libwebkit2gtk-4.1-0` | 2.50.6 | launched |
| Debian 13 | `libwebkit2gtk-4.1-0` | 2.54.3 | launched |
| Fedora 45 | `webkit2gtk4.1` | 2.54.3 | **failed**: "No usable version of libssl was found", then aborted (exit 134) |
| Ubuntu 22.04 | `libwebkit2gtk-4.1-0` | 2.50.4 | **failed**: hung after three log lines, ended by the 300-second limit (exit 124) |

- **Fedora 45 has a known cause and a known fix.** It ships OpenSSL 4 (`libssl.so.4`, openssl-libs 4.0.3), and the .NET runtime this app carries (10.0.8) loads only older ones. With Fedora's own `openssl3-libs` added (`libssl.so.3`, 3.5.9), the same launch ran to `app exit state: done` and exited 0 in 20.5 s. So Fedora 45 needs two packages named, not one.
- **Ubuntu 22.04 has no known cause.** The app logs its font, appearance and world-map lines and then nothing, with nothing on stderr. Its glibc is 2.35, GTK 3.24.33, WebKitGTK 2.50.4; Debian 12 runs with WebKitGTK 2.50.6. Whether it hangs on real hardware is not known: this is the emulated container. It was not diagnosed further.

**The release folder.** `tools/ide/release-collect.sh` now owns it. Each driver calls it with its own kind (`--kind dmg`, `--kind AppImage`): the files of that kind become exactly the ones given, nothing of another kind is touched, and CHECKSUMS.txt is rewritten over every file there. `release-avalonia.sh` no longer deletes the version folder or checksums only `*.dmg`. `bash tools/ide/release-collect-test.sh` → "39 passing, 0 failures", including the case it exists for (a Linux run after a macOS run, and the reverse). `release-avalonia-linux.sh` is the Linux driver; it has not been run end to end, because its last step would put a non-release build into a release folder.

**What `mutation-verification` found in Phase 3's scripts** (eleven warnings), and what was done:

- **The first `release-collect.sh` could publish a stale file.** It only ever added, so a macOS re-run of one architecture would have left the other architecture's older disk image in the folder, checksummed and uploaded as current. The old delete-the-folder step had made that impossible. Fixed by the kind rule above, with a case for exactly that re-run.
- Its writes were not atomic: files now arrive under temporary names and are moved in, CHECKSUMS.txt last. Dotfiles are no longer checksummed.
- `release-avalonia.sh` now refuses a version that is not digits and dots before it builds, not after both slices are notarized.
- `release-avalonia-linux.sh`: the story folder, the Docker engine and the runtime image are checked before the packaging; the file that launched is compared with the file collected.
- `package-avalonia-linux.sh`: an artifact from an earlier run at the same version is removed first; a toolchain directory not named `toolchain` is refused.
- `run-in-container.sh` refuses `/` and the home directory as its output directory. Five refusal cases were added for the packed-app subcommands (`run-in-container-test.sh` → "34 passing, 0 failures").
- The tests' own weaknesses: every refusal now also runs against a populated folder, the success runs' exit codes are asserted, and the first state is verified with `shasum -c`.

**The packager and the packed launch, run again on their final form** (10:15:22 to 10:16:51 CST, after the last edit to any script): `package-avalonia-linux: OK (x86_64)`, "packed toolchain is the workspace's own: Sharpee 5.8.0 · Chord 4.3.0", 112527864 bytes, sha256 `c066c739…8efc`; then `packaged-exit-state` → `bundled: True`, `tier: bundled`, `app exit state: done` at 22.2 s, "exited 0". The size is the same as the first run's and the hash is not: two packs of the same inputs are not byte-identical, so a published SHA-256 names one build and cannot be reproduced by rebuilding.

**Named gaps, not closed:** `package-avalonia-linux.sh` and `release-avalonia-linux.sh` have no test suite. The packager's refusals have never been seen to fire except its Documentation tab check (in its first, wrong form), and the driver has never run. The packed launch's two own refusals ("did not recognize itself as installed", "did not resolve the toolchain inside its own package") have never been produced.

**Still owed in Phase 3:** the real-hardware run (D-5 (b), the PC, after 2026-12-04), which is also where the AppImage *file* is first executed, where its FUSE needs are confirmed, and where Phase 2's other two owned gaps are settled. *(Superseded the same day: David ruled D-5 as (c), and section 10 is that run.)*

## 10. D-5's run: the AppImage file in an x86_64 guest under QEMU (2026-12-03, session 7b37e3)

**The guest.** `brew install qemu` (QEMU 11.1.4), then `limactl create --name=chord-ava-x86 --arch=x86_64 --vm-type=qemu --cpus=4 --memory=8 --disk=20 --plain template:ubuntu-24.04` with Lima 2.1.2. Inside it: `Linux 6.8.0-117-generic x86_64`, `Ubuntu 24.04.4 LTS`, `model name : QEMU TCG CPU version 2.5+`, 4 cores (Lima starts QEMU with `-accel tcg,thread=multi`). The kernel is x86_64, so it loads the AppImage itself and Rosetta's binfmt rule (item 5) is never consulted. The CPU is emulated in software: this is not real hardware.

**The probe that led to the ruling** (13:49 to 13:56 CST), each step timed with `time`:

| Step | Measured |
| --- | --- |
| `limactl create` (downloads the cloud image) | 17 s |
| `limactl start`, to SSH ready | 45 s |
| `apt-get install --no-install-recommends libgtk-3-0t64 libwebkit2gtk-4.1-0 xvfb xauth fonts-dejavu-core` | 2 m 42 s, once |
| `limactl copy` of the 112,527,864-byte AppImage | 10 s |
| `xvfb-run -a ./ChordAva-2.0.1-x86_64.AppImage --app-exit-state …/scullery.story` | `app exit state: done` at 101.9 s, exit 0, 1 m 51 s wall clock |
| The same step in the Rosetta container (`dev-packaged-ubuntu-24.04/shell-log.txt`) | `app exit state: done` at 22.1 s |

So the guest is about 4.6 times slower than the Rosetta container for this launch. David then ruled D-5 as (c): "record it in findings and use the vm for D-5".

**The recorded run** (17:31 to 17:33 CST). The file is the one the packager made at 10:16 CST: `sha256sum` in the guest → `c066c7395ddcd1958d944dedc6e4b5e2aa782fe638576ec7b31f82a385158efc`, the same as `shasum -a 256` on the host. The guest held the page's two packages (`libgtk-3-0t64 3.24.41-4ubuntu1.3`, `libwebkit2gtk-4.1-0 2.52.6-0ubuntu0.24.04.2`), a display, one font, and no .NET, vpk, Node or checkout. The app was started from the AppImage file on an Xvfb display, with no variable naming a toolchain:

```
AppImage runtime version: https://github.com/AppImage/type2-runtime/commit/3d17002      (--appimage-version, exit 0)
ChordAva-2.0.1-x86_64.AppImage on /tmp/.mount_ChordAInnbJd type fuse.ChordAva-2.0.1-x86_64.AppImage (ro,nosuid,nodev,…)
[  16.488s]   host: native host — .NET 10.0.8 on Ubuntu 24.04.4 LTS (X64); pid 1494
[  16.490s]   toolchain: /tmp/.mount_ChordAInnbJd/usr/bin/toolchain/bin/sharpee (tier: bundled)
[  16.490s]   bundled: True
[  50.861s]   Play: page → host, ping arrived — exit-state:Play        (and the same for Docs and Testing)
[  73.410s]   tests: status=tests passed, streamed=27 line(s)
[  92.333s] publish: exit 0, succeeded=True, zip=…/dev-out/scullery-exit-state.zip
[ 103.110s] app exit state: done
app exit: 0, wall: 112 s          (no AppImage mount is left after exit)
```

That is the story opened, built, composed, played, its tree run and published, by the shipped file. Nine screenshots were taken while it ran; the window draws as it does on macOS, with the in-window menu bar, the fixed-pitch editor face, and the status bar reading "Chord Ava 2.0.1 · Sharpee 5.8.0 / Chord 4.3.0".

**What the AppImage needs from FUSE, now run and not read from bytes** (item 5's open question):

- Stock Ubuntu 24.04 needs nothing added. `/dev/fuse` is mode 666, `fusermount` and `fusermount3` are on PATH, and `libfuse2` is not installed. The static runtime mounted without it.
- With FUSE unusable (`/dev/fuse` set to mode 000 for one launch, then restored), the file exits 127 and says: "fuse: failed to open /dev/fuse: Permission denied … Cannot mount AppImage, please check your FUSE setup."
- The way in without FUSE works. `./ChordAva-2.0.1-x86_64.AppImage --appimage-extract-and-run --app-exit-state …` (17:35 CST) ran from `/tmp/appimage_extracted_06a36427d1cac26ad9676ce13002df68`, logged `bundled: True` and `tier: bundled`, reached `app exit state: done` at 91.4 s and exited 0 in 123 s. That folder was still in `/tmp` afterwards; whether the runtime is meant to remove it was not looked into.

**The three items carried from Phase 2, and where each landed:**

| Item | Result in the guest |
| --- | --- |
| The default author on an account with a full name | **Closed.** The guest's entry is `david:x:501:1000:David Cornelson:…`, and the story the app scaffolded reads `authors:` / `David Cornelson`. That is the real `getent` call with a real full name. |
| The Reveal button | **Works when the file manager is already running. Opens two windows when it is not.** Details below. |
| PaneHost.Tests with parallel collections | **Not run.** It needs the .NET SDK, the checkout, the toolchain and the fixture inside the guest, none of which the artifact's proof needs. David was told before the ruling that a result under a second emulator says little about the stall. The series run in the container stays the Linux gate. |

**Reveal, for real** (Nautilus 46.4 installed in the guest, a session bus from `dbus-run-session`):

- The app's own command (`FileReveal.Commands`), sent by hand with Nautilus already running: `dbus-send … ShowItems` → `method return`, exit 0 after 0.03 s, and Nautilus shows the folder with `scullery-exit-state.zip` selected ("“scullery-exit-state.zip” selected (498.2 kB)" in its status line).
- The same command with Nautilus not yet running: "Error org.freedesktop.DBus.Error.NoReply: Did not receive a reply", exit 1 after 3.04 s. Nautilus still started, and still opened the folder with the file selected a few seconds later.
- The app's own button. The app was started as a user would start it (no driver flag), Build ▸ Publish… was chosen, the native GTK save dialog wrote `~/scullery.zip` (498,157 bytes), and "Show in File Manager" was pressed with no file manager running. `xdotool` then listed **two** Nautilus windows from that one press. A second press, with Nautilus now running, opened no third.

So the comment in `tools/ide/PaneHost/Shell/FileReveal.cs` ("a file manager that starts slowly is not left to answer after the fallback has already opened a second window") does not hold: `--reply-timeout` ends the wait, not the call. The bus has already started the file manager and delivered `ShowItems`, and the fallback's `xdg-open` then opens the folder again. The 3 seconds were missed here under emulation, where everything is several times slower; whether a cold Nautilus misses them on real hardware is not known. No fix was made in this run; section 11 has the fix and the one-window result. In both windows Nautilus sat at "Loading…" on the home folder for over a minute, so the selection was not seen through the button, only through the hand-sent command.

**Seen on the way, not Linux gaps in the head:**

- **The Documentation tab opens on macOS-only wording.** Its first page reads "Chord Writer is a macOS app" and "An Apple silicon Mac running macOS 11 or later". The text is `website/src/app/chord-writer/content.mdx` lines 1 and 7, which Phase 4 corrects for the site. The app bundles that page at package time, so a 2.0.1 built before Phase 4's edit ships the old sentences in all three downloads.
- The publish output's two emoji drew as empty boxes. The guest has one font and no emoji font; a desktop install has one.
- The right panel's tab strip shows six of its eight tabs at the panel's width; Publish and World are past the edge. Whether macOS shows the same was not checked.

**What this run is not.** No real CPU, no GPU, no desktop session and no window manager, and nobody but Claude has looked at the pictures. The screenshots and the full logs are in the guest under `~/d5/runs/` (the guest is stopped, not deleted); nothing from this run is in the repository except this section.

## 11. The two fixes, and the 2.0.1 release built (2026-12-03, session 7b37e3)

David's "a" to "Fix both, then build": the Reveal defect and the Documentation tab's wording are fixed before the one 2.0.1 build.

**Reveal.** The bus call is now `RevealAnswer.MustNotFail` with a 30-second reply timeout, watched for 3 seconds (`FileReveal.AnswerWaitMilliseconds`, and `BusReplyMilliseconds` derived as ten times it). Still waiting when the watch ends counts as taken; only a refusal inside the watch reaches `xdg-open`. Three real-process cases were added to `LinuxHostTests`: a slow first command is left to finish and the fallback never runs; a refusal inside the watch reaches the fallback; a failure after the watch is silent.

- That last case is a cost, accepted and written in the file's header: a file manager the bus starts and that then hangs or dies shows nothing and reports nothing, where before the folder at least opened. `mutation-verification` raised it; it also confirmed macOS and Windows are unchanged.
- One warning is left as a named gap: no test fails if `RevealFile` is handed the wrong one of the two constants.

**The wording.** `website/src/app/chord-writer/content.mdx`: the opening line now says "a desktop app for macOS and Linux", and "What you need" names macOS 12 or later on Apple silicon or Intel (the old line said macOS 11 and Apple silicon only) and an x86_64 Linux desktop with WebKitGTK 4.1, pointing at the download page for the package. It names no distribution, so D-6 is untouched. The Documentation tab bundle was rebuilt from it by the packagers.

**Both suites on the final code:** macOS → `Passed!  - Failed:     0, Passed:   758, Skipped:     0, Total:   758, Duration: 53 s`; Linux, `bash tools/ide/linux/run-in-container.sh test` → `Passed!  - Failed:     0, Passed:   758, Skipped:     0, Total:   758, Duration: 2 m 33 s`. 758 is 755 plus the three new cases.

**The release.** `tools/ide/project.yml` moved to 2.0.1 (build 9). Packages are unchanged since the toolchain was last built (`git diff --stat 4b0e1675e HEAD -- packages stories` shows one test file and Dungeo's stamped date), so no `./repokit build` was run.

- `bash tools/ide/release-avalonia.sh` (17:52 to 18:06 CST) → exit 0. Both slices: "bundled toolchain is the workspace's own: Sharpee 5.8.0 · Chord 4.3.0", "PASS — the bundled toolchain is self-contained", app and disk image each "status: Accepted" and "source=Notarized Developer ID", "Done — Chord Ava 2.0.1".
- `bash tools/ide/release-avalonia-linux.sh` (18:06 to 18:15 CST) → exit 0, its first run end to end. "package-avalonia-linux: OK (x86_64) — …/ChordAva-2.0.1-x86_64.AppImage", 112527864 bytes, packed toolchain "PASS", "packed toolchain is the workspace's own: Sharpee 5.8.0 · Chord 4.3.0"; "packaged exit-state reached "app exit state: done" and exited 0" (at 24.1 s); "Done — Chord Ava 2.0.1 for Linux".
- The per-distribution launches, on the release file: Ubuntu 24.04, Ubuntu 26.04, Debian 12 and Debian 13 "launched: app exit state done, bundled, exited 0"; Ubuntu 22.04 failed at the limit (exit 124) and Fedora 45 with its one package failed (exit 134), both as in section 9.
- The release folder, `tools/ide/release-avalonia/2.0.1/downloads/` (gitignored), checked with `shasum -a 256 -c ../CHECKSUMS.txt` → "OK" for all three:

| File | Bytes | SHA-256 |
| --- | --- | --- |
| `ChordAva-2.0.1-arm64.dmg` | 111,622,027 | `7d2720d3e9f56a2251b3cd98fae5899fc99d30bae5177b73081c9b56baca4b72` |
| `ChordAva-2.0.1-x86_64.dmg` | 119,364,595 | `4eef4566142e2264a8291922b5893fc9fe350961999d72fa058afcc50ca9bc8e` |
| `ChordAva-2.0.1-x86_64.AppImage` | 112,527,864 | `2813347ea625bbda97a4d9a66231e4c2a8aee31c28d92151dd5181312a004fa5` |

**D-5's run, repeated on the release file** (18:08 to 18:12 CST, the same guest). `sha256sum` in the guest → `2813347e…4fa5`. `--appimage-version` exit 0; mounted by FUSE; `bundled: True`, `tier: bundled`; "tests: status=tests passed, streamed=27 line(s)"; `app exit state: done` at 109.2 s; exit 0 in 122 s; no mount left. Then the app's own button, with no file manager running: 0 file-manager windows before the press, **1** forty-five seconds after it, still 1 after a second press, no "reveal failed" line, and Nautilus showing the home folder with "“scullery.zip” selected (498.2 kB)". The extract-and-run path and the FUSE-unusable message were not repeated on the release file; they are the AppImage runtime's, which did not change.

**Nothing is published.** The site still serves 2.0.0, and `website/src/lib/versions.json` still reads 2.0.0; both are Phase 4's.

**Still open in Phase 3** (section 9's named gaps, less the one this closed): `package-avalonia-linux.sh` and `release-avalonia-linux.sh` have no test suite; the packed launch's two own refusals have never been produced; Ubuntu 22.04's hang is undiagnosed. The driver has now run end to end. *(Section 12 answers the first two, the second only in part.)*

## 12. Suites for the two Linux release scripts, and the launch's refusals fired (2026-12-03, session e9f83a)

No script was changed in this section: three test files and one README were. Every run below is on `main` at `d8a282170` plus these uncommitted files, after the last edit to any of them.

**How the two new suites work.** Each copies its script, byte for byte, into a scratch tree shaped like the repository and runs the copy there under `env -i` with a scratch home, so no real release folder, build output or container is touched. The script's collaborators in that tree are stand-ins that write the file, print the line or return the exit status the script reads back, and that can be told to fail or to exit 0 having done nothing.

- `bash tools/ide/package-avalonia-linux-test.sh` → "61 passing, 0 failures". It covers:
  - ten refusals before the run starts, each leaving an earlier artifact in place;
  - twenty failures after it starts, each leaving no file under the release name and never reaching the next step;
  - a run that completes: the collaborators in the recipe's order with their arguments, the seven staged entries present when the pack ran, an earlier staged toolchain and asset folder replaced, and the OK line's size and SHA-256 equal to the file's own;
  - the version lines parsed from the real `project.yml`, `packages/devkit/package.json` and `packages/chord/src/version.ts`;
  - the marker's name compared with `RepoPaths.LinuxBundleMarker`.
- `bash tools/ide/release-avalonia-linux-test.sh` → "33 passing, 0 failures". Its release folder is written by the real `release-collect.sh`, copied in beside the driver, and already holds two disk images. It covers:
  - eleven refusals before the packaging, including "the Docker engine is not running";
  - six failures after it (packager, launch, survey, the launched file differing from the named one, the collect), each leaving the release folder unchanged file for file;
  - two runs that complete: the AppImage collected byte for byte beside both disk images, with `CHECKSUMS.txt` listing three and verifying.

**The packed launch's refusals.** `bash tools/ide/linux/run-in-container-test.sh` → "48 passing, 0 failures" (34 before). The fourteen new cases put a stand-in `docker` first on PATH, which writes the log a launch would leave and exits as it would. With it the script was seen to:

- refuse "the Docker engine is not running";
- pass a launch that completes;
- refuse a launch that leaves no log, one that hangs (exit 124), and one that logs done and then exits 134;
- refuse "the packed app did not recognize itself as installed" on a log with `bundled: False`;
- refuse "the packed app did not resolve the toolchain inside its own package" on a log naming `/toolchain/bin/sharpee`;
- refuse `packaged-distributions` with no story folder and with one that does not exist;
- finish a survey in which one image will not build and one launch hangs with exit 0 and six rows, the two failures each recorded in its row.

**What this does and does not close.** The two refusals have now fired, on a log written by the stand-in. No real packed app has ever written such a log: one without its marker dies before it logs anything (section 9). So the checks are shown to work, and whether an app can reach them is still unseen. Whether that closes the gap is David's ruling.

**Whether the suites can fail.** Each script was broken on purpose, one change per copy, and its suite run against the copy: 9 changes to the packager, 7 to the driver and 6 to the container script. All 22 were caught, each by the case named for it (for example, with the packager's `rm -f "$ARTIFACT"` removed, the twenty failure cases reported "a file is still under the release name"). The copies and the script that made them are in the session's scratch folder and are not kept.

**What the stand-ins are backed by.** The real collaborators ran in section 11's release (`release-avalonia-linux.sh`, 18:06 to 18:15 CST, exit 0) and run again in every release. These suites do not repeat that and are not a substitute for it.

**Still open in Phase 3:** Ubuntu 22.04's hang is undiagnosed; two of the six distributions fail proof 3's launch, which is D-6's to weigh; the `**Demonstrated**` line and its "Departures from the plan as written" note are unwritten.

**Closed the same session, on David's "a" (19:00 CST).** D-6 is ruled: the requirement line names only the four releases that launched (Ubuntu 24.04 and 26.04, Debian 12 and 13). Ubuntu 22.04's hang is filed as #885 and was not diagnosed. Phase 3's `**Demonstrated**` line is written in the plan, with its departures and the four gaps the phase closes with. Checked for that line at 18:58 CST: `shasum -a 256 -c ../CHECKSUMS.txt` in the 2.0.1 downloads folder → "OK" for all three files, and `cmp` of the file that launched against the AppImage in the folder → identical.

## What this means for the decisions

- **D-2 (container architecture).** The rule was "(a) if the emulated SDK builds and runs PaneHost.Tests cleanly, otherwise (b)". The SDK builds cleanly. The suite does not run cleanly as written: it reaches a result only in series. **Applied as (a), and this is Claude's reading of the rule, flagged for David:** (b) would not help, because (b) also runs the x86_64 tests under the same emulation; what (b) changes is where the compile and pack happen, and both of those are clean under (a). So one `linux/amd64` image does everything, with the suite run in series there.
- **D-1 (format).** vpk's AppImage is produced in under two seconds and its payload runs. Its one cost is FUSE on the user's machine, and the runtime's needs are the lighter kind.
- **D-3 (pane door).** The loopback door already serves the panes on Linux. What is missing is the page-to-host message route, in both options.
- **D-5 (what "tested" means).** A container on this Mac can never execute the shipped file itself. Only real x86_64 hardware can. That makes a real-machine run the only proof of the artifact as a user receives it. *(Corrected 2026-12-03, section 10: an x86_64 kernel is what the file needs, and a QEMU guest on this Mac has one. David ruled D-5 as (c) on that run.)*
- **D-7 (signing).** Nothing measured here bears on it.
