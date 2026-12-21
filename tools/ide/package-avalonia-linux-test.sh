#!/usr/bin/env bash
# package-avalonia-linux-test.sh — the tests for package-avalonia-linux.sh, run
# on a copy of the script in a scratch tree, so no real build output, release
# folder or container is touched.
#
# Purpose: the packager is a driver. Its own work is the ORDER of its steps,
# its refusals, the staging beside the published app, and the checks that stop
# a stale bridge, Documentation tab or toolchain from shipping. Each of those
# gets a case here, and each case asserts on what is on disk afterwards: the
# artifact (present, absent, its bytes), the staged files, and the list of
# collaborators that ran.
#
# Public interface:
#   package-avalonia-linux-test.sh        exit 0 when every case passes, 1 otherwise
#
# Owner context: tools/ide — Linux release tooling for the Avalonia desktop head.
#
# HOW IT IS ISOLATED. The script finds everything from its own location, so each
# case copies it into a fresh scratch tree shaped like the repository and runs
# the copy there, under `env -i` with a scratch HOME. The script under test is
# the real file, byte for byte.
#
# WHAT IS STUBBED, AND WHAT BACKS EACH STUB. The copy's collaborators are
# stand-ins this suite writes into the scratch tree: `node`, `docker`,
# build-docs-tab.sh, vendor-toolchain.sh and linux/run-in-container.sh. Each
# stand-in does only what the packager reads back (a file written, a line
# printed, an exit status) and can be told to fail or to exit 0 having done
# nothing. So this suite proves the packager's logic and NOT that an AppImage
# can be built. That proof is the real run, recorded with its output in
# docs/work/chord-ava-linux-download/findings.md, sections 9 and 11, and it is
# repeated by every release.
#
# TWO CASES READ REAL FILES, because a stand-in cannot drift from them
# unnoticed otherwise: the version lines are parsed from the real project.yml,
# packages/devkit/package.json and packages/chord/src/version.ts, and the
# marker's file name is compared with RepoPaths.cs.
#
# NEEDS: macOS (the packager refuses any other host), and no `node` or `docker`
# in /usr/bin or /bin, which is where the cases about a missing tool look.
set -uo pipefail

readonly HERE="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
readonly REAL_REPO="$(cd -- "$HERE/../.." && pwd)"
readonly SCRIPT_NAME="package-avalonia-linux.sh"

SCRATCH="$(mktemp -d)" || { echo "could not make a scratch directory" >&2; exit 1; }
[ -n "$SCRATCH" ] && [ -d "$SCRATCH" ] || { echo "no scratch directory" >&2; exit 1; }
SCRATCH="$(cd -- "$SCRATCH" && pwd -P)"
trap 'rm -rf "$SCRATCH"' EXIT

readonly APP_VERSION="9.9.9"
readonly SHARPEE_VERSION="7.7.7"
readonly CHORD_VERSION="6.6.6"
# The .NET runtime the scratch project file pins, and the stand-in publish carries.
readonly RUNTIME_PIN="5.5.5"
readonly ARTIFACT_NAME="ChordAva-$APP_VERSION-x86_64.AppImage"
readonly STALE_TEXT="an artifact from an earlier run"

passed=0
failed=0
cases=0
pass() { passed=$((passed + 1)); printf '  ✓ %s\n' "$1"; }
fail() { failed=$((failed + 1)); printf '  ✗ %s — %s\n' "$1" "$2"; }

# check <name> <condition...> — one assertion, named.
check() {
  local name="$1"; shift
  if "$@"; then pass "$name"; else fail "$name" "condition false: $*"; fi
}

# stub <path> — write an executable stand-in from standard input.
stub() {
  mkdir -p "$(dirname "$1")"
  cat > "$1"
  chmod +x "$1"
}

