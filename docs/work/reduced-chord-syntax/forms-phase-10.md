# Places: the forms and how they work (Phase 10)

**Answered**: David, 2027-01-02, "b": build it, and leave `packages/character` as it is. Issue 1114 holds what that leaves.

Made 2027-01-02, session 8d12fd, before any code. Nothing here was compiled or played. What is said about the code now was read, not run, except where the census or the examination is named. Changes 19, 20, 21 and 22 of ADR-423, and issues 1022 and 1079.

The question put to David is at the end.

## The story

These are additions to `tram-yard`, which already has the five rooms.

```chord
create the Riverside
  a region

create the Rails
  a region

create the Near Bank
  a room
  in the Riverside
  north to the Yard
  in to the Ferry while the flat ferry is at the Near Bank

create the Far Bank
  a room
  in the Riverside
  in to the Ferry while the flat ferry is at the Far Bank

create the Ferry
  a room
  out to the Near Bank while the flat ferry is at the Near Bank
  out to the Far Bank through the iron gate while the flat ferry is at the Far Bank

create the Yard
  a room
  in the Rails
  south to the Near Bank
  north to the Gate

create the Gate
  a room
  in the Rails
  south to the Yard

create a sky
  a thing, singular, scenery
  in the Riverside and the Rails and the Ferry

  Low cloud, and a smell of rain.

create a works tram
  a vehicle, singular
  in the Yard
  movement: line
  carries: in
  drive: state
  stops: the Yard, the Gate
  direction: both

  position
    when the points are set-north: the Gate
    when the points are set-south: the Yard

create some points
  a thing, plural, scenery
  in the Yard
  states: unset, set-north, set-south

create the number nine
  a vehicle, singular
  in the Yard
  movement: line
  carries: in
  drive: control
  stops: the Yard, the Gate
  direction: both

  when the number nine arrives at the Gate while the night is late
    phrase nine-goes-dark

  when the number nine arrives at the Gate while the night is not late
    phrase nine-halts
```

The flat ferry, the iron gate, the night and the phrases are left out here.

## A vehicle's position (19)

- A `position` block has only `when <condition>: <stop>` rows. They are read from the top, and the first that holds says where the vehicle is.
- When none holds, the vehicle stays where it is. While the points are `unset`, the works tram does not move.
- `otherwise:` is refused. The error says to write the situation out as a row of its own.
- A row's condition is written in full. Two rows may hold at once, and the first is used. The compiler does not complain.

The machine already leaves a vehicle alone when it gets no answer (`stepStateLine` in `packages/world-model/src/traits/vehicle/vehicleBehavior.ts`). So this needs chord and story-loader only.

## One direction, two places (20)

- Several lines in one direction are allowed when each has its own `while`. They are read from the top, and the first that holds is the way.
- When none holds there is no way, as for one line with a `while` today.
- Two lines where either has no `while` are refused, as now.
- Each line keeps what it says: its door, `admits`, `audible` and `one-way`. One may go through a door and the other not.
- **The way back.** Each line makes its own way back from the room it names, with the same condition. A line written in that room takes its place, as now.
- `through the iron gate while …` is read (issue 1022). Today `while` is taken for a word of the door's name.
- Passages follow the same rule: two that share a word each need a `while`.
- `to outside`, from a room aboard a vehicle, stays one line for each direction.

**How it is built, and why not as the census said.** The census proposed a computed exit (ADR-295) with a list of rooms. A computed exit holds one door for the whole direction and one answer on what it admits, so world-model would have to grow for both. The choice is smaller and covers everything a line can say: the story tells the platform which line is the way now, and `TraversalBehavior`, the one home of that question, asks it. Door, `admits` and `audible` then come from the chosen line with no further change. It works as `exit.hidden` does today (ADR-378 D3): an answer worked out when it is asked for, and nothing saved.

**Who else reads exits.** `packages/world-model/tests/unit/world/traversal-readers.test.ts` lists the files that read a room's exits without asking that home. Those that matter here would see only the first line:

