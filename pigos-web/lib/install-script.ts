export const INSTALL_SCRIPT = String.raw`#!/usr/bin/env bash
# -----------------------------------------------------------------------------
#  PigOS - one-line installer bootstrap
#  Served at https://pigos.go-live.me/install
#
#  Usage:
#    curl -fsSL https://pigos.go-live.me/install | bash
#    curl -fsSL https://pigos.go-live.me/install | bash -s -- --auto
#
#  Environment:
#    PIGOS_REPO   Git remote     (default: https://github.com/krreeshhh/PigOS.git)
#    PIGOS_REF    Branch or tag  (default: main)
#    PIGOS_DIR    Checkout path  (default: $HOME/PigOS)
#    PIGOS_UNATTENDED=1          run ./install.sh --auto if no TTY is attached
# -----------------------------------------------------------------------------

set -eo pipefail

REPO=$PIGOS_REPO
if [ -z "$REPO" ]; then
  REPO="https://github.com/krreeshhh/PigOS.git"
fi

REF=$PIGOS_REF
if [ -z "$REF" ]; then
  REF="main"
fi

DEST=$PIGOS_DIR
if [ -z "$DEST" ]; then
  DEST="$HOME/PigOS"
fi

pink=$'\033[38;5;218m'
dim=$'\033[2m'
red=$'\033[31m'
bold=$'\033[1m'
reset=$'\033[0m'

say() {
  printf '%s\n' "$pink==>$reset $*"
}

die() {
  printf '%serror:$reset %s\n' "$red" "$*" >&2
  exit 1
}

if [ "$#" -gt 0 ] && [ "$1" = "--help" ]; then
  cat <<'EOF'
PigOS installer bootstrap

Usage:
  curl -fsSL https://pigos.go-live.me/install | bash
  curl -fsSL https://pigos.go-live.me/install | bash -s -- --auto

This clones the PigOS dotfiles and hands off to ./install.sh in the checkout.
All flags are passed through to the real installer (--core, --all, --auto,
--scan, --drivers-only, --config-only, ...).

Environment overrides:
  PIGOS_REPO        Git remote (default: https://github.com/krreeshhh/PigOS.git)
  PIGOS_REF         Branch or tag (default: main)
  PIGOS_DIR         Checkout location (default: $HOME/PigOS)
  PIGOS_UNATTENDED  Set to 1 to use --auto when no TTY is available
EOF
  exit 0
fi

printf '\n%sPigOS%s %s· Arch Linux · Hyprland · Quickshell%s\n\n' "$bold$pink" "$reset" "$dim" "$reset"

if [ "$(uname -s)" != "Linux" ]; then
  die "PigOS runs on Arch Linux only."
fi

if [ -r /etc/os-release ] && ! grep -qi '^ID=arch' /etc/os-release; then
  printf '%snote:%s this does not look like Arch Linux. The installer expects pacman.\n' "$dim" "$reset"
fi

if ! command -v git >/dev/null 2>&1; then
  die "git is missing. Install it first: sudo pacman -S --needed git"
fi

if [ -d "$DEST/.git" ]; then
  say "Updating existing checkout in $DEST"
  git -C "$DEST" fetch --depth 1 origin "$REF" || die "Could not fetch $REF from $REPO"
  git -C "$DEST" checkout -q FETCH_HEAD
else
  say "Cloning PigOS into $DEST"
  mkdir -p "$(dirname "$DEST")"
  if [ "$REF" = "main" ]; then
    git clone --depth 1 "$REPO" "$DEST" || die "Could not clone $REPO"
  else
    git clone --depth 1 --branch "$REF" "$REPO" "$DEST" || die "Could not clone $REPO ($REF)"
  fi
fi

if [ ! -f "$DEST/install.sh" ]; then
  die "install.sh was not found in $DEST."
fi

chmod +x "$DEST/install.sh" 2>/dev/null || true

say "Launching the PigOS installer"
cd "$DEST"

if [ -t 0 ]; then
  exec ./install.sh "$@"
elif [ -r /dev/tty ]; then
  exec ./install.sh "$@" </dev/tty
elif [ "$PIGOS_UNATTENDED" = "1" ]; then
  exec ./install.sh --auto "$@"
else
  printf '\n%sNo TTY is available for the interactive installer.%s\n' "$dim" "$reset"
  printf 'Run it manually:\n\n  cd %s && ./install.sh\n\n' "$DEST"
fi
`;
