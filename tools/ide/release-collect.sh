#!/usr/bin/env bash
# release-collect.sh — put one platform's finished Chord Ava artifacts into the
# release folder the server's downloads directory is uploaded from, and rewrite
# its checksums.
#
# Public interface:
#   release-collect.sh <version> --kind <extension> <artifact> [<artifact>...]
#     --kind   the file extension this call owns in the folder: `dmg` for the
#              macOS driver, `AppImage` for the Linux one. Every artifact given
#              must have it.
#   Makes release-avalonia/<version>/downloads/ hold, for that kind, EXACTLY the
#   artifacts given, and rewrites release-avalonia/<version>/CHECKSUMS.txt over
#   every file in downloads/.
#   Environment: CHORD_AVA_RELEASE_ROOT, the parent of the version folders
#   (default tools/ide/release-avalonia); set only by release-collect-test.sh.
# Owner context: tools/ide — release tooling for the Avalonia desktop head.
#
# ONE OWNER OF THE RELEASE FOLDER. The macOS driver (release-avalonia.sh) and
# the Linux driver (release-avalonia-linux.sh) each finish artifacts for the
# same version, at different times and possibly on different days. Until
# 2026-12-03 the macOS driver deleted the whole version folder before copying
# its disk images in and checksummed only `*.dmg`, so a Linux artifact placed
# there would have been removed by the next macOS run and never checksummed.
# Both drivers now hand their artifacts to this script and neither touches the
# folder itself.
#
# INVARIANTS:
#   1. A call owns one KIND and nothing else. Files of another kind are never
#      removed or changed, so one platform's run cannot delete another's file.
#   2. Within its kind, a call REPLACES THE SET: an earlier file of that kind
#      which this call does not give again is removed. That is what the macOS
#      driver's delete-the-folder step used to guarantee, kept for the kind
#      alone: a disk image from an earlier, different build can never sit in
#      the folder beside this run's and be uploaded as current.
#   3. CHECKSUMS.txt always covers every file in downloads/, whoever put it
#      there, so the upload (website/deploy-remote.sh --downloads) and the page
#      can never offer a file the checksums do not name. Dotfiles are neither
#      listed nor meant to be there.
#   4. A release folder holds one version. An artifact whose name does not
#      carry "-<version>-" is refused.
#   5. Everything is checked before anything is written, and each file arrives
#      under a temporary name and is moved into place, CHECKSUMS.txt last, so a
#      failure partway leaves no half-written artifact under its real name and
#      no truncated checksum file.
set -euo pipefail

readonly IDE_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
readonly USAGE="usage: release-collect.sh <version> --kind <extension> <artifact> [<artifact>...]"

die() { printf '\nrelease-collect: %s\n' "$*" >&2; exit 1; }

[ $# -ge 4 ] || die "$USAGE"
readonly VERSION="$1"; shift
[ "$1" = "--kind" ] || die "$USAGE"
readonly KIND="$2"; shift 2
case "$VERSION" in ''|*[!0-9.]*) die "'$VERSION' is not a version." ;; esac
case "$KIND" in ''|*[!A-Za-z0-9]*) die "'$KIND' is not a file extension." ;; esac
command -v shasum >/dev/null || die "shasum is not on PATH."

for artifact in "$@"; do
  [ -f "$artifact" ] || die "no artifact at '$artifact'."
  [ -s "$artifact" ] || die "'$artifact' is empty."
  case "$(basename "$artifact")" in
    .*) die "'$(basename "$artifact")' is a dotfile, which a release folder does not hold." ;;
  esac
  case "$(basename "$artifact")" in
    *"-$VERSION-"*) ;;
    *) die "'$(basename "$artifact")' does not carry version $VERSION in its name. A release folder holds one version." ;;
  esac
  case "$(basename "$artifact")" in
    *".$KIND") ;;
    *) die "'$(basename "$artifact")' is not a .$KIND file, and this call owns only that kind." ;;
  esac
done

readonly OUT="${CHORD_AVA_RELEASE_ROOT:-$IDE_DIR/release-avalonia}/$VERSION"
readonly DOWNLOADS="$OUT/downloads"
mkdir -p "$DOWNLOADS"

# Arrive under temporary names first: a copy that fails leaves the folder's
# real files exactly as they were.
ARRIVED=()
cleanup() { for partial in ${ARRIVED[@]+"${ARRIVED[@]}"}; do rm -f "$partial"; done; }
trap cleanup EXIT
for artifact in "$@"; do
  partial="$DOWNLOADS/.arriving-$(basename "$artifact")"
  ARRIVED+=("$partial")
  cp "$artifact" "$partial" || die "could not copy '$artifact'."
done

# Now the set of this kind becomes exactly what was given (invariant 2): the
# earlier files of the kind go, then the new ones take their names.
find "$DOWNLOADS" -maxdepth 1 -type f -name "*.$KIND" ! -name '.*' -exec rm -f {} +
for artifact in "$@"; do
  mv "$DOWNLOADS/.arriving-$(basename "$artifact")" "$DOWNLOADS/$(basename "$artifact")"
done
ARRIVED=()

# Over every file there, sorted by name so the file is stable between runs,
# written beside its place and moved in whole.
readonly NEW_CHECKSUMS="$OUT/.CHECKSUMS.txt.arriving"
( cd "$DOWNLOADS" && find . -maxdepth 1 -type f ! -name '.*' | sed 's|^\./||' | LC_ALL=C sort | while IFS= read -r name; do shasum -a 256 "$name"; done ) > "$NEW_CHECKSUMS" \
  || { rm -f "$NEW_CHECKSUMS"; die "could not write CHECKSUMS.txt."; }
[ -s "$NEW_CHECKSUMS" ] || { rm -f "$NEW_CHECKSUMS"; die "CHECKSUMS.txt came out empty."; }
mv "$NEW_CHECKSUMS" "$OUT/CHECKSUMS.txt"

printf '\n=== release-avalonia/%s/\n' "$VERSION"
ls -l "$DOWNLOADS"
cat "$OUT/CHECKSUMS.txt"
