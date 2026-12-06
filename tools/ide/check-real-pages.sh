#!/usr/bin/env bash
# check-real-pages.sh — the one judge of what Chord Ava's REAL pages did in an
# `--app-exit-state` run (ADR-411 D12, AC-6).
#
# Purpose: the headless tests have no web engine, so the only check that runs
# the real Play page is the app's own exit-state run, which has the page throw
# and logs what reached the window. Until this script nothing read that log.
# It passes a run only when the log shows ONE error listed in the report
# group's Game errors tab, with the group open on that tab, AFTER the Play page
# itself threw.
#
# Public interface:
#   check-real-pages.sh [<story-folder>] [--timeout SECONDS]
#       Run the checkout build's `--app-exit-state` on a scratch copy of the
#       story (default: test-stories/scullery) and judge its log. This opens
#       the app's window for a few seconds. Needs DOTNET_ROOT and
#       SHARPEE_IDE_TOOLCHAIN in the environment (tools/ide/PaneHost/README.md).
#   check-real-pages.sh --log <shell-log.txt>
#       Judge a log a run already wrote. tools/ide/linux/run-in-container.sh
#       calls this form on its own run's log, so the Mac and the container are
#       judged by the same lines.
#
#   Exit 0: the run passed, and the Game errors line is printed.
#   Exit 1: the log does not show it; the reason is on standard error.
#   Exit 2: the script was misused or could not run the app at all.
#
# THE LINES IT READS are written by ProbePlayErrorsAsync in
# tools/ide/PaneHost/Shell/ShellWindow.PlayErrors.cs. Change the wording there
# and here together; check-real-pages-test.sh holds a log of each kind.
#
# Owner context: tools/ide — the Avalonia desktop head's local gates.
set -uo pipefail

readonly IDE_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
readonly REPO_ROOT="$(cd -- "$IDE_DIR/../.." && pwd)"
readonly USAGE="usage: check-real-pages.sh [<story-folder>] [--timeout SECONDS] | check-real-pages.sh --log <shell-log.txt>"

readonly THREW='game errors: the Play page threw'
readonly LISTED='game errors: 1 listed in the Game errors tab'
readonly OPEN_ON='report group open on Game errors'
readonly PROBE_FAILED='game errors: FAILED'
readonly DONE='app exit state: done'

misuse() { printf 'check-real-pages: %s\n' "$*" >&2; exit 2; }
fails()  { printf 'check-real-pages: FAILED — %s\n' "$*" >&2; exit 1; }

# judge_log <log> — exit 0 with the Game errors line printed, or exit 1 saying
# what the log lacks. Reads the log and nothing else.
judge_log() {
  local log="$1"
  [ -f "$log" ] || misuse "no log at '$log'."

  if grep -qF -- "$PROBE_FAILED" "$log"; then
    fails "the Play page threw and no error was listed: $(grep -F -m1 -- "$PROBE_FAILED" "$log"). Log: $log"
  fi

  local threw_at
  threw_at="$(grep -nF -m1 -- "$THREW" "$log" | cut -d: -f1)"
  [ -n "$threw_at" ] \
    || fails "the log has no '$THREW' line, so the real Play page never threw in this run. Log: $log"

  # Only what follows the throw counts: an error listed before it is some
  # other error, and says nothing about the page's own error hook.
  local listed
  listed="$(tail -n "+$((threw_at + 1))" "$log" | grep -F -m1 -- 'game errors: ' | grep -F -- ' listed in the Game errors tab' || true)"
  [ -n "$listed" ] \
    || fails "after the Play page threw, the log lists nothing in the Game errors tab. Log: $log"
  case "$listed" in
    *"$LISTED"*) ;;
    *) fails "after the Play page threw, the Game errors tab did not list exactly one error: ${listed#*] }. Log: $log" ;;
  esac
  case "$listed" in
    *"$OPEN_ON"*) ;;
    *) fails "the error was listed, but the report group did not open on Game errors: ${listed#*] }. Log: $log" ;;
  esac

  printf 'check-real-pages: passed — %s\n' "$(printf '%s' "$listed" | sed 's/^\[[^]]*\] *//')"
}

