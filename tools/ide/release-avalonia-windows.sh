#!/usr/bin/env bash
# release-avalonia-windows.sh — collect the Chord Ava Setup.exe that the Windows
# PC packed, signed and proved on a clean machine into the release folder,
# beside the macOS disk images and the Linux AppImage. Runs on the Mac.
#
# Public interface:
#   release-avalonia-windows.sh <hand-off folder> [--version X.Y.Z]
#     <hand-off folder>  the folder tools/ide/windows/run-clean.sh --release
#                        wrote on the PC and a person carried here: the
#                        Setup.exe, result/ (the clean machine's record) and
#                        SHA256SUMS over every file in it
#     --version          the app's version (default: tools/ide/project.yml's)
#   Produces release-avalonia/<version>/downloads/ChordAva-<version>-x86_64-Setup.exe
#   and rewrites release-avalonia/<version>/CHECKSUMS.txt.
#   Exit 0: collected; the last line is "=== Done — Chord Ava <version> for Windows".
#   Exit 1: refused; the reason is on standard error and nothing was collected.
# Owner context: tools/ide — Windows release tooling for the Avalonia desktop head.
#
# A DRIVER, NOT A SECOND PIPELINE, as release-avalonia.sh is for macOS and
# release-avalonia-linux.sh for Linux. package-avalonia-windows.sh packs and
# signs on the PC, and windows/run-clean.sh installs, runs and judges there.
# This script builds nothing and signs nothing. It adds the one thing those
# stop short of: the proven file placed in the release folder.
#
# NOTHING IS COLLECTED THAT HAS NOT LAUNCHED ON WINDOWS. The Setup.exe is
# collected only when all of these hold, each read from the folder that arrived:
#   1. THE FOLDER IS THE ONE THE PC WROTE. Every file in it is named in
#      SHA256SUMS and matches its line, so neither the installer nor its record
#      changed on the way.
#   2. THE RECORD IS THIS FILE'S. The clean machine finished, the file it
#      installed has this Setup.exe's SHA-256, and the installed app's run
#      reached "app exit state: done".
#   3. IT IS SIGNED (the Windows plan's D-5). The clean machine read a Valid,
#      timestamped signature on Setup.exe and on the installed executable.
#   4. ITS TOOLCHAIN IS THIS WORKSPACE'S. The installed toolchain's version line
#      equals this checkout's, so the Windows file pairs with the same platform
#      the macOS and Linux files of this version carry.
#   5. ITS REAL PAGES PASS HERE. check-real-pages.sh --log judges the arrived
#      log again, on this machine, with this checkout's judge.
#   6. ITS NAME CARRIES THE VERSION, since a release folder holds one version.
#   7. IT RAN ON THE PINNED .NET RUNTIME. The Mac never sees the PC's publish,
#      so check-runtime-pin.sh reads the runtime from the arrived log's host
#      line and compares it with the one this checkout's PaneHost.csproj pins.
#
# WHAT THIS DOES NOT REPEAT. run-clean.sh's judge also checks that the clean
# machine had no toolchain on PATH, that the app used its bundled toolchain and
# that no process outlived the run. Those are judged once, on the PC, before
# the folder is written; they are not judged again here.
#
# Everything is checked before release-collect.sh is called, and that script
# is the only thing that writes. A refusal leaves the release folder as it was.
set -euo pipefail

readonly IDE_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
readonly REPO_ROOT="$(cd -- "$IDE_DIR/../.." && pwd)"
readonly PACK_ID="ChordAva"
readonly ARCH="x86_64"
readonly USAGE="usage: release-avalonia-windows.sh <hand-off folder> [--version X.Y.Z]"

die() { printf '\nrelease-avalonia-windows: %s\n' "$*" >&2; exit 1; }
say() { printf '\n=== %s\n' "$*"; }

# recorded <file> <label> — the value of the first "<label>: " line of a result
# file, without the carriage returns Windows PowerShell writes. Empty if absent.
recorded() { tr -d '\r' < "$1" | sed -n "s/^$2: //p" | head -1; }

