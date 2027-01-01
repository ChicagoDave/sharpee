# States and time

How a thing changes and how time passes. Written in Phase 13, 2026-12-29, for Chord 4.5.0, by David's rules: every feature stays (R10), and a form is judged by whether it is friendly to the author, then clear, then tight (R18). "What it does in play" is quoted from two probes under [`../probes/`](../probes/).

## In short

The area has 12 forms. 9 are kept, and 3 change by David's rulings (R21 to R24). No feature is dropped.

**What works.**
- `define sequence`: `3 turns later`, `when the kettle becomes hot`.
- A timer whose turns each have something to say.
- A machine moved by what the player's hands do, by a timer, or by a condition.
- Chapters, for the few stories that have them.

**What an author means and does not get.**
- Two facts about one person. Eleven stories. Two `states:` lines compile, and one wipes out the other.
- A long wait. Fifteen stories made up names for turns that say nothing.
- To ask a machine what state it is in. Thirteen stories.
- A state that means "not yet". Twelve stories were refused the word they wrote for it.

**What is missing.**
- Whether a thing has got as far as a state, or past it.
- A step that comes round again.
- Time moved on by more than one turn (`e010-F8`, `e023-F6`).

## One scene, before and after

Before, in Chord 4.5.0. It compiles, and Rook has one list of four states.

```chord
create Rook
  a person, proper
  in the Yard
  states, reversible: easy, angry
  states, reversible: unsure, convinced

  Rook keeps the gate.

define timer final-call
  three
    "Three minutes."
  two
  one
end timer
```

After, as David ruled. Not built. Rook has two facts, and the timer has one stage.

```chord
create Rook
  a person
  in the Yard
  temper states, reversible: easy, angry
  belief states, reversible: unsure, convinced

  Rook keeps the gate.

define timer final-call
  last-call for 3 turns
    "Three minutes."
end timer
```

## The forms

### `states` — States of a thing
- What it is for: to say what a thing may be, and to have it be one of them.
- What the guide promises: `website/src/app/chord/guide/world/states/content.mdx:2` reads `` a `states:` line. The owner starts in the first state listed. States are ``
- What it does in play: `probes/st-states` prints `The lamp is green.` A thing with two `states:` lines has one list: Rook is `easy` at the start and not `unsure`, and once he is `convinced` he is neither `easy` nor `angry` (K1).
- Where it is used: 43 corpus stories, 394 lines; 14 repository stories, 133 lines.
- Friction: e002-F37 (read-well), e002-F42 (said-awkwardly), e003-F44 (said-awkwardly), e004-F38 (said-awkwardly), e004-F45 (diagnostic-misled), e006-F5 (said-awkwardly), e006-F36 (said-awkwardly), e006-F38 (said-awkwardly), e007-F1 (wrong-silently), e007-F37 (cannot-be-said), e008-F40 (said-awkwardly), e009-F9 (said-awkwardly), e009-F35 (said-awkwardly), e010-F34 (two-ways), e011-F32 (platform-defect), e011-F45 (diagnostic-misled), e012-F12 (said-awkwardly), e012-F31 (read-well), e013-F27 (diagnostic-misled), e014-F40 (diagnostic-misled), e015-F3 (said-awkwardly), e015-F29 (said-awkwardly), e015-F57 (said-awkwardly), e016-F11 (said-awkwardly), e017-F3 (said-awkwardly), e018-F19 (cannot-be-said), e019-F28 (read-well), e020-F9 (said-awkwardly), e022-F1 (wrong-silently), e022-F8 (cannot-be-said), e024-F13 (diagnostic-misled), e024-F27 (said-awkwardly), e024-F42 (said-awkwardly), e025-F33 (wrong-silently), e026-F44 (two-ways), e026-F45 (wrong-silently), e027-F29 (read-well), e027-F38 (said-awkwardly), e027-F45 (said-awkwardly), e028-F30 (read-well), e028-F45 (said-awkwardly), e029-F20 (said-awkwardly), e030-F4 (said-awkwardly), e030-F28 (said-awkwardly), e034-F7 (read-well), e035-F31 (read-well), e036-F2 (said-awkwardly), e036-F39 (said-awkwardly), e037-F21 (read-well), e037-F37 (said-awkwardly), e038-F3 (diagnostic-misled), e038-F27 (read-well), e039-F6 (said-awkwardly), e040-F29 (said-awkwardly), e041-F4 (wrong-silently), e041-F29 (said-awkwardly), e041-F38 (said-awkwardly), e042-F4 (said-awkwardly), e042-F35 (diagnostic-misled), e044-F1 (wrong-silently), e044-F10 (said-awkwardly), e044-F51 (said-awkwardly) Asking whether a thing has got as far as a state is missing (`e006-F36`, `e027-F38`).
- What else says the same: `counters`, used as a second state; `machine`.
- Verdict: reword. David ruled on 2026-12-29 (R21): each `states` line is a fact of its own, and with two or more each is named, `temper states: easy, angry`. The name is how it is asked about, changed and selected on. Today two lines compile into one list, and one fact wipes out the other. Eleven stories met it. And (R24): what a state is called is the author's choice, so a word and its opposite are no longer refused. Twelve stories had to find another word.
- Ledger rows: L132, L135.