# begin <name> — a fresh scratch tree for one case, with an artifact from an
# "earlier run" under the release name. Sets the paths the case reads and
# clears ENVIRONMENT and SEARCH_PATH, which the case may then change.
begin() {
  CASE_NAME="$1"
  cases=$((cases + 1))
  CASE="$SCRATCH/case-$cases"
  TREE="$CASE/repo"
  IDE="$TREE/tools/ide"
  OUT="$CASE/out"
  STAGE="$CASE/stage"
  CALLS="$CASE/calls"
  ARTIFACT_DIR="$IDE/release-avalonia/linux-x86_64"
  ARTIFACT="$ARTIFACT_DIR/$ARTIFACT_NAME"
  ENVIRONMENT=()
  SEARCH_PATH="$CASE/bin-node:$CASE/bin-docker:/usr/bin:/bin"

  mkdir -p "$CASE/home" "$OUT" "$ARTIFACT_DIR" "$IDE/linux" \
    "$IDE/editor-bridge/dist" "$IDE/web/docs-tab" \
    "$IDE/PaneHost/Resources/testing-surface" "$IDE/PaneHost/Resources/docs-tab" \
    "$IDE/PaneHost/Resources/play-themes" "$IDE/PaneHost/Fonts/Sample" \
    "$TREE/packages/devkit/dist" "$TREE/packages/chord/src"
  : > "$CALLS"

  cp "$HERE/$SCRIPT_NAME" "$IDE/$SCRIPT_NAME"
  # The real licence stager, not a stand-in: it only copies and compares files,
  # so it runs as it is over one bundled family this suite writes.
  cp "$HERE/stage-font-licences.sh" "$IDE/stage-font-licences.sh"
  # The real runtime check too: it only reads two files, so it runs as it is
  # over a project file this suite writes and the stand-in publish's deps.json.
  cp "$HERE/check-runtime-pin.sh" "$IDE/check-runtime-pin.sh"
  printf '<Project>\n  <PropertyGroup>\n    <RuntimeFrameworkVersion>%s</RuntimeFrameworkVersion>\n  </PropertyGroup>\n</Project>\n' "$RUNTIME_PIN" > "$IDE/PaneHost/PaneHost.csproj"
  printf 'font bytes\n' > "$IDE/PaneHost/Fonts/Sample/Sample-Regular.ttf"
  printf 'the licence of Sample\n' > "$IDE/PaneHost/Fonts/Sample/OFL.txt"
  printf '      properties:\n        CFBundleShortVersionString: "%s"\n' "$APP_VERSION" > "$IDE/project.yml"
  printf '{\n  "name": "@sharpee/devkit",\n  "version": "%s",\n  "private": false\n}\n' "$SHARPEE_VERSION" > "$TREE/packages/devkit/package.json"
  printf '// built\n' > "$TREE/packages/devkit/dist/cli.js"
  printf "export const CHORD_LANGUAGE_VERSION = '%s';\n" "$CHORD_VERSION" > "$TREE/packages/chord/src/version.ts"
  printf '// placeholder\n' > "$IDE/editor-bridge/build.mjs"
  printf '// placeholder\n' > "$IDE/web/docs-tab/build.mjs"
  printf 'surface\n' > "$IDE/PaneHost/Resources/testing-surface/index.html"
  printf 'theme\n' > "$IDE/PaneHost/Resources/play-themes/theme.css"
  # What an earlier build left on disk. Each LOOKS current, which is the trap:
  # the packager must rebuild both and never take either on trust.
  printf 'a bridge from an earlier build\n' > "$IDE/editor-bridge/dist/lexer-server.js"
  printf 'a completion service from an earlier build\n' > "$IDE/editor-bridge/dist/completion-server.js"
  printf '{"chordLanguageVersion":"%s","pages":[]}\n' "$CHORD_VERSION" > "$IDE/PaneHost/Resources/docs-tab/docs-index.json"
  printf '%s\n' "$STALE_TEXT" > "$ARTIFACT"

  stub "$CASE/bin-docker/docker" <<'STUB'
#!/bin/bash
# Stand-in for docker: the packager only asks whether it is on PATH.
exit 0
STUB

  stub "$CASE/bin-node/node" <<'STUB'
#!/bin/bash
# Stand-in for node, as the packager calls it: node <ide>/editor-bridge/build.mjs
set -u
echo "node $(basename "$(dirname "$1")")/$(basename "$1")" >> "$STUB_CALLS"
case "${STUB_NODE:-ok}" in fail) exit 1 ;; hollow) exit 0 ;; esac
mkdir -p "$(dirname "$1")/dist"
printf 'the bridge this run built\n' > "$(dirname "$1")/dist/lexer-server.js"
case "${STUB_NODE:-ok}" in lexer-only) exit 0 ;; esac
printf 'the completion service this run built\n' > "$(dirname "$1")/dist/completion-server.js"
STUB

  stub "$IDE/build-docs-tab.sh" <<'STUB'
