# Friction log: e036-mirror-court

### F1 — Speaking lets the echo slip
- Kind: said-awkwardly
- Topic: behavior/what-a-clause-can-bind
- Construct: a held thing reacts to its holder talking to anyone
- Found by: writer
- Wanted: If you speak to anyone while you hold a loose echo, it slips out of your mouth and goes back to the room it came from.
- First attempt:
```chord
define trait loose-echo
  data
    home: entity

  after asking, telling, talking anything as the asker while the player has it
    move it to its home
    phrase echo-slips
  end after
end trait
```
- What happened: `` `asker` is not a role of `asking` — roles: (none). `` and the same for `telling` and `talking`. The act of speaking names no speaker a held thing could watch for, so the rule cannot sit on the echo it is about. It had to go on the people instead, as a trait every person carries.
- Final form: e036-mirror-court.story:66
```chord
define trait courtier
  after the player asking, telling, talking
    each player-room
      change the match to voiced
    end each
    each held-echo
      phrase echo-slips
    end each
    move the passing sentence to the Robing Room when the player has the passing sentence
    move the small promise to the Nursery when the player has the small promise
  end after
end trait

```
- Cost: the rule about echoes lives on the four people, and a fifth person without the trait would silently break it
- Changed the puzzle: no

### F2 — A room that keeps your voice
- Kind: said-awkwardly
- Topic: world/states
- Construct: change the state of whichever room the player is in
- Found by: writer
- Wanted: When you have talked to someone in a room, your own voice stays there.
- First attempt:
```chord
define trait resonant
  states, reversible: hushed, voiced

  after the player asking anyone
    change the player's location to voiced
  end after
end trait
```
- What happened: ``No entity named `player's location`.`` `player's location` can be a place to move to, but its state cannot be changed. A one-line condition that is true of the room the player is in, and an `each` over it, says the same thing. It works well once found, but reads as a loop over a list that always has one member.
- Final form: e036-mirror-court.story:41
```chord
define condition player-room: it is a resonant and the player is in it
```
- Cost: a named condition and an `each ... end each` round one line, twice (once for the player and once for the keeper)
- Changed the puzzle: no

### F3 — Every room has its own echo to listen to
- Kind: read-well
- Topic: world/per-entity-phrase-overrides
- Construct: one listening clause on a trait, one phrase override in each room
- Final form: e036-mirror-court.story:326
```chord
  phrase hanging-echo:
    [voice:Not that pan. Not that pan. What did I say about that pan?]
```

### F4 — Warned at the gate, then let out
- Kind: cannot-be-said
- Topic: flow/endings
- Construct: refuse the first attempt at an exit and allow the second
- Found by: writer
- Wanted: Going back out through the gate ends the embassy; you are warned the first time and allowed out the second.
- First attempt:
```chord
create the Embassy Gate
  a room
  south to the Low Road

  on the player going south
    first time
      refuse gate-warns
    second time
      lose went-home
  end on
```
- What happened: `` `on the player going south` — `the player going` is not the player or a character. `` and ``Refusal inside a `first time` block — it never fires, because refusals are decided before any branch runs.`` An exit has no clause of its own, and a refusal cannot also change the state that would let the second try through. A blocked exit has the same limit: `south is blocked while ...` can never unblock itself.
- Final form: e036-mirror-court.story:220
```chord
create the Low Road
  a room
  south to the Long Road Home

  You are outside. The road runs south between dry ditches to the Low
  Marches, four days off. The gate is still open to the north. Another
  step south and your embassy is over, with nothing to show for it.

```
- Cost: an extra room outside the gate, whose description is the warning, and another whose only job is to end the story
- Changed the puzzle: yes, you can step outside and come back; the second step south ends the embassy

### F5 — A freed echo goes to one of three places
- Kind: said-awkwardly
- Topic: tooling/migrating-from-removed-constructs
- Construct: if / else over where the player is standing
- Found by: writer
- Wanted: The small promise freezes in the cold cellar, and anywhere else it goes home.
- First attempt:
```chord
  after the player dropping
    if the player is in the Ice Cellar and the wind shutter is open
      remove the small promise
      move the small bead to the player
      phrase promise-freezes
    else
      move the small promise to the Nursery
      phrase echo-goes-home
    end if
  end after
```
- What happened: `` `if` was removed — use a `must` requirement for guards, a statement `when` suffix for conditionals, or `select` for branching. `` The message is clear. But two outcomes of three lines each need a `when` on every line, spread over an `on` clause (to replace "Dropped.") and an `after` clause (to move the thing).
- Final form: e036-mirror-court.story:552
```chord
  on the player dropping
    phrase promise-freezes when cellar-bitter
    phrase promise-not-cold when the player is in the Ice Cellar and not cellar-bitter
    phrase echo-goes-home when not the player is in the Ice Cellar
  end on

  after the player dropping
    award promise-frozen when cellar-bitter
    move the small bead to the player when cellar-bitter
    remove the small promise when cellar-bitter
    move the small promise to the Nursery when not cellar-bitter
  end after

```
- Cost: `cellar-bitter` or its opposite is written six times in one block, and the reader has to pair them up again
- Changed the puzzle: no

