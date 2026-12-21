#!/usr/bin/env bash
# package-avalonia-windows-test.sh — the tests for package-avalonia-windows.sh,
# run on a copy of the script in a scratch tree, so no real build output, release
# folder or installer is touched.
#
# Purpose: the packager is a driver. Its own work is the ORDER of its steps, its
# refusals, the staging beside the published app, and the checks it makes of the
# PACKED bytes. Each gets a case here, and each case asserts on what is on disk
# afterwards: the artifact (present, absent, its bytes), the staged files, and
# the list of collaborators that ran.
#
# Public interface:
#   package-avalonia-windows-test.sh      exit 0 when every case passes, 1 otherwise
#
# Owner context: tools/ide — Windows release tooling for the Avalonia desktop head.
#
# HOW IT IS ISOLATED. As package-avalonia-linux-test.sh: each case copies the real
# script, byte for byte, into a fresh scratch tree shaped like the repository and
# runs the copy there under `env -i` with a scratch HOME.
#
# WHAT IS STUBBED, AND WHAT BACKS EACH STUB. The copy's collaborators are stand-ins
# this suite writes: `node`, `dotnet`, `vpk`, `powershell`, build-docs-tab.sh,
# vendor-toolchain.sh and toolchain-realpath-test.sh. Each does only what the
# packager reads back. The stand-in powershell answers the two questions the
# packager asks Windows: a value saved for the user (a made-up sign-in), and a
# file's signature status. No case signs anything or reaches Azure: the first
# real signature is recorded in the Windows plan's Phase 3. The
# stand-in vpk writes a REAL zip as the full package (with Windows' own tar.exe),
# so the packager's unpacking and its checks of the unpacked app are the real
# code on real bytes. This suite proves the packager's logic and NOT that an
# installer can be built: that proof is the real run, recorded in the Windows
# plan's Phase 2 (docs/work/archive/chord-ava-windows/), and repeated by every release.
# stage-font-licences.sh is the real script.
#
# THE FIVE REFUSALS the Windows plan names are cases built here like the rest, not
# committed files: no marker in the packed app; a packed toolchain whose version
# line is not the workspace's; a packed toolchain that cannot build the scaffolded
# story; a symlink or junction in the payload; a host that is not Windows.
#
# NEEDS: a Windows host under Git Bash, with no `node`, `dotnet`, `vpk` or
# `powershell` in /usr/bin or /bin. On any other host it runs the one case that host can run, the
# packager's refusal of that host, and says so.
set -uo pipefail

readonly HERE="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
readonly REAL_REPO="$(cd -- "$HERE/../.." && pwd)"
readonly SCRIPT_NAME="package-avalonia-windows.sh"

SCRATCH="$(mktemp -d)" || { echo "could not make a scratch directory" >&2; exit 1; }
[ -n "$SCRATCH" ] && [ -d "$SCRATCH" ] || { echo "no scratch directory" >&2; exit 1; }
SCRATCH="$(cd -- "$SCRATCH" && pwd -P)"
trap 'rm -rf "$SCRATCH"' EXIT

readonly APP_VERSION="9.9.9"
readonly SHARPEE_VERSION="7.7.7"
readonly CHORD_VERSION="6.6.6"
# The .NET runtime the scratch project file pins, and the stand-in publish carries.
readonly RUNTIME_PIN="5.5.5"
readonly ARTIFACT_NAME="ChordAva-$APP_VERSION-x86_64-Setup.exe"
readonly STALE_TEXT="an artifact from an earlier run"
# The made-up secret the stand-in powershell returns. No output may carry it.
readonly STUB_SECRET="s3cr3t-never-printed"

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

case "$(uname -s)" in
  MINGW*|MSYS*) ;;
  *)
    # The one case another host can run: the real script, refusing this host.
    echo "=== package-avalonia-windows.sh on $(uname -s): only its refusal of this host can run here"
    out="$(bash "$HERE/$SCRIPT_NAME" 2>&1)"; status=$?
    check "it exits 1" test "$status" = 1
    check "and names the host" sh -c 'printf "%s" "$1" | grep -qF "runs on a Windows host under Git Bash (found $(uname -s))"' _ "$out"
    printf '\n%s passing, %s failures\n' "$passed" "$failed"
    [ "$failed" = 0 ]; exit
    ;;
