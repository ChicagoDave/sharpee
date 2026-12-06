# 11 — What Play builds while pills are open

**Created**: 2026-12-06
**Status**: The rule is RULED (David, 2026-12-06, "a" to "A. Hold the line
out", over "B. Stand-ins" and "C. Play waits"). Proposed by Claude from three
probes. What he was shown: the rule, that the Play screen says what was left
out, and the first six rows of the table below. The last row, `singular`
written with no pill, was told to him with the next question (the five CREATE
buttons, same day) and not corrected.

`10-pill-ids-probe.md` found two kinds of pill. A text pill (a name, a
description, what the story says) compiles as it stands and comes out in the
played text, where the player draws it as a read-only pill. The other kind
stands where Chord wants a thing, a place or a word of its own, and an id
there stops the build. This says what Play does with each of those.

## The rule

Play builds the `.story` file with one change: **every line that holds a
pill of the second kind is held out.** For an ending it is the whole
`after … end after` block. Nothing else is touched, text pills stay, and the
file on disk is not changed. The Play screen names what was held out.

## Pill by pill

| Pill | Where it sits | What Play does | What the player meets |
|---|---|---|---|
| which way? / which room? | `east to the Pantry` (Add a way out) | the line is held out | the room has one way out fewer |
| which room? on an actor | `starts in the …` | the line is held out | that actor is not in the game |
| which room? on the player's actor | `starts in the …` | nothing to build: Play does not start | the Play screen shows that one pill |
| where is it? | `in the …` | the line is held out | that thing is not in the game |
| what opens it? | `, lockable with the …` on the door's kind line | that part of the line is held out | a plain door that opens and closes |
| carrying what? | `while the player has the …` in an ending | the whole ending block is held out | the story has no ending yet |
| one or many? | `a thing, …` | **no pill.** The button writes `singular`, underlined so it can be changed to `plural` | nothing to meet |

The last row changed screen 5, which first drew "one or many?" as a pill and
was redrawn the same day with `singular` written and underlined.
Nearly every thing a child makes is one thing, and a thing with neither word
is refused by Chord, so asking each time costs a tap and buys a way to be
stuck. The door button already writes `singular` unasked.

Why the ending is held out whole: with only its `while …` part removed, the
story would end the moment the player walked in, which is a different story
from the one being written.

## What was run

`./sharpee compose` and `./sharpee play` from `/Users/david/repos/sharpee`
(Sharpee 5.8.0, Chord 4.3.0), 2026-12-06, each story in a folder of its own.

**A story built by this rule compiles and plays.** `held-out.story` is the
Pantry Key with every second-kind line held out: the door's kind line is
`a door, singular`; the iron key has no `in` line; a second person has no
`starts in`; the ending block is gone and its phrase is still under
`define phrases en-US`. The door's name is still a pill. Compose: exit 0, 0
diagnostics. Play:

```
> east
The pill-1002 is closed.

> open pill-1002
You open the pill-1002.

> east
Pantry
Shelves to the ceiling, and a smell of apples.

> take iron key
You can't see any such thing.

> examine cook
You can't see any such thing.
```

So a door with no lock is a plain door, a thing and a person with no place
are simply absent, and a phrase nothing uses raises no complaint.

**A player with nowhere to start cannot be played.** `no-start.story` has a
`playable` person with no `starts in` line. Compose: exit 0, 0 diagnostics.
Play: exit 3, "Story player "Wren" (wren) is not placed in the world — an
unplaced player character is nowhere to play."

**The finished story works end to end.** `control.story` is the Pantry Key
with every piece written, as the five buttons would leave it. It answers the
question left open in `10`: a `lockable` door starts locked.

```
> east
The oak door is locked.

> take iron key
Taken.

> unlock oak door with iron key
You unlock the oak door with the iron key.

> open oak door
You open the oak door.

> east
Pantry
Shelves to the ceiling, and a smell of apples.

You are in the pantry at last.

[The story has ended. RESTART, RESTORE or UNDO]
```

## Not tried

- A story with no playable person at all, or no `before the game starts`
  block. Both are the state of a new story before CREATE AN ACTOR.
- An exit line held out on one side only, where the other room still points
  back.
- A door whose exit lines are held out, leaving a door that joins nothing.
