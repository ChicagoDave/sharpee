#!/usr/bin/env bash
# run-clean-test.sh — the tests for run-clean.sh's judge and its release folder,
# run on a copy of the script in a scratch tree.
#
# Purpose: run-clean.sh decides whether a clean-machine result passes and, for a
# release, writes the folder that is carried to the Mac. Each case here gives the
# copy a result folder made by hand and asserts on its exit code, its message,
# and what is on disk afterwards.
#
# Public interface:
#   run-clean-test.sh      exit 0 when every case passes, 1 otherwise
#
# Owner context: tools/ide — Windows release tooling for the Avalonia desktop head.
#
# WHAT IS STUBBED, AND WHAT BACKS IT. Every case goes through `--judge`, so no
# sandbox starts and no installer runs; the result folders are written by this
# suite in the shape run-installed.ps1 writes. check-real-pages.sh is a stand-in
# that passes or fails as the case says (its own suite is check-real-pages-test.sh).
# The real path, a signed installer run in Windows Sandbox and judged by the real
# scripts, is recorded in the Windows plan's Phase 3 (docs/work/archive/chord-ava-windows/).
# git is the real git, on a scratch repository.
#
# NEEDS: a Windows host under Git Bash (run-clean.sh refuses any other).
set -uo pipefail

readonly HERE="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"

case "$(uname -s)" in
  MINGW*|MSYS*) ;;
  *) echo "run-clean-test: run-clean.sh runs on a Windows host under Git Bash; nothing to test on $(uname -s)."; exit 0 ;;
esac

SCRATCH="$(mktemp -d)" || { echo "could not make a scratch directory" >&2; exit 1; }
[ -n "$SCRATCH" ] && [ -d "$SCRATCH" ] || { echo "no scratch directory" >&2; exit 1; }
SCRATCH="$(cd -- "$SCRATCH" && pwd -P)"
trap 'rm -rf "$SCRATCH"' EXIT

readonly VERSION_LINE="Sharpee 7.7.7 · Chord 6.6.6"
readonly SIGNER="CN=A Test Signer"

passed=0
failed=0
cases=0
pass() { passed=$((passed + 1)); printf '  ✓ %s\n' "$1"; }
fail() { failed=$((failed + 1)); printf '  ✗ %s — %s\n' "$1" "$2"; }
check() {
  local name="$1"; shift
  if "$@"; then pass "$name"; else fail "$name" "condition false: $*"; fi
}

# begin <name> — a scratch checkout at one pushed commit, and a hand-off folder
# holding a result that passes.
begin() {
  CASE_NAME="$1"
  cases=$((cases + 1))
  CASE="$SCRATCH/case-$cases"
  TREE="$CASE/repo"
  HANDOFF="$CASE/handoff"
  RELEASE="$CASE/release"
  mkdir -p "$TREE/tools/ide/windows" "$TREE/packages/devkit" "$TREE/packages/chord/src" "$HANDOFF/result"
  cp "$HERE/run-clean.sh" "$TREE/tools/ide/windows/run-clean.sh"
  printf '{\n  "name": "@sharpee/devkit",\n  "version": "7.7.7"\n}\n' > "$TREE/packages/devkit/package.json"
  printf "export const CHORD_LANGUAGE_VERSION = '6.6.6';\n" > "$TREE/packages/chord/src/version.ts"
  cat > "$TREE/tools/ide/check-real-pages.sh" <<'STUB'
#!/bin/bash
# Stand-in for check-real-pages.sh --log <log>: passes unless the log says not to.
grep -qF 'pages: fail' "$2" && { echo "check-real-pages: a page failed" >&2; exit 1; }
exit 0
STUB
  git -C "$TREE" init -q -b main
  git -C "$TREE" config core.autocrlf false
  git -C "$TREE" -c user.name=test -c user.email=test@example.invalid add -A
  git -C "$TREE" -c user.name=test -c user.email=test@example.invalid commit -q -m "the release commit"
  git -C "$TREE" update-ref refs/remotes/origin/main HEAD
  COMMIT="$(git -C "$TREE" rev-parse HEAD)"

  printf 'the installer bytes\n' > "$HANDOFF/ChordAva-9.9.9-x86_64-Setup.exe"
  printf '%s\n' "$COMMIT" > "$HANDOFF/commit.txt"
  local sha
  sha="$(sha256sum "$HANDOFF/ChordAva-9.9.9-x86_64-Setup.exe" | cut -d' ' -f1)"
  # CRLF, as Windows PowerShell writes them.
  printf 'ok\r\n' > "$HANDOFF/result/done.txt"
  printf 'sha256: %s\r\nexit: 0\r\ninstall folder: C:\\Users\\x\\AppData\\Local\\ChordAva\r\n' "$sha" > "$HANDOFF/result/setup.txt"
  printf 'windows: Windows 11\r\non PATH: node -> no\r\non PATH: git -> no\r\n' > "$HANDOFF/result/machine.txt"
  printf 'exit: 0\r\nversion line: %s\r\n' "$VERSION_LINE" > "$HANDOFF/result/toolchain.txt"
  printf 'exit: 0\r\nstill running afterwards: nothing\r\n' > "$HANDOFF/result/run.txt"
  printf '[t] toolchain resolved (tier: bundled)\r\n[t] app exit state: done\r\n' > "$HANDOFF/result/shell-log.txt"
  signatures "Valid" "Valid"
}

