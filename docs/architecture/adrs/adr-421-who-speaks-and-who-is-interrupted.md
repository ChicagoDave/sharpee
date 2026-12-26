# ADR-421: Who speaks first, and who is interrupted

**Planning**: IMPLEMENTED

**Summary**: When several characters in one room have something to say on their own turns, the platform works out who speaks before any line is printed: `interrupts <person>` on a person's block holds the other's line back, everyone left speaks in the same turn by priority and then file order, one person says one line a turn, everyone with a matching row reacts to an act, a held line is said when the player asks for it or on the first turn nobody interrupts it, with a phrase of its own for each case, and `<person> is interrupted` is true while it is held.

**Status**: **ACCEPTED** (David, 2026-12-25, session 85bd59: "yes", to "Do you accept ADR-421 as it stands?"). Drafted 2026-12-24, session 69ba9d. Built 2026-12-25 on the branch `who-speaks-first` (`docs/work/archive/who-speaks-first/plan.md`). No question is open: Q-1 to Q-7 were answered by David in an interview that day, and his answers are quoted in the decisions they settle. A paper test then found nine points the draft did not settle, and David accepted its recommendations on 2026-12-25 (session 85bd59). David gave the need, the scenario and the condition's wording, quoted below. The Chord spellings and the shapes are Claude's drafting, shown to David in that session. Each decision says which is which.

**Date**: 2026-12-24

**Kind**: technical

**Scope**: packages/chord, packages/story-loader, packages/world-model, packages/character, packages/stdlib, docs/core-concepts, docs/architecture/chord-grammar-changes.md, test-stories, website/src/app/chord

## Parent

