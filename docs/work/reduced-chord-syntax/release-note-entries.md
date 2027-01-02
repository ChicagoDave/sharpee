# Release note entries for the ADR-423 build

Each phase adds what an author will see. The language phase of the plan checks the wording.

## Removed

- **No block has an `end` line** (Phase 3). Take out every line such as `end on`, `end phrase` or `end before`. A block ends where its indent does. A line that says only `or`, at the indent of the block's first line, carries the block on with another wording.
  - The compiler reports each old line as `parse.removed-end-line` and says to take it out.
  - A clause needs at least one line under it. `on the player taking` with nothing under it is read as a place, and is refused.

- **`proper`** (Phase 4). Take it out, and write the `create` line with no article: `create Slate`. The compiler reports it as `analysis.removed-proper`.
- **A bracketed list of rooms**, as in `patrol with route [the Hall, the Study]` (Phase 4). Write `route` on a line of its own in the block, and each room on a line under it. `allowed-rooms` and `forbidden-rooms` are written the same way. The compiler reports it as `parse.removed-bracketed-list`.
- **`must` with a phrase, and `refuse when`** (Phase 5). Write a clause for each reason, with `refuse` and the phrase under it: `on the player pouring while the jar is dry`, then `refuse jar-dry`. The clause that does the work takes the opposite: `on the player pouring while the jar is not dry`. The compiler reports the old lines as `parse.removed-must` and `parse.removed-refuse-when`.
  - In a topic row, write a row for each reason: `about "the lift" while the porter is asleep:`.
  - `the target must be reachable`, and the other lines that say how near a thing must be, stay as they are.
- **`must be any`** (Phase 5). Write the condition out in the clause's `while`. The compiler reports it as `parse.removed-must-be-any`.
- **`refuse without` and `otherwise refuse`** (Phase 6). An action has `default responses` instead, with up to three headings. Under each stands `phrase` and a name, or the text itself.
  - `nothing named:` takes the place of `refuse without`, and `no answer:` the place of `otherwise refuse`. `out of reach:` is new.
  - `refuse without` could ask for a second thing by name. `nothing named` cannot: the platform asks for a second thing that is left out.
  - The compiler reports the old lines as `parse.removed-refuse-without` and `parse.removed-otherwise-refuse`.
- **Acts written with an underscore** (Phase 7). Write the act as the player types it: `switching on`, `looking under the settle`, `asking Ozzie for the key`. The compiler reports the old words as `parse.removed-act-underscore`.
- **A head that names only the second thing** (Phase 7), such as `giving to Hale`. Name both: `giving the coin to Hale`. The compiler reports it as `analysis.removed-joining-head` and writes the line out for you.
- **`anything as the <role>`** (Phase 7). For the one who acts, name nobody: `on taking`. For a tool, name both things: `on the player lighting anything with the fire pot`. The compiler reports it as `parse.removed-role-head`.
- **A second `with` on a phrase** (Phase 9). Join the values with `and`: `phrase the-time with hours = hour and minutes = minute`. The compiler reports it as `parse.second-with`.
- **`otherwise` in a `position` block** (Phase 10). Write its situation out as a `when` row: `when the bucket does not hold the water: the Well Bottom`. The compiler reports it as `parse.removed-position-otherwise`. When no row holds, the vehicle stays where it is.
- **`then asks` and `then invites`** (Phase 11). Name who asks: `Ozzie asks which-floor`. The compiler reports the old line as `analysis.removed-then-asks` and writes the new one out.
- **`on the player asking` and `on the player telling` with nothing after them** (Phase 11). The compiler reports them as `analysis.removed-bare-asking` and shows what to choose from:
  - For what no topic covers, write `default responses` in the person's block, with `no answer:` under it. It takes what a topic row takes, or plain text, and it answers TELL as well as ASK.
  - For every question, write `on the player asking Ozzie about anything`, with a `while` to do it only then. It is asked before the topics.
  - A clause joined to `talking` is split in two.

## Changed

- **ASK says what it is about** (Phase 11): "I don't know anything about the weather." It said "about that". TELL's line is as it was.
  - On a first meeting, a question no topic covers gets the greeting and then an answer. It used to get the greeting alone.
- **A question can be asked when it matters** (Phase 11). `Ozzie asks which-floor when the lift is waiting` stands in a topic row, in `first time` or `select`, or in a clause of Ozzie's own, such as `after the player giving the sandwich to Ozzie`.
- **`beat, when asked:`** (Phase 11) waits until the player says GO ON, talks to the person, or asks about the subject again.
- **`told about` and `asked about`** (Phase 11) begin a topic row that answers only TELL, or only ASK.
- **Answers and greetings take a `while`** (Phase 11): `answer "ground" while the lift is fit:`. Two for the same words each have one.
- **`after the player asking Ozzie about anything` runs after every answer** (Phase 11). A clause with `after` used to run only when no topic answered, so a timer it restarts may now ring later.
- **A person with a greeting, an exchange or a tale needs no `mood`** (Phase 11). The story used to compile and then fail to load.
- **A room may have several exits in one direction** (Phase 10), when each has its own `while`. The first that holds is the way, through its own door.
  - An exit through a door takes a `while` too. It used to be read as part of the door's name.
  - A character who looks for somebody does not yet use the second exit.
