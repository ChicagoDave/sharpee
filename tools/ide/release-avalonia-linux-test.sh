#!/usr/bin/env bash
# release-avalonia-linux-test.sh — the tests for release-avalonia-linux.sh, run
# on a copy of the script in a scratch tree, so no real release folder, build
# output or container is touched.
#
# Purpose: the Linux release driver makes one promise, "nothing is collected
# that has not launched". Each case here asserts on the release folder itself
# afterwards: unchanged, file for file, after every refusal and every failure,
# and holding the launched AppImage beside the other platform's disk images,
# with CHECKSUMS.txt verifying, after a run that completes.
#
# Public interface:
#   release-avalonia-linux-test.sh        exit 0 when every case passes, 1 otherwise
#
# Owner context: tools/ide — Linux release tooling for the Avalonia desktop head.
#
# HOW IT IS ISOLATED. The driver finds its collaborators from its own location,
# so each case copies it into a fresh scratch tree shaped like the repository
# and runs the copy there, under `env -i` with a scratch HOME. The driver under
# test is the real file, byte for byte.
#
# WHAT IS REAL AND WHAT IS STUBBED. release-collect.sh is copied in beside the
# driver and is the real one, so the release folder each case reads was written
# by the script that owns it. The stand-ins are `docker`,
# package-avalonia-linux.sh and linux/run-in-container.sh: each does only what
# the driver reads back (a file written, an exit status) and can be told to
# fail. So this suite proves the driver's logic and NOT that the app launches.
# The packager's own logic is package-avalonia-linux-test.sh's; the real launch
# is the release run, recorded with its output in
# docs/work/chord-ava-linux-download/findings.md, section 11, and repeated by
# every release.
#
# NEEDS: no `docker` in /usr/bin or /bin, which is where the case about a
# missing docker looks.
set -uo pipefail

readonly HERE="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
readonly SCRIPT_NAME="release-avalonia-linux.sh"

SCRATCH="$(mktemp -d)" || { echo "could not make a scratch directory" >&2; exit 1; }
[ -n "$SCRATCH" ] && [ -d "$SCRATCH" ] || { echo "no scratch directory" >&2; exit 1; }
SCRATCH="$(cd -- "$SCRATCH" && pwd -P)"
trap 'rm -rf "$SCRATCH"' EXIT

readonly APP_VERSION="9.9.9"
readonly ARTIFACT_NAME="ChordAva-$APP_VERSION-x86_64.AppImage"

passed=0
failed=0
cases=0
pass() { passed=$((passed + 1)); printf '  ✓ %s\n' "$1"; }
fail() { failed=$((failed + 1)); printf '  ✗ %s — %s\n' "$1" "$2"; }

# check <name> <condition...> — one assertion, named.
check() {
  local name="$1"; shift
  if "$@"; then pass "$name"; else fail "$name" "condition false: $*"; fi
}

# stub <path> — write an executable stand-in from standard input.
stub() {
  mkdir -p "$(dirname "$1")"
  cat > "$1"
  chmod +x "$1"
}

# snapshot — every version folder under the release root: each directory, and
# each file with its hash, so "unchanged" covers a file added, removed or
# rewritten and a folder created. linux-x86_64/ is left out: it is the
# packager's own output folder, which nothing is uploaded from.
snapshot() {
  ( cd "$RELEASE_ROOT" && {
      find . -path ./linux-x86_64 -prune -o -type d -print | LC_ALL=C sort
      find . -path ./linux-x86_64 -prune -o -type f -print | LC_ALL=C sort | while IFS= read -r f; do shasum -a 256 "$f"; done
    } )
}

