#!/usr/bin/env bash
# run-in-container.sh — the one entry point to the Linux container in which
# Chord Ava (the Avalonia desktop head, tools/ide/PaneHost) is built, tested,
# launched and packed for Linux x86_64, from this Mac.
#
# Public interface:
#   run-in-container.sh image                build the image from ./Dockerfile
#   run-in-container.sh build                dotnet build of tools/ide/PaneHost.sln
#   run-in-container.sh test                 PaneHost.Tests, with the real-path variables set
#   run-in-container.sh publish [--version X.Y.Z]
#                                            self-contained linux-x64 publish of PaneHost
#   run-in-container.sh exit-state <story-folder> [--timeout SECONDS]
#                                            launch the publish under Xvfb with
#                                            --app-exit-state on a fresh copy of the story
#   run-in-container.sh pack [--version X.Y.Z]
#                                            vpk pack of the publish into an AppImage
#   run-in-container.sh packaged-toolchain   the toolchain real-path test against the
#                                            copy inside the packed AppImage
#   run-in-container.sh packaged-exit-state <story-folder> [--timeout SECONDS]
#                                            launch the packed AppImage's payload, in the
#                                            runtime image, with no checkout and no
#                                            toolchain variable
#   run-in-container.sh packaged-distributions <story-folder> [--timeout SECONDS]
#                                            the same launch on each distribution
#                                            release under ./distributions, one row each
#   `image` builds two images: the build image (./Dockerfile) and the runtime
#   image the `packaged-*` subcommands prove the artifact in (./Dockerfile.runtime).
#   Environment (each has a default outside the repository):
#     CHORD_AVA_LINUX_OUT        where every run writes: an absolute path with
#                                no `..`, outside the repository
#                                (default ~/Library/Caches/net.sharpee.panehost/linux/out)
#     CHORD_AVA_LINUX_TOOLCHAIN  a toolchain/ directory from
#                                `vendor-toolchain.sh <dir> --target linux --arch x86_64`
#                                (default ~/Library/Caches/net.sharpee.panehost/linux/stage/toolchain)
#     CHORD_AVA_LINUX_IMAGE      the image tag (default chord-ava-linux-build:1)
#     SHARPEE_IDE_CAPABILITY_FIXTURE, SHARPEE_IDE_CAPABILITY_STORY
#                                the host's capability fixture folder and its .story
#                                file (tools/ide/PaneHost/README.md); `test` copies the
#                                folder and never writes to the original
# Owner context: tools/ide — Linux release tooling for the Avalonia head.
#
# WHAT IT READS, ALL OF IT: the checkout this script sits in (mounted read-only
# at /src), the toolchain directory (read-only at /toolchain), the capability
# fixture folder (copied), the story folder `exit-state` is given (copied), and
# tools/ide/project.yml for the version. Nothing else on the host is mounted.
#
# INVARIANTS, each enforced below and not left to habit:
#   1. The checkout is mounted read-only. A build or test that writes into the
#      repository fails here, loudly, instead of leaving a file behind.
#   2. Every write lands under CHORD_AVA_LINUX_OUT, which is refused when it is
#      inside the repository. One exception, named where it happens: `test`
#      builds the editor's lexer bridge on the host into the gitignored
#      tools/ide/editor-bridge/dist/, because the container cannot.
#   3. The platform is linux/amd64 on every build and run. The product ships
#      x86_64 only (vendor-toolchain.sh refuses linux-arm64), so an arm64 run
#      would prove a different artifact.
#   4. No web-engine switch is passed. The head starts under Xvfb as the image's
#      own user with WebKitGTK's defaults (measured 2026-12-02); a sandbox or
#      renderer switch added here would be testing an app no author runs.
#
# x86_64 containers on this Mac run under Rosetta. One consequence is recorded
# so it is not rediscovered: the kernel will not execute an AppImage FILE under
# Rosetta ("Exec format error"), because the AppImage marker in bytes 8 to 10
# of its ELF header does not match the emulator's binfmt rule. That is a
# property of the emulation, not of the artifact. A container launch of a
# packed app therefore runs the payload extracted with unsquashfs.
set -euo pipefail

readonly LINUX_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
readonly IDE_DIR="$(cd -- "$LINUX_DIR/.." && pwd)"
readonly REPO_ROOT="$(cd -- "$IDE_DIR/../.." && pwd)"

die()  { printf '\nrun-in-container: %s\n' "$*" >&2; exit 1; }
say()  { printf '\n=== %s\n' "$*"; }

