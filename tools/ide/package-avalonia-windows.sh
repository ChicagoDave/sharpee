#!/usr/bin/env bash
# package-avalonia-windows.sh — build the Windows x64 installer (Setup.exe) of
# Chord Ava (the Avalonia desktop head, PaneHost), on a Windows host under Git Bash.
#
# Public interface:
#   package-avalonia-windows.sh [--version X.Y.Z] [--out DIR]
#     --version   the app's version (default: CFBundleShortVersionString in
#                 tools/ide/project.yml, the line every head's packaging reads)
#     --out       where the named artifact is written
#                 (default: tools/ide/release-avalonia/windows-x86_64, gitignored)
#   Produces <out>/ChordAva-<version>-x86_64-Setup.exe.
#   Environment:
#     CHORD_AVA_WINDOWS_OUT        the work directory (publish, pack, proof)
#     CHORD_AVA_WINDOWS_TOOLCHAIN  where the win32 toolchain is assembled; must be
#                                  a directory called `toolchain`
#     both default under %LOCALAPPDATA%\net.sharpee.panehost\.
# Owner context: tools/ide — Windows release tooling for the Avalonia desktop head.
#
# NOT package-avalonia-linux.sh's COPY. That script drives a container from a Mac;
# this one runs every step on the Windows host, because the Windows file is built
# on Windows and never cross-compiled (ADR-341 D7). They share the helpers that
# have one owner each (vendor-toolchain.sh, build-docs-tab.sh,
# stage-font-licences.sh, toolchain-realpath-test.sh) and no code of their own.
#
# WHY BASH, ON WINDOWS. Those helpers are bash, Git Bash is already required here
# by ./repokit, and a PowerShell packager would shell out to bash for each one or
# duplicate them.
#
# THE RECIPE:
#
#   1. build the editor bridge and the Documentation tab bundle, assemble the
#      win32 toolchain — each by this run, never taken from disk on trust
#   2. dotnet publish win-x64, self-contained, with the application icon
#   3. stage the product assets, the toolchain, the bundle marker and the font
#      licences beside the published app; refuse a symlink or junction there
#   4. vpk pack  →  Setup.exe and the full package
#   5. prove the PACKED bytes: unpack vpk's full package, and require the marker,
#      the licences, no link, the workspace's own version line, and a story
#      scaffolded and built by the packed toolchain with nothing else on PATH
#   6. name the artifact
#
# UNSIGNED HERE. Signing is the Windows plan's Phase 3 and David's decision D-5.
#
# THIS SCRIPT STOPS SHORT OF THE INSTALL PROOF, as the Linux packager stops short
# of the launch proof. tools/ide/windows/run-clean.sh installs what this packed
# on a clean machine and judges the installed app's run.
set -euo pipefail

readonly IDE_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
readonly REPO_ROOT="$(cd -- "$IDE_DIR/../.." && pwd)"
readonly PACK_ID="ChordAva"
readonly PACK_TITLE="Chord Ava"
readonly MAIN_EXE="PaneHost.exe"
readonly ARCH="x86_64"
readonly RID="win-x64"
# The same file name RepoPaths.WindowsBundleMarker reads (PaneHost/Hosting/RepoPaths.cs,
# where it is declared as LinuxBundleMarker's own value). An installed app without
# it is, to the app, a checkout build that finds no assets.
readonly BUNDLE_MARKER="chord-ava.bundle"

die()  { echo "package-avalonia-windows: $*" >&2; exit 1; }
step() { printf '\n  → %s\n' "$*"; }

# --- Arguments -----------------------------------------------------
readonly USAGE="usage: package-avalonia-windows.sh [--version X.Y.Z] [--out DIR]"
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
[ -n "$ARTIFACT_DIR" ] || ARTIFACT_DIR="$IDE_DIR/release-avalonia/windows-$ARCH"

