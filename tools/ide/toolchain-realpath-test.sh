#!/usr/bin/env bash
# -------------------------------------------------------------------
# toolchain-realpath-test.sh — the rule 13a REAL-PATH TEST for ADR-279 D4's
# bundled toolchain, and the mechanical stand-in for Acceptance 6 ("on a machine
# with no Node, no npm, and no Sharpee checkout…").
#
# Owner context: tools/ide — packaging.
#
# Public interface:
#   toolchain-realpath-test.sh <toolchain-dir | resources-dir | .app>
#
# Drives the ASSEMBLED shim — no stub, no injected path, no monorepo. The
# environment is scrubbed with `env -i`: PATH reduced to system binaries, the
# home directory pointed at a fresh empty one (no .npmrc, no global
# node_modules), and the work directory placed outside any checkout. If the
# toolchain reaches for anything it does not ship, the run fails here rather
# than on an author's machine.
#
# TWO PLATFORMS, ONE SEQUENCE. The launcher found decides the platform:
#   bin/sharpee       POSIX (macOS, Linux). PATH is the system directories.
#   bin/sharpee.cmd   win32, run under Git Bash on a Windows host only. PATH is
#                     System32 alone, and the scrub keeps the four variables
#                     Windows itself needs to start a batch file and a process:
#                     SystemRoot, ComSpec, TEMP and PATHEXT. The empty home is
#                     USERPROFILE.
# What differs between them is held in the platform block below (the scrubbed
# PATH, `sealed`, `reachable`, `native_path`); the numbered steps are shared.
#
# The scrub is asserted before any assertion about the toolchain: a PATH that
# still carries node/npm/npx would let this script pass while proving nothing.
# That guard is the difference between a real-path test and theatre.
#
# Exit 0 = the bundled toolchain is self-contained. Any other exit = it is not.
# Its own tests, with the fixture it must fail on: toolchain-realpath-test-test.sh
# -------------------------------------------------------------------
set -uo pipefail

readonly IDE_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"

fail() { echo "FAIL: $*" >&2; exit 1; }
ok()   { echo "  ✓ $*"; }

[ $# -eq 1 ] || fail "usage: toolchain-realpath-test.sh <toolchain-dir | resources-dir | .app>"

# --- Locate the assembled toolchain --------------------------------
# Accepts whichever handle the caller has: the toolchain itself, the Resources
# directory vendor-toolchain.sh was pointed at, or a built .app. The win32
# launcher is tested with -f, not -x: Git Bash never reports a .cmd executable.
target="${1%/}"
if [ -x "$target/bin/sharpee" ]; then
  TOOLCHAIN="$target" PLATFORM="posix"
elif [ -x "$target/toolchain/bin/sharpee" ]; then
  TOOLCHAIN="$target/toolchain" PLATFORM="posix"
elif [ -x "$target/Contents/Resources/toolchain/bin/sharpee" ]; then
  TOOLCHAIN="$target/Contents/Resources/toolchain" PLATFORM="posix"
elif [ -f "$target/bin/sharpee.cmd" ]; then
  TOOLCHAIN="$target" PLATFORM="win32"
elif [ -f "$target/toolchain/bin/sharpee.cmd" ]; then
  TOOLCHAIN="$target/toolchain" PLATFORM="win32"
else
  fail "no executable bin/sharpee (or bin/sharpee.cmd) under '$target'.
  Assemble one first: tools/ide/vendor-toolchain.sh <resources-dir>"
fi
readonly TOOLCHAIN PLATFORM
echo "=== Real-path test ($PLATFORM): $TOOLCHAIN ==="

# --- Sandbox --------------------------------------------------------
SANDBOX="$(mktemp -d)"
trap 'rm -rf "$SANDBOX"' EXIT
FAKE_HOME="$SANDBOX/home"
WORK="$SANDBOX/work"
mkdir -p "$FAKE_HOME" "$WORK"

# --- The platform block ---------------------------------------------
# The scrubbed environment, defined once so every step below is provably run
# under the same no-toolchain conditions. Each platform supplies:
#   LAUNCHER       the assembled shim
#   SCRUBBED_PATH  the only PATH the toolchain is given
#   sealed         run a command in the scrubbed environment
#   reachable      is this program name found on the scrubbed PATH?
#   native_path    a path as the launcher's own platform spells it
case "$PLATFORM" in
  posix)
    readonly LAUNCHER="$TOOLCHAIN/bin/sharpee"
    readonly SCRUBBED_PATH="/usr/bin:/bin:/usr/sbin:/sbin"
    sealed() { env -i HOME="$FAKE_HOME" PATH="$SCRUBBED_PATH" USER=realpath-test "$@"; }
    reachable() { sealed command -v "$1" >/dev/null 2>&1; }
    native_path() { printf '%s' "$1"; }
    ;;
  win32)
    case "$(uname -s)" in
      MINGW*|MSYS*) ;;
      *) fail "a win32 toolchain (bin/sharpee.cmd) runs only on a Windows host under Git Bash; this host is $(uname -s)." ;;
    esac
    # Git Bash upper-cases the names it inherits; the values are Windows paths.
    [ -n "${SYSTEMROOT:-}" ] || fail "SYSTEMROOT is not set; the win32 scrub cannot name System32."
    [ -n "${COMSPEC:-}" ]    || fail "COMSPEC is not set; Windows cannot start a batch file without it."
    [ -n "${TEMP:-}" ]       || fail "TEMP is not set."
    [ -n "${PATHEXT:-}" ]    || fail "PATHEXT is not set."
    readonly LAUNCHER="$TOOLCHAIN/bin/sharpee.cmd"
    # POSIX spelling here: the Git Bash runtime converts PATH for the native
    # process it starts, and the child sees C:\Windows\System32 alone.
    readonly SCRUBBED_PATH="$(cygpath -u "$SYSTEMROOT")/System32"
    [ -f "$SCRUBBED_PATH/where.exe" ] || fail "no where.exe in $SCRUBBED_PATH; the scrub cannot be asserted."
    readonly FAKE_HOME_NATIVE="$(cygpath -w "$FAKE_HOME")"
    sealed() {
      env -i SystemRoot="$SYSTEMROOT" ComSpec="$COMSPEC" TEMP="$TEMP" TMP="$TEMP" \
        PATHEXT="$PATHEXT" PATH="$SCRUBBED_PATH" USERPROFILE="$FAKE_HOME_NATIVE" "$@"
    }
    # where.exe also looks in the current directory, so it is asked from the
    # empty work directory.
    reachable() { (cd "$WORK" && sealed "$SCRUBBED_PATH/where.exe" "$1" >/dev/null 2>&1); }
    native_path() { cygpath -w "$1"; }
    # The probe must be able to say yes. A `reachable` that fails for its own
    # reasons would report every forbidden program as absent.
    reachable cmd || fail "the scrub probe cannot find cmd.exe on the scrubbed PATH ($SCRUBBED_PATH).
  A probe that cannot find what is there proves nothing about what is not."
    ;;
