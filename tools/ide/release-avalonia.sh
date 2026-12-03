#!/usr/bin/env bash
# release-avalonia.sh — take Chord Ava (the Avalonia desktop head) from a signed
# package to notarized, stapled disk images, one per architecture, and collect
# them into one folder laid out as the server expects.
#
# Public interface:
#   release-avalonia.sh [--arch-list "arm64 x86_64"] [--version X.Y.Z] [--skip-package | --collect-only]
#   Environment:
#     NOTARY_ISSUER   App Store Connect issuer id. REQUIRED, and deliberately not
#                     defaulted here: it is recorded once, in
#                     docs/work/archive/adr-279-chord-writer-packaging/plan.md.
#     NOTARY_KEY      the .p8 API key   (default: ~/.appstoreconnect/private_keys/AuthKey_<id>.p8)
#     NOTARY_KEY_ID   its key id        (default: MASFPJ29HJ)
#     SIGN_IDENTITY   Developer ID Application identity (default: package-avalonia.sh's)
#   Produces release-avalonia/<version>/downloads/ChordAva-<version>-<arch>.dmg
#   and release-avalonia/<version>/CHECKSUMS.txt.
# Owner context: tools/ide — macOS release tooling for the Avalonia desktop head.
#
# A DRIVER, NOT A SECOND PIPELINE, as release-all.sh is for the Swift head.
# package-avalonia.sh owns publishing, vendoring, signing and the proof that the
# bundled toolchain builds a story; this script signs nothing inside the app. It
# adds the three things that script stops short of: Apple's notarization, the
# stapled ticket, and the disk image.
#
# THE SHIPPED APP IS THE ONE vpk SIGNED. package-avalonia.sh leaves its own
# work/<title>.app as it arranged it; the Developer ID signature is applied to
# vpk's copy, which is what the Portable zip holds. So the app is taken out of
# that zip, and its signature is asserted before anything is sent to Apple.
#
# THE .pkg vpk ALSO WRITES IS NOT SHIPPED. It would need a Developer ID Installer
# certificate, which this machine does not have, and the route never depended on
# it (docs/work/archive/velopack-macos-bundle-layout/decision.md).
#
# NO UPDATE FEED. Check for Updates is out of Chord Ava for now (parity row 5),
# so the .nupkg and releases.*.json are left in each slice's Releases/ and not
# collected. Nothing polls them.
#
# Notarization goes through notary-submit.py, never `notarytool submit`, which
# crashes on upload on this machine (see that script's header).
set -euo pipefail

readonly IDE_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
readonly PACK_ID="ChordAva"
readonly PACK_TITLE="Chord Ava"
readonly SIGN_IDENTITY="${SIGN_IDENTITY:-Developer ID Application: David Cornelson (RSNGKW5LNH)}"
readonly NOTARY_KEY_ID="${NOTARY_KEY_ID:-MASFPJ29HJ}"
readonly NOTARY_KEY="${NOTARY_KEY:-$HOME/.appstoreconnect/private_keys/AuthKey_$NOTARY_KEY_ID.p8}"
# A completed upload resolves in a minute or two. Fifteen is the point at which
# something is wrong rather than slow, and the operator should look.
readonly NOTARY_TIMEOUT_MINUTES=15

die()  { printf '\nrelease-avalonia: %s\n' "$*" >&2; exit 1; }
say()  { printf '\n=== %s\n' "$*"; }
step() { printf '\n  → %s\n' "$*"; }

# --- Arguments -----------------------------------------------------
ARCH_LIST="arm64 x86_64"
VERSION=""
SKIP_PACKAGE=0
COLLECT_ONLY=0
while [ $# -gt 0 ]; do
  case "$1" in
    --arch-list) [ $# -ge 2 ] || die "--arch-list needs a value."; ARCH_LIST="$2"; shift 2 ;;
    --version)   [ $# -ge 2 ] || die "--version needs a value.";   VERSION="$2"; shift 2 ;;
    # Reuse each slice's existing signed Releases/ and go straight to
    # notarization. For a run that packaged cleanly and then lost Apple.
    --skip-package) SKIP_PACKAGE=1; shift ;;
    # Every slice in the list is already notarized and stapled; only assemble
    # release-avalonia/<version>/. For slices finished in separate runs.
    --collect-only) COLLECT_ONLY=1; shift ;;
    *) die "unknown argument '$1'." ;;
  esac
