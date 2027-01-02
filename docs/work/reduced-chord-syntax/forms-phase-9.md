# Time and words: the forms and how they work (Phase 9)

**Answered**: David, 2027-01-02, "Yes", to the proposal with both recommendations. Claude reads it as 1a and 2a, and as the go for chord, story-loader and the one addition in stdlib.

**Answered later the same day**, "Yes, a": failures this phase's own changes cause may be fixed without stopping, and `stdlib` gets a second small piece, so that EXAMINE and LOOK ask which description holds when they need it. The proposal had missed that they decide whether a thing has a description before any condition is asked.

Made 2027-01-02, session 8d12fd, before any code. Nothing here was compiled or played. What is said about the code now was read, not run, except where the census or the examination is named. Changes 15, 17 and 18 of ADR-423.

The two questions put to David are at the end.

## The story

```chord
define counter minute starts 40

define trait windable
  data
    winds-needed: number

  on the player turning
    phrase needs-winding

  phrases en-US
    needs-winding:
      It wants {winds-needed} turns of the key.

define timer final-call
  waiting for 3 turns
  ten-minutes for 2 turns
    "Ten minutes," says the loudspeaker.
  last-call
    "Last call for the ferry."

create the Near Bank
  a room

  phrase description while the harbour lamp is not lit:
    Black water, and not a light on it.

  phrase description while the harbour lamp is lit:
    The boats have shadows now.

  when final-call expires
    phrase ferry-gone

create a harbour lamp
  a light-source, singular, switchable
  in the Near Bank

create a purse
  a thing, singular
  in the Near Bank
  counter pence starts 12

  after the player touching
    lower the purse's pence by 1
    phrase pence-left

create a bell
  a thing, singular
  in the Near Bank

  on the player pushing
    restart final-call
    phrase bell-rung

  on the player listening
    select on final-call
      when ten-minutes
        phrase crowd-gathers
      when last-call
        phrase crowd-runs

  phrase bell-rung while the harbour lamp is lit:
    The bell swings, and the light swings with it.

  phrase bell-rung while the harbour lamp is not lit:
    Something rings in the dark.

define phrase pence-left
  {the purse's pence} pence left, at {minute} minutes past.

define phrase ferry-gone
  The ferry pulls away.

define phrase crowd-gathers
  Feet on the boards.

define phrase crowd-runs
  Running feet.
```

## Stages of a timer (15)

- `ten-minutes for 2 turns` lasts two turns. A name with no `for` lasts one, as now. `for 1 turn` is allowed, and `for 0 turns` is refused.
- A stage's text is said on its first turn and not on the others.
- `final-call is ten-minutes` is true on every turn of the stage. `stop` keeps the turns that are left, and `start` after it does nothing, as now.
- `meanwhile` and `interrupted` go on being asked on every turn.
- `select on final-call` runs the arm of the stage it is in. A word that is no stage is refused. No arm runs before it starts or after it expires.
- `phrase <name>` or `nothing` alone under a stage is refused. Today it is printed as words, or lost (fault 80). The error says that a stage holds its text, and that a stage with nothing to say has no line under it.

**When it ends.** Start `final-call` on turn 10:

| Turn | 10 | 11 to 13 | 14 to 15 | 16 | 17 |
|---|---|---|---|---|---|
| Now, and with choice a | started | `waiting` | `ten-minutes`, text on 14 | `last-call`, text | expires |

That is the timing of 4.5.0, and ADR-423 was shown to David as "the same, turn for turn". The last stage's text still comes a turn before the timer expires, because that stage lasts a turn. Words for the moment it ends go under `when final-call expires`. That is the answer to fault 168, and the guide will say so.

**A restarted timer** has no stage today until the next turn, so a timer that restarts itself has one turn in each round when no name is true (fault 167). Question 1 is about this.

## Values in a text (17)