#!/bin/bash
# Stand-in for build-docs-tab.sh. `skipped` is its exit-0-without-building path.
set -u
here="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
echo "build-docs-tab DOCS_TAB_OPTIONAL=${DOCS_TAB_OPTIONAL-unset}" >> "$STUB_CALLS"
case "${STUB_DOCS:-ok}" in
  fail) echo "docs tab: the build threw" >&2; exit 1 ;;
  skipped) echo "warning: node not found, the Documentation tab was not rebuilt"; exit 0 ;;
esac
printf '{"chordLanguageVersion":"%s","pages":[]}\n' "${STUB_DOCS_INDEX_CHORD:-6.6.6}" > "$here/PaneHost/Resources/docs-tab/docs-index.json"
echo "docs tab: 167 pages in nav order, 12 images (Chord ${STUB_DOCS_LINE_CHORD:-6.6.6}) -> tools/ide/PaneHost/Resources/docs-tab"
STUB

  stub "$IDE/vendor-toolchain.sh" <<'STUB'
#!/bin/bash
# Stand-in for vendor-toolchain.sh <parent> --target linux --arch x86_64 --force
set -u
echo "vendor-toolchain cwd=$PWD args=$*" >> "$STUB_CALLS"
case "${STUB_VENDOR:-ok}" in fail) exit 1 ;; hollow) exit 0 ;; esac
mkdir -p "$1/toolchain/bin" "$1/toolchain/node/bin"
printf '#!/bin/sh\n' > "$1/toolchain/bin/sharpee"
chmod +x "$1/toolchain/bin/sharpee"
[ "${STUB_VENDOR:-ok}" = no-node ] || printf 'node\n' > "$1/toolchain/node/bin/node"
STUB

  stub "$IDE/linux/run-in-container.sh" <<'STUB'
#!/bin/bash
# Stand-in for run-in-container.sh: publish, pack and packaged-toolchain.
# Its "AppImage" is a listing of what was staged beside the app when the pack
# ran, followed by the marker's text, so a test can read the staging from it.
set -u
echo "container $*" >> "$STUB_CALLS"
out="$CHORD_AVA_LINUX_OUT"
case "$1" in
  publish)
    case "${STUB_PUBLISH:-ok}" in fail) exit 1 ;; hollow) exit 0 ;; esac
    mkdir -p "$out/publish/toolchain" "$out/publish/docs-tab"
    printf '#!/bin/sh\n' > "$out/publish/PaneHost"
    chmod +x "$out/publish/PaneHost"
    # The runtime pack a self-contained publish names. `none` names no pack.
    if [ "${STUB_RUNTIME:-5.5.5}" = none ]; then
      printf '{ "libraries": {} }\n' > "$out/publish/PaneHost.deps.json"
    else
      printf '{\n  "libraries": {\n    "runtimepack.Microsoft.NETCore.App.Runtime.linux-x64/%s": {\n      "type": "runtimepack"\n    }\n  }\n}\n' "${STUB_RUNTIME:-5.5.5}" > "$out/publish/PaneHost.deps.json"
    fi
    # What an earlier run staged here, which this run's staging must replace.
    printf 'stale\n' > "$out/publish/toolchain/stale"
    printf 'stale\n' > "$out/publish/docs-tab/stale"
    ;;
  pack)
    case "${STUB_PACK:-ok}" in fail) exit 1 ;; hollow) exit 0 ;; esac
    mkdir -p "$out/pack/Releases"
    { ( cd "$out/publish" && find . | LC_ALL=C sort ); cat "$out/publish/chord-ava.bundle"; } > "$out/pack/Releases/ChordAva.AppImage"
    ;;
  packaged-toolchain)
    echo "  ✓ scrubbed environment carries no node/npm/npx/sharpee/pnpm"
    case "${STUB_PROOF:-ok}" in
      fail) echo "FAIL: sharpee build wrote no game.js"; exit 1 ;;
      silent) ;;
      *) echo "  ✓ sharpee --version → ${STUB_VERSION_LINE:-Sharpee 7.7.7 · Chord 6.6.6}" ;;
    esac
    echo "PASS — the bundled toolchain is self-contained (ADR-279 Acceptance 6)."
    ;;
  *) echo "the stand-in container has no '$1'" >&2; exit 64 ;;
