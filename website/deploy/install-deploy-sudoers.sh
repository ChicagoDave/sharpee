#!/usr/bin/env bash
# website/deploy/install-deploy-sudoers.sh — one-time, ON THE SERVER: let the
# deploy user restart the website service without a password, and nothing else.
#
# Public interface:
#   sudo ./website/deploy/install-deploy-sudoers.sh [user]     (default: the user who ran sudo)
# Owner context: website build and deploy tooling.
#
# WHY. deploy.sh needs root for exactly two commands on an ordinary deploy:
# restarting the service and asking whether it came up. Run over SSH with no
# terminal, sudo cannot ask for a password, so deploy-remote.sh could not finish
# unattended. This grants those two command lines and no others.
#
# WHAT IT DOES NOT GRANT. Not `systemctl` in general, not any other unit, and
# not the --setup steps or the analytics directory's first creation, which stay
# password-protected because they happen once.
#
# The rule is checked with `visudo -c` before it is installed: a sudoers file
# with a syntax error locks sudo for everyone on the machine.
set -euo pipefail

readonly SERVICE="sharpee-website"
readonly TARGET="/etc/sudoers.d/$SERVICE-deploy"

die() { echo "install-deploy-sudoers: $*" >&2; exit 1; }

[ "$(id -u)" -eq 0 ] || die "run this with sudo."
readonly DEPLOY_USER="${1:-${SUDO_USER:-}}"
[ -n "$DEPLOY_USER" ] || die "could not tell which user to grant; pass it as the first argument."
[ "$DEPLOY_USER" != root ] || die "the deploy user must not be root (deploy.sh refuses to run as root)."
id "$DEPLOY_USER" >/dev/null 2>&1 || die "no such user: $DEPLOY_USER"

readonly SYSTEMCTL="$(command -v systemctl || true)"
[ -n "$SYSTEMCTL" ] || die "systemctl is not on PATH."

readonly STAGED="$(mktemp)"
trap 'rm -f "$STAGED"' EXIT
cat > "$STAGED" <<RULE
# Installed by website/deploy/install-deploy-sudoers.sh. Lets $DEPLOY_USER run
# the two root commands website/deploy.sh needs on an ordinary deploy.
$DEPLOY_USER ALL=(root) NOPASSWD: $SYSTEMCTL restart $SERVICE, $SYSTEMCTL is-active --quiet $SERVICE
RULE

visudo -c -f "$STAGED" >/dev/null || die "the generated rule does not pass visudo -c; nothing was installed."
install -o root -g root -m 0440 "$STAGED" "$TARGET"
visudo -c >/dev/null || { rm -f "$TARGET"; die "sudoers failed its check with the rule installed; the rule was removed."; }

echo "installed $TARGET:"
cat "$TARGET"