esac

# stub <path> — write an executable stand-in from standard input.
stub() {
  mkdir -p "$(dirname "$1")"
  cat > "$1"
  chmod +x "$1"
}

# begin <name> — a fresh scratch tree for one case, with an artifact from an
# "earlier run" under the release name.
begin() {
  CASE_NAME="$1"
  cases=$((cases + 1))
  CASE="$SCRATCH/case-$cases"
  TREE="$CASE/repo"
  IDE="$TREE/tools/ide"
  OUT="$CASE/out"
  STAGE="$CASE/stage"
  CALLS="$CASE/calls"
  ARTIFACT_DIR="$IDE/release-avalonia/windows-x86_64"
  ARTIFACT="$ARTIFACT_DIR/$ARTIFACT_NAME"
  ENVIRONMENT=()
  SEARCH_PATH="$CASE/bin-node:$CASE/bin-dotnet:$CASE/bin-vpk:$CASE/bin-powershell:/usr/bin:/bin"

  mkdir -p "$CASE/home" "$OUT" "$ARTIFACT_DIR" \
    "$IDE/editor-bridge/dist" "$IDE/web/docs-tab" \
    "$IDE/PaneHost/Resources/testing-surface" "$IDE/PaneHost/Resources/docs-tab" \
    "$IDE/PaneHost/Resources/play-themes" "$IDE/PaneHost/Resources/app-icon" \
    "$IDE/PaneHost/Fonts/Sample" \
    "$TREE/packages/devkit/dist" "$TREE/packages/chord/src" "$TREE/.azure"
  : > "$CALLS"
  printf '{"Endpoint":"https://example.invalid/"}\n' > "$TREE/.azure/trusted-signing-metadata.json"

  cp "$HERE/$SCRIPT_NAME" "$IDE/$SCRIPT_NAME"
  cp "$HERE/stage-font-licences.sh" "$IDE/stage-font-licences.sh"
  # The real runtime check too: it only reads two files, so it runs as it is
  # over a project file this suite writes and the stand-in publish's deps.json.
  cp "$HERE/check-runtime-pin.sh" "$IDE/check-runtime-pin.sh"
  printf '<Project>\n  <PropertyGroup>\n    <RuntimeFrameworkVersion>%s</RuntimeFrameworkVersion>\n  </PropertyGroup>\n</Project>\n' "$RUNTIME_PIN" > "$IDE/PaneHost/PaneHost.csproj"
  printf 'font bytes\n' > "$IDE/PaneHost/Fonts/Sample/Sample-Regular.ttf"
  printf 'the licence of Sample\n' > "$IDE/PaneHost/Fonts/Sample/OFL.txt"
  printf 'icon bytes\n' > "$IDE/PaneHost/Resources/app-icon/chord-ava.ico"
  printf '      properties:\n        CFBundleShortVersionString: "%s"\n' "$APP_VERSION" > "$IDE/project.yml"
  printf '{\n  "name": "@sharpee/devkit",\n  "version": "%s",\n  "private": false\n}\n' "$SHARPEE_VERSION" > "$TREE/packages/devkit/package.json"
  printf '// built\n' > "$TREE/packages/devkit/dist/cli.js"
  printf "export const CHORD_LANGUAGE_VERSION = '%s';\n" "$CHORD_VERSION" > "$TREE/packages/chord/src/version.ts"
  printf '// placeholder\n' > "$IDE/editor-bridge/build.mjs"
  printf '// placeholder\n' > "$IDE/web/docs-tab/build.mjs"
  printf 'surface\n' > "$IDE/PaneHost/Resources/testing-surface/index.html"
  printf 'theme\n' > "$IDE/PaneHost/Resources/play-themes/theme.css"
  # What an earlier build left on disk. Each LOOKS current, which is the trap.
  printf 'a bridge from an earlier build\n' > "$IDE/editor-bridge/dist/lexer-server.js"
  printf 'a completion service from an earlier build\n' > "$IDE/editor-bridge/dist/completion-server.js"
  printf '{"chordLanguageVersion":"%s","pages":[]}\n' "$CHORD_VERSION" > "$IDE/PaneHost/Resources/docs-tab/docs-index.json"
  printf '%s\n' "$STALE_TEXT" > "$ARTIFACT"
  # What an earlier run published and staged, which this run must not pack.
  mkdir -p "$OUT/publish/toolchain"
  printf 'stale\n' > "$OUT/publish/toolchain/stale"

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
# Stand-in for vendor-toolchain.sh <parent> --target win32 --arch x86_64 --force
set -u
echo "vendor-toolchain cwd=$PWD args=$*" >> "$STUB_CALLS"
case "${STUB_VENDOR:-ok}" in fail) exit 1 ;; hollow) exit 0 ;; esac
mkdir -p "$1/toolchain/bin" "$1/toolchain/node/bin"
printf '@echo off\r\n' > "$1/toolchain/bin/sharpee.cmd"
[ "${STUB_VENDOR:-ok}" = no-node ] || printf 'node\n' > "$1/toolchain/node/bin/node.exe"
STUB

  stub "$CASE/bin-dotnet/dotnet" <<'STUB'