esac
STUB
}

# run [arguments...] — run the scratch copy with a clean environment. Sets STATUS.
run() {
  STATUS=0
  env -i HOME="$CASE/home" PATH="$SEARCH_PATH" \
    CHORD_AVA_LINUX_OUT="$OUT" CHORD_AVA_LINUX_TOOLCHAIN="$STAGE/toolchain" STUB_CALLS="$CALLS" \
    ${ENVIRONMENT[@]+"${ENVIRONMENT[@]}"} \
    bash "$IDE/$SCRIPT_NAME" "$@" > "$CASE/stdout" 2> "$CASE/stderr" || STATUS=$?
}

says() { grep -qF -- "$1" "$CASE/stderr"; }
prints() { grep -qF -- "$1" "$CASE/stdout"; }
ran() { grep -q -- "^$1" "$CALLS"; }

# refuses <expected stderr text> [arguments...] — a refusal made BEFORE the run
# starts: exit 1, the message, no collaborator called, nothing written to the
# container's output directory, and the earlier artifact exactly as it was.
refuses() {
  local expected="$1"; shift
  run "$@"
  local problem=""
  [ "$STATUS" = 1 ] || problem="exit $STATUS, expected 1"
  says "$expected" || problem="${problem:+$problem; }stderr lacks '$expected': $(cat "$CASE/stderr")"
  [ ! -s "$CALLS" ] || problem="${problem:+$problem; }a collaborator ran: $(tr '\n' '|' < "$CALLS")"
  [ -z "$(ls -A "$OUT")" ] || problem="${problem:+$problem; }it wrote to the output directory"
  [ "$(cat "$ARTIFACT" 2>/dev/null)" = "$STALE_TEXT" ] || problem="${problem:+$problem; }the earlier artifact was removed or changed"
  if [ -z "$problem" ]; then pass "$CASE_NAME"; else fail "$CASE_NAME" "$problem"; fi
}

# stops <expected stderr text> <step that must not have run> [arguments...] — a
# failure AFTER the run started: exit 1, the message, no file under the release
# name (the earlier one gone, none written), and the next step never reached.
# Pass '' for the step when the failure is the last one that calls anything.
stops() {
  local expected="$1" next="$2"; shift 2
  run "$@"
  local problem=""
  [ "$STATUS" = 1 ] || problem="exit $STATUS, expected 1"
  says "$expected" || problem="${problem:+$problem; }stderr lacks '$expected': $(cat "$CASE/stderr")"
  [ ! -e "$ARTIFACT" ] || problem="${problem:+$problem; }a file is still under the release name"
  if [ -n "$next" ] && ran "$next"; then problem="${problem:+$problem; }'$next' ran after the failure"; fi
  if [ -z "$problem" ]; then pass "$CASE_NAME"; else fail "$CASE_NAME" "$problem"; fi
}

echo "=== package-avalonia-linux.sh refuses before it starts, and leaves the earlier artifact alone"

begin "an unknown argument"
refuses "unknown argument '--fast'" --fast

begin "--version with no value"
refuses "--version needs a value" --version

begin "--out with no value"
refuses "--out needs a value" --out

begin "a version that is not one"
refuses "'2.0.0; rm' is not a version" --version '2.0.0; rm'

begin "no version in project.yml and none given"
printf '      properties:\n        CFBundleVersion: "9"\n' > "$IDE/project.yml"
refuses "could not read CFBundleShortVersionString"

begin "a toolchain directory under another name"
ENVIRONMENT=("CHORD_AVA_LINUX_TOOLCHAIN=$STAGE/linux-tools")
refuses "must name a directory called 'toolchain'"

