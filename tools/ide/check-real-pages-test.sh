#!/usr/bin/env bash
# check-real-pages-test.sh — the tests for check-real-pages.sh's judge, run on
# logs written here so no app is launched.
#
# Purpose: check-real-pages.sh is an instrument, and an instrument is only
# worth its pass if it is known to fail. Each case hands the judge a log with
# one defect it exists to catch and asserts on the exit code and on what it
# says, beside the one log it must pass. The passing log's probe lines are the
# ones ProbePlayErrorsAsync writes (tools/ide/PaneHost/Shell/ShellWindow.PlayErrors.cs);
# every failing log is that log with one thing changed.
#
# Public interface:
#   check-real-pages-test.sh        exit 0 when every case passes, 1 otherwise
#
# Owner context: tools/ide — the Avalonia desktop head's local gates.
set -uo pipefail

readonly HERE="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
readonly SCRIPT="$HERE/check-real-pages.sh"

SCRATCH="$(mktemp -d)" || { echo "could not make a scratch directory" >&2; exit 1; }
[ -n "$SCRATCH" ] && [ -d "$SCRATCH" ] || { echo "no scratch directory" >&2; exit 1; }
trap 'rm -rf "$SCRATCH"' EXIT

passed=0
failed=0
pass() { passed=$((passed + 1)); printf '  ✓ %s\n' "$1"; }
fail() { failed=$((failed + 1)); printf '  ✗ %s — %s\n' "$1" "$2"; }

# The run's own lines around the probe, as the app writes them.
readonly GOOD="$SCRATCH/good.log"
cat > "$GOOD" <<'LOG'
[   0.412s] ── app exit state: the authoring loop, on a real story ──
[   2.118s]   opened: id=scullery, 3 file(s) in the pane, editor 62 lines, built=False
[   6.796s]   tab switch Testing→Play→Docs→Testing: cards 6 → 6, turn records 4 → 4 (no replay — the pane was shown, not reloaded)
[   7.902s]   work tabs: 7 tab(s) — Build, Play, Testing, Index, Documentation, Publish, World
[   7.902s]   report group before the error: folded on Problems, tabs Problems
[   7.910s]   game errors: the Play page threw (thrown), with 0 listed before it
[   8.490s] play console: “The world has no getLastCreatedEntityId method”, 1 frame(s), 0 resolved
[   8.501s]   game errors: 1 listed in the Game errors tab, badge 1, report group open on Game errors, tabs Problems, Game errors
[   8.501s]   game error: “The world has no getLastCreatedEntityId method” — raw “TypeError: world.getLastCreatedEntityId is not a function.”, 1 frame(s), 0 resolved
[   8.501s]   game error explanation: shown=True, sections title / What happened / How to fix / Original error
[   9.001s]   run button: before=Run, on click=Running…
[   9.623s] app exit state: done
LOG

# judged <name> <expected exit> <expected text> <log> — the judge's exit code,
# and the text it must print (standard output for a pass, standard error for a
# failure).
judged() {
  local name="$1" expected_exit="$2" expected_text="$3" log="$4"
  local out err status=0
  out="$(bash "$SCRIPT" --log "$log" 2>"$SCRATCH/stderr")" || status=$?
  err="$(cat "$SCRATCH/stderr")"
  local problem=""
  [ "$status" = "$expected_exit" ] || problem="exit $status, expected $expected_exit"
  local said="$err"
  [ "$expected_exit" = 0 ] && said="$out"
  case "$said" in
    *"$expected_text"*) ;;
    *) problem="${problem:+$problem; }it did not say '$expected_text' (stdout: $out; stderr: $err)" ;;
  esac
  if [ -z "$problem" ]; then pass "$name"; else fail "$name" "$problem"; fi
}

# without <text> <log-out> — the good log with every line holding <text> removed.
without() { grep -vF -- "$1" "$GOOD" > "$2"; }

