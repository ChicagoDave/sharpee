#!/usr/bin/env bash
# run-in-container-test.sh — the refusal tests for run-in-container.sh.
#
# Purpose: the refusals that script makes before it starts a container each
# get a case here. A case passes only when the script exits 1, names the cause
# on stderr, and has written nothing to its output directory.
#
# REFUSALS WITH NO CASE HERE, named so the gap is not mistaken for coverage:
#   - an output directory of `/` or the home directory: refusing it is the
#     point, and a test that passes those would be running the risk it guards.
#
# TWO KINDS OF CASE. Most run the script against the real Docker engine and
# stop before any container starts. The cases under "with a stand-in docker"
# put a script named `docker` first on PATH instead. What they test is what the
# script does with a launch's RESULT, its log and its exit status, and the
# results in question are ones a working build does not produce on demand: a
# hang, a crash after the last log line, an app that does not know it is
# installed, an app that resolved a toolchain outside its package. The stand-in
# writes the log such a launch would leave and exits as it would.
#
# WHAT THE STAND-IN DOES NOT SHOW: that a real packed app can leave such a log.
# The hang has been seen for real (Ubuntu 22.04, 2026-12-03, findings.md
# section 9). "bundled: False" and a toolchain outside the package never have:
# a packed app without its marker dies before it logs anything (same section).
# So those two cases prove the check fires on such a log, and nothing about
# whether an app can write one.
#
# Public interface:
#   run-in-container-test.sh        exit 0 when every case passes, 1 otherwise
#
# Owner context: tools/ide — Linux release tooling for the Avalonia head.
#
# WHAT THIS DOES NOT COVER, AND WHERE THAT IS COVERED. The script's successes
# (an image built, a solution compiled, a suite run, an app launched, an
# AppImage packed) are real container runs taking minutes each. They are run
# as the plan's demonstrations and recorded with their output in
# docs/work/chord-ava-linux-download/findings.md, not repeated here.
#
# NEEDS: the Docker engine running, the image built (`run-in-container.sh
# image`) and a Linux toolchain at the script's default path. The cases that
# test a missing image or toolchain point the script at one that does not
# exist; the rest need the real ones to get past those checks to their own.
set -uo pipefail

readonly HERE="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
readonly SCRIPT="$HERE/run-in-container.sh"
readonly REPO_ROOT="$(cd -- "$HERE/../../.." && pwd)"

SCRATCH="$(mktemp -d)"
trap 'rm -rf "$SCRATCH"' EXIT

passed=0
failed=0

# refuses <name> <expected stderr text> <command...> — run the command with an
# empty output directory of its own, and assert exit 1, the message, and that
# the output directory is still empty.
refuses() {
  local name="$1" expected="$2"; shift 2
  local out="$SCRATCH/out-$passed-$failed"
  mkdir -p "$out"
  local stderr status=0
  stderr="$(CHORD_AVA_LINUX_OUT="$out" "$@" 2>&1 >/dev/null)" || status=$?
  local problem=""
  [ "$status" = 1 ] || problem="exit $status, expected 1"
  case "$stderr" in *"$expected"*) ;; *) problem="${problem:+$problem; }stderr lacks '$expected': $stderr" ;; esac
  [ -z "$(ls -A "$out")" ] || problem="${problem:+$problem; }it wrote to its output directory: $(ls -A "$out" | tr '\n' ' ')"
  if [ -z "$problem" ]; then
    passed=$((passed + 1)); printf '  ✓ %s\n' "$name"
  else
    failed=$((failed + 1)); printf '  ✗ %s — %s\n' "$name" "$problem"
  fi
}

# --- Fixtures --------------------------------------------------------
# A toolchain-shaped directory whose node is not a Linux binary.
mkdir -p "$SCRATCH/wrong-toolchain/bin" "$SCRATCH/wrong-toolchain/node/bin"
printf '#!/bin/sh\n' > "$SCRATCH/wrong-toolchain/bin/sharpee"
chmod +x "$SCRATCH/wrong-toolchain/bin/sharpee"
printf 'not an ELF file\n' > "$SCRATCH/wrong-toolchain/node/bin/node"
# A capability fixture folder with its story, and a story outside it.
mkdir -p "$SCRATCH/fixture" "$SCRATCH/empty-folder"
printf 'story\n' > "$SCRATCH/fixture/fixture.story"
printf 'story\n' > "$SCRATCH/elsewhere.story"
# A story folder whose name the script must not paste into a quoted command.
mkdir -p "$SCRATCH/it's a story"
printf 'story\n' > "$SCRATCH/it's a story/quoted.story"