#!/bin/bash
# Stand-in for dotnet publish <csproj> … -p:Version=V -p:ApplicationIcon=I -o <dir> …
# `junction` leaves a real NTFS junction in the published folder.
set -u
out="" version="" icon="" rid=""
args=("$@")
for ((i = 0; i < ${#args[@]}; i++)); do
  case "${args[i]}" in
    -o) out="${args[i+1]}" ;;
    -r) rid="${args[i+1]}" ;;
    -p:Version=*) version="${args[i]#-p:Version=}" ;;
    -p:ApplicationIcon=*) icon="$(basename "${args[i]#-p:ApplicationIcon=}")" ;;
  esac
done
echo "dotnet $1 rid=$rid version=$version icon=$icon" >> "$STUB_CALLS"
case "${STUB_PUBLISH:-ok}" in fail) exit 1 ;; hollow) exit 0 ;; esac
out="$(cygpath -u "$out")"
[ -z "$(ls -A "$out")" ] || { echo "the publish folder was not empty" >&2; exit 1; }
printf 'MZ\n' > "$out/PaneHost.exe"
# The runtime pack a self-contained publish names. `none` names no pack.
if [ "${STUB_RUNTIME:-5.5.5}" = none ]; then
  printf '{ "libraries": {} }\n' > "$out/PaneHost.deps.json"
else
  printf '{\n  "libraries": {\n    "runtimepack.Microsoft.NETCore.App.Runtime.win-x64/%s": {\n      "type": "runtimepack"\n    }\n  }\n}\n' "${STUB_RUNTIME:-5.5.5}" > "$out/PaneHost.deps.json"
fi
if [ "${STUB_PUBLISH:-ok}" = junction ]; then
  mkdir -p "$out/../junction-target"
  "$(cygpath -u "$COMSPEC")" //c mklink //J "$(cygpath -w "$out/linked")" "$(cygpath -w "$out/../junction-target")" > /dev/null
fi
STUB

  stub "$CASE/bin-vpk/vpk" <<'STUB'
#!/bin/bash
# Stand-in for vpk pack. Its "Setup.exe" is a listing of the packed folder
# followed by the marker's text, so a test can read the staging from it. Its
# full package is a REAL zip holding the packed folder under lib/app, as vpk's
# is, which the packager unpacks. `no-marker` packs everything but the marker.
set -u
dir="" releases="" version="" id="" exe="" icon="" rid="" sign=""
args=("$@")
for ((i = 0; i < ${#args[@]}; i++)); do
  case "${args[i]}" in
    --azureTrustedSignFile) sign="$(basename "${args[i+1]}")" ;;
    --packDir) dir="$(cygpath -u "${args[i+1]}")" ;;
    --outputDir) releases="$(cygpath -u "${args[i+1]}")" ;;
    --packVersion) version="${args[i+1]}" ;;
    --packId) id="${args[i+1]}" ;;
    --mainExe) exe="${args[i+1]}" ;;
    --icon) icon="$(basename "${args[i+1]}")" ;;
    --runtime) rid="${args[i+1]}" ;;
  esac
