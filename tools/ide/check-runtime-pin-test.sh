#!/usr/bin/env bash
# check-runtime-pin-test.sh — the tests for check-runtime-pin.sh, run in a
# scratch directory so no build output and no tracked file is touched.
#
# Purpose: the check has one job, to stop a build whose app carries a .NET
# runtime other than the pinned one. Each way it reads a runtime (a publish
# folder, an app log) has a case that hands it the defect it exists to catch:
# a publish and a log that name another runtime. The other cases cover what it
# must refuse because it cannot read one side, and that it writes nothing.
#
# Public interface:
#   check-runtime-pin-test.sh        exit 0 when every case passes, 1 otherwise
#
# ONE CASE READS THE REAL PROJECT FILE (PaneHost/PaneHost.csproj), so the check
# is proven on the line the app really sets and not only on a stand-in. The
# publish folders and logs are written here in the shape `dotnet publish` and
# the app write them.
#
# Owner context: tools/ide — release tooling for the Avalonia desktop head.
set -uo pipefail

readonly HERE="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
readonly SCRIPT="$HERE/check-runtime-pin.sh"
readonly REAL_PROJECT="$HERE/PaneHost/PaneHost.csproj"
readonly PIN="10.0.16"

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

# run <arguments...> — run the script from an empty working directory, keeping
# its exit status and what it said.
run() {
  STATUS=0
  ( cd "$WORKING" && bash "$SCRIPT" "$@" ) >"$SCRATCH/stdout" 2>"$SCRATCH/stderr" || STATUS=$?
}
says() { grep -qF -- "$1" "$SCRATCH/stderr"; }
prints() { grep -qF -- "$1" "$SCRATCH/stdout"; }

# project <file> <version...> — a project file that sets RuntimeFrameworkVersion
# once for each version given, in the conditioned group the real file uses.
project() {
  local file="$1"; shift
  {
    printf '<Project Sdk="Microsoft.NET.Sdk">\n  <PropertyGroup>\n    <TargetFramework>net10.0</TargetFramework>\n  </PropertyGroup>\n'
    local version
    for version in "$@"; do
      printf "  <PropertyGroup Condition=\"'\$(SelfContained)' == 'true'\">\n    <RuntimeFrameworkVersion>%s</RuntimeFrameworkVersion>\n  </PropertyGroup>\n" "$version"
    done
    printf '</Project>\n'
  } > "$file"
}

# publish <folder> <rid/version...> — a publish folder whose PaneHost.deps.json
# names each runtime pack given, in the three places a real one names it.
publish() {
  local folder="$1"; shift
  mkdir -p "$folder"
  {
    printf '{\n  "targets": {\n    ".NETCoreApp,Version=v10.0/any": {\n      "PaneHost/9.9.9": {\n        "dependencies": {\n          "Avalonia": "12.1.2"'
    local pack
    for pack in "$@"; do
      printf ',\n          "runtimepack.Microsoft.NETCore.App.Runtime.%s": "%s"' "${pack%%/*}" "${pack##*/}"
    done
    printf '\n        }\n      }'
    for pack in "$@"; do
      printf ',\n      "runtimepack.Microsoft.NETCore.App.Runtime.%s": {\n        "runtime": {}\n      }' "$pack"
    done
    printf '\n    }\n  },\n  "libraries": {\n    "PaneHost/9.9.9": { "type": "project" }'
    for pack in "$@"; do
      printf ',\n    "runtimepack.Microsoft.NETCore.App.Runtime.%s": {\n      "type": "runtimepack"\n    }' "$pack"
    done
    printf '\n  }\n}\n'
  } > "$folder/PaneHost.deps.json"
}

# log <file> <version> [line ending] — an app log whose host line names the
# runtime given, between the lines a real log has around it.
log() {
  local ending="${3:-\n}"
  printf "[   2.446s] chord version check: toolchain Sharpee 7.7.7 · Chord 6.6.6 — no warning${ending}[   2.453s]   host: native host — .NET %s on Microsoft Windows 10.0.26100 (X64); pid 7732${ending}[   2.453s]   bundled: True${ending}" "$2" > "$1"
}

# listing <folder> — every file under a folder with its checksum, for comparing
# the folder before a run and after it.
listing() { ( cd "$1" && find . -type f | LC_ALL=C sort | while IFS= read -r name; do shasum -a 256 "$name"; done ); }