# begin <name> — a fresh scratch tree for one case, whose release folder
# already holds the macOS run's two disk images, put there by the real
# release-collect.sh. Sets the paths the case reads, clears ENVIRONMENT and
# SEARCH_PATH (which the case may then change), and records the folder as BEFORE.
begin() {
  CASE_NAME="$1"
  cases=$((cases + 1))
  CASE="$SCRATCH/case-$cases"
  TREE="$CASE/repo"
  IDE="$TREE/tools/ide"
  OUT="$CASE/out"
  CALLS="$CASE/calls"
  RELEASE_ROOT="$IDE/release-avalonia"
  DOWNLOADS="$RELEASE_ROOT/$APP_VERSION/downloads"
  CHECKSUMS="$RELEASE_ROOT/$APP_VERSION/CHECKSUMS.txt"
  LAUNCHED="$OUT/pack/Releases/ChordAva.AppImage"
  STORY="$TREE/test-stories/orchard"
  ENVIRONMENT=()
  SEARCH_PATH="$CASE/bin:/usr/bin:/bin"

  mkdir -p "$CASE/home" "$CASE/built" "$OUT" "$IDE/linux" "$STORY"
  : > "$CALLS"

  cp "$HERE/$SCRIPT_NAME" "$IDE/$SCRIPT_NAME"
  cp "$HERE/release-collect.sh" "$IDE/release-collect.sh"
  printf '      properties:\n        CFBundleShortVersionString: "%s"\n' "$APP_VERSION" > "$IDE/project.yml"
  printf 'story\n' > "$STORY/orchard.story"

  stub "$CASE/bin/docker" <<'STUB'
#!/bin/bash
# Stand-in for docker: `info` and `image inspect <name>`, the two calls the
# driver makes. An image whose tag is "absent" does not exist.
case "$1" in
  info) [ "${STUB_ENGINE:-up}" = up ] || exit 1 ;;
  image) case "$3" in *:absent) exit 1 ;; esac ;;
esac
exit 0
STUB

  stub "$IDE/package-avalonia-linux.sh" <<'STUB'
#!/bin/bash
# Stand-in for package-avalonia-linux.sh --version X. It writes the packed file
# in the container's output directory and the named artifact, as the packager
# does. `different` makes the two differ; `hollow` exits 0 having written nothing.
set -u
here="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
echo "packager $*" >> "$STUB_CALLS"
case "${STUB_PACKAGER:-ok}" in fail) exit 1 ;; hollow) exit 0 ;; esac
mkdir -p "$CHORD_AVA_LINUX_OUT/pack/Releases" "$here/release-avalonia/linux-x86_64"
printf 'the AppImage packed at %s\n' "$2" > "$CHORD_AVA_LINUX_OUT/pack/Releases/ChordAva.AppImage"
printf 'the AppImage packed at %s\n' "$2" > "$here/release-avalonia/linux-x86_64/ChordAva-$2-x86_64.AppImage"
[ "${STUB_PACKAGER:-ok}" = different ] && printf 'the AppImage of some other pack\n' > "$CHORD_AVA_LINUX_OUT/pack/Releases/ChordAva.AppImage"
exit 0
STUB

  stub "$IDE/linux/run-in-container.sh" <<'STUB'
#!/bin/bash
# Stand-in for run-in-container.sh: the launch and the per-distribution survey.
set -u
echo "container $*" >> "$STUB_CALLS"
case "$1" in
  packaged-exit-state) [ "${STUB_LAUNCH:-ok}" = ok ] || { echo "the run did not reach 'app exit state: done'" >&2; exit 1; } ;;
  packaged-distributions)
    [ "${STUB_SURVEY:-ok}" = ok ] || exit 1
    # The survey's rows, in the file and the shape the real survey writes them.
    # `none` exits 0 having written no file; `empty` writes a file with no row;
    # `blank` writes a file that holds only blank lines.
    rows="$CHORD_AVA_LINUX_OUT/distributions.txt"
    launched="launched: app exit state done, bundled, exited 0"
    case "${STUB_ROWS:-launched}" in
      none) ;;
      empty) : > "$rows" ;;
      blank) printf '\n\n' > "$rows" ;;
      launched)
        printf '%s\n' "ubuntu-24.04 | $launched | WebKitGTK 2.52.6 | log /out/a.log" \
                      "debian-13 | $launched | WebKitGTK 2.54.3 | log /out/b.log" > "$rows" ;;
      one-failed)
        printf '%s\n' "ubuntu-24.04 | $launched | WebKitGTK 2.52.6 | log /out/a.log" \
                      "fedora-45 | FAILED: run-in-container: the run did not reach 'app exit state: done' (exit 134). | WebKitGTK 2.54.3-2.fc45 | log /out/c.log" > "$rows" ;;
      no-image)
        printf '%s\n' "ubuntu-24.04 | $launched | WebKitGTK 2.52.6 | log /out/a.log" \
                      "debian-13 | image did not build | - | see /out/distribution-debian-13-build.log" \
                      "fedora-45 | FAILED: run-in-container: the run did not reach 'app exit state: done' (exit 134). | WebKitGTK 2.54.3-2.fc45 | log /out/c.log" > "$rows" ;;
    esac
    ;;
  *) echo "the stand-in container has no '$1'" >&2; exit 64 ;;