- **Issue 1026** (a goal's line is lost when something else seats either person earlier in the turn). It is the defect this record began from. D2 answers it.
- **ADR-310 D8** (a goal is a named block with a priority). D2 widens what the priority decides. **ADR-310 D16** (a conversation in progress suppresses goals): D4 exempts a held line.
- **ADR-320 D7** (initiative: authored rows for speaking unasked), **D10a** (a character breaks into a conversation under way) and **D14** (conversation threads, and the prompts that ask for the next beat). D2 lets everyone with a matching row react, where D7's build lets one. D3 settles interruptions before D10a's breaking in, and a `blocking` conversation still holds.
- **ADR-401 D6** (every spoken line has a sound side). A line that is held is not spoken, so it has none.

## Context: read in the source at `e026353aa`, 2026-12-24

**Lines can be lost.** The scenes step runs near the end of the character tick and puts each line in a conversation. A person can be in one conversation at a time, so when either person has just joined another, `ensureScene` returns nothing (`packages/character/src/conversation/scene-sub-step.ts:162`) and the line is dropped: a goal's line at `:256`, a passed fact's at `:265`, and a reaction's after `:241`. By then the goal has already moved on (`packages/character/src/goals/goal-sub-step.ts:196`). Four cases were reproduced on the real tick on 2026-12-24, in a temporary test since removed:

| In one turn | Lost |
|---|---|
| Two characters each have a goal to say something to a third | The second line; that goal is finished |
| A character reacts to the player's act, and another has a goal to speak to that character | The goal's line; that goal is finished |
| Two characters each pass a fact to a third | The line that tells of the second; the fact still arrives |
| Two characters react to two acts by the player | The second reaction's line; the reaction is used up |

**Lines can also pile up.** When the listener is a player with no character model, no conversation is needed and every line prints. The William and Alice story below, with today's words only, compiled and printed this on 2026-12-24:

```
"Detective, I can assure you no one was in the kitchen at the time of the murder."

"I heard the kitchen door, Detective. Just before the scream."
```

**The author has no say in the order.** Goals run in the order the people are created (`WorldModel.getAllEntities`, `:1196`), and reactions in entity-id order (`scene-sub-step.ts:231`). A goal's priority is compared only with the same person's other goals (`packages/character/src/goals/goal-activation.ts:116-121`). An `initiative` row has no priority.

**David's need**, 2026-12-24, session 69ba9d:

- "if two actors have a need to say something to a third, the order will matter to the story. The author needs a way to prioritize them"
- "the author also needs to assign interuptions: so actors A and B ruled to speak, but author says if A and B are speaking in same location at same time, B is interupted and their words never print"
- "strong-willed William interupts timid Alice to PC: "I'm sorry Alice I must speak first. Detective, I can assure you no one was in the kitchen at the time of the murder." and then Alice is held quiet unless the PC asks her directly, "What were you going to say, Alice" (in IF command terms)"
- "PC: LOOK AT ALICE -> "Alice clearly has something to say. She's staring at you intensely.""

## Decision

David's words are quoted where he gave them. Rulings marked "2026-12-25" are his acceptance of the nine recommendations of the paper test (`docs/work/archive/who-speaks-first/paper-test-20261224.md`), given with the word "proceed". The wording of those is Claude's.

**D1. Who speaks is settled before anyone speaks.** (Claude's drafting.) A character's turn runs in this order:

1. Facts are passed (D7).
2. Goals act: people walk, take and give. Which room each person is in is read after this.
3. The condition of every `interrupts` line is read, once. Nothing later in the turn changes the answer. A random condition is drawn once.
4. The rows of everyone who reacts to an act run (D4).
5. Everyone who is ready to speak is collected, room by room.
6. Interruptions are settled (D3). Then the lines of everyone left are put in order (D2), and they print, make their sounds and run what they cause.

Someone is ready when they have a line that can be said this turn. A thread is ready only if it can take the conversation it needs. A person whose list of phrases has none that applies (D4) is not ready. Someone who is not ready interrupts nobody.

An answer to a player's command is given during the command and is not part of this. Someone who has just said a line to the player during the command says nothing more on their own turn until the next turn, and still interrupts others on this one. (2026-12-25, ruling 3.) So `ask alice about the kitchen` is not followed by her held line in the same turn, and talking to William does not free Alice while he is answering.

(2026-12-25, session 85bd59; David approved the plan's recommendations, Q7 among them.) Holding a line, a line that waits, releasing one and dropping one each raise an event on the author channel: `character.author.line_held`, `line_waiting`, `line_released` and `line_dropped`. They print nothing for the player.

**D2. Everyone who is not interrupted speaks in that turn, by priority.** (David: the author needs a way to prioritize. Claude's drafting: the way.) D3 decides who speaks. D2 only puts them in order. The goal's own word decides, `critical`, then `high`, `medium` and `low`, now compared between characters as well as within one. Between equal words, the person created earlier in the file goes first. The first line takes the conversation, when there is one to take. A later line that cannot join a conversation is said outside one, as a line to someone who was already busy is today, with two exceptions: a thread's beat waits a turn, and a line followed by `then asks` waits until its question can open, because both need a conversation. No line is lost unless an author wrote that it should be (D4), or the person it is for is dead or gone from the story.

A reaction and a conversation thread take the same four words, and count as `medium` without one. (David, 2026-12-24, on Q-1: "both can take the priority word, medium without it". Claude's drafting: where the word stands.) On an `initiative` row it follows the occasion, before any `when`: `on harm, critical:` or `on harm, critical, when William is angry:`. On a thread it follows the strength word, if there is one: `define conversation the-defection for Will Kemp, blocking, high`. A story that writes neither compiles as it does now.

**Everyone with a matching row reacts to an act.** (2026-12-25, ruling 1.) Today the first person by entity id reacts and nobody else does (`packages/character/src/conversation/scene-sub-step.ts:223-246`). When one person has several rows for the same act, the first that matches in the file is still the one that runs, whatever its priority. The occasions of silence and of a changed subject still go to one person, as they do now.

(2026-12-25, session 85bd59; David approved the plan's recommendation on Q3.) Those two occasions run with the other reactions, before any line is said, and their line goes through the same step. A silence line is dropped, not held, when another line is said in that conversation on the same turn.

**One person says one line a turn.** (2026-12-25, ruling 4.) It is their highest-priority line that can be said. Between their own equal words, a reaction goes first, then a thread, then a goal, then file order. Their other lines wait: a goal stays on its step, and a reaction's line is kept. At most one line waits for each goal, each reaction row and each thread, and when a row fires again its new line replaces the one waiting. A line that waits behind the person's own line is not interrupted, and `is interrupted` is not true because of it. Facts are not limited to one a turn.

**D3. `interrupts <person>` holds the other person's line back.** (David: an author assigns interruptions, by the people and the place. Claude's drafting: the spelling, and that it stands on the person and not on one goal.) It is a line in a person's block, and it may be written once for each person interrupted:

```
interrupts <person> [while <condition>]
interrupts <person> [while <condition>]:
  phrase <key>
```

- It applies when both are in the same room and both are ready to speak on the same turn, whoever each is speaking to. The same room means the room each is in, also when one of them is on a sofa.
- An interruption is settled before priority: a `low` line interrupts a `critical` one if the author wrote it.
- Only someone who speaks can interrupt. The platform takes the highest-priority person whom nobody still waiting to speak interrupts, lets them speak, holds back everyone they interrupt, and repeats. If everyone left is interrupted by someone else left, it looks only at those who also interrupt each of their own interrupters, directly or through others, and the one with the highest priority among them speaks. Two people who interrupt each other are the plain case.
- The phrase is what the interrupter says to cut in. It is a line spoken to the person interrupted, outside any conversation, with its own events and sound, and it prints just before the interrupter's own line.
- The phrase prints once, on the turn a person is first held, and not again while they stay held. When several people are first held on one turn, only the phrase for the one with the highest priority prints. It does not print when the only thing stopped was the telling of a fact, or when the interrupter spoke during the player's command and has no line of their own this turn. (2026-12-25, ruling 7.)
- A `blocking` conversation wins over `interrupts`. Someone who cannot break into it is not ready to speak, so they interrupt nobody. (2026-12-25, ruling 9.) Interruptions are settled first, and only a person who will speak closes another conversation, so nobody ends one and is then held.
- Personality words do nothing here. `strong-willed` and `timid` silence nobody unless the author writes `interrupts`.

These are errors when the story compiles: interrupting yourself, `the player` or something that is not a person; and two `interrupts` lines about one person. Naming the story's only playable character is the same error as naming `the player`. When there are several, a character the player might become may be named. Whoever is the player now is neither held nor an interrupter.

**D4. An interrupted line is held, not lost.** It does not print, it makes no sound, and no `after hearing` runs for it. Her goal stays on that line. If she had several lines ready, all of them are held, and they come out one at a time.

A held line is said in one of two ways, whichever comes first: the player asks her (D5), or it goes on by itself. It goes on by itself on the first later turn when her listener is there and nobody interrupts her, because the interrupter has nothing to say or has left the room. (David, 2026-12-24, on Q-7: "B or C - whichever happens first", B being her next free turn and C the interrupter leaving.) She takes her place in D2's order on that turn, and if she is interrupted again the line is held again. This replaces what David first said, that she is quiet unless the player asks.

Today a character who has just been in a conversation does nothing about their goals for up to four turns. A held line ignores that pause. Giving a held line does not start the pause either, so the rest of that goal goes on from the next turn. (2026-12-25, ruling 3.)

**A held line does not silence her.** (2026-12-25, ruling 2.) It counts as one of her lines only on a turn when it can be said. If her listener is elsewhere, she says her other lines as usual. If the listener is dead or has been removed from the story, the line is dropped and her goal moves on. While she herself is dead, asleep or unconscious, the line is not given and `is interrupted` is false. If she wakes, it is held as before.

An interrupted reaction holds only what is said. (David, 2026-12-24, on Q-2: "hold only what she says, the rest happens".) The row's own `when` and `first time` are read when it fires, and its other statements run then, once, so `change Alice to frightened` takes effect at once, whether it is written before the line or after it. What waits is the line, and the question a `then asks` puts to the player, which follows the line when it is said. (Claude's drafting: the question waits with the line, and a thread's beat follows the same rule. The thread stays on that beat until its line is said, and its statements do not run again. If the thread is set aside because the player leaves, the held beat waits for the thread to resume by its own `opens when`.)

Only her speech stops. (David, 2026-12-24, on Q-4: "c".) Her other goals still run, so a `critical` one may walk her out of the room, and the held line goes with her. It goes on by itself only on a turn when she and the person the line is for are in the same room. (Claude's drafting: a line said to nobody in particular has no one to wait for, and goes on wherever she is. `to the player` means whoever is the player when the line is said.)

What she says can depend on how she comes to say it. (David, 2026-12-24, answering Q-3: "dialogue has to have filtering - so even if Alice was interupted, what she says may even change (not interupted->phrase A, interupted-asked->phrase B, interupted-goal-resumed->phrase C".) The author chooses with conditions, on anything the story knows, and not with a row for each case. (David, 2026-12-24, on Q-5: "I think all of these things should be solved with filtering: PHRASE-A when Alice and Cara are together and not interupted after murder".)

A `say` step may hold a list of phrases, each with a `when`, and a last phrase with none for every other case. (Claude's drafting: the spelling. It is the form a topic row already has: two phrases whose conditions can both hold are `analysis.phrase-overlap`, so the order they are written in never decides.) The phrase is chosen at the moment the line is said, not when it was held. A held reaction or beat chooses among its own `phrase … when …` lines in the same way.

(2026-12-25, session e8a778; David: "approve the revised interfaces and build Phase 5", to choice A.) A reaction's or a beat's `when` is read where it stands as the row runs, which is ADR-289's rule for every body, and read again only if the line has to wait. So a line said on the turn its row fires is the one the row picks today, and a `change` written after it does not alter it. A row or beat in which no phrase applies as it runs says nothing and is over, as today. A line that waited is chosen again on the turn it could be said. If nothing in the row can apply any more, because the row itself changed what its `when` reads, the line stays held; the author's remedy is a last phrase with no `when`, and the guide says so.

```
say to Cara:
  phrase alice-warns-cara when Alice can see Cara and after-murder and Alice is not interrupted
  phrase alice-was-going-to-say when Alice is interrupted and Alice is asked
  phrase alice-tries-again when Alice is interrupted and Alice is not asked
  phrase alice-speaks
```

`<person> is asked` is new, beside `is interrupted` (D6). It is true while she answers the player's asking for her held line (D5), and gives way to a declared state of the same name in the same way. It can be used only about the speaker, in a line that can be held, and is an error anywhere else, because it would never be true there. The overlap check knows that someone who is asked is also interrupted, so `when Alice is asked` and `when Alice is not interrupted` can stand together. `say:` with nobody named takes a list too. `say <phrase> to <person>` on one line stays as it is.

**An author can let a line go, or keep it back.** (2026-12-25, ruling 5. Claude's drafting: the spelling.)

```
say to the player:
  hold their tongue when Alice is interrupted and Alice is not asked
  phrase alice-speaks
```

`hold their tongue` is an entry in the list like a phrase. When it is the one chosen, nothing prints and the line is dropped: a goal moves on, and a reaction is over. The words are the ones an `initiative` row already has.

The last phrase without a condition may be left out. When nothing in the list applies, the line is not said and stays as it is: the goal stays on the step, and a held line stays held. That is how an author keeps someone quiet until later while the player can still ask:

```
say to the player:
  phrase mina-confesses when act-two and Mina is not asked
  phrase mina-admits-it when Mina is asked
```

**D5. The player frees the line by asking her directly.** (David: "unless the PC asks her directly", and on Q-6, 2026-12-24, that the commands that exist now are enough: "b".) `talk to alice` gives her held line before a thread's next beat, and a thread's beat before her usual greeting. If she is in a conversation that refuses the player, that refusal comes first, as it does now. If nothing in her list applies when she is asked, she gives what she would have given without a held line. A question already open keeps its answers: `yes`, `no` and the listed words reach it as they do now, and `talk to` does not.

With no person named, `go on`, `continue`, `tell me more` and `and?` go first to a thread that is running with the player, then to the held line with the highest priority, then by file order. They pass over anyone `talk to` could not reach. (2026-12-25, ruling 8.) `ask alice about the kitchen` is answered from her topics, and her line stays held through that turn (D1).

`talk to` reaches anyone in the same room. Today it compares what each person is directly in or on, so someone on a sofa is "too far away" (`packages/stdlib/src/actions/standard/talking/talking.ts`, the `too_far` refusal).

A line meant for another character becomes a reply to the player when the player asks for it, and the author writes that reply as one of the step's phrases. (David, 2026-12-24, on Q-5: "PHRASE-X when player asks Alice about nothing after interuption: "I was going to tell Cara she shouldn't go in the kitchen." (so the original comment directly to Cara turns into a reply to the PC but for Cara's knowledge)".) It is said to the player in Cara's hearing, so it does what the first line was for: if Cara sees Alice say it, or hears the words (at `full` or `muffled`, ADR-401), the goal moves on and Alice does not say it to her again. If Cara does neither, because she is elsewhere, the goal stays on the step and Alice still means to tell her, but the line is no longer held: `is interrupted` is false, and `talk to alice` gives her usual reply. (2026-12-25, ruling 2.)

A held line given on asking always raises its two events and its sound, also when the player is in a conversation with someone else. If it ends in a question, the other conversation is closed first, when it yields. A goal that ends in a confession releases its pressure on this path as it does on the other.

(2026-12-25, session 9daf73; David: "approve the revised interfaces and build Phase 6".) When `hold their tongue` is the entry chosen as the player asks, the line is dropped as D4 says, and she gives what she would have given without a held line. A line that needs a conversation with the player, because it ends in a question or is a thread's beat, stays held while the player is in one that does not yield. A claim that a goal's line makes is recorded when it is said, as a reaction's and a beat's are; before this it was not recorded at all. (David, the same day: "b", to fixing it here.)

**D6. `<person> is interrupted` is true while a line of theirs is held because someone interrupted them.** (David, 2026-12-24: "draft the ADR with `is interrupted`".) It stays true until the phrase has been chosen, so the list can read it, and is false before anything the line causes runs. `is asked` ends at the same moment. It is an ordinary condition, so it works wherever `while` and `when` do. A person who declares a state of their own named `interrupted` keeps it, and the word then reads that state, as mood words already give way to a declared state (`packages/chord/src/analyzer.ts:9048-9054`). The platform writes no cue: a story that says nothing about it shows nothing. The guide teaches `interrupts` and a `phrase detail` line together, because the detail line is how the player learns there is something to ask.

(2026-12-25, session 9daf73; David: "proceed", to the plan's Phase 7.) A declared state wins its word for a mood, a threat and a pressure band as well. Until then only `interrupted` and `asked` gave way to it while the person was in another state. A test card and a claim can say `<person> is interrupted`, or name a mood, a threat or a pressure band, and ask the story for the answer.

**D7. An interruption stops a fact from being passed.** (David, 2026-12-24, on Q-3: "b".) When the interrupted person was about to tell another character a fact, nothing prints, the listener does not learn it, and the teller tries again on a later turn, as a character who spreads what they know does now. (Claude's drafting: such a telling is not a held line. There is no phrase to ask for, so `talk to alice` does not give it and `is interrupted` is not true because of it.)

Facts are still passed before goals run, because goals read what people know, so a goal that starts on hearing a fact starts on the same turn, as it does today. A teller is stopped only by someone who was already ready to speak before facts were passed. (2026-12-25, ruling 6.) The platform settles D3 once at that point, for this purpose only, and again at step 6 of D1 for the lines themselves. No row has run at that point, so a reaction counts as ready when a matching row has a phrase in it. The two can differ when a fact starts a goal on that turn; the teller who was stopped tries again later. The line that tells of a fact prints after the lines authors gave a priority. A teller stops nobody.

(2026-12-25, session 85bd59; David approved the plan's recommendation on Q2.) The check before facts reads the `interrupts` conditions it needs itself, and only in a room where someone would pass a fact on that turn. D1's one reading, after goals act, still decides the lines. A random condition can therefore be drawn twice on such a turn. The check puts Chord's random stream back afterwards, so later draws do not move.

### On paper

The new words are `interrupts Alice:` with its phrase, the list of phrases under `say`, `is interrupted` and `is asked`. With those left out, the listing compiled and played on 2026-12-25, and the `phrase detail` line was played on 2026-12-24 with a declared state in place of `is interrupted`. Both phrase lists in this record passed today's overlap check on 2026-12-24, with declared states in place of the two new words.

The story state `met` makes each goal start once. With `active when the player is in the Drawing Room`, both goals would start again each time the player came back.

```
story
  title: Drawing Room
  authors:
    T
  id: drawing
  story-version: 0.0.1
  states: before-meeting, met

define personality strong-willed
define personality timid

before the game starts
  change the player to the detective
end before

create the Hall
  a room
  north to the Drawing Room

  A hall.

create the Drawing Room
  a room
  south to the Hall

  A drawing room.

  after the player entering, once
    change the story to met
  end after

create the detective
  a person, playable
  in the Hall

  A detective.

create William
  a person, proper, strong-willed
  in the Drawing Room
  interrupts Alice:
    phrase william-cuts-in

  A broad man.

  goal give-his-alibi, medium
    active when met
    say william-alibi to the player
  end goal

create Alice
  a person, proper, timid
  in the Drawing Room

  A slight woman in grey, close to the window.

  phrase detail while Alice is interrupted:
    Alice clearly has something to say. She's staring at you intensely.

  goal tell-what-she-saw, medium
    active when met
    say to the player:
      phrase alice-answers when Alice is interrupted and Alice is asked
      phrase alice-tries-again when Alice is interrupted and Alice is not asked
      phrase alice-saw-someone
  end goal

define phrase william-cuts-in
  "I'm sorry, Alice, I must speak first."
end phrase

define phrase william-alibi
  "Detective, I can assure you no one was in the kitchen at the time of
  the murder."
end phrase

define phrase alice-saw-someone
  "I heard the kitchen door, Detective. Just before the scream."
end phrase

define phrase alice-answers
  "He's wrong, Detective. I heard the kitchen door, just before the
  scream."
end phrase

define phrase alice-tries-again
  "Detective, please. I heard the kitchen door."
end phrase
```

What it would print when the player asks at once:

```
> north
Drawing Room
A drawing room.

You can see William and Alice here.

"I'm sorry, Alice, I must speak first."

"Detective, I can assure you no one was in the kitchen at the time of the murder."

> talk to alice
"He's wrong, Detective. I heard the kitchen door, just before the scream."
```

And when the player looks at her first. William has nothing more to say, so her goal goes on by itself at the end of that turn:

```
> look at alice
A slight woman in grey, close to the window. Alice clearly has something to say. She's staring at you intensely.

"Detective, please. I heard the kitchen door."
```

Today `talk to alice` in this story prints "Alice doesn't respond."

## Alternatives not taken

- **Print the second line and leave the order alone.** It fixes the lost line, but the order would still be an accident of the file or of entity ids.
- **Make the second speaker wait a turn.** An author who wants someone silenced can now say so. Waiting would delay lines nobody asked to delay.
- **Drop an interrupted line for good.** David's scenario needs it kept. An author who wants it dropped writes `hold their tongue`.
- **Keep the line until the player asks, however long that is.** David's first ruling, replaced by his answer to Q-7. An author who wants it writes a list with no phrase for the other case.
- **Add `ask alice` and `ask alice what she was going to say`.** Offered in Q-6 and not taken. Both answer "Ask it where?" today, and still will.
- **Put `interrupts` on a goal.** William would have to repeat it on every goal and reaction. A `while` narrows it when one moment is meant.
- **A row for each case under `say`**, `on asking:` and `on resuming:`. It covers two cases only, and an author who also wants the line to change after the murder would need conditions as well.
- **Only the highest-priority person reacts to an act.** It keeps today's limit of one, but it silences people with no `interrupts` written.
- **Settle facts together with the lines.** Every goal that starts on hearing a fact would start a turn later, in stories that never use `interrupts`.
- **An open question answers `talk to` first.** A question accepts only its listed answers, so the player would read "William doesn't respond."
- **`after hearing` answers to any phrase in a list.** It names one phrase key today. An author whose reworded reply should also teach Cara something writes a clause for that phrase.

## What changes in each package

- **chord**: the `interrupts` line, the two condition words, the phrase list under `say`, `hold their tongue` in it, the priority word on `initiative` rows and `define conversation`, and the errors of D3 and D4. `chord.ebnf` and its pinned hash change with it. A list changes the shape of the `say` step in the Story IR, so `IR_FORMAT` moves.
- Near misses get messages that show the right form: `say x to the player when …`, `interrupts Alice and Cara`, `interrupts everyone`, a priority word before a strength word, and a priority word on a row whose body is only `hold their tongue`.
- **world-model**: held and waiting lines are kept on the character model, so a save, a restore and an undo carry them. Each records where it came from (the goal, the reaction row or the thread, which is also what keeps it to one per source), who it is for, its phrase or list, its priority, the question that follows it if there is one, and whether another person interrupted it. It is plain data. A save made before this has none, and loads as if nobody held a line.
- **character**: the settling step, and the split of goals, reactions and threads into what acts and what speaks.
- **story-loader**: a reaction or beat runs once and hands back its line and question unsaid. The two condition words are read here.
- **stdlib**: the talking action and `go on` ask the character runtime whether someone holds a line, beside the question they already ask about threads.
- **Stories written in TypeScript** get D1, D2 and the holding of lines without a change. The character builder gains `interrupts`, and its goal's `say` takes the same list. A goal suspended by the builder's own `interruptedBy` does not release a held line until it is resumed.

## Consequences

- The goal, reaction and thread lines of one turn go through one step that decides who speaks. Today each kind is handled in its own pass, and a reaction's row runs before it is known whether its line can be said (`packages/story-loader/src/runtime/dialogue.ts:570-602`).
- A goal moves past a `say` step when the line is said, not when it is attempted.
- Lines that are lost today will print, and several people can react to one act. Stories where several people speak on one turn may print them in another order. The plan's census lists every line that moves. The paper test found one real story with several speakers on a turn, The Alderman.
- Conditions are read in a new order, so a story that uses `one chance in n` or random phrases can draw differently from the same seed. The census covers this too.
- A reaction's row can run in two parts: its other statements at once, and its line on a later turn. An author who writes a statement after the line cannot count on the line having been heard. The guide says so.
- A `change` in a reaction's row does not affect who interrupts whom on that turn, because those conditions were read first.
- What characters know can depend on who was talking in the room, when an author wrote `interrupts`.
- Talking to William uses up his line, and his goals then pause for up to four turns, so Alice may speak on the next turn. An author who wants her held longer writes it in her list.
- The cue that someone has something to say may last one turn. The guide advises that the cut-in phrase name the person interrupted, and that the cue be a `phrase detail` line, since `phrase present` is printed before the line it describes.
- A listener who sees the speaker has been told, also when asleep or deaf, because that is how perceiving a line works now.
- The character model already has a goal flag named `interrupted`, set by the TypeScript goal builder's `interruptedBy`, and it means something else. The code for this record uses the word `held`.
- Chord's next version is a minor one.
- A goal whose line is held no longer keeps the person's other goals from running. Today only the first active goal acts on a turn (`packages/character/src/goals/goal-sub-step.ts:114`).
- Issue 1031 (a goal's `say` prints `variantses` for a phrase with variants) must be fixed first or with this, because held lines and cut-in phrases use that path.
- ADR-310 D8 and D16, and ADR-320 D7, D10a and D14, each carry a dated note that points here, written when this record was accepted. None of them is replaced.

## Acceptance

Each criterion names where it is tested.

1. The four lost-line cases in Context each print every line, each with its two events and one sound (character).
2. Two goals to speak to one person print in priority order whichever person is created first, and in file order when the words are equal (story-loader, real engine).
3. The listing above compiles and plays as printed, in both ways it is played. After `south` and `north` nobody repeats a line (chord; story-loader, real engine).
4. While a line is held there is no line event and no sound for it, no `after hearing` runs, and the goal is still on that step. After `talk to alice` `alice-answers` has been said once and the goal has moved on. With no asking, `alice-tries-again` is said on the first turn William is silent, and on the turn he leaves; while he speaks every turn it stays held. With one phrase and no list, both cases say it (character; story-loader).
5. On a turn when Alice has nothing to say, William's line prints without his cut-in phrase. In different rooms, both lines are said (story-loader).
6. Two people who interrupt each other: the higher priority speaks and the other is held. A chain, where A interrupts B and B interrupts C and all three are ready: A and C speak and B is held, and with A `low`, B `critical` and C `high`, C's line prints before A's. William and Alice, both `low`, interrupt each other and William also interrupts a `critical` third person: William speaks and the other two are held (character).
7. `ask alice about` a topic answers it and leaves the line held, and her held line does not print on that turn. It prints on the next turn nobody interrupts her, without waiting out the four-turn pause (story-loader, real engine).
8. A save taken while a line is held restores it: `is interrupted` is still true and `talk to alice` gives the line. Undo does the same (story-loader, real engine).
9. A person with a declared `interrupted` state reads that state; `is interrupted` on something that is not a person is an error, and so is `is asked` outside a line that can be held (chord).
10. The Dungeo chain and unit transcripts and the test stories are compared line by line with the commit before, and any line that moves is reviewed (repository).
11. A `critical` reaction speaks before a `high` goal, and one with no word speaks after it; the same for a thread. An unknown priority word on either is an error that lists the words allowed there (chord; story-loader, real engine).
12. An interrupted reaction with `change`, a line and `then asks`: the change is in effect that turn, and no line is said and no question is open. After `talk to alice` the line is said, the question is open, and the change has not run a second time. A thread's beat does the same, and the thread is on that beat until then (story-loader, real engine).
13. A character interrupted on the turn they would pass a fact: nothing prints, the listener does not know the fact, `is interrupted` is false and no cut-in phrase prints. On the first later turn nobody interrupts them, the listener learns it and its line prints once. With no `interrupts` in the story, a goal that starts on hearing a fact starts on the turn the fact is passed, and a teller with three facts passes all three that turn (character; story-loader).
14. While her line is held, a `critical` goal walks Alice to another room: she goes, `is interrupted` stays true, and that line is not said there. When she and the player are in one room again and nobody interrupts her, `alice-tries-again` is said once (story-loader, real engine).
15. A `say` with a list says the phrase whose condition holds when the line is said, including on a story state that changed while it was held; two that can both hold are an overlap error; `when Alice is asked` beside `when Alice is not interrupted` is not one (chord; story-loader, real engine).
16. A line held for Cara and asked for by the player: with Cara in the room the reply prints once, the goal moves on, and Alice says nothing more to Cara about it. With Cara elsewhere the reply prints, the goal is still on the step, `is interrupted` is false, and a second `talk to alice` gives her usual reply. When Alice and Cara meet, she says it to Cara (story-loader, real engine).
17. A line held for Cara, who is then removed: the line is dropped, `is interrupted` is false, and Alice's next line is said. While Cara is only elsewhere, Alice's other lines are said (story-loader, real engine).
18. Two people with a row for the same act both react, in priority order. With `interrupts` between them, one speaks and the other's line is held (story-loader, real engine).
19. One person with a `high` goal line and a `medium` reaction line, interrupted by nobody: the goal's line on this turn, the reaction's on the next, and `is interrupted` false throughout. A row that fires twice while its line waits says it once (character; story-loader).
20. William speaks on three turns running while Alice is held: his cut-in phrase prints on the first only. With two people first held on one turn, one cut-in phrase prints (story-loader).
21. `hold their tongue` chosen for a held line prints nothing, and the goal moves on. A list in which nothing applies leaves the line held, and the player's asking gives the phrase for it (chord; story-loader, real engine).
22. `go on` while William's thread is running and Alice holds a line gives William's beat. With no thread, two held lines come by priority. `talk to alice` reaches her on a sofa (stdlib; story-loader, real engine).
23. William cannot break into a `blocking` conversation: he says nothing, and Alice is not held (character).
24. Each error of D3 is reported, and each near miss gets its own message (chord).
25. A line held to the player, asked for while the player is in a conversation with William, raises its two events and its sound, and Cara's `after hearing` for that phrase runs (story-loader, real engine).

## Session

Session 69ba9d, 2026-12-24, and session 85bd59, 2026-12-25, branch `main`.
