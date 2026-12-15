#!/usr/bin/env bash
# run-clean.sh — install a packed Chord Ava Setup.exe on a clean machine (Windows
# Sandbox), run the installed app there, and judge what it did.
#
# Purpose: the rule 13a real path of the Windows installer (the Windows plan's
# Phase 2, step 4; D-4 a). The sandbox has no Git Bash, no .NET SDK, no Node and
# no checkout, so an installed app that leans on anything it does not ship fails
# here. This script stages a hand-off folder, starts the sandbox on it, waits for
# tools/ide/windows/run-installed.ps1 to finish inside, and then judges the
# installed app's log with tools/ide/check-real-pages.sh --log — the same judge
# the Mac and the Linux container use.
#
# Public interface:
#   run-clean.sh <Setup.exe> [--handoff DIR] [--timeout SECONDS] [--uninstall] [--release DIR]
#     <Setup.exe>   the file package-avalonia-windows.sh wrote
#     --handoff     the folder to stage and map into the sandbox
#                   (default: %LOCALAPPDATA%\net.sharpee.panehost\windows\handoff;
#                   it is emptied first)
#     --timeout     how long to wait for the sandbox's result (default 1200)
#     --uninstall   also run the silent uninstall in the sandbox, after the run
#     --release     once the judge has passed, and only then, write the release
#                   folder that is carried to the Mac (the Windows plan's
#                   hand-off 2): the Setup.exe, result/ (the clean machine's
#                   record and the commit), and SHA256SUMS over every file in
#                   it. DIR must be absent or empty. Refused unless HEAD has no
#                   changed tracked file and is on origin/main as last fetched,
#                   because the Mac builds its own files at that commit. The
#                   Setup.exe must have been packed at that same commit; this
#                   script cannot check that, so pack and run without committing
#                   in between.
#   run-clean.sh --judge <handoff DIR> [--release DIR]
#     judge a result folder a run already wrote, and start nothing
#
#   Exit 0: the installed app's run passed the judge, the installed toolchain's
#           version line is the workspace's, the installed Setup.exe is the
#           file that was given, and the clean machine read the signature on
#           Setup.exe and on the installed executable as Valid. The facts are
#           printed.
#   Exit 1: it did not; the reason is on standard error.
#   Exit 2: the script was misused or could not start the sandbox.
#
# THE SANDBOX IS LEFT OPEN. Closing it discards the machine, and the person at the
# PC may want to look at the installed app first; close its window when done.
# Windows runs one sandbox at a time, so a sandbox still open refuses the next run.
#
# Owner context: tools/ide — Windows release tooling for the Avalonia desktop head.
set -uo pipefail

readonly IDE_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
readonly REPO_ROOT="$(cd -- "$IDE_DIR/../.." && pwd)"
readonly USAGE="usage: run-clean.sh <Setup.exe> [--handoff DIR] [--timeout SECONDS] [--uninstall] [--release DIR] | run-clean.sh --judge <handoff DIR> [--release DIR]"
readonly STORY_NAME="orchard"
# Where the hand-off folder appears inside the sandbox.
readonly INSIDE='C:\handoff'

misuse() { printf 'run-clean: %s\n' "$*" >&2; exit 2; }
fails()  { printf 'run-clean: FAILED — %s\n' "$*" >&2; exit 1; }

case "$(uname -s)" in
  MINGW*|MSYS*) ;;
  *) misuse "this runs on a Windows host under Git Bash (found $(uname -s))." ;;
esac

setup="" handoff="" judge_only="" limit=1200 uninstall="" release=""
while [ $# -gt 0 ]; do
  case "$1" in
    --handoff)   [ $# -ge 2 ] || misuse "--handoff needs a folder. $USAGE"; handoff="$2"; shift 2 ;;
    --timeout)   [ $# -ge 2 ] || misuse "--timeout needs a value. $USAGE"; limit="$2"; shift 2 ;;
    --judge)     [ $# -ge 2 ] || misuse "--judge needs a hand-off folder. $USAGE"; judge_only="$2"; shift 2 ;;
    --uninstall) uninstall="-Uninstall"; shift ;;
    --release)   [ $# -ge 2 ] || misuse "--release needs a folder. $USAGE"; release="$2"; shift 2 ;;
    -*)          misuse "unknown argument '$1'. $USAGE" ;;
    *)           [ -z "$setup" ] || misuse "unexpected extra argument '$1'. $USAGE"; setup="$1"; shift ;;
  esac
