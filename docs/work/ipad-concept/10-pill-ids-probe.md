# 10 — Can a pill id sit in a `.story` file?

**Created**: 2026-12-06
**Status**: A probe, run once. It answers the question for the places tried
and no others.

David's alternative for open pills is an id in the `.story` text, mapped in the
metadata file (README, "The alternative"). His rule for the file is that
everything in it is syntax complete. This checks whether both can hold: does
the compiler parse a story whose open pills are ids?

## What was run

`./sharpee compose <file> --json` from `/Users/david/repos/sharpee`, which
reported `Sharpee 5.8.0 · Chord 4.3.0`, on four scratch stories (2026-12-06).
Each is the Pantry Key: two rooms joined through a lockable door, a key, a
person, and an ending when the player walks into the Pantry carrying the key.

| Story | What stands where a pill would be | Result |
|---|---|---|
| control | nothing; every piece written out | exit 0, 0 diagnostics |
| pills | `pill-1001` to `pill-1012`, written bare | exit 1; 1 `parse.*`, 6 `analysis.*` |
| guids | bare GUIDs such as `9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d` | exit 1; 2 `parse.*`, 2 `analysis.*` |
| pills with articles | the same ids, with `the` before each id that names a thing or place | exit 1; **0 `parse.*`**, 6 `analysis.*` |

## What it shows

**A letter-led id parses everywhere it was tried.** As a story title, an
author, a room's name, a door's name, a description paragraph, a phrase's
text, the room in `west to …`, the door in `through …`, the trait word in
`a thing, …`, and the thing in `while the player has …`.

**A bare GUID does not.** One that starts with a digit breaks the kind line:
`a thing, 9a8b7c6d-…` gave `parse.composition` ("Expected a kind or trait
name") and `parse.composition-trailing`. So the id needs a letter in front,
as `pill-1007` has.

**Two places need `the` in front of the id.**

- `lockable with pill-1005` gave `parse.config-value` ("Expected a value to
  end this `with` setting"). `lockable with the pill-1005` parsed.
- `in pill-1008` parsed, but as a trait named `in pill-1008`
  (`analysis.trait-not-declared`), not as a place. `in the pill-1008` parsed
  as a place and gave `analysis.unknown-entity`, which is the right complaint.

So a template writes `the` and the id together, and filling the pill replaces
both.

**The file parses and still does not compile, as expected.** With articles in
place every remaining diagnostic is the analyzer saying an id names nothing:
`analysis.unknown-entity` (three), `analysis.setting-names-no-entity`,
`analysis.trait-not-declared`, and `analysis.singular-plural-missing` for the
thing whose `singular` or `plural` is still a pill. "Syntax complete" holds at
the parser. A story with open pills cannot be played as it stands on disk.

## Two things it turned up that are not about ids

**A door has to be named on both sides.** The first pills story wrote the
door on the Kitchen's exit only and got `analysis.door-plain-mirror`: the
Pantry's plain `west to …` line "would silently unwire the door at load". The
control story names the door on both exit lines and compiles. So CREATE A
DOOR writes `through <door>` on both rooms' lines, or removes the return
line. Screen 12 of the second canvas first showed one side only and was
redrawn the same day with the door's name on both rooms' lines.

**Both new templates compile.** The control story holds the ending template
(`after the player entering while the player has …`, `win pantry-reached`,
and the phrase under `define phrases en-US`) and the door template
(`a door, singular, lockable with the iron key`, `through the oak door`),
written as on screens 11 and 12, with 0 diagnostics.

## A player that shows the pills

David, 2026-12-06, on what Play does while pills are open: "could we have a
modified player that shows the pills in the played version?"

A fifth story was run for it the same day. Its only open pills are text: the
title, the author, one room's name and description, a thing's name and
description, and the player's description. No pill stands where Chord wants
a thing, a place or `singular`.

`./sharpee compose text-pills.story --json`: exit 0, 0 diagnostics.

`./sharpee play .` in a folder holding only that story, with commands piped
in, printed:

```
pill-0001
By pill-0002
Story v0.0.1

pill-1001
pill-1003

> examine me
pill-1011

> east
Pantry
Shelves to the ceiling, and a smell of apples.

You can see a pill-2001 here.

> examine pill-2001
pill-2002

> take pill-2001
Taken.

> inventory
You are carrying:

a pill-2001
```

So a story with open text pills already compiles and plays, and each id comes
out in the played text exactly as written. A player that shows pills has only
to swap each id it prints for a drawn pill, looking the id up in the metadata
file. Nothing in the platform changes for that.

The pill in Play is read-only (David, same day): "I was just saying a pill,
but I meant a read-only pill - I'd force them back to STORY or MAP to edit".
Nothing is filled in during play, so the story is never rebuilt under a
running game.

It does not cover the other kind of pill. Where Chord wants a thing, a place
or `singular`, an id is an analyzer error (the six listed above) and the
story does not build. Those lines have to be held out of what Play builds, or
given a stand-in, and said so on the Play screen. Because no block is left
out, only the one line, a finished block that names an unfinished one keeps
compiling.

Not tried: an id at the start of a sentence the engine capitalizes, and an id
in a plural the engine forms.

## Not answered

- **What Play builds for the pills a player cannot show.** Which lines are
  held out, and what stands in for `singular` or `plural`, a place, or a
  key.
- **Places not tried.** `carries …`, `aka …`, a direction (`[which way?] to
  …`, where Chord takes only its own direction words), and anything from a
  button that does not exist yet.
- **Whether a `lockable` door starts locked.** The control story compiles;
  it was not played.