done
# Which of the sign-in's three values reached this command, by name only.
signin="${AZURE_CLIENT_ID:+id}${AZURE_TENANT_ID:+,tenant}${AZURE_CLIENT_SECRET:+,secret}"
echo "vpk $1 id=$id version=$version exe=$exe icon=$icon rid=$rid sign=$sign signin=$signin" >> "$STUB_CALLS"
case "${STUB_PACK:-ok}" in fail) exit 1 ;; hollow) exit 0 ;; esac
[ -z "$(ls -A "$releases")" ] || { echo "the Releases folder was not empty" >&2; exit 1; }
{ ( cd "$dir" && find . | LC_ALL=C sort ); cat "$dir/chord-ava.bundle"; } > "$releases/$id-win-Setup.exe"
[ "${STUB_PACK:-ok}" = no-full ] && exit 0
work="$releases/../zip-work"
mkdir -p "$work/lib"
cp -a "$dir" "$work/lib/app"
[ "${STUB_PACK:-ok}" = no-marker ] && rm "$work/lib/app/chord-ava.bundle"
( cd "$work" && "$(cygpath -u "$SYSTEMROOT")/System32/tar.exe" -a -cf full.zip lib ) || exit 1
mv "$work/full.zip" "$releases/$id-$version-full.nupkg"
STUB

  stub "$CASE/bin-powershell/powershell" <<'STUB'
#!/bin/bash
# Stand-in for the two questions the packager asks Windows through powershell.
#   a value saved for the user: STUB_SIGNIN=none saves nothing, no-secret saves
#     all but the secret. Reading one is not a step of the recipe, so it is not
#     written to the calls list.
#   a file's signature: "Valid|<signer>", or NotSigned for the file STUB_UNSIGNED names.
set -u
case "$*" in
  *GetEnvironmentVariable*)
    [ "${STUB_SIGNIN:-ok}" = none ] && exit 0
    case "$*" in
      *AZURE_CLIENT_SECRET*) [ "${STUB_SIGNIN:-ok}" = no-secret ] || printf '%s\r\n' "$STUB_SECRET" ;;
      *) printf 'a-made-up-id\r\n' ;;
    esac ;;
  *Get-AuthenticodeSignature*)
    name="$(basename "$(cygpath -u "$SIGNATURE_FILE")")"
    echo "powershell signature $name" >> "$STUB_CALLS"
    if [ "${STUB_UNSIGNED:-}" = "$name" ]; then printf 'NotSigned|\r\n'; else printf 'Valid|CN=A Test Signer\r\n'; fi ;;
  *) echo "powershell stand-in: unexpected call: $*" >&2; exit 1 ;;
esac
STUB

  stub "$IDE/toolchain-realpath-test.sh" <<'STUB'
#!/bin/bash
# Stand-in for toolchain-realpath-test.sh <toolchain>, printing what the real one
# prints. It refuses a toolchain folder that is not there, so the packager must
# have unpacked one.
set -u
echo "realpath-test $(basename "$(dirname "$(dirname "$1")")")/$(basename "$(dirname "$1")")/$(basename "$1")" >> "$STUB_CALLS"
[ -s "$1/bin/sharpee.cmd" ] || { echo "FAIL: no executable bin/sharpee (or bin/sharpee.cmd) under '$1'."; exit 1; }
echo "  ✓ scrubbed environment carries no node/npm/npx/sharpee/pnpm"
case "${STUB_PROOF:-ok}" in
  fail) echo "  ✓ sharpee --version → Sharpee 7.7.7 · Chord 6.6.6"
        echo "FAIL: build reported success but emitted no game.js (silent no-op):"; exit 1 ;;
  silent) ;;
  *) echo "  ✓ sharpee --version → ${STUB_VERSION_LINE:-Sharpee 7.7.7 · Chord 6.6.6}" ;;
esac
echo "PASS — the bundled toolchain is self-contained (ADR-279 Acceptance 6)."
STUB
}

# run [arguments...] — run the scratch copy with a clean environment. Sets STATUS.
# SYSTEMROOT and COMSPEC are for the stand-ins (tar.exe, mklink), not the packager.
run() {
  STATUS=0
  env -i HOME="$CASE/home" PATH="$SEARCH_PATH" SYSTEMROOT="$SYSTEMROOT" COMSPEC="$COMSPEC" \
    CHORD_AVA_WINDOWS_OUT="$OUT" CHORD_AVA_WINDOWS_TOOLCHAIN="$STAGE/toolchain" STUB_CALLS="$CALLS" \
    STUB_SECRET="$STUB_SECRET" \
    ${ENVIRONMENT[@]+"${ENVIRONMENT[@]}"} \
    bash "$IDE/$SCRIPT_NAME" "$@" > "$CASE/stdout" 2> "$CASE/stderr" || STATUS=$?
}