done
case "$limit" in ''|*[!0-9]*) misuse "--timeout takes whole seconds." ;; esac

# The workspace's own version line, which the installed toolchain must repeat.
DEVKIT_VERSION="$(sed -n 's/^ *"version": *"\([0-9][0-9.]*\)".*/\1/p' "$REPO_ROOT/packages/devkit/package.json" | head -1)"
CHORD_VERSION="$(sed -n "s/^export const CHORD_LANGUAGE_VERSION = '\([0-9][0-9.]*\)'.*/\1/p" "$REPO_ROOT/packages/chord/src/version.ts" | head -1)"
[ -n "$DEVKIT_VERSION" ] && [ -n "$CHORD_VERSION" ] || misuse "could not read the workspace's version line."
readonly EXPECTED_VERSION_LINE="Sharpee $DEVKIT_VERSION · Chord $CHORD_VERSION"

# release_commit — print the commit a release folder may name, or refuse: HEAD,
# with no changed tracked file, and on origin/main as last fetched.
release_commit() {
  local commit changed
  commit="$(git -C "$REPO_ROOT" rev-parse HEAD 2>/dev/null)" || fails "--release: this is not a git checkout ($REPO_ROOT)."
  changed="$(git -C "$REPO_ROOT" status --porcelain --untracked-files=no | head -5)"
  [ -z "$changed" ] || fails "--release: tracked files differ from HEAD, so no commit describes this tree:
$changed"
  git -C "$REPO_ROOT" merge-base --is-ancestor "$commit" origin/main 2>/dev/null \
    || fails "--release: HEAD ($commit) is not on origin/main as last fetched. Push it first: the Mac builds at this commit."
  printf '%s\n' "$commit"
}

# refuse_used_release <DIR> — a release folder must start absent or empty, so
# everything in it is this run's.
refuse_used_release() {
  [ ! -e "$1" ] || { [ -d "$1" ] && [ -z "$(ls -A "$1")" ]; } \
    || misuse "--release must name a folder that is absent or empty (got '$1')."
}