begin "a host that is not macOS"
stub "$CASE/bin-linux/uname" <<'STUB'
#!/bin/bash
echo Linux
STUB
SEARCH_PATH="$CASE/bin-linux:$SEARCH_PATH"
refuses "runs on the macOS build host (found Linux)"

begin "node not on PATH"
SEARCH_PATH="$CASE/bin-docker:/usr/bin:/bin"
refuses "node is not on PATH"

begin "docker not on PATH"
SEARCH_PATH="$CASE/bin-node:/usr/bin:/bin"
refuses "docker is not on PATH"

begin "a workspace that has not been built"
rm "$TREE/packages/devkit/dist/cli.js"
refuses "packages/devkit/dist/cli.js is missing"

echo "=== package-avalonia-linux.sh stops at the first failure, with no file under the release name"

begin "no version in packages/devkit/package.json"
printf '{\n  "name": "@sharpee/devkit"\n}\n' > "$TREE/packages/devkit/package.json"
stops "could not read the version from packages/devkit/package.json" "node"

begin "no CHORD_LANGUAGE_VERSION in packages/chord/src/version.ts"
printf '// nothing here\n' > "$TREE/packages/chord/src/version.ts"
stops "could not read CHORD_LANGUAGE_VERSION" "node"

begin "the lexer bridge fails to build"
ENVIRONMENT=(STUB_NODE=fail)
stops "lexer bridge failed to build" "build-docs-tab"

begin "the bridge build exits 0 and writes nothing, with an earlier bridge on disk"
ENVIRONMENT=(STUB_NODE=hollow)
stops "the bridge build reported success but wrote no" "build-docs-tab"

begin "the bridge build writes the lexer and no completion service, with an earlier one on disk"
ENVIRONMENT=(STUB_NODE=lexer-only)
stops "dist/completion-server.js" "build-docs-tab"

begin "no Documentation tab build script"
rm "$IDE/web/docs-tab/build.mjs"
stops "the Documentation tab cannot be rebuilt" "build-docs-tab"

begin "the Documentation tab fails to build"
ENVIRONMENT=(STUB_DOCS=fail)
stops "the Documentation tab bundle failed to build" "vendor-toolchain"

begin "the Documentation tab build exits 0 without building, with a current-looking bundle on disk"
ENVIRONMENT=(STUB_DOCS=skipped)
stops "exited 0 without building the bundle for Chord $CHORD_VERSION" "vendor-toolchain"

begin "the Documentation tab build closes on another Chord version"
ENVIRONMENT=(STUB_DOCS_LINE_CHORD=6.6.5)
stops "exited 0 without building the bundle for Chord $CHORD_VERSION" "vendor-toolchain"

begin "the Documentation tab bundle documents another Chord version"
ENVIRONMENT=(STUB_DOCS_INDEX_CHORD=6.6.5)
stops "documents Chord '6.6.5', and the workspace is Chord $CHORD_VERSION" "vendor-toolchain"

begin "the toolchain fails to assemble"
ENVIRONMENT=(STUB_VENDOR=fail)
stops "the Linux toolchain failed to assemble" "container publish"

begin "the toolchain step exits 0 and leaves no sharpee"
ENVIRONMENT=(STUB_VENDOR=hollow)
stops "vendor-toolchain.sh reported success and left no" "container publish"

begin "the publish fails"
ENVIRONMENT=(STUB_PUBLISH=fail)
stops "the Linux publish failed" "container pack"

begin "the publish exits 0 and leaves no PaneHost"
ENVIRONMENT=(STUB_PUBLISH=hollow)
stops "the publish reported success and left no" "container pack"

begin "REFUSAL: a publish that carries another .NET runtime than the pinned one"
ENVIRONMENT=(STUB_RUNTIME=5.5.4)
stops "the publish does not carry the pinned .NET runtime" "container pack"
check "and both runtimes are named" sh -c "grep -qF '.NET 5.5.4' '$CASE/stderr' && grep -qF '.NET $RUNTIME_PIN' '$CASE/stderr'"
check "and nothing was staged beside the app" test ! -e "$OUT/publish/chord-ava.bundle"