# --- Preconditions -------------------------------------------------
# The host first: everything below, cygpath included, is Git Bash on Windows.
case "$(uname -s)" in
  MINGW*|MSYS*) ;;
  *) die "this packager runs on a Windows host under Git Bash (found $(uname -s)); the Windows file is never cross-compiled (ADR-341 D7)." ;;
esac
for tool in node dotnet vpk unzip; do
  command -v "$tool" >/dev/null || die "$tool is not on PATH."
done
[ -f "$REPO_ROOT/packages/devkit/dist/cli.js" ] || die "packages/devkit/dist/cli.js is missing. Run ./repokit build first: the toolchain is assembled from the built workspace."

if [ -z "${CHORD_AVA_WINDOWS_OUT:-}" ] || [ -z "${CHORD_AVA_WINDOWS_TOOLCHAIN:-}" ]; then
  [ -n "${LOCALAPPDATA:-}" ] || die "LOCALAPPDATA is not set; pass CHORD_AVA_WINDOWS_OUT and CHORD_AVA_WINDOWS_TOOLCHAIN."
  LOCAL_DATA="$(cygpath -u "$LOCALAPPDATA")/net.sharpee.panehost"
fi
readonly OUT="${CHORD_AVA_WINDOWS_OUT:-$LOCAL_DATA/windows/out}"
readonly TOOLCHAIN="${CHORD_AVA_WINDOWS_TOOLCHAIN:-$LOCAL_DATA/stage/toolchain}"
readonly PUBLISH="$OUT/publish"
readonly RELEASES="$OUT/pack/Releases"
readonly UNPACKED="$OUT/unpacked"
readonly PRODUCT_ASSETS="$IDE_DIR/PaneHost/Resources"
readonly ICON="$PRODUCT_ASSETS/app-icon/chord-ava.ico"
readonly ARTIFACT="$ARTIFACT_DIR/$PACK_ID-$VERSION-$ARCH-Setup.exe"

# vendor-toolchain.sh writes to <its argument>/toolchain, and this script gives
# it the parent of TOOLCHAIN. A directory under any other name would be left
# as it is while the fresh toolchain is assembled beside it, and then staged.
[ "$(basename "$TOOLCHAIN")" = "toolchain" ] || die "CHORD_AVA_WINDOWS_TOOLCHAIN must name a directory called 'toolchain' (got '$TOOLCHAIN'): that is where vendor-toolchain.sh assembles it."
[ -s "$ICON" ] || die "no application icon at $ICON. It is committed; tools/ide/make-windows-icon.py writes it."

echo "=== Packaging the Avalonia desktop head for Windows ==="
echo "    Chord Ava $VERSION · $RID · packId $PACK_ID"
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

# no_links <folder> <what it is> — refuse a symlink or a junction anywhere under
# the folder. Git Bash's find reports a junction as a link (measured 2026-12-13,
# vendor-toolchain.sh). A link in the payload either points into this checkout,
# which the installed app does not have, or is silently followed by the pack.
no_links() {
  local found
  found="$(find "$1" -type l 2>/dev/null | head -5)"
  [ -z "$found" ] || die "a symlink or junction is in $2:
$found
  The installed app must carry files only."
}

# --- 1. The bridge, the Documentation tab, the toolchain ------------
# Each is built by this run and never taken from disk on trust, for the reasons
# package-avalonia-linux.sh records (a stale bridge, GH #880, GH #869).
step "Building the editor's lexer bridge"
readonly LEXER_SRC="$IDE_DIR/editor-bridge/dist/lexer-server.js"
rm -f "$LEXER_SRC"
node "$IDE_DIR/editor-bridge/build.mjs" >/dev/null \
  || die "the editor's lexer bridge failed to build ($IDE_DIR/editor-bridge/build.mjs)."
[ -s "$LEXER_SRC" ] || die "the bridge build reported success but wrote no $LEXER_SRC."