### F6 — The keeper's round, again and again
- Kind: said-awkwardly
- Topic: characters-and-conversation/goals
- Construct: a goal that starts over when it is finished
- Found by: writer
- Wanted: The echo keeper goes round five rooms on his own, for ever, sweeping what has been said.
- First attempt:
```chord
  goal the-round, low
    seek the Colonnade
    act keeper-sweeps
    seek the Mirror Court
    act keeper-sweeps
    seek the Moth Gallery
    act keeper-sweeps
    seek the Sweeping Room
  end goal
```
- What happened: it compiled, and in a scratch story the keeper went round once and stopped for good. A goal is done when its last step is done, and nothing in the guide's page on goals says so or offers a way to begin again. `patrol`, which the guide mentions only on the page about plugins, does what was meant.
- Final form: e036-mirror-court.story:1095
```chord
  a person, scenery, listener, courtier, patrol with route [the Sweeping Room, the Colonnade, the Mirror Court, the Throne Room, the Mirror Court, the Moth Gallery, the Chapel of Oaths, the Moth Gallery, the Mirror Court, the Colonnade] and wait-turns 3
```
- Cost: the sweeping could no longer be a step of the plan, so it moved to an every-turn clause and a `when the echo keeper moves` clause
- Changed the puzzle: no

### F7 — The queen walks with you
- Kind: said-awkwardly
- Topic: characters-and-conversation/goals
- Construct: a person who follows the player from a certain moment
- Found by: writer
- Wanted: If you ask in a way that spares her pride, and she is warm, she comes with you.
- First attempt:
```chord
create the queen
  a person, follower while the queen is coming
```
- What happened: ``Conditional composition isn't supported for `follower` — move the condition inside the trait (`on the player <action>` clauses can test it) or split the behavior.`` `follower` is the platform's own trait, so there is no inside for an author to move the condition to. A goal with `seek the player` ended as soon as she was in the same room (scratch story).
- Final form: e036-mirror-court.story:23
```chord
  on every turn while the queen is coming and not the queen is here
    move the queen here
    phrase queen-walks when not the player is in the Still Room
    phrase queen-enters-stillness when the player is in the Still Room
  end on
```
- Cost: a state, and a story-wide every-turn clause that puts her beside the player
- Changed the puzzle: no

### F8 — A round that lingers
- Kind: said-awkwardly
- Topic: characters-and-conversation/goals
- Construct: a patrol that stays some turns in each room
- Found by: writer
- Wanted: The keeper stays long enough in a room to be spoken to.
- First attempt:
```chord
  a person, courtier, patrol with route [the Sweeping Room, the Colonnade, the Mirror Court, the Moth Gallery, the Chapel of Oaths] and wait 3
```
- What happened: `` `wait` is not a `patrol` field — known fields: route, loop, wait-turns, can-move, announces-movement, allowed-rooms, forbidden-rooms. `` The message is a good one, and is the only place I met `wait-turns`. Before it, I had written each room three to six times over in the route, which also works. The round goes out and back, and the way back has to be written out room by room.
- Final form: e036-mirror-court.story:1095
```chord
  a person, scenery, listener, courtier, patrol with route [the Sweeping Room, the Colonnade, the Mirror Court, the Throne Room, the Mirror Court, the Moth Gallery, the Chapel of Oaths, the Moth Gallery, the Mirror Court, the Colonnade] and wait-turns 3
```
- Cost: a route of ten names for six rooms. The keeper's round also gained the Throne Room, which the intent does not list, so that your voice there is swept too
- Changed the puzzle: no

### F9 — Ninian comes to trust you
- Kind: diagnostic-misled
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: change what one person feels toward another during play
- Found by: writer
- Wanted: He begins unsure of you and warms if you are kind to him.
- First attempt:
```chord
  after the player giving Ninian
    make Ninian feel trusts toward the player
    phrase ninian-eats
  end after
```
- What happened: ``Expected `wear`, `take off`, `know`, `remember`, `forget`, `stop remembering` or `start remembering` after the actor in the `make` statement.`` Nothing in it says that `change feeling` exists, and the guide's page on feelings never says a feeling can change. I had already built the whole thing on two states, `unsure` and `trusting`, when a runtime message about something else (F20) mentioned `change feeling`. My guess at it, `change feeling to trusts toward the player`, got ``Expected `toward <entity>` in the `change feeling` statement`` with the words `toward the player` standing on the line. The right order was in the EBNF. The same feeling is `feels trusts toward the player` when read. A test card cannot read it either: `Could not parse expression: Ninian feels trusts toward the player`.
- Final form: e036-mirror-court.story:1050
```chord
    change feeling toward the player to trusts
```
- Cost: two states written and thrown away, and no `=` line can check the result
- Changed the puzzle: no

### F10 — Whichever echo you hold goes to its own home
- Kind: said-awkwardly
- Topic: behavior/what-a-clause-can-bind
- Construct: a data field read through `the match`
- Found by: writer
- Wanted: Whichever loose echo you hold goes back to the room it came from.
- First attempt:
```chord
define condition held-echo: it is a loose-echo and the player has it

    each held-echo
      phrase echo-slips
      move the match to the match's home
    end each
```
- What happened: ``No entity named `match's home`.`` A trait can hold `data home: entity`, and inside the trait `its home` reads it, but the match of an `each` cannot be asked for it. So each echo's home is written out by name in the people's trait.
- Final form: e036-mirror-court.story:74
```chord
    move the passing sentence to the Robing Room when the player has the passing sentence
    move the small promise to the Nursery when the player has the small promise
```
- Cost: one line for each echo, in a trait that should know nothing about either, and the home written again in each echo's own `dropping` clause
- Changed the puzzle: no