# --- Arguments -----------------------------------------------------
HANDOFF=""
VERSION=""
while [ $# -gt 0 ]; do
  case "$1" in
    --version) [ $# -ge 2 ] || die "--version needs a value ($USAGE)"; VERSION="$2"; shift 2 ;;
    -*)        die "unknown argument '$1' ($USAGE)" ;;
    *)         [ -z "$HANDOFF" ] || die "unexpected extra argument '$1' ($USAGE)"; HANDOFF="${1%/}"; shift ;;
  esac
done
[ -n "$HANDOFF" ] || die "$USAGE"
[ -n "$VERSION" ] || VERSION="$(sed -n 's/^ *CFBundleShortVersionString: *"\{0,1\}\([0-9][0-9.]*\)"\{0,1\} *$/\1/p' "$IDE_DIR/project.yml" | head -1)"
[ -n "$VERSION" ] || die "could not read CFBundleShortVersionString from project.yml; pass --version."
case "$VERSION" in *[!0-9.]*) die "'$VERSION' is not a version." ;; esac
command -v shasum >/dev/null || die "shasum is not on PATH."

# --- The folder that arrived ---------------------------------------
[ -d "$HANDOFF" ] || die "no hand-off folder at '$HANDOFF'."
readonly RESULT="$HANDOFF/result"
[ -f "$HANDOFF/SHA256SUMS" ] || die "the hand-off folder has no SHA256SUMS, so nothing says what the PC wrote. Nothing was collected."
[ -d "$RESULT" ] || die "the hand-off folder has no result/ folder: there is no record of a clean-machine run. Nothing was collected."

readonly SETUP="$HANDOFF/$PACK_ID-$VERSION-$ARCH-Setup.exe"
FOUND="$(find "$HANDOFF" -maxdepth 1 -type f -name '*-Setup.exe' | LC_ALL=C sort)"
[ -n "$FOUND" ] || die "the hand-off folder holds no Setup.exe. Nothing was collected."
[ "$FOUND" = "$SETUP" ] || die "the hand-off folder must hold exactly $(basename "$SETUP"), the installer for version $VERSION, and it holds:
$(printf '%s\n' "$FOUND" | sed 's|.*/|  |')
  A release folder holds one version. Nothing was collected."
[ -s "$SETUP" ] || die "$(basename "$SETUP") is empty. Nothing was collected."

# --- 1. The folder is the one the PC wrote -------------------------
say "Chord Ava $VERSION for Windows — checking the hand-off folder"
LISTED="$(tr -d '\r' < "$HANDOFF/SHA256SUMS" | sed -n 's/^[0-9a-f]\{64\} [ *]//p' | LC_ALL=C sort)"
PRESENT="$(cd "$HANDOFF" && find . -type f ! -name SHA256SUMS ! -name '.DS_Store' | sed 's|^\./||' | LC_ALL=C sort)"
[ "$LISTED" = "$PRESENT" ] || die "SHA256SUMS does not name exactly the files in the folder.
  it names:
$(printf '%s\n' "$LISTED" | sed 's/^/    /')
  the folder holds:
$(printf '%s\n' "$PRESENT" | sed 's/^/    /')
  Nothing was collected."
( cd "$HANDOFF" && shasum -a 256 -c SHA256SUMS ) \
  || die "a file in the hand-off folder does not match its SHA256SUMS line (above). Nothing was collected."

# --- 2. The record is this file's ----------------------------------
for needed in done.txt setup.txt run.txt toolchain.txt signature.txt shell-log.txt; do
  [ -f "$RESULT/$needed" ] || die "the result has no $needed. Nothing was collected."
done
DONE_LINE="$(tr -d '\r' < "$RESULT/done.txt" | head -1)"
[ "$DONE_LINE" = "ok" ] || die "the clean machine's run did not finish: result/done.txt reads '${DONE_LINE}'. Nothing was collected."
readonly SETUP_SHA="$(shasum -a 256 "$SETUP" | cut -d' ' -f1)"
INSTALLED_SHA="$(recorded "$RESULT/setup.txt" sha256)"
[ "$INSTALLED_SHA" = "$SETUP_SHA" ] || die "the clean machine installed a file whose SHA-256 is '${INSTALLED_SHA:-unrecorded}', and this Setup.exe is $SETUP_SHA: the record is not this file's. Nothing was collected."
SETUP_EXIT="$(recorded "$RESULT/setup.txt" exit)"
[ "$SETUP_EXIT" = "0" ] || die "Setup.exe exited '${SETUP_EXIT:-unrecorded}' on the clean machine. Nothing was collected."
RUN_EXIT="$(recorded "$RESULT/run.txt" exit)"
[ "$RUN_EXIT" = "0" ] || die "the installed app's run exited '${RUN_EXIT:-unrecorded}' on the clean machine. Nothing was collected."
grep -qF -- 'app exit state: done' "$RESULT/shell-log.txt" \
  || die "the installed app's run did not reach 'app exit state: done'. Nothing was collected."

