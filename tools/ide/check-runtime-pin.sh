#!/usr/bin/env bash
# check-runtime-pin.sh — say which .NET runtime a build of Chord Ava carries,
# and refuse it when that is not the runtime the project file pins.
#
# Purpose: the packaged app carries its own .NET runtime, and which one is set
# by one line of PaneHost.csproj (RuntimeFrameworkVersion, for self-contained
# publishes). A publish that does not honour that line falls back to whatever
# runtime the build machine's SDK brings, and nothing else in a release would
# notice: the app builds, packs and signs the same. So each packager runs this
# on its publish before it stages, packs or signs anything, and the Mac's
# Windows collector runs it on the log the clean machine sent back. The pin is
# read from the project file every time, so this check and the setting cannot
# name different versions.
#
# Public interface:
#   check-runtime-pin.sh <publish folder> [--project FILE]
#       Exit 0, printing "    runtime: .NET X ...", when the one runtime pack
#       version named in <publish folder>/PaneHost.deps.json is the pinned one.
#   check-runtime-pin.sh --log <app log> [--project FILE]
#       The same, reading the version from the log's first
#       "host: native host — .NET X" line. Windows line endings are accepted.
#   --project FILE   the project file that sets the pin
#                    (default: PaneHost/PaneHost.csproj beside this script)
#   Exit 1: the runtime is not the pinned one, or one side could not be read;
#           the reason is on standard error and nothing is printed.
#   Exit 2: the script was misused.
#   It writes no file.
#
# Invariant: the project file sets RuntimeFrameworkVersion exactly once. None,
# or more than one, is refused, because then no single version is the pin.
#
# Owner context: tools/ide — release tooling for the Avalonia desktop head.
#
# References:
#   GH #983 — Fedora 45 has only OpenSSL 4, which .NET runtimes before 10.0.15
#             cannot load; the pin is what keeps the app on one that can.
set -euo pipefail

readonly IDE_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
readonly DEPS_NAME="PaneHost.deps.json"
readonly USAGE="usage: check-runtime-pin.sh <publish folder> [--project FILE] | check-runtime-pin.sh --log <app log> [--project FILE]"

fails()  { echo "check-runtime-pin: $*" >&2; exit 1; }
misuse() { echo "check-runtime-pin: $*" >&2; exit 2; }

mode="publish"
target=""
project="$IDE_DIR/PaneHost/PaneHost.csproj"
while [ $# -gt 0 ]; do
  case "$1" in
    --log)     [ $# -ge 2 ] || misuse "--log needs a file. $USAGE"; mode="log"
               [ -z "$target" ] || misuse "one publish folder or one log at a time. $USAGE"; target="$2"; shift 2 ;;
    --project) [ $# -ge 2 ] || misuse "--project needs a file. $USAGE"; project="$2"; shift 2 ;;
    --*)       misuse "unknown argument '$1'. $USAGE" ;;
    *)         [ -z "$target" ] || misuse "one publish folder or one log at a time. $USAGE"; target="${1%/}"; shift ;;
  esac
done
[ -n "$target" ] || misuse "$USAGE"

# --- The pin -------------------------------------------------------
[ -f "$project" ] || fails "no project file at '$project', so there is no pinned runtime to compare with."
PINNED="$(tr -d '\r' < "$project" | sed -n 's/^ *<RuntimeFrameworkVersion>\([0-9][0-9.]*\)<\/RuntimeFrameworkVersion> *$/\1/p')"
[ -n "$PINNED" ] || fails "'$project' sets no RuntimeFrameworkVersion, so no runtime is pinned."
[ "$(printf '%s\n' "$PINNED" | wc -l | tr -d ' ')" = 1 ] \
  || fails "'$project' sets more than one RuntimeFrameworkVersion ($(printf '%s' "$PINNED" | tr '\n' ' ')), so no single runtime is the pinned one."

# --- The runtime this build carries --------------------------------
if [ "$mode" = "log" ]; then
  [ -f "$target" ] || fails "no app log at '$target'."
  source_name="the app that wrote '$target' ran on"
  CARRIED="$(tr -d '\r' < "$target" | sed -n 's/.*host: native host — \.NET \([0-9][0-9.]*\) on .*/\1/p' | head -1)"
  [ -n "$CARRIED" ] || fails "'$target' has no host line (\"host: native host — .NET X on ...\"), so it does not say which runtime the app ran on."
else
  [ -d "$target" ] || fails "no publish folder at '$target'."
  deps="$target/$DEPS_NAME"
  [ -f "$deps" ] || fails "'$target' holds no $DEPS_NAME, so it does not say which runtime the publish carries."
  source_name="the publish in '$target' carries"
  CARRIED="$(tr -d '\r' < "$deps" | sed -n 's/.*"runtimepack\.Microsoft\.NETCore\.App\.Runtime\.[A-Za-z0-9-]*\/\([0-9][0-9.]*\)".*/\1/p' | LC_ALL=C sort -u)"
  [ -n "$CARRIED" ] || fails "'$deps' names no runtime pack: this is not a self-contained publish, so the app would carry no runtime of its own."
  [ "$(printf '%s\n' "$CARRIED" | wc -l | tr -d ' ')" = 1 ] \
    || fails "'$deps' names more than one runtime version ($(printf '%s' "$CARRIED" | tr '\n' ' ')); the pinned one is $PINNED."
fi

[ "$CARRIED" = "$PINNED" ] || fails "wrong .NET runtime.
  $source_name:   .NET $CARRIED
  the pinned runtime is:   .NET $PINNED  ($project)
  A build on another runtime must not ship. The usual cause is a publish that
  was not self-contained, or a project file other than this checkout's."

echo "    runtime: .NET $CARRIED, the pinned one"
