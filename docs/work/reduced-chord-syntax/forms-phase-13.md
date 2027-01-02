# Goals, influences, losing face, the forms that leave, and a burden: the forms and how they work (Phase 13)

**Answered**: David, 2027-01-02, "a": 1a, one of the six acts may be a step of a goal. Then "go, build Phase 13": the go for character, world-model, chord and story-loader, with the rules marked *my drafting* as written.

Made 2027-01-02, session 07febc, before any code. The story below was not compiled or played. What is said about the code now was read. Changes 32, 33, 34, 36 and 37 of ADR-423. Where a rule below is marked *my drafting*, neither the ADR nor an earlier ruling says it.

`makes them <feeling> <target>` in an influence is Phase 14.

## The story

```chord
create the factor
  a person
  in the Courtyard
  states: biding, grumbling

  goal turn-us-back, high, once
    active when water-half-gone
    seek Zaynab
    say factor-complains to Zaynab
    change the factor to grumbling
    make the factor dislike Zaynab

create Lionel
  a person
  in the Guild Hall

  goal win-priya-over, medium, repeating while not Priya trusts Lionel
    seek Priya
    act lionel-leans
    act lionel-sighs when Priya is wary of Lionel

create the thief
  a person
  in the Cellar

  goal stash-the-loot, high
    active when the thief has the silver spoon
    move the thief to the Treasure Room
    drop the silver spoon

create Vivian
  a person
  in the Guild Hall
  states: accused, cleared

  influence misery, passive, room while Vivian is not cleared
    makes mood sad
    phrase vivian-misery on witnessed
    phrase vivian-brightens on expired

create Ansgar
  a person
  in the Drawing Room
  mood calm

  goal settle-the-debt, high
    active when Ansgar knows the debt
    say ansgar-owns-up to Brite
    Ansgar admits fault

create Brite
  a person
  in the Drawing Room
  mood calm

  phrase detail while Brite knows ansgars-fault:
    "She has not taken her eyes off him since."

define topic Ansgar admits fault as ansgars-fault

create Dunn
  a person, very remorseful
  in the West Aisle
  knows secret, witnessed, certain
  burdened by secret
```

## Goals (32)

**How often it runs**

| Header | It starts |
|---|---|
| `goal x, high` | Each time `active when` becomes true, as now |
| `goal x, high, once` | The same, until it has finished once. Then never again |
| `goal x, high, repeating` | Whenever it is not running and `active when` is true. With no `active when`, always |

- A round that finishes on one turn can start again on the next.
- A run is counted when the goal finishes its last step. So a `once` goal that its `while` stopped partway may still start again. *My drafting.*
- The count is saved and undone with the world.

**`while` on the header**

- The goal runs only while the condition holds. When it stops holding, the goal stops where it is, and prints nothing. A line it had waiting to be said is dropped.
- When the condition holds again, a goal that was stopped starts from its first step. It does not ask `active when` again.
- A goal that has not been stopped starts when its `while` and its `active when` both hold and did not both hold before. So with no `active when`, it starts each time its `while` becomes true. *My drafting.*
- The condition is asked once a turn, when the person takes their turn.

**New steps**

- **`change` and the feeling lines** take no turn. The goal goes straight on to its next step. The factor complains, and is grumbling on that same turn.
- **`move <person> to <room>`** puts them there with no way between, and prints nothing. It is the `move` line that a clause has, so it works for a thing too. It takes the person's turn, as walking does. *My drafting.* `move to <room>` still walks.
- **`when` on a step.** If it is false when the goal reaches the step, the step is passed over and takes no turn. It does not wait: `wait for` does that.
- **`when` on a one-line `say`** is now allowed. A line that has to wait its turn to be said is asked again then, and is dropped if the answer is no. A list under `say to` works as it does now.
- `remove` and `start` in a goal stay the person's own acts: taking clothes off, and switching on. That half of fault 267 is not changed by ADR-423.

**Two things an author will meet**

- A higher goal holds back the lower ones for as long as it runs, as now. A `high, repeating` goal with no `while` therefore holds them back for good.
- `seek the player` is finished once he has arrived, as now. `repeating` is how a person keeps after somebody (fault 83).

## Influences (33)

- While the condition is false, the influence is on nobody, and its effects are gone.
- When it becomes false, `on expired` is said once, however many people it was on. *My drafting.*
- When it becomes true again, the influence is back and `on witnessed` is said again, as when the person walks back in.
- It is asked on the same turn as the command, after it. Clear Vivian, and her misery lifts that turn.
- **Only a `passive` influence gains from this.** Nothing in the platform makes an `active` one happen (issue 777). A `while` on one compiles and has nothing to act on.

