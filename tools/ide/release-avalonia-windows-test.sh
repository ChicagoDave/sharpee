#!/usr/bin/env bash
# release-avalonia-windows-test.sh — the tests for release-avalonia-windows.sh,
# run on a copy of the script in a scratch tree, so no real release folder and
# no real hand-off folder is touched.
#
# Purpose: the Windows collection driver makes one promise, "nothing is
# collected that has not launched on Windows". Each case here hands the copy a
# hand-off folder made by hand and asserts on its exit code, its message, and
# the release folder itself afterwards: unchanged, file for file, after every
# refusal, and holding the Setup.exe beside the other platforms' files, with
# CHECKSUMS.txt verifying, after a run that collects.
#
# Public interface:
#   release-avalonia-windows-test.sh      exit 0 when every case passes, 1 otherwise
#
# Owner context: tools/ide — Windows release tooling for the Avalonia desktop head.
#
# WHAT IS REAL AND WHAT IS MADE BY HAND. The driver, release-collect.sh and
# check-real-pages.sh are the real files, copied into the scratch tree, so the
# release folder each case reads was written by the script that owns it and the
# log is judged by the real judge. The passing log is the committed
# test-fixtures/real-pages-passing-log.txt, which check-real-pages-test.sh keeps
# equal to its own. The hand-off folders are written here in the shape
# windows/run-clean.sh --release writes, with a few bytes standing for the
# installer. So this suite proves the driver's refusals and its collection, and
# NOT that an installer runs: that is the clean-machine run on the PC, recorded
# in the Windows plan (docs/work/archive/chord-ava-windows/), and the real folder it
# wrote is what the release run of this driver collects.
set -uo pipefail

readonly HERE="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
readonly SCRIPT_NAME="release-avalonia-windows.sh"

SCRATCH="$(mktemp -d)" || { echo "could not make a scratch directory" >&2; exit 1; }
[ -n "$SCRATCH" ] && [ -d "$SCRATCH" ] || { echo "no scratch directory" >&2; exit 1; }
SCRATCH="$(cd -- "$SCRATCH" && pwd -P)"
trap 'rm -rf "$SCRATCH"' EXIT

readonly APP_VERSION="9.9.9"
readonly SETUP_NAME="ChordAva-$APP_VERSION-x86_64-Setup.exe"
readonly VERSION_LINE="Sharpee 7.7.7 · Chord 6.6.6"
readonly SIGNER="CN=A Test Signer"
# The .NET runtime the scratch project file pins, and the arrived log names.
readonly RUNTIME_PIN="5.5.5"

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

# sums — write SHA256SUMS over every file in the hand-off folder, as the PC's
# sha256sum does (binary marker, sorted by name).
sums() {
  ( cd "$HANDOFF" && find . -type f ! -name SHA256SUMS | LC_ALL=C sort | sed 's|^\./||' | while IFS= read -r name; do shasum -a 256 -b "$name"; done > SHA256SUMS )
}

# signatures <Setup's status> <the installed app's status> [timestamped]
signatures() {
  printf 'setup: %s; signer: %s; timestamped: %s\r\ninstalled app: %s; signer: %s; timestamped: %s\r\n' \
    "$1" "$SIGNER" "${3:-True}" "$2" "$SIGNER" "${3:-True}" > "$HANDOFF/result/signature.txt"
}

# app_log <runtime> — write the clean machine's log: the committed passing log
# under the host line a real log opens with, naming the runtime given.
app_log() {
  { printf '[   0.300s]   host: native host — .NET %s on Microsoft Windows 10.0.26100 (X64); pid 7732\n' "$1"
    cat "$HERE/test-fixtures/real-pages-passing-log.txt"; } > "$HANDOFF/result/shell-log.txt"
}

# snapshot — every file under the release root with its checksum, for
# comparing the folder before a run and after it.
snapshot() {
  ( cd "$RELEASE_ROOT" && find . -type f | LC_ALL=C sort | while IFS= read -r name; do shasum -a 256 "$name"; done )
}