echo "=== run-in-container.sh refuses"

refuses "no subcommand" "usage: run-in-container.sh" \
  bash "$SCRIPT"
refuses "an unknown subcommand" "unknown subcommand 'deploy'" \
  bash "$SCRIPT" deploy
refuses "an argument to a subcommand that takes none" "build takes no arguments" \
  bash "$SCRIPT" build --fast
refuses "a missing image" "no image 'chord-ava-linux-build:absent'" \
  env CHORD_AVA_LINUX_IMAGE=chord-ava-linux-build:absent bash "$SCRIPT" build
refuses "a missing toolchain" "no Linux toolchain at $SCRATCH/absent-toolchain" \
  env CHORD_AVA_LINUX_TOOLCHAIN="$SCRATCH/absent-toolchain" bash "$SCRIPT" test
refuses "a toolchain whose node is not Linux x86_64" "is not a Linux x86_64 binary" \
  env CHORD_AVA_LINUX_TOOLCHAIN="$SCRATCH/wrong-toolchain" bash "$SCRIPT" test
refuses "test with the fixture folder unset" "SHARPEE_IDE_CAPABILITY_FIXTURE does not name a folder" \
  env -u SHARPEE_IDE_CAPABILITY_FIXTURE -u SHARPEE_IDE_CAPABILITY_STORY bash "$SCRIPT" test
refuses "test with the fixture story unset" "SHARPEE_IDE_CAPABILITY_STORY does not name a file" \
  env -u SHARPEE_IDE_CAPABILITY_STORY SHARPEE_IDE_CAPABILITY_FIXTURE="$SCRATCH/fixture" bash "$SCRIPT" test
refuses "test with a story outside the fixture folder" "is not inside SHARPEE_IDE_CAPABILITY_FIXTURE" \
  env SHARPEE_IDE_CAPABILITY_FIXTURE="$SCRATCH/fixture" SHARPEE_IDE_CAPABILITY_STORY="$SCRATCH/elsewhere.story" bash "$SCRIPT" test
refuses "publish with a version that is not one" "'2.0.0; rm' is not a version" \
  bash "$SCRIPT" publish --version '2.0.0; rm'
refuses "publish with --version and no value" "--version needs a value" \
  bash "$SCRIPT" publish --version
refuses "pack with a version that is not one" "'two' is not a version" \
  bash "$SCRIPT" pack --version two
refuses "pack with no publish" "no publish at" \
  bash "$SCRIPT" pack
refuses "exit-state with no story folder" "exit-state needs a story folder" \
  bash "$SCRIPT" exit-state
refuses "exit-state with a folder that does not exist" "no folder at '$SCRATCH/absent-story'" \
  bash "$SCRIPT" exit-state "$SCRATCH/absent-story"
refuses "exit-state with a timeout that is not seconds" "--timeout takes whole seconds" \
  bash "$SCRIPT" exit-state "$SCRATCH/empty-folder" --timeout soon
refuses "exit-state with no publish" "no publish at" \
  bash "$SCRIPT" exit-state "$SCRATCH/fixture"
refuses "exit-state on a folder with no .story file" "holds no .story file" \
  bash "$SCRIPT" exit-state "$SCRATCH/empty-folder"
refuses "exit-state on a story whose name holds a single quote" "contains a single quote" \
  bash "$SCRIPT" exit-state "$SCRATCH/it's a story"
refuses "test with a fixture folder that does not exist" "SHARPEE_IDE_CAPABILITY_FIXTURE does not name a folder" \
  env SHARPEE_IDE_CAPABILITY_FIXTURE="$SCRATCH/absent-fixture" SHARPEE_IDE_CAPABILITY_STORY="$SCRATCH/fixture/fixture.story" bash "$SCRIPT" test
refuses "test with a fixture story that does not exist" "SHARPEE_IDE_CAPABILITY_STORY does not name a file" \
  env SHARPEE_IDE_CAPABILITY_FIXTURE="$SCRATCH/fixture" SHARPEE_IDE_CAPABILITY_STORY="$SCRATCH/fixture/absent.story" bash "$SCRIPT" test
refuses "any subcommand with docker not on PATH" "docker is not on PATH" \
  env PATH=/usr/bin:/bin bash "$SCRIPT" build

