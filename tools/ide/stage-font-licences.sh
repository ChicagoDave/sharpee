#!/usr/bin/env bash
# stage-font-licences.sh — put the bundled fonts' licence texts where a person
# who has the package can read them (issue 909).
#
# Purpose: Chord Ava carries five font families under the SIL Open Font License
# 1.1 (PaneHost/Fonts/README.md). The licence asks that its text and the
# copyright notice travel with every copy, where the user can easily view them.
# PaneHost.csproj compiles each OFL.txt into the assembly, which no person can
# open, so the package scripts stage the same files as plain text beside the
# app's other resources. A release cannot ship a family without its licence:
# staging refuses, and each packager runs the check on what it built.
#
# Public interface:
#   stage-font-licences.sh <destination> [--fonts DIR]
#       Write <destination>/font-licences/: one folder per bundled family
#       holding its OFL.txt, and its MODIFIED.txt when the family has one
#       (Fira Code's says its ligatures were removed), plus a README.txt.
#       An earlier font-licences folder there is replaced. Exit 1, having
#       written nothing, when a family that holds a font file has no OFL.txt
#       or when the fonts folder holds no family.
#   stage-font-licences.sh --check <folder> [--fonts DIR]
#       Write nothing. Exit 0 only when <folder>/font-licences holds every
#       family's licence files byte for byte as the fonts folder has them;
#       exit 1 naming each one that is missing or differs.
#   --fonts DIR   the bundled fonts (default: PaneHost/Fonts beside this script)
#   Exit 2: the script was misused.
#
# Invariant: a family is a folder that holds a font file (*.ttf or *.otf). Every
# family has an OFL.txt, and what is staged is that file unedited.
#
# Owner context: tools/ide — release tooling for the Avalonia desktop head.
set -euo pipefail

readonly IDE_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
readonly STAGED_NAME="font-licences"
readonly LICENCE_FILE="OFL.txt"
readonly MODIFICATION_NOTE="MODIFIED.txt"
readonly USAGE="usage: stage-font-licences.sh <destination> [--fonts DIR] | stage-font-licences.sh --check <folder> [--fonts DIR]"

fails()  { echo "stage-font-licences: $*" >&2; exit 1; }
misuse() { echo "stage-font-licences: $*" >&2; exit 2; }

mode="stage"
target=""
fonts="$IDE_DIR/PaneHost/Fonts"
while [ $# -gt 0 ]; do
  case "$1" in
    --check) mode="check"; shift ;;
    --fonts) [ $# -ge 2 ] || misuse "--fonts needs a folder. $USAGE"; fonts="$2"; shift 2 ;;
    --*)     misuse "unknown argument '$1'. $USAGE" ;;
    *)       [ -z "$target" ] || misuse "one folder at a time. $USAGE"; target="$1"; shift ;;
  esac
done
[ -n "$target" ] || misuse "$USAGE"
[ -d "$fonts" ] || misuse "no fonts folder at '$fonts'."

# families — the name of every folder under the fonts folder that holds a font
# file, one per line, sorted.
families() {
  local folder
  for folder in "$fonts"/*/; do
    [ -d "$folder" ] || continue
    if [ -n "$(find "$folder" -maxdepth 1 -type f \( -name '*.ttf' -o -name '*.otf' \) -print -quit)" ]; then
      basename "$folder"
    fi
  done | sort
}

FAMILIES="$(families)"
[ -n "$FAMILIES" ] || fails "'$fonts' holds no font family, so there is no licence to stage."

# Every family's licence is there before anything is written or judged.
while IFS= read -r family; do
  [ -s "$fonts/$family/$LICENCE_FILE" ] \
    || fails "the bundled family '$family' has no $LICENCE_FILE at '$fonts/$family'. A font must not ship without its licence."
done <<< "$FAMILIES"

if [ "$mode" = "check" ]; then
  staged="${target%/}/$STAGED_NAME"
  [ -d "$staged" ] || fails "'${target%/}' holds no $STAGED_NAME folder: the bundled fonts' licences are not in this package."
  problems=""
  while IFS= read -r family; do
    for file in "$LICENCE_FILE" "$MODIFICATION_NOTE"; do
      [ -f "$fonts/$family/$file" ] || continue
      if [ ! -f "$staged/$family/$file" ]; then
        problems="${problems}  missing: $STAGED_NAME/$family/$file"$'\n'
      elif ! cmp -s "$fonts/$family/$file" "$staged/$family/$file"; then
        problems="${problems}  differs from its source: $STAGED_NAME/$family/$file"$'\n'
      fi
    done
  done <<< "$FAMILIES"
  [ -z "$problems" ] || fails "the package's font licences are not the bundled fonts' own:
${problems%$'\n'}"
  echo "    font-licences: $(printf '%s\n' "$FAMILIES" | wc -l | tr -d ' ') families, each with its $LICENCE_FILE"
  exit 0
fi

[ -d "$target" ] || misuse "no folder at '$target'."
staged="${target%/}/$STAGED_NAME"
rm -rf "$staged"
mkdir -p "$staged"
while IFS= read -r family; do
  mkdir -p "$staged/$family"
  cp "$fonts/$family/$LICENCE_FILE" "$staged/$family/$LICENCE_FILE"
  if [ -f "$fonts/$family/$MODIFICATION_NOTE" ]; then
    cp "$fonts/$family/$MODIFICATION_NOTE" "$staged/$family/$MODIFICATION_NOTE"
  fi
done <<< "$FAMILIES"
cat > "$staged/README.txt" <<'README'
The licences of the fonts bundled with Chord Ava.

Each folder is one font family offered in View > Font, and holds that family's
licence as its makers publish it (OFL.txt, the SIL Open Font License 1.1).
Where a folder also holds MODIFIED.txt, the font files in this app are not
exactly as their makers published them, and that file says what was changed.
README
echo "    font-licences: $(printf '%s\n' "$FAMILIES" | wc -l | tr -d ' ') families staged"