# begin <name> — a scratch tree holding the real driver and its real
# collaborators, a release folder that already holds the other platforms'
# files, and a hand-off folder whose result passes.
begin() {
  CASE_NAME="$1"
  cases=$((cases + 1))
  CASE="$SCRATCH/case-$cases"
  TREE="$CASE/repo"
  HANDOFF="$CASE/chord-ava-$APP_VERSION-windows"
  RELEASE_ROOT="$CASE/release-avalonia"
  DOWNLOADS="$RELEASE_ROOT/$APP_VERSION/downloads"
  mkdir -p "$TREE/tools/ide/PaneHost" "$TREE/packages/devkit" "$TREE/packages/chord/src" "$HANDOFF/result" "$DOWNLOADS"
  cp "$HERE/$SCRIPT_NAME" "$HERE/release-collect.sh" "$HERE/check-real-pages.sh" "$HERE/check-runtime-pin.sh" "$TREE/tools/ide/"
  printf '<Project>\n  <PropertyGroup>\n    <RuntimeFrameworkVersion>%s</RuntimeFrameworkVersion>\n  </PropertyGroup>\n</Project>\n' "$RUNTIME_PIN" > "$TREE/tools/ide/PaneHost/PaneHost.csproj"
  printf 'targets:\n  App:\n    info:\n      properties:\n        CFBundleShortVersionString: "%s"\n' "$APP_VERSION" > "$TREE/tools/ide/project.yml"
  printf '{\n  "name": "@sharpee/devkit",\n  "version": "7.7.7"\n}\n' > "$TREE/packages/devkit/package.json"
  printf "export const CHORD_LANGUAGE_VERSION = '6.6.6';\n" > "$TREE/packages/chord/src/version.ts"

  # The other platforms' files, already collected.
  printf 'an arm64 disk image\n' > "$DOWNLOADS/ChordAva-$APP_VERSION-arm64.dmg"
  printf 'an AppImage\n' > "$DOWNLOADS/ChordAva-$APP_VERSION-x86_64.AppImage"
  ( cd "$DOWNLOADS" && shasum -a 256 "ChordAva-$APP_VERSION-arm64.dmg" "ChordAva-$APP_VERSION-x86_64.AppImage" > ../CHECKSUMS.txt )

  # The hand-off folder: CRLF in the result files, as Windows PowerShell writes them.
  printf 'the installer bytes\n' > "$HANDOFF/$SETUP_NAME"
  local sha
  sha="$(shasum -a 256 "$HANDOFF/$SETUP_NAME" | cut -d' ' -f1)"
  printf 'ok\r\n' > "$HANDOFF/result/done.txt"
  printf 'sha256: %s\r\nbytes: 20\r\ncommand: Setup.exe --silent\r\nexit: 0\r\n' "$sha" > "$HANDOFF/result/setup.txt"
  printf 'windows: Windows 11\r\non PATH: node -> no\r\n' > "$HANDOFF/result/machine.txt"
  printf 'exit: 0\r\nversion line: %s\r\n' "$VERSION_LINE" > "$HANDOFF/result/toolchain.txt"
  printf 'exit: 0\r\nstill running afterwards: nothing\r\n' > "$HANDOFF/result/run.txt"
  printf '0123456789abcdef0123456789abcdef01234567\n' > "$HANDOFF/result/commit.txt"
  app_log "$RUNTIME_PIN"
  signatures "Valid" "Valid"
  sums
  BEFORE="$(snapshot)"
}

# run [arguments...] — run the scratch copy on the hand-off folder. Sets STATUS.
run() {
  STATUS=0
  env CHORD_AVA_RELEASE_ROOT="$RELEASE_ROOT" bash "$TREE/tools/ide/$SCRIPT_NAME" "$@" > "$CASE/stdout" 2> "$CASE/stderr" || STATUS=$?
}
says() { grep -qF -- "$1" "$CASE/stderr"; }
prints() { grep -qF -- "$1" "$CASE/stdout"; }

# refuses <expected stderr text> [arguments...] — exit 1, the message, and the
# release folder exactly as it was, file for file.
refuses() {
  local expected="$1"; shift
  run "$@"
  local problem=""
  [ "$STATUS" = 1 ] || problem="exit $STATUS, expected 1"
  says "$expected" || problem="${problem:+$problem; }stderr lacks '$expected': $(cat "$CASE/stderr")"
  [ "$(snapshot)" = "$BEFORE" ] || problem="${problem:+$problem; }the release folder changed: $(snapshot | tr '\n' ' ')"
  if [ -z "$problem" ]; then pass "$CASE_NAME"; else fail "$CASE_NAME" "$problem"; fi
}

