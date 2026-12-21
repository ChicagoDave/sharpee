#!/usr/bin/env bash
# package-avalonia.sh — build a shippable macOS .app for the Avalonia desktop
# head (PaneHost), one architecture slice per run.
#
# Public interface:
#   package-avalonia.sh [--arch arm64|x86_64] [--version X.Y.Z] [--out DIR] [--no-sign]
# Owner context: tools/ide — macOS release tooling for the Avalonia desktop head.
#
# NOT package.sh's sibling pipeline. package.sh ships the SWIFT Chord Writer and
# is xcodebuild/xcodegen shaped; this ships the .NET/Avalonia head and is
# dotnet-publish/vpk shaped. They produce different apps from different sources
# and deliberately share no code — only the signing identity and the vendored
# toolchain script, both of which have one owner each.
#
# THE RECIPE (docs/work/velopack-macos-bundle-layout/decision.md, ADR-351 Q-5):
#
#   publish -> vendor toolchain -> relocate -> vpk pack --signAppIdentity
#
# Two constraints, both load-bearing and both measured rather than assumed:
#
#   1. RELOCATE BEFORE PACK. `vpk pack` accepts a pre-built .app as --packDir and
#      passes its Contents/ tree through unchanged, so the .nupkg carries the
#      relocated layout natively and survives Velopack's update-apply path with
#      no post-apply hook. Relocating vpk's own output instead collides on
#      sq.version in OsxPackCommandRunner.PreprocessPackDir (overwrite:false).
#
#   2. SIGN AT PACK TIME, NOT AFTER. Packing an unsigned app destroys the bundle
#      seal on update-apply; --signAppIdentity puts _CodeSignature inside the
#      .nupkg and the installed bundle stays sealed.
#
# NO --signEntitlements, DELIBERATELY. vpk's .NET default entitlement set is
# byte-identical to the five keys in bundled-node.entitlements — allow-jit
# present, get-task-allow absent — verified against the signed spike bundle
# (evidence/phase3-signing-pre-notarization.txt:36-39). Passing our own set would
# be a second copy of a list that already agrees, and the vendored node would be
# signed twice for no gain.
#
# Notarization is NOT this script's job, exactly as package.sh never waits on
# Apple: it produces the signed artifact and the submission zip, and stops.
# notary-submit.py takes it from there (notarytool crashes on upload here).
set -euo pipefail

readonly IDE_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
readonly REPO_ROOT="$(cd -- "$IDE_DIR/../.." && pwd)"

# vpk is a global dotnet tool and is not on PATH; its AppHost cannot find the
# Homebrew .NET without DOTNET_ROOT.
readonly VPK="${VPK:-/Users/david/.dotnet/tools/vpk}"
readonly DOTNET_ROOT_FOR_VPK="${DOTNET_ROOT:-/opt/homebrew/opt/dotnet/libexec}"

# Same identity and team as package.sh and vendor-toolchain.sh. The three sign
# one product and must not be able to disagree about who signed it.
SIGN_IDENTITY="${SIGN_IDENTITY:-Developer ID Application: David Cornelson (RSNGKW5LNH)}"

# The product identity — David's ruling on #480, 2026-11-30: "Chord Ava". A name
# and bundle id of its own, so it sits beside the Swift "Chord Writer.app" in
# /Applications without one shadowing the other. PACK_TITLE must equal
# AppIdentity.ProductName (PaneHost/Shell/AppIdentity.cs).
PACK_ID="${PACK_ID:-ChordAva}"
PACK_TITLE="${PACK_TITLE:-Chord Ava}"
BUNDLE_ID="${BUNDLE_ID:-net.sharpee.chord-ava}"
readonly MAIN_EXE="PaneHost"
readonly ICONSET_SRC="$IDE_DIR/PaneHost/Resources/app-icon"

die() { echo "package-avalonia: $*" >&2; exit 1; }
step() { printf '\n  → %s\n' "$*"; }

