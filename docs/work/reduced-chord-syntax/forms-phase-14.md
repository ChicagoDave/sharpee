# The world and its people change a feeling: the forms and how they work (Phase 14)

**Answered**: David, 2027-01-02, "a": 1a, `after seeing` works in the block of the character being played.

**The go**: David, 2027-01-02, "go, build Phase 14": engine, stdlib, world-model, character, chord and story-loader, with the rules marked *my drafting* as written.

Made 2027-01-02, session eee1d1, before any code. The story below was not compiled or played. What is said about the code now was read. These are the three forms of ADR-423 D12. Where a rule below is marked *my drafting*, neither the ADR nor an earlier ruling says it.

## The story

```chord
create the kitchen lamp
  a thing, singular, light-source, switchable
  in the Kitchen

create Bram
  a person
  in the Kitchen
  mood calm
  likes Tansy
  trusts the player
  is wary of Hale while the kitchen lamp is not lit

  after seeing anyone taking the silver spoon
    make Bram stop trusting the one who acts
    phrase bram-frowns

  after seeing Tansy giving anything to the player
    make Bram trust Tansy

create Hale
  a person
  in the Kitchen
  states: unarmed, armed

  influence menace, passive, room while Hale is armed
    makes them dislike Hale
    phrase bram-stiffens on witnessed
```

## A feeling with a `while`

- The person has the feeling whenever the condition holds. It is worked out each time something asks, so it is never a turn behind. Light the lamp, and the next line of the same clause already finds Bram not wary.
- It takes a strength, as a plain feeling line does.
- One block may have the same feeling toward one target in a plain line and in lines with a `while`, such as `likes Tansy` and `strongly likes Tansy while Tansy is singing`. The stronger counts. *My drafting.*
- `is neutral toward Hale while …` is refused. Neutral is no feeling at all, so the line would give nothing. *My drafting.*
- Two feelings whose conditions ask about each other are refused, because neither could be worked out. *My drafting.*
- It begins and ends without a word, and the Tests tab lists no change for it. A pin on `Bram is wary of Hale` tests it. *My drafting.*

## `after seeing <person> <act>`

**What it answers**

- An act that succeeded, by the person named, or by whoever does it with `anyone`. A refused act is not seen.
- The acts are the platform's and the story's own, in a list if wanted: `after seeing anyone taking, dropping the silver spoon`. The things are written as in any other clause.
- It never answers the person's own act.
- `move Tansy to the Pantry` is not an act, so nobody sees it this way.
- TAKE THE SPOON FROM THE DRAWER counts as `taking` and as `removing`, as it does for the spoon's own clauses. *My drafting.*
- Someone walking out or in is `going`. Those in the room they leave and those in the room they reach can both see it. *My drafting.*

**Who sees it**

- The `PerceptionService` decides, as it does for everything else. The person has to see who acts. In the dark, from another room, or when whoever acts is hidden, the clause does not run.
- A person who is dead or unconscious sees nothing.

**When it runs**

| Who acts, and how | Bram's clause runs |
|---|---|
| The player, by a command | That turn, after the command |
| Somebody, by a line in the player's command or in `on every turn` | That turn |
| Somebody, on their own turn, such as by a goal | The next turn |

It runs before the rest of Bram's turn, so his goals and the influences on him already see what it changed. *My drafting.*

**What may be written**

- `while`, `once`, and any statement. `while` is asked when the clause runs, not when the act was done.
- `the one who acts` is a name in the `while` and in the body, also when the clause names a person.
- It stands in a person's block. In a trait, or in the block of a thing or a room, it is refused. `after hearing <phrase>` has the same limit. *My drafting.*
- `on seeing` is refused, because the act is already done. `seeing` cannot be the name of a story's action.
- Two clauses that can fit one act each have a `while`. `anyone taking the silver spoon` and `Tansy taking anything` are such a pair.

**What the person says**

- `phrase bram-frowns` prints, as in any clause. The player reads it only if they can perceive Bram.
- `Bram asks what-was-that` waits for the step that decides who speaks (ADR-421), as a goal's line does. So Bram does not talk over somebody, and can be interrupted.