# test with no node on the host: docker must still be found, so PATH is a
# scratch directory holding only a link to docker, then the system directories.
mkdir -p "$SCRATCH/docker-only"
ln -s "$(command -v docker)" "$SCRATCH/docker-only/docker"
refuses "test with no node on the host to build the editor bridge" "node is not on PATH" \
  env PATH="$SCRATCH/docker-only:/usr/bin:/bin" \
      SHARPEE_IDE_CAPABILITY_FIXTURE="$SCRATCH/fixture" SHARPEE_IDE_CAPABILITY_STORY="$SCRATCH/fixture/fixture.story" \
      bash "$SCRIPT" test

# The packed-app subcommands.
refuses "packaged-toolchain with no packed AppImage" "no packed AppImage at" \
  bash "$SCRIPT" packaged-toolchain
refuses "packaged-toolchain given an argument" "packaged-toolchain takes no arguments" \
  bash "$SCRIPT" packaged-toolchain now
refuses "packaged-exit-state with no packed AppImage" "no packed AppImage at" \
  bash "$SCRIPT" packaged-exit-state "$SCRATCH/fixture"
refuses "packaged-exit-state with no runtime image" "no image 'chord-ava-linux-runtime:absent'" \
  env CHORD_AVA_LINUX_RUNTIME_IMAGE=chord-ava-linux-runtime:absent bash "$SCRIPT" packaged-exit-state "$SCRATCH/fixture"
refuses "packaged-distributions with no packed AppImage" "no packed AppImage at" \
  bash "$SCRIPT" packaged-distributions "$SCRATCH/fixture"

# refuses_out <name> <expected stderr text> <output directory value> <must-not-exist path>
# — the refusals that are about the output directory itself. Each asserts exit
# 1, the message, and that the directory the value would have reached inside
# the repository was not created.
refuses_out() {
  local name="$1" expected="$2" value="$3" forbidden="$4"
  local stderr status=0
  stderr="$(cd "$REPO_ROOT" && CHORD_AVA_LINUX_OUT="$value" bash "$SCRIPT" build 2>&1 >/dev/null)" || status=$?
  local problem=""
  [ "$status" = 1 ] || problem="exit $status, expected 1"
  case "$stderr" in *"$expected"*) ;; *) problem="${problem:+$problem; }stderr lacks '$expected': $stderr" ;; esac
  [ ! -e "$forbidden" ] || problem="${problem:+$problem; }it created $forbidden"
  if [ -z "$problem" ]; then
    passed=$((passed + 1)); printf '  ✓ %s\n' "$name"
  else
    failed=$((failed + 1)); printf '  ✗ %s — %s\n' "$name" "$problem"
    rm -rf "$forbidden"
  fi
}

readonly INSIDE_NAME=".refusal-test-out"
readonly INSIDE="$REPO_ROOT/tools/ide/linux/$INSIDE_NAME"
ln -s "$REPO_ROOT/tools/ide/linux" "$SCRATCH/link-into-checkout"

refuses_out "an output directory inside the repository" "is inside the repository" \
  "$INSIDE" "$INSIDE"
refuses_out "a relative output directory" "must be an absolute path" \
  "tools/ide/linux/$INSIDE_NAME" "$INSIDE"
refuses_out "an output directory that reaches the repository through '..'" "must not contain '..'" \
  "$REPO_ROOT/../$(basename "$REPO_ROOT")/tools/ide/linux/$INSIDE_NAME" "$INSIDE"
refuses_out "an output directory that reaches the repository through a symlink" "is inside the repository" \
  "$SCRATCH/link-into-checkout/$INSIDE_NAME" "$INSIDE"
refuses_out "an output directory inside the repository under another letter case" "is inside the repository" \
  "$(printf '%s' "$REPO_ROOT" | tr '[:lower:]' '[:upper:]')/tools/ide/linux/$INSIDE_NAME" "$INSIDE"

# pack against a publish built at another version: needs a publish to exist,
# so it has its own output directory with one in it.
mismatch="$SCRATCH/out-mismatch"
mkdir -p "$mismatch/publish"
printf '#!/bin/sh\n' > "$mismatch/publish/PaneHost"
chmod +x "$mismatch/publish/PaneHost"
printf '1.0.0\n' > "$mismatch/publish.version"
status=0
stderr="$(CHORD_AVA_LINUX_OUT="$mismatch" bash "$SCRIPT" pack --version 2.0.0 2>&1 >/dev/null)" || status=$?
if [ "$status" = 1 ] && [ ! -e "$mismatch/pack" ] && case "$stderr" in *"was built at '1.0.0', not 2.0.0"*) true ;; *) false ;; esac; then
  passed=$((passed + 1)); printf '  ✓ %s\n' "pack of a publish built at another version"