### F11 — One gift is right and the rest are refused
- Kind: said-awkwardly
- Topic: behavior/on-and-after
- Construct: a person who turns down every gift but one
- Found by: writer
- Wanted: The oath may be given to the queen; anyone else hands it back, and so with the beads.
- First attempt:
```chord
  on the player giving anyone but the queen
    refuse not-theirs
  end on
```
- What happened: `` `but` acts on one thing, so this head cannot name `the queen` as a second. `` There is no head for "anyone else". A general `on the player giving` beside a named one always wins (K34), so the oath has one clause for each person in the story.
- Final form: e036-mirror-court.story:817
```chord
  on the player giving to the queen
    refuse when the queen is in the Throne Room: oath-not-here
    the queen must be in the Still Room: oath-not-yet
    phrase oath-taken-up
  end on

  after the player giving to the queen
    phrase ninian-own-words when Ninian feels trusts toward the player
    win oath-spoken
  end after

  on the player throwing
    refuse not-to-give
  end on

  on the player giving to Lord Vesper
    refuse vesper-wants-terms
  end on

  on the player giving to Ninian
    refuse not-to-give
  end on

  on the player giving to the echo keeper
    refuse not-to-give
  end on

create the Chapel of Oaths
```
- Cost: three refusing clauses for one sentence of intent, and a new person would have to be added by hand
- Changed the puzzle: no

### F12 — Ask the keeper for his bell
- Kind: diagnostic-misled
- Topic: behavior/on-and-after
- Construct: a clause for "ask someone for something"
- Found by: writer
- Wanted: The keeper lends you his handbell if you ask for it.
- First attempt:
```chord
  after the player asking-for
    the echo keeper gives the handbell to the player
    phrase keeper-lends
  end after
```
- What happened: `compile.mjs` said the story was gate-clean, and it then failed to load: ``Error running the tree: `after asking-for it` — no standard action consults `if.action.asking-for`, so this clause would never fire. Check the action word's spelling, or create the verb with `define action asking-for`.`` The word is `asking_for`, with an underscore, which no other word in Chord has. The compiler gives it away only if you follow the advice and define the action. And the clause goes on the bell, not on the keeper who is asked.
- Final form: e036-mirror-court.story:1155
```chord
  on the player asking_for
    phrase keeper-has-lent when not the echo keeper has the handbell
    phrase keeper-lends when the echo keeper has the handbell
    move the handbell to the player
  end on
```
- Cost: three tries; the message's own suggestion leads to a second error
- Changed the puzzle: no

### F13 — She gestures instead of speaking
- Kind: read-well
- Topic: behavior/topic-tables
- Construct: a topic table whose answers are gestures
- Final form: e036-mirror-court.story:943
```chord
define topics for the queen
  about "oath", "her oath", "treaty":
    phrase queen-on-oath
  about "river gates", "gates", "river", "marches":
    phrase queen-on-gates
  about "vesper", "lord vesper":
    phrase queen-on-vesper
```

### F14 — The queen's presence
- Kind: said-awkwardly
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: influence, passive, room, on witnessed
- Found by: writer
- Wanted: People lower their voices near her.
- First attempt:
```chord
  influence majesty, passive, room
    makes mood calm
    phrase majesty-felt on witnessed
  end influence
```
- What happened: it prints when you enter the Throne Room, which is right. It has no way to say "the first time", and it prints again every time the two of you come together, so on the walk to the Still Room she is announced three times by the same sentence: "Even the air is careful round her." One of the three was the turn Ninian came in. A phrase with variants cannot soften it (K32). Taking out `makes mood calm` changed no word of the whole play.
- Final form: e036-mirror-court.story:910
```chord
  influence majesty, passive, room
    makes mood calm
    phrase majesty-felt on witnessed
  end influence
```
- Cost: a sentence that wears out
- Changed the puzzle: no

### F15 — A beat for how Ninian says it
- Kind: read-well
- Topic: characters-and-conversation/manner
- Construct: manner beats chosen by a declared state
- Final form: e036-mirror-court.story:1063
```chord
define manner for Ninian
  when not Ninian feels trusts toward the player:
    beat "He says it to his buttons."
    beat "He glances at the ceiling first."
  when Ninian feels trusts toward the player:
    beat "He licks honey off his thumb."
    beat "He does the voice, too, and does it well."
end manner
```