- **Scenery may be in several regions** (Phase 10): `in the Riverside and the Rails and the Ferry`.
- **`when <vehicle> arrives at <room>`** (Phase 10) runs once for each arrival, in the block of the vehicle or the room.
- **`when <vehicle> moves` runs when a vehicle moves by itself or is driven** (Phase 10). It used to run only after a `move`. Look at any you have.
- **A wandering person, and `a random adjacent room`, no longer use an exit whose `while` does not hold** (Phase 10).

- **A stage of a timer says how long it lasts** (Phase 9): `ten-minutes for 5 turns`. Its text is printed on the first of them. A name with no `for` is one turn, as before.
  - A timer is in its first stage as soon as it is started or restarted. It used to be in none until the next turn.
  - A `phrase` line under a stage is an error. It used to be printed as words.
- **A text can name a value** (Phase 9): `{minute}`, `{the purse's pence}`, and in a trait `{winds-needed}`. Nothing has to be passed. A description can name one too.
  - A name in braces that no line passes, and no counter, field or phrase has, is an error. So is a line that does not pass what its phrase needs.
  - `refuse <phrase> with ...` prints its values. It used to print nothing.
- **Any of a thing's own texts may take a `while`** (Phase 9), its description too, with one for each situation. With two or more, each needs its `while`, and the first that holds is used.
  - `room name` follows the same rule. Its last block used to stand without one.
- **A field that no trait declares is an error** (Phase 9). It used to fail when the line ran.

- **A thing answers your own verb in its own block** (Phase 7): `on the player icing` in the cold box's block. It needs no trait. The room answers a verb that names nothing.
- **Acts are listed with commas and `or`** (Phase 7), and the things come after the last: `after the player showing or giving the waiting slip to Corvin`.
- **Either thing of a command may answer** (Phase 7), by a clause that names both. A clause that names one thing answers when that thing is the first one named.
  - A tool used to answer a clause about itself. A key with `on the player unlocking` no longer answers UNLOCK CHEST WITH KEY. Write `on the player unlocking anything with the brass key`.
  - A clause with two things is for the two in their places. `putting anything on the tray` does not answer PUT TRAY ON SHELF.
- **`on anyone <act>` and `after anyone <act>`** (Phase 7) are about whoever acts, the player or a character. `the one who acts` names them in the clause.
- **A trait may hold a clause that names nobody** (Phase 7). It is about what the person who carries the trait does: `on taking while holding the cask`.
- **A story's verb given several things asks each in turn** (Phase 7): ICE CRATE AND BOX.
- **A score is found by its plain name in any block** (Phase 7), when one owner has it. A trait's score is paid once by each thing that carries the trait, so the maximum is higher in a story where several do. Look at your ranks.

- **A story's verb typed alone gets the story's own line** (Phase 6). `refuse without` was printed only where the grammar also accepted the bare verb; anywhere else the player read "What do you want to pet?". The line under `nothing named` is always printed, so read yours as an answer to the verb alone.
- **`out of reach` replaces "You can't reach ..." for one action** (Phase 6), for a thing the player can see. The action needs `the target must be reachable`. A thing that is somewhere else still gets "You can't see any ... here."
- **An action with clauses holds no bare lines** (Phase 6). What it does stands in its clauses. The compiler reports one as `analysis.action-bare-lines`.

- **A block may answer one act with several clauses** (Phase 5). They are read from the top, and the first whose `while` holds answers. When none holds, the platform's own line is printed.
  - Each of them needs its `while`, the last one too. So do a general clause and one that names a thing, such as `giving` beside `giving to the warden`. The compiler reports one that is missing as `analysis.clause-needs-while`.
  - Rows on one topic work the same way.
- **The reasons an action gives for refusing are asked in the order you write them** (Phase 5). `refuse when` lines used to be asked before `must` lines, wherever they stood.
- **A refusal uses up a clause marked `, once`** (Phase 5). The next time, that clause is passed over. A topic row that refuses is counted too, so `first time` in the row moves on.
- **`holding` and `wearing`** (Phase 5) ask about whoever the clause says is acting: `on the player pouring while not holding the jar`.
- **Each `states` line is a fact of its own** (Phase 8). A clerk can be fed and confessed at once. Two lines used to become one list.
  - With two or more lines, name each: `comfort states: unfed, fed`. Ask and change a group by its name, `the clerk's honesty is silent`, `change the clerk's honesty to confessed`, or by a word that only one group has.
  - A trait's `states` line always needs a name: `spring states: slack, tight`. So does a thing's own line, where the thing has such a trait. The compiler reports a missing one as `analysis.states-unnamed`.