# write_release <handoff> <DIR> — after the judge has passed: copy the Setup.exe
# and the result into DIR, and write SHA256SUMS over every file there.
write_release() {
  local folder="${1%/}" out="${2%/}" commit ran_at setup_file
  commit="$(release_commit)" || exit 1
  ran_at="$(tr -d '\r' < "$folder/commit.txt" 2>/dev/null | head -1)"
  [ "$ran_at" = "$commit" ] || fails "--release: the run was staged at commit '${ran_at:-unrecorded}', and HEAD is now $commit."
  refuse_used_release "$out"
  setup_file="$(find "$folder" -maxdepth 1 -name '*-Setup.exe' | head -1)"
  mkdir -p "$out/result" || fails "--release: could not make '$out'."
  cp "$setup_file" "$out/" && cp "$folder"/result/* "$out/result/" && cp "$folder/commit.txt" "$out/result/commit.txt" \
    || fails "--release: could not copy into '$out'."
  ( cd "$out" && find . -type f ! -name SHA256SUMS | LC_ALL=C sort | sed 's|^\./||' | tr '\n' '\0' | xargs -0 sha256sum > SHA256SUMS ) \
    || fails "--release: could not write SHA256SUMS in '$out'."
  ( cd "$out" && sha256sum --check --quiet SHA256SUMS ) || fails "--release: the folder does not match the SHA256SUMS just written in '$out'."
  echo
  echo "run-clean: release folder written — $out"
  echo "    commit: $commit"
  sed 's/^/    /' "$out/SHA256SUMS"
}

# judge <handoff> — read the result folder the runner wrote, and pass it or not.
judge() {
  local folder="${1%/}" result="${1%/}/result"
  [ -f "$result/done.txt" ] || fails "the hand-off folder has no result/done.txt: the runner never finished. Folder: $folder"
  local done_line
  done_line="$(tr -d '\r' < "$result/done.txt" | head -1)"
  [ "$done_line" = "ok" ] || fails "the runner stopped inside the clean machine — $done_line. Result: $result"

  # The file that was installed is the file that was handed over.
  local setup_file given installed_sha
  setup_file="$(find "$folder" -maxdepth 1 -name '*-Setup.exe' | head -1)"
  [ -n "$setup_file" ] || fails "the hand-off folder holds no Setup.exe. Folder: $folder"
  given="$(sha256sum "$setup_file" | cut -d' ' -f1)"
  installed_sha="$(tr -d '\r' < "$result/setup.txt" | sed -n 's/^sha256: //p' | head -1)"
  [ "$installed_sha" = "$given" ] || fails "the clean machine installed a file whose SHA-256 is '${installed_sha:-unrecorded}', and the Setup.exe handed over is $given."
  local setup_exit
  setup_exit="$(tr -d '\r' < "$result/setup.txt" | sed -n 's/^exit: //p' | head -1)"
  [ "$setup_exit" = "0" ] || fails "Setup.exe exited '${setup_exit:-unrecorded}' on the clean machine. Result: $result/setup.txt"

  # The clean machine's own reading of both signatures (the Windows plan's D-5).
  [ -f "$result/signature.txt" ] || fails "the result has no signature.txt: the runner recorded no signature status. Result: $result"
  local signed
  for signed in "setup" "installed app"; do
    tr -d '\r' < "$result/signature.txt" | grep -q -- "^$signed: Valid; signer: ..*; timestamped: True$" \
      || fails "the clean machine did not read a Valid, timestamped signature on the $signed: '$(tr -d '\r' < "$result/signature.txt" | grep -- "^$signed: " || echo 'no line')'."
  done

  # A clean machine has none of these; one on PATH means the run proved less.
  local leaked
  leaked="$(tr -d '\r' < "$result/machine.txt" | grep '^on PATH: ' | grep -v -- '-> no$' || true)"
  [ -z "$leaked" ] || fails "the machine was not clean:
$leaked"

  local version_line
  version_line="$(tr -d '\r' < "$result/toolchain.txt" | sed -n 's/^version line: //p' | head -1)"
  [ "$version_line" = "$EXPECTED_VERSION_LINE" ] || fails "toolchain version mismatch.
  the workspace is:             $EXPECTED_VERSION_LINE
  the installed app reports:    ${version_line:-<nothing>}"

  local run_exit
  run_exit="$(tr -d '\r' < "$result/run.txt" | sed -n 's/^exit: //p' | head -1)"
  [ -f "$result/shell-log.txt" ] || fails "the installed app's run left no shell log (exit ${run_exit:-unrecorded})."
  grep -qF -- 'app exit state: done' "$result/shell-log.txt" \
    || fails "the installed app's run did not reach 'app exit state: done' (exit ${run_exit:-unrecorded}). Log: $result/shell-log.txt"
  [ "$run_exit" = "0" ] || fails "the installed app's run logged 'app exit state: done' and then exited '${run_exit:-unrecorded}'."
  # The installed app must have used the toolchain it carries, and say so.
  # ("bundled" is ToolchainResolution's own label for that tier.)
  grep -F -- '(tier: ' "$result/shell-log.txt" | head -1 | grep -qF -- '(tier: bundled)' \
    || fails "the installed app did not resolve its own bundled toolchain: $(grep -F -m1 -- '(tier: ' "$result/shell-log.txt" || echo 'no tier line in the log')"
  local stray
  stray="$(tr -d '\r' < "$result/run.txt" | grep '^still running afterwards: ' | grep -v 'nothing$' || true)"
  [ -z "$stray" ] || fails "a process outlived the installed app's run:
$stray"

  bash "$IDE_DIR/check-real-pages.sh" --log "$result/shell-log.txt" || fails "the installed app's real pages did not pass the judge (reason above). Log: $result/shell-log.txt"

  echo
  echo "run-clean: OK — the installed app passed on the clean machine"
  tr -d '\r' < "$result/machine.txt" | grep -E '^(windows|webview2 runtime|documents): ' | sed 's/^/    /'
  echo "    Setup.exe: $(basename "$setup_file"), $(wc -c < "$setup_file" | tr -d ' ') bytes, sha256 $given"
  tr -d '\r' < "$result/setup.txt" | grep -E '^(install folder|installed|shortcut|app running once Setup returned): ' | sed 's/^/    /'
  tr -d '\r' < "$result/signature.txt" | sed 's/^/    signature — /'
  echo "    installed toolchain: $version_line"
  echo "    $(grep -F -m1 -- '(tier: ' "$result/shell-log.txt" | sed 's/^\[[^]]*\] *//' | tr -d '\r')"
  [ ! -f "$result/uninstall.txt" ] || tr -d '\r' < "$result/uninstall.txt" | sed 's/^/    uninstall — /'
  echo "    result: $result"
}

