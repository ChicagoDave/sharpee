# Failures already confirmed

These are known in Chord 4.5.0. Each was found in the pilot. Those marked ✓ were reproduced again by the main session in a small story of its own.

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
| K14 | a question left unanswered by walking away | it is spent, and can never be answered | give the player another way to be asked |
| K15 | `active when` on a goal, after the goal has begun | not checked again, and `wait for` is checked once | test at each step |
| K16 | two topic lines for the two states of one other thing | `analysis.phrase-overlap`, though both cannot hold | name one condition and write its `not` |
| K17 | effects after `win` or `lose ... when` | they still run | write the opposite condition on them |
| K18 | another person coming or going | no line is printed | a clause that says so |
