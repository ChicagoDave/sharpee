# Conditions and states: the forms and how they are kept (Phase 8)

**Answered**: David, 2027-01-02, "a": all of it. Two counts below were by pattern and came out otherwise: the script named 66 lines in 43 files, 156 conditions changed to `on` in 21 files, and only the typesetter's roller needed a name by hand. Census section 14 has the results.

Made 2027-01-02, session 5aa1ed, before any code. Nothing here was played. What is said about the code now was read, not run. Changes 11, 12, 13, 14, 16 and 39 of ADR-423.

## The story

```chord
define trait wound-up
  spring states, reversible: slack, tight

  after the player turning it
    change its spring to tight

define machine the start sequence
  role starter is the starter button
  starts idle

  state idle
    when pushing the starter: flowing

  state flowing
    when pushing the starter: idle

create the Counting House
  a room

  A narrow office.

  phrase detail while the start sequence is flowing:
    The presses are running.

create the high shelf
  a supporter, singular
  in the Counting House

  on the player examining while the clerk has not examined the high shelf
    phrase shelf-dusty

create a desk drawer
  a container, singular
  in the Counting House

create a lantern
  a thing, singular
  on the high shelf

create some ledgers
  a thing, plural
  in the Counting House
  states: uncounted, counted

  after the player touching while the ledgers are uncounted
    change the ledgers to counted
    phrase ledgers-counted

create a starter button
  a thing, singular, pushable
  in the Counting House

create the clerk
  a person
  in the Counting House
  comfort states: hungry, fed
  honesty states: silent, confessed

  after the player touching while the clerk's honesty is silent and the clerk is fed
    change the clerk's honesty to confessed
    phrase clerk-confesses

  after the player touching while the clerk is hungry
    change the clerk to fed
    phrase clerk-eats

define condition desk-ready: the lantern is on the high shelf and the clerk does not have the lantern

define phrase shelf-dusty
  Nobody has looked at it for years.

define phrase ledgers-counted
  Forty-one.

define phrase clerk-eats
  The clerk eats.

define phrase clerk-confesses
  "It was me," says the clerk.
```

## The rules

**State groups (13)**
- One `states` line needs no name. Two or more each need one. A trait's line always has one, and a thing's own line needs one beside a trait that has states. The story follows the same rules: `the story's act is second`.
- Each group starts at its own first word, and has its own `reversible`.
- `the clerk is fed` works while one group has the word. When two have it, the bare word is refused and the error shows both full forms.
- `select on the clerk` is refused when there are two groups. `select on the clerk's honesty` is the form.
- Two groups with one name on one thing are refused. So is a group with the name of a counter or a field of that thing.
- A `settable` thing may have one `reversible` group, which is its dial. Two are refused.

**Names of states (14)**: `unmatched, matched` is allowed. `true`, `false`, `yes`, `no`, and the platform's pairs such as `open, closed` stay refused.

**`are` (11)**: for a thing marked `plural`. `is` still works there. `are` for a singular thing is refused.

**`not` (12)**: `has not seen`, `has not examined`, `does not have / hold / wear / know / remember`, `cannot see / reach / hear`, and `do not` for a plural thing. `not` before the whole condition still works.

**Machines (16)**: `the start sequence is flowing`, wherever a condition may stand. A word that is no state of the machine is refused. A `while` on an `on` clause sees the state from before the act.

**`is on` and `is in` (39)**: `on` for a surface, `in` for a room, a region or a container. A vehicle takes the word of its `carries:` line. Each is refused for the other. A thing that is both a surface and a container takes both. Where the place is known only in play (`its location`, a slot), both are read. A coin in a box on the shelf is still `on` the shelf, as it is `in` it today.

## Where a group is kept

| Place | Now | Phase 8 |
|---|---|---|
| The world | one value for a thing, `chord.state.clerk` | an unnamed line keeps that key. A named one has its own: `chord.state.clerk.comfort`, `chord.state.clerk.honesty` |
| The compiled story | one merged list for a thing | a list of groups, each with its name, its words and its `reversible` |
| Claims walk | one set of possible states for a thing, starting from the first word of the merged list | one set for each group, so a rule that changes his comfort is no longer taken to change his honesty. A claim may say `the clerk's honesty is confessed` |
| A proposed lock | one sentence for each thing that changed | one for each group that changed, with the group's name only where the bare word is unclear |
| Tree pins | `clerk is fed` | that, and `clerk's honesty is confessed`. A bare word that two groups have fails the card and names both |
| Derived rule tests | writes any word, even one the thing does not have (issue 1037) | refuses a word the group does not have |
| Save, restore, undo | the value is in the world, so all three carry it | the same for each group |

Two different words of one group can never both hold. Words of two groups can, and the overlap check must not say otherwise.

## Found while reading: undo does not reach a machine

Undo puts back the world only (`packages/engine/src/session/save-restore-service.ts:219`). A machine's state is kept in its plugin (`packages/plugin-state-machine/src/state-machine-runtime.ts:232`). So by the code, PUSH STARTER then UNDO leaves the machine at `flowing`. Until now no condition could ask. With change 16 the room's text would be wrong after an undo.

Proposed: the machine's state is kept in the world, as `chord.machine.<name>`. Undo then carries it, and a pin and a derived rule test can read and set it, since both see only the world. This adds `packages/plugin-state-machine` to the phase.

## What moves in the stories

Counted 2027-01-02 in the 363 tracked story files outside the Secret Letter, by pattern and not by the compiler:

- No block has two `states` lines today.
- 59 trait blocks have a `states` line and need a name. The script would use the trait's own name: `feedable states, reversible: hungry, content`. Conditions that use the bare word do not change. In David's stories that is `feedable`, in the six Family Zoo stories (`familyzoo`, `familyzoo-v13` to `v16`, `friendly-zoo`) and in Fernhill.
- 8 things have a line of their own beside such a trait: 3 in the capability stories `e034` and `e041`, and the roller of `typesetter` in its five copies. Claude names these by hand.
- About 122 conditions in 21 stories say `in` of a surface. The script changes them to `on`.
- About 292 lines put `not` before the whole condition. They still work and are left.

## Left for Phase 12

The plan lists `is not <attitude>` here. Feelings as conditions (`trusts`, `is wary of`) are first built in Phase 12, so `does not trust` and `is not wary of` go with them.