else
  failed=$((failed + 1)); printf '  ✗ %s — exit %s, pack created=%s, stderr: %s\n' \
    "pack of a publish built at another version" "$status" "$([ -e "$mismatch/pack" ] && echo yes || echo no)" "$stderr"
fi

# --- With a stand-in docker ------------------------------------------
echo "=== run-in-container.sh, with a stand-in docker"

pass() { passed=$((passed + 1)); printf '  ✓ %s\n' "$1"; }
fail() { failed=$((failed + 1)); printf '  ✗ %s — %s\n' "$1" "$2"; }

readonly STAND_IN_PATH="$SCRATCH/stand-in:/usr/bin:/bin"
# The log of a launch whose real pages pass check-real-pages.sh, shared with
# that script's own suite, which asserts it is byte for byte its passing log.
export STAND_IN_REAL_PAGES="$HERE/../test-fixtures/real-pages-passing-log.txt"
[ -f "$STAND_IN_REAL_PAGES" ] || { echo "no passing log at $STAND_IN_REAL_PAGES" >&2; exit 1; }
mkdir -p "$SCRATCH/stand-in"
cat > "$SCRATCH/stand-in/docker" <<'STAND_IN'
#!/bin/bash
# Stand-in for docker, as run-in-container.sh calls it. `info`, `image inspect`
# and `build` only answer. `run` is either the survey's package query or a
# launch; for a launch it writes the head's log where the script will read it
# (the folder mounted at /out, under the name in SHARPEE_IDE_DEV_OUT) and exits
# as that launch would.
set -u
case "$1" in
  info) [ "${STAND_IN_ENGINE:-up}" = up ]; exit $? ;;
  image) exit 0 ;;
  build)
    case " $* " in *":${STAND_IN_UNBUILDABLE:-none} "*) echo "the base image could not be pulled"; exit 1 ;; esac
    exit 0 ;;
  run) ;;
  *) echo "the stand-in docker has no '$1'" >&2; exit 64 ;;