## `makes them <feeling> <target>`

- Everybody the influence is on has the feeling, for as long as it is on them. One who resists does not.
- It may have a strength: `makes them strongly dislike Hale`.
- It can stand beside `makes mood` and `clouds focus`, and there may be several.
- An influence is put on people once a turn, after the command. Arm Hale, and Bram dislikes him from the end of that turn.
- A person with no line about their inner life has no feelings, so it gives them none.
- Nobody gets a feeling toward themselves. `makes them dislike Tansy` passes over Tansy. *My drafting.*
- `makes them neutral toward Hale` is refused, as above. *My drafting.*

## How a feeling keeps its source

This is the second thing the plan says you are to see.

| Where it comes from | Where it is kept | What ends it |
|---|---|---|
| A plain line, or `make` | The record Phase 12 made | `make … stop` |
| A line with a `while` | Nowhere. The condition is asked | The condition |
| An influence | With the record of the influence on that person | The influence |

- **One place answers.** A new `FeelingBehavior` in world-model puts the three together and gives the stronger of two like feelings. Every reader asks it: conditions, `spreads … to trusted` and `to allied`, and the love force. A test fails when another file reads the raw record, as there is one for memory.
- `make Bram stop being wary of Hale` ends only what a plain line or a `make` gave. With the lamp out, he is still wary.
- `make Bram neutral toward Hale` does the same for all of them. So `Bram is neutral toward Hale` may still be false afterward.
- Save and undo need nothing new for the second row. The other two are saved already.

## How everybody who can see gets a perception queue

This is the first.

- **Today** only somebody who takes turns has a queue, and the loader makes a person take turns when they have a line about their inner life. A person with nothing but an `after seeing` clause would have none.
- **After**, the clause counts for that too. The person takes turns and has a queue. They get no inner life from it: with no such line, `make Bram trust Tansy` is still a compile error.
- **The player's character** never has a queue today. It gets one (1a), so a clause in the played character's block runs like anybody's.

**How an act is known from its event.** Today an event does not say which act made it. Taking and removing both record `if.event.taken`, putting and inserting both record `if.event.put_in`, and a story's own action records only what it prints. So the engine will record one more event for each act that succeeds: who acted, where, which act, and on what. It has no message and prints nothing. It is put to everybody by the one perception service, like the rest.

It is recorded only in a story that has an `after seeing` clause, or a TypeScript story that asks for it. Action sounds work that way now. *My drafting.* So every other story, Dungeo included, records exactly what it does today.

No turn stage is added.

## What moves in the stories

Searched 2027-01-02 by pattern in `stories/`, `capability-stories/`, `test-stories/` and `branch-stories/`. None has a clause or an action called `seeing`, a feeling line with a `while`, or `makes them`. All three forms are additions, so I expect no line of any story to move. The Dungeo chain and the suites will show it.

`test-stories/kitchen/` gains D12's story, and the cards the plan names.

## Packages

- **engine**: records the act, and gives the player's character a queue.
- **stdlib**: says which act was done and on what, for the platform's actions.
- **world-model**: `FeelingBehavior`, and the influence record gains its feelings.
- **character**: the readers, the influences, and the line that waits to be said.
- **chord**: the forms, the errors, and what the Tests tab works from.
- **story-loader**: runs the clauses, answers the conditions, records the act for a story's own actions, and has such a person take turns.

## Question

**1. Does `after seeing` work in the block of the character being played?** Say Alex is the player, and the story has this:

```chord
create Alex
  a person
  playable
  in the Kitchen
  mood calm

  after seeing Tansy taking the silver spoon
    make Alex dislike Tansy
    phrase alex-notices
```

- **a.** Yes. It runs by the same rules and at the same times as anybody's. The engine keeps a queue for the player's character too.
- **b.** No. It waits while Alex is played, as Alex's goals do, and works again when the player becomes somebody else.

Recommended: **a**. `after hearing` already works in the player's block, and this is its partner. The cost is small, because the engine already works out what the player perceives of every event. It does not by itself fix issue 1122, that a played character learns nothing from an act they see.