# canonical_path <absolute path> — the path with every existing part resolved
# (symlinks, and the real letter case on a case-insensitive volume), without
# creating anything: the deepest existing ancestor is resolved and the parts
# that do not exist yet are appended as given.
canonical_path() {
  local path="$1" rest=""
  while [ ! -d "$path" ]; do
    rest="/$(basename "$path")$rest"
    path="$(dirname "$path")"
  done
  printf '%s%s' "$(cd "$path" && pwd -P)" "$rest"
}

readonly PLATFORM="linux/amd64"
readonly IMAGE="${CHORD_AVA_LINUX_IMAGE:-chord-ava-linux-build:1}"
readonly REQUESTED_OUT="${CHORD_AVA_LINUX_OUT:-$HOME/Library/Caches/net.sharpee.panehost/linux/out}"
# Invariant 2 is decided on the CANONICAL path. A relative value would make
# docker read the mount as a named volume and every host-side check look in
# the caller's directory; a `..`, a symlink or another letter case would reach
# the checkout past a plain prefix test. So: absolute, no `..`, then resolved.
case "$REQUESTED_OUT" in
  /*) ;;
  *) die "CHORD_AVA_LINUX_OUT must be an absolute path (got '$REQUESTED_OUT')." ;;
esac
case "$REQUESTED_OUT/" in
  */../*) die "CHORD_AVA_LINUX_OUT must not contain '..' (got '$REQUESTED_OUT')." ;;
esac
readonly OUT="$(canonical_path "$REQUESTED_OUT")"
# Subcommands replace fixed-name folders under OUT (publish, pack, fixture,
# stories/<name>, dev-*). Pointed at a directory that holds other things, they
# would replace a folder of the same name there, so the two directories where
# that is most likely to hurt are refused outright.
case "$OUT" in
  /|"$(cd "$HOME" && pwd -P)") die "CHORD_AVA_LINUX_OUT must be a directory of its own, not '$OUT'." ;;
esac
readonly CANONICAL_REPO_ROOT="$(cd "$REPO_ROOT" && pwd -P)"
readonly TOOLCHAIN="${CHORD_AVA_LINUX_TOOLCHAIN:-$HOME/Library/Caches/net.sharpee.panehost/linux/stage/toolchain}"
# NuGet packages are kept between runs in a named volume, so a run restores
# from the network once and not every time.
readonly NUGET_VOLUME="chord-ava-linux-nuget"
readonly PACK_ID="ChordAva"
readonly PACK_TITLE="Chord Ava"
readonly MAIN_EXE="PaneHost"
readonly ICON="/src/tools/ide/PaneHost/Resources/app-icon/icon_512x512.png"
readonly USAGE="usage: run-in-container.sh image | build | test | publish [--version X.Y.Z] | exit-state <story-folder> [--timeout SECONDS] | pack [--version X.Y.Z] | packaged-toolchain | packaged-exit-state <story-folder> [--timeout SECONDS] | packaged-distributions <story-folder> [--timeout SECONDS]"

# The image a packed app is proven in (./Dockerfile.runtime): GTK, WebKitGTK
# and a display, and no SDK, vpk or Node.
readonly RUNTIME_IMAGE="${CHORD_AVA_LINUX_RUNTIME_IMAGE:-chord-ava-linux-runtime:1}"

# Container-side: take the packed AppImage's payload out of the file. The
# runtime is an ELF whose length is its section-header offset plus the section
# headers themselves, read here from the ELF header with od; the squashfs
# payload starts at that byte. It is extracted, not mounted or executed,
# because the emulator will not execute an AppImage file (see the header).
readonly EXTRACT_PAYLOAD='
appimage=/out/pack/Releases/'"$PACK_ID"'.AppImage
shoff=$(od -A n -t u8 -j 40 -N 8 "$appimage" | tr -d " ")
shentsize=$(od -A n -t u2 -j 58 -N 2 "$appimage" | tr -d " ")
shnum=$(od -A n -t u2 -j 60 -N 2 "$appimage" | tr -d " ")
rm -rf /out/pack/extracted
unsquashfs -q -n -o $((shoff + shentsize * shnum)) -d /out/pack/extracted "$appimage" >/dev/null
[ -x /out/pack/extracted/AppRun ] || { echo "the AppImage payload holds no AppRun" >&2; exit 1; }'

# --- Preconditions shared by every subcommand ------------------------
[ $# -ge 1 ] || die "$USAGE"
# Compared without regard to letter case: on this Mac's volume two spellings
# that differ only in case are one directory.
case "$(printf '%s/' "$OUT" | tr '[:upper:]' '[:lower:]')" in
  "$(printf '%s' "$CANONICAL_REPO_ROOT" | tr '[:upper:]' '[:lower:]')"/*)
    die "CHORD_AVA_LINUX_OUT ($OUT) is inside the repository. Runs write only outside it." ;;
esac
command -v docker >/dev/null || die "docker is not on PATH."
docker info >/dev/null 2>&1 || die "the Docker engine is not running."

# require_image — every subcommand but `image` needs the image to exist.
require_image() {
  docker image inspect "$IMAGE" >/dev/null 2>&1 \
    || die "no image '$IMAGE'. Build it first: run-in-container.sh image"
}

# The image and the log directory a packaged launch uses. They default to the
# runtime image; `packaged-distributions` points them at one distribution's
# image at a time.
ACTIVE_RUNTIME_IMAGE="$RUNTIME_IMAGE"
PACKAGED_DEV_OUT="dev-packaged-exit-state"

# The distribution releases the packed app is launched on, each as
# name|Dockerfile under ./distributions|base image. ubuntu-24.04 is here too,
# built from the family file, so every row of the survey installs exactly the
# one package the download page would name.
readonly DISTRIBUTIONS="
ubuntu-22.04|debian-family|ubuntu:22.04
ubuntu-24.04|debian-family|ubuntu:24.04
ubuntu-26.04|debian-family|ubuntu:26.04
debian-12|debian-family|debian:12
debian-13|debian-family|debian:13
fedora-45|fedora|fedora:45
"

# require_runtime_image — the `packaged-*` subcommands need the runtime image.
require_runtime_image() {
  docker image inspect "$ACTIVE_RUNTIME_IMAGE" >/dev/null 2>&1 \
    || die "no image '$ACTIVE_RUNTIME_IMAGE'. Build it first: run-in-container.sh image"
}

# in_runtime_container <script> [docker run arguments...] — run one bash script
# in a fresh container of the RUNTIME image. Only the output directory is
# mounted: the checkout is deliberately absent, so nothing a packed app does
# here can be explained by a file from the repository.
in_runtime_container() {
  local script="$1"; shift
  mkdir -p "$OUT"
  docker run --rm --platform "$PLATFORM" \
    -v "$OUT:/out" \
    -w /out \
    "$@" \
    "$ACTIVE_RUNTIME_IMAGE" bash -euo pipefail -c "$script"
}

# require_toolchain — the Linux toolchain must be an assembled one, for x86_64.
require_toolchain() {
  [ -x "$TOOLCHAIN/bin/sharpee" ] && [ -f "$TOOLCHAIN/node/bin/node" ] \
    || die "no Linux toolchain at $TOOLCHAIN.
  Assemble one from the repository root:
    bash tools/ide/vendor-toolchain.sh \"\$(dirname \"$TOOLCHAIN\")\" --target linux --arch x86_64"
  case "$(file -b "$TOOLCHAIN/node/bin/node")" in
    *"ELF 64-bit"*"x86-64"*) ;;
    *) die "the node in $TOOLCHAIN is not a Linux x86_64 binary. This is not a --target linux toolchain." ;;
  esac
}

# project_version — the app's version line, from tools/ide/project.yml, as
# package-avalonia.sh reads it.
project_version() {
  local version
  version="$(sed -n 's/^ *CFBundleShortVersionString: *"\{0,1\}\([0-9][0-9.]*\)"\{0,1\} *$/\1/p' "$IDE_DIR/project.yml" | head -1)"
  [ -n "$version" ] || die "could not read CFBundleShortVersionString from tools/ide/project.yml; pass --version."
  printf '%s' "$version"
}

# in_container <script> [docker run arguments...] — run one bash script in a
# fresh container. The checkout is read-only, the output directory is the only
# writable mount, and the working directory is /out so a stray relative write
# cannot land in /src.
in_container() {
  local script="$1"; shift
  mkdir -p "$OUT"
  docker run --rm --platform "$PLATFORM" \
    -v "$REPO_ROOT:/src:ro" \
    -v "$OUT:/out" \
    -v "$NUGET_VOLUME:/root/.nuget/packages" \
    -w /out \
    -e SHARPEE_REPO=/src \
    "$@" \
    "$IMAGE" bash -euo pipefail -c "$script"
}

# --- Subcommands -----------------------------------------------------

# cmd_image — build the image from the committed Dockerfile and print its pins.
cmd_image() {
  say "Building $IMAGE ($PLATFORM) from tools/ide/linux/Dockerfile"
  docker build --platform "$PLATFORM" -t "$IMAGE" -f "$LINUX_DIR/Dockerfile" "$LINUX_DIR" \
    || die "the image did not build."
  # Asserted, not only printed: an image of the wrong architecture, without
  # the tools, or with a Node on its PATH is not this image, and the
  # subcommand fails rather than hand it to the others.
  say "Pins in $IMAGE"
  docker run --rm --platform "$PLATFORM" "$IMAGE" bash -euo pipefail -c '
    architecture="$(uname -m)"
    echo "architecture: $architecture"
    [ "$architecture" = x86_64 ] || { echo "the image is not x86_64" >&2; exit 1; }
    echo "dotnet: $(dotnet --version)"
    vpk --help | sed -n "2p"
    if command -v node >/dev/null; then echo "node: PRESENT at $(command -v node) (it must not be)" >&2; exit 1; fi
    echo "node: none on PATH"' \
    || die "the image does not hold its pins (output above)."

  say "Building $RUNTIME_IMAGE ($PLATFORM) from tools/ide/linux/Dockerfile.runtime"
  docker build --platform "$PLATFORM" -t "$RUNTIME_IMAGE" -f "$LINUX_DIR/Dockerfile.runtime" "$LINUX_DIR" \
    || die "the runtime image did not build."
  # The runtime image is defined by what it LACKS, so that is what is asserted.
  say "What $RUNTIME_IMAGE does not hold"
  docker run --rm --platform "$PLATFORM" "$RUNTIME_IMAGE" bash -euo pipefail -c '
    for tool in dotnet vpk node; do
      if command -v "$tool" >/dev/null; then echo "$tool: PRESENT at $(command -v "$tool") (it must not be)" >&2; exit 1; fi
      echo "$tool: none on PATH"
    done
    [ ! -e /dev/fuse ] && echo "fuse: no /dev/fuse" || echo "fuse: /dev/fuse present"' \
    || die "the runtime image holds a tool it must not (output above)."
}

# cmd_build — compile the solution; bin and obj go to /out/artifacts.
cmd_build() {
  require_image
  say "dotnet build tools/ide/PaneHost.sln"
  in_container 'dotnet build /src/tools/ide/PaneHost.sln --artifacts-path /out/artifacts' \
    || die "the build failed (output above)."
}

# cmd_test — PaneHost.Tests with its three real-path variables, against a fresh
# copy of the host's capability fixture.
cmd_test() {
  require_image
  require_toolchain
  local fixture="${SHARPEE_IDE_CAPABILITY_FIXTURE:-}" story="${SHARPEE_IDE_CAPABILITY_STORY:-}"
  [ -n "$fixture" ] && [ -d "$fixture" ] \
    || die "SHARPEE_IDE_CAPABILITY_FIXTURE does not name a folder (tools/ide/PaneHost/README.md, \"Machine-local dependencies\")."
  [ -n "$story" ] && [ -f "$story" ] \
    || die "SHARPEE_IDE_CAPABILITY_STORY does not name a file."
  case "$story" in
    "$fixture"/*) ;;
    *) die "SHARPEE_IDE_CAPABILITY_STORY is not inside SHARPEE_IDE_CAPABILITY_FIXTURE." ;;
  esac
  local folder_name story_name
  folder_name="$(basename "$fixture")"
  story_name="${story#"$fixture"/}"

  # THE EDITOR BRIDGE IS BUILT ON THE HOST, FIRST. Eleven tests need
  # editor-bridge/dist/lexer-server.js and would build it themselves, which the
  # container cannot do: the checkout is read-only there and its esbuild is the
  # Mac's binary. The bundle is plain JavaScript, so it is built here with the
  # bridge's own build.mjs, as package-avalonia.sh builds it for a release, and
  # the tests are told so. This is the script's one write inside the checkout:
  # tools/ide/editor-bridge/dist/, which is gitignored build output.
  command -v node >/dev/null || die "node is not on PATH (it builds the editor's lexer bridge on the host)."
  rm -f "$IDE_DIR/editor-bridge/dist/lexer-server.js" "$IDE_DIR/editor-bridge/dist/completion-server.js"
  node "$IDE_DIR/editor-bridge/build.mjs" >/dev/null \
    || die "the editor's lexer bridge failed to build ($IDE_DIR/editor-bridge/build.mjs)."
  [ -s "$IDE_DIR/editor-bridge/dist/lexer-server.js" ] \
    || die "the bridge build reported success but wrote no lexer-server.js."
  # The completion service's tests need its bundle too; the same build writes it.
  [ -s "$IDE_DIR/editor-bridge/dist/completion-server.js" ] \
    || die "the bridge build reported success but wrote no completion-server.js."

  # A fresh copy each run: the tests write into the fixture, and a copy left by
  # an earlier run would be testing that run's leftovers.
  rm -rf "$OUT/fixture"
  mkdir -p "$OUT/fixture"
  cp -R "$fixture" "$OUT/fixture/"

  # ONE COLLECTION AT A TIME, AND A HANG LIMIT. With xUnit's default parallel
  # collections the suite stalls in this container: the test host goes idle
  # with finished child processes it has not collected, and never returns
  # (measured twice, 2026-12-02; findings.md, item 3). Run serially it finishes
  # in about two minutes. Serial is how this container gets a result, not a
  # ruling that the stall is acceptable: its cause is an open finding. The hang
  # limit makes any future stall end the run with a message instead of idling.
  say "dotnet test tools/ide/PaneHost.Tests (collections in series)"
  in_container 'dotnet test /src/tools/ide/PaneHost.Tests/PaneHost.Tests.csproj --artifacts-path /out/artifacts --results-directory /out/test-results --blame-hang --blame-hang-timeout 5m --blame-hang-dump-type none -- xUnit.ParallelizeTestCollections=false' \
    -v "$TOOLCHAIN:/toolchain:ro" \
    -e SHARPEE_IDE_TOOLCHAIN=/toolchain \
    -e "SHARPEE_IDE_CAPABILITY_FIXTURE=/out/fixture/$folder_name" \
    -e "SHARPEE_IDE_CAPABILITY_STORY=/out/fixture/$folder_name/$story_name" \
    -e SHARPEE_IDE_DEV_OUT=/out/dev-test \
    -e SHARPEE_IDE_EDITOR_BRIDGE_PREBUILT=1 \
    || die "PaneHost.Tests did not pass on Linux (output above)."
}

# cmd_publish [--version X.Y.Z] — the self-contained linux-x64 publish, into
# /out/publish, replacing what was there.
cmd_publish() {
  require_image
  local version=""
  while [ $# -gt 0 ]; do
    case "$1" in
      --version) [ $# -ge 2 ] || die "--version needs a value."; version="$2"; shift 2 ;;
      *) die "unknown argument '$1' ($USAGE)" ;;
    esac
  done
  [ -n "$version" ] || version="$(project_version)"
  case "$version" in *[!0-9.]*) die "'$version' is not a version." ;; esac

  say "dotnet publish PaneHost for linux-x64 at $version"
  rm -rf "$OUT/publish" "$OUT/publish.version"
  in_container "dotnet publish /src/tools/ide/PaneHost/PaneHost.csproj -c Release -r linux-x64 --self-contained true -p:Version=$version -o /out/publish --artifacts-path /out/artifacts --nologo -v quiet
    [ -x /out/publish/$MAIN_EXE ] || { echo 'publish produced no $MAIN_EXE' >&2; exit 1; }
    file -b /out/publish/$MAIN_EXE
    echo \"\$(ls /out/publish | wc -l) entries, \$(du -sh /out/publish | cut -f1)\"" \
    || die "the publish failed (output above)."
  # The version this publish was built at, beside it and not inside it, so
  # `pack` can refuse to label it with another.
  printf '%s\n' "$version" > "$OUT/publish.version"
}

# cmd_exit_state <story-folder> [--timeout SECONDS] — launch the publish under
# Xvfb on a fresh copy of the story and let it drive its own authoring loop.
# Succeeds only when the head's log holds "app exit state: done", the head
# then exits 0 by itself inside the limit, AND tools/ide/check-real-pages.sh
# passes that log: the real Play page's game error reached the Game errors tab,
# and the real Tests tab and Test run log did what that script judges. The
# judge picks a line other than the first, so the story's test tree needs at
# least two lines: test-stories/orchard has four, test-stories/scullery one.
#
# The first argument says WHAT is launched, and the two differ in everything
# that makes the second a proof of the artifact:
#   publish   the bare publish, in the build image, told where the checkout
#             and the toolchain are (SHARPEE_REPO, SHARPEE_IDE_TOOLCHAIN).
#   packaged  the packed AppImage's own payload, in the runtime image, told
#             NOTHING: no checkout is mounted and no variable names a
#             toolchain, so the app can only find what the package carries.
#             It must then also log `bundled: True`, a toolchain inside the
#             package, and a child-exit keeper that is watching.
cmd_exit_state() {
  local target="$1"; shift
  case "$target" in
    publish)  require_image; require_toolchain ;;
    packaged) require_runtime_image ;;
    *) die "cmd_exit_state: unknown target '$target'." ;;
  esac
  local story_folder="" limit=300
  while [ $# -gt 0 ]; do
    case "$1" in
      --timeout) [ $# -ge 2 ] || die "--timeout needs a value."; limit="$2"; shift 2 ;;
      -*) die "unknown argument '$1' ($USAGE)" ;;
      *) [ -z "$story_folder" ] || die "unexpected extra argument '$1'."; story_folder="${1%/}"; shift ;;
    esac
  done
  [ -n "$story_folder" ] || die "exit-state needs a story folder ($USAGE)"
  [ -d "$story_folder" ] || die "no folder at '$story_folder'."
  case "$limit" in ''|*[!0-9]*) die "--timeout takes whole seconds." ;; esac

  local name story_file
  name="$(basename "$story_folder")"
  story_file="$(find "$story_folder" -maxdepth 1 -name '*.story' | head -1)"
  [ -n "$story_file" ] || die "'$story_folder' holds no .story file."
  # Both names are placed inside single quotes in the container's command.
  case "$name$(basename "$story_file")" in
    *"'"*) die "the story's folder or file name contains a single quote, which this script does not pass through." ;;
  esac
  local dev_out story_argument
  story_argument="'/out/stories/$name/$(basename "$story_file")'"
  if [ "$target" = publish ]; then
    [ -x "$OUT/publish/$MAIN_EXE" ] || die "no publish at $OUT/publish. Run: run-in-container.sh publish"
    dev_out="dev-exit-state"
  else
    [ -s "$OUT/pack/Releases/$PACK_ID.AppImage" ] || die "no packed AppImage at $OUT/pack/Releases. Run: run-in-container.sh pack"
    dev_out="$PACKAGED_DEV_OUT"
  fi

  # A fresh copy: the run builds the story and edits its tree, and the
  # original (a tracked test story) is never the thing it writes to.
  rm -rf "$OUT/stories/$name"
  # The log folder is handed to the launch already there and empty: made here if
  # it is missing, and emptied, never removed, if it is not. The app makes the
  # folder itself and then writes its log into it, and a container that still
  # saw a folder the host had just removed skipped the make and died on the
  # write, before it logged a line (three of six releases, 2026-12-12).
  mkdir -p "$OUT/stories" "$OUT/$dev_out"
  find "$OUT/$dev_out" -mindepth 1 -delete
  cp -R "$story_folder" "$OUT/stories/$name"
  # The judge needs a failing line in the story: the Test run log lists only the
  # lines that need explaining, and its row is clicked. check-real-pages.sh
  # plants it in the copy, as it does for its own run on the Mac.
  bash "$IDE_DIR/check-real-pages.sh" --plant "$OUT/stories/$name" \
    || die "could not plant the failing line in the copy of $name (above)."

  local status=0
  if [ "$target" = publish ]; then
    say "--app-exit-state on a copy of $name, under Xvfb (limit ${limit}s)"
    in_container "timeout $limit xvfb-run -a /out/publish/$MAIN_EXE --app-exit-state $story_argument" \
      -v "$TOOLCHAIN:/toolchain:ro" \
      -e SHARPEE_IDE_TOOLCHAIN=/toolchain \
      -e SHARPEE_IDE_DEV_OUT="/out/$dev_out" \
      || status=$?
  else
    say "--app-exit-state from the packed AppImage's payload, on a copy of $name (limit ${limit}s)"
    in_runtime_container "$EXTRACT_PAYLOAD
      timeout $limit xvfb-run -a /out/pack/extracted/AppRun --app-exit-state $story_argument" \
      -e SHARPEE_IDE_DEV_OUT="/out/$dev_out" \
      || status=$?
  fi
  # Both are required. The log line says the head finished its own loop; the
  # exit code says it then left by itself. A run that logs the line and then
  # crashes, or sits until the limit ends it (124), is not a pass.
  local log="$OUT/$dev_out/shell-log.txt"
  [ -f "$log" ] || die "the run left no log at $log (exit $status)."
  grep -q 'app exit state: done' "$log" \
    || die "the run did not reach 'app exit state: done' (exit $status). Its log: $log"
  [ "$status" = 0 ] \
    || die "the run logged 'app exit state: done' and then exited $status. Its log: $log"
  # Reaching the end says the loop ran, not what the real pages did in it. The
  # log's game-error lines are judged by the same script the Mac run uses
  # (ADR-411 D12): one error listed in the Game errors tab, with the report
  # group open on it, after the Play page itself threw.
  bash "$IDE_DIR/check-real-pages.sh" --log "$log" \
    || die "the run reached 'app exit state: done', but its real pages did not pass check-real-pages.sh (above). Its log: $log"
  if [ "$target" = packaged ]; then
    # What makes this the package's proof and not the checkout's: the app knew
    # it was installed, and the toolchain it resolved is the one inside it.
    grep -q 'bundled: True' "$log" \
      || die "the packed app did not recognize itself as installed (no 'bundled: True'). Its log: $log"
    grep -q 'toolchain: /out/pack/extracted/usr/bin/toolchain/bin/sharpee' "$log" \
      || die "the packed app did not resolve the toolchain inside its own package. Its log: $log"
    # The keeper that tells .NET a child process exited when GLib holds the
    # signal (GH #885) must be watching. Where it refuses, this launch still
    # passes, because the runtime image's GLib leaves the signal with .NET; the
    # same package then hangs at start on a release with an older GLib, which no
    # release run launches. So the app's own line is required here.
    if ! grep -Eq 'child exits: (\.NET holds the signal handler|the signal handler is held by )' "$log"; then
      local keeper_line
      keeper_line="$(grep -m1 'child exits:' "$log" | sed 's/^.*child exits: //' || true)"
      die "the packed app's child-exit keeper is not watching (${keeper_line:-the log has no 'child exits:' line}). Its log: $log"
    fi
    grep -E 'bundled:|toolchain:|child exits:' "$log" | sed 's/^/    /'
  fi
  printf '\nrun-in-container: %s exit-state reached "app exit state: done", exited 0, and its real pages passed — %s\n' "$target" "$log"
}

# cmd_packaged_distributions <story-folder> [--timeout SECONDS] — launch the
# packed app on each release in DISTRIBUTIONS, having installed only the one
# package the download page would name, and say what happened on each.
#
# A SURVEY, NOT A GATE. Its job is one honest row per release, so a release
# whose image will not build or whose launch fails is recorded and the next is
# tried; the command exits 0 once every release has a row. The rows are what
# the requirement line is chosen from (the plan's D-6). They are also written
# to <out>/distributions.txt. It exits 1 only for what stops the survey itself:
# no packed AppImage, or a story folder it cannot use.
cmd_packaged_distributions() {
  [ -s "$OUT/pack/Releases/$PACK_ID.AppImage" ] || die "no packed AppImage at $OUT/pack/Releases. Run: run-in-container.sh pack"
  # Only enough parsing to find the story folder and refuse early; the launch
  # itself validates the arguments again, once per release.
  local story_folder="" arguments=("$@") index=0
  while [ "$index" -lt "${#arguments[@]}" ]; do
    case "${arguments[$index]}" in
      --timeout) index=$((index + 2)); continue ;;
      -*) die "unknown argument '${arguments[$index]}' ($USAGE)" ;;
      *) story_folder="${arguments[$index]%/}" ;;
    esac
    index=$((index + 1))
  done
  [ -n "$story_folder" ] || die "packaged-distributions needs a story folder ($USAGE)"
  [ -d "$story_folder" ] || die "no folder at '$story_folder'."

  local results="$OUT/distributions.txt"
  mkdir -p "$OUT"
  : > "$results"
  local name file base image webkit verdict
  while IFS='|' read -r name file base; do
    [ -n "$name" ] || continue
    image="chord-ava-linux-distribution:$name"
    say "$name ($base): installing the page's one package"
    if ! docker build --platform "$PLATFORM" --build-arg "BASE=$base" -t "$image" \
           -f "$LINUX_DIR/distributions/$file.Dockerfile" "$LINUX_DIR/distributions" > "$OUT/distribution-$name-build.log" 2>&1; then
      printf '%s | image did not build | - | see %s\n' "$name" "$OUT/distribution-$name-build.log" >> "$results"
      continue
    fi
    webkit="$(docker run --rm --platform "$PLATFORM" "$image" sh -c \
      'dpkg-query -W -f="\${Version}" libwebkit2gtk-4.1-0 2>/dev/null || rpm -q --qf "%{VERSION}-%{RELEASE}" webkit2gtk4.1 2>/dev/null' || true)"
    # In a subshell: a failed launch ends that subshell with the script's own
    # message, and the survey goes on to the next release.
    if ( ACTIVE_RUNTIME_IMAGE="$image"; PACKAGED_DEV_OUT="dev-packaged-$name"; cmd_exit_state packaged "$@" ) \
         > "$OUT/distribution-$name-launch.log" 2>&1; then
      verdict="launched: app exit state done, bundled, exited 0"
    else
      verdict="FAILED: $(grep 'run-in-container:' "$OUT/distribution-$name-launch.log" | tail -1 | cut -c1-160)"
    fi
    printf '%s | %s | WebKitGTK %s | log %s\n' "$name" "$verdict" "${webkit:-unknown}" "$OUT/distribution-$name-launch.log" >> "$results"
  done <<< "$DISTRIBUTIONS"

  say "The packed app on each distribution"
  cat "$results"
}

# cmd_packaged_toolchain — the toolchain's real-path test against the copy
# INSIDE the packed AppImage, in the runtime image: the bundled x86_64 Node
# builds a story with nothing else on the machine to help it.
cmd_packaged_toolchain() {
  require_runtime_image
  [ -s "$OUT/pack/Releases/$PACK_ID.AppImage" ] || die "no packed AppImage at $OUT/pack/Releases. Run: run-in-container.sh pack"
  say "toolchain-realpath-test.sh against the toolchain inside the packed AppImage"
  in_runtime_container "$EXTRACT_PAYLOAD
    bash /realpath-test/toolchain-realpath-test.sh /out/pack/extracted/usr/bin" \
    -v "$IDE_DIR/toolchain-realpath-test.sh:/realpath-test/toolchain-realpath-test.sh:ro" \
    || die "the packed toolchain failed its real-path test (output above)."
}

# cmd_pack [--version X.Y.Z] — pack the publish into an AppImage with the
# pinned vpk, into /out/pack/Releases, replacing what was there.
cmd_pack() {
  require_image
  local version=""
  while [ $# -gt 0 ]; do
    case "$1" in
      --version) [ $# -ge 2 ] || die "--version needs a value."; version="$2"; shift 2 ;;
      *) die "unknown argument '$1' ($USAGE)" ;;
    esac
  done
  [ -n "$version" ] || version="$(project_version)"
  case "$version" in *[!0-9.]*) die "'$version' is not a version." ;; esac
  [ -x "$OUT/publish/$MAIN_EXE" ] || die "no publish at $OUT/publish. Run: run-in-container.sh publish"
  # The app reads its version from the publish (-p:Version). Packing it under
  # another number would ship a file whose name and About box disagree.
  local published=""
  [ -f "$OUT/publish.version" ] && published="$(head -1 "$OUT/publish.version")"
  [ "$published" = "$version" ] \
    || die "the publish at $OUT/publish was built at '${published:-an unrecorded version}', not $version. Run: run-in-container.sh publish --version $version"

  # Releases/ is cleared because vpk refuses to emit a version equal to or
  # below one already in its output directory (package-avalonia.sh records the
  # same refusal on macOS).
  say "vpk pack $PACK_ID $version (linux-x64)"
  rm -rf "$OUT/pack"
  in_container "vpk pack --packId $PACK_ID --packVersion $version --packDir /out/publish --packTitle '$PACK_TITLE' --mainExe $MAIN_EXE --icon $ICON --categories Development --runtime linux-x64 --outputDir /out/pack/Releases
    [ -s /out/pack/Releases/$PACK_ID.AppImage ] || { echo 'vpk reported success but wrote no AppImage' >&2; exit 1; }
    ls -l /out/pack/Releases
    file -b /out/pack/Releases/$PACK_ID.AppImage" \
    || die "the pack failed (output above)."
}

subcommand="$1"; shift
case "$subcommand" in
  image)      [ $# -eq 0 ] || die "image takes no arguments."; cmd_image ;;
  build)      [ $# -eq 0 ] || die "build takes no arguments."; cmd_build ;;
  test)       [ $# -eq 0 ] || die "test takes no arguments."; cmd_test ;;
  publish)    cmd_publish "$@" ;;
  exit-state) cmd_exit_state publish "$@" ;;
  pack)       cmd_pack "$@" ;;
  packaged-toolchain)  [ $# -eq 0 ] || die "packaged-toolchain takes no arguments."; cmd_packaged_toolchain ;;
  packaged-exit-state) cmd_exit_state packaged "$@" ;;
  packaged-distributions) cmd_packaged_distributions "$@" ;;
  *) die "unknown subcommand '$subcommand' ($USAGE)" ;;
esac