esac
STUB

  printf 'arm64 disk image\n' > "$CASE/built/ChordAva-$APP_VERSION-arm64.dmg"
  printf 'x86_64 disk image\n' > "$CASE/built/ChordAva-$APP_VERSION-x86_64.dmg"
  bash "$IDE/release-collect.sh" "$APP_VERSION" --kind dmg \
    "$CASE/built/ChordAva-$APP_VERSION-arm64.dmg" "$CASE/built/ChordAva-$APP_VERSION-x86_64.dmg" > /dev/null \
    || { echo "could not prepare the release folder for '$CASE_NAME'" >&2; exit 1; }
  BEFORE="$(snapshot)"
}

# run [arguments...] — run the scratch copy with a clean environment. Sets STATUS.
run() {
  STATUS=0
  env -i HOME="$CASE/home" PATH="$SEARCH_PATH" CHORD_AVA_LINUX_OUT="$OUT" STUB_CALLS="$CALLS" \
    ${ENVIRONMENT[@]+"${ENVIRONMENT[@]}"} \
    bash "$IDE/$SCRIPT_NAME" "$@" > "$CASE/stdout" 2> "$CASE/stderr" || STATUS=$?
}

says() { grep -qF -- "$1" "$CASE/stderr"; }
prints() { grep -qF -- "$1" "$CASE/stdout"; }
ran() { grep -q -- "^$1" "$CALLS"; }
verifies() { ( cd "$DOWNLOADS" && shasum -a 256 -c "$CHECKSUMS" >/dev/null 2>&1 ); }
lists() { [ "$(wc -l < "$CHECKSUMS" | tr -d ' ')" = "$1" ]; }

# refuses <expected stderr text> [arguments...] — a refusal made BEFORE the
# packaging: exit 1, the message, neither the packager nor the container
# started, and the release folder exactly as it was.
refuses() {
  local expected="$1"; shift
  run "$@"
  local problem=""
  [ "$STATUS" = 1 ] || problem="exit $STATUS, expected 1"
  says "$expected" || problem="${problem:+$problem; }stderr lacks '$expected': $(cat "$CASE/stderr")"
  [ ! -s "$CALLS" ] || problem="${problem:+$problem; }a collaborator ran: $(tr '\n' '|' < "$CALLS")"
  [ "$(snapshot)" = "$BEFORE" ] || problem="${problem:+$problem; }the release folder changed"
  if [ -z "$problem" ]; then pass "$CASE_NAME"; else fail "$CASE_NAME" "$problem"; fi
}

# stops <expected stderr text> <step that must not have run> [arguments...] — a
# failure AFTER the packaging started: exit 1, the message, the next step never
# reached, and the release folder exactly as it was (nothing collected). Pass ''
# for the step when nothing but the collect follows the failure.
stops() {
  local expected="$1" next="$2"; shift 2
  run "$@"
  local problem=""
  [ "$STATUS" = 1 ] || problem="exit $STATUS, expected 1"
  says "$expected" || problem="${problem:+$problem; }stderr lacks '$expected': $(cat "$CASE/stderr")"
  if [ -n "$next" ] && ran "$next"; then problem="${problem:+$problem; }'$next' ran after the failure"; fi
  [ "$(snapshot)" = "$BEFORE" ] || problem="${problem:+$problem; }the release folder changed"
  if [ -z "$problem" ]; then pass "$CASE_NAME"; else fail "$CASE_NAME" "$problem"; fi
}

echo "=== release-avalonia-linux.sh refuses before the packaging, and leaves the release folder alone"

begin "an unknown argument"
refuses "unknown argument '--fast'" --fast

begin "--version with no value"
refuses "--version needs a value" --version

begin "--story with no value"
refuses "--story needs a folder" --story

begin "a version that is not one"
refuses "'two' is not a version" --version two

begin "no version in project.yml and none given"
printf '      properties:\n        CFBundleVersion: "9"\n' > "$IDE/project.yml"
refuses "could not read CFBundleShortVersionString"