says() { grep -qF -- "$1" "$CASE/stderr"; }
prints() { grep -qF -- "$1" "$CASE/stdout"; }
ran() { grep -q -- "^$1" "$CALLS"; }

# refuses <expected stderr text> [arguments...] — a refusal made BEFORE the run
# starts: exit 1, the message, no collaborator called, the work directory as it
# was, and the earlier artifact exactly as it was.
refuses() {
  local expected="$1"; shift
  run "$@"
  local problem=""
  [ "$STATUS" = 1 ] || problem="exit $STATUS, expected 1"
  says "$expected" || problem="${problem:+$problem; }stderr lacks '$expected': $(cat "$CASE/stderr")"
  [ ! -s "$CALLS" ] || problem="${problem:+$problem; }a collaborator ran: $(tr '\n' '|' < "$CALLS")"
  [ "$(cd "$OUT" && find . | LC_ALL=C sort | tr '\n' ' ')" = ". ./publish ./publish/toolchain ./publish/toolchain/stale " ] || problem="${problem:+$problem; }it changed the work directory"
  [ "$(cat "$ARTIFACT" 2>/dev/null)" = "$STALE_TEXT" ] || problem="${problem:+$problem; }the earlier artifact was removed or changed"
  if [ -z "$problem" ]; then pass "$CASE_NAME"; else fail "$CASE_NAME" "$problem"; fi
}

# stops <expected stderr text> <step that must not have run> [arguments...] — a
# failure AFTER the run started: exit 1, the message, no file under the release
# name, and the next step never reached. Pass '' when nothing follows.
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

echo "=== package-avalonia-windows.sh refuses before it starts, and leaves the earlier artifact alone"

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

begin "a host that is not Windows"
stub "$CASE/bin-mac/uname" <<'STUB'
#!/bin/bash
echo Darwin
STUB
SEARCH_PATH="$CASE/bin-mac:$SEARCH_PATH"
refuses "runs on a Windows host under Git Bash (found Darwin)"

begin "node not on PATH"
SEARCH_PATH="$CASE/bin-dotnet:$CASE/bin-vpk:/usr/bin:/bin"
refuses "node is not on PATH"

begin "dotnet not on PATH"
SEARCH_PATH="$CASE/bin-node:$CASE/bin-vpk:/usr/bin:/bin"
refuses "dotnet is not on PATH"

begin "vpk not on PATH"
SEARCH_PATH="$CASE/bin-node:$CASE/bin-dotnet:/usr/bin:/bin"
refuses "vpk is not on PATH"

begin "a workspace that has not been built"
rm "$TREE/packages/devkit/dist/cli.js"
refuses "packages/devkit/dist/cli.js is missing"

begin "a toolchain directory under another name"
ENVIRONMENT=("CHORD_AVA_WINDOWS_TOOLCHAIN=$STAGE/win-tools")
refuses "must name a directory called 'toolchain'"

begin "no application icon"
rm "$IDE/PaneHost/Resources/app-icon/chord-ava.ico"
refuses "no application icon at"

begin "powershell not on PATH"
SEARCH_PATH="$CASE/bin-node:$CASE/bin-dotnet:$CASE/bin-vpk:/usr/bin:/bin"
refuses "powershell is not on PATH"

begin "REFUSAL: no signing metadata file"
rm "$TREE/.azure/trusted-signing-metadata.json"
refuses "no Azure Trusted Signing metadata file at"

begin "REFUSAL: no sign-in saved for the user"
ENVIRONMENT=(STUB_SIGNIN=none)
refuses "AZURE_CLIENT_ID is not saved for this Windows user"

begin "REFUSAL: a sign-in saved without its secret"
ENVIRONMENT=(STUB_SIGNIN=no-secret)
refuses "AZURE_CLIENT_SECRET is not saved for this Windows user"