begin "REFUSAL: a publish that names no runtime pack"
ENVIRONMENT=(STUB_RUNTIME=none)
stops "the publish does not carry the pinned .NET runtime" "container pack"
check "and the reason is given" says "names no runtime pack"
check "and nothing was staged beside the app" test ! -e "$OUT/publish/chord-ava.bundle"

begin "REFUSAL: a project file that pins no runtime"
printf '<Project>\n</Project>\n' > "$IDE/PaneHost/PaneHost.csproj"
stops "the publish does not carry the pinned .NET runtime" "container pack"
check "and the reason is given" says "sets no RuntimeFrameworkVersion"
check "and nothing was staged beside the app" test ! -e "$OUT/publish/chord-ava.bundle"

begin "a product asset is missing"
rm -r "$IDE/PaneHost/Resources/play-themes"
stops "missing product asset" "container pack"

begin "the toolchain has no node to stage"
ENVIRONMENT=(STUB_VENDOR=no-node)
stops "/publish/toolchain/node/bin/node" "container pack"

begin "a bundled font family has no licence text"
rm "$IDE/PaneHost/Fonts/Sample/OFL.txt"
stops "the bundled fonts' licences could not be staged" "container pack"
check "and the family is named" says "the bundled family 'Sample' has no OFL.txt"

begin "the pack fails"
ENVIRONMENT=(STUB_PACK=fail)
stops "the Linux pack failed" "container packaged-toolchain"

begin "the pack exits 0 and leaves no AppImage"
ENVIRONMENT=(STUB_PACK=hollow)
stops "the pack reported success and left no" "container packaged-toolchain"

begin "the packed toolchain fails its real-path test"
ENVIRONMENT=(STUB_PROOF=fail)
stops "the packed toolchain failed the real-path test" ""
check "and the proof's own output reaches stderr" says "FAIL: sharpee build wrote no game.js"

begin "the packed toolchain is not the workspace's"
ENVIRONMENT=("STUB_VERSION_LINE=Sharpee 7.7.6 · Chord $CHORD_VERSION")
stops "toolchain version mismatch" ""
check "and both version lines are named" says "the AppImage reports:    Sharpee 7.7.6 · Chord $CHORD_VERSION"

begin "the proof passes without printing a version line"
ENVIRONMENT=(STUB_PROOF=silent)
stops "the AppImage reports:    <nothing>" ""

echo "=== package-avalonia-linux.sh packs"

begin "a run with no arguments"
run
check "it exits 0" test "$STATUS" = 0
check "the artifact is under the release name, executable" test -f "$ARTIFACT" -a -x "$ARTIFACT"
check "and is the packed file, byte for byte" cmp -s "$OUT/pack/Releases/ChordAva.AppImage" "$ARTIFACT"
check "the collaborators ran in the recipe's order, with its arguments" test "$(cat "$CALLS")" = "node editor-bridge/build.mjs
build-docs-tab DOCS_TAB_OPTIONAL=unset
vendor-toolchain cwd=$TREE args=$STAGE --target linux --arch x86_64 --force
container publish --version $APP_VERSION
container pack --version $APP_VERSION
container packaged-toolchain"
# The stand-in's AppImage lists what was beside the app when the pack ran.
for staged in ./testing-surface/index.html ./docs-tab/docs-index.json ./play-themes/theme.css \
              ./editor-bridge/lexer-server.js ./editor-bridge/completion-server.js \
              ./toolchain/bin/sharpee ./toolchain/node/bin/node ./chord-ava.bundle \
              ./font-licences/Sample/OFL.txt ./font-licences/README.txt; do
  check "staged before the pack: $staged" grep -qxF -- "$staged" "$ARTIFACT"
