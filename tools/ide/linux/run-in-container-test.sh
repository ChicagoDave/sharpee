#!/usr/bin/env bash
# run-in-container-test.sh — the refusal tests for run-in-container.sh.
#
# Purpose: the refusals that script makes before it starts a container each
# get a case here. A case passes only when the script exits 1, names the cause
# on stderr, and has written nothing to its output directory.
#
# REFUSALS WITH NO CASE HERE, named so the gap is not mistaken for coverage:
#   - "the Docker engine is not running": this suite needs the engine up for
#     the cases that reach past that check.
#   - exit-state's "the run did not reach 'app exit state: done'", which only a
#     real launch can produce. It was produced for real on 2026-12-02, and again
#     on Ubuntu 22.04 on 2026-12-03; both are quoted in findings.md.
#   - the packed launch's two own refusals, "did not recognize itself as
#     installed" and "did not resolve the toolchain inside its own package".
#     Neither has ever been produced: an app without the marker dies before it
#     logs anything they could read (findings.md, section 9).
#   - packaged-distributions with a bad story folder: it needs a packed
#     AppImage in the output directory to get that far.
#   - an output directory of `/` or the home directory: refusing it is the
#     point, and a test that passes those would be running the risk it guards.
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

printf '\n%s passing, %s failures\n' "$passed" "$failed"
[ "$failed" = 0 ]