echo "=== package-avalonia-windows.sh stops at the first failure, with no file under the release name"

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

begin "the Documentation tab fails to build"
ENVIRONMENT=(STUB_DOCS=fail)
stops "the Documentation tab bundle failed to build" "vendor-toolchain"

begin "the Documentation tab build exits 0 without building, with a current-looking bundle on disk"
ENVIRONMENT=(STUB_DOCS=skipped)
stops "exited 0 without building the bundle for Chord $CHORD_VERSION" "vendor-toolchain"

begin "the Documentation tab bundle documents another Chord version"
ENVIRONMENT=(STUB_DOCS_INDEX_CHORD=6.6.5)
stops "documents Chord '6.6.5', and the workspace is Chord $CHORD_VERSION" "vendor-toolchain"

begin "the toolchain fails to assemble"
ENVIRONMENT=(STUB_VENDOR=fail)
stops "the win32 toolchain failed to assemble" "dotnet"

begin "the toolchain step exits 0 and leaves no sharpee.cmd"
ENVIRONMENT=(STUB_VENDOR=hollow)
stops "vendor-toolchain.sh reported success and left no" "dotnet"

begin "the publish fails"
ENVIRONMENT=(STUB_PUBLISH=fail)
stops "the Windows publish failed" "vpk"

begin "the publish exits 0 and leaves no PaneHost.exe"
ENVIRONMENT=(STUB_PUBLISH=hollow)
stops "the publish reported success and left no" "vpk"

begin "REFUSAL: a publish that carries another .NET runtime than the pinned one"
ENVIRONMENT=(STUB_RUNTIME=5.5.4)
stops "the publish does not carry the pinned .NET runtime" "vpk"
check "and both runtimes are named" sh -c "grep -qF '.NET 5.5.4' '$CASE/stderr' && grep -qF '.NET $RUNTIME_PIN' '$CASE/stderr'"
check "and nothing was staged beside the app" test ! -e "$OUT/publish/toolchain"

begin "REFUSAL: a publish that names no runtime pack"
ENVIRONMENT=(STUB_RUNTIME=none)
stops "the publish does not carry the pinned .NET runtime" "vpk"
check "and the reason is given" says "names no runtime pack"
check "and nothing was staged beside the app" test ! -e "$OUT/publish/toolchain"

begin "REFUSAL: a project file that pins no runtime"
printf '<Project>\n</Project>\n' > "$IDE/PaneHost/PaneHost.csproj"
stops "the publish does not carry the pinned .NET runtime" "vpk"
check "and the reason is given" says "sets no RuntimeFrameworkVersion"
check "and nothing was staged beside the app" test ! -e "$OUT/publish/toolchain"

begin "a product asset is missing"
rm -r "$IDE/PaneHost/Resources/play-themes"
stops "missing product asset" "vpk"

begin "the toolchain has no node.exe to stage"
ENVIRONMENT=(STUB_VENDOR=no-node)
stops "/publish/toolchain/node/bin/node.exe" "vpk"

begin "a bundled font family has no licence text"
rm "$IDE/PaneHost/Fonts/Sample/OFL.txt"
stops "the bundled fonts' licences could not be staged" "vpk"

begin "REFUSAL: a junction left in the payload"
ENVIRONMENT=(STUB_PUBLISH=junction)
stops "a symlink or junction is in the payload" "vpk"
check "and the junction is named" says "/publish/linked"

begin "the pack fails"
ENVIRONMENT=(STUB_PACK=fail)
stops "the Windows pack failed" "realpath-test"

begin "the pack exits 0 and leaves no Setup.exe"
ENVIRONMENT=(STUB_PACK=hollow)
stops "the pack reported success and left no" "realpath-test"

begin "the pack leaves a Setup.exe and no full package"
ENVIRONMENT=(STUB_PACK=no-full)
stops "-full.nupkg" "realpath-test"

begin "REFUSAL: a Setup.exe whose signature does not read Valid"
ENVIRONMENT=(STUB_UNSIGNED=ChordAva-win-Setup.exe)
stops "the signature on Setup.exe does not read Valid (Get-AuthenticodeSignature: 'NotSigned|')" "realpath-test"