echo "=== $SCRIPT_NAME: a proven installer is collected"

begin "a hand-off folder whose result passes"
run "$HANDOFF"
check "it exits 0" test "$STATUS" = 0
[ "$STATUS" = 0 ] || sed 's/^/      /' "$CASE/stderr"
check "the Setup.exe is in the release folder, byte for byte" cmp -s "$HANDOFF/$SETUP_NAME" "$DOWNLOADS/$SETUP_NAME"
check "the disk image beside it is untouched" test "$(cat "$DOWNLOADS/ChordAva-$APP_VERSION-arm64.dmg")" = "an arm64 disk image"
check "the AppImage beside it is untouched" test "$(cat "$DOWNLOADS/ChordAva-$APP_VERSION-x86_64.AppImage")" = "an AppImage"
check "CHECKSUMS.txt names all three files" test "$(wc -l < "$RELEASE_ROOT/$APP_VERSION/CHECKSUMS.txt" | tr -d ' ')" = 3
check "and every line checks" sh -c "cd '$DOWNLOADS' && shasum -a 256 -c ../CHECKSUMS.txt >/dev/null 2>&1"
check "it ends with the done line" test "$(tail -1 "$CASE/stdout")" = "=== Done — Chord Ava $APP_VERSION for Windows"
check "it prints the signature the clean machine read" prints "    signature — setup: Valid; signer: $SIGNER; timestamped: True"
check "it prints the real judge's verdict on the log" prints "check-real-pages: passed — play turn"
check "it prints the runtime the installed app ran on" prints "    runtime: .NET $RUNTIME_PIN, the pinned one"

begin "an installer that arrived readable by its owner alone, as a Windows share leaves it"
chmod 700 "$HANDOFF/$SETUP_NAME"
run "$HANDOFF"
check "it exits 0" test "$STATUS" = 0
check "the collected file is readable by everyone, so the web server can serve it" test "$(ls -l "$DOWNLOADS/$SETUP_NAME" | cut -c1-10)" = "-rw-r--r--"

begin "a second run at the same version replaces the first installer"
run "$HANDOFF"
printf 'a later installer\n' > "$HANDOFF/$SETUP_NAME"
later="$(shasum -a 256 "$HANDOFF/$SETUP_NAME" | cut -d' ' -f1)"
printf 'sha256: %s\r\nexit: 0\r\n' "$later" > "$HANDOFF/result/setup.txt"
sums
run "$HANDOFF"
check "it exits 0" test "$STATUS" = 0
check "the folder holds the later installer" test "$(cat "$DOWNLOADS/$SETUP_NAME")" = "a later installer"
check "and one Setup.exe" test "$(find "$DOWNLOADS" -name '*-Setup.exe' | wc -l | tr -d ' ')" = 1
check "and CHECKSUMS.txt checks" sh -c "cd '$DOWNLOADS' && shasum -a 256 -c ../CHECKSUMS.txt >/dev/null 2>&1"

echo "=== $SCRIPT_NAME: the folder is the one the PC wrote"

begin "REFUSAL: a SHA256SUMS line that does not match (a result file changed on the way)"
printf 'exit: 0\r\nedited\r\n' > "$HANDOFF/result/run.txt"
refuses "does not match its SHA256SUMS line" "$HANDOFF"

begin "REFUSAL: a SHA256SUMS line that does not match (the installer changed on the way)"
printf 'more bytes\n' >> "$HANDOFF/$SETUP_NAME"
refuses "does not match its SHA256SUMS line" "$HANDOFF"

begin "REFUSAL: a file SHA256SUMS does not name"
printf 'added later\n' > "$HANDOFF/result/extra.txt"
refuses "SHA256SUMS does not name exactly the files in the folder" "$HANDOFF"

begin "REFUSAL: a file SHA256SUMS names that is not there"
rm "$HANDOFF/result/machine.txt"
refuses "SHA256SUMS does not name exactly the files in the folder" "$HANDOFF"

begin "REFUSAL: no SHA256SUMS"
rm "$HANDOFF/SHA256SUMS"
refuses "the hand-off folder has no SHA256SUMS" "$HANDOFF"

begin "REFUSAL: no folder at the path given"
refuses "no hand-off folder at" "$CASE/not-there"

echo "=== $SCRIPT_NAME: the file name carries the version"

