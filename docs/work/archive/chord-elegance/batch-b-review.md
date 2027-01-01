# Batch B review, 2026-12-29

Nineteen stories, e022 to e042 without the two pilot stories. `check-story.mjs --batch b`: 19 passing, 0 failures. Each was written by one agent and read by another. The counts are in `tallies/batch-b.md`.

## How many findings are new?

703 problems were logged. 93 repeat a failure on the confirmed list (K1 to K39), and 610 do not.

The main session sorted the 222 silent failures and platform defects among the 610 by hand. They come to **135 distinct faults: 58 that Batch A also met, and 77 that it did not**. Eighteen of the 77 were met in two stories or more. The other 388 entries (cannot be said, misleading messages, awkward, two ways) are not grouped. The whole list is in `synthesis/batch-b-grouping.md`.

| Stories, in catalogue order | Faults met for the first time | For each story |
|---|---|---|
| e022 to e026 (four stories) | 24 | 6.0 |
| e027 to e033 (six stories) | 26 | 4.3 |
| e034 to e042 (nine stories) | 27 | 3.0 |

Batch A's last nine stories gave 4.0 each. So new faults are still slowing, but they have not stopped.

Three limits on that count. The grouping is one reader's judgement. "New" means not on the confirmed list and not in a Batch A log; the pilot's logs were not compared. None has been matched to the open issues, which is Phase 9's work.

## Met most often, and not on the confirmed list when the batch ran

| Stories | In Batch A | Fault |
|---|---|---|
| 7 | yes | personality words, temperament, principles and `knows` can be taken out and the played text does not change |
| 6 | yes | `phrase x with a = … and b = …` loses the second value and prints nothing (K40) |
| 6 | yes | `readable` without a text compiles, and READ prints "The notice reads:" and nothing more |
| 6 | yes | the player is listed among the things in the vehicle |
| 5 | no | `change mood` or `change feeling` in another thing's clause fails in play (K42) |
| 5 | yes | a person who moves to the player and speaks in the same clause is not heard (K54) |

Of the confirmed failures, K21 (a second TALK TO) came up in 13 of the 19 stories, K11 in 11 and K2 in 10.

## Reproduced by the main session

Twenty, now K40 to K59 in `confirmed-failures.md`. The stories that show them are `synthesis/checks/batch-b-one.story` and `batch-b-two.story`. The ones that do most harm:

- K45: while one conversation is open, asking someone about another conversation's topic gets "I don't know anything about that." The player is told that nobody knows the thing they need.
- K49: a `when` in the body of an `on` clause is read after the act. The guide says `on` runs before the action commits.
- K40: two values joined with `and` blank the line.
- K42, K57: they compile, and the player reads "One of the story's rules failed here".
- K59: OUT aboard a ship at sea prints "The undefined can't go that way."

The pattern from Batch A holds: in most of the twenty the compiler accepts the words, and the game does something else without saying so.

Three earlier lines were changed. K14: two stories could ask an abandoned question again. K18: the clause that announces a person has to be in the story header. K22: its way round is not enough by itself (K53).

## Platform defects that need a look, reported by writers and readers and not reproduced here

- An act that takes a thing first prints a blank turn when the player's hands are full (e022 F26, e041 F20). In e022 a player can starve beside the bread.
- An open vehicle moved to a landmark does not get its coordinates (e024 F2).
- A blocked exit met by a wandering person prints that person's refusal to the player (e031 F21, e033 F35).
- Timers, goals and other people still speak after the ending (e033 F47, e041 F14, e042 F29). Batch A met this too.
- HIM and HER are never understood (e040 F20). Batch A met this too.
- The stock line for a dark room is another game's joke (e031, e032, e039). Batch A met this too.

## Stories that can be made unwinnable

They are left as they are, as in Batch A.

- e024: GIVE CHART TO REEVE. A `phrase` alone in `on the player giving` prints words that sound like a refusal, and he keeps the chart.
- e034: the kettle, given to Berrin Oake too early.
- e036: Ninian takes the wooden top and never gives it back.

## What it cost

| | Tools | Tokens | Minutes |
|---|---|---|---|
| Writer, mean | 56 | 309k | 17.0 |
| Reader, mean | 28 | 207k | 4.4 |

About 9.8 million tokens for the batch, the same as Batch A. The slowest writer took 20.7 minutes.

## What was wrong with the method

- Many first attempts are still written up after compiling, although each writer was told not to. The logs say which.
- Two writers ran `git status` once, against the brief. It changed nothing. Later writers were told again.
- The writers did not have Batch B's own new failures, so six of them each worked out K40, or logged it, separately.
- The brief does not say that a scratch story needs an intent file, that `write-tree.mjs` must be run again after the play script changes, or that a story called gate-clean can still fail to load.

## Proposed

Hold Batch C and fix the worst of the confirmed failures first. The 57 stories left would cost about 29 million tokens at this rate. New faults are down to about three a story, and the ones met again and again (K2, K11, K21, K40, the personality words, `readable`) will go on taking the writers' time until they are fixed. A batch run after the fixes would also show whether they hold.