esac

# --- 0. Assert the scrub is real ------------------------------------
for forbidden in node npm npx sharpee pnpm; do
  if reachable "$forbidden"; then
    fail "'$forbidden' is reachable on the scrubbed PATH ($SCRUBBED_PATH).
  This test cannot prove self-containment while a system toolchain is visible."
  fi
done
ok "scrubbed environment carries no node/npm/npx/sharpee/pnpm"

# --- 1. The CLI answers at all --------------------------------------
version_out="$(sealed "$LAUNCHER" --version 2>&1)" \
  || fail "bundled 'sharpee --version' exited non-zero:
$version_out"
echo "$version_out" | grep -Eq 'Sharpee [0-9]+\.[0-9]+\.[0-9]+ · Chord [0-9]+\.[0-9]+\.[0-9]+' \
  || fail "unexpected --version output (the status bar and ADR-258 D9 check parse this):
$version_out"
ok "sharpee --version → $(printf '%s' "$version_out" | tr -d '\r')"

# --- 2. Scaffold a story, outside any checkout ----------------------
init_out="$(cd "$WORK" && sealed "$LAUNCHER" init mystory -y 2>&1)" \
  || fail "bundled 'sharpee init' exited non-zero:
$init_out"
story_file="$(find "$WORK/mystory" -maxdepth 1 -name '*.story' | head -1)"
[ -n "$story_file" ] || fail "'sharpee init' scaffolded no .story file under $WORK/mystory:
$init_out"
ok "sharpee init mystory -y → $(basename "$story_file")"

# --- 3. Build it ----------------------------------------------------
# The step that exercises the whole sealed closure: the Chord compiler, the
# generated browser entry, esbuild resolving @sharpee/* through NODE_PATH, and
# platform-browser's styles.
build_out="$(cd "$WORK/mystory" && sealed "$LAUNCHER" build "$(native_path "$story_file")" 2>&1)" \
  || fail "bundled 'sharpee build' exited non-zero:
$build_out"

game_js="$(find "$WORK/mystory/dist/web" -name 'game.js' | head -1)"
[ -n "$game_js" ] || fail "build reported success but emitted no game.js (silent no-op):
$build_out"
[ -s "$game_js" ] || fail "build emitted an EMPTY game.js at $game_js"
ok "sharpee build → $(basename "$(dirname "$game_js")")/game.js ($(wc -c < "$game_js" | tr -d ' ') bytes)"

# Engine CSS proves platform-browser resolved from the sealed node_modules
# rather than from a project or global install that is not there.
[ -f "$(dirname "$game_js")/engine.css" ] \
  || fail "no engine.css beside game.js — platform-browser styles did not resolve."
ok "platform-browser styles resolved from the sealed toolchain"

echo "PASS — the bundled toolchain is self-contained (ADR-279 Acceptance 6)."