begin "REFUSAL: a file name without the version"
mv "$HANDOFF/$SETUP_NAME" "$HANDOFF/ChordAva-x86_64-Setup.exe"
sums
refuses "must hold exactly $SETUP_NAME" "$HANDOFF"

begin "REFUSAL: an installer for another version"
mv "$HANDOFF/$SETUP_NAME" "$HANDOFF/ChordAva-8.8.8-x86_64-Setup.exe"
sums
refuses "must hold exactly $SETUP_NAME" "$HANDOFF"

begin "REFUSAL: no Setup.exe"
rm "$HANDOFF/$SETUP_NAME"
sums
refuses "the hand-off folder holds no Setup.exe" "$HANDOFF"

echo "=== $SCRIPT_NAME: the record is this file's"

begin "REFUSAL: a run that did not finish"
printf 'timed out after 600 s\r\n' > "$HANDOFF/result/done.txt"
sums
refuses "the clean machine's run did not finish" "$HANDOFF"

begin "REFUSAL: a record of another installer"
printf 'sha256: %s\r\nexit: 0\r\n' "0000000000000000000000000000000000000000000000000000000000000000" > "$HANDOFF/result/setup.txt"
sums
refuses "the record is not this file's" "$HANDOFF"

begin "REFUSAL: a log that never reached the app's exit state"
grep -v 'app exit state: done' "$HERE/test-fixtures/real-pages-passing-log.txt" > "$HANDOFF/result/shell-log.txt"
sums
refuses "did not reach 'app exit state: done'" "$HANDOFF"

echo "=== $SCRIPT_NAME: it is signed"

begin "REFUSAL: an unsigned result when signing is required"
signatures "NotSigned" "Valid"
sums
refuses "did not read a Valid, timestamped signature on the setup: 'setup: NotSigned;" "$HANDOFF"

begin "REFUSAL: an installed app whose signature the machine does not trust"
signatures "Valid" "UnknownError"
sums
refuses "did not read a Valid, timestamped signature on the installed app: 'installed app: UnknownError;" "$HANDOFF"

begin "REFUSAL: signatures with no timestamp"
signatures "Valid" "Valid" "False"
sums
refuses "did not read a Valid, timestamped signature on the setup" "$HANDOFF"

begin "REFUSAL: a result with no signature.txt"
rm "$HANDOFF/result/signature.txt"
sums
refuses "the result has no signature.txt" "$HANDOFF"

echo "=== $SCRIPT_NAME: its toolchain and its pages"

begin "REFUSAL: a wrong version line"
printf 'exit: 0\r\nversion line: Sharpee 1.2.3 · Chord 6.6.6\r\n' > "$HANDOFF/result/toolchain.txt"
sums
refuses "toolchain version mismatch" "$HANDOFF"

begin "REFUSAL: a log that fails the judge"
grep -v 'game errors: the Play page threw' "$HERE/test-fixtures/real-pages-passing-log.txt" > "$HANDOFF/result/shell-log.txt"
sums
refuses "the installed app's real pages did not pass the judge here" "$HANDOFF"

echo "=== $SCRIPT_NAME: it ran on the pinned .NET runtime"

begin "REFUSAL: an installed app that ran on another .NET runtime, as the 3.1.2 installer did"
app_log "5.5.4"
sums
refuses "the installed app did not run on the pinned .NET runtime" "$HANDOFF"
check "and both runtimes are named" sh -c "grep -qF '.NET 5.5.4' '$CASE/stderr' && grep -qF '.NET $RUNTIME_PIN' '$CASE/stderr'"

begin "REFUSAL: a log that passes the judge and has no host line"
cp "$HERE/test-fixtures/real-pages-passing-log.txt" "$HANDOFF/result/shell-log.txt"
sums
refuses "the installed app did not run on the pinned .NET runtime" "$HANDOFF"
check "and the reason is given" says "has no host line"

begin "REFUSAL: a checkout whose project file pins no runtime"
printf '<Project>\n</Project>\n' > "$TREE/tools/ide/PaneHost/PaneHost.csproj"
refuses "the installed app did not run on the pinned .NET runtime" "$HANDOFF"
check "and the reason is given" says "sets no RuntimeFrameworkVersion"

printf '\n%s passing, %s failures\n' "$passed" "$failed"
[ "$failed" = 0 ]