begin "REFUSAL: a packed PaneHost.exe whose signature does not read Valid"
ENVIRONMENT=(STUB_UNSIGNED=PaneHost.exe)
stops "the signature on the packed PaneHost.exe does not read Valid" "realpath-test"

begin "REFUSAL: no marker in the packed app"
ENVIRONMENT=(STUB_PACK=no-marker)
stops "the packed app has no bundle marker (lib/app/chord-ava.bundle)" "realpath-test"

begin "REFUSAL: a packed toolchain that cannot build the scaffolded story"
ENVIRONMENT=(STUB_PROOF=fail)
stops "the packed toolchain failed the real-path test" ""
check "and the proof's own output reaches stderr" says "FAIL: build reported success but emitted no game.js"

begin "REFUSAL: a packed toolchain whose version line is not the workspace's"
ENVIRONMENT=("STUB_VERSION_LINE=Sharpee 7.7.6 · Chord $CHORD_VERSION")
stops "toolchain version mismatch" ""
check "and both version lines are named" says "the installer reports:   Sharpee 7.7.6 · Chord $CHORD_VERSION"

begin "the proof passes without printing a version line"
ENVIRONMENT=(STUB_PROOF=silent)
stops "the installer reports:   <nothing>" ""

echo "=== package-avalonia-windows.sh packs"

begin "a run with no arguments"
run
check "it exits 0" test "$STATUS" = 0
[ "$STATUS" = 0 ] || sed 's/^/      /' "$CASE/stderr"
check "the artifact is under the release name" test -f "$ARTIFACT"
check "and is the packed Setup.exe, byte for byte" cmp -s "$OUT/pack/Releases/ChordAva-win-Setup.exe" "$ARTIFACT"
check "the collaborators ran in the recipe's order, with its arguments" test "$(cat "$CALLS")" = "node editor-bridge/build.mjs
build-docs-tab DOCS_TAB_OPTIONAL=unset
vendor-toolchain cwd=$TREE args=$STAGE --target win32 --arch x86_64 --force
dotnet publish rid=win-x64 version=$APP_VERSION icon=chord-ava.ico
vpk pack id=ChordAva version=$APP_VERSION exe=PaneHost.exe icon=chord-ava.ico rid=win-x64 sign=trusted-signing-metadata.json signin=id,tenant,secret
powershell signature ChordAva-win-Setup.exe
powershell signature PaneHost.exe
realpath-test lib/app/toolchain"
check "it prints Setup.exe's signature status and signer" prints "    Setup.exe: signature Valid, signer CN=A Test Signer"
check "and the packed executable's" prints "    the packed PaneHost.exe: signature Valid, signer CN=A Test Signer"
check "it says the publish carries the pinned runtime" prints "    runtime: .NET $RUNTIME_PIN, the pinned one"
check "the secret is in nothing it printed" sh -c "! grep -qF -- '$STUB_SECRET' '$CASE/stdout' '$CASE/stderr'"
check "and in no file it left in the work directory or the release folder" sh -c "! grep -rqF -- '$STUB_SECRET' '$OUT' '$ARTIFACT_DIR'"
# The stand-in's Setup.exe lists what was beside the app when the pack ran.
for staged in ./PaneHost.exe ./testing-surface/index.html ./docs-tab/docs-index.json ./play-themes/theme.css \
              ./editor-bridge/lexer-server.js ./editor-bridge/completion-server.js \
              ./toolchain/bin/sharpee.cmd ./toolchain/node/bin/node.exe ./chord-ava.bundle \
              ./font-licences/Sample/OFL.txt ./font-licences/README.txt; do
  check "staged before the pack: $staged" grep -qxF -- "$staged" "$ARTIFACT"
done
check "the marker names the version and platform" grep -qxF "Chord Ava $APP_VERSION (win-x86_64)" "$ARTIFACT"
check "what an earlier run staged was not packed" sh -c "! grep -qxF ./toolchain/stale '$ARTIFACT'"
check "the staged bridge is the one this run built" test "$(cat "$OUT/publish/editor-bridge/lexer-server.js")" = "the bridge this run built"
check "the staged completion service is the one this run built" test "$(cat "$OUT/publish/editor-bridge/completion-server.js")" = "the completion service this run built"
check "the proofs were made of the unpacked package" test -f "$OUT/unpacked/lib/app/chord-ava.bundle"
check "it says the packed toolchain is the workspace's own" prints "packed toolchain is the workspace's own: Sharpee $SHARPEE_VERSION · Chord $CHORD_VERSION"
check "its OK line names the artifact" prints "package-avalonia-windows: OK (x86_64) — $ARTIFACT"
check "and the artifact's real size and SHA-256" prints "    $(wc -c < "$ARTIFACT" | tr -d ' ') bytes, sha256 $(sha256sum "$ARTIFACT" | cut -d' ' -f1)"