# --- Arguments -----------------------------------------------------
readonly USAGE="usage: package-avalonia.sh [--arch arm64|x86_64] [--version X.Y.Z] [--out DIR] [--no-sign]"
ARCH=""
VERSION=""
OUT=""
DO_SIGN=1
expect=""
for arg in "$@"; do
  if [ -n "$expect" ]; then
    case "$expect" in arch) ARCH="$arg" ;; version) VERSION="$arg" ;; out) OUT="$arg" ;; esac
    expect=""; continue
  fi
  case "$arg" in
    --arch) expect=arch ;;   --arch=*) ARCH="${arg#--arch=}" ;;
    --version) expect=version ;; --version=*) VERSION="${arg#--version=}" ;;
    --out) expect=out ;;     --out=*) OUT="${arg#--out=}" ;;
    --no-sign) DO_SIGN=0 ;;
    *) die "unknown argument '$arg' ($USAGE)" ;;
  esac
done
[ -z "$expect" ] || die "--$expect needs a value ($USAGE)"

[ "$(uname -s)" = "Darwin" ] || die "macOS only (found $(uname -s))."
[ -n "$ARCH" ] || ARCH="$(uname -m)"
case "$ARCH" in
  arm64)  RID="osx-arm64" ;;
  x86_64) RID="osx-x64" ;;
  *) die "unknown --arch '$ARCH' (expected arm64 or x86_64)" ;;
esac

# Version tracks Chord Writer's own line (ADR-279 D1; David kept it on #480,
# 2026-11-30). It is passed to `dotnet publish` as -p:Version, so the app's
# own version line (AppIdentity.Version) and the bundle's Info.plist agree.
[ -n "$VERSION" ] || VERSION="$(sed -n 's/^ *CFBundleShortVersionString: *"\{0,1\}\([0-9][0-9.]*\)"\{0,1\} *$/\1/p' "$IDE_DIR/project.yml" | head -1)"
[ -n "$VERSION" ] || die "could not read CFBundleShortVersionString from project.yml; pass --version."

[ -n "$OUT" ] || OUT="$IDE_DIR/release-avalonia/$ARCH"

# --- Preconditions -------------------------------------------------
command -v dotnet >/dev/null || die "dotnet is not on PATH."
command -v node >/dev/null || die "node is not on PATH (it builds the editor's lexer bridge)."
[ -x "$VPK" ] || die "vpk not found at $VPK (dotnet tool install -g vpk)."
[ -d "$ICONSET_SRC" ] || die "no app icon source at $ICONSET_SRC."
command -v iconutil >/dev/null || die "iconutil is not available (Xcode command line tools)."
if [ "$DO_SIGN" = 1 ]; then
  security find-identity -v -p codesigning 2>/dev/null | grep -Fq "$SIGN_IDENTITY" \
    || die "signing identity not in the keychain: $SIGN_IDENTITY
  Pass --no-sign to build an unsigned bundle for inspection — but note that an
  unsigned pack destroys the seal on update-apply, so it is never shippable."
fi

echo "=== Packaging the Avalonia desktop head ==="
echo "    $PACK_TITLE $VERSION · $RID · packId $PACK_ID"
echo "    → $OUT"

readonly WORK="$OUT/work"
readonly PUBLISH="$WORK/publish"
readonly APP="$WORK/$PACK_TITLE.app"

# Both cleared per run. Releases/ is not merely tidiness: vpk refuses to emit a
# version equal to or below one already in its output directory ("There is a
# release in channel osx which is equal or greater to the current version"), so
# a second run at the same version aborts AFTER publishing, vendoring and
# signing — the expensive steps — and leaves the previous run's packages sitting
# there looking current. Delta generation against release history is the release
# driver's job, not this script's; this builds one slice, reproducibly.
rm -rf "$WORK" "$OUT/Releases"
mkdir -p "$PUBLISH"

# --- 1. Publish ----------------------------------------------------
step "Publishing $MAIN_EXE for $RID"
dotnet publish "$IDE_DIR/PaneHost/PaneHost.csproj" \
  -c Release -r "$RID" --self-contained true -p:Version="$VERSION" \
  -o "$PUBLISH" --nologo -v quiet