# signatures <Setup's status> <the installed app's status> [timestamped]
signatures() {
  printf 'setup: %s; signer: %s; timestamped: %s\r\ninstalled app: %s; signer: %s; timestamped: %s\r\n' \
    "$1" "$SIGNER" "${3:-True}" "$2" "$SIGNER" "${3:-True}" > "$HANDOFF/result/signature.txt"
}

# run [arguments...] — run the scratch copy. Sets STATUS.
run() {
  STATUS=0
  bash "$TREE/tools/ide/windows/run-clean.sh" "$@" > "$CASE/stdout" 2> "$CASE/stderr" || STATUS=$?
}
says() { grep -qF -- "$1" "$CASE/stderr"; }
prints() { grep -qF -- "$1" "$CASE/stdout"; }

# refuses <exit> <expected stderr text> [arguments...] — the exit code, the
# message, and no release folder with anything in it.
refuses() {
  local expected_exit="$1" expected="$2"; shift 2
  run "$@"
  local problem=""
  [ "$STATUS" = "$expected_exit" ] || problem="exit $STATUS, expected $expected_exit"
  says "$expected" || problem="${problem:+$problem; }stderr lacks '$expected': $(cat "$CASE/stderr")"
  [ ! -e "$RELEASE/SHA256SUMS" ] || problem="${problem:+$problem; }a SHA256SUMS was written"
  if [ -z "$problem" ]; then pass "$CASE_NAME"; else fail "$CASE_NAME" "$problem"; fi
}

echo "=== run-clean.sh --judge: the signatures the clean machine read"

begin "a result with both signatures Valid passes"
run --judge "$HANDOFF"
check "it exits 0" test "$STATUS" = 0
[ "$STATUS" = 0 ] || sed 's/^/      /' "$CASE/stderr"
check "it prints Setup.exe's signature line" prints "    signature — setup: Valid; signer: $SIGNER; timestamped: True"
check "and the installed app's" prints "    signature — installed app: Valid; signer: $SIGNER; timestamped: True"
check "no release folder is written unless asked" test ! -e "$RELEASE"

begin "REFUSAL: a result with no signature.txt"
rm "$HANDOFF/result/signature.txt"
refuses 1 "the result has no signature.txt" --judge "$HANDOFF" --release "$RELEASE"

begin "REFUSAL: an unsigned Setup.exe"
signatures "NotSigned" "Valid"
refuses 1 "did not read a Valid, timestamped signature on the setup: 'setup: NotSigned;" --judge "$HANDOFF" --release "$RELEASE"