begin "a story folder that does not exist"
refuses "no story folder at '$CASE/absent-story'" --story "$CASE/absent-story"

begin "a story folder with no .story file"
mkdir -p "$CASE/empty-folder"
refuses "holds no .story file" --story "$CASE/empty-folder"

begin "a story folder whose name holds a single quote"
mkdir -p "$CASE/it's a story"
printf 'story\n' > "$CASE/it's a story/quoted.story"
refuses "contains a single quote" --story "$CASE/it's a story"

begin "docker not on PATH"
SEARCH_PATH="/usr/bin:/bin"
refuses "docker is not on PATH"

begin "the Docker engine not running"
ENVIRONMENT=(STUB_ENGINE=down)
refuses "the Docker engine is not running"

begin "no runtime image"
ENVIRONMENT=(CHORD_AVA_LINUX_RUNTIME_IMAGE=chord-ava-linux-runtime:absent)
refuses "no image 'chord-ava-linux-runtime:absent'"

echo "=== release-avalonia-linux.sh collects nothing that has not launched"

begin "the packager fails"
ENVIRONMENT=(STUB_PACKAGER=fail)
stops "package-avalonia-linux.sh failed" "container"

begin "the packager exits 0 and writes no artifact"
ENVIRONMENT=(STUB_PACKAGER=hollow)
stops "packaging reported success but wrote no" "container"

begin "the packed app does not complete its launch"
ENVIRONMENT=(STUB_LAUNCH=fail)
stops "the packed app did not complete its launch (output above). Nothing was collected." "container packaged-distributions"
check "and the launch's own output reaches stderr" says "the run did not reach 'app exit state: done'"

begin "the per-distribution survey cannot run"
ENVIRONMENT=(STUB_SURVEY=fail)
stops "the per-distribution survey could not run (output above). Nothing was collected." ""

begin "the survey exits 0 and leaves no rows"
ENVIRONMENT=(STUB_ROWS=none)
stops "the per-distribution survey reported success and left no rows" ""

begin "the survey exits 0 and leaves a rows file with no row in it"
ENVIRONMENT=(STUB_ROWS=empty)
stops "the per-distribution survey reported success and left no rows" ""

begin "the survey exits 0 and leaves a rows file that holds only blank lines"
ENVIRONMENT=(STUB_ROWS=blank)
stops "the per-distribution survey reported success and left no rows" ""

begin "the file that launched is not the file named for release"
ENVIRONMENT=(STUB_PACKAGER=different)
stops "is not the one named for release" ""

# A version folder the collect cannot write to: 9.9.7 is a file, not a folder.
begin "the collect fails"
printf 'not a folder\n' > "$RELEASE_ROOT/9.9.7"
BEFORE="$(snapshot)"
stops "could not collect the AppImage into release-avalonia/9.9.7/" "" --version 9.9.7

echo "=== release-avalonia-linux.sh collects"

begin "a run with no arguments"
run
check "it exits 0" test "$STATUS" = 0
check "the packager, the launch and the survey ran, in that order, on the default story" test "$(cat "$CALLS")" = "packager --version $APP_VERSION
container packaged-exit-state $STORY
container packaged-distributions $STORY"
check "the AppImage is in downloads/" test -f "$DOWNLOADS/$ARTIFACT_NAME"
check "and is the file that launched, byte for byte" cmp -s "$LAUNCHED" "$DOWNLOADS/$ARTIFACT_NAME"
check "the arm64 disk image is still there, byte for byte" cmp -s "$CASE/built/ChordAva-$APP_VERSION-arm64.dmg" "$DOWNLOADS/ChordAva-$APP_VERSION-arm64.dmg"
check "and the x86_64 disk image" cmp -s "$CASE/built/ChordAva-$APP_VERSION-x86_64.dmg" "$DOWNLOADS/ChordAva-$APP_VERSION-x86_64.dmg"
check "CHECKSUMS.txt lists all three" lists 3
check "and each line verifies against the folder" verifies
check "it says every distribution launched" prints "    survey: all 2 distributions launched"
check "it closes on its Done line, and nothing follows it" test "$(tail -1 "$CASE/stdout")" = "=== Done — Chord Ava $APP_VERSION for Linux"

echo "=== release-avalonia-linux.sh ends by naming each distribution that did not launch"