### F16 — The door's score, earned by the sentence
- Kind: diagnostic-misled
- Topic: flow/endings
- Construct: award a score that another thing declares
- Found by: writer
- Wanted: The listening door is worth ten marks, and letting the sentence go in front of it earns them.
- First attempt:
```chord
create the listening door aka door, bronze ears, ears
  a door, singular, openable, starts closed
  score door-spoken worth 10

create the passing sentence aka sentence
  after the player dropping
    award door-spoken when at-the-door
  end after
```
- What happened: `` `door-spoken` is not a declared score of this owner or the story — did you mean `door-spoken`? `` A score can only be awarded in the block that declares it, and the message offers the same word back.
- Final form: e036-mirror-court.story:404
```chord
create the passing sentence aka sentence
  a thing, singular, loose-echo
  in the Robing Room
  score door-spoken worth 10
```
- Cost: four of the five scores had to move from the thing they are about to the thing whose clause earns them
- Changed the puzzle: no

### F17 — Lord Vesper is in Vesper's Cabinet
- Kind: diagnostic-misled
- Topic: world/creating-things
- Construct: a room whose name begins with a person's possessive
- Found by: writer
- Wanted: Vesper's Cabinet is a room, and he is in it.
- First attempt:
```chord
create Lord Vesper aka vesper, lord
  a person, proper
  in Vesper's Cabinet
```
- What happened: ``Trait `in vesper's cabinet` is not declared (`define trait in vesper's cabinet`) and is not a v1 adjective.`` The real rule is that a placement needs an article, whatever the name. `north to Vesper's Cabinet` needs none. I took it for a fault in the possessive and renamed the room, and only a later test with `in Brown Cabinet` showed the cause.
- Final form: e036-mirror-court.story:617
```chord
  in the Vesper's Cabinet
```
- Cost: "in the Vesper's Cabinet", which is not English
- Changed the puzzle: no

### F18 — Giving the cake to Ninian
- Kind: diagnostic-misled
- Topic: behavior/on-and-after
- Construct: name the person given to, when the name has no article
- Found by: writer
- Wanted: Ninian is given the cake.
- First attempt:
```chord
  after the player giving Ninian
```
- What happened: `` `Ninian` follows `giving` with no article or preposition, so it reads as the action word. Name the other noun with `the`, or with `at`, `for` or `from`: `after the player giving at Ninian`. `` `giving Lord Vesper` got a different one: `` `the player giving Lord` is not the player or a character. `` The answer, `giving to Ninian`, is in the EBNF and in neither message.
- Final form: e036-mirror-court.story:836
```chord
  on the player giving to Ninian
```
- Cost: none, once found
- Changed the puzzle: no

### F19 — He laughs until you know a real secret
- Kind: said-awkwardly
- Topic: behavior/topic-tables
- Construct: exclusive lines through a named condition
- Found by: writer
- Known: K16
- First attempt:
```chord
    phrase vesper-had-it when Lord Vesper is paid
    phrase vesper-laughs when the sealed instructions is sealed
    phrase vesper-pays when secret-ready
```
- Final form: e036-mirror-court.story:47
```chord
define condition secret-ready: the sealed instructions is known and Lord Vesper is bargaining
```

### F20 — The cake makes Ninian content
- Kind: wrong-silently
- Topic: characters-and-conversation/mood
- Construct: change another person's mood from a thing's block
- Found by: writer
- Wanted: Giving Ninian the cake cheers him up.
- First attempt:
```chord
create the honey cake aka cake
  after the player giving to Ninian
    change Ninian to trusting
    change mood to content
    phrase ninian-eats
  end after
```
- What happened: it compiled. In play: ``One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person.`` and everything after that line was lost, the reply included. `change mood` has no way to name whose mood, and in a thing's block there is nobody for it to mean. The compiler knows the block belongs to a cake. The smallest change that cures it is to move the clause into Ninian's block and name the cake there.
- Final form: e036-mirror-court.story:1045
```chord
  on the player giving the honey cake
    phrase ninian-eats
  end on

  after the player giving the honey cake
    change feeling toward the player to trusts
    change mood to content
  end after
```
- Cost: the clause moved to the other noun; the same with the queen and the wooden top
- Changed the puzzle: no

### F21 — A sentence hangs in the air where it was spoken
- Kind: cannot-be-said
- Topic: world/per-entity-phrase-overrides
- Construct: `phrase present` on a thing that can be carried
- Found by: writer
- Wanted: The room says that a sentence hangs there, and stops saying so when you have taken it.
- First attempt:
```chord
  phrase present:
    A sentence hangs beside the smallest robe, where the queen once spoke it.
```
- What happened: the line printed in every room I carried the sentence through, and in its own room it stood beside "You can see a passing sentence here." A gate, `while not the player has the passing sentence`, cured the first. Nothing cured the second: `unlisted` is accepted on a thing and does nothing (scratch story: `a thing, singular, unlisted` is still listed), and `scenery` would stop it being taken. No guide page explains `present` that I could find.
- Final form: e036-mirror-court.story:404
```chord
create the passing sentence aka sentence
  a thing, singular, loose-echo
  in the Robing Room
  score door-spoken worth 10

  There is nothing to see. In the mouth it feels like a warm coin, and it
```
- Cost: the line was dropped, and the plain listing says it instead
- Changed the puzzle: no