| Reader | What would go wrong | Package |
|---|---|---|
| A wandering person | takes the first line's way, whatever holds | stdlib |
| Whether a room has any way out | may say no when there is one | stdlib |
| `a random adjacent room` | never picks the second room | story-loader |
| The path finder | finds no path by the second line | world-model |
| A character with `seek` | cannot plan a way by the second line | character |

Each asks the home instead. That also stops them using an exit whose `while` does not hold, which by the code they do today.

**The map.** The world index already makes one edge for each line, with its condition. I have not checked how Chord Ava draws two edges that leave in one direction. If it draws them wrongly I will file an issue, not change Chord Ava in this phase.

## Scenery in several regions (21)

- The list on a piece of scenery may name regions, rooms, or both: `in the Riverside and the Rails and the Ferry`.
- A region stands for the rooms it holds. A room named twice counts once.
- The thing is present in each of them and never listed, as now.
- It is for scenery only, and only with `in`, as now. A region with no rooms keeps its own error.

The compiler writes the list out as rooms, so nothing else changes.

## When a vehicle arrives (22)

- `when <vehicle> arrives at <place>` may take a `while`. It stands in the vehicle's block or the place's, and always names both. Anywhere else it is refused.
- The place is a room. A vehicle's own aboard rooms, a region and a thing are refused.
- It runs once for each arrival, on that turn, after the platform's own line. The `while` is asked after the vehicle has moved.
- Two in one block for the same vehicle and place each need a `while`, and the first that holds runs. If both blocks have one, the vehicle's runs first and then the place's.
- Where the vehicle starts the game is not an arrival. A `move` to the place it is already in is not one either.

**What counts as an arrival.** From the census, played in Phase 1:

| How the vehicle moves | Arrival recorded now | `when <vehicle> moves` runs now | Phase 10 |
|---|---|---|---|
| By itself, after `start` or `send`, or by its `position` | yes | no | both |
| The player drives it | no | no | both |
| `move the tram to …` | no | yes | both |

- The two new records print nothing. A driver still reads the room's description and no "The tram arrives" line, and the clause's text comes after it.
- `when <vehicle> moves` then runs once for each of the three (issue 1079). `on arrival:` in an `initiative` stays with that issue.
- R33 also mentions a room's `after the player entering` when the player rides in. By the code it works for a vehicle that moves by itself. I will play it for all three, and mend it only if it is in the files this phase already changes.

## What moves in the stories

Counted 2027-01-02 by pattern, in the tracked story files outside the Secret Letter:

- 2 `position` blocks have an `otherwise` row: the bucket in `stories/vehicles` and the diving bell in the capability story `e072`. Claude rewrites both by hand, as `when the bucket does not hold the water: the Well Bottom` and `when the winch is not aft: the Fore Hatch`. Neither is David's.
- 11 exits in 9 files have a `while`. None shares its direction, so none changes.
- 18 lines say `when … moves`. By pattern none of them names a vehicle, so none begins to run.
- 5 `on every turn while <vehicle> is at …` lines stand in UPPS and Wumpus. They still work and are left. Wumpus is David's.

## Packages

- **chord**: the four forms, their errors, and the overlap checks.
- **story-loader**: the rows, the choice of a way, and the arrival clauses.
- **world-model**: `TraversalBehavior` asks which line is the way, and the path finder asks it.
- **stdlib**: the arrival record when the player drives, and the two readers above.
- **world-index**: only if it refuses or misreads two lines in one direction.
- **character**: one reader, if David agrees.

## Question

**May `packages/character` be changed for the last row of that table?** The plan's list for this phase does not name it.

- **a.** Yes. A character who seeks somebody plans a way by whichever line holds now, and no longer by an exit that is hidden.
- **b.** No. It is filed as an issue. Until it is mended, a character cannot find a way that only the second line gives, and stands still or goes another way round.

Recommended: **a**. It is one place, and without it an author who writes two exits gets a character who ignores one of them.