- `{minute}` is the story's counter. `{the purse's pence}` is a thing's counter or field. `{winds-needed}`, in a trait's own texts, is the field or counter of whatever carries the trait.
- A number prints as digits. `{number:the purse's pence words}` prints it in words. A thing prints with its article, and a word prints as it is.
- The value is read when the turn's text is printed, after everything the clause changed. `with` works the same way today.
- A passed value prints by its name alone: `phrase the-time with hours = hour and minutes = minute`, and `{hours}` in the text. Today `{hours}` is refused. `{the first}`, `{bare first}` and `{number:first}` still work.
- A second `with` is refused, and the error shows the line with `and`.
- `refuse <phrase> with …` works. Today the act stops and nothing is printed (fault 275).
- `{number:…}` of a word is refused where the compiler can tell, and otherwise prints the word. Today it prints nothing (fault 278).

**What one word in braces means**, in this order: a value passed to the phrase; in a trait's text, the trait's own field or counter; the story's counter; a phrase, in a description; and the verb forms of 4.5.0, `{open}`. A word that is both a counter and a phrase is refused. A word that is none of them is refused as now, with the nearest names.

If a text needs a passed value, every line that says it must pass one. A line that does not is refused.

**Of issue 1069**, this phase mends two cases: a trait's counter read through `its`, and a field that no `data` block declares, which becomes a compile error everywhere. Setting a counter through `its` and the field read inside `define condition` stay with the issue.

## A thing's own words (18)

- Any `phrase <name>` in a thing's block may take a `while`, with one block for each situation: `description`, `present`, `entered`, `exited`, `disappeared`, and the thing's words for a trait's line.
- Two or more blocks with one name each have a `while`, the last too. They are read from the top, and the first that holds is used. `detail` stays as it is: every one that holds is printed.
- A description written as a plain paragraph stands alone. Beside a `phrase description while`, it is refused.
- `first time` still gives the text of the first visit.
- When none holds:
  - a description or a presence line is what the platform prints for a thing that has none;
  - `phrase <name>` says the story's own phrase of that name, and says nothing if there is none;
  - `refuse <name>` still refuses, by the same rule.
- `room name` follows the rule too. Today its last block may have no `while`. When none holds, the heading is the room's own name.

## Where each thing is kept

| Place | Now | Phase 9 |
|---|---|---|
| A timer's record in the world | phase, stage, turn it started | also the turns left in the stage. Save, restore and undo carry it, because it is in the world |
| The compiled timer | a list of stage names | names, each with its length |
| The compiled text | the text as written | the same text, and a list of the values it names. Chord Ava goes on showing what the author wrote |
| A thing's own words | one text for a name | a list in order, each with its condition |

A save whose stage is no longer in the story is reported, as now. If a stage got shorter, the turns left are cut to its new length.

## What moves in the stories

Counted 2027-01-02 by pattern, not by the compiler, in the 364 tracked story files of `stories/`, `branch-stories/`, `test-stories/` and `capability-stories/` outside the Secret Letter:

- 15 lines in 9 files have a second `with`. The script changes it to `and`.
- 57 timers have 280 stages, 83 of them with text. None has to change. The script does not join empty stages.
- 58 lines in 27 files `restart` a timer. None changes as written. Question 1 decides whether they play differently.
- No story has a counter with the name of one of its phrases or markers.
- No file has both a `room name while` and a `room name` without one.

## Packages

- **chord**: the forms, the errors, and the overlap check, which must know that two stages of one timer never both hold.
- **story-loader**: the timer's count, the values, and the choice of a text.
- **world-index, branch-tester**: only if the compiler shows that one of them reads the old list of stages.
- **stdlib**: one addition, if David agrees (question 2).

## Questions

**1. When does a timer's first stage begin?**

- **a.** It has its first stage by name from the moment it is started or restarted. Its turns are counted from the next turn, and its text is said then. Every story plays at the same speed as today. In a timer that restarts itself, the first stage holds for one turn more than it says: the turn of the restart.
- **b.** The turn it is started on is the first turn of its first stage, and the text is said on that turn. Every stage then lasts exactly what it says, in a loop too. Every timer runs out one turn sooner than today, so the 57 timers and the test cards that count turns have to be looked at again.

Recommended: **a**. It closes the nameless turn, and it keeps "the same, turn for turn", which is what ADR-423 says of this change.

**2. May a description name a value?** A text said by `phrase` needs only chord and story-loader. A description is filled in by `stdlib`, which today takes fixed text there (`packages/stdlib/src/actions/standard/looking/snippet-resolver.ts`).

- **a.** Yes. `stdlib` gets one small addition beside the one it has for a description's conditions (`snippet-gate-registry.ts`), and story-loader uses it.
- **b.** Not in this phase. A value in a description is refused, with an error that says to put it in a phrase.

Recommended: **a**. The ruling says a text names a value "anywhere", and a description is the text authors write most.