# Each kind of file the script reads has a folder of its own, and every run
# starts in a folder that holds nothing, so "it writes no file" can be checked
# on each: the folder is listed before a run and after it.
readonly WORKING="$SCRATCH/working"
readonly PROJECTS="$SCRATCH/projects"
readonly LOGS="$SCRATCH/logs"
mkdir -p "$WORKING" "$PROJECTS" "$LOGS"

PROJECT="$PROJECTS/PaneHost.csproj"
project "$PROJECT" "$PIN"

echo "=== check-runtime-pin.sh on a publish folder"

publish "$SCRATCH/pinned" "linux-x64/$PIN"
before="$(listing "$SCRATCH/pinned")"
run "$SCRATCH/pinned" --project "$PROJECT"
check "a publish that carries the pinned runtime: it exits 0" test "$STATUS" = 0
check "it prints the runtime it found" prints "runtime: .NET $PIN"
check "it wrote nothing into the publish folder" test "$(listing "$SCRATCH/pinned")" = "$before"

publish "$SCRATCH/fallback" "osx-arm64/10.0.8"
before="$(listing "$SCRATCH/fallback")"
run "$SCRATCH/fallback" --project "$PROJECT"
check "REFUSAL: a publish that carries the SDK's own runtime: it exits 1" test "$STATUS" = 1
check "it names the runtime the publish carries" says "carries:   .NET 10.0.8"
check "and the pinned one" says "the pinned runtime is:   .NET $PIN"
check "and prints no runtime line" test ! -s "$SCRATCH/stdout"
check "the refusal wrote nothing into the publish folder" test "$(listing "$SCRATCH/fallback")" = "$before"

publish "$SCRATCH/newer" "win-x64/10.0.12"
run "$SCRATCH/newer" --project "$PROJECT"
check "REFUSAL: a publish that carries a newer SDK's runtime, as the 3.1.2 installer did: it exits 1" test "$STATUS" = 1
check "it names that runtime" says "10.0.12"

# Neither version is the pinned one, so each can only come from the file.
publish "$SCRATCH/two" "linux-x64/10.0.12" "linux-x64/10.0.8"
run "$SCRATCH/two" --project "$PROJECT"
check "REFUSAL: a publish that names two runtime versions: it exits 1" test "$STATUS" = 1
check "it names both versions the file holds" says "(10.0.12 10.0.8)"

publish "$SCRATCH/two-with-pin" "linux-x64/$PIN" "linux-x64/10.0.8"
run "$SCRATCH/two-with-pin" --project "$PROJECT"
check "REFUSAL: two runtime versions, one of them the pinned one: it still exits 1" test "$STATUS" = 1

publish "$SCRATCH/framework-dependent"
run "$SCRATCH/framework-dependent" --project "$PROJECT"
check "REFUSAL: a publish that names no runtime pack: it exits 1" test "$STATUS" = 1
check "it says so" says "names no runtime pack"

mkdir -p "$SCRATCH/empty"
run "$SCRATCH/empty" --project "$PROJECT"
check "REFUSAL: a folder with no PaneHost.deps.json: it exits 1" test "$STATUS" = 1
check "it names the missing file" says "PaneHost.deps.json"

run "$SCRATCH/absent" --project "$PROJECT"
check "REFUSAL: no folder at the path given: it exits 1" test "$STATUS" = 1
check "it says there is no publish folder there" says "no publish folder at '$SCRATCH/absent'"

echo "=== check-runtime-pin.sh reads the pin from the project file"

project "$PROJECTS/unpinned.csproj"
run "$SCRATCH/pinned" --project "$PROJECTS/unpinned.csproj"
check "REFUSAL: a project file that sets no RuntimeFrameworkVersion: it exits 1" test "$STATUS" = 1
check "it says the project sets none" says "sets no RuntimeFrameworkVersion"

project "$PROJECTS/twice.csproj" "$PIN" "10.0.15"
run "$SCRATCH/pinned" --project "$PROJECTS/twice.csproj"
check "REFUSAL: a project file that sets it twice: it exits 1" test "$STATUS" = 1
check "it says the project sets more than one" says "more than one RuntimeFrameworkVersion"