### `reversible` — States that go back
- What it is for: to let a thing go back to an earlier state.
- What the guide promises: the page says that without it a change back is an error when the story loads.
- What it does in play: a change back that only play can reach stops the turn with a failed rule (`e002-F42`, `e011-F32`).
- Where it is used: 41 corpus stories, 144 lines; 6 repository stories, 22 lines.
- Friction: e002-F42 (said-awkwardly), e011-F32 (platform-defect), e026-F45 (wrong-silently), e027-F29 (read-well)
- What else says the same: nothing.
- Verdict: keep. Left to mend: that failure is told to the player.
- Ledger rows: L133.

### `story-states` — States of the whole story
- What it is for: to give the whole story a state.
- What the guide promises: the page says the story may have a `states:` line.
- What it does in play: `probes/st-states` prints `It is stormy.`
- Where it is used: 34 corpus stories, 62 lines; 8 repository stories, 11 lines.
- Friction: e015-F29 (said-awkwardly), e025-F33 (wrong-silently)
- What else says the same: `chapters`, which also have a title the reader sees.
- Verdict: keep. R21 would hold for the story too: the weather and the voyage in `e025-F33`.
- Ledger rows: L134.

### `counters` — Counters
- What it is for: to keep a number.
- What the guide promises: no guide page is about it.
- What it does in play: `probes/st-states` prints `Rook is as cross as he gets.` It is kept inside the limits its line gives.
- Where it is used: 31 corpus stories, 325 lines; 6 repository stories, 45 lines.
- Friction: e003-F1 (said-awkwardly), e004-F12 (cannot-be-said), e015-F57 (said-awkwardly), e023-F16 (diagnostic-misled), e024-F29 (read-well), e033-F18 (diagnostic-misled), e039-F5 (cannot-be-said), e040-F5 (wrong-silently), e044-F3 (said-awkwardly), e044-F30 (wrong-silently)
- What else says the same: nothing.
- Verdict: keep. Left to mend: no page teaches it, `its <counter>` in a trait can be raised and not read (`e044-F30`), and in its owner's own block it still wants the owner's name (`e033-F18`).
- Ledger rows: L137.

### `timer` — Timers
- What it is for: to have something happen after some turns, and to name the turns on the way.
- What the guide promises: `website/src/app/chord/guide/flow/timers/content.mdx:2` reads `name the turns, the timer steps through them one per turn once started,`
- What it does in play: `probes/st-time` prints `The kettle mutters.` on its second turn, and then `probes/st-time` prints `The kettle boils.`
- Where it is used: 22 corpus stories, 44 lines; 3 repository stories, 34 lines.
- Friction: e001-F11 (said-awkwardly), e001-F29 (read-well), e002-F34 (read-well), e002-F43 (said-awkwardly), e003-F10 (said-awkwardly), e004-F1 (wrong-silently), e004-F3 (wrong-silently), e004-F43 (two-ways), e005-F13 (wrong-silently), e005-F42 (said-awkwardly), e006-F37 (said-awkwardly), e010-F8 (said-awkwardly), e012-F4 (said-awkwardly), e018-F18 (said-awkwardly), e021-F13 (said-awkwardly), e021-F14 (two-ways), e023-F6 (said-awkwardly), e027-F2 (wrong-silently), e027-F21 (said-awkwardly), e027-F28 (read-well), e030-F32 (said-awkwardly), e030-F36 (wrong-silently), e030-F38 (wrong-silently), e031-F4 (said-awkwardly), e032-F3 (said-awkwardly), e032-F5 (wrong-silently), e032-F6 (wrong-silently), e032-F38 (wrong-silently), e033-F2 (cannot-be-said), e033-F38 (read-well), e033-F42 (wrong-silently), e037-F9 (said-awkwardly), e039-F9 (said-awkwardly), e040-F24 (read-well), e040-F32 (said-awkwardly), e041-F28 (read-well), e041-F35 (said-awkwardly), e042-F19 (said-awkwardly), e044-F38 (read-well), e044-F42 (wrong-silently) Left to mend: K7, K36 and K55.
- What else says the same: `sequence`, which counts in numbers and cannot be stopped.
- Verdict: reword. David ruled on 2026-12-29 (R22): a name is a stage, and says how long it lasts, `first-call for 5 turns`. A name with no `for` is one turn, as now. He called the list of turns bad design. Of the 238 turns the corpus names, 73 have a line to say. Where each turn does have one it reads well (seven entries). This changes ADR-325 D3.
- Ledger rows: L139.