### F22 — The queen is here
- Kind: platform-defect
- Topic: world/people
- Construct: a person known by an office, there being only one
- Found by: writer
- Wanted: You can see the queen here.
- First attempt:
```chord
create the queen aka her majesty, majesty
  a person, proper, courtier, sovereign
```
- What happened: without `proper`: "You can see a queen here." and "You can see an echo keeper here." With `proper`: "You can see queen here." Neither is a sentence this palace would use, for there is one queen. The article I wrote on the `create` line is read by nothing.
- Final form: e036-mirror-court.story:898
```chord
  a person, scenery, courtier, sovereign
```
- Cost: she and the keeper are `scenery`, so that they are not listed, and a `phrase present` says they are there
- Changed the puzzle: no

### F23 — Open the sealed instructions
- Kind: said-awkwardly
- Topic: behavior/on-and-after
- Construct: open a letter that is not a container
- Found by: writer
- Wanted: Opening the letter and reading it are the same act.
- First attempt:
```chord
  on the player reading, opening
    change the sealed instructions to known
    phrase instructions-read
  end on
```
- What happened: it compiled, but the test made from the clause failed: "the standard action refused first: if.action.opening.not_openable". The same clause works on `pulling` and `pushing` without any trait word. The letter had to be made `openable, starts closed`.
- Final form: e036-mirror-court.story:292
```chord
  a thing, plural of sealed instruction, openable, starts closed, keepsake
```
- Cost: two trait words that make a sheet of paper a kind of lid
- Changed the puzzle: no

### F24 — The queen in her chair, or at your side
- Kind: cannot-be-said
- Topic: world/per-entity-phrase-overrides
- Construct: two `phrase present` lines for two states of one person
- Found by: writer
- Wanted: The room shows her sitting in the chair, and afterwards standing beside you.
- First attempt:
```chord
  phrase present while not the queen is coming:
    The queen sits very upright in the big plain chair.

  phrase present while the queen is coming:
    The queen stands beside you with her hand on your arm.
```
- What happened: ``Phrase `queen.present` is declared twice in en-US.`` `phrase detail` may be written twice with two conditions, and `phrase present` may not.
- Final form: e036-mirror-court.story:934
```chord
  phrase present:
    The queen is here, very upright, saying nothing.
```
- Cost: one sentence vague enough to be true in both places
- Changed the puzzle: no

### F25 — Putting a bead in a notch, or on the frame
- Kind: said-awkwardly
- Topic: world/kinds-traits-and-settings
- Construct: a holder that takes both "put in" and "put on"
- Found by: writer
- Wanted: The player may say put bead in frame or put bead on frame.
- First attempt:
```chord
create the oath frame aka frame, notches, notch, stone
  a supporter, singular, scenery
  in the Chapel of Oaths
  holds 4
```
- What happened: "put small bead in frame" was answered "You can't insert things into the oath frame." But "put grey bead in frame" ran the grey bead's own `putting` clause and gave its refusal, so the clause hears `in` and the supporter does not. As a container it takes both words.
- Final form: e036-mirror-court.story:854
```chord
create the oath frame aka frame, notches, notch, stone
  a container, singular, scenery
  in the Chapel of Oaths
  holds 4
  states: bare, begun, halfway, entire

  A bronze frame with three notches in a row. Under them are cut three
```
- Cost: none, but a wrong bead was refused in the story's voice and the right one in the platform's, which reads as the puzzle being broken
- Changed the puzzle: no

### F26 — The bell rings and then the walls answer
- Kind: wrong-silently
- Topic: world/sound-music-and-images
- Construct: `play sound` with a `heard:` line, before a phrase
- Found by: writer
- Wanted: The handbell sounds, and then the walls answer it.
- First attempt:
```chord
    play sound bell-note
    phrase bell-in-gallery when the player is in the Moth Gallery
```
- What happened: the sound's `heard:` line printed last, after the phrase that answers it: "The note comes back from every wall ... The handbell sounds, small and very clear." The order of the two lines in the clause makes no difference to that.
- Final form: e036-mirror-court.story:101
```chord
define trait ringable
  on the player ringing
    play sound bell-note
    phrase bell-in-gallery when the player is in the Moth Gallery
    change the moth hanging to suspected when the player is in the Moth Gallery and the moth hanging is ordinary
    phrase bell-in-stillness when the player is in the Still Room
    phrase bell-comes-back when bell-answered
  end on
```
- Cost: the sound has no line of its own, and each of the phrases begins by saying that the bell sounds
- Changed the puzzle: no

### F27 — She comes after you
- Kind: wrong-silently
- Topic: characters-and-conversation/goals
- Construct: a person's own every-turn clause that moves them to the player and says so
- Found by: writer
- Wanted: When she has agreed to come, she walks into each room behind you, and we see her do it.
- First attempt:
```chord
  on every turn while the queen is coming and not the queen is here
    move the queen here
    phrase queen-walks when not the player is in the Still Room
    phrase queen-enters-stillness when the player is in the Still Room
  end on
```
- What happened: she moved, and neither phrase was printed, though she was standing in front of me. The clause seems to be judged by where she was when it began, a room away. Putting the phrase before the move made no difference. The same five lines in the story header print. This is the same loss as K8, for a person's clause and not a region's.
- Final form: e036-mirror-court.story:23
```chord
  on every turn while the queen is coming and not the queen is here
    move the queen here
    phrase queen-walks when not the player is in the Still Room
    phrase queen-enters-stillness when the player is in the Still Room
  end on
```
- Cost: what the queen does is written in the story header, away from her
- Changed the puzzle: no