done

[ -n "$VERSION" ] || VERSION="$(sed -n 's/^ *CFBundleShortVersionString: *"\{0,1\}\([0-9][0-9.]*\)"\{0,1\} *$/\1/p' "$IDE_DIR/project.yml" | head -1)"
[ -n "$VERSION" ] || die "could not read CFBundleShortVersionString from project.yml; pass --version."
# Refused here and not twenty minutes later: release-collect.sh takes digits and
# dots only, and would otherwise say so after both slices were notarized.
case "$VERSION" in *[!0-9.]*) die "'$VERSION' is not a version (digits and dots only)." ;; esac

# --- Preconditions -------------------------------------------------
# Everything Apple needs is checked before the first ten-minute build, so a
# missing credential costs seconds.
[ -n "${NOTARY_ISSUER:-}" ] || die "NOTARY_ISSUER is not set.
  It is the App Store Connect issuer id, recorded in
  docs/work/archive/adr-279-chord-writer-packaging/plan.md."
[ -f "$NOTARY_KEY" ] || die "no notary API key at $NOTARY_KEY (set NOTARY_KEY)."
for tool in python3 openssl aws ditto codesign xcrun spctl shasum hdiutil; do
  command -v "$tool" >/dev/null || die "$tool is not on PATH."
done
security find-identity -v -p codesigning 2>/dev/null | grep -Fq "$SIGN_IDENTITY" \
  || die "signing identity not in the keychain: $SIGN_IDENTITY"

# notarize <artifact> <label> — submit one artifact and wait for Apple's verdict.
# Dies unless the verdict is Accepted; notary-submit.py prints Apple's per-file
# log on a rejection.
notarize() {
  local artifact="$1" label="$2"
  step "Notarizing $label ($(du -h "$artifact" | cut -f1))"
  python3 "$IDE_DIR/notary-submit.py" "$artifact" \
    --key "$NOTARY_KEY" --key-id "$NOTARY_KEY_ID" --issuer "$NOTARY_ISSUER" \
    --wait --timeout-minutes "$NOTARY_TIMEOUT_MINUTES" \
    || die "Apple did not accept $label (output above). Nothing was collected."
}