### `timer-asks` — Asking about a timer
- What it is for: to ask which turn a timer is on, or whether it is over.
- What the guide promises: `website/src/app/chord/guide/flow/timers/content.mdx:64` reads `` `is` reads the named turn and `has` reads the lifecycle; the two do not ``
- What it does in play: `probes/st-time` prints `The kettle has finished.` `has started` stays true after it is over.
- Where it is used: 5 corpus stories, 16 lines; 1 repository stories, 27 lines.
- Friction: e040-F32 (said-awkwardly)
- What else says the same: nothing.
- Verdict: keep. Missing: a word for "is running" (`e040-F32`).
- Ledger rows: L139.

### `timer-expires` — Reacting when a timer runs out
- What it is for: to have something happen when a timer runs out.
- What the guide promises: `website/src/app/chord/guide/flow/timers/content.mdx:79` reads `Expiry gets a clause head on the owner, parallel to`
- What it does in play: `probes/st-time` prints `The kettle boils.`
- Where it is used: 21 corpus stories, 36 lines; 2 repository stories, 36 lines.
- Friction: e006-F32 (wrong-silently), e030-F36 (wrong-silently), e032-F4 (wrong-silently)
- What else says the same: nothing.
- Verdict: keep.
- Ledger rows: L139.

### `when-moves` — Reacting when someone moves
- What it is for: to have something happen when a person or a thing changes place.
- What the guide promises: no guide page shows it whole.
- What it does in play: `probes/st-states` prints `Rook is on the move.`
- Where it is used: 14 corpus stories, 18 lines; 1 repository stories, 30 lines.
- Friction: none that names it.
- What else says the same: `after going`, for a person's own walking.
- Verdict: keep. Left to mend: it is on no page of its own.
- Ledger rows: L140.

### `sequence` — A timeline
- What it is for: to have things happen in order, so many turns apart.
- What the guide promises: `website/src/app/chord/guide/flow/sequences/content.mdx:1` reads `` A `define sequence` is a scripted timeline: a named list of steps, each ``
- What it does in play: `probes/st-time` prints `A cock crows.` on turn two and `probes/st-time` prints `A bell rings.` three turns later. `probes/st-time` prints `There is tea.` when the kettle becomes hot.
- Where it is used: 17 corpus stories, 25 lines; 10 repository stories, 13 lines.
- Friction: e003-F9 (wrong-silently), e008-F29 (read-well), e009-F31 (read-well), e009-F41 (two-ways), e010-F8 (said-awkwardly), e012-F31 (read-well), e014-F26 (read-well), e019-F13 (diagnostic-misled), e019-F28 (read-well), e020-F32 (read-well), e021-F14 (two-ways), e038-F28 (read-well), e044-F37 (read-well)
- What else says the same: `timer`.
- Verdict: keep. Eight of its 13 entries read well. It is the plainest way Chord has to say how long. Left to mend: `1 turn later` is refused.
- Ledger rows: L138.

### `machine` — State machines
- What it is for: to have something with steps of its own, moved by what happens.
- What the guide promises: `website/src/app/chord/guide/flow/state-machines/content.mdx:1` reads `` A `define machine` block is a state machine the story owns: named states, ``
- What it does in play: `probes/st-states` prints `The box is busy.`
- Where it is used: 18 corpus stories, 19 lines; 2 repository stories, 2 lines.
- Friction: e006-F3 (wrong-silently), e006-F4 (platform-defect), e006-F5 (said-awkwardly), e007-F29 (read-well), e007-F37 (cannot-be-said), e009-F9 (said-awkwardly), e010-F26 (read-well), e010-F34 (two-ways), e012-F12 (said-awkwardly), e013-F10 (wrong-silently), e018-F19 (cannot-be-said), e018-F20 (read-well), e020-F9 (said-awkwardly), e022-F8 (cannot-be-said), e022-F19 (read-well), e024-F29 (read-well), e027-F28 (read-well), e030-F4 (said-awkwardly), e030-F12 (read-well), e030-F38 (wrong-silently), e039-F6 (said-awkwardly), e039-F27 (read-well), e040-F24 (read-well), e040-F29 (said-awkwardly), e042-F4 (said-awkwardly), e042-F5 (read-well), e044-F8 (wrong-silently), e044-F9 (wrong-silently), e044-F10 (said-awkwardly), e044-F11 (wrong-silently), e044-F49 (wrong-silently) Left to mend: K6, and that it hears no event raised on the story's clock.
- What else says the same: `states` with a clause for each move.
- Verdict: reword. David ruled on 2026-12-29 (R23): a machine is asked what state it is in, by its name, `while the start sequence is flowing`. Thirteen stories copied its state onto a thing because nothing could ask. Ten entries read well.
- Ledger rows: L141.

