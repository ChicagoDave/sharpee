#!/usr/bin/env bash
# package-avalonia-linux.sh — build the shippable Linux x86_64 AppImage of
# Chord Ava (the Avalonia desktop head, PaneHost), from this Mac.
#
# Public interface:
#   package-avalonia-linux.sh [--version X.Y.Z] [--out DIR]
#     --version   the app's version (default: CFBundleShortVersionString in
#                 tools/ide/project.yml, the line every head's packaging reads)
#     --out       where the named artifact is written
#                 (default: tools/ide/release-avalonia/linux-x86_64, gitignored)
#   Produces <out>/ChordAva-<version>-x86_64.AppImage.
#   Environment: CHORD_AVA_LINUX_OUT, CHORD_AVA_LINUX_TOOLCHAIN and
#   CHORD_AVA_LINUX_IMAGE, as tools/ide/linux/run-in-container.sh reads them.
# Owner context: tools/ide — Linux release tooling for the Avalonia desktop head.
#
# NOT package-avalonia.sh's COPY. That script builds a macOS .app and is shaped
# by signing, notarization and Apple's bundle layout; this one has none of those
# and is shaped by a container. They share the vendored-toolchain script and the
# web bundles' build scripts, each of which has one owner, and no code of their
# own, which is the rule package-avalonia.sh's header states for its own sibling.
#
# THE RECIPE:
#
#   host:       build the editor bridge and the Documentation tab bundle,
#               assemble the Linux toolchain
#   container:  dotnet publish linux-x64, self-contained
#   host:       check the publish carries the pinned .NET runtime
#   host:       stage the product assets, the toolchain and the bundle marker
#               beside the published app
#   container:  vpk pack  →  an AppImage
#   container:  prove the packed toolchain, in the runtime image
#
# WHY THE STAGING IS A HOST STEP. The toolchain is assembled on macOS by design
# (vendor-toolchain.sh) and the web bundles are plain files; copying them needs
# no Linux. Everything that COMPILES, PACKS or RUNS Linux code is in the
# container, through run-in-container.sh.
#
# UNSIGNED, DELIBERATELY (David, 2026-12-03). Linux has no OS-enforced code
# signing; the artifact's SHA-256 is published beside it instead.
#
# THIS SCRIPT STOPS SHORT OF THE LAUNCH PROOF, as package-avalonia.sh stops short
# of notarization. `run-in-container.sh packaged-exit-state <story-folder>`
# launches what this packed; the release driver runs it.
set -euo pipefail

readonly IDE_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
readonly REPO_ROOT="$(cd -- "$IDE_DIR/../.." && pwd)"
readonly CONTAINER="$IDE_DIR/linux/run-in-container.sh"
readonly PACK_ID="ChordAva"
readonly ARCH="x86_64"
# The same file name RepoPaths.LinuxBundleMarker reads (PaneHost/Hosting/RepoPaths.cs).
# A package without it is, to the app, a checkout build that finds no assets.
readonly BUNDLE_MARKER="chord-ava.bundle"

die()  { echo "package-avalonia-linux: $*" >&2; exit 1; }
step() { printf '\n  → %s\n' "$*"; }

# --- Arguments -----------------------------------------------------
readonly USAGE="usage: package-avalonia-linux.sh [--version X.Y.Z] [--out DIR]"
VERSION=""
ARTIFACT_DIR=""
while [ $# -gt 0 ]; do
  case "$1" in
    --version) [ $# -ge 2 ] || die "--version needs a value ($USAGE)"; VERSION="$2"; shift 2 ;;
    --out)     [ $# -ge 2 ] || die "--out needs a value ($USAGE)";     ARTIFACT_DIR="$2"; shift 2 ;;
    *) die "unknown argument '$1' ($USAGE)" ;;
  esac
done

[ -n "$VERSION" ] || VERSION="$(sed -n 's/^ *CFBundleShortVersionString: *"\{0,1\}\([0-9][0-9.]*\)"\{0,1\} *$/\1/p' "$IDE_DIR/project.yml" | head -1)"
[ -n "$VERSION" ] || die "could not read CFBundleShortVersionString from project.yml; pass --version."
case "$VERSION" in *[!0-9.]*) die "'$VERSION' is not a version." ;; esac
[ -n "$ARTIFACT_DIR" ] || ARTIFACT_DIR="$IDE_DIR/release-avalonia/linux-$ARCH"