# release_arch <arch> — one slice, from package to stapled disk image.
release_arch() {
  local arch="$1"
  local slice="$IDE_DIR/release-avalonia/$arch"
  local portable="$slice/Releases/$PACK_ID-osx-Portable.zip"
  local ship="$slice/ship"
  local app="$ship/$PACK_TITLE.app"
  local dmg="$slice/$PACK_ID-$VERSION-$arch.dmg"

  say "$arch — $PACK_TITLE $VERSION"

  if [ "$SKIP_PACKAGE" = 1 ]; then
    [ -f "$portable" ] || die "--skip-package: $portable is missing — that slice is not packaged."
    step "Reusing the signed package already in $slice/Releases"
  else
    env SIGN_IDENTITY="$SIGN_IDENTITY" bash "$IDE_DIR/package-avalonia.sh" --arch "$arch" --version "$VERSION" \
      || die "package-avalonia.sh failed on $arch."
    [ -f "$portable" ] || die "packaging reported success but wrote no $portable."
  fi

  # The signed app, as vpk produced it. ditto, not unzip: it restores the
  # extended attributes and symlinks a bundle's seal covers.
  step "Taking the signed app out of the Portable zip"
  rm -rf "$ship" "$dmg"
  mkdir -p "$ship"
  ditto -x -k "$portable" "$ship" || die "could not expand $portable."
  [ -d "$app" ] || die "the Portable zip holds no '$PACK_TITLE.app'."

  # Asserted before Apple sees it. An ad-hoc or unsigned app here means the
  # package step ran with --no-sign, and notarizing it would only fail slowly.
  codesign --verify --deep --strict "$app" || die "the app's signature does not verify: $app"
  # Captured, then matched: piping codesign into `grep -q` under pipefail fails
  # the pipeline when grep exits at its first match and codesign is still writing.
  local signature
  signature="$(codesign -dv --verbose=2 "$app" 2>&1)" || die "could not read the app's signature: $app"
  case "$signature" in
    *"Authority=$SIGN_IDENTITY"*) ;;
    *) die "the app is not signed by $SIGN_IDENTITY.
  This slice was packaged unsigned; run without --skip-package." ;;
  esac
  local short
  short="$(/usr/libexec/PlistBuddy -c 'Print :CFBundleShortVersionString' "$app/Contents/Info.plist")"
  [ "$short" = "$VERSION" ] || die "the app reports version $short, not $VERSION.
  This slice was packaged at another version; run without --skip-package."

  # The app is notarized and stapled BEFORE the disk image is built, so the copy
  # an author drags to /Applications carries its own ticket.
  local app_zip="$slice/$PACK_ID-$VERSION-$arch-app.zip"
  rm -f "$app_zip"
  ditto -c -k --sequesterRsrc --keepParent "$app" "$app_zip" || die "could not zip the app for notarization."
  notarize "$app_zip" "the $arch app"
  rm -f "$app_zip"
  xcrun stapler staple "$app" >/dev/null || die "could not staple the ticket to the app."
  xcrun stapler validate "$app" >/dev/null || die "the stapled app does not validate."
  spctl --assess --type execute -vv "$app" 2>&1 | sed 's/^/    /' \
    || die "Gatekeeper rejected the stapled app on the build machine."

  # Stapling rewrites the bundle. The toolchain inside must still answer.
  step "Asking the stapled bundle's toolchain for its version"
  "$app/Contents/Resources/toolchain/bin/sharpee" --version \
    || die "the toolchain inside the stapled app does not run."

  # assemble-dmg.sh lays the window out through Finder, so a volume mounts and
  # a Finder window opens briefly on the desktop while this runs.
  step "Assembling the disk image"
  bash "$IDE_DIR/dmg/assemble-dmg.sh" "$app" "$PACK_TITLE $VERSION" "$dmg" \
    || die "could not assemble the disk image."
  # A disk image takes a timestamped signature and nothing more: the hardened
  # runtime is a Mach-O concept and means nothing here.
  codesign --force --sign "$SIGN_IDENTITY" --timestamp "$dmg" || die "codesign failed for $dmg."
  notarize "$dmg" "the $arch disk image"
  xcrun stapler staple "$dmg" >/dev/null || die "could not staple the ticket to the disk image."
  xcrun stapler validate "$dmg" >/dev/null || die "the stapled disk image does not validate."
  spctl --assess --type open --context context:primary-signature -vv "$dmg" 2>&1 | sed 's/^/    /' \
    || die "Gatekeeper rejected the disk image on the build machine."

  printf '  %s complete: %s (%s)\n' "$arch" "$dmg" "$(du -h "$dmg" | cut -f1)"
}

for arch in $ARCH_LIST; do
  case "$arch" in arm64|x86_64) ;; *) die "unknown architecture '$arch' (expected arm64 or x86_64)." ;; esac
  if [ "$COLLECT_ONLY" = 1 ]; then
    # Asserted, not assumed: a disk image without a valid ticket is not collected.
    xcrun stapler validate "$IDE_DIR/release-avalonia/$arch/$PACK_ID-$VERSION-$arch.dmg" >/dev/null \
      || die "--collect-only: the $arch disk image at $VERSION is missing or not stapled."
    continue
  fi
  release_arch "$arch"
done

# --- Collect what has to be uploaded ----------------------------------
# downloads/ mirrors the server and holds only files that are served. The
# checksums verify the transfer and stay beside it.
#
# Handed to release-collect.sh, which owns the folder: the disk images there
# become exactly this run's (an earlier .dmg this run does not give again is
# removed, as it was when this script deleted the folder), nothing of another
# kind is touched, and CHECKSUMS.txt is rewritten over everything there. This
# script used to delete the version folder first and checksum only its own
# `*.dmg`, which would have removed and left unlisted the Linux artifact that
# now shares it.
say "Collecting release-avalonia/$VERSION/"
DISK_IMAGES=()
for arch in $ARCH_LIST; do
  DISK_IMAGES+=("$IDE_DIR/release-avalonia/$arch/$PACK_ID-$VERSION-$arch.dmg")
done
bash "$IDE_DIR/release-collect.sh" "$VERSION" --kind dmg "${DISK_IMAGES[@]}" \
  || die "could not collect the disk images into release-avalonia/$VERSION/."

say "Done — $PACK_TITLE $VERSION"
