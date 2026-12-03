#!/usr/bin/env bash
# release-collect-test.sh — the tests for release-collect.sh, run against a
# scratch release root so no real release folder is touched.
#
# Purpose: release-collect.sh exists because one platform's release run once
# would have deleted another's artifact, and its first version then let an old
# artifact linger instead. Each case asserts on the folder's actual contents
# afterwards: which files are there, their bytes, and what CHECKSUMS.txt lists.
#
# Public interface:
#   release-collect-test.sh        exit 0 when every case passes, 1 otherwise
#
# Owner context: tools/ide — release tooling for the Avalonia desktop head.
set -uo pipefail

readonly HERE="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
readonly SCRIPT="$HERE/release-collect.sh"

SCRATCH="$(mktemp -d)" || { echo "could not make a scratch directory" >&2; exit 1; }
[ -n "$SCRATCH" ] && [ -d "$SCRATCH" ] || { echo "no scratch directory" >&2; exit 1; }
trap 'rm -rf "$SCRATCH"' EXIT
export CHORD_AVA_RELEASE_ROOT="$SCRATCH/release"

passed=0
failed=0
pass() { passed=$((passed + 1)); printf '  ✓ %s\n' "$1"; }
fail() { failed=$((failed + 1)); printf '  ✗ %s — %s\n' "$1" "$2"; }

# check <name> <condition...> — one assertion, named.
check() {
  local name="$1"; shift
  if "$@"; then pass "$name"; else fail "$name" "condition false: $*"; fi
}

# snapshot — every file under the release root with its hash, and every
# directory, so "unchanged" includes a folder that was created or emptied.
snapshot() {
  ( cd "$SCRATCH" && { find release -type d 2>/dev/null | LC_ALL=C sort; find release -type f 2>/dev/null | LC_ALL=C sort | while IFS= read -r f; do shasum -a 256 "$f"; done; } )
}

# collects <name> <arguments...> — the call must exit 0.
collects() {
  local name="$1"; shift
  local output status=0
  output="$(bash "$SCRIPT" "$@" 2>&1)" || status=$?
  if [ "$status" = 0 ]; then pass "$name"; else fail "$name" "exit $status: $output"; fi
}

# refuses <name> <expected stderr text> <arguments...> — exit 1, the message,
# and the release root exactly as it was before the call.
refuses() {
  local name="$1" expected="$2"; shift 2
  local before after stderr status=0
  before="$(snapshot)"
  stderr="$(bash "$SCRIPT" "$@" 2>&1 >/dev/null)" || status=$?
  after="$(snapshot)"
  local problem=""
  [ "$status" = 1 ] || problem="exit $status, expected 1"
  case "$stderr" in *"$expected"*) ;; *) problem="${problem:+$problem; }stderr lacks '$expected': $stderr" ;; esac
  [ "$before" = "$after" ] || problem="${problem:+$problem; }the release folder changed"
  if [ -z "$problem" ]; then pass "$name"; else fail "$name" "$problem"; fi
}

verifies() { ( cd "$DOWNLOADS" && shasum -a 256 -c "$CHECKSUMS" >/dev/null 2>&1 ); }
lists() { [ "$(wc -l < "$CHECKSUMS" | tr -d ' ')" = "$1" ]; }

mkdir -p "$SCRATCH/built" "$SCRATCH/rebuilt"
printf 'arm64 disk image\n' > "$SCRATCH/built/ChordAva-9.9.9-arm64.dmg"
printf 'x86_64 disk image\n' > "$SCRATCH/built/ChordAva-9.9.9-x86_64.dmg"
printf 'appimage\n' > "$SCRATCH/built/ChordAva-9.9.9-x86_64.AppImage"
printf 'another version\n' > "$SCRATCH/built/ChordAva-9.9.8-arm64.dmg"
printf 'arm64 disk image, rebuilt\n' > "$SCRATCH/rebuilt/ChordAva-9.9.9-arm64.dmg"
: > "$SCRATCH/built/ChordAva-9.9.9-empty.dmg"

readonly DOWNLOADS="$CHORD_AVA_RELEASE_ROOT/9.9.9/downloads"
readonly CHECKSUMS="$CHORD_AVA_RELEASE_ROOT/9.9.9/CHECKSUMS.txt"
readonly ARM="$SCRATCH/built/ChordAva-9.9.9-arm64.dmg"
readonly INTEL="$SCRATCH/built/ChordAva-9.9.9-x86_64.dmg"
readonly APPIMAGE="$SCRATCH/built/ChordAva-9.9.9-x86_64.AppImage"