if [ -n "$judge_only" ]; then
  [ -z "$setup" ] || misuse "--judge takes a hand-off folder and nothing else. $USAGE"
  [ -d "$judge_only" ] || misuse "no folder at '$judge_only'."
  judge "$judge_only"
  [ -z "$release" ] || write_release "$judge_only" "$release"
  exit 0
fi

[ -n "$setup" ] || misuse "$USAGE"
[ -s "$setup" ] || misuse "no Setup.exe at '$setup'."
# Asked before the sandbox starts, so a run is not spent on a tree that cannot be released.
if [ -n "$release" ]; then
  refuse_used_release "$release"
  release_commit > /dev/null || exit 1
fi
[ -n "${SYSTEMROOT:-}" ] || misuse "SYSTEMROOT is not set."
readonly SANDBOX_EXE="$(cygpath -u "$SYSTEMROOT")/System32/WindowsSandbox.exe"
[ -f "$SANDBOX_EXE" ] || misuse "Windows Sandbox is not turned on on this PC (no $SANDBOX_EXE).
  Turning it on is for the person at the PC: Settings ▸ System ▸ Optional features ▸
  More Windows features ▸ Windows Sandbox, then restart. (Elevated PowerShell:
  Enable-WindowsOptionalFeature -Online -FeatureName Containers-DisposableClientVM -All)"

if [ -z "$handoff" ]; then
  [ -n "${LOCALAPPDATA:-}" ] || misuse "LOCALAPPDATA is not set; pass --handoff."
  handoff="$(cygpath -u "$LOCALAPPDATA")/net.sharpee.panehost/windows/handoff"
fi
# Emptied first: a result left by an earlier run must not be judged as this one's.
case "$(basename "$handoff")" in handoff*) ;; *) misuse "--handoff must name a folder called 'handoff…' (got '$handoff'): it is emptied before staging." ;; esac
rm -rf "${handoff:?}"
mkdir -p "$handoff" || misuse "could not make '$handoff'."

cp "$setup" "$handoff/$(basename "$setup")"
cp "$IDE_DIR/windows/run-installed.ps1" "$handoff/run-installed.ps1"
cp -R "$REPO_ROOT/test-stories/$STORY_NAME" "$handoff/$STORY_NAME"
rm -rf "${handoff:?}/$STORY_NAME/dist"
bash "$IDE_DIR/check-real-pages.sh" --plant "$handoff/$STORY_NAME" || misuse "could not plant the failing line in the story copy."
git -C "$REPO_ROOT" rev-parse HEAD > "$handoff/commit.txt" 2>/dev/null || true

# The sandbox maps the folder read-write (the result comes back through it) and
# runs the runner at logon. Networking is left on: WebView2 and the app need none,
# but turning it off is a decision nobody has made.
readonly WSB="$handoff/chord-ava-clean.wsb"
readonly SETUP_INSIDE="$INSIDE\\$(basename "$setup")"
cat > "$WSB" <<WSB
<Configuration>
  <MappedFolders>
    <MappedFolder>
      <HostFolder>$(cygpath -w "$handoff")</HostFolder>
      <SandboxFolder>$INSIDE</SandboxFolder>
      <ReadOnly>false</ReadOnly>
    </MappedFolder>
  </MappedFolders>
  <LogonCommand>
    <Command>powershell.exe -NoProfile -ExecutionPolicy Bypass -File $INSIDE\\run-installed.ps1 -Setup "$SETUP_INSIDE" -Story $INSIDE\\$STORY_NAME -Result $INSIDE\\result -TimeoutSeconds 600 $uninstall</Command>
  </LogonCommand>
</Configuration>
WSB

echo "run-clean: starting Windows Sandbox on $(cygpath -w "$handoff") (limit ${limit}s); its window opens"
"$SANDBOX_EXE" "$(cygpath -w "$WSB")" &
waited=0
while [ ! -f "$handoff/result/done.txt" ]; do
  [ "$waited" -lt "$limit" ] || fails "no result from the sandbox after ${limit}s. Whatever it wrote is in $handoff/result. The sandbox is left open."
  sleep 5
  waited=$((waited + 5))
done
echo "run-clean: the sandbox finished after about ${waited}s; it is left open — close its window when done"

judge "$handoff"
[ -z "$release" ] || write_release "$handoff" "$release"