When the person leaves the room instead, `on expired` is said once for each person it was on. I read that and did not play it. I would leave it and file an issue.

## Losing face (34)

`<person> backs down`, `shows fear`, `admits fault`, `pleads`, `accepts insult` and `is caught lying`.

- A line in any clause, or a step of a goal, with `when` if wanted. As a step it takes no turn. It works for the player too.
- It prints nothing. Everybody who sees the person knows of it from then on, and can pass it on with `spreads`. In the dark, or from another room, nobody does.
- Somebody with no line about their inner life keeps no knowledge, so they learn nothing.
- To ask about it, the story names it with `define topic`, which 4.5.0 has.
- **When they know**: on the same turn, if the line runs in the player's command or in `on every turn`. If it runs on another person's turn, they know on their next turn, as with everything one person does in front of another.
- **If the story has its own action with the same word**, as `e023` has `pleading`, `Okoro pleads` is the story's action. *My drafting.*
  - In a goal it is written with no name: `plead`. (Found in the build.)
- `is caught lying` does not free the person from keeping up the lie. ADR-318 D9 meant it to, but the line does not say which lie. That stays for the later work on honor.

## The forms that leave (36)

| Form | The error says to write |
|---|---|
| `define profile`, `cognitive-profile` | Nothing takes its place. Use `states` and phrases with a `while` |
| `protects <person>` | A clause in that person's own block: `on the player attacking` with a `while` and a `refuse` |
| `except to protect <person>` | Leave it off. `never` keeps its other `except` |
| `honor before <person>`, `define honor` | Write the act as a line, such as `Ansgar admits fault` |
| `honor` in `temperament` | The forces are fear, desire, duty and love |

All the platform code behind them stays, and so do its tests (Rd9).

## A burden from before the story (37)

- A person `burdened by` anything starts at the bottom of the burdened band, 30 of 100. Two burdens are the same as one. *My drafting.*
- `is burdened` is true from the first turn, and `is clear` is false.
- It then takes fewer lies to break them:

| Person | Lies to reach breaking today | After |
|---|---|---|
| Any other | 5 | 3 |
| `remorseful` | 3 | 2 |
| `untroubled` | 19 | 11 |

- The topic itself does nothing more. Asking about it adds no weight. The guide page on conscience says it does, and is corrected.
- So Dunn lies twice, and breaks on the third asking.

## What moves in the stories

Counted 2027-01-02 by pattern, outside the Secret Letter and the packages' fixtures.

- **Goals**: 132 goals, and no header changes. All of them run as now. 26 influences, none with a `while`.
- **Taken out by the script**: 7 `cognitive-profile` lines and 1 `define profile`, 7 `protects`, 1 `except to protect`, 9 `honor before`, and `honor` in 23 `temperament` lines. They are in The Alderman and the capability stories. None did anything in play.
- **Plays differently**: the people `burdened by` something, about 29 lines. Conditions on the bands are what an author would see. I found them for burdened people in `e056` (Dunn), `e059` (Marrow), `e068` (Tomasi) and The Alderman (Viola). Each breaks sooner. Dunn's first lie, `dunn-lies`, would never be said, because he is never clear.
- No test story has a burden or one of the forms that leave, so I expect none of their lines to move.

## Packages

- **character**: how goals start, stop and count; the new steps; the influence's condition; the six acts; the burden.
- **world-model**: what is saved for a goal gains its count and whether it was stopped.
- **chord**: the forms, the errors, and what a goal's steps can change, which the Tests tab works from.
- **story-loader**: runs `change`, the feelings and `move` for a goal, answers the conditions, and makes the six acts happen.

## Question

**1. May one of the six acts be a step of a goal?** R43 was put to you as a line in a clause, and the target grammar leaves it out of a goal. As first written, the story above had Ansgar own up in his goal, with the line that makes it count in Brite's block, under `after hearing ansgar-owns-up`.

- **a.** Yes. His goal would end like this, and Brite's clause goes. Like `change`, it takes no turn. Brite knows on her next turn.

  ```chord
  goal settle-the-debt, high
    active when Ansgar knows the debt
    say ansgar-owns-up to Brite
    Ansgar admits fault
  ```

- **b.** No. It stays a line in a clause only.

Recommended: **a**. Owning up is something a person sets out to do, and the author writes it where it happens.