[ -f "$PUBLISH/$MAIN_EXE" ] || die "publish produced no AppHost at $PUBLISH/$MAIN_EXE."
# The runtime the app carries is the pinned one. Checked here, before the
# vendoring, signing and notarizing, so a publish on another runtime costs seconds.
bash "$IDE_DIR/check-runtime-pin.sh" "$PUBLISH" \
  || die "the publish does not carry the pinned .NET runtime (reason above). Nothing was packed."

# --- 2. Vendor the toolchain ---------------------------------------
# Into the publish directory, so step 3 relocates it to Contents/Resources along
# with everything else. The exit state requires the bundled toolchain to answer
# from inside the notarized bundle, so it is part of the app, not an extra.
step "Vendoring the Sharpee toolchain ($ARCH)"
bash "$IDE_DIR/vendor-toolchain.sh" "$PUBLISH" --arch "$ARCH"

# --- 2a. Product assets --------------------------------------------
# The web panes and the editor's lexer bridge ship inside the bundle, and
# RepoPaths resolves them at Contents/Resources/<name> when bundled (GH #474).
# Staged into the publish directory so step 5 relocates them with everything else.
#
# fernhill is deliberately NOT here. It is a development story; RepoPaths returns
# null for it in a bundle and the shell opens empty. A shipped app must not carry
# someone else's test story.
step "Staging product assets"
readonly PRODUCT_ASSETS="$IDE_DIR/PaneHost/Resources"

# THE DOCS BUNDLE IS REBUILT HERE, EVERY RUN, AND ITS VERSION ASSERTED. It is a
# committed bundle that only the Swift head's Xcode pre-build step ever rebuilt,
# so this script used to ship whatever was last committed: Chord Ava 2.0.0 went
# out on 2026-12-02 with a Documentation tab built on 2026-11-25, its Chord
# section labelled 4.1.0 beside a 4.3.0 toolchain (David, 2026-12-03). The
# rebuild alone is not the guard, because build-docs-tab.sh WARNS and exits 0
# when it finds no node; the assertion below is. Same reasoning as the lexer
# bridge further down: nothing staged into a release is taken from disk on trust.
#
# Two assertions, because build-docs-tab.sh has three ways to exit 0 without
# building (no node, no build.mjs, or a failed build under DOCS_TAB_OPTIONAL=1),
# each of which prints a warning in place of the build's own closing line. So
# that line is required: "docs tab: N pages … (Chord X)" is printed only by a
# build that ran to its end in THIS run. (A file-time check was tried first and
# is wrong: a rebuild whose output is identical leaves the files' times alone,
# which the Linux packager found on its first run, 2026-12-03.)
[ -f "$IDE_DIR/web/docs-tab/build.mjs" ] || die "no $IDE_DIR/web/docs-tab/build.mjs — the Documentation tab cannot be rebuilt."
WORKSPACE_CHORD_VERSION="$(sed -n "s/^export const CHORD_LANGUAGE_VERSION = '\([0-9][0-9.]*\)'.*/\1/p" "$REPO_ROOT/packages/chord/src/version.ts" | head -1)"
[ -n "$WORKSPACE_CHORD_VERSION" ] || die "could not read CHORD_LANGUAGE_VERSION from packages/chord/src/version.ts."
DOCS_BUILD_OUTPUT="$(env -u DOCS_TAB_OPTIONAL bash "$IDE_DIR/build-docs-tab.sh" 2>&1)" \
  || { echo "$DOCS_BUILD_OUTPUT" >&2; die "the Documentation tab bundle failed to build."; }
case "$DOCS_BUILD_OUTPUT" in
  *"docs tab: "*" pages "*"(Chord $WORKSPACE_CHORD_VERSION)"*) ;;
  *) echo "$DOCS_BUILD_OUTPUT" >&2
     die "build-docs-tab.sh exited 0 without building the bundle for Chord $WORKSPACE_CHORD_VERSION (output above).
  The bundle on disk is from an earlier build and must not be shipped as this one's." ;;
