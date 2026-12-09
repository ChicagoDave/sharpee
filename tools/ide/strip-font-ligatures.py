#!/usr/bin/env python3
"""Writes a copy of a font with its contextual-alternates feature (`calt`) removed.

Purpose: Fira Code draws its programming ligatures ("->" as one arrow, "!=" as one
sign) through `calt`, which every text shaper applies unless told not to. Chord Ava's
editor component has no font-feature switch, and the font choice also reaches the Build
log, the Problems rows and the drawn panels, so the feature is taken out of the bundled
file once instead of being switched off surface by surface (David, 2026-12-08, AC-12
round 1, C-7: "Fira Code (ligatures off)").

Public interface: the command line.

    python3 tools/ide/strip-font-ligatures.py <in.ttf> <out.ttf>

It prints the features before and after, and exits 1 when the input has no `calt`
feature (nothing to remove is a wrong input, not a success).

What changes in the file: the `calt` feature records leave GSUB's feature list and every
language system's index of them; the lookups they pointed at stay, unreferenced. The DSIG
table is dropped, because a signature over the old bytes no longer holds. Nothing else is
touched: glyphs, metrics, names and every other feature are as upstream wrote them.

Licence: the result is a Modified Version under the SIL Open Font License 1.1. Fira Code
declares no Reserved Font Name, so the family keeps its name; the licence file beside
the font says what was changed. Do not run this on a font that reserves its name (IBM
Plex, iA Writer) without renaming the result.

Requires fontTools (`pip install fonttools`), which is not a dependency of the build:
the stripped files are committed.

Owner context: tools/ide — the Avalonia desktop head's bundled fonts (PaneHost/Fonts).
"""

import sys

from fontTools.ttLib import TTFont

FEATURE = "calt"


def feature_tags(font):
    """The GSUB feature tags of `font`, sorted and without repeats."""
    return sorted({record.FeatureTag for record in font["GSUB"].table.FeatureList.FeatureRecord})


def strip_feature(font, tag):
    """Removes every GSUB feature record tagged `tag` and re-indexes the language systems.

    Returns the number of records removed.
    """
    table = font["GSUB"].table
    records = table.FeatureList.FeatureRecord
    kept = [index for index, record in enumerate(records) if record.FeatureTag != tag]
    removed = len(records) - len(kept)
    new_index = {old: new for new, old in enumerate(kept)}

    table.FeatureList.FeatureRecord = [records[index] for index in kept]
    table.FeatureList.FeatureCount = len(kept)

    def reindex(lang_sys):
        if lang_sys is None:
            return
        lang_sys.FeatureIndex = [new_index[i] for i in lang_sys.FeatureIndex if i in new_index]
        lang_sys.FeatureCount = len(lang_sys.FeatureIndex)
        if lang_sys.ReqFeatureIndex != 0xFFFF:
            lang_sys.ReqFeatureIndex = new_index.get(lang_sys.ReqFeatureIndex, 0xFFFF)

    for script in table.ScriptList.ScriptRecord:
        reindex(script.Script.DefaultLangSys)
        for lang in script.Script.LangSysRecord:
            reindex(lang.LangSys)

    variations = getattr(table, "FeatureVariations", None)
    if variations is not None and variations.FeatureVariationRecord:
        raise SystemExit("this font varies its features by axis; this script does not re-index those")
    return removed


def main(argv):
    if len(argv) != 3:
        print(__doc__.split("\n\n")[0], file=sys.stderr)
        print("usage: strip-font-ligatures.py <in.ttf> <out.ttf>", file=sys.stderr)
        return 2
    source, target = argv[1], argv[2]
    font = TTFont(source)
    before = feature_tags(font)
    if FEATURE not in before:
        print(f"{source}: no {FEATURE} feature to remove", file=sys.stderr)
        return 1
    removed = strip_feature(font, FEATURE)
    if "DSIG" in font:
        del font["DSIG"]
    font.save(target)

    after = feature_tags(TTFont(target))
    if FEATURE in after:
        print(f"{target}: {FEATURE} is still present after the write", file=sys.stderr)
        return 1
    print(f"{source}: {len(before)} features, {FEATURE} present")
    print(f"{target}: {len(after)} features, {removed} {FEATURE} record(s) removed")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
