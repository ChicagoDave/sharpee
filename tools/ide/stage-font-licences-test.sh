#!/usr/bin/env bash
# stage-font-licences-test.sh — the tests for stage-font-licences.sh, run in a
# scratch directory so no build output and no tracked file is touched.
#
# Purpose: the script has two jobs, and each has a case that hands it the
# defect it exists to catch. Staging: the licence files reach the destination
# unedited, an earlier staged folder is replaced, and a family without its
# licence stops the staging before anything is written. Checking: a package
# with a licence missing or altered is refused by name. Each case asserts on
# what is on disk afterwards.
#
# Public interface:
#   stage-font-licences-test.sh        exit 0 when every case passes, 1 otherwise
#
# THE FIRST CASES READ THE REAL FONTS FOLDER (PaneHost/Fonts), so the script is
# proven on the families the app really bundles and not only on a stand-in.
#
# Owner context: tools/ide — release tooling for the Avalonia desktop head.
set -uo pipefail

readonly HERE="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
readonly SCRIPT="$HERE/stage-font-licences.sh"
readonly REAL_FONTS="$HERE/PaneHost/Fonts"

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
says() { grep -qF -- "$1" "$SCRATCH/stderr"; }

# fixture <folder> — a fonts folder with two families, one of them modified,
# and one folder that is not a family because it holds no font file.
fixture() {
  mkdir -p "$1/Alpha" "$1/Beta" "$1/notes"
  printf 'font bytes\n' > "$1/Alpha/Alpha-Regular.ttf"
  printf 'the licence of Alpha\n' > "$1/Alpha/OFL.txt"
  printf 'font bytes\n' > "$1/Beta/Beta-Regular.otf"
  printf 'the licence of Beta\n' > "$1/Beta/OFL.txt"
  printf 'what was changed in Beta\n' > "$1/Beta/MODIFIED.txt"
  printf 'not a family\n' > "$1/notes/OFL.txt"
}

echo "=== stage-font-licences.sh on the app's real fonts"

REAL_OUT="$SCRATCH/real"
mkdir -p "$REAL_OUT"
run "$REAL_OUT"
check "it exits 0" test "$STATUS" = 0
real_families=0
for folder in "$REAL_FONTS"/*/; do
  family="$(basename "$folder")"
  real_families=$((real_families + 1))
  check "$family's licence is staged byte for byte" cmp -s "$folder/OFL.txt" "$REAL_OUT/font-licences/$family/OFL.txt"
done
check "the app bundles at least one family" test "$real_families" -ge 1
check "Fira Code's note of what was changed is staged byte for byte" \
  cmp -s "$REAL_FONTS/FiraCode/MODIFIED.txt" "$REAL_OUT/font-licences/FiraCode/MODIFIED.txt"
check "a README says what the folder is" grep -qF "The licences of the fonts bundled with Chord Ava." "$REAL_OUT/font-licences/README.txt"
check "no font file is copied with the licences" sh -c "! find '$REAL_OUT/font-licences' -name '*.ttf' | grep -q ."
run --check "$REAL_OUT"
check "the check passes on what was just staged" test "$STATUS" = 0

echo "=== staging"

FONTS="$SCRATCH/fonts"
fixture "$FONTS"
OUT="$SCRATCH/out"
mkdir -p "$OUT/font-licences/Gone"
printf 'from an earlier run\n' > "$OUT/font-licences/Gone/OFL.txt"
run "$OUT" --fonts "$FONTS"
check "it exits 0" test "$STATUS" = 0
check "each family's licence is staged" test "$(cat "$OUT/font-licences/Alpha/OFL.txt")" = "the licence of Alpha" -a "$(cat "$OUT/font-licences/Beta/OFL.txt")" = "the licence of Beta"
check "a family's note of what was changed is staged with it" test "$(cat "$OUT/font-licences/Beta/MODIFIED.txt")" = "what was changed in Beta"
check "a family with no such note gets none" test ! -e "$OUT/font-licences/Alpha/MODIFIED.txt"
check "a folder holding no font file is not a family" test ! -e "$OUT/font-licences/notes"
check "an earlier staged folder was replaced, not added to" test ! -e "$OUT/font-licences/Gone"

MISSING_FONTS="$SCRATCH/fonts-missing-licence"
fixture "$MISSING_FONTS"
rm "$MISSING_FONTS/Beta/OFL.txt"
MISSING_OUT="$SCRATCH/out-missing"
mkdir -p "$MISSING_OUT"
run "$MISSING_OUT" --fonts "$MISSING_FONTS"
check "a family without its licence stops the staging" test "$STATUS" = 1
check "and the family is named" says "the bundled family 'Beta' has no OFL.txt"
check "and nothing was written, not even the families that have theirs" test ! -e "$MISSING_OUT/font-licences"

EMPTY_FONTS="$SCRATCH/fonts-empty"
mkdir -p "$EMPTY_FONTS/notes" "$SCRATCH/out-empty"
run "$SCRATCH/out-empty" --fonts "$EMPTY_FONTS"
check "a fonts folder with no family is refused" test "$STATUS" = 1
check "and says so" says "holds no font family"
check "and nothing was written" test ! -e "$SCRATCH/out-empty/font-licences"

run "$SCRATCH/no-such-destination" --fonts "$FONTS"
check "a destination that does not exist is misuse" test "$STATUS" = 2
check "and it was not created" test ! -e "$SCRATCH/no-such-destination"

echo "=== checking a package"

PACKAGE="$SCRATCH/package"
mkdir -p "$PACKAGE"
bash "$SCRIPT" "$PACKAGE" --fonts "$FONTS" >/dev/null
run --check "$PACKAGE" --fonts "$FONTS"
check "a package holding every licence passes" test "$STATUS" = 0

rm "$PACKAGE/font-licences/Alpha/OFL.txt"
run --check "$PACKAGE" --fonts "$FONTS"
check "a package missing one family's licence is refused" test "$STATUS" = 1
check "and the missing file is named" says "missing: font-licences/Alpha/OFL.txt"

bash "$SCRIPT" "$PACKAGE" --fonts "$FONTS" >/dev/null
printf 'another text\n' > "$PACKAGE/font-licences/Beta/OFL.txt"
rm "$PACKAGE/font-licences/Beta/MODIFIED.txt"
run --check "$PACKAGE" --fonts "$FONTS"
check "a package whose licence text was altered is refused" test "$STATUS" = 1
check "and the altered file is named" says "differs from its source: font-licences/Beta/OFL.txt"
check "and the missing note of what was changed is named in the same run" says "missing: font-licences/Beta/MODIFIED.txt"

mkdir -p "$SCRATCH/bare-package"
run --check "$SCRATCH/bare-package" --fonts "$FONTS"
check "a package with no font-licences folder is refused" test "$STATUS" = 1
check "and says the licences are not in the package" says "holds no font-licences folder"
check "the check writes nothing" test ! -e "$SCRATCH/bare-package/font-licences"

echo "=== misuse"

run
check "no folder given is misuse" test "$STATUS" = 2
run "$OUT" --fast
check "an unknown argument is misuse" test "$STATUS" = 2
run "$OUT" --fonts "$SCRATCH/no-such-fonts"
check "a fonts folder that does not exist is misuse" test "$STATUS" = 2

printf '\n%s passing, %s failures\n' "$passed" "$failed"
[ "$failed" = 0 ]