### `chapters` — Chapters
- What it is for: to name the parts of a story, and say when each begins.
- What the guide promises: `website/src/app/chord/guide/flow/chapters/content.mdx:1` reads `` `use chapters` admits one `define chapters` block: a row per chapter, ``
- What it does in play: Chapter Two begins when the kettle becomes hot.
- Where it is used: 4 corpus stories, 4 lines; 4 repository stories, 4 lines.
- Friction: e002-F37 (read-well), e016-F18 (said-awkwardly)
- What else says the same: `story-states`.
- Verdict: keep. The title and the packet to the page are what a state of the story does not have. Two entries read well, and one could not have its chapters come in another order, which the page explains.
- Ledger rows: L142.

### `chapter-asks` — Asking which chapter it is
- What it is for: to ask which chapter it is.
- What the guide promises: `website/src/app/chord/guide/flow/chapters/content.mdx:71` reads `` readable. `during <name>` is true while that chapter is current, and it ``
- What it does in play: `probes/st-time` prints `This is chapter one.`, `probes/st-time` prints `Chapter two is still to come.` and later `probes/st-time` prints `Chapter one is over.`
- Where it is used: 2 corpus stories, 6 lines; 2 repository stories, 38 lines.
- Friction: none that names it.
- What else says the same: nothing.
- Verdict: keep. Two corpus stories use it.
- Ledger rows: L142.

## Entries that name no form of the area

- **A step that comes round again, and a wait with nothing to say.** `e018-F41` One minute every twelve turns; `e028-F13` A timetable; `e031-F35` A timer whose turns nobody sees.
- **Two facts about one person.** `e037-F18` Ola has two things to remember.
- **One of several things, or the first that fits.** `e007-F15` The first card out of place; `e032-F33` The lantern does not wait for the order; `e035-F43` Three ways to upset a pot.
- **What reads well.** `e026-F39` Chapters that begin when something happens; `e041-F11` You understand once you have seen three things, in any order.
- **The rest.** `e004-F25` Where the finished story and the intent part.

These name a form of another area, and touch this one: `e014-F29` named turns that speak: The hours of the night; `e021-F24` named turns that repeat: A vent that puffs; `e028-F31` named turns with text: The last two minutes before midnight; `e023-F53` something that happens once a condition becomes true: When both have been shown, he lets go; `e031-F6` pass many turns at once: Dozing until twenty past one; `e011-F9` a transition for any thing of a trait: Pull anything out of turn; `e002-F31` two independent facts about one person: One list of states for a person with two sides; `e007-F36` two independent yes-or-no facts about one person: Warm, and comforted, in either order; `e038-F21` two independent facts about one person: Hale's pride and Hale's excuse are two facts; `e012-F32` a transition with a while: What the start button does, notch by notch; `e013-F40` a transition for every other trigger: Any other name is wrong.

## The first survey, checked

| What it said | Now |
|---|---|
| 8 stories met two independent facts about one person | 11, counting the story and a thing as well as a person |
| 9 stories have a state that only means "not yet" | corrected to 12, counting every story that was refused such a word or logged the search for one |
| 13 stories met a machine whose state nothing can read | confirmed |
| 16 stories met a timer of N turns, or one that repeats | 15 by the entries here |
| Reduction 3: machines and chapters go, and a `states` line says what moves it | withdrawn. A machine has steps that begin and end with something, and a chapter has a title. Each is a feature |
| Reduction 4: one clock, and `define timer` goes | withdrawn. A timer that names its turns reads well. What is left of it is the question of the long wait |

## Questions for David

1. **Whether each `states:` line is a fact of its own.** Answered: yes, and named when there are two or more (R21).
2. **How a long wait is written.** Answered: a stage and how long it lasts (R22).
3. **Whether a machine can be asked what state it is in.** Answered: yes (R23).
4. **What a state may be called when it means "not yet".** Answered: the author chooses (R24).