esac
DOCS_CHORD_VERSION="$(sed -n 's/.*"chordLanguageVersion":"\([0-9][0-9.]*\)".*/\1/p' "$PRODUCT_ASSETS/docs-tab/docs-index.json" | head -1)"
[ "$DOCS_CHORD_VERSION" = "$WORKSPACE_CHORD_VERSION" ] || die "the Documentation tab bundle documents Chord '${DOCS_CHORD_VERSION:-unknown}', and the workspace is Chord $WORKSPACE_CHORD_VERSION.
  build-docs-tab.sh did not rebuild it (it only warns when it finds no node).
  A release must not carry documentation for a language its own compiler does not speak."
echo "    docs-tab documents Chord $DOCS_CHORD_VERSION, the workspace's own"

for asset in testing-surface docs-tab play-themes; do
  [ -d "$PRODUCT_ASSETS/$asset" ] || die "missing product asset: $PRODUCT_ASSETS/$asset"
  cp -a "$PRODUCT_ASSETS/$asset" "$PUBLISH/$asset"
done

# BUILT HERE, EVERY RUN — never taken from disk. dist/ is gitignored and nothing
# else rebuilds it, so the copy lying there is whatever lexer the workspace had
# the last time someone ran build.mjs by hand: on 2026-11-13 it dated from
# 2026-09-16, four language releases back. The bridge bundles packages/chord/src
# from source, so building it now is what makes the shipped editor's lexer the
# workspace's own. The old copy is removed first so a build that fails cannot
# leave it behind looking like the result.
readonly LEXER_SRC="$IDE_DIR/editor-bridge/dist/lexer-server.js"
# The completion service (ADR-415 D8) is built by the same build.mjs and ships
# beside the lexer, for the same reason: its compiler is the workspace's own.
readonly COMPLETION_SRC="$IDE_DIR/editor-bridge/dist/completion-server.js"
rm -f "$LEXER_SRC" "$COMPLETION_SRC"
node "$IDE_DIR/editor-bridge/build.mjs" \
  || die "the editor's lexer bridge failed to build ($IDE_DIR/editor-bridge/build.mjs).
  Shipping without it would give the editor no syntax highlighting, and no phrase names as the author types."
[ -s "$LEXER_SRC" ] || die "the bridge build reported success but wrote no $LEXER_SRC."
[ -s "$COMPLETION_SRC" ] || die "the bridge build reported success but wrote no $COMPLETION_SRC."
mkdir -p "$PUBLISH/editor-bridge"
cp "$LEXER_SRC" "$PUBLISH/editor-bridge/lexer-server.js"
cp "$COMPLETION_SRC" "$PUBLISH/editor-bridge/completion-server.js"
echo "    testing-surface, docs-tab, play-themes, editor-bridge/lexer-server.js, editor-bridge/completion-server.js"

# THE BUNDLED FONTS' LICENCES, AS FILES A PERSON CAN OPEN (issue 909). The
# assembly carries them where nobody can read them; the SIL Open Font License
# asks that they be easy for the user to view. stage-font-licences.sh refuses a
# family that has no licence, and step 7 checks the packed bundle holds them.
bash "$IDE_DIR/stage-font-licences.sh" "$PUBLISH" \
  || die "the bundled fonts' licences could not be staged (reason above). A font must not ship without its licence."

# --- 3. Icon -------------------------------------------------------
# Built from the asset catalog at package time rather than committed as a
# derived .icns, so the two cannot drift. The appiconset's filenames already
# follow iconutil's .iconset convention.
step "Building $PACK_ID.icns from the asset catalog"
readonly ICONSET="$WORK/$PACK_ID.iconset"
mkdir -p "$ICONSET"
cp "$ICONSET_SRC"/icon_*.png "$ICONSET/"
iconutil -c icns "$ICONSET" -o "$WORK/$PACK_ID.icns"

