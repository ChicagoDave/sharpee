# Paper test of ADR-421, 2026-12-24

Session 85bd59. ADR-421 is a draft and none of it is built. Seven agents each worked
the draft by hand from one angle (turn order, lifetime of a held line, player commands,
listeners and facts, the Chord language, authors writing scenes, fit with the code),
with proposals (a) to (e) from its review applied. This file merges their reports.

"Checked" means the main session read the source or played it. Everything else is as
the agents reported it. David accepted all nine recommendations and the change to (c) on 2026-12-25
("proceed"). They are written into ADR-421, which is what a plan follows.

## What holds

- The rule for who speaks always finishes. One agent ran it over every pattern of
  interruption among two to four people.
- Chains, two people who interrupt each other, cycles of three, and people in different
  rooms come out as the ADR says.
- The William and Alice listing works in both ways it is played.
- Both phrase lists in the ADR pass today's overlap check, using declared states in
  place of the new words.
- Saving, restoring and undoing keep a held line, if it is stored on the character model.
- A goal whose `active when` turns false keeps its held line.

## Rulings, accepted 2026-12-25

Recommendations are Claude's.

1. **Several people react to one act.** Today only one does, the first by entity id
   (`scene-sub-step.ts`, "one seizure per act", checked). D2 says everyone who is not
   interrupted speaks. Found by four agents.
   *Recommended:* everyone with a matching row reacts.
2. **A held line that can never be said.** The line is for Cara and she leaves for good.
   Alice then says nothing else on her own turn for the rest of the game, and
   `talk to alice` gives the same reply each time. Found by four agents.
   *Recommended:* a held line stops her other lines only on a turn when it could be said.
   Once the player has had the reply, it is no longer held, though she still means to
   tell Cara. If Cara is dead or removed, the line is dropped.
3. **Speaking twice in one turn (proposal b).** `ask alice about the kitchen` gives her
   answer, and her held line prints in the same turn, against acceptance criterion 7.
   Also, speaking to William uses up his line, so Alice is free that turn, while waiting
   keeps her quiet. Found by three agents.
   *Recommended:* someone who has answered the player says nothing on their own turn
   until the next turn, and still counts as an interrupter that turn. Otherwise (b)
   stands. Asking for a held line does not pause the rest of that goal.
4. **One person with several lines (proposal a).** The ADR does not say what happens to
   the lower line when nobody interrupts. A goal can wait, but a reaction's moment has
   passed. An urgent reaction is shut out while a lesser line is held.
   *Recommended:* one line a turn, highest first, and the others wait. At most one
   waiting line for each goal, reaction row or thread. `is interrupted` is true only of
   someone another person interrupted. Facts are not limited: one fact a turn was tried
   before and made a story scene unreachable (`propagation-evaluator.ts`, checked).
5. **Letting a line go, or keeping it back.** An "Ow!" can come out forty turns late. An
   author also cannot keep someone quiet until act two while letting the player ask.
   *Recommended:* `hold their tongue` as an entry in the phrase list drops the line. A
   list with no final phrase is allowed, and the line stays held while nothing in it
   applies. This removes the second half of (e).
6. **Facts against goals.** Facts are passed before goals run, because goals read them
   (`tick-phases.ts`, checked). D4 settles facts last, so every goal that starts on
   hearing a fact would start a turn later, even in a story with no `interrupts`.
   *Recommended:* facts stay where they are. A teller is stopped only by someone who was
   already ready to speak before facts were passed.
7. **When the cut-in phrase prints.** As written, William says "I'm sorry, Alice" on every
   turn he keeps talking, once for each person he interrupts, and also when Alice was
   only going to pass on a fact.
   *Recommended:* once, when a line is first held. One phrase when several people are
   held, for the highest priority among them. None when only a fact was stopped.
8. **`go on` when William's thread is running and Alice holds a line (proposal d).**
   *Recommended:* the running thread answers. Without one, the held line with the highest
   priority, then file order. People `talk to` cannot reach are left out.
9. **`interrupts` against a `blocking` conversation.** The ADR says the two do not affect
   each other. They do.
   *Recommended:* `blocking` wins. Someone who cannot break in is not ready to speak, so
   they interrupt nobody.

## Proposals (a) to (e)

| Proposal | Result |
|---|---|
| (a) one line per person | Changed by ruling 4 |
| (b) a held line ignores the pause | Changed by ruling 3 |
| (c) what `talk to` gives | Remove "an open question first". A question takes only its listed answers, so the player would read "William doesn't respond." Held line, then thread, then usual reply stands |
| (d) `go on` | Changed by ruling 8 |
| (e) compile errors | Yourself and non-people stand. Refuse `the player`, but allow a named character the player might become. The final phrase rule is changed by ruling 5. Add an error for two `interrupts` lines about one person |

## Fixes to the draft that need no ruling

- D3 decides who speaks; D2 then puts them in order. Read as a sequence, D3 gives a
  different order. Add a chain of unequal priorities to criterion 6.
- When everyone left is interrupted, choose only among people whose interrupters they
  also interrupt. Otherwise someone outside the circle can be let through wrongly.
- Read every `while` once, before settling and before any row runs, so
  `is interrupted` there means held from an earlier turn. Random conditions are drawn once.
- Characters walk first, then rooms are read, then speech is settled.
- Compare rooms, not direct containers. Today someone on a sofa is "too far away".
- File order picks which of one person's rows for an act runs; only that row competes.
- A held reaction or thread beat runs its statements once and keeps its phrases and
  question. The phrase is chosen when the line is said. A thread is on that beat until then.
- A thread that cannot open a conversation waits a turn. A line with `then asks` waits
  until its question can open. A question cannot open outside a conversation.
- A held line given on asking raises its events and sound even outside a conversation
  (case 2 of issue 1015).
- Cara has been told only if she sees the speaker, or hears the words at `full` or
  `muffled`.
- `is interrupted` and `is asked` stay true until the phrase is chosen, and end before
  anything the line causes.
- While the speaker is dead, asleep or unconscious, `is interrupted` is false and
  `talk to` does not give the line.
- `to the player` means whoever is the player when the line is said. The current player
  is neither held nor an interrupter.
- `is asked` outside a line that can be held is an error. The overlap check learns that
  asked implies interrupted.
- `say:` with nobody named takes a list. Near-miss spellings get their own messages.
- The cut-in phrase is a spoken line to the person interrupted, outside any conversation.
- A goal that confesses still releases its pressure when its line is given on asking.
- The listing's goals need a once-only condition, or coming back replays the scene.
- The ADR's scope adds `chord.ebnf`, the website grammar page and the IR format. It must
  also say what TypeScript stories get.

## For the guide

- `after hearing` answers to one phrase, so a reworded reply needs its own clause.
- The cue lasts one turn if William speaks once, so his cut-in phrase should name Alice.
- `phrase detail` is the place for the cue. `phrase present` prints it at the wrong time.
- Priority sets the order within a turn. It does not let one person finish first.
- Examples: a couple who alternate, a chair who interrupts several people, a late reaction.

## Stories that would move

The Alderman is the only story found with several speakers on one turn. The search was by
text, so the plan's census still has to confirm it.

## Found on the way

- A goal's `say` prints `variantses` when its phrase has variants (checked, issue 1031).
- `show me to alice` prints nothing (checked, issue 1032).

## Not tested

Dungeo's chain, `on every turn` phrases, influence lines, and what the IDE's test trees
would need.