step "Building the Documentation tab bundle"
[ -f "$IDE_DIR/web/docs-tab/build.mjs" ] || die "no $IDE_DIR/web/docs-tab/build.mjs — the Documentation tab cannot be rebuilt."
# The build's own closing line is required, because build-docs-tab.sh has three
# ways to exit 0 without building (package-avalonia-linux.sh explains each).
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

step "Assembling the win32 toolchain ($ARCH)"
# From the repository root: vendor-toolchain.sh's pnpm deploy runs in the
# caller's working directory (GH #703).
( cd "$REPO_ROOT" && bash "$IDE_DIR/vendor-toolchain.sh" "$(dirname "$TOOLCHAIN")" --target win32 --arch "$ARCH" --force ) \
  || die "the win32 toolchain failed to assemble."
[ -s "$TOOLCHAIN/bin/sharpee.cmd" ] || die "vendor-toolchain.sh reported success and left no $TOOLCHAIN/bin/sharpee.cmd."

# --- 2. Publish ----------------------------------------------------
# Into an empty folder: the pack takes the folder whole, so nothing an earlier
# run published or staged may still be in it.
step "Publishing PaneHost for $RID"
rm -rf "${PUBLISH:?}"
mkdir -p "$PUBLISH"
dotnet publish "$(cygpath -m "$IDE_DIR/PaneHost/PaneHost.csproj")" \
  -c Release -r "$RID" --self-contained true \
  -p:Version="$VERSION" -p:ApplicationIcon="$(cygpath -m "$ICON")" \
  -o "$(cygpath -m "$PUBLISH")" --artifacts-path "$(cygpath -m "$OUT/artifacts")" --nologo -v quiet \
  || die "the Windows publish failed."
[ -s "$PUBLISH/$MAIN_EXE" ] || die "the publish reported success and left no $PUBLISH/$MAIN_EXE."

# --- 3. Stage the product assets beside the app --------------------
# Beside the executable, because that directory is what RepoPaths resolves
# assets under once it finds the marker. fernhill is deliberately NOT here: a
# shipped app must not carry someone else's test story.
step "Staging product assets, the toolchain and the bundle marker"
for asset in testing-surface docs-tab play-themes; do
  [ -d "$PRODUCT_ASSETS/$asset" ] || die "missing product asset: $PRODUCT_ASSETS/$asset"
  cp -a "$PRODUCT_ASSETS/$asset" "$PUBLISH/$asset"
done
mkdir -p "$PUBLISH/editor-bridge"
cp "$LEXER_SRC" "$PUBLISH/editor-bridge/lexer-server.js"
cp -a "$TOOLCHAIN" "$PUBLISH/toolchain"
# The marker's content is for a person reading it; the app only asks whether
# the file exists.
printf 'Chord Ava %s (win-%s)\n' "$VERSION" "$ARCH" > "$PUBLISH/$BUNDLE_MARKER"
for staged in testing-surface docs-tab play-themes editor-bridge/lexer-server.js toolchain/bin/sharpee.cmd toolchain/node/bin/node.exe "$BUNDLE_MARKER"; do
  [ -e "$PUBLISH/$staged" ] || die "staging left no $PUBLISH/$staged."
done
echo "    testing-surface, docs-tab, play-themes, editor-bridge/lexer-server.js, toolchain, $BUNDLE_MARKER"
# The bundled fonts' licences, as files a person can open (issue 909).
bash "$IDE_DIR/stage-font-licences.sh" "$PUBLISH" \
  || die "the bundled fonts' licences could not be staged (reason above). A font must not ship without its licence."
bash "$IDE_DIR/stage-font-licences.sh" --check "$PUBLISH" \
  || die "staging left the bundled fonts' licences incomplete (reason above)."
no_links "$PUBLISH" "the payload ($PUBLISH)"