# --- 4. Info.plist -------------------------------------------------
step "Writing Info.plist"
cat > "$WORK/Info.plist" <<PLIST
<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
  <dict>
    <key>CFBundleName</key>
    <string>$PACK_TITLE</string>
    <key>CFBundleIdentifier</key>
    <string>$BUNDLE_ID</string>
    <key>CFBundleVersion</key>
    <string>$VERSION</string>
    <key>CFBundleShortVersionString</key>
    <string>$VERSION</string>
    <key>CFBundlePackageType</key>
    <string>APPL</string>
    <key>CFBundleSignature</key>
    <string>????</string>
    <key>CFBundleExecutable</key>
    <string>$MAIN_EXE</string>
    <key>CFBundleIconFile</key>
    <string>$PACK_ID.icns</string>
    <key>NSPrincipalClass</key>
    <string>NSApplication</string>
    <key>NSHighResolutionCapable</key>
    <true />
    <!-- .story documents (T-1, GH #850): the same type the Swift head declares in
         project.yml, so Finder, "Open With" and open -a route a story here.
         App.axaml.cs receives it as a File activation. -->
    <key>CFBundleDocumentTypes</key>
    <array>
      <dict>
        <key>CFBundleTypeName</key>
        <string>Chord Story</string>
        <key>CFBundleTypeRole</key>
        <string>Editor</string>
        <key>LSHandlerRank</key>
        <string>Owner</string>
        <key>LSItemContentTypes</key>
        <array>
          <string>net.sharpee.chord-story</string>
        </array>
      </dict>
    </array>
    <key>UTExportedTypeDeclarations</key>
    <array>
      <dict>
        <key>UTTypeIdentifier</key>
        <string>net.sharpee.chord-story</string>
        <key>UTTypeDescription</key>
        <string>Chord Story</string>
        <key>UTTypeConformsTo</key>
        <array>
          <string>public.plain-text</string>
        </array>
        <key>UTTypeTagSpecification</key>
        <dict>
          <key>public.filename-extension</key>
          <array>
            <string>story</string>
          </array>
        </dict>
      </dict>
    </array>
  </dict>
</plist>
PLIST

# --- 5. Relocate ---------------------------------------------------
step "Arranging the Apple-conformant bundle"
bash "$IDE_DIR/build-relocated-app.sh" \
  "$PUBLISH" "$APP" "$MAIN_EXE" "$WORK/Info.plist" "$WORK/$PACK_ID.icns"

# --- 5a. Pre-sign the payload --------------------------------------
# vpk's --deep pass signs the bundle and Contents/MacOS but leaves the payload
# in Contents/Resources as it found it — ad-hoc from `dotnet publish`, or
# Microsoft-signed with no hardened runtime. Both are notarization failures.
# See presign-payload.sh's header for the measured census that found this.
if [ "$DO_SIGN" = 1 ]; then
  step "Signing the .NET payload"
  bash "$IDE_DIR/presign-payload.sh" "$APP" "$SIGN_IDENTITY" "$IDE_DIR/dotnet-payload.entitlements"
else
  # patch-apphost.py (step 5) rewrote the AppHost's embedded DLL path after
  # `dotnet publish` ad-hoc signed it, so its signature no longer matches and
  # Apple silicon kills it at launch (#702). Re-seal the arranged bundle ad hoc
  # — no certificate — so the unsigned rehearsal launches. Still never shippable.
  step "Ad-hoc signing the unsigned bundle so it launches"
  codesign --force --deep -s - "$APP"
  codesign --verify --deep --strict "$APP" \
    || die "the ad-hoc signed bundle does not verify: $APP"
fi

# --- 6. Pack and sign ----------------------------------------------
step "Packing with vpk$([ "$DO_SIGN" = 1 ] && echo ' (signed)' || echo ' (UNSIGNED)')"
VPK_ARGS=(
  pack
  --packId "$PACK_ID"
  --packVersion "$VERSION"
  --packDir "$APP"
  --packTitle "$PACK_TITLE"
  --mainExe "$MAIN_EXE"
  --icon "$WORK/$PACK_ID.icns"
  --bundleId "$BUNDLE_ID"
  --runtime "$RID"
  --outputDir "$OUT/Releases"
)
[ "$DO_SIGN" = 1 ] && VPK_ARGS+=(--signAppIdentity "$SIGN_IDENTITY")
DOTNET_ROOT="$DOTNET_ROOT_FOR_VPK" "$VPK" "${VPK_ARGS[@]}"

# --- 7. Prove the bundled toolchain --------------------------------
# The last step, and the one whose absence let Chord Writer 1.4.0 ship unable to
# build any story: every gate above checks that the bundle is well-formed, and
# none checks that the toolchain inside it works. Two assertions, both against
# the bundle that was just packed:
#
#   1. EXACT PAIRING (ADR-279 D4). The bundled CLI must report the workspace's
#      own versions. vendor-toolchain.sh only checks that packages/*/dist EXISTS,
#      so a stale dist vendors silently; this is where that surfaces.
#   2. REAL PATH. toolchain-realpath-test.sh scaffolds and builds a story with
#      the bundled toolchain in a scrubbed environment outside the repository.
#
# Either failure stops the script: a bundle that cannot build a story is not a
# package. package.sh carries the same two assertions for the Swift head — the
# two scripts share no code by design (see the header), so the check is stated
# in each rather than factored between them.
step "Proving the bundled toolchain"
readonly BUNDLED_SHARPEE="$APP/Contents/Resources/toolchain/bin/sharpee"
[ -x "$BUNDLED_SHARPEE" ] || die "the packed bundle has no toolchain shim at $BUNDLED_SHARPEE."
DEVKIT_VERSION="$(sed -n 's/^ *"version": *"\([0-9][0-9.]*\)".*/\1/p' "$REPO_ROOT/packages/devkit/package.json" | head -1)"
CHORD_VERSION="$(sed -n "s/^export const CHORD_LANGUAGE_VERSION = '\([0-9][0-9.]*\)'.*/\1/p" "$REPO_ROOT/packages/chord/src/version.ts" | head -1)"
[ -n "$DEVKIT_VERSION" ] || die "could not read the version from packages/devkit/package.json."
[ -n "$CHORD_VERSION" ] || die "could not read CHORD_LANGUAGE_VERSION from packages/chord/src/version.ts."
readonly EXPECTED_VERSION_LINE="Sharpee $DEVKIT_VERSION · Chord $CHORD_VERSION"
BUNDLED_VERSION_LINE="$("$BUNDLED_SHARPEE" --version 2>&1)" \
  || die "the bundled 'sharpee --version' exited non-zero:
$BUNDLED_VERSION_LINE"
[ "$BUNDLED_VERSION_LINE" = "$EXPECTED_VERSION_LINE" ] || die "toolchain version mismatch.
  the workspace is:   $EXPECTED_VERSION_LINE
  the bundle reports: $BUNDLED_VERSION_LINE
  The bundle carries a toolchain other than the one this checkout describes —
  usually a stale packages/*/dist. Run ./repokit build, then package again."
echo "    bundled toolchain is the workspace's own: $BUNDLED_VERSION_LINE"
bash "$IDE_DIR/toolchain-realpath-test.sh" "$APP" \
  || die "the bundled toolchain failed the real-path test (output above).
  This bundle cannot build a story outside the repository and must not ship."

# --- 8. The fonts' licences are in the packed bundle ----------------
# Read from the bundle that was packed, not from the publish directory they
# were staged into: the relocation in step 5 is what puts them there.
step "Checking the bundled fonts' licences"
bash "$IDE_DIR/stage-font-licences.sh" --check "$APP/Contents/Resources" \
  || die "the packed bundle does not hold the bundled fonts' licences (reason above) and must not ship."

echo
echo "package-avalonia: OK ($ARCH) — $OUT/Releases"
ls -la "$OUT/Releases"
