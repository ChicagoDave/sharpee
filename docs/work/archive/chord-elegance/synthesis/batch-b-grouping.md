# Batch B: the silent failures and platform defects, grouped

The 222 entries of those two kinds that name no confirmed failure, sorted by hand into 135 faults by the main session on 2026-12-29. Each entry is in one group. "In Batch A" means the same fault is in a Batch A log. `24F1` is entry F1 in story e024.

| Stories | In Batch A | Fault | Entries |
|---|---|---|---|
| 7 | yes | personality, temperament, principles, `knows`: taking them out changes no text | 22F31, 24F41, 27F36, 32F19, 34F28, 35F39, 36F32 |
| 6 | yes | two values passed to a phrase with `and`: the line prints nothing | 22F13, 24F1, 30F3, 31F15, 34F27, 42F9 |
| 6 | yes | `readable` without a text | 25F13, 27F20, 29F31, 30F42, 32F16, 34F17 |
| 6 | yes | the player is listed among the things in a vehicle | 24F6, 27F25, 29F27, 30F23, 31F18, 33F20 |
| 5 | no | `change mood` or `change feeling` in another thing's clause: a rule failure in play | 22F4, 24F7, 26F41, 36F20, 39F33 |
| 5 | yes | words in a person's own clause are lost when it moves them to the player | 27F1, 33F29, 35F13, 36F27, 40F10 |
| 4 | yes | a phrasebook key at a marker prints its braces, or blanks the line | 22F24, 26F4, 37F2, 42F24 |
| 4 | no | one open conversation makes another `about` conversation answer "I don't know anything about that." | 25F22, 29F15, 30F6, 41F19 |
| 4 | yes | a sound's own line prints after the rest of the turn | 26F42, 27F15, 36F26, 41F21 |
| 4 | yes | a manner beat is chosen after the change and printed before the reply | 35F37, 36F42, 38F34, 42F36 |
| 4 | yes | `unlisted` on a person or a plain thing does nothing, and `phrase present` does not stop the listing | 34F24, 38F22, 41F30, 42F28 |
| 3 | yes | two `states:` lines in one block become one list | 22F1, 25F33, 37F18 |
| 3 | yes | `voice` in a manner prints nothing | 29F37, 30F22, 33F33 |
| 3 | no | a trait's entity field given a name without `the`: a rule failure in play | 29F23, 34F18, 35F2 |
| 3 | yes | an empty or `optional` trait field: a rule failure in play | 30F33, 34F22, 35F35 |
| 3 | yes | timers, goals and other people still speak after the ending | 33F47, 41F14, 42F29 |
| 3 | yes | the stock dark-room line is another game's joke | 31F23, 32F25, 39F16 |
| 3 | no | no way to print "the" before a person or ship known by a title | 25F39, 32F36, 36F22 |
| 2 | yes | `refuse when` is tried before a `must` written above it | 25F11, 29F29 |
| 2 | no | `on the player listening` in a region never runs | 26F8, 27F16 |
| 2 | yes | `refuse` on `the player entering` does nothing | 31F1, 32F8 |
| 2 | no | `move` into a closed container does nothing | 22F14, 40F9 |
| 2 | no | `when <vehicle> moves` never runs | 29F2, 33F31 |
| 2 | no | a room's `after the player entering` does not run when the player rides in | 31F9, 33F39 |
| 2 | yes | no room description on arriving in a vehicle | 27F42, 33F41 |
| 2 | no | "The undefined can't go that way." | 25F21, 26F1 |
| 2 | yes | OUT is refused aboard a vehicle | 27F23, 33F19 |
| 2 | yes | a trait clause on the second noun of a story verb never runs | 27F18, 38F6 |
| 2 | no | a timer on scenery in several rooms speaks only in the first | 27F2, 32F6 |
| 2 | yes | a `when` in an `on` clause is read after the act | 37F1, 41F12 |
| 2 | yes | an `on` clause's lines are dropped when the standard action refuses | 39F1, 42F27 |
| 2 | no | `when` inside `each` is read after the loop, or again for every match | 26F11, 40F2 |
| 2 | yes | a `when` is read again on each line, after an earlier line changed it | 36F38, 41F4 |
| 2 | no | a beat already said is said again though its `when` is false | 29F14, 38F4 |
| 2 | yes | another person's refusal is printed to the player as their own | 31F21, 33F35 |
| 2 | yes | a generated test fails: a thing held by someone else | 22F30, 35F30 |
| 2 | yes | a generated test fails: a person inside a vehicle | 29F28, 31F22 |
| 2 | no | `proper` on a room is ignored: "arrives at the Alongside" | 27F40, 32F23 |
| 2 | yes | "a sextant: Taken." | 24F45, 41F37 |
| 2 | no | an act that takes first prints a blank turn when the hands are full | 22F26, 41F20 |
| 2 | no | an act that takes first says so twice | 25F40, 40F41 |
| 2 | yes | an inferred way back replaces a written exit, or another one | 26F2, 42F26 |
| 2 | no | markers that do not apply leave their spaces | 26F5, 39F38 |
| 2 | yes | a `say` step holds the goal's next step back | 34F25, 42F37 |
| 2 | no | the room lists people as they stand at another moment than the text does | 36F41, 41F33 |
| 2 | yes | a goal's act on a thing prints the player's own line, "Taken." or "Dropped." | 37F16, 39F40 |
| 2 | no | a counter passed to a phrase is read when the turn prints | 41F15, 42F10 |
| 1 | yes | words in a person's own clause are lost when it moves the player away | 31F20 |
| 1 | no | a person's own clause prints only in that person's room, even for a player who can hear them | 39F12 |
| 1 | no | the vehicle the player sits in is listed in the room | 24F44 |
| 1 | yes | examining a landmark prints a bare fragment | 27F43 |
| 1 | no | `play sound` is lost when the clause's owner moves or goes | 35F36 |
| 1 | no | `play sound` in a region's every-turn clause is lost | 35F11 |
| 1 | yes | `is fresh`, `is recent`, `is stale` never true of a subject only talked about | 25F12 |
| 1 | no | a trait's field read in a `define condition`: a rule failure in play | 29F22 |
| 1 | yes | a counter read through a trait: a rule failure in play | 40F5 |
| 1 | no | `starts` on a `one of` field is never applied | 40F4 |
| 1 | yes | `first time` in a `define action` never runs | 35F9 |
| 1 | yes | `first time:` in greetings is used up by a question | 35F18 |
| 1 | no | a trait's `on` clause runs after the thing's own `after` | 42F11 |
| 1 | no | two traits with an `on` clause for one verb: the second one's first line is lost | 38F1 |
| 1 | no | the order of every-turn clauses: things, story, then traits | 29F25 |
| 1 | no | `each` in a topic row speaks one line only | 29F35 |
| 1 | yes | `phrase` in `on going` never prints | 29F36 |
| 1 | no | a conversation goes on or concludes by itself | 29F30 |
| 1 | no | a beat cannot wait for GO ON | 24F9 |
| 1 | no | a conversation resumed says only that it resumes | 41F32 |
| 1 | no | "I don't know anything about that." once the conversation is concluded | 40F19 |
| 1 | no | TELL ME MORE does not find a parked conversation | 38F5 |
| 1 | no | GO ON, AND and TELL ME MORE as answers in an exchange do not all work | 31F25 |
| 1 | no | a topic row on a conversation's words makes it lose its first line | 30F15 |
| 1 | yes | `after hearing` prints above the line it reacts to | 30F24 |
| 1 | no | `after hearing` prints where the player is not | 30F37 |
| 1 | no | a listener misses a line if the player talked to them last | 25F6 |
| 1 | no | `refuse` in an exchange's answer is ignored | 32F13 |
| 1 | no | `asked once` and `asked again` in an exchange's answer are never true | 26F10 |
| 1 | no | `on showing:` in an exchange never runs | 26F9 |
| 1 | no | a `blocking` exchange does not block | 41F23 |
| 1 | no | a restarted timer spends a turn in no state | 32F4 |
| 1 | yes | `phrase` under a timer's turn is printed as words | 32F5 |
| 1 | no | `select on` a timer: a rule failure in play | 32F7 |
| 1 | no | a timer's last line prints a turn before it expires | 30F36 |
| 1 | no | a machine's line prints after the timers' lines | 30F38 |
| 1 | yes | HIM and HER are never understood | 40F20 |
| 1 | yes | scenery on a supporter or in a container is listed | 38F33 |
| 1 | yes | a generated test fails: a supporter, or an empty container | 26F30 |
| 1 | yes | a generated test fails: a thing that must be held | 36F31 |
| 1 | yes | a generated test fails: other people act during it | 37F20 |
| 1 | yes | "gives it to <the player's name>" in a story told to "you" | 34F20 |
| 1 | yes | `must be held` with two nouns: the refusal reads the whole line as one name | 22F36 |
| 1 | no | a two-noun story verb with one thing absent: "I don't understand that." | 41F24 |
| 1 | no | a vehicle moved to a landmark does not get its coordinates | 24F2 |
| 1 | no | `is in <expanse>` is read before the boat has moved | 24F4 |
| 1 | no | a change of heading keeps the old speed for a step | 25F20 |
| 1 | no | a `phrase` alone in `on giving` replaces the line and lets the gift go | 24F36 |
| 1 | no | anyone with nothing written about giving takes the gift and keeps it | 38F14 |
| 1 | no | `award <score> to <person>`: a rule failure in play | 24F30 |
| 1 | yes | `seek the player` stops for good once it has arrived | 25F14 |
| 1 | no | `has` is true of a thing in a closed container | 25F34 |
| 1 | no | scenery in a region cannot be removed | 26F7 |
| 1 | no | `on the player talking` on a thing that is not a person never runs | 26F28 |
| 1 | yes | an illegal `change` is found only in play | 26F45 |
| 1 | no | EMPTY says "onto the floor" out of doors | 26F49 |
| 1 | no | a person who walks several rooms in one clause is announced in each | 27F35 |
| 1 | no | "You take the line from the Mark Buoy", a room, from inside a vehicle | 27F41 |
| 1 | no | `move to` from inside a vehicle never happens | 29F7 |
| 1 | yes | putting a person somewhere prints nothing | 29F41 |
| 1 | no | one verb with two actors in a trait compiles and does not load | 30F14 |
| 1 | no | a marker with a capital letter blanks the line | 30F16 |
| 1 | yes | a person named You: the story does not start | 30F17 |
| 1 | no | SIT is unknown, and one gets "into" a stool | 30F44 |
| 1 | yes | a phrase override for a platform message on one thing is ignored | 31F3 |
| 1 | yes | a thing eaten or drunk cannot be named afterwards: a rule failure in play | 31F19 |
| 1 | no | a thing on a thing on a supporter is not listed | 31F37 |
| 1 | yes | an initiative row for `arrival` never runs | 32F9 |
| 1 | yes | beats stop while another person has an `on silence` row | 33F34 |
| 1 | no | a region's entering clause does not run where the player starts | 33F40 |
| 1 | no | a character line on the player's own person slows other people's goals | 39F2 |
| 1 | no | a goal whose step cannot be done waits for ever, in silence | 39F41 |
| 1 | no | an animal answers "I don't know anything about that." | 35F40 |
| 1 | yes | "enters from the up" | 36F33 |
| 1 | no | a `patrol` person is listed after setting off | 41F10 |
| 1 | no | a clause for "ask someone for" on the thing answers whoever is asked | 36F35 |
| 1 | yes | no clause catches every way of speaking to a person | 36F36 |
| 1 | yes | a story verb with no body never reaches the `after` clauses | 37F14 |
| 1 | no | "The notes reads:" | 37F17 |
| 1 | no | `stopping` keeps one count for each phrasebook | 37F32 |
| 1 | no | TELL does not count as having been asked, in a claim | 38F23 |
| 1 | yes | a marker with no value blanks the whole line | 40F3 |
| 1 | yes | `remembers` in a greeting is always true | 41F7 |
| 1 | no | a bracket in `readable with text` is printed as typed | 41F34 |
| 1 | no | `admits pushing` on an exit to outside is ignored | 42F22 |
| 1 | no | a thing's `pushing` clause cannot tell whether a direction was given | 42F23 |
| 1 | no | "There are no obvious exits." where OUT works | 42F41 |
| 1 | no | an `on` clause that moves the player away still prints the standard line | 42F42 |