readonly OUT="${CHORD_AVA_LINUX_OUT:-$HOME/Library/Caches/net.sharpee.panehost/linux/out}"
readonly TOOLCHAIN="${CHORD_AVA_LINUX_TOOLCHAIN:-$HOME/Library/Caches/net.sharpee.panehost/linux/stage/toolchain}"
readonly PUBLISH="$OUT/publish"
readonly PRODUCT_ASSETS="$IDE_DIR/PaneHost/Resources"
readonly ARTIFACT="$ARTIFACT_DIR/$PACK_ID-$VERSION-$ARCH.AppImage"

# vendor-toolchain.sh writes to <its argument>/toolchain, and this script gives
# it the parent of TOOLCHAIN. A directory under any other name would be left
# as it is while the fresh toolchain is assembled beside it, and then staged.
[ "$(basename "$TOOLCHAIN")" = "toolchain" ] || die "CHORD_AVA_LINUX_TOOLCHAIN must name a directory called 'toolchain' (got '$TOOLCHAIN'): that is where vendor-toolchain.sh assembles it."

# --- Preconditions -------------------------------------------------
[ "$(uname -s)" = "Darwin" ] || die "this driver runs on the macOS build host (found $(uname -s)); the Linux work happens in its container."
command -v node >/dev/null || die "node is not on PATH (it builds the editor's lexer bridge and the Documentation tab)."
command -v docker >/dev/null || die "docker is not on PATH."
[ -f "$REPO_ROOT/packages/devkit/dist/cli.js" ] || die "packages/devkit/dist/cli.js is missing. Run ./repokit build first: the toolchain is assembled from the built workspace."

echo "=== Packaging the Avalonia desktop head for Linux ==="
echo "    Chord Ava $VERSION · linux-x64 · packId $PACK_ID"
echo "    → $ARTIFACT"

# An artifact from an earlier run at this version is removed FIRST, so a run
# that stops partway leaves no file under the release name looking current.
rm -f "$ARTIFACT"

# The workspace's own version line, which the packed toolchain must repeat.
DEVKIT_VERSION="$(sed -n 's/^ *"version": *"\([0-9][0-9.]*\)".*/\1/p' "$REPO_ROOT/packages/devkit/package.json" | head -1)"
CHORD_VERSION="$(sed -n "s/^export const CHORD_LANGUAGE_VERSION = '\([0-9][0-9.]*\)'.*/\1/p" "$REPO_ROOT/packages/chord/src/version.ts" | head -1)"
[ -n "$DEVKIT_VERSION" ] || die "could not read the version from packages/devkit/package.json."
[ -n "$CHORD_VERSION" ] || die "could not read CHORD_LANGUAGE_VERSION from packages/chord/src/version.ts."
readonly EXPECTED_VERSION_LINE="Sharpee $DEVKIT_VERSION · Chord $CHORD_VERSION"

# --- 1. Host builds: the bridge, the Documentation tab, the toolchain ----
# Each is built by this run and never taken from disk on trust. A stale lexer
# bridge shipped four language releases old once (package-avalonia.sh records
# it), a stale Documentation tab shipped in Chord Ava 2.0.0 (GH #880), and a
# stale toolchain was collected into that release once too (GH #869).
step "Building the editor's lexer bridge"
readonly LEXER_SRC="$IDE_DIR/editor-bridge/dist/lexer-server.js"
# The completion service (ADR-415 D8), built by the same build.mjs.
readonly COMPLETION_SRC="$IDE_DIR/editor-bridge/dist/completion-server.js"
rm -f "$LEXER_SRC" "$COMPLETION_SRC"
node "$IDE_DIR/editor-bridge/build.mjs" >/dev/null \
  || die "the editor's lexer bridge failed to build ($IDE_DIR/editor-bridge/build.mjs)."
