#!/usr/bin/env bash
# release-avalonia-linux.sh — take Chord Ava for Linux x86_64 from source to a
# proven AppImage in the release folder, beside the macOS disk images.
#
# Public interface:
#   release-avalonia-linux.sh [--version X.Y.Z] [--story DIR] [--skip-distributions]
#     --version             the app's version (default: tools/ide/project.yml's)
#     --story               the story folder the launch proofs open
#                           (default: test-stories/orchard; it is copied, never written to).
#                           Its test tree needs two lines or more: the real-page
#                           judge picks a line other than the first.
#     --skip-distributions  do not repeat the per-distribution launches (they
#                           take about twenty minutes and inform the page's
#                           requirement line, not this artifact's fitness)
#   Produces release-avalonia/<version>/downloads/ChordAva-<version>-x86_64.AppImage
#   and rewrites release-avalonia/<version>/CHECKSUMS.txt.
#   Exit 0: collected. The last line is "=== Done — Chord Ava <version> for
#   Linux" when every distribution of the survey launched, or when the survey
#   was skipped. When a distribution did not launch, the Done line counts them
#   and the lines after it name each one with its verdict.
# Owner context: tools/ide — Linux release tooling for the Avalonia desktop head.
#
# A DRIVER, NOT A SECOND PIPELINE, as release-avalonia.sh is for macOS.
# package-avalonia-linux.sh owns building, staging, packing and the proof that
# the packed toolchain builds a story. This script adds what that one stops
# short of: the packed app LAUNCHED, and the artifact collected.
#
# NOTHING IS COLLECTED THAT HAS NOT LAUNCHED. The AppImage goes into the release
# folder only after its own payload has run the authoring loop to "app exit
# state: done" in the runtime image, which has no SDK, no Node and no checkout.
#
# UNSIGNED, AND NO UPDATE FEED, for the reasons package-avalonia-linux.sh and
# release-avalonia.sh give. vpk's .nupkg and feed files stay in the container's
# output directory and are not collected.
#
# WHAT THIS CANNOT PROVE, stated so a green run is not over-read: the container
# is an emulated x86_64 and cannot execute the AppImage FILE, only its payload.
# The file itself running, off FUSE, on an x86_64 kernel is the run in the
# QEMU guest (the Linux download plan's D-5, findings section 10), which is not
# this script's. Nothing here or there is real hardware.
#
# THE SURVEY REPORTS, AND THE LAST LINES REPEAT WHAT IT FOUND. A distribution
# that does not launch does not stop the collection: the survey's rows are what
# the download page's requirement line is chosen from, and a distribution the
# page does not name may fail without making the file unfit. But a failed row
# far above a plain "Done" is easy to miss, so the script ends by naming each
# distribution that did not launch (David's ruling, 2026-12-20; GH #983).
set -euo pipefail

readonly IDE_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
readonly REPO_ROOT="$(cd -- "$IDE_DIR/../.." && pwd)"
readonly CONTAINER="$IDE_DIR/linux/run-in-container.sh"
readonly PACK_ID="ChordAva"
readonly ARCH="x86_64"

die()  { printf '\nrelease-avalonia-linux: %s\n' "$*" >&2; exit 1; }
say()  { printf '\n=== %s\n' "$*"; }

# --- Arguments -----------------------------------------------------
readonly USAGE="usage: release-avalonia-linux.sh [--version X.Y.Z] [--story DIR] [--skip-distributions]"
VERSION=""
# orchard, not scullery: the launch is judged by check-real-pages.sh, which
# picks a line other than the first and plants its failing line in orchard's
# tree. scullery's tree has one line and fails that judge by design (#899).
STORY="$REPO_ROOT/test-stories/orchard"
DISTRIBUTIONS=1
while [ $# -gt 0 ]; do
  case "$1" in
    --version) [ $# -ge 2 ] || die "--version needs a value ($USAGE)"; VERSION="$2"; shift 2 ;;
    --story)   [ $# -ge 2 ] || die "--story needs a folder ($USAGE)";  STORY="${2%/}"; shift 2 ;;
    --skip-distributions) DISTRIBUTIONS=0; shift ;;
    *) die "unknown argument '$1' ($USAGE)" ;;
  esac
done
[ -n "$VERSION" ] || VERSION="$(sed -n 's/^ *CFBundleShortVersionString: *"\{0,1\}\([0-9][0-9.]*\)"\{0,1\} *$/\1/p' "$IDE_DIR/project.yml" | head -1)"
[ -n "$VERSION" ] || die "could not read CFBundleShortVersionString from project.yml; pass --version."
case "$VERSION" in *[!0-9.]*) die "'$VERSION' is not a version." ;; esac

