#!/usr/bin/env bash
# toolchain-realpath-test-test.sh — the tests for toolchain-realpath-test.sh:
# the cases that hand the real-path test a toolchain it must refuse.
#
# Purpose: a real-path test that cannot fail proves nothing. The committed
# fixture test-fixtures/toolchain-win32-no-node/ is a win32 toolchain whose
# node.exe is missing: its launcher is there and nothing else is. On a Windows
# host the real-path test must get past its scrub assertion, run that launcher,
# and stop at step 1 naming the missing runtime. On any other host it must
# refuse the win32 toolchain by name before running anything.
#
# It does not run the passing case: that needs an assembled toolchain (164 MB),
# which is not committed. Run toolchain-realpath-test.sh on one for that.
#
# Public interface:
#   toolchain-realpath-test-test.sh     exit 0 when every case passes, 1 otherwise
#
# Owner context: tools/ide — packaging.
set -uo pipefail

readonly HERE="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
readonly SCRIPT="$HERE/toolchain-realpath-test.sh"
readonly FIXTURE="$HERE/test-fixtures/toolchain-win32-no-node"
readonly ASSEMBLER="$HERE/vendor-toolchain.sh"

SCRATCH="$(mktemp -d)" || { echo "could not make a scratch directory" >&2; exit 1; }
[ -n "$SCRATCH" ] && [ -d "$SCRATCH" ] || { echo "no scratch directory" >&2; exit 1; }
trap 'rm -rf "$SCRATCH"' EXIT

passed=0
failed=0
pass() { passed=$((passed + 1)); printf '  ✓ %s\n' "$1"; }
fail() { failed=$((failed + 1)); printf '  ✗ %s — %s\n' "$1" "$2"; }

# check <name> <condition...> — one assertion, named.
check() {
  local name="$1"; shift
  if "$@"; then pass "$name"; else fail "$name" "condition false: $*"; fi
}

# run <arguments...> — run the script, keeping its exit status and what it said.
run() {
  STATUS=0
  bash "$SCRIPT" "$@" >"$SCRATCH/stdout" 2>"$SCRATCH/stderr" || STATUS=$?
}
says()   { grep -qF -- "$1" "$SCRATCH/stderr"; }
prints() { grep -qF -- "$1" "$SCRATCH/stdout"; }
silent_on() { ! grep -qF -- "$1" "$SCRATCH/stdout"; }

echo "=== the fixture is the launcher the assembler writes"
# The fixture's launcher is a copy of the batch shim inside vendor-toolchain.sh.
# If the two differ, the fixture no longer stands for a shipped toolchain.
sed -n "/<<'CMDSHIM'\$/,/^CMDSHIM\$/p" "$ASSEMBLER" | sed '1d;$d' > "$SCRATCH/shim-from-assembler"
tr -d '\r' < "$FIXTURE/bin/sharpee.cmd" > "$SCRATCH/shim-from-fixture"
check "the assembler's batch shim was found" test -s "$SCRATCH/shim-from-assembler"
check "the fixture's launcher equals it (line endings aside)" \
  cmp -s "$SCRATCH/shim-from-assembler" "$SCRATCH/shim-from-fixture"
check "the fixture has no node.exe" test ! -e "$FIXTURE/node/bin/node.exe"

echo "=== a win32 toolchain whose node.exe is missing"
run "$FIXTURE"
check "it exits non-zero" test "$STATUS" != 0
check "it does not print PASS" silent_on "PASS"
case "$(uname -s)" in
  MINGW*|MSYS*)
    check "it got past the scrub assertion" prints "scrubbed environment carries no node/npm/npx/sharpee/pnpm"
    check "it stops at the version step" says "bundled 'sharpee --version' exited non-zero"
    check "it carries the launcher's own reason" says "bundled Node runtime missing"
    ;;
  *)
    check "it refuses a win32 toolchain on this host by name" says "runs only on a Windows host"
    ;;
esac

echo "=== a folder that holds no toolchain"
mkdir -p "$SCRATCH/empty"
run "$SCRATCH/empty"
check "it exits non-zero" test "$STATUS" != 0
check "it says no launcher was found" says "no executable bin/sharpee (or bin/sharpee.cmd)"
check "it does not print PASS" silent_on "PASS"

echo
echo "toolchain-realpath-test-test: $passed passed, $failed failed"
[ "$failed" -eq 0 ]