[ -s "$LEXER_SRC" ] || die "the bridge build reported success but wrote no $LEXER_SRC."
[ -s "$COMPLETION_SRC" ] || die "the bridge build reported success but wrote no $COMPLETION_SRC."

step "Building the Documentation tab bundle"
[ -f "$IDE_DIR/web/docs-tab/build.mjs" ] || die "no $IDE_DIR/web/docs-tab/build.mjs — the Documentation tab cannot be rebuilt."
# Two assertions, because build-docs-tab.sh has three ways to exit 0 without
# building (no node, no build.mjs, or a failed build under DOCS_TAB_OPTIONAL=1),
# each of which prints a warning in place of the build's own closing line. So
# that line is required: "docs tab: N pages … (Chord X)" is printed only by a
# build that ran to its end in THIS run. (A file-time check was tried first and
# is wrong: a rebuild whose output is identical leaves the files' times alone.)
DOCS_BUILD_OUTPUT="$(env -u DOCS_TAB_OPTIONAL bash "$IDE_DIR/build-docs-tab.sh" 2>&1)" \
  || { echo "$DOCS_BUILD_OUTPUT" >&2; die "the Documentation tab bundle failed to build."; }
case "$DOCS_BUILD_OUTPUT" in
  *"docs tab: "*" pages "*"(Chord $CHORD_VERSION)"*) ;;
  *) echo "$DOCS_BUILD_OUTPUT" >&2
     die "build-docs-tab.sh exited 0 without building the bundle for Chord $CHORD_VERSION (output above).
  The bundle on disk is from an earlier build and must not be shipped as this one's." ;;
esac
DOCS_CHORD_VERSION="$(sed -n 's/.*"chordLanguageVersion":"\([0-9][0-9.]*\)".*/\1/p' "$PRODUCT_ASSETS/docs-tab/docs-index.json" | head -1)"
[ "$DOCS_CHORD_VERSION" = "$CHORD_VERSION" ] || die "the Documentation tab bundle documents Chord '${DOCS_CHORD_VERSION:-unknown}', and the workspace is Chord $CHORD_VERSION."
echo "    docs-tab documents Chord $DOCS_CHORD_VERSION, the workspace's own"

step "Assembling the Linux toolchain ($ARCH)"
# From the repository root: vendor-toolchain.sh's pnpm deploy runs in the
# caller's working directory (GH #703).
( cd "$REPO_ROOT" && bash "$IDE_DIR/vendor-toolchain.sh" "$(dirname "$TOOLCHAIN")" --target linux --arch "$ARCH" --force ) \
  || die "the Linux toolchain failed to assemble."
[ -x "$TOOLCHAIN/bin/sharpee" ] || die "vendor-toolchain.sh reported success and left no $TOOLCHAIN/bin/sharpee."

# --- 2. Publish, in the container ----------------------------------
step "Publishing PaneHost for linux-x64"
bash "$CONTAINER" publish --version "$VERSION" || die "the Linux publish failed."
[ -x "$PUBLISH/PaneHost" ] || die "the publish reported success and left no $PUBLISH/PaneHost."
# The runtime the app carries is the pinned one. Checked here, before anything
# is staged or packed, so a publish on another runtime costs seconds.
bash "$IDE_DIR/check-runtime-pin.sh" "$PUBLISH" \
  || die "the publish does not carry the pinned .NET runtime (reason above). Nothing was packed."

# --- 3. Stage the product assets beside the app --------------------
# Beside the executable, because that directory is what RepoPaths resolves
# assets under once it finds the marker. fernhill is deliberately NOT here, for
# the reason package-avalonia.sh gives: a shipped app must not carry someone
# else's test story.
step "Staging product assets, the toolchain and the bundle marker"
for asset in testing-surface docs-tab play-themes; do
  [ -d "$PRODUCT_ASSETS/$asset" ] || die "missing product asset: $PRODUCT_ASSETS/$asset"
  rm -rf "${PUBLISH:?}/$asset"
  cp -a "$PRODUCT_ASSETS/$asset" "$PUBLISH/$asset"
