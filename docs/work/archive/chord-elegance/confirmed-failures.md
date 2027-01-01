# Failures already confirmed

These are known in Chord 4.5.0. K1 to K18 were found in the pilot, K19 to K39 in Batch A, and K40 to K59 in Batch B. Those marked ✓ were reproduced again by the main session in a small story of its own.

**Read this after your intent file and your first attempts, when something fails and you want to know why.** If your failure is here, do not dig into it. Log it in one short entry with `Known: K<n>` as an extra field, use the way round, and spend your effort on what is not here. If your case differs from the line below, that difference is worth a full entry.

| | What you write | What happens | Way round |
|---|---|---|---|
| K1 ✓ | a person or thing with its own `states:` and a trait with `states:` | the lists overwrite each other, silently | one list; keep the other fact on another thing |
| K2 ✓ | `change mood to <word>` | the mood drifts off the word within a turn or two | a declared state beside it |
| K3 ✓ | `define mood cold like suspicious` | `is cold` is never true | add a modifier, `, but darker` (it did not work for every mood) |
| K4 ✓ | `about Amory:` when Amory is not in the room | the catch-all answers | quoted words: `about "amory", "dr amory":` |
| K5 ✓ | a named second noun on a clause head inside a trait (`giving to Rook`, `putting the board`) | the name is ignored, and the clause fires for any | put the clause on each thing |
| K6 ✓ | a machine moved by a `define action` verb | the machine never hears it | `emit` an event from the clause, and move on the event |
| K7 ✓ | `start` on a timer that has already expired | nothing | `restart` |
| K8 ✓ | `phrase` in a region's own `on every turn` | the clause runs and the words are lost | the story header, `while the player is in <region>` |
| K9 ✓ | a prose paragraph starting with the lower-case word `end` | the compiler hangs; a wrapped line starting `end on` is a parse error | rewrap |
| K10 ✓ | carrying several things | "a cup, oar": only the first has its article | none |
| K11 | `burdened by` | the band never leaves `clear` | states and a counter |
| K12 | `on silence` in an exchange | never runs (it did in `define initiative`) | none found |
| K13 | an `influence` block set `active`; `makes threat`; `makes mood` | nothing shows (`passive` prints) | `passive`, or a clause |
| K14 | a question left unanswered by walking away | it is spent, and can never be answered (two Batch B stories could ask it again, from a topic row or `on return:`) | give the player another way to be asked |
| K15 | `active when` on a goal, after the goal has begun | not checked again, and `wait for` is checked once | test at each step |
| K16 | two topic lines for the two states of one other thing | `analysis.phrase-overlap`, though both cannot hold | name one condition and write its `not` |
| K17 | effects after `win` or `lose ... when` | they still run | write the opposite condition on them |
| K18 | another person coming or going | no line is printed | a clause that says so, in the story header (see K54) |
| K19 ✓ | one UNDO, then SET on a `settable` thing | "The dial isn't something you can set.", or it says it moved and did not | a clause for each setting, with `change` |
| K20 ✓ | `refuse` on taking, when WEAR, READ, EAT or SHOW takes the thing first | the refusal is skipped and the player has it | the same refusal on each of those verbs, or `scenery` |
| K21 ✓ | a second TALK TO while the talk is open | "Rook doesn't respond."; `on return:` runs only after the talk has ended | `on the player talking` |
| K22 ✓ | `opens when` on a conversation with `about` | asking about the topic opens it whatever the condition says | `beat, when …:` on each beat, and see K53 |
| K23 ✓ | `on the player asking` with `refuse`, on a person with topics | a matching topic row answers first | the condition on every row |
| K24 ✓ | `then asks` inside `select` or `first time` | compiles, then "One of the story's rules failed here" | ask always, and sort it out in the answers |
| K25 ✓ | `on leaving:` in an exchange | never runs when the player walks away | none found |
| K26 ✓ | a room's clause for a story verb that has no noun | never runs | test the place inside the verb |
| K27 ✓ | `when the Yard` in `select on the player's location` | never matches | `when yard`, or the hyphenated name |
| K28 ✓ | `when red or green` in a `select` | only the first value matches | one arm for each |
| K29 ✓ | `must be in the Yard or in the Barn` | everything after `or` is dropped | a named condition and `refuse when` |
| K30 ✓ | `when Rook knows the-row, certain` | the word after the comma is dropped | a state |
| K31 ✓ | `define phrase … while …`, spoken by `phrase` or an influence | the condition is ignored | `when` on the line that speaks it |
| K32 ✓ | an influence that speaks a phrase with variants | prints "variantses" | one wording |
| K33 ✓ | `while` on an `after` head | read before the act, so "the coin is in the tray" is still false | `when` in the body |
| K34 ✓ | `on the player giving` with `refuse`, beside `giving the coin` | the general refusal wins, in either order | a trait on the things refused |
| K35 ✓ | `score` on a trait with several carriers | one score for all of them together | a score on each thing |
| K36 ✓ | `start` on a timer that was stopped | nothing, for good | `restart`, from the beginning |
| K37 ✓ | `set its <counter> to N` in a trait | compiles, then the rest of the clause is lost to a rule failure | `raise` and `lower` |
| K38 ✓ | `the coin is in the Yard` while the player carries it | true | add `or the player has the coin` |
| K39 ✓ | a person with a conversation or exchange and no mood or other character line | compiles, then the story will not load | `mood calm` |
| K40 ✓ | `phrase x with a = … and b = …` | the second value is lost, and the line prints nothing | `with a = … with b = …` |
| K41 ✓ | `move` a thing into a closed container | it does not move | open it first, or leave out `openable` |
| K42 ✓ | `change feeling` or `change mood` in another thing's clause | compiles, then "One of the story's rules failed here", and the rest of the clause is lost | a state, read in the person's own block |
| K43 ✓ | `each` in a topic row | only the first phrase is spoken, and any phrase after the loop is lost | the loop in an ordinary clause |
| K44 ✓ | `refuse` in an exchange's `answer` | ignored, and the answer carries on | the condition and its opposite on every line |
| K45 ✓ | asking one person about their conversation while a conversation with somebody else is open (writers met it with two conversations on one person too) | "I don't know anything about that." | a topic row that asks the player to wait |
| K46 ✓ | a phrasebook key as a `{marker}` in a description | the braces are printed | `phrase` in a clause, or `phrase detail while` |
| K47 ✓ | `must` above `refuse when` in a `define action` | `refuse when` is tried first | write them all as `refuse when` |
| K48 ✓ | a room's `after the player entering`, when the player rides in | never runs, and the room is not described | `after going` in the player's own block, or a region's clause |
| K49 ✓ | `when` in the body of an `on` clause | read after the act: TAKE HAT finds the hat already held | `refuse when`, `while` on the head, or a state |
| K50 ✓ | two traits with an `on` clause for the same verb | the second one's first phrase is lost | `after` in the second |
| K51 ✓ | a trait's `on` clause and the thing's own `after` | the trait's changes come last and undo the `after` | one clause for both |
| K52 ✓ | `phrase … when` inside `each`, beside a `change` | tested after the loop has made all its changes | an every-turn clause on a trait |
| K53 ✓ | asking about a conversation's topic when the next beat's `when` is false | the last beat is said again, every time | no `about` line; use topic rows |
| K54 ✓ | a person's own clause that moves them to the player and speaks | they arrive, and the words are lost | the clause in the story header |
| K55 ✓ | a timer on scenery that is in several rooms | speaks only in the first of them | put the timer on something else |
| K56 ✓ | `remove` on scenery in a region | it stays | a state, and a clause that says it is gone |
| K57 ✓ | a trait's `entity` field given a proper name, `with meant Rook` | compiles, then a rule failure when the field is used | `with meant the Rook` |
| K58 ✓ | `the player has the letter`, with the letter in a closed pouch | true | `can see` |
| K59 ✓ | `out to outside` from a room aboard a `movement: open` vehicle | "The undefined can't go that way." | an exit to a named room |
