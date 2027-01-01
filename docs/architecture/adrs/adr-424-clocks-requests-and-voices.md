# ADR-424: Clocks, requests to a person, and talking to somebody elsewhere

**Planning**: OPEN

**Summary**: Three new features for Chord and the platform. `define clock` gives a story a time of day, in hours and minutes or in the author's own units, that conditions, timers, sequences, goals and the status line can use. The player can ask a person to do one or more commands, and the person checks them against what they know, then agrees, refuses or says what they are unsure of; a person takes requests only when the author gives them a goal that says so. A shout reaches people through `audible` exits, and a thing that `carries voices to` another lets people beside the two things talk.

**Status**: DRAFT (2026-12-31, session 7a10ea). David asked for a record apart from ADR-423: "yes, give them a separate ADR". He ruled on the wording of each feature on 2026-12-30 and 2026-12-31. He has not yet said to build any of them. Five questions are open, Q-1 to Q-5. The wording of this record is Claude's.

**Date**: 2026-12-31

**Kind**: technical

**Scope**: packages/chord, packages/story-loader, packages/world-model, packages/stdlib, packages/character, packages/engine, packages/parser-en-us, packages/lang-en-us, docs/architecture/chord-grammar-changes.md, test-stories, website/src/app/chord

## Parent

- **ADR-423** (the reduced Chord syntax). These features came out of the same examination, and the draft grammar there has their forms. They are written in its syntax, so they are built on top of it. ADR-423 depends on nothing here.
- **ADR-040** (time moves by turns). It proposed a game clock and was not built. D1 to D4 take its place for Chord.
- **ADR-225** (the parser's convenience verbs). It hands `person, command` to ADR-223. **ADR-223** (NPCs in four layers) was to receive it. Neither has built it. D5 and D6 say what such a command means.
- **ADR-401** (hearing). A shout travels by its rules, through exits marked `audible`.
- **ADR-310 D8** (goals). A request is carried out by a goal.
- **ADR-325** (timers). ADR-423 lets a timer's stage last a number of turns. D3 lets it last a length of time.

## Context

The examination of Chord 4.5.0 found these missing:

- **There is no clock.** The elevator inspector story keeps the time with two counters, one for hours and one for minutes.
- **A person cannot be asked to do anything.** `tod, go east` is not understood, and `tell tod to go east` answers "Tell it where?". Five stories wanted it.
- **Nobody in another room can be spoken to**, even through an `audible` exit: `You can't see Tod.` Two stories move the person into the player's room for each call. A third has a radio that works only inside its bus.

David raised the clock and the radio himself, on 2026-12-30: "I could see a scenario where the PC has two NPCs start goals in n turns or when the PC shouts or communicates through a radio from another location", and "I hate turns as a counter - it's one those "IF" fourth wall things, but it's really an author thing...I do want to make sure we include clocks, though they can be defined in any way (1978 Battlestar Gallactica comes to mind)".

The rulings are in `docs/work/archive/chord-elegance/examination/rulings.md` (R45 to R48, R50, R64, R65, R73, R74 and R79).

## Decision

### A clock

**D1. The author defines a clock and says how long a turn is** (R47).

```chord
define clock building-time
  each turn takes 1 minute
  starts at 4:40am
  status line: HH:MM
```

- A clock with no units of its own has hours and minutes.
- A clock may have its own units: `100 centons make a centar`, `each turn takes 2 centons`, `starts at 3 centars and 40 centons`.
- A clock may have times with names and no numbers, such as `midnight`, and then says `each lasts 12 turns`.
- A story with no clock works in turns, as now.
- The clock moves before the story's `on every turn` clauses run.

**D2. A time is a moment, and a range is written as a range** (R64, R73, R74). David: "if the deadline set is 6pm, then that is specifically 6:00pm or military 1800. If the author means to allow a trigger for a range of time, they need to specify that".

- `is at 6:00pm` holds on one turn, the turn on which the clock reaches that time or passes it.
- `is before` and `is after` a time. `is after 7:00am` leaves out seven o'clock itself.
- `is from 6:00am until 7:00am` holds from the first time until the clock reaches the second.
- `6:00pm`, `18:00` and `1800` are all times. Four figures are a time only where a time is expected.
- The same words work with an author's own units and with named times: `is at midnight`.

```chord
define phrasebook first-light while building-time is from 6:00am until 7:00am
  sky:
    There is a grey line along the river. It is still raining.

define sequence the chimes
  at 6:00am
    phrase chime-six
```

**D3. The author chooses turns or time, everywhere** (R65). David: "the author should be able to use turns or time in the status line and turns or time in story logic". Wherever Chord takes a number of turns, a story with a clock may write a length of time: `brewing for 5 minutes`, `30 minutes later`, `remembers for 2 hours`.

**D4. The time is shown only where the author asks for it** (R65, R79).

- `status line:` puts the time in place of the turn count. Without that line the turn count stays.
- In a text, `{the building-time}` prints the whole time, and `{the building-time's minutes}` prints one figure.
- The time prints in the form its start is written in: `1600`, `16:00` or `4:00pm`. A `status line:` pattern prints by its own pattern.

### Requests to a person

**D5. The player may ask a person to do something, and the person may refuse** (R46). It is a request and not an order.

- The player makes a list of one or more commands, and can change it. The list becomes a goal of that person's.
- Before starting, the list is checked against what the person knows, and not against the truth. The person says that they can do it, that they cannot and why, or that they can try and what they are unsure of. A trap the person knows nothing about is not given away, and may still catch them.
- What is in the list is not left to chance (R45). Patrolling and wandering may still use chance.

**D6. A person takes requests by having a goal that says so** (R48). A person with no such goal takes none. The goal has a priority like any other, and the author can put steps before and after the player's. Whether the person refuses is a clause.

```chord
create Rhea
  a person
  in the Bridge

  goal as-asked, high
    active when the player requests it
    do what the player requested
    move to the Bridge

  on the player requesting while the hatch is sealed
    refuse rhea-will-not
```

**D7. A command in a request may wait for a cue** (R47, R48). With a clock, the cue may be a time or a length of time: `at midnight`, `in 10 centons`. A story with no clock has no timed requests. The player never has to speak of turns.

### Talking to somebody elsewhere

**D8. A shout reaches whoever is in earshot** (R50). `shout to tod, pull the lever` travels through `audible` exits and needs nothing from the author.

**D9. A thing may carry voices to another thing** (R50).

```chord
create the red handset
  a thing, singular
  in the Bridge
  carries voices to the blue handset
```

- It works both ways, while each person has or is beside one of the two things. Only people beside one of them hear.
- A telephone is the same line on a thing that stays where it is.
- All talking works through it, requests too. David: "we may expand communication devices, but this is sufficient".

## Open Questions

**Q-1. When is each of the three built?** The choices are with the plan that builds ADR-423, in a plan after it, or later still. Claude recommends a plan after it, in this order: the clock, then voices, then requests. The clock stands alone, and requests are the largest and can use the other two.

**Q-2. Does a request with no cue start at once?** David was told that it would, and that the only signals a player may use as a cue are those the author names. He did not answer either point in so many words. Claude recommends yes to both.

**Q-3. What does the player type to make a list, change it and start it?** `rhea, go to the engine room and pull the lever` is one request with two commands. An example shown to David also had `begin`, `instead`, `forget` and `what will you do?`, and he was not asked about them. Nor was he asked about the author's side of the same example: a `signal` line that names a sound as a cue, `after anyone pulling` for a clause on whoever acts, and the phrases `request-sure`, `request-doubtful` and `request-impossible`.

**Q-4. What happens when a command in the list fails on the way?** The person could stop and say so, go on to the next command, or try again on the next turn. Claude recommends that they stop, and tell the player when they are next able to.

**Q-5. How fast does a person carry out a list?** Claude recommends one command a turn, as a goal does one step.

## Consequences

- **This is new work in the platform and not only in the grammar.** The engine needs a clock that is saved and undone with the world. The parser needs `person, command`. Talking needs to reach a person who is not in the room.
- **Conversation has to stop assuming that both people are in one place.**
- **A request checks what a person knows**, so it is only as good as the knowledge the character model holds. That is the memory of ADR-418 and what the person `knows`.
- **The map of who hears what stays in one place.** A shout and a voice line ask the hearing rules of ADR-401, and do not work it out again.
- **When this is accepted**, the session that accepts it sets ADR-040 to `**Planning**: ABANDONED` and notes on ADR-225 that its comma form is decided here.

## Alternatives not taken

- **One line, `takes requests, high`,** in place of a goal. The author could not add steps of their own, such as coming back to report (R48).
- **Checking a request against the truth.** It would tell the player about things the person could not know (R46).
- **`is at 6 hours` meaning the whole hour.** David ruled that a time is a moment (R73).
- **Number words for a clock**, `is at least 8 hours`. Named times could not have used them (R64).

## Session

Drafted 2026-12-31 in session 7a10ea, in Phase 28 of the `chord-elegance` plan.
