# Batch A review, 2026-12-29

Nineteen stories, e001 to e021 without the two pilot stories. `check-story.mjs --batch a`: 19 passing, 0 failures. Each was written by one agent and read by another. The counts are in `tallies/batch-a.md`.

## How many findings are new?

757 problems were logged. 83 repeat a failure on the confirmed list (K1 to K18), and 674 do not.

Many of the 674 are one fault met in several stories. The main session grouped the 276 silent failures and platform defects among them by hand. They come to **119 distinct faults, 53 of them met in two stories or more**. The other 398 (cannot be said, misleading messages, awkward, two ways) are not grouped yet.

New faults come more slowly as the batch goes on:

| Stories, in catalogue order | Faults met for the first time | For each story |
|---|---|---|
| e001 to e003 | 43 | 14.3 |
| e004 to e011 (seven stories) | 40 | 5.7 |
| e012 to e021 (nine stories) | 36 | 4.0 |

Three limits on that count. The grouping is one person's judgement. "New" means not on the confirmed list, so some may be pilot findings that were never confirmed. None has been matched to the open issues yet, which is Phase 9's work.

## Met most often

| Stories | Fault |
|---|---|
| 10 | a second TALK TO, or TALK TO after ASK, gets "doesn't respond" |
| 10 | personality words, temperament, principles, `feels` and `knows` can be taken out and the played text does not change. The guide says these words do not make behaviour by themselves; the compiler says nothing |
| 9 | `sharpee test`'s generated rule tests fail through their own setup |
| 6 | a room, or a trait on a room, never hears a story's own verb, or `entering` |
| 6 | a line spoken beside a move is lost, or told in the wrong room |
| 6 | `readable` without a text compiles, and READ says nothing useful |

## Reproduced by the main session

Twenty-one, now K19 to K39 in `confirmed-failures.md`. The stories that show them are in `synthesis/checks/`. The ones that do most harm to a player:

- K19: one UNDO, and a `settable` thing can never be set again.
- K20: WEAR takes a thing that refuses to be taken. READ, EAT and SHOW do the same in the writers' stories.
- K21: a second TALK TO says the person does not respond.
- K22: a conversation opens although its `opens when` is false.

A pattern runs through K22 and K27 to K31: the compiler accepts words, drops them, and says nothing.

## Platform defects that need a look, reported by writers and not reproduced here

- A person's goal, or a follower, still speaks after the ending has printed (e011 F3, e017 F41).
- An illegal `change` on a forward-only list prints a rule failure to the player in the middle of play (e011 F32).
- `him` and `her` never resolve (e002 F19, e012 F16).
- The platform's line for walking in the dark mentions a grue (e009, e011, e019, e020).
- The player is listed among the things in a vehicle or on a supporter (e020 F7, e021 F30).
- TAKE ALL takes the cell out of a lit lamp in the player's hands (e020 F19).

## What it cost

| | Tools | Tokens | Minutes |
|---|---|---|---|
| Writer, mean | 53 | 300k | 15.2 |
| Reader, mean | 31 | 214k | 5.0 |

About 9.8 million tokens for the batch. Ten writers at once ran without trouble, and the slowest took 19.8 minutes, against 20.5 in the pilot.

## What was wrong with the method

- One writer left an empty file, `x`, at the repository root.
- A real person's name got into one line of e002. The reader caught it and the main session took it out.
- `write-tree.mjs` keeps no claims, and `=` lines are particular about names. The writer's brief says so now.
- Most first attempts are still written up after compiling.
- Several finished stories can be made unwinnable by one ordinary mistake. They are left as they are, and the reader reports name them.

## Proposed

Do not start Batch B yet. Fix the confirmed failures that do most harm first. The next 76 stories would cost about 39 million tokens at this rate, and much of that would go on meeting the same faults again. After the fixes, Batch B would show whether they hold.