- **A thing on a surface is asked about with `on`** (Phase 8): `the lantern is on the low ledge`. `is in` is for a room, a region or a container. The compiler refuses the wrong one and says what to write.
- **A state may be called what you like** (Phase 8), `unmatched` included. `true`, `false`, `yes`, `no` and the platform's own pairs are still refused.
- **`are` for a plural thing** (Phase 8): `while the ledgers are counted`. `is` still works.
- **`not` where English puts it** (Phase 8): `has not seen`, `has not examined`, `does not have`, `cannot reach`. `not` before the whole condition still works.
- **A machine can be asked its state** (Phase 8): `while the start sequence is flowing`. UNDO now puts a machine back. It used to leave it where it was.
- **`define action` holds clauses** (Phase 5), headed by its own act: `on the player tolling while the bell is cracked`. They are asked before any thing's clauses.
  - A `while` that reads a slot the command left empty does not hold, so that clause is passed over. The old `must` refused.
  - A clause headed `the player` does not answer when another character does the act.
- **The article on a `create` line is the one the player reads** (Phase 4). `create a coin` is listed "a coin", `create the queen` "the queen", `create some salt` "some salt", and `create Slate` "Slate". It used to be ignored, so a thing created with `the` was listed with "a". An `a` or `an` you write is kept, as in "a ukulele".
  - Look at each `create the` in your story. For a thing, write `create a` or `create an` to keep what it printed. A plural thing created with `some` is listed "some shears", where it was "shears".
  - A person created with `the` gets a warning that says what will be printed.
  - Every thing and door still says `singular` or `plural`. `plural` after `create a` is refused.
- **EXAMINE on a thing with no description uses its own article** (Phase 4): "The queen is just the queen."
- **A name may be written without its article on more lines** (Phase 4): `in Mill Road`, `lockable with iron key`, `attached to post`, a trait's field that holds a thing, and a machine's `when touching bell`.

- **A line of prose may begin with the word "end"** (Phase 3). It used to stop the compiler. In Chord Ava, a phrase may begin with it too. A line that is only `end` and the name of a block, such as `end phrase`, is still refused, except in a `verbatim` text.
- **A `##` comment may stand straight after a phrase, a topic table or any other top-level block** (Phase 3), with a blank line on each side of it.

- **A feeling is written by itself** (Phase 12): `dislikes the rower`, `is wary of Hale`. `feels` is gone.
  - It may have a strength: `slightly`, `somewhat`, `very` or `strongly`, `extremely`. `strongly` goes before a verb.
  - A person may have several toward one target, and a target may be an event somebody knows of.
  - `make Bram trust Tansy` begins one and leaves the others. `make Bram stop trusting Tansy` ends one, and `make Bram neutral toward Tansy` ends them all. `change feeling` ended the old feeling, so look at each one you rewrite: you may want a `stop` line too.
  - Two lines that stood on two feelings, such as `when Ann likes Bob` and `when Ann is wary of Bob`, can both hold now. The compiler reports them, and `does not like` is one way to keep them apart.
- **Seeing somebody give or take a thing no longer changes a feeling** (Phase 12). A feeling changes only where you write it. Mood and threat still move by themselves.
- **`spreads … to trusted` tells those the person `trusts`** (Phase 12). It used to tell anyone they liked.
- **A mood is changed by naming whose it is** (Phase 12): `change Merneb's mood to angry`, in any block.

- **A goal says how often it runs and how long it lasts** (Phase 13): `goal win-priya-over, medium, repeating while not Priya trusts Lionel`. `once` never runs again. With none of these it runs as it did.
  - New steps: `change`, `make Bram trust Tansy`, `move the thief to the Treasure Room`, and an act of losing face. Any step may end with `when`.
- **An influence may have a `while`** (Phase 13). It ends for everybody when that stops being true, says its `on expired` phrase once, and comes back when it is true again.
- **Somebody can lose face** (Phase 13): `Ansgar admits fault`, in a clause or a goal. It prints nothing, and those who see it know of it.
- **A person `burdened by` something starts the story burdened** (Phase 13). It did nothing before. They now break after three lies where it took five, and after two where somebody `remorseful` needed three. Look at each row with `when <person> is clear`.
- **`define profile`, `cognitive-profile`, `protects`, `except to protect`, `honor before`, `define honor` and `honor` in `temperament` are gone** (Phase 13). They did nothing in play. Take the lines out.

- **A feeling may have a `while`** (Phase 14): `is wary of Hale while the kitchen lamp is not lit`. The person has it only while that is true. `make … stop` does not end it. Where the same feeling is written twice, the stronger counts.
- **A person can answer an act they see** (Phase 14): `after seeing anyone taking the silver spoon`. `the one who acts` names whoever did it. Nobody sees an act in the dark, from another room, or by somebody hidden. The player's act is answered on the same turn, and what somebody does on their own turn on the next.
  - It works for the character being played too.
  - `seeing` and `hearing` cannot name an action any more.
- **An influence can give a feeling** (Phase 14): `makes them dislike Hale`, for as long as the influence is on them.