begin "REFUSAL: an installed app whose signature the machine does not trust"
signatures "Valid" "UnknownError"
refuses 1 "did not read a Valid, timestamped signature on the installed app: 'installed app: UnknownError;" --judge "$HANDOFF" --release "$RELEASE"

begin "REFUSAL: signatures with no timestamp"
signatures "Valid" "Valid" "False"
refuses 1 "did not read a Valid, timestamped signature on the setup" --judge "$HANDOFF" --release "$RELEASE"

begin "REFUSAL: a run whose pages failed the judge writes no release folder"
printf 'pages: fail\r\n' >> "$HANDOFF/result/shell-log.txt"
refuses 1 "the installed app's real pages did not pass the judge" --judge "$HANDOFF" --release "$RELEASE"

echo "=== run-clean.sh --release: the folder carried to the Mac"

begin "a passing result is written to the release folder"
run --judge "$HANDOFF" --release "$RELEASE"
check "it exits 0" test "$STATUS" = 0
[ "$STATUS" = 0 ] || sed 's/^/      /' "$CASE/stderr"
check "the folder holds exactly the Setup.exe, the result, the commit and SHA256SUMS" test \
  "$(cd "$RELEASE" && find . -type f | LC_ALL=C sort | tr '\n' ' ')" = \
  "./ChordAva-9.9.9-x86_64-Setup.exe ./SHA256SUMS ./result/commit.txt ./result/done.txt ./result/machine.txt ./result/run.txt ./result/setup.txt ./result/shell-log.txt ./result/signature.txt ./result/toolchain.txt "
check "the Setup.exe is the judged file, byte for byte" cmp -s "$HANDOFF/ChordAva-9.9.9-x86_64-Setup.exe" "$RELEASE/ChordAva-9.9.9-x86_64-Setup.exe"
check "the result names the release commit" test "$(cat "$RELEASE/result/commit.txt")" = "$COMMIT"
check "SHA256SUMS has a line for every other file" test "$(wc -l < "$RELEASE/SHA256SUMS" | tr -d ' ')" = 9
check "and every line checks" sh -c "cd '$RELEASE' && sha256sum --check --quiet SHA256SUMS"
check "a changed file no longer checks" sh -c "cd '$RELEASE' && echo x >> result/run.txt && ! sha256sum --check --quiet SHA256SUMS >/dev/null 2>&1"
check "it prints the commit" prints "    commit: $COMMIT"

begin "REFUSAL: a release folder with something in it"
mkdir -p "$RELEASE"
printf 'from an earlier release\n' > "$RELEASE/old.txt"
refuses 2 "--release must name a folder that is absent or empty" --judge "$HANDOFF" --release "$RELEASE"
check "and what was in it is untouched" test "$(cat "$RELEASE/old.txt")" = "from an earlier release"

begin "REFUSAL: a tracked file changed since the commit"
printf '// edited\n' >> "$TREE/packages/chord/src/version.ts"
refuses 1 "--release: tracked files differ from HEAD" --judge "$HANDOFF" --release "$RELEASE"

begin "REFUSAL: a commit that is not on origin/main"
git -C "$TREE" -c user.name=test -c user.email=test@example.invalid commit -q --allow-empty -m "not pushed"
git -C "$TREE" rev-parse HEAD > "$HANDOFF/commit.txt"
refuses 1 "is not on origin/main as last fetched" --judge "$HANDOFF" --release "$RELEASE"

begin "REFUSAL: a checkout that moved on after the run was staged"
git -C "$TREE" -c user.name=test -c user.email=test@example.invalid commit -q --allow-empty -m "a later commit"
git -C "$TREE" update-ref refs/remotes/origin/main HEAD
refuses 1 "--release: the run was staged at commit '$COMMIT', and HEAD is now" --judge "$HANDOFF" --release "$RELEASE"

begin "--release with no folder named"
refuses 2 "--release needs a folder" --judge "$HANDOFF" --release

printf '\n%s passing, %s failures\n' "$passed" "$failed"
[ "$failed" = 0 ]
