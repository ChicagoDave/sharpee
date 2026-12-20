# 5.1.0 - characters and conversation in Chord

**Status**: PUBLISHED
**Published**: 2026-08-18
**Chord language**: 3.3.0
**Traces to**: ADR-310 · ADR-318 · ADR-320 · ADR-141 through ADR-146 (prior art)

## What shipped

Chord can now describe characters and their conversation. The `@sharpee/character` package had
existed since April 2026 and passed its tests, but **nothing used it**. ADR-310 and ADR-318 added
Chord syntax for it, and ADR-320 built conversation on top of that in eleven phases. An author can
now write a character's manner, greetings, exchanges, initiative and whole conversation threads in
a `.story` file. The Ides of March was written to show all of it working in one story.

## Details

- Chord 3.1.0, 3.2.0 and 3.3.0 all landed inside this release. The conversation grammar arrived in
  three parts, and the project's owner settled the words of each part the day it landed.
- Characters can hold a scene with each other. Who hears it is worked out from how sound carries
  between rooms, the player can walk into a scene that is under way, and a game saved in the
  middle of a scene restores there.
- A character remembers what it has been told and how recently. The memory is kept on a trait, so
  it is part of the world and is saved with it.
- Chord Writer has a new panel that tells the author why a character did what it did on a given
  turn.
- Goals, influence and the spread of information between characters are in this release and were
  not put off. The owner ruled that they are what the character model is for.
