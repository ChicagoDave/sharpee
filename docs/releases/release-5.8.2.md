# 5.8.2 - brackets in prose, and a story's own style names

**Status**: PUBLISHED
**Published**: 2026-12-18
**Chord language**: 4.4.0
**Traces to**: [#927](https://github.com/ChicagoDave/sharpee/issues/927) · [#928](https://github.com/ChicagoDave/sharpee/issues/928) · [#932](https://github.com/ChicagoDave/sharpee/issues/932) · [#943](https://github.com/ChicagoDave/sharpee/issues/943) · [#945](https://github.com/ChicagoDave/sharpee/issues/945)

## What shipped

Chord 4.4.0. Prose can now carry brackets that style the words inside them, `[name:words]`, and a
story can register style names of its own in a new block, `define browser classes`. The prologue
in the story header is read the way a phrase is, so line breaks and markers work in it. A variant
of a phrase is filled in the way a one-text phrase is. And the compiler now checks three more
places where a phrase is named.

Every story has to be compiled again, because the compiled story format moved. Chord Ava 3.1.1
carries this version. Chord Ava 3.1.0, released the same day, has the same language under the
number 4.3.0, because it was built before the version was cut.

## Details

- **Brackets in prose.** `[name:words]` prints its words in the style `name`. `[name=value:words]`
  gives the style a value. `[br]` is a line break and `[p]` is a blank line. Brackets nest, and a
  marker can stand inside one. To print a bracket or a backslash as itself, write `\[`, `\]` or
  `\\`.
- **Where brackets are read.** In every phrase, every description and the prologue. They are not
  read in the text of a `verbatim` phrase or in a name. On the command line the words print
  without the style.
- **A story registers its own style names.** A new top-level block lists them, one to a line:
  `define browser classes`, the names, then `end classes`. The story's stylesheet says what each
  one looks like. A name is lowercase letters, digits and hyphens, and starts with a letter. The
  block refuses a name spelt any other way, a name the platform already has, a name listed twice,
  a name beginning `sharpee-`, and a second block.
- **A bracket with an unknown name is an error.** A bracket whose name is neither one of the
  platform's nor one the story lists reports `analysis.bracket-unregistered` on its line. A
  bracket with no colon, other than `[br]` and `[p]`, is not a style bracket and prints as typed.
- **The prologue is read as a phrase.** In prose under `prologue:`, `{br}` is a line break, where
  it used to print as its five characters. A prologue that names a phrase gets that phrase's
  `verbatim` lines and its variants.
- **A variant is filled in.** In a phrase with several texts, a marker such as `{the thing}` or
  `{You}` is filled in, where it used to print its braces. A `nothing` variant is empty in a
  phrasebook entry and in a changed message too. A phrase written with `or` and no strategy word
  cycles through its texts. A marker other than `{br}` where nothing can fill it in, in a
  `present` phrase or in a phrase set into a room's description, is the new compile error
  `analysis.marker-unbindable`.
- **Three more places check a phrase name.** A rank's `says`, a hunger band's `says` and a
  channel's `return phrase` must each name a phrase the story declares. A name that matches none
  reports `analysis.missing-phrase`. These compiled before.
- **Authors and credits print as typed.** The banner prints the header's authors and credit lines
  as plain text.
- **The compiled story format moved.** It is now `story language 8`. A story compiled before this
  release is refused when it is loaded, and compiling it again clears that.
- **For TypeScript code.** `@sharpee/text-blocks` now holds the one reader of brackets,
  `readBrackets`, with the platform's list of names, the check of a story's own list
  (`checkBrowserClassNames`), and the rule for reading prose as plain text (`extractPlainText`).

## Upgrading

- Compile every Chord story again. For most stories a build is enough.
- If your prose has a square bracket with a colon inside it that is meant to print as typed, write
  it as `\[` and `\]`. Left alone it is now read as a style bracket, and an unknown name is an
  error.
- If your prose has `[br]` or `[p]` meant to print as typed, escape it the same way.
- If a rank, a hunger band or a channel names a phrase the story never declares, declare the
  phrase or correct the name. The compiler lists each one.
- If a `present` phrase, or a phrase set into a room's description, holds a marker other than
  `{br}`, take the marker out or move the text to a place that can fill it in.