# with_line_changed <from> <to> <log-out> — the good log with one phrase replaced.
# <from> is matched as a pattern, so it must hold no `*`, `?` or `[`. The two
# are left unquoted inside the expansion on purpose: bash 3.2, which macOS
# ships, keeps quotes written there as literal characters in the result.
with_line_changed() {
  local from="$1" to="$2" out="$3" line
  case "$from" in *[*?[]*) echo "with_line_changed: '$from' holds a pattern character" >&2; exit 1 ;; esac
  : > "$out"
  while IFS= read -r line; do
    printf '%s\n' "${line/$from/$to}" >> "$out"
  done < "$GOOD"
  # A change that changed nothing would hand the judge the good log.
  if cmp -s "$GOOD" "$out"; then echo "with_line_changed: '$from' is not in the good log" >&2; exit 1; fi
}

echo "check-real-pages.sh --log"

judged "passes a run whose page threw and whose error opened the Game errors tab" \
  0 "passed — game errors: 1 listed in the Game errors tab, badge 1, report group open on Game errors" "$GOOD"

without "game errors: 1 listed in the Game errors tab" "$SCRATCH/no-listed.log"
judged "fails when the Game errors line is missing" \
  1 "lists nothing in the Game errors tab" "$SCRATCH/no-listed.log"

without "game errors: the Play page threw" "$SCRATCH/no-throw.log"
judged "fails when the Play page never threw, even with an error listed" \
  1 "the real Play page never threw" "$SCRATCH/no-throw.log"

with_line_changed "game errors: 1 listed in the Game errors tab, badge 1, report group open on Game errors, tabs Problems, Game errors" \
  "game errors: FAILED — the Play page threw and no error was listed" "$SCRATCH/probe-failed.log"
judged "fails when the probe says nothing arrived" \
  1 "the Play page threw and no error was listed" "$SCRATCH/probe-failed.log"

with_line_changed "game errors: 1 listed" "game errors: 2 listed" "$SCRATCH/two-listed.log"
judged "fails when the tab lists more than the one error" \
  1 "did not list exactly one error" "$SCRATCH/two-listed.log"

with_line_changed "report group open on Game errors" "report group folded on Game errors" "$SCRATCH/folded.log"
judged "fails when the report group stayed folded" \
  1 "did not open on Game errors" "$SCRATCH/folded.log"

with_line_changed "report group open on Game errors" "report group open on Problems" "$SCRATCH/on-problems.log"
judged "fails when the report group opened on another tab" \
  1 "did not open on Game errors" "$SCRATCH/on-problems.log"

# The listed line moved above the throw: an error from before the page threw.
{ grep -F -- "game errors: 1 listed in the Game errors tab" "$GOOD"; grep -vF -- "game errors: 1 listed in the Game errors tab" "$GOOD"; } > "$SCRATCH/listed-first.log"
judged "fails when the error was listed before the page threw" \
  1 "lists nothing in the Game errors tab" "$SCRATCH/listed-first.log"

judged "refuses a log that is not there, as misuse" \
  2 "no log at" "$SCRATCH/absent.log"

status=0
out="$(bash "$SCRIPT" --log 2>&1)" || status=$?
if [ "$status" = 2 ]; then pass "refuses --log with no file, as misuse"; else fail "refuses --log with no file, as misuse" "exit $status: $out"; fi

status=0
out="$(bash "$SCRIPT" --log "$GOOD" some-story 2>&1)" || status=$?
if [ "$status" = 2 ]; then pass "refuses --log together with a story folder"; else fail "refuses --log together with a story folder" "exit $status: $out"; fi

status=0
out="$(bash "$SCRIPT" --judge "$GOOD" 2>&1)" || status=$?
if [ "$status" = 2 ]; then pass "refuses a flag it does not know"; else fail "refuses a flag it does not know" "exit $status: $out"; fi

status=0
out="$(bash "$SCRIPT" --log "$GOOD" --timeout soon 2>&1)" || status=$?
if [ "$status" = 2 ]; then pass "refuses a timeout that is not whole seconds"; else fail "refuses a timeout that is not whole seconds" "exit $status: $out"; fi

printf '\n%d passed, %d failed\n' "$passed" "$failed"
[ "$failed" = 0 ]
