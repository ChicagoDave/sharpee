#!/usr/bin/env bash
# -------------------------------------------------------------------
# make-app-icon.sh — render the Chord Ava app icon set from the master art.
#
# Owner context: tools/ide — app art. Writes the ten PNGs in
# PaneHost/Resources/app-icon/, which package-avalonia.sh turns into the
# app's .icns and the Linux container packs as the AppImage's icon. Until
# 2026-12-05 they were in the retired Swift head's asset catalog (its
# AppIcon.appiconset; ADR-411 plan, R-10). That catalog's Contents.json stays
# with the retired head and this script no longer writes it.
#
# Public interface:
#   make-app-icon.sh          regenerate every size in the icon set
#
# Run it only when the master art changes, then commit the result. The
# packagers read the committed PNGs; they never run this script.
#
# TWO designs, not one downscaled — Apple's own convention for macOS icons:
#
#   128pt and up   chord-diagram.png — the guitar chord diagram on parchment.
#                  Reads down to about 64px; below that the fret grid's thin
#                  lines merge into a brown smudge.
#   16pt and 32pt  note/note-<px>.png — a bold eighth note on the same
#                  parchment. These slots are Finder list and column view, the
#                  sidebar, and Spotlight. They are COPIED, not rendered: each
#                  was drawn geometrically at its exact pixel size
#                  (note/make-note-tiles.py), which holds an edge where a
#                  downscale goes soft. Do not "simplify" this script by
#                  sips-ing them out of a single master — the mush that
#                  produces is the whole reason the split exists.
#
# Masters are committed already-derived, as chord-book.png was before them:
#
#   chord-diagram.png  the render cropped square around its ink and masked into
#                      the macOS rounded-rect at Apple's corner ratio, plus a
#                      faint rim shade so light parchment keeps an edge on a
#                      light wallpaper. Re-deriving it from a fresh render
#                      means redoing that crop-and-mask; check the result on
#                      BOTH a light and a dark background before committing.
#   note/note-*.png    regenerate with: python3 note/make-note-tiles.py
#                      (needs Pillow). Its PAPER colour is sampled from
#                      chord-diagram.png so the two designs are one parchment
#                      rather than two; re-sample it if the diagram changes.
#   chord-book.png     the retired leather-book icon, kept for history.
#                      Nothing references it.
# -------------------------------------------------------------------
set -euo pipefail

readonly ART_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
readonly MASTER="$ART_DIR/chord-diagram.png"
readonly NOTE_DIR="$ART_DIR/note"
readonly ICONSET="$ART_DIR/../PaneHost/Resources/app-icon"

die() { echo "make-app-icon: $*" >&2; exit 1; }

command -v sips >/dev/null || die "'sips' is required (ships with macOS)."
[ -f "$MASTER" ] || die "missing master art at $MASTER."
[ -d "$ICONSET" ] || die "no icon folder at $ICONSET."

# Checked up front: a missing note tile would otherwise leave the previous
# file in place, and the set would ship half-updated with nothing to say so.
for px in 16 32 64; do
  [ -f "$NOTE_DIR/note-$px.png" ] || die "missing note tile at $NOTE_DIR/note-$px.png
  Regenerate with: python3 $NOTE_DIR/make-note-tiles.py"
done

# slot:pixels:source — the ten slots of a macOS icon set, named as iconutil expects.
SLOTS="icon_16x16:16:note icon_16x16@2x:32:note icon_32x32:32:note icon_32x32@2x:64:note
       icon_128x128:128:master icon_128x128@2x:256:master icon_256x256:256:master
       icon_256x256@2x:512:master icon_512x512:512:master icon_512x512@2x:1024:master"

for slot in $SLOTS; do
  name="${slot%%:*}"
  rest="${slot#*:}"
  px="${rest%%:*}"
  src="${rest##*:}"

  if [ "$src" = "note" ]; then
    cp "$NOTE_DIR/note-$px.png" "$ICONSET/$name.png" || die "failed to copy $name."
    echo "  ✓ $name.png (${px}x${px}, note tile)"
  else
    sips -s format png -Z "$px" "$MASTER" --out "$ICONSET/$name.png" >/dev/null \
      || die "failed to render $name at ${px}px."
    echo "  ✓ $name.png (${px}x${px}, chord diagram)"
  fi
done