### F28 — Vesper goes up to listen
- Kind: read-well
- Topic: characters-and-conversation/goals
- Construct: a goal that begins when the story reaches a point
- Final form: e036-mirror-court.story:970
```chord
  goal hear-the-oath, high
    active when the oath frame is entire
    move to the Listening Loft
  end goal
```

### F29 — Ask the queen to come with you
- Kind: read-well
- Topic: vocabulary/define-phrase
- Construct: new wording that begins with a standard verb
- Final form: e036-mirror-court.story:164
```chord
    ask the target to follow me
    ask the target to come with me
```

### F30 — Say the sentence to the door
- Kind: read-well
- Topic: vocabulary/extend-action
- Construct: a new wording that begins with SAY
- Final form: e036-mirror-court.story:171
```chord
extend action dropping
  grammar
    release the item
    say the item
    speak the item
    let go of the item
    free the item
```

### F31 — The test that rings a bell nobody gave it
- Kind: platform-defect
- Topic: tooling/sharpee-test
- Construct: a derived test for an action whose target must be held
- Found by: writer
- Wanted: A clause that works in play passes its own test.
- First attempt:
```chord
define action ringing
  grammar
    ring the target
  the target must be held
```
- What happened: the test it makes for itself is `ring handbell` in the Sweeping Room, and it fails: "Parse failed: SCOPE_VIOLATION". The bell starts on the keeper's belt, and the test stands the player beside him without giving the player the bell, though the action says `the target must be held`. In real play the clause works (cards bell-answer and bell-elsewhere).
- Final form: e036-mirror-court.story:101
```chord
define trait ringable
  on the player ringing
    play sound bell-note
    phrase bell-in-gallery when the player is in the Moth Gallery
    change the moth hanging to suspected when the player is in the Moth Gallery and the moth hanging is ordinary
    phrase bell-in-stillness when the player is in the Still Room
    phrase bell-comes-back when bell-answered
  end on
```
- Cost: accepted in the puzzles file
- Changed the puzzle: no

### F32 — Vesper is vain, and the keeper does not steal
- Kind: wrong-silently
- Topic: characters-and-conversation/personality-and-temperament
- Construct: personality words and principles with no visible effect
- Found by: writer
- Wanted: He is courteous, vain and patient, and that shows in how he takes what you say.
- First attempt:
```chord
create Lord Vesper aka vesper, lord
  a person, proper, courtier, very vain, cunning, curious
  never breaks a promise
```
- What happened: it compiled. I then took out the personality words, both people's `never` lines, the queen's temperament, the `makes mood` line and Ninian's `knows` line, and played all two hundred or so turns again: not one character of the output changed. The guide's pages say these are read by other layers; none of this story's other layers, which are topics, an exchange, a manner, goals and an influence, reads them.
- Final form: e036-mirror-court.story:959
```chord
  a person, proper, courtier, very vain, cunning, curious
  pronouns he
  in the Vesper's Cabinet
  mood content
```
- Cost: his vanity and the keeper's scruple are only in the prose. The lines are true, so they stay, but they do nothing
- Changed the puzzle: no

### F33 — He comes up the stairs
- Kind: platform-defect
- Topic: characters-and-conversation/goals
- Construct: announces-movement on a patrol, by a stair
- Found by: writer
- Wanted: You see the keeper come into the room and go out of it.
- First attempt:
```chord
  a person, scenery, listener, courtier, patrol with route [the Sweeping Room, the Colonnade, the Mirror Court] and wait-turns 3 and announces-movement true
```
- What happened: "The echo keeper enters from the up." when he climbed from the Sweeping Room, and no line at all when he left a room.
- Final form: e036-mirror-court.story:1095
```chord
  a person, scenery, listener, courtier, patrol with route [the Sweeping Room, the Colonnade, the Mirror Court, the Throne Room, the Mirror Court, the Moth Gallery, the Chapel of Oaths, the Moth Gallery, the Mirror Court, the Colonnade] and wait-turns 3
```
- Cost: the field was taken out, and his own `when the echo keeper moves` clause announces him
- Changed the puzzle: no

### F34 — The keeper leaves without a word
- Kind: said-awkwardly
- Topic: characters-and-conversation/goals
- Construct: another person going out of the room
- Found by: writer
- Known: K18
- First attempt:
```chord
  when the echo keeper moves
    phrase keeper-arrives when the echo keeper is here
  end when
```
- Final form: e036-mirror-court.story:1125
```chord
  when the echo keeper moves
    phrase keeper-arrives when the echo keeper is here
  end when
```