done
check "the marker names the version and platform" grep -qxF "Chord Ava $APP_VERSION (linux-x86_64)" "$ARTIFACT"
check "an earlier staged toolchain was replaced, not added to" sh -c "! grep -qxF ./toolchain/stale '$ARTIFACT'"
check "an earlier staged asset folder was replaced, not added to" sh -c "! grep -qxF ./docs-tab/stale '$ARTIFACT'"
check "the staged bridge is the one this run built" test "$(cat "$OUT/publish/editor-bridge/lexer-server.js")" = "the bridge this run built"
check "the staged completion service is the one this run built" test "$(cat "$OUT/publish/editor-bridge/completion-server.js")" = "the completion service this run built"
check "the staged font licence is the bundled family's own text" test "$(cat "$OUT/publish/font-licences/Sample/OFL.txt")" = "the licence of Sample"
check "it says the publish carries the pinned runtime" prints "    runtime: .NET $RUNTIME_PIN, the pinned one"
check "it says the packed toolchain is the workspace's own" prints "packed toolchain is the workspace's own: Sharpee $SHARPEE_VERSION · Chord $CHORD_VERSION"
check "its OK line names the artifact" prints "package-avalonia-linux: OK (x86_64) — $ARTIFACT"
check "and the artifact's real size and SHA-256" prints "    $(wc -c < "$ARTIFACT" | tr -d ' ') bytes, sha256 $(shasum -a 256 "$ARTIFACT" | cut -d' ' -f1)"

begin "a run with --version and --out, and DOCS_TAB_OPTIONAL set by the caller"
ENVIRONMENT=(DOCS_TAB_OPTIONAL=1)
run --version 9.9.8 --out "$CASE/elsewhere"
check "it exits 0" test "$STATUS" = 0
check "the artifact carries the given version, in the given folder" test -x "$CASE/elsewhere/ChordAva-9.9.8-x86_64.AppImage"
check "the container was given that version to publish" ran "container publish --version 9.9.8\$"
check "and to pack" ran "container pack --version 9.9.8\$"
check "the Documentation tab was built with DOCS_TAB_OPTIONAL unset" ran "build-docs-tab DOCS_TAB_OPTIONAL=unset\$"
check "another version's artifact in the default folder is untouched" test "$(cat "$ARTIFACT")" = "$STALE_TEXT"

echo "=== package-avalonia-linux.sh against the repository's real files"

# The stand-in reports a toolchain nothing can match, so the run stops at the
# pairing check and prints the line it read from the real files.
begin "the real project.yml, package.json and version.ts are parsed"
cp "$REAL_REPO/tools/ide/project.yml" "$IDE/project.yml"
cp "$REAL_REPO/packages/devkit/package.json" "$TREE/packages/devkit/package.json"
cp "$REAL_REPO/packages/chord/src/version.ts" "$TREE/packages/chord/src/version.ts"
real_chord="$(sed -n "s/^export const CHORD_LANGUAGE_VERSION = '\([0-9][0-9.]*\)'.*/\1/p" "$REAL_REPO/packages/chord/src/version.ts" | head -1)"
ENVIRONMENT=("STUB_DOCS_LINE_CHORD=$real_chord" "STUB_DOCS_INDEX_CHORD=$real_chord" "STUB_VERSION_LINE=no such toolchain")
run
check "it reaches the pairing check and stops there" says "the AppImage reports:    no such toolchain"
check "an app version was read from the real project.yml" grep -qE '^    Chord Ava [0-9]+\.[0-9]+\.[0-9]+ · linux-x64 · packId ChordAva$' "$CASE/stdout"
check "the workspace line was read from the real package.json and version.ts" grep -qE '^  the workspace is: +Sharpee [0-9]+\.[0-9]+\.[0-9]+ · Chord [0-9]+\.[0-9]+\.[0-9]+$' "$CASE/stderr"

# The packager and the app must agree on the marker's name: a package without
# the file the app looks for is, to the app, a checkout build with no assets.
marker="$(sed -n 's/^readonly BUNDLE_MARKER="\(.*\)"$/\1/p' "$HERE/$SCRIPT_NAME")"
check "the packager names a bundle marker" test -n "$marker"
check "and it is the name RepoPaths.LinuxBundleMarker reads" \
  grep -qF "LinuxBundleMarker = \"$marker\";" "$REAL_REPO/tools/ide/PaneHost/Hosting/RepoPaths.cs"

printf '\n%s passing, %s failures\n' "$passed" "$failed"
[ "$failed" = 0 ]