run "$SCRATCH/pinned" --project "$PROJECTS/no-such.csproj"
check "REFUSAL: no project file: it exits 1" test "$STATUS" = 1
check "it names the file" says "no-such.csproj"
check "the project files' folder holds only the three this suite wrote" test "$(cd "$PROJECTS" && ls | LC_ALL=C sort | tr '\n' ' ')" = "PaneHost.csproj twice.csproj unpinned.csproj "

REAL_PIN="$(sed -n 's/^ *<RuntimeFrameworkVersion>\([0-9][0-9.]*\)<\/RuntimeFrameworkVersion> *$/\1/p' "$REAL_PROJECT")"
check "the app's real project file sets one RuntimeFrameworkVersion" test "$(printf '%s\n' "$REAL_PIN" | grep -c .)" = 1
publish "$SCRATCH/real-pin" "linux-x64/$REAL_PIN"
run "$SCRATCH/real-pin"
check "with no --project, a publish on the real file's runtime passes" test "$STATUS" = 0
check "and the line names the real file's runtime" prints "runtime: .NET $REAL_PIN"
publish "$SCRATCH/real-other" "linux-x64/10.0.8"
run "$SCRATCH/real-other"
check "REFUSAL: with no --project, a publish on 10.0.8 is refused against the real file" test "$STATUS" = 1

echo "=== check-runtime-pin.sh on an app log"

log "$LOGS/pinned.log" "$PIN"
log "$LOGS/windows.log" "$PIN" '\r\n'
log "$LOGS/other.log" "10.0.12"
printf '[   0.412s] app exit state: done\n' > "$LOGS/no-host.log"
before="$(listing "$LOGS")"

run --log "$LOGS/pinned.log" --project "$PROJECT"
check "a log whose host line names the pinned runtime: it exits 0" test "$STATUS" = 0
check "it prints the runtime it found" prints "runtime: .NET $PIN"

run --log "$LOGS/windows.log" --project "$PROJECT"
check "the same log with Windows line endings: it exits 0" test "$STATUS" = 0

run --log "$LOGS/other.log" --project "$PROJECT"
check "REFUSAL: a log whose host line names another runtime: it exits 1" test "$STATUS" = 1
check "it names the runtime the app ran on" says "ran on:   .NET 10.0.12"
check "and the pinned one" says "the pinned runtime is:   .NET $PIN"

run --log "$LOGS/no-host.log" --project "$PROJECT"
check "REFUSAL: a log with no host line: it exits 1" test "$STATUS" = 1
check "it says so" says "has no host line"

run --log "$LOGS/no-such.log" --project "$PROJECT"
check "REFUSAL: no log at the path given: it exits 1" test "$STATUS" = 1
check "it says there is no log there" says "no app log at '$LOGS/no-such.log'"

check "the passing and refusing runs wrote nothing into the logs' folder" test "$(listing "$LOGS")" = "$before"

# The pattern is tied to the line the app writes: the logs above are written by
# hand, so without this a change to the app's wording would go unseen here.
check "the app's source still writes the host line this script reads" \
  grep -qF 'native host — {RuntimeInformation.FrameworkDescription} on ' "$HERE/PaneHost/Hosting/NativeHostServices.cs"

echo "=== check-runtime-pin.sh refuses misuse"

run
check "no argument: exit 2" test "$STATUS" = 2
run "$SCRATCH/pinned" --fast
check "an unknown argument: exit 2" test "$STATUS" = 2
run --log
check "--log with no file: exit 2" test "$STATUS" = 2
run "$SCRATCH/pinned" --project
check "--project with no file: exit 2" test "$STATUS" = 2
run "$SCRATCH/pinned" "$SCRATCH/empty"
check "two folders: exit 2" test "$STATUS" = 2
run "$SCRATCH/pinned" --log "$LOGS/pinned.log"
check "a folder and then --log: exit 2" test "$STATUS" = 2
run --log "$LOGS/pinned.log" "$SCRATCH/pinned"
check "--log and then a folder: exit 2" test "$STATUS" = 2

echo "=== check-runtime-pin.sh writes no file"

check "the working directory every run started in is still empty" test -z "$(ls -A "$WORKING")"

printf '\n%s passing, %s failures\n' "$passed" "$failed"
[ "$failed" = 0 ]