### F35 — Ask the queen for the keeper's bell
- Kind: wrong-silently
- Topic: behavior/on-and-after
- Construct: a clause for "ask someone for something", on the thing asked for
- Found by: reader
- Wanted: The keeper lends you his handbell if you ask for it.
- First attempt:
```chord
  on the player asking_for
    phrase keeper-has-lent when not the echo keeper has the handbell
    phrase keeper-lends when the echo keeper has the handbell
    move the handbell to the player
  end on
```
- What happened: this is what the compile log shows from compile 2 on. The clause is on the bell, so it answers whoever is asked. Scratch copy, with the queen and the keeper both in the Throne Room: `ask queen for bell` prints the keeper's whole reply, "The bell? It's only a bell.", down to "He unhooks it from his belt and hands it over.", and the player has the bell. The queen, who cannot speak, was the one asked. The compiler says nothing. The smallest change that cures it is to move the clause to the keeper as `on the player asking_for the handbell`; then the queen "doesn't seem inclined to hand over the handbell." and the keeper still lends it (scratch copy). That form is in the guide, at the end of the page on `on` and `after`, with an example on a person. F12 says the clause goes on the bell and not on the keeper, which is not so.
- Final form: e036-mirror-court.story:1155
```chord
  on the player asking_for
    phrase keeper-has-lent when not the echo keeper has the handbell
    phrase keeper-lends when the echo keeper has the handbell
    move the handbell to the player
  end on
```
- Cost: one person's reply comes out of another's mouth
- Changed the puzzle: no

### F36 — Any way of speaking to anyone
- Kind: wrong-silently
- Topic: behavior/on-and-after
- Construct: react to the player speaking to a person, whatever the verb
- Found by: reader
- Wanted: If you speak to anyone while you hold a loose echo, it slips out of your mouth.
- First attempt: the line the intent suggests, not one from the log
```chord
  after the player speaking
```
- What happened: there is no one word for speaking to a person, so the head lists the verbs, and any verb left off is missed in silence. ASK FOR is left off. Scratch copy, with the keeper standing in the Throne Room: holding the small promise, `ask keeper for bell` gets the bell and his reply, and the promise is still in the inventory; `ask queen about oath` on a later turn makes it slip. With `asking_for` added to the head it slips on the first. The story's own ways of speaking, `ordering` and `inviting`, are not in the list either.
- Final form: e036-mirror-court.story:67
```chord
  after the player asking, telling, talking
```
- Cost: the rule has a hole that no message points to
- Changed the puzzle: no

### F37 — The same bargain, reached two ways
- Kind: said-awkwardly
- Topic: characters-and-conversation/exchanges
- Construct: one outcome shared by a topic row and an answer
- Found by: reader
- Wanted: You tell Vesper, and he gives you the bead.
- First attempt: the line the intent suggests, not one from the log
```chord
  answer "secret", "my secret", "yes", "army", "no army":
    about "secret"
```
- What happened: the player may tell him the secret unasked, or say it when he asks. I found no form in the primer or the guide that lets an answer lead to a topic row, or gives a group of lines a name, so the bargain is written out twice. The keeper's bell is the same: once as the topic "bell" (line 1136) and once as ASK FOR (line 1155). Those two copies have already drifted. The topic hands the bell over only if he has it, and the other moves it always, so after `drop bell` the player who asks is told "You've had it off me already" and has the bell in hand again (scratch copy).
- Final form: e036-mirror-court.story:1010
```chord
  answer "secret", "my secret", "yes", "army", "no army":
    phrase vesper-laughs when Lord Vesper is bargaining and not secret-ready
    phrase vesper-pays when Lord Vesper is bargaining and secret-ready
    award promise-bought when secret-ready
    move the green bead to the player when secret-ready
    change Lord Vesper to paid when secret-ready
```
- Cost: five lines copied for Vesper, and three for the keeper
- Changed the puzzle: no

### F38 — He pays, and then the bargain is done
- Kind: wrong-silently
- Topic: behavior/the-when-suffix
- Construct: the same `when` on several lines, one of which changes what it tests
- Found by: reader
- Wanted: You tell Vesper, he gives you the bead, and he is paid.
- First attempt: a change made on a scratch copy, not one from the log
```chord
    change Lord Vesper to paid when secret-ready
    award promise-bought when secret-ready
    move the green bead to the player when secret-ready
```
- What happened: each `when` is read as its line is reached, and `secret-ready` includes `Lord Vesper is bargaining`. With the `change` line first it compiled, he said that he tips "a green glass bead into your hand", and there was no bead and no score. The oath could then never be made: seven cards failed. The finished story is right only because `change` stands last. The same holds at line 423, where `award door-spoken when at-the-door` must come before the door opens.
- Final form: e036-mirror-court.story:996
```chord
    award promise-bought when secret-ready
    move the green bead to the player when secret-ready
    change Lord Vesper to paid when secret-ready
```
- Cost: an order of lines that nothing on the page explains
- Changed the puzzle: no

### F39 — The queen offended, and what she was before
- Kind: said-awkwardly
- Topic: world/states
- Construct: two independent facts about one person, each with its own states
- Found by: reader
- Wanted: Being ordered closes her again, but never for good.
- First attempt: a scratch copy, not one from the log
```chord
  states, reversible: withdrawn, warmed, coming
  states, reversible: gracious, offended
```
- What happened: whether she is warmed and whether she is offended are two facts, but in the story they share one list, so taking offence wipes out her warmth. When she is mended the story works out what she was from whether she holds the top. Two `states:` lines in one block compile without a word and still hold only one value: after `order queen` and `bow to queen` she was no longer withdrawn, and `invite queen` skipped "She looks through you" and went on to "She half rises." This differs from K1, where the second list is on a trait. For the same reason, once she is coming she is no longer `warmed`, and examining her stops mentioning the top.
- Final form: e036-mirror-court.story:117
```chord
    change the queen to withdrawn when the queen is offended and not the queen has the wooden top
    change the queen to warmed when the queen is offended and the queen has the wooden top
```
- Cost: her warmth is remembered by an object in her hand
- Changed the puzzle: no