done
mkdir -p "$PUBLISH/editor-bridge"
cp "$LEXER_SRC" "$PUBLISH/editor-bridge/lexer-server.js"
cp "$COMPLETION_SRC" "$PUBLISH/editor-bridge/completion-server.js"
rm -rf "${PUBLISH:?}/toolchain"
cp -a "$TOOLCHAIN" "$PUBLISH/toolchain"
# The marker's content is for a person reading it; the app only asks whether
# the file exists.
printf 'Chord Ava %s (linux-%s)\n' "$VERSION" "$ARCH" > "$PUBLISH/$BUNDLE_MARKER"
for staged in testing-surface docs-tab play-themes editor-bridge/lexer-server.js editor-bridge/completion-server.js toolchain/bin/sharpee toolchain/node/bin/node "$BUNDLE_MARKER"; do
  [ -e "$PUBLISH/$staged" ] || die "staging left no $PUBLISH/$staged."
done
echo "    testing-surface, docs-tab, play-themes, editor-bridge/lexer-server.js, editor-bridge/completion-server.js, toolchain, $BUNDLE_MARKER"
# The bundled fonts' licences, as files a person can open (issue 909): staged
# beside the app, then checked there, which is the folder the pack takes whole.
bash "$IDE_DIR/stage-font-licences.sh" "$PUBLISH" \
  || die "the bundled fonts' licences could not be staged (reason above). A font must not ship without its licence."
bash "$IDE_DIR/stage-font-licences.sh" --check "$PUBLISH" \
  || die "staging left the bundled fonts' licences incomplete (reason above)."

# --- 4. Pack, in the container -------------------------------------
step "Packing with vpk (unsigned)"
bash "$CONTAINER" pack --version "$VERSION" || die "the Linux pack failed."
readonly PACKED="$OUT/pack/Releases/$PACK_ID.AppImage"
[ -s "$PACKED" ] || die "the pack reported success and left no $PACKED."

# --- 5. Prove the packed toolchain ---------------------------------
# The same two assertions package-avalonia.sh makes of the macOS bundle, against
# the toolchain INSIDE the packed AppImage and in the runtime image, which has
# no Node, no .NET and no checkout:
#   1. REAL PATH. It scaffolds and builds a story with nothing to help it.
#   2. EXACT PAIRING (ADR-279 D4). Its version line is the workspace's own. This
#      is the check a stale toolchain trips, and the one GH #869 lacked.
step "Proving the packed toolchain"
PROOF_LOG="$OUT/packaged-toolchain.log"
bash "$CONTAINER" packaged-toolchain > "$PROOF_LOG" 2>&1 \
  || { cat "$PROOF_LOG" >&2; die "the packed toolchain failed the real-path test (output above).
  This AppImage cannot build a story and must not ship."; }
grep -E '✓|PASS' "$PROOF_LOG" | sed 's/^/    /'
PACKED_VERSION_LINE="$(sed -n 's/^ *✓ sharpee --version → \(.*\)$/\1/p' "$PROOF_LOG" | head -1)"
[ "$PACKED_VERSION_LINE" = "$EXPECTED_VERSION_LINE" ] || die "toolchain version mismatch.
  the workspace is:        $EXPECTED_VERSION_LINE
  the AppImage reports:    ${PACKED_VERSION_LINE:-<nothing>}
  The AppImage carries a toolchain other than the one this checkout describes —
  usually a stale packages/*/dist. Run ./repokit build, then package again."
echo "    packed toolchain is the workspace's own: $PACKED_VERSION_LINE"

# --- 6. Name the artifact ------------------------------------------
step "Writing $ARTIFACT"
mkdir -p "$ARTIFACT_DIR"
cp "$PACKED" "$ARTIFACT"
chmod +x "$ARTIFACT"

readonly BYTES="$(wc -c < "$ARTIFACT" | tr -d ' ')"
readonly SHA256="$(shasum -a 256 "$ARTIFACT" | cut -d' ' -f1)"
echo
echo "package-avalonia-linux: OK ($ARCH) — $ARTIFACT"
echo "    $BYTES bytes, sha256 $SHA256"