# --- 4. Pack -------------------------------------------------------
# Into an empty Releases folder: vpk reads earlier releases there to build a
# delta, and this app has no update feed (the Windows plan's "Out of scope").
step "Packing with vpk (unsigned)"
rm -rf "${OUT:?}/pack"
mkdir -p "$RELEASES"
vpk pack --packId "$PACK_ID" --packVersion "$VERSION" --packDir "$(cygpath -m "$PUBLISH")" \
  --packTitle "$PACK_TITLE" --mainExe "$MAIN_EXE" --icon "$(cygpath -m "$ICON")" \
  --runtime "$RID" --outputDir "$(cygpath -m "$RELEASES")" \
  || die "the Windows pack failed."
readonly PACKED="$RELEASES/$PACK_ID-win-Setup.exe"
readonly FULL_PACKAGE="$RELEASES/$PACK_ID-$VERSION-full.nupkg"
[ -s "$PACKED" ] || die "the pack reported success and left no $PACKED."
[ -s "$FULL_PACKAGE" ] || die "the pack reported success and left no $FULL_PACKAGE."

# --- 5. Prove the packed bytes --------------------------------------
# vpk's full package holds the bytes Setup.exe installs, so it is unpacked and
# the proofs are made of what comes out, not of the publish folder:
#   1. STRUCTURE. The marker, the font licences, and no link.
#   2. REAL PATH. The packed toolchain scaffolds and builds a story with
#      System32 alone on PATH (toolchain-realpath-test.sh's win32 branch).
#   3. EXACT PAIRING (ADR-279 D4). Its version line is the workspace's own.
step "Proving the packed toolchain"
rm -rf "${UNPACKED:?}"
mkdir -p "$UNPACKED"
unzip -q "$FULL_PACKAGE" -d "$UNPACKED" || die "vpk's full package could not be unpacked ($FULL_PACKAGE)."
readonly PACKED_APP="$UNPACKED/lib/app"
[ -s "$PACKED_APP/$MAIN_EXE" ] || die "the full package holds no lib/app/$MAIN_EXE."
[ -f "$PACKED_APP/$BUNDLE_MARKER" ] || die "the packed app has no bundle marker (lib/app/$BUNDLE_MARKER).
  Installed, it would look for its assets in a checkout that is not there."
bash "$IDE_DIR/stage-font-licences.sh" --check "$PACKED_APP" \
  || die "the packed app's font licences are incomplete (reason above)."
no_links "$PACKED_APP" "the packed app ($PACKED_APP)"

PROOF_LOG="$OUT/packaged-toolchain.log"
bash "$IDE_DIR/toolchain-realpath-test.sh" "$PACKED_APP/toolchain" > "$PROOF_LOG" 2>&1 \
  || { cat "$PROOF_LOG" >&2; die "the packed toolchain failed the real-path test (output above).
  This installer cannot build a story and must not ship."; }
grep -E '✓|PASS' "$PROOF_LOG" | sed 's/^/    /'
PACKED_VERSION_LINE="$(sed -n 's/^ *✓ sharpee --version → \(.*\)$/\1/p' "$PROOF_LOG" | head -1)"
[ "$PACKED_VERSION_LINE" = "$EXPECTED_VERSION_LINE" ] || die "toolchain version mismatch.
  the workspace is:        $EXPECTED_VERSION_LINE
  the installer reports:   ${PACKED_VERSION_LINE:-<nothing>}
  The installer carries a toolchain other than the one this checkout describes —
  usually a stale packages/*/dist. Run ./repokit build, then package again."
echo "    packed toolchain is the workspace's own: $PACKED_VERSION_LINE"

# --- 6. Name the artifact ------------------------------------------
step "Writing $ARTIFACT"
mkdir -p "$ARTIFACT_DIR"
cp "$PACKED" "$ARTIFACT"

readonly BYTES="$(wc -c < "$ARTIFACT" | tr -d ' ')"
readonly SHA256="$(sha256sum "$ARTIFACT" | cut -d' ' -f1)"
echo
echo "package-avalonia-windows: OK ($ARCH) — $ARTIFACT"
echo "    $BYTES bytes, sha256 $SHA256"