esac
case "$*" in *dpkg-query*) printf '2.52.6'; exit 0 ;; esac
out="" dev_out=""
for argument in "$@"; do
  case "$argument" in
    *:/out) out="${argument%:/out}" ;;
    SHARPEE_IDE_DEV_OUT=/out/*) dev_out="${argument#SHARPEE_IDE_DEV_OUT=/out/}" ;;
  esac
done
[ -n "$out" ] && [ -n "$dev_out" ] || { echo "the stand-in docker was not given a launch" >&2; exit 64; }
result="${STAND_IN_LAUNCH:-good}"
[ "$dev_out" = "dev-packaged-${STAND_IN_HANGING:-none}" ] && result=hang
[ "$result" = no-log ] && exit 1
if [ "$result" = needs-log-folder ]; then
  # As the packed app did on three releases on 2026-12-12: given no folder it
  # could write its log in, it died before it logged a line. This stand-in
  # never makes the folder, so only the script's own can let it finish.
  [ -d "$out/$dev_out" ] && [ -z "$(ls -A "$out/$dev_out")" ] || exit 134
  result=good
else
  mkdir -p "$out/$dev_out"
fi
log="$out/$dev_out/shell-log.txt"
bundled="True"
toolchain="/out/pack/extracted/usr/bin/toolchain/bin/sharpee (tier: bundled)"
keeper=".NET holds the signal handler"
status=0
case "$result" in
  hang) printf '[   0.412s] fonts: resolved\n' > "$log"; exit 124 ;;
  crash-after-done) status=134 ;;
  not-installed) bundled="False" ;;
  toolchain-elsewhere) toolchain="/toolchain/bin/sharpee (tier: SHARPEE_IDE_TOOLCHAIN)" ;;
  keeper-held-by-glib) keeper="the signal handler is held by /lib/x86_64-linux-gnu/libglib-2.0.so.0; the keeper told .NET 17 time(s)" ;;
  keeper-refused) keeper="not kept (the SIGCHLD handler belongs to /out/pack/extracted/usr/bin/PaneHost, not to .NET)" ;;
  keeper-absent) keeper="" ;;
esac
printf '[   2.433s]   toolchain: %s\n[   2.434s]   bundled: %s\n' "$toolchain" "$bundled" > "$log"
[ -z "$keeper" ] || printf '[   2.435s]   child exits: %s\n' "$keeper" >> "$log"
# The rest of a launch's log: what its real pages did, down to "app exit state:
# done". The script hands every finished launch's log to check-real-pages.sh,
# so a log without these lines is refused there before the checks under test.
cat "$STAND_IN_REAL_PAGES" >> "$log"
exit "$status"
STAND_IN
chmod +x "$SCRATCH/stand-in/docker"

# packed_out <name> — a fresh output directory holding a packed AppImage, which
# is all the packed-app subcommands ask of it before they launch.
packed_out() {
  local out="$SCRATCH/packed-$1"
  mkdir -p "$out/pack/Releases"
  printf 'a packed AppImage\n' > "$out/pack/Releases/ChordAva.AppImage"
  printf '%s' "$out"
}

# launch <name> <expected exit> <expected output text> <launch result> — run
# packaged-exit-state on the fixture story with the stand-in producing that
# result. Asserts the exit status, the text, that the launch was given a COPY
# of the story, and that the original folder is as it was.
launch() {
  local name="$1" expected_status="$2" expected="$3" result="$4"
  local out output status=0 problem=""
  out="$(packed_out "launch-$result")"
  output="$(PATH="$STAND_IN_PATH" CHORD_AVA_LINUX_OUT="$out" STAND_IN_LAUNCH="$result" \
    bash "$SCRIPT" packaged-exit-state "$SCRATCH/fixture" 2>&1)" || status=$?
  [ "$status" = "$expected_status" ] || problem="exit $status, expected $expected_status"
  case "$output" in *"$expected"*) ;; *) problem="${problem:+$problem; }output lacks '$expected': $output" ;; esac
  [ -f "$out/stories/fixture/fixture.story" ] || problem="${problem:+$problem; }the launch was not given a copy of the story"
  [ "$(ls -A "$SCRATCH/fixture")" = "fixture.story" ] && [ "$(cat "$SCRATCH/fixture/fixture.story")" = "story" ] \
    || problem="${problem:+$problem; }the original story folder changed"
  if [ -z "$problem" ]; then pass "$name"; else fail "$name" "$problem"; fi
}

refuses "any subcommand with the Docker engine not running" "the Docker engine is not running" \
  env PATH="$STAND_IN_PATH" STAND_IN_ENGINE=down bash "$SCRIPT" build

launch "a packed launch that completes" 0 \
  'packaged exit-state reached "app exit state: done", exited 0, and its real pages passed' good
launch "a packed launch that leaves no log" 1 \
  "the run left no log at" no-log
launch "a packed launch that hangs until the limit ends it" 1 \
  "the run did not reach 'app exit state: done' (exit 124)" hang
launch "a packed launch that logs done and then crashes" 1 \
  "the run logged 'app exit state: done' and then exited 134" crash-after-done
launch "a packed app that does not know it is installed" 1 \
  "the packed app did not recognize itself as installed (no 'bundled: True')" not-installed
launch "a packed app that resolved a toolchain outside its package" 1 \
  "the packed app did not resolve the toolchain inside its own package" toolchain-elsewhere
launch "a packed app whose keeper found GLib holding the child-exit signal" 0 \
  'packaged exit-state reached "app exit state: done", exited 0, and its real pages passed' keeper-held-by-glib
launch "a packed app whose child-exit keeper refused" 1 \
  "the packed app's child-exit keeper is not watching (not kept (the SIGCHLD handler belongs to /out/pack/extracted/usr/bin/PaneHost, not to .NET))" keeper-refused
launch "a packed app that logs no child-exit line" 1 \
  "the packed app's child-exit keeper is not watching (the log has no 'child exits:' line)" keeper-absent
launch "a packed launch is handed its log folder, there and empty, when none existed" 0 \
  'packaged exit-state reached "app exit state: done", exited 0, and its real pages passed' needs-log-folder

# An earlier run's log folder: the next launch gets the same folder, emptied.
# The old log said "done", so a launch that leaves no log must not pass on it.
earlier_out="$(packed_out earlier-log)"
earlier_folder="$earlier_out/dev-packaged-exit-state"
mkdir -p "$earlier_folder/nested"
printf '[   2.434s]   bundled: True\n[  22.143s] app exit state: done\n' > "$earlier_folder/shell-log.txt"
printf 'left by an earlier run\n' > "$earlier_folder/nested/other.txt"
status=0
output="$(PATH="$STAND_IN_PATH" CHORD_AVA_LINUX_OUT="$earlier_out" STAND_IN_LAUNCH=no-log \
  bash "$SCRIPT" packaged-exit-state "$SCRATCH/fixture" 2>&1)" || status=$?
if [ "$status" = 1 ] && case "$output" in *"the run left no log at"*) true ;; *) false ;; esac; then
  pass "a launch that leaves no log does not pass on an earlier run's log"
else
  fail "a launch that leaves no log does not pass on an earlier run's log" "exit $status: $output"
fi
if [ -d "$earlier_folder" ] && [ -z "$(ls -A "$earlier_folder")" ]; then
  pass "the earlier run's log folder is still there, and empty"
else
  fail "the earlier run's log folder is still there, and empty" "it holds: $(ls -A "$earlier_folder" 2>&1)"
fi
printf 'left by an earlier run\n' > "$earlier_folder/shell-log.txt"
status=0
output="$(PATH="$STAND_IN_PATH" CHORD_AVA_LINUX_OUT="$earlier_out" STAND_IN_LAUNCH=needs-log-folder \
  bash "$SCRIPT" packaged-exit-state "$SCRATCH/fixture" 2>&1)" || status=$?
if [ "$status" = 0 ]; then
  pass "a launch after an earlier run is handed the folder emptied"
else
  fail "a launch after an earlier run is handed the folder emptied" "exit $status: $output"
fi

# survey_refuses <name> <expected stderr text> [arguments...] — a refusal by
# packaged-distributions with a packed AppImage present: exit 1, the message,
# and no results file started.
survey_refuses() {
  local name="$1" expected="$2"; shift 2
  local out stderr status=0 problem=""
  out="$(packed_out "survey-refusal-$passed-$failed")"
  stderr="$(PATH="$STAND_IN_PATH" CHORD_AVA_LINUX_OUT="$out" bash "$SCRIPT" packaged-distributions "$@" 2>&1 >/dev/null)" || status=$?
  [ "$status" = 1 ] || problem="exit $status, expected 1"
  case "$stderr" in *"$expected"*) ;; *) problem="${problem:+$problem; }stderr lacks '$expected': $stderr" ;; esac
  [ ! -e "$out/distributions.txt" ] || problem="${problem:+$problem; }it started a results file"
  if [ -z "$problem" ]; then pass "$name"; else fail "$name" "$problem"; fi
}

survey_refuses "packaged-distributions with no story folder" "packaged-distributions needs a story folder"
survey_refuses "packaged-distributions with a folder that does not exist" "no folder at '$SCRATCH/absent-story'" \
  "$SCRATCH/absent-story"

# The survey is not a gate: one release whose image will not build and one
# whose launch hangs each get an honest row, and the command still exits 0.
survey_out="$(packed_out survey)"
status=0
PATH="$STAND_IN_PATH" CHORD_AVA_LINUX_OUT="$survey_out" STAND_IN_UNBUILDABLE=fedora-45 STAND_IN_HANGING=ubuntu-22.04 \
  bash "$SCRIPT" packaged-distributions "$SCRATCH/fixture" > "$SCRATCH/survey.log" 2>&1 || status=$?
rows="$survey_out/distributions.txt"
row() { grep -qF -- "$1" "$rows" 2>/dev/null; }
if [ "$status" = 0 ]; then pass "a survey with two failing releases exits 0"; else fail "a survey with two failing releases exits 0" "exit $status: $(cat "$SCRATCH/survey.log")"; fi
if [ "$(wc -l < "$rows" 2>/dev/null | tr -d ' ')" = 6 ]; then pass "it writes one row per release"; else fail "it writes one row per release" "rows: $(cat "$rows" 2>/dev/null)"; fi
if [ "$(grep -c '| launched: app exit state done, bundled, exited 0 | WebKitGTK 2.52.6 |' "$rows" 2>/dev/null)" = 4 ]; then pass "four releases are recorded as launched, with their WebKitGTK"; else fail "four releases are recorded as launched, with their WebKitGTK" "rows: $(cat "$rows" 2>/dev/null)"; fi
if row "ubuntu-22.04 | FAILED: run-in-container: the run did not reach 'app exit state: done' (exit 124)"; then pass "the hanging release's row carries the launch's own refusal"; else fail "the hanging release's row carries the launch's own refusal" "rows: $(cat "$rows" 2>/dev/null)"; fi
if row "fedora-45 | image did not build | - | see "; then pass "the release whose image did not build has a row saying so"; else fail "the release whose image did not build has a row saying so" "rows: $(cat "$rows" 2>/dev/null)"; fi

printf '\n%s passing, %s failures\n' "$passed" "$failed"
[ "$failed" = 0 ]
