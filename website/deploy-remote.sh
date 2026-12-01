#!/usr/bin/env bash
# website/deploy-remote.sh — deploy sharpee.net from this machine in one command:
# upload any release files, run the server's own deploy.sh over SSH, and check
# that what was deployed is being served.
#
# Public interface:
#   deploy-remote.sh [--downloads DIR] [--no-check] [-- <flags for deploy.sh>]
#     --downloads DIR   a folder laid out as the server's public/downloads/
#                       (release-avalonia.sh and release-all.sh both write one);
#                       copied in before the build, because this Next version
#                       snapshots public/ at build time.
#     --no-check        skip the HTTP checks at the end.
#     -- ...            passed to deploy.sh unchanged (--no-pull,
#                       --allow-stale-playground).
#   Environment:
#     PLOVER_HOST   default dave@plover.net
#     PLOVER_REPO   the checkout on the server, default repos/sharpee
#     SITE_URL      default https://sharpee.net
# Owner context: website build and deploy tooling.
#
# A DRIVER, NOT A SECOND DEPLOY. Every build step, guard and restart stays in
# deploy.sh, which runs on the server exactly as it does when typed there. If
# this script and deploy.sh disagree, deploy.sh is right.
#
# ONE SIGN-IN PER SESSION, AND NO CHANGE TO THE SERVER'S SSH. plover asks for a
# key and then a second step. This script opens one master connection and every
# later ssh and rsync rides it, so the second step is answered once and the
# connection is kept for CONTROL_PERSIST afterwards. Nothing is stored, and the
# server's sign-in rules stay as they are.
#
# THE RESTART NEEDS SUDO. deploy.sh calls `sudo systemctl restart`. With the
# rule from deploy/install-deploy-sudoers.sh in place (run once, on the server)
# that needs no password. Without it, sudo asks on the terminal this script is
# run from, which still works but is not unattended.
#
# IT NEVER DELETES ON THE SERVER. Files are copied in; none is removed.
set -euo pipefail

readonly HERE="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
readonly PLOVER_HOST="${PLOVER_HOST:-dave@plover.net}"
readonly PLOVER_REPO="${PLOVER_REPO:-repos/sharpee}"
readonly SITE_URL="${SITE_URL:-https://sharpee.net}"
readonly CONTROL_PERSIST="8h"
# %C hashes host, port and user, so the socket path stays short and is this
# connection's alone.
readonly SSH_OPTS=(-o ControlMaster=auto -o "ControlPath=$HOME/.ssh/cm-%C" -o "ControlPersist=$CONTROL_PERSIST")

die()  { printf '\ndeploy-remote: %s\n' "$*" >&2; exit 1; }
say()  { printf '\n=== %s\n' "$*"; }

# --- Arguments -----------------------------------------------------
DOWNLOADS=""
CHECK=1
DEPLOY_FLAGS=()
while [ $# -gt 0 ]; do
  case "$1" in
    --downloads) [ $# -ge 2 ] || die "--downloads needs a folder."; DOWNLOADS="$2"; shift 2 ;;
    --no-check) CHECK=0; shift ;;
    --) shift; DEPLOY_FLAGS=("$@"); break ;;
    *) die "unknown argument '$1' (flags for deploy.sh go after --)." ;;
  esac
done

# Only the flags deploy.sh documents are forwarded. They are placed in a remote
# command line, so an arbitrary word is refused rather than quoted and hoped for.
for flag in ${DEPLOY_FLAGS[@]+"${DEPLOY_FLAGS[@]}"}; do
  case "$flag" in
    --no-pull|--allow-stale-playground) ;;
    *) die "deploy.sh flag '$flag' is not one this script forwards (--no-pull, --allow-stale-playground)." ;;
  esac
done

if [ -n "$DOWNLOADS" ]; then
  [ -d "$DOWNLOADS" ] || die "no folder at '$DOWNLOADS'."
  [ -n "$(find "$DOWNLOADS" -type f ! -name '.DS_Store' -print -quit)" ] \
    || die "'$DOWNLOADS' holds no files to upload."
fi
for tool in ssh rsync curl; do
  command -v "$tool" >/dev/null || die "$tool is not on PATH."
done

# --- 1. Sign in once -----------------------------------------------
say "Connecting to $PLOVER_HOST"
ssh "${SSH_OPTS[@]}" "$PLOVER_HOST" true \
  || die "could not sign in to $PLOVER_HOST."
# Asked of the server before anything is copied, so a wrong PLOVER_REPO costs
# nothing.
ssh "${SSH_OPTS[@]}" "$PLOVER_HOST" "test -x '$PLOVER_REPO/website/deploy.sh'" \
  || die "no website/deploy.sh under ~/$PLOVER_REPO on $PLOVER_HOST (set PLOVER_REPO)."

# --- 2. Upload the release files -----------------------------------
# Before the build: a file copied in after it returns 404 until the next one.
UPLOADED=()
if [ -n "$DOWNLOADS" ]; then
  say "Uploading $DOWNLOADS → public/downloads/"
  while IFS= read -r file; do
    UPLOADED+=("${file#"$DOWNLOADS"/}")
  done < <(find "$DOWNLOADS" -type f ! -name '.DS_Store' | sort)
  rsync -a --partial --progress --exclude '.DS_Store' \
    -e "ssh -o ControlMaster=auto -o ControlPath=$HOME/.ssh/cm-%C -o ControlPersist=$CONTROL_PERSIST" \
    "$DOWNLOADS"/ "$PLOVER_HOST:$PLOVER_REPO/website/public/downloads/" \
    || die "the upload failed. Nothing was built or restarted."
fi

# --- 3. Run the server's deploy ------------------------------------
# -t when there is a terminal here, so sudo can ask if the sudoers rule is not
# installed. Without a terminal the rule is the only way the restart can run.
say "Running website/deploy.sh on $PLOVER_HOST"
TTY_FLAG=()
[ -t 0 ] && TTY_FLAG=(-t)
ssh "${SSH_OPTS[@]}" ${TTY_FLAG[@]+"${TTY_FLAG[@]}"} "$PLOVER_HOST" \
  "cd '$PLOVER_REPO' && ./website/deploy.sh ${DEPLOY_FLAGS[*]+"${DEPLOY_FLAGS[*]}"}" \
  || die "deploy.sh failed on $PLOVER_HOST (output above). The site is whatever it was before the restart step."

say "Deployed"
ssh "${SSH_OPTS[@]}" "$PLOVER_HOST" "cd '$PLOVER_REPO' && git rev-parse --abbrev-ref HEAD && git log -1 --format='%h %ci %s'"

# --- 4. Check what is served ---------------------------------------
# From this machine, through Apache, at the public address: the same path a
# reader's browser takes.
if [ "$CHECK" = 1 ]; then
  say "Checking $SITE_URL"
  failed=0
  check() {
    local url="$1" status
    status="$(curl -sS -o /dev/null -I -L -w '%{http_code}' --max-time 30 "$url" || true)"
    printf '  %s  %s\n' "${status:-???}" "$url"
    [ "$status" = 200 ] || failed=1
  }
  check "$SITE_URL/"
  for file in ${UPLOADED[@]+"${UPLOADED[@]}"}; do
    check "$SITE_URL/downloads/$file"
  done
  [ "$failed" = 0 ] || die "at least one address did not return 200 (listed above)."
fi

say "Done"