# --- 3. It is signed -----------------------------------------------
for signed in "setup" "installed app"; do
  tr -d '\r' < "$RESULT/signature.txt" | grep -q -- "^$signed: Valid; signer: ..*; timestamped: True$" \
    || die "the clean machine did not read a Valid, timestamped signature on the $signed: '$(tr -d '\r' < "$RESULT/signature.txt" | grep -- "^$signed: " || echo 'no line')'. Nothing was collected."
done

# --- 4. Its toolchain is this workspace's --------------------------
DEVKIT_VERSION="$(sed -n 's/^ *"version": *"\([0-9][0-9.]*\)".*/\1/p' "$REPO_ROOT/packages/devkit/package.json" | head -1)"
CHORD_VERSION="$(sed -n "s/^export const CHORD_LANGUAGE_VERSION = '\([0-9][0-9.]*\)'.*/\1/p" "$REPO_ROOT/packages/chord/src/version.ts" | head -1)"
[ -n "$DEVKIT_VERSION" ] || die "could not read the version from packages/devkit/package.json."
[ -n "$CHORD_VERSION" ] || die "could not read CHORD_LANGUAGE_VERSION from packages/chord/src/version.ts."
readonly EXPECTED_VERSION_LINE="Sharpee $DEVKIT_VERSION · Chord $CHORD_VERSION"
VERSION_LINE="$(recorded "$RESULT/toolchain.txt" "version line")"
[ "$VERSION_LINE" = "$EXPECTED_VERSION_LINE" ] || die "toolchain version mismatch.
  this workspace is:            $EXPECTED_VERSION_LINE
  the installed app reported:   ${VERSION_LINE:-<nothing>}
  Nothing was collected."

# --- 5. Its real pages pass here -----------------------------------
say "Judging the installed app's log on this machine"
bash "$IDE_DIR/check-real-pages.sh" --log "$RESULT/shell-log.txt" \
  || die "the installed app's real pages did not pass the judge here (reason above). Nothing was collected."

# --- 7. It ran on the pinned .NET runtime --------------------------
bash "$IDE_DIR/check-runtime-pin.sh" --log "$RESULT/shell-log.txt" \
  || die "the installed app did not run on the pinned .NET runtime (reason above). Nothing was collected."

# --- Collect -------------------------------------------------------
say "Collecting release-avalonia/$VERSION/"
bash "$IDE_DIR/release-collect.sh" "$VERSION" --kind exe "$SETUP" \
  || die "could not collect the Setup.exe into release-avalonia/$VERSION/."
# A folder carried over a Windows share arrives readable by its owner alone, and
# the copy keeps that. The upload keeps permissions too, so the web server
# would refuse the file. The collected file is made readable by everyone, as
# the disk images beside it are. (Same root as release-collect.sh's.)
readonly COLLECTED="${CHORD_AVA_RELEASE_ROOT:-$IDE_DIR/release-avalonia}/$VERSION/downloads/$(basename "$SETUP")"
chmod 644 "$COLLECTED" || die "collected $(basename "$SETUP") but could not make it readable by the web server."

echo
echo "    Setup.exe: $(basename "$SETUP"), $(wc -c < "$SETUP" | tr -d ' ') bytes, sha256 $SETUP_SHA"
tr -d '\r' < "$RESULT/signature.txt" | sed 's/^/    signature — /'
echo "    installed toolchain: $VERSION_LINE"
[ ! -f "$RESULT/commit.txt" ] || echo "    packed at commit: $(tr -d '\r' < "$RESULT/commit.txt" | head -1)"
say "Done — Chord Ava $VERSION for Windows"
