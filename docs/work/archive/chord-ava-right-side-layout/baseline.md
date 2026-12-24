# Baseline for the ADR-411 build

The floor every later phase of `plan-20261205-build-adr-411.md` is measured against. Each suite was run once, on 2026-12-05, on `main` at commit `1e97fb665` (session ae59f3): four between 13:40 and 13:49 CST, and the Linux container run at about 17:00. A phase that reports a count compares it with the line here and names every test it added, rewrote or removed.

**The pin, checked first.** `tools/ide/PaneHost/Shell/ChordVersionCheck.cs:34` reads `SupportedLanguageVersion = "4.3.0"` and `packages/chord/src/version.ts:431` reads `CHORD_LANGUAGE_VERSION = '4.3.0'`. They match, so no bump and no lexer corpus file.

## 1. Chord Ava's tests on the Mac — 766 passed, 0 failed

```
DOTNET_ROOT=/opt/homebrew/Cellar/dotnet/10.0.300/libexec \
SHARPEE_IDE_TOOLCHAIN=/Users/david/Library/Caches/net.sharpee.panehost/stage/toolchain \
SHARPEE_IDE_CAPABILITY_FIXTURE="/Users/david/Documents/Sharpee Capability Fixture" \
SHARPEE_IDE_CAPABILITY_STORY="/Users/david/Documents/Sharpee Capability Fixture/capability-fixture.story" \
dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj
```

```
Passed!  - Failed:     0, Passed:   766, Skipped:     0, Total:   766, Duration: 54 s - PaneHost.Tests.dll (net10.0)
```

Nothing was written to standard error.

**The tests that need the variables.** Five test files read `SHARPEE_IDE_TOOLCHAIN` or the two `SHARPEE_IDE_CAPABILITY_` variables: `PublishTests.cs`, `HostCapabilityTests.cs`, `ToolchainTierTests.cs`, `StoryScaffoldTests.cs` and `ShellWindowRouteTests.cs` (`grep -rl "SHARPEE_IDE_CAPABILITY_\|SHARPEE_IDE_TOOLCHAIN" tools/ide/PaneHost.Tests --include="*.cs"`). A run without the variables fails tests in those files by design, and is not a regression. Not done here: a run without the variables, to count how many fail.

## 2. The testing surface's own tests — 296 passed, 0 failed; type check clean

```
npx vitest run --root tools/ide/web/testing-surface      (exit 0)
npx tsc -p tools/ide/web/testing-surface/tsconfig.json    (exit 0, no output)
```

```
 Test Files  28 passed (28)
      Tests  296 passed (296)
```

## 3. Chord Ava's tests in the Linux container — 766 passed, 0 failed

Run later the same day, at about 17:00 CST, on the same tree plus this phase's documentation edits (no source file had changed). The Docker engine was not running at 13:45; David, working remotely, said to start Docker Desktop ("b since I'm on mobile remotely right now"), and `open -a Docker` brought up engine 29.6.1. The image `chord-ava-linux-build:1` already existed.

```
SHARPEE_IDE_CAPABILITY_FIXTURE="/Users/david/Documents/Sharpee Capability Fixture" \
SHARPEE_IDE_CAPABILITY_STORY="/Users/david/Documents/Sharpee Capability Fixture/capability-fixture.story" \
bash tools/ide/linux/run-in-container.sh test      (exit 0)
```

```
Passed!  - Failed:     0, Passed:   766, Skipped:     0, Total:   766, Duration: 2 m 35 s - PaneHost.Tests.dll (net10.0)
```

The same 766 as the Mac run. Standard error held only the editor bridge's build line ("lexer-server.js 6.9kb … Done in 2ms"), which the script builds on the host first.

## 4. The exit-state run on the Mac — reached "done", exited 0

The checkout build, on a scratch copy of `test-stories/scullery` outside the repository. It opens the app's window for about ten seconds and drives itself.

```
DOTNET_ROOT=... SHARPEE_IDE_TOOLCHAIN=... SHARPEE_IDE_DEV_OUT=<scratch>/dev \
dotnet run --project tools/ide/PaneHost/PaneHost.csproj -- --app-exit-state <scratch>/scullery/scullery.story
```

The log, `shell-log.txt`, is 317 lines. Its Testing and game-error lines, verbatim:

```
[   4.626s]   testing surface after the round trip: {"cards":6,"anchors":13}
[   6.796s]   tab switch Testing→Play→Docs→Testing: cards 6 → 6, turn records 4 → 4 (no replay — the pane was shown, not reloaded)
[   8.501s]   game errors: 1 listed, badge 1, tab Game Errors selected, panel shown=True
[   8.501s]   game error: “The world has no getLastCreatedEntityId method” — raw “TypeError: world.getLastCreatedEntityId is not a function. (In 'world.getLastCreatedEntity …”, 1 frame(s), 0 resolved
[   9.001s]   run button: before=Run, on click=Running…
[   9.615s]   run button: settled=True, after=Run, relayed=54 line(s)
[   9.623s] app exit state: done
```

The game error is the one the run causes on purpose (`ProbePlayErrorsAsync`). "0 resolved" is issue 894: no frame pointed at a `.story` line. `grep -c "FAILED"` on the log printed 0, so no probe reported a miss. (The log does hold many lines reading "Validation failed: ENTITY_NOT_FOUND"; those are the World list's own rows about nouns with no object, not probe failures.)

## 5. The repository's `test:ci` — 72 of 73 tasks passed; the one failure is the accepted red

```
pnpm exec turbo run test:ci --continue --output-logs=none
```

```
 Tasks:    72 successful, 73 total
Failed:    @sharpee/story-loader#test:ci
```

That run was the commit gate for `1e97fb665`, made minutes before the other suites and on the same tree. The failing package was then run once by itself to name its tests:

```
pnpm --filter '@sharpee/story-loader' test:ci
```

```
 Test Files  2 failed | 212 passed (214)
      Tests  70 failed | 1673 passed | 1 skipped (1744)
```

- `tests/docs-adr-327-spelling.test.ts`: 338 tests, 68 failed. Every failure is one page under the published Chord reference, in the suite "published Chord reference carries the ADR-327 spelling".
- `tests/docs-adr-362-folds-load.test.ts`: 4 tests, 2 failed.

**This settles the unexamined run.** The "2 failed 212 passed; 70 failed 1673 passed" that sessions 73a653 and 02d160 carried is this package, counted first by file and then by test. It is the pair the website's documentation pages keep red until the IDE is approved, and it is not a failure of this work. Any other failed task, or any other count in these two files, is new.