# --- Preconditions -------------------------------------------------
# Everything the launch needs is checked before the packaging, which takes
# minutes: a story it cannot open, or a missing runtime image, costs seconds.
[ -d "$STORY" ] || die "no story folder at '$STORY'."
[ -n "$(find "$STORY" -maxdepth 1 -name '*.story' -print -quit)" ] || die "'$STORY' holds no .story file."
case "$(basename "$STORY")" in *"'"*) die "the story folder's name contains a single quote, which the launch does not pass through." ;; esac
command -v docker >/dev/null || die "docker is not on PATH."
docker info >/dev/null 2>&1 || die "the Docker engine is not running."
readonly RUNTIME_IMAGE="${CHORD_AVA_LINUX_RUNTIME_IMAGE:-chord-ava-linux-runtime:1}"
docker image inspect "$RUNTIME_IMAGE" >/dev/null 2>&1 \
  || die "no image '$RUNTIME_IMAGE'. Build it first: bash tools/ide/linux/run-in-container.sh image"

readonly ARTIFACT="$IDE_DIR/release-avalonia/linux-$ARCH/$PACK_ID-$VERSION-$ARCH.AppImage"
# The container's output directory, as run-in-container.sh reads it.
readonly LINUX_OUT="${CHORD_AVA_LINUX_OUT:-$HOME/Library/Caches/net.sharpee.panehost/linux/out}"
# What the launch proofs run: the packed file in the container's output directory.
readonly LAUNCHED="$LINUX_OUT/pack/Releases/$PACK_ID.AppImage"
# Where the survey writes one row per distribution: name | verdict | WebKitGTK | log.
readonly SURVEY_ROWS="$LINUX_OUT/distributions.txt"

say "$ARCH — Chord Ava $VERSION for Linux"
bash "$IDE_DIR/package-avalonia-linux.sh" --version "$VERSION" \
  || die "package-avalonia-linux.sh failed."
[ -s "$ARTIFACT" ] || die "packaging reported success but wrote no $ARTIFACT."

say "Launching the packed app in the runtime image"
bash "$CONTAINER" packaged-exit-state "$STORY" \
  || die "the packed app did not complete its launch (output above). Nothing was collected."

SURVEYED=0
NOT_LAUNCHED=""
if [ "$DISTRIBUTIONS" = 1 ]; then
  say "Launching the packed app on each distribution release"
  bash "$CONTAINER" packaged-distributions "$STORY" \
    || die "the per-distribution survey could not run (output above). Nothing was collected."
  # The rows are read now, before the collection, so the closing lines report
  # the survey this run made. A survey that says it ran and left no row has
  # reported nothing, and the page's requirement line would have no basis.
  # Counted as non-blank lines, so a file that is missing, empty or all blank
  # lines is refused by name. (`grep -c` exits 1 on a count of zero.)
  [ ! -f "$SURVEY_ROWS" ] || SURVEYED="$(grep -c . "$SURVEY_ROWS" || true)"
  [ "${SURVEYED:-0}" -gt 0 ] \
    || die "the per-distribution survey reported success and left no rows at $SURVEY_ROWS. Nothing was collected."
  # A row whose second field does not begin "launched:" is a distribution on
  # which the app did not launch: a failed launch, or an image that did not build.
  NOT_LAUNCHED="$(grep . "$SURVEY_ROWS" | grep -v '^[^|]* | launched: ' || true)"
fi

# The file that launched and the file being collected are two copies. They are
# compared, so "nothing is collected that has not launched" is checked and not
# merely true while nothing runs in between.
cmp -s "$LAUNCHED" "$ARTIFACT" \
  || die "the AppImage that launched ($LAUNCHED) is not the one named for release ($ARTIFACT). Nothing was collected."

say "Collecting release-avalonia/$VERSION/"
bash "$IDE_DIR/release-collect.sh" "$VERSION" --kind AppImage "$ARTIFACT" \
  || die "could not collect the AppImage into release-avalonia/$VERSION/."

if [ -n "$NOT_LAUNCHED" ]; then
  say "Done — Chord Ava $VERSION for Linux, with $(printf '%s\n' "$NOT_LAUNCHED" | grep -c .) of $SURVEYED distributions NOT launched:"
  printf '%s\n' "$NOT_LAUNCHED" | sed 's/^/    /'
  echo "    The AppImage was collected. The download page may name only a distribution whose row reads \"launched\"."
else
  [ "$DISTRIBUTIONS" = 0 ] || echo "    survey: all $SURVEYED distributions launched"
  say "Done — Chord Ava $VERSION for Linux"
fi