# run_and_judge <story-folder> <limit> — the checkout build's exit-state run on
# a scratch copy of the story, then judge_log on what it wrote. The scratch is
# removed when the run passes and left, with its path printed, when it does not.
run_and_judge() {
  local story_folder="${1%/}" limit="$2"
  [ -d "$story_folder" ] || misuse "no folder at '$story_folder'."
  local story_file
  story_file="$(find "$story_folder" -maxdepth 1 -name '*.story' | head -1)"
  [ -n "$story_file" ] || misuse "'$story_folder' holds no .story file."
  [ -n "${DOTNET_ROOT:-}" ] || misuse "DOTNET_ROOT is not set (tools/ide/PaneHost/README.md)."
  [ -n "${SHARPEE_IDE_TOOLCHAIN:-}" ] || misuse "SHARPEE_IDE_TOOLCHAIN is not set (tools/ide/PaneHost/README.md)."
  [ -x "$SHARPEE_IDE_TOOLCHAIN/bin/sharpee" ] || misuse "no toolchain at '$SHARPEE_IDE_TOOLCHAIN'."
  command -v dotnet >/dev/null 2>&1 || misuse "dotnet is not on PATH."

  local scratch name
  scratch="$(mktemp -d)" || misuse "could not make a scratch directory."
  name="$(basename "$story_folder")"
  # A fresh copy: the run builds the story and edits its tree, and the original
  # (a tracked test story) is never the thing it writes to.
  cp -R "$story_folder" "$scratch/$name"
  local log="$scratch/dev/shell-log.txt"

  printf 'check-real-pages: --app-exit-state on a copy of %s (limit %ss); the app window opens\n' "$name" "$limit"
  SHARPEE_IDE_DEV_OUT="$scratch/dev" dotnet run --project "$IDE_DIR/PaneHost/PaneHost.csproj" -- \
    --app-exit-state "$scratch/$name/$(basename "$story_file")" >"$scratch/run-output.txt" 2>&1 &
  local app=$!
  # macOS ships no `timeout`; a run that never exits is ended here and reported.
  ( sleep "$limit"; kill "$app" 2>/dev/null ) &
  local watchdog=$!
  local status=0
  wait "$app" || status=$?
  kill "$watchdog" 2>/dev/null
  wait "$watchdog" 2>/dev/null

  [ -f "$log" ] || fails "the run left no log (exit $status). Its output: $scratch/run-output.txt"
  grep -qF -- "$DONE" "$log" \
    || fails "the run did not reach '$DONE' (exit $status). Its log: $log"
  [ "$status" = 0 ] \
    || fails "the run logged '$DONE' and then exited $status. Its log: $log"
  # judge_log exits the script on a failure, leaving the scratch for reading.
  judge_log "$log"
  rm -rf "$scratch"
}

story_folder=""
log=""
limit=300
while [ $# -gt 0 ]; do
  case "$1" in
    --log)     [ $# -ge 2 ] || misuse "--log needs a file. $USAGE"; log="$2"; shift 2 ;;
    --timeout) [ $# -ge 2 ] || misuse "--timeout needs a value. $USAGE"; limit="$2"; shift 2 ;;
    -*)        misuse "unknown argument '$1'. $USAGE" ;;
    *)         [ -z "$story_folder" ] || misuse "unexpected extra argument '$1'. $USAGE"; story_folder="$1"; shift ;;
  esac
done
case "$limit" in ''|*[!0-9]*) misuse "--timeout takes whole seconds." ;; esac

if [ -n "$log" ]; then
  [ -z "$story_folder" ] || misuse "--log judges a log; it takes no story folder. $USAGE"
  judge_log "$log"
else
  run_and_judge "${story_folder:-$REPO_ROOT/test-stories/scullery}" "$limit"
fi