begin "a run with --version and --out, DOCS_TAB_OPTIONAL set by the caller, and another metadata file named"
printf '{}\n' > "$CASE/other-metadata.json"
ENVIRONMENT=(DOCS_TAB_OPTIONAL=1 "CHORD_AVA_WINDOWS_SIGN_FILE=$CASE/other-metadata.json")
run --version 9.9.8 --out "$CASE/elsewhere"
check "the pack was given the named metadata file" grep -q "^vpk pack .* sign=other-metadata.json " "$CALLS"
check "it exits 0" test "$STATUS" = 0
check "the artifact carries the given version, in the given folder" test -f "$CASE/elsewhere/ChordAva-9.9.8-x86_64-Setup.exe"
check "the publish was given that version" ran "dotnet publish rid=win-x64 version=9.9.8 "
check "and so was the pack" ran "vpk pack id=ChordAva version=9.9.8 "
check "the Documentation tab was built with DOCS_TAB_OPTIONAL unset" ran "build-docs-tab DOCS_TAB_OPTIONAL=unset\$"
check "another version's artifact in the default folder is untouched" test "$(cat "$ARTIFACT")" = "$STALE_TEXT"

echo "=== package-avalonia-windows.sh against the repository's real files"

# The stand-in reports a toolchain nothing can match, so the run stops at the
# pairing check and prints the line it read from the real files.
begin "the real project.yml, package.json and version.ts are parsed"
cp "$REAL_REPO/tools/ide/project.yml" "$IDE/project.yml"
cp "$REAL_REPO/packages/devkit/package.json" "$TREE/packages/devkit/package.json"
cp "$REAL_REPO/packages/chord/src/version.ts" "$TREE/packages/chord/src/version.ts"
real_chord="$(sed -n "s/^export const CHORD_LANGUAGE_VERSION = '\([0-9][0-9.]*\)'.*/\1/p" "$REAL_REPO/packages/chord/src/version.ts" | head -1)"
ENVIRONMENT=("STUB_DOCS_LINE_CHORD=$real_chord" "STUB_DOCS_INDEX_CHORD=$real_chord" "STUB_VERSION_LINE=no such toolchain")
run
check "it reaches the pairing check and stops there" says "the installer reports:   no such toolchain"
check "an app version was read from the real project.yml" grep -qE '^    Chord Ava [0-9]+\.[0-9]+\.[0-9]+ · win-x64 · packId ChordAva$' "$CASE/stdout"
check "the workspace line was read from the real package.json and version.ts" grep -qE '^  the workspace is: +Sharpee [0-9]+\.[0-9]+\.[0-9]+ · Chord [0-9]+\.[0-9]+\.[0-9]+$' "$CASE/stderr"

# The packager and the app must agree on the marker's name, and the committed
# icon the packager passes must be there.
marker="$(sed -n 's/^readonly BUNDLE_MARKER="\(.*\)"$/\1/p' "$HERE/$SCRIPT_NAME")"
check "the packager names a bundle marker" test -n "$marker"
check "it is the name RepoPaths declares" grep -qF "LinuxBundleMarker = \"$marker\";" "$REAL_REPO/tools/ide/PaneHost/Hosting/RepoPaths.cs"
check "and WindowsBundleMarker is that same declaration" grep -qF "WindowsBundleMarker = LinuxBundleMarker;" "$REAL_REPO/tools/ide/PaneHost/Hosting/RepoPaths.cs"
check "the committed application icon is where the packager reads it" test -s "$REAL_REPO/tools/ide/PaneHost/Resources/app-icon/chord-ava.ico"

printf '\n%s passing, %s failures\n' "$passed" "$failed"
[ "$failed" = 0 ]