# after_done — what the run printed from its closing "=== Done" line to the end.
after_done() { sed -n '/^=== Done — /,$p' "$CASE/stdout"; }

begin "a survey in which one distribution did not launch"
ENVIRONMENT=(STUB_ROWS=one-failed)
run
check "it still exits 0" test "$STATUS" = 0
check "the AppImage is still collected, byte for byte" cmp -s "$LAUNCHED" "$DOWNLOADS/$ARTIFACT_NAME"
check "CHECKSUMS.txt lists all three, and each line verifies" sh -c "[ \"\$(wc -l < '$CHECKSUMS' | tr -d ' ')\" = 3 ] && cd '$DOWNLOADS' && shasum -a 256 -c '$CHECKSUMS' >/dev/null 2>&1"
check "its Done line counts the ones that did not launch" test "$(after_done | head -1)" = "=== Done — Chord Ava $APP_VERSION for Linux, with 1 of 2 distributions NOT launched:"
check "the row that failed follows it, with its verdict" sh -c "sed -n '/^=== Done — /,\$p' '$CASE/stdout' | grep -qF \"fedora-45 | FAILED: run-in-container: the run did not reach 'app exit state: done' (exit 134).\""
check "a row that launched is not among them" sh -c "! sed -n '/^=== Done — /,\$p' '$CASE/stdout' | grep -q 'ubuntu-24.04'"
check "it says the AppImage was collected" sh -c "sed -n '/^=== Done — /,\$p' '$CASE/stdout' | grep -qF 'The AppImage was collected.'"
check "it does not say every distribution launched" sh -c "! grep -q 'survey: all' '$CASE/stdout'"

begin "a survey in which one image did not build and one launch failed"
ENVIRONMENT=(STUB_ROWS=no-image)
run
check "it still exits 0" test "$STATUS" = 0
check "its Done line counts both" test "$(after_done | head -1)" = "=== Done — Chord Ava $APP_VERSION for Linux, with 2 of 3 distributions NOT launched:"
check "the image that did not build is named" sh -c "sed -n '/^=== Done — /,\$p' '$CASE/stdout' | grep -qF 'debian-13 | image did not build'"
check "and the launch that failed" sh -c "sed -n '/^=== Done — /,\$p' '$CASE/stdout' | grep -qF 'fedora-45 | FAILED:'"

begin "a run with --skip-distributions, with rows left by an earlier run's survey"
printf '%s\n' "fedora-45 | FAILED: an earlier run's row | WebKitGTK 2.54.3 | log /out/old.log" > "$OUT/distributions.txt"
run --skip-distributions
check "it exits 0" test "$STATUS" = 0
check "it reports no survey, since none ran" sh -c "! grep -q -e 'survey:' -e 'fedora-45' '$CASE/stdout'"
check "it closes on the plain Done line" test "$(tail -1 "$CASE/stdout")" = "=== Done — Chord Ava $APP_VERSION for Linux"

begin "a run with --skip-distributions, --version, and --story with a trailing slash"
mkdir -p "$CASE/my-story"
printf 'story\n' > "$CASE/my-story/mine.story"
run --skip-distributions --version 9.9.8 --story "$CASE/my-story/"
check "it exits 0" test "$STATUS" = 0
check "the packager got the version, and the launch the folder without its slash" test "$(cat "$CALLS")" = "packager --version 9.9.8
container packaged-exit-state $CASE/my-story"
check "the survey did not run" sh -c "! grep -q 'packaged-distributions' '$CALLS'"
check "the AppImage is in that version's downloads/" cmp -s "$LAUNCHED" "$RELEASE_ROOT/9.9.8/downloads/ChordAva-9.9.8-x86_64.AppImage"
check "and its CHECKSUMS.txt names it" grep -q 'ChordAva-9.9.8-x86_64.AppImage$' "$RELEASE_ROOT/9.9.8/CHECKSUMS.txt"
check "the other version's folder is untouched" test "$(cd "$RELEASE_ROOT/$APP_VERSION" && find . -type f | LC_ALL=C sort | tr '\n' ' ')" = "./CHECKSUMS.txt ./downloads/ChordAva-$APP_VERSION-arm64.dmg ./downloads/ChordAva-$APP_VERSION-x86_64.dmg "

printf '\n%s passing, %s failures\n' "$passed" "$failed"
[ "$failed" = 0 ]