### F40 — Queen, follow me
- Kind: cannot-be-said
- Topic: vocabulary/define-action
- Construct: a command addressed to a person by name
- Found by: reader
- Wanted: If you order her to follow you she is offended.
- First attempt: a scratch copy, not one from the log
```chord
define action ordering
  grammar
    the target, follow me
```
- What happened: ``Unexpected `,` in a grammar pattern.`` The writer played `queen, follow me`, which is how a player gives an order in this kind of game, and it was answered "I don't know the verb "queen"." Neither the primer nor the guide has a form for it that I could find. The order had to be given with the verbs ORDER and COMMAND, which nothing in the story teaches.
- Final form: e036-mirror-court.story:153
```chord
define action ordering
  grammar
    order or command the target
    order or command the target to follow me
    order or command the target to come with me
```
- Cost: the most natural way to offend her is met by a line about verbs
- Changed the puzzle: yes, the slight has to be typed as `order queen`

### F41 — She is here before she comes
- Kind: platform-defect
- Topic: characters-and-conversation/goals
- Construct: another person arriving on the turn the player enters
- Found by: reader
- Wanted: She walks into each room behind you, and we see her do it.
- First attempt: what the compile log shows from compile 9 on
```chord
    move the queen here
    phrase queen-walks when not the player is in the Still Room
```
- What happened: the room's description prints first but shows the room as it stands at the end of the turn. Going south with her: "The queen is here, very upright, saying nothing. The echo keeper is here, sweeping." and only then "The queen comes after you, one hand on the wall." and "The echo keeper shuffles in, broom first". The same happens on each step with her, and with the keeper in the Sweeping Room. Everyone who arrives is seen standing there, and then walks in.
- Final form: e036-mirror-court.story:23
```chord
  on every turn while the queen is coming and not the queen is here
    move the queen here
    phrase queen-walks when not the player is in the Still Room
    phrase queen-enters-stillness when the player is in the Still Room
  end on
```
- Cost: each arrival is told twice, in the wrong order
- Changed the puzzle: no

### F42 — He says it to his buttons, before he says it
- Kind: wrong-silently
- Topic: characters-and-conversation/manner
- Construct: where a manner beat prints
- Found by: reader
- Wanted: Ninian's way of speaking shows round his lines.
- First attempt: what the compile log shows from compile 2 on
```chord
    beat "He says it to his buttons."
```
- What happened: the beat is a paragraph of its own above the line it belongs to: "He says it to his buttons." and then "As my aunt says," says Ninian. "It" has not been said yet. The guide says a beat is printed "alongside the reply" and not that it comes first. A beat has to be written so that it can open the reply.
- Final form: e036-mirror-court.story:1064
```chord
  when not Ninian feels trusts toward the player:
    beat "He says it to his buttons."
    beat "He glances at the ceiling first."
```
- Cost: two of his four beats read backwards
- Changed the puzzle: no

### F43 — What the queen does when you bow
- Kind: said-awkwardly
- Topic: vocabulary/define-trait
- Construct: a trait with one carrier, so that a thing can answer a story's own verb
- Found by: reader
- Wanted: If you ask in a way that spares her pride, and she is warm, she comes.
- First attempt: a scratch copy, not one from the log
```chord
create the queen aka her majesty, majesty
  on the player inviting
    phrase queen-rises
  end on
```
- What happened: `` `on the player inviting` in `queen`'s block would never run: `inviting` is this story's own action ``. The message is clear and names the way round. But giving her the top is answered in her own block and bowing to her is not, and the reader has to know which verbs are the platform's to see why. There is one queen, and `sovereign` names her outright in nearly every line. `ringable` is the same for the one bell.
- Final form: e036-mirror-court.story:113
```chord
define trait sovereign
  on the player bowing
    phrase queen-nods when not the queen is offended
    phrase queen-mended when the queen is offended
```
- Cost: two traits with one carrier each, and the queen's behaviour split between two places 780 lines apart
- Changed the puzzle: no

### F44 — Not to strangers
- Kind: said-awkwardly
- Topic: behavior/topic-tables
- Construct: a person who holds back on several subjects until a condition holds
- Found by: reader
- Known: K23
- First attempt: the line the intent suggests, not one from the log
```chord
  on the player asking
    refuse when not Ninian feels trusts toward the player: ninian-holds-back
  end on
```
- Final form: e036-mirror-court.story:1076
```chord
    phrase ninian-holds-back when not Ninian feels trusts toward the player
    phrase ninian-on-vesper when Ninian feels trusts toward the player
```

### F45 — The queen's mood, kept twice
- Kind: said-awkwardly
- Topic: characters-and-conversation/mood
- Construct: a declared state beside a mood word
- Found by: reader
- Known: K2
- First attempt: what the compile log shows from compile 2 on
```chord
    change the queen to offended
    change mood to angry
```
- Final form: e036-mirror-court.story:123
```chord
    change the queen to offended
    change mood to angry
```