# all_refusals — every refusal, run once against an empty root and once against
# a populated folder, where "unchanged" has something to lose.
all_refusals() {
  refuses "no arguments" "usage: release-collect.sh"
  refuses "no --kind" "usage: release-collect.sh" 9.9.9 "$ARM" "$INTEL" "$APPIMAGE"
  refuses "a version that is not one" "'nine' is not a version" nine --kind dmg "$ARM"
  refuses "a kind that is not an extension" "is not a file extension" 9.9.9 --kind '*' "$ARM"
  refuses "an artifact that does not exist" "no artifact at" 9.9.9 --kind dmg "$SCRATCH/built/absent.dmg"
  refuses "an empty artifact" "is empty" 9.9.9 --kind dmg "$SCRATCH/built/ChordAva-9.9.9-empty.dmg"
  refuses "an artifact of another version" "does not carry version 9.9.9" 9.9.9 --kind dmg "$SCRATCH/built/ChordAva-9.9.8-arm64.dmg"
  refuses "an artifact of another kind" "is not a .dmg file" 9.9.9 --kind dmg "$APPIMAGE"
  refuses "a good artifact beside a bad one copies neither" "does not carry version 9.9.9" \
    9.9.9 --kind dmg "$ARM" "$SCRATCH/built/ChordAva-9.9.8-arm64.dmg"
}

echo "=== release-collect.sh refuses, with no release folder yet"
all_refusals

echo "=== release-collect.sh collects"
collects "the macOS run exits 0" 9.9.9 --kind dmg "$ARM" "$INTEL"
check "its two disk images are in downloads/" test -f "$DOWNLOADS/ChordAva-9.9.9-arm64.dmg" -a -f "$DOWNLOADS/ChordAva-9.9.9-x86_64.dmg"
check "CHECKSUMS.txt lists exactly those two" lists 2
check "and each line verifies against the folder" verifies

# The case the script exists for: a later run for another platform.
collects "the Linux run exits 0" 9.9.9 --kind AppImage "$APPIMAGE"
check "it adds its AppImage" test -f "$DOWNLOADS/ChordAva-9.9.9-x86_64.AppImage"
check "and the disk images are still there, byte for byte" cmp -s "$ARM" "$DOWNLOADS/ChordAva-9.9.9-arm64.dmg"
check "CHECKSUMS.txt now lists all three" lists 3
check "and each line verifies against the folder" verifies

echo "=== release-collect.sh refuses, with a populated release folder"
all_refusals

echo "=== a kind's set is replaced, and only that kind's"
# A macOS re-run of one architecture only, from a newer build: yesterday's
# other disk image must not stay behind to be uploaded as current.
collects "a macOS re-run with one rebuilt image exits 0" 9.9.9 --kind dmg "$SCRATCH/rebuilt/ChordAva-9.9.9-arm64.dmg"
check "the rebuilt image replaced the old one" cmp -s "$SCRATCH/rebuilt/ChordAva-9.9.9-arm64.dmg" "$DOWNLOADS/ChordAva-9.9.9-arm64.dmg"
check "the disk image this run did not give again is gone" test ! -e "$DOWNLOADS/ChordAva-9.9.9-x86_64.dmg"
check "the AppImage, another kind, is untouched" cmp -s "$APPIMAGE" "$DOWNLOADS/ChordAva-9.9.9-x86_64.AppImage"
check "CHECKSUMS.txt lists the two that remain" lists 2
check "and each line verifies, with the rebuilt image's hash" verifies
check "no temporary file is left in the folder" test -z "$(find "$CHORD_AVA_RELEASE_ROOT/9.9.9" -name '.*arriving*')"

# A file somebody else put there is checksummed too, never left unlisted; a
# dotfile is not.
printf 'placed by hand\n' > "$DOWNLOADS/ChordAva-9.9.9-notes.txt"
printf 'finder litter\n' > "$DOWNLOADS/.DS_Store"
collects "a run with a hand-placed file and a dotfile present exits 0" 9.9.9 --kind dmg "$SCRATCH/rebuilt/ChordAva-9.9.9-arm64.dmg" "$INTEL"
check "the hand-placed file is listed in CHECKSUMS.txt" grep -q 'ChordAva-9.9.9-notes.txt' "$CHECKSUMS"
check "the dotfile is not listed" sh -c "! grep -q 'DS_Store' '$CHECKSUMS'"
check "CHECKSUMS.txt lists the four real files" lists 4
check "and each line verifies" verifies

printf '\n%s passing, %s failures\n' "$passed" "$failed"
[ "$failed" = 0 ]
