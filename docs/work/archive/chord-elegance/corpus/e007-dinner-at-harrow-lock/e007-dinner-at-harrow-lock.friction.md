# Friction log: Dinner at Harrow Lock

Line numbers are in `e007-dinner-at-harrow-lock.story` unless a fragment (`canal.chord`, `house.chord`, `yard.chord`) is named.

### F1 — A person has room for only one list of states
- Kind: wrong-silently
- Topic: flow/state-machines
- Construct: states on a person beside a trait's states
- Found by: writer
- Wanted: Captain Rook is a witness (waiting, then heard), and separately he is mistaken about the coat until he is corrected. These are two independent facts about one man.
- First attempt:
```chord
define trait witness
  states: waiting, heard
end trait

create Captain Rook
  a person, proper, witness
  states: mistaken, corrected
```
- What happened: It compiled clean. In play `Captain Rook is waiting` was false from the first turn, so he was missing from the notes list and never gave his card. The test said: `the Captain Rook is "mistaken", expected "waiting"`. Moving the second list into another trait compiled clean too, and only turned it round: `the Captain Rook is "waiting", expected "mistaken"`. There seems to be one slot, and nothing says so.
- Final form: e007-dinner-at-harrow-lock.story:373
```chord
    change the yellow oilskin to disowned when Captain Rook has seen the yellow oilskin
```
- Cost: Rook's belief is kept on the coat, and Hester's grief on the photograph (`states: kept, shared`). Each person can hold one list only.
- Changed the puzzle: no

### F2 — The mood you set is not the mood you can ask about
- Kind: wrong-silently
- Topic: characters-and-conversation/mood
- Construct: change mood, then when a person is that mood
- Found by: writer
- Wanted: Showing Hester the photograph makes her grieve, and from then on she answers more softly.
- First attempt:
```chord
  on the player showing the wedding photograph
    change mood to grieving

  about "edmund":
    phrase hester-edmund-soft when Hester Vane is grieving
```
- What happened: It compiled clean and the soft row never answered. After the turn: `the Hester Vane is "sad", expected "grieving"`. With `change mood to sad` instead: `the Hester Vane is "resigned", expected "sad"`. The mood moves off the word before the player can ask anything, so a row written on that word cannot be reached. The generated test for the row failed as well: `"hester-evening-soft" was not emitted`.
- Final form: e007-dinner-at-harrow-lock.story:189
```chord
    change mood to grieving
    change the wedding photograph to shared
```
- Cost: a state on the photograph that exists only to remember her mood; the mood line now does nothing that can be seen
- Changed the puzzle: no

### F3 — Asking about somebody who is not in the room
- Kind: wrong-silently
- Topic: behavior/topic-tables
- Construct: about a person, entity row, absent subject
- Found by: writer
- Wanted: Ask the Captain what he thinks of the doctor, who is sitting in another room.
- First attempt:
```chord
define topics for Captain Rook
  about Hester Vane: phrase rook-hester
  about Dr Amory: phrase rook-doctor
```
- What happened: It compiled clean. `ask rook about amory` in the kitchen gave his catch-all, "Didn't see it. Won't say I did.", even after the player had met the doctor. With everybody at the table the same kind of row answered. The guide says only that entity rows "resolve like any noun". In a mystery nearly every question is about somebody who is elsewhere.
- Final form: e007-dinner-at-harrow-lock.story:386
```chord
  about "hester", "hester vane", "mrs vane", "the widow": phrase rook-hester
```
- Cost: every person's names are typed out again in every table that mentions them, and can drift from the `aka` words
- Changed the puzzle: no

### F4 — Where Nan last saw the boy
- Kind: cannot-be-said
- Topic: characters-and-conversation/memory
- Construct: where a person last saw something
- Found by: writer
- Wanted: Nan tells you the room where she last saw Jory, from her own memory of her rounds.
- First attempt:
```chord
define topics for Nan Tockett
  about Jory: phrase nan-last-saw with place = where Nan Tockett last saw Jory
```
- What happened: There is no form for it. A memory can be asked whether it holds a thing, and not where the thing was. I keep the place by hand with an invisible object that is moved to Jory whenever Nan can see him, and stays behind when he runs.
- Final form: e007-dinner-at-harrow-lock.story:290
```chord
  on every turn while Nan Tockett can see Jory
    move the last sighting to Jory's location
  end on
```
- Cost: an invisible thing that is nothing in the story; one would be needed for each pair of watcher and watched, so she only knows about Jory, not about "each person" as I meant
- Changed the puzzle: no

### F5 — A trait's data field read from outside the trait
- Kind: wrong-silently
- Topic: characters-and-conversation/memory
- Construct: possessive trait field as a phrase parameter
- Found by: writer
- Wanted: Keep the last room Jory was seen in as a field of his, and say it.
- First attempt:
```chord
define trait sighted
  data
    seen-in: optional entity
end trait

    phrase nan-saw-jory with place = Jory's seen-in when Nan Tockett has seen Jory
```
- What happened: It compiled clean, with the field set from Nan's block and again from the trait's own clause. Asking Nan printed, to the player: `One of the story's rules failed here: Field `seen-in` is not supported here.`
- Final form: e007-dinner-at-harrow-lock.story:345
```chord
    phrase nan-saw-jory with place = the last sighting's location when Nan Tockett has seen Jory
```
- Cost: the field was dropped for the invisible thing of F4
- Changed the puzzle: no

### F6 — A region that speaks every turn says nothing
- Kind: wrong-silently
- Topic: world/regions
- Construct: phrase in a region's on every turn
- Found by: writer
- Wanted: Out of doors there is now and then a line about the fog, as a fact about the whole canal.
- First attempt:
```chord
create the Canal
  a region

  on every turn while one chance in 9
    phrase canal-fog
  end on
```
- What happened: It compiled clean and never printed, not once in any outdoor turn I played, nor with the chance removed, nor with a `landing` line. The clause does run: a `move the windlass to the Mooring` put beside the phrase took effect. Only the words are lost. `after the player entering` on a region does print. This is the guide page's own example.
- Final form: e007-dinner-at-harrow-lock.story:7
```chord
  on every turn while the player is in the Canal and one chance in 9
    phrase canal-fog
  end on
```
- Cost: both regions' weather sits in the story header, away from the regions
- Changed the puzzle: no

### F7 — Fog that is in every room speaks only in the first
- Kind: wrong-silently
- Topic: world/regions
- Construct: on every turn on scenery placed in a region
- Found by: writer
- Wanted: As the region would not speak, let the fog itself, which is scenery in the whole region, speak.
- First attempt:
```chord
create the river fog
  a thing, singular of fogs, scenery
  in the Canal

  on every turn while the river fog is here
    phrase canal-fog
  end on
```
- What happened: It compiled clean and printed in the Barge Cabin, the region's first room, and nowhere else. Changing the condition to `while the player is in the Canal` made no difference. The fog can be examined in every room.
- Final form: e007-dinner-at-harrow-lock.story:7
```chord
  on every turn while the player is in the Canal and one chance in 9
```
- Cost: the same move to the story header as F6
- Changed the puzzle: no

### F8 — A door that two keys open
- Kind: cannot-be-said
- Topic: world/doors
- Construct: lockable with one key or another
- Found by: writer
- Wanted: The wash house key and the coal shed key both open the wash house. That is the whole of the puzzle.
- First attempt:
```chord
create the wash house door
  a door, singular, openable, lockable with the wash house key or the coal shed key
```
- What happened: `[analysis.setting-names-no-entity] `wash house key or the coal shed key` (config `key`) names no entity.` A clause for the second key was refused too, though the player types `unlock door with key`: `[analysis.head-counterpart-one-noun] `unlocking` acts on one thing, so this head cannot name `the coal shed key` as a second.` And `on the player unlocking anything as the key` met `` `key` is not a role of `unlocking` — roles: (none). ``
- Final form: yard.chord:32
```chord
  a door, singular, openable, lockable with the coal shed key, starts locked
```
- Cost: the real wash house key, which Hester holds, would not open the wash house. She never gives it up, so no player can find that out.
- Changed the puzzle: no

### F9 — The message for the second key does not say one key is the limit
- Kind: diagnostic-misled
- Topic: world/doors
- Construct: lockable with one key or another
- Found by: writer
- Wanted: To learn whether a lock may have two keys.
- First attempt:
```chord
  a door, singular, openable, lockable with the wash house key or the coal shed key, starts locked
```
- What happened: `` `wash house key or the coal shed key` (config `key`) names no entity. `` It reads as a misspelt name. Both keys exist. The answer, that a lock takes exactly one key, is not in the message or on the doors page.
- Final form: yard.chord:32
```chord
  a door, singular, openable, lockable with the coal shed key, starts locked
```
- Cost: two more attempts at other spellings before giving up
- Changed the puzzle: no

### F10 — A boat called she
- Kind: cannot-be-said
- Topic: vocabulary/define-pronouns
- Construct: pronouns on a thing
- Found by: writer
- Wanted: Everybody calls the Patient Annie "she", and so does the game.
- First attempt:
```chord
define pronouns vessel
  subject she
  object her
  possessive her
  possessive-pronoun hers
  reflexive herself
end pronouns

create the Patient Annie
  a thing, singular, proper, scenery
  pronouns vessel
```
- What happened: `[analysis.pronouns-person-only] `pronouns` is a person line — `Patient Annie` is not a person.` The message is clear. Boats, engines and cats cannot be she.
- Final form: canal.chord:74
```chord
  The Patient Annie, seventy feet of Midland oak. She is older than you
  are and she has never once hurried.
```
- Cost: she is "she" only in my own prose; the pronoun set was removed, so the story declares none
- Changed the puzzle: no

### F11 — A conscience that never feels the pressure
- Kind: wrong-silently
- Topic: characters-and-conversation/conscience
- Construct: burdened by, and when a person is breaking
- Found by: writer
- Wanted: Being asked about Edmund troubles the doctor, and in the end he slips.
- First attempt:
```chord
  knows edmunds-end, witnessed, certain
  burdened by edmunds-end

  about "edmund":
    phrase amory-edmund-smooth when Dr Amory is not breaking
    phrase amory-edmund-slips when Dr Amory is breaking
```
- What happened: Six askings, and he was still `"clear"`. I tried a row keyed to the topic's own name, `slightly remorseful`, a `temperament` line, `never lies` and `answers honestly`. All compiled and none moved him. The page says the band comes from "what the person is holding and what has been asked of them", and does not say which askings count. The `breaking` row can be written and, as far as I could find, not reached.
- Final form: e007-dinner-at-harrow-lock.story:258
```chord
    first time
      phrase amory-edmund-smooth
    second time
      phrase amory-edmund-slips
```
- Cost: his slip is on the second asking, which is a script and not a conscience. The `knows` and `burdened by` lines stay and do nothing.
- Changed the puzzle: no

### F12 — Somebody walks in and nothing is said
- Kind: wrong-silently
- Topic: characters-and-conversation/goals
- Construct: acting statement goes, inside on every turn
- Found by: writer
- Wanted: Nan is seen to come and go as she works.
- First attempt:
```chord
  on every turn while searching
    select cycling
      Nan Tockett goes south
    or
      Nan Tockett goes east
```
- What happened: She moved, and nothing printed when she came into the player's room or left it. The guide says of this statement that "the player sees it in third person when they are in the room".
- Final form: e007-dinner-at-harrow-lock.story:294
```chord
  when Nan Tockett moves while Nan Tockett is here
    phrase nan-passes
  end when
```
- Cost: a clause for her arriving. Her leaving is still silent.
- Changed the puzzle: no

### F13 — Nan's round
- Kind: said-awkwardly
- Topic: characters-and-conversation/goals
- Construct: a route that repeats and can stop
- Found by: writer
- Wanted: Nan goes round the kitchen, dining room, parlour and landing all night, until the gong is rung.
- First attempt:
```chord
  a person, proper, witness, patrol with route [the Kitchen, the Dining Room, the Parlour, the Landing] while searching
```
- What happened: `[analysis.conditional-composition-unsupported] Conditional composition isn't supported for `patrol` — move the condition inside the trait (...) or split the behavior.` The trait is the platform's, so there is no inside to move it to. A goal runs once and does not go round.
- Final form: e007-dinner-at-harrow-lock.story:298
```chord
  on every turn while searching
    select cycling
      phrase nan-works
    or
      Nan Tockett goes south
    or
      Nan Tockett goes east
```
- Cost: about 35 lines of compass directions, one for each step, that no longer name the rooms she works in. If anything else moves her she walks into walls. Because of this, a failed accusation leaves everybody at the table instead of sending them back.
- Changed the puzzle: no

### F14 — The first empty peg
- Kind: said-awkwardly
- Topic: flow/each-blocks
- Construct: the first of a set, and order inside a set
- Found by: writer
- Wanted: A card hung on the board goes on the highest empty peg.
- First attempt:
```chord
  after the player hanging a card
    move the card to the first empty peg
```
- What happened: There is no form for one member of a set, and a condition about a peg cannot ask whether something is on it. Each peg needs its own condition, and the five moves must be written from the bottom up, because once a card has moved the next line would find a new gap and move it again.
- Final form: e007-dinner-at-harrow-lock.story:75
```chord
    move it to the fifth peg when any on-first and any on-second and any on-third and any on-fourth
    move it to the fourth peg when any on-first and any on-second and any on-third and no on-fourth
    move it to the third peg when any on-first and any on-second and no on-third
    move it to the second peg when any on-first and no on-second
    move it to the first peg when no on-first
```
- Cost: five near-identical conditions, and an order of lines that matters and should not
- Changed the puzzle: no

### F15 — The first card out of place
- Kind: said-awkwardly
- Topic: flow/state-machines
- Construct: branching on conditions, first match only
- Found by: writer
- Wanted: The board tells you the first thing that does not follow.
- First attempt:
```chord
define condition loose-card: it is a passage-card and it is not on a peg
```
- What happened: `select on` reads a state and not a condition, so "otherwise" cannot be said. Each message repeats everything the messages above it ruled out, and the right order is one line naming all five cards and all five pegs.
- Final form: e007-dinner-at-harrow-lock.story:93
```chord
      phrase muddle-supper when the supper card is not in the first peg
      phrase muddle-pump when the supper card is in the first peg and the pump card is not in the second peg
      phrase muddle-tray when the supper card is in the first peg and the pump card is in the second peg and the tray card is not in the third peg
```
- Cost: the same clause copied up to three times. A sixth card would touch every line.
- Changed the puzzle: no

### F16 — People go on talking after the story has ended
- Kind: platform-defect
- Topic: flow/endings
- Construct: a goal's say after lose or win
- Found by: writer
- Wanted: The ending is the last thing said.
- First attempt:
```chord
  goal make-conversation, low
    active when Dr Amory is here
    say amory-on-himself to the player
```
- What happened: After `lose wrong-launch`: "...and Dr Amory lends them his rug for the journey." and then, below it, `"They tell me I have a calming presence," the doctor remarks to the fire.` The same happened after `win`. Steps: ring the gong, go east, accuse Hester.
- Final form: e007-dinner-at-harrow-lock.story:238
```chord
    active when searching and Dr Amory is here
```
- Cost: a condition on the goal that has nothing to do with the goal
- Changed the puzzle: no

### F17 — Reading a book that is chained down prints nothing
- Kind: platform-defect
- Topic: world/doors
- Construct: readable beside attached to
- Found by: writer
- Wanted: The lock book is chained to the desk, and can be read there.
- First attempt:
```chord
create the lock book aka book
  a thing, singular, attached to the keepers desk, readable with text "Nov. 9. ..."
```
- What happened: `read book` printed nothing at all. The test reported `blank output`. Loose, the book is taken first ("(first taking the lock book)"), and as scenery it reads normally.
- Final form: house.chord:155
```chord
  a thing, singular, scenery, readable with text "Nov. 9. Dr A., one crate, marked LINEN. It clinks. The third since September. I shall write to the Company on Friday, and I shall tell him so to his face first, which is only fair."
```
- Cost: the chain is only in the desk's description
- Changed the puzzle: no

### F18 — A grue in 1926
- Kind: platform-defect
- Topic: world/doors
- Construct: the standard message for going into the dark
- Found by: writer
- Wanted: Without a lamp, the coal shed is too dark to go into, in this story's voice.
- First attempt:
```chord
create the Coal Shed
  a room, dark
```
- What happened: `It is pitch dark. You are likely to be eaten by a grue.` Every story with a dark room says this by default. It is another game's joke.
- Final form: e007-dinner-at-harrow-lock.story:488
```chord
override message going-too-dark
  It is black in there, and full of things to fall over. {You} {need} a
  light.
end override
```
- Cost: an override in any story that is not a cave
- Changed the puzzle: no

### F19 — Two states of one thing are not seen as exclusive
- Kind: diagnostic-misled
- Topic: behavior/topic-tables
- Construct: exclusive when conditions on another thing's states
- Found by: writer
- Wanted: One answer while the photograph is kept and another once it is shared.
- First attempt:
```chord
    phrase hester-edmund when the wedding photograph is kept
    phrase hester-edmund-soft when the wedding photograph is shared
```
- What happened: `[analysis.phrase-overlap] `hester-edmund` (line 208) and `hester-edmund-soft` can both match the same state — response conditions must be provably exclusive.` They cannot both match: the photograph has two states and is in one. The same shape on the speaker's own states (`Hester Vane is waiting` and `is heard`) is accepted. The message advises splitting on a state, which I had done.
- Final form: e007-dinner-at-harrow-lock.story:213
```chord
    phrase hester-edmund when the wedding photograph is not shared
    phrase hester-edmund-soft when the wedding photograph is shared
```
- Cost: the first state's name is never used in the story
- Changed the puzzle: no

### F20 — How much the pilot can carry
- Kind: cannot-be-said
- Topic: characters-and-conversation/memory
- Construct: holds on the player
- Found by: writer
- Wanted: The pilot can carry five cards and the evidence besides.
- First attempt:
```chord
create the pilot
  a person
  playable
  holds 30
```
- What happened: `take oilskin` had answered "You're carrying too much already." at ten things. The limit cannot be changed: `[analysis.holds-owner] `holds` bounds what a container, a supporter or a vehicle can hold — `pilot` is a person.`
- Final form: house.chord:155
```chord
  a thing, singular, scenery, readable with text "Nov. 9. Dr A., one crate, marked LINEN. It clinks. The third since September. I shall write to the Company on Friday, and I shall tell him so to his face first, which is only fair."
```
- Cost: the lock book is fixed in place to save a hand. A player who picks up everything will still have to put something down.
- Changed the puzzle: no

### F21 — A way out that turns you round
- Kind: said-awkwardly
- Topic: world/regions
- Construct: words said while taking an exit
- Found by: writer
- Wanted: Walking west into the fog brings you back to your own mooring, and says so.
- First attempt:
```chord
create the West Towpath
  a room
  west to the Mooring, one-way: fog-turns-you
```
- What happened: `[parse.exit-trailing] Unexpected words at the end of this exit line: `: fog-turns-you`.` An exit may refuse with words, or lead somewhere without them, and not lead somewhere with them.
- Final form: canal.chord:97
```chord
  after the player entering
    phrase fog-turns-you
    move the player to the Mooring
  end after
```
- Cost: a room, the Blank Fog, that exists for the length of one turn, with a description printed on the way through
- Changed the puzzle: no

### F22 — Making the same fog twice
- Kind: said-awkwardly
- Topic: world/regions
- Construct: scenery in two regions
- Found by: writer
- Wanted: One fog, over the canal and the yard.
- First attempt:
```chord
create the fog aka mist
  a thing, singular of fogs, scenery
  in the Canal and the Yard Side
```
- What happened: `[analysis.backdrop-not-room] `Canal` is not a room — a backdrop's list names the rooms it is present in.` One region may be named alone, and rooms may be listed, but regions may not be listed.
- Final form: canal.chord:6
```chord
create the river fog aka fog, mist
  a thing, singular of fogs, scenery
  in the Canal
```
- Cost: a second fog, the yard fog
- Changed the puzzle: no

### F23 — Timid in name only
- Kind: said-awkwardly
- Topic: characters-and-conversation/personality-and-temperament
- Construct: personality words and a temperament line
- Found by: writer
- Wanted: Jory is timid by nature, and that is why he runs when he is questioned.
- First attempt:
```chord
create Jory
  a person, proper, very cowardly
  temperament fear over duty

  on the player asking while Jory is frightened
    Jory runs to the next hiding place
```
- What happened: The words compile and I found nothing in play that they changed. The guide says that neither "generates behavior on its own". All that makes him timid is his list of states and the clause that moves him.
- Final form: e007-dinner-at-harrow-lock.story:429
```chord
    phrase jory-bolts when Jory is not calm
    select cycling
      move Jory to the Hayloft when Jory is not calm
    or
      move Jory to the Boathouse when Jory is not calm
```
- Cost: `very cowardly`, `very stubborn`, `very honest` and the two temperaments say what a person is and do nothing; `when Jory is not calm` is written on every line
- Changed the puzzle: no

### F24 — Two pages about the catch-all
- Kind: two-ways
- Topic: behavior/topic-tables
- Construct: on the player asking beside a topic table
- Found by: writer
- Wanted: To know whether `on the player asking` runs before the topic table or after it misses.
- First attempt:
```chord
  on the player asking while Jory is frightened
    Jory runs to the next hiding place
```
- What happened: The topic-tables page says a miss "falls to the owner's plain `on the player asking` catch-all", and at its foot says that `on the player consulting` "is consulted first, as `on the player asking` is for a person". In play it ran only on a miss: Rook's rows answered and his catch-all did not. I gave Jory no table at all, so that every question makes him run.
- Final form: e007-dinner-at-harrow-lock.story:428
```chord
  on the player asking
    phrase jory-bolts when Jory is not calm
```
- Cost: Jory can have no topics of his own
- Changed the puzzle: no

### F25 — The first card and every card after it
- Kind: said-awkwardly
- Topic: behavior/topic-tables
- Construct: something that happens the first time a row answers
- Found by: writer
- Wanted: The first time a witness tells you about the evening you write a card and they are heard; after that they give a shorter answer.
- First attempt:
```chord
  about "the evening", "tonight", "dinner", "supper":
    move the yard card to the player when Captain Rook is waiting
    phrase rook-evening when Captain Rook is waiting
    phrase rook-evening-again when Captain Rook is heard
    change Captain Rook to heard
```
- What happened: It works, but the change has to be the last line, or the lines above it read the new state. Each of four witnesses has the same topic words and the same five lines with only the names different, and a topic row cannot come from the trait they share.
- Final form: e007-dinner-at-harrow-lock.story:379
```chord
    move the yard card to the player when Captain Rook is waiting
    phrase rook-evening when Captain Rook is waiting
    phrase rook-evening-again when Captain Rook is heard
    change Captain Rook to heard
```
- Cost: the same block four times, and an order of lines that matters
- Changed the puzzle: no

### F26 — What Rook has seen
- Kind: read-well
- Topic: characters-and-conversation/memory
- Construct: has seen in a when suffix
- Final form: e007-dinner-at-harrow-lock.story:371
```chord
    phrase rook-photo-alone when not Captain Rook has seen the yellow oilskin
    phrase rook-corrected when Captain Rook has seen the yellow oilskin
```

### F27 — Everyone comes to the table
- Kind: read-well
- Topic: flow/each-blocks
- Construct: each over a named condition
- Final form: e007-dinner-at-harrow-lock.story:139
```chord
    each absent-guest
      move the match to the Dining Room
    end each
```

### F28 — Jory speaks first
- Kind: read-well
- Topic: characters-and-conversation/goals
- Construct: a goal gated on a state
- Final form: e007-dinner-at-harrow-lock.story:449
```chord
  goal tell-it, critical
    active when Jory is calm
    say jory-tells to the player
  end goal
```

### F29 — The board that knows when it is right
- Kind: read-well
- Topic: flow/state-machines
- Construct: a machine's transitions on named conditions
- Final form: e007-dinner-at-harrow-lock.story:87
```chord
  state reading
    when board-right: settled
    when board-wrong: muddled
```

### F30 — A maid whose memory is short
- Kind: read-well
- Topic: characters-and-conversation/memory
- Construct: remembers for turns
- Final form: e007-dinner-at-harrow-lock.story:278
```chord
  remembers for 40 turns
```

### F31 — The doctor cannot bear a silence
- Kind: read-well
- Topic: characters-and-conversation/initiative
- Construct: on silence
- Final form: e007-dinner-at-harrow-lock.story:266
```chord
define initiative for Dr Amory
  on silence:
    phrase amory-fills-silence
end initiative
```

### F32 — Rook's trust
- Kind: read-well
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: when a person feels something toward another
- Final form: e007-dinner-at-harrow-lock.story:390
```chord
    phrase rook-doctor-free when Captain Rook feels trusts toward the pilot
```

## Added by the reader

Where an entry says "scratch copy", the changed line was compiled and played in a copy outside the corpus. The story itself was not touched.

### F33 — A card put down anywhere flies to the board
- Kind: wrong-silently
- Topic: behavior/what-a-clause-can-bind
- Construct: a named second noun on a clause head inside a trait
- Found by: reader
- Wanted: When a card is hung on the passage board, it goes on the next free peg.
- First attempt: the line in the story
```chord
define trait passage-card
  after the player putting the passage board
```
- What happened: It compiled clean, and the clause runs wherever a card is put. The story's own test shows it at `wrong-order-13`: `put pump card on second peg` prints "You put the pump card on the second peg. It takes the highest empty peg." In a scratch copy, `put supper card on third peg` moved it to the first peg. `put pump card on small table`, in the Parlour, printed "You put the pump card on the small table. It takes the highest empty peg.", and the card was then neither on the table nor in hand. The same head written in the supper card's own block stayed quiet for the third peg and ran for the board, so the name is dropped only inside a trait.
- Final form: e007-dinner-at-harrow-lock.story:74
```chord
  after the player putting the passage board
    move it to the fifth peg when any on-first and any on-second and any on-third and any on-fourth
```
- Cost: a player cannot choose a peg, and a card set down in another room goes to the office by itself. The writer did not notice.
- Changed the puzzle: no

### F34 — After the good ending, the doctor takes the case apart
- Kind: wrong-silently
- Topic: flow/endings
- Construct: statements after win or lose with a when suffix
- Found by: reader
- Wanted: With the whole case he owns up; without it he takes the case apart.
- First attempt: compiles 3 to 16
```chord
    win the-fog-lifts when case-complete
    phrase amory-unpicks
```
- What happened: It compiled clean. Put back in a scratch copy, the winning turn prints the whole good ending and then `"May I?" says the doctor, and takes your case apart as gently as a dressing.` Compile 17 added the opposite condition, with no entry. The primer says a clause goes on after `lose ... when`. The endings page suggests the reverse: of `lose stung when one chance in 2` and then `phrase near-miss`, it says that when the lose is skipped "`near-miss` speaks instead".
- Final form: e007-dinner-at-harrow-lock.story:171
```chord
    win the-fog-lifts when case-complete
    phrase amory-unpicks when not case-complete
```
- Cost: the condition is written twice, once each way round
- Changed the puzzle: no

### F35 — Every either-or is written out twice
- Kind: said-awkwardly
- Topic: behavior/the-when-suffix
- Construct: otherwise, after a when suffix
- Found by: reader
- Wanted: Rook says one thing if he trusts you, and otherwise another.
- First attempt: the line the intent suggests
```chord
    phrase rook-photo-alone when not Captain Rook has seen the yellow oilskin
    otherwise phrase rook-corrected
```
- What happened: No page gives an "otherwise" for a condition. The story has nine such pairs: lines 144, 171, 213, 345, 366, 371, 384, 389, and Jory's at 429 and 437. Leaving the condition off one line of a pair does two different things. In a topic row (line 389) only the line that fits speaks, so the bare line is an "otherwise". In an `on` clause (line 371) both speak: "What of it?" and then "He looks from the little man on the step". Both were compiled and played in scratch copies, and neither the topic-tables page nor the when-suffix page mentions the difference. The interruptions page advises a last line with no `when`, for another reason.
- Final form: e007-dinner-at-harrow-lock.story:389
```chord
    phrase rook-doctor when not Captain Rook feels trusts toward the pilot
    phrase rook-doctor-free when Captain Rook feels trusts toward the pilot
```
- Cost: nine conditions stated and then stated again as their opposites
- Changed the puzzle: no

### F36 — Warm, and comforted, in either order
- Kind: said-awkwardly
- Topic: world/states
- Construct: two independent yes-or-no facts about one person
- Found by: reader
- Wanted: Jory needs something warm and a kind word. Doing the two in either order should work.
- First attempt: the line the intent suggests
```chord
define condition jory-calm: Jory is warmed and Jory is comforted
```
- What happened: A person has one list of states (F1), so two facts became one list with a word for each combination. Each of the two clauses then asks which half has already happened, and each has its own way of making him calm.
- Final form: e007-dinner-at-harrow-lock.story:401
```chord
  states: frightened, warmed, heartened, calm
```
- Cost: four states for two facts, and `phrase jory-calms` with its change to calm in two places. A third need would make eight.
- Changed the puzzle: no

### F37 — The board has to be told what its machine knows
- Kind: cannot-be-said
- Topic: flow/state-machines
- Construct: asking which state a machine is in
- Found by: reader
- Wanted: The case is complete when the order of events is settled.
- First attempt: the line the intent suggests
```chord
  phrase notes-board when the-verdict is settled
```
- What happened: In a scratch copy: ``[analysis.unknown-entity] No entity named `the-verdict`.`` The machine reaches its own state called settled, and nothing outside it can ask.
- Final form: e007-dinner-at-harrow-lock.story:102
```chord
      change the passage board to settled
```
- Cost: a second pair of states on the board (`states: jumbled, settled`, house.chord:108) that repeats the machine's
- Changed the puzzle: no

### F38 — The gong's own business is not in the gong
- Kind: said-awkwardly
- Topic: vocabulary/define-trait
- Construct: one thing answering a story's own verb
- Found by: reader
- Wanted: Ring the gong and everybody comes to the Dining Room.
- First attempt: the line the intent suggests
```chord
create the brass gong aka gong
  on the player sounding
    change the story to gathered
```
- What happened: In a scratch copy: ``[analysis.story-action-on-clause] `on the player sounding` in `brass gong`'s block would never run``. The message is clear and says to use a trait. `soundable`, `fillable` and `culprit` are each carried by one thing. `fillable` still names the tin mug inside itself, so it could not serve a second vessel.
- Final form: e007-dinner-at-harrow-lock.story:136
```chord
define trait soundable
  on the player sounding
```
- Cost: three traits that are not sorts of thing, and what the gong and the mug do is in another file from the gong and the mug
- Changed the puzzle: no

### F39 — Cocoa that is between hot and cold
- Kind: said-awkwardly
- Topic: behavior/conditions
- Construct: a counter between two numbers
- Found by: reader
- Wanted: The cocoa goes from hot to warm to cold.
- First attempt: pieced together from the compiler's position in compile 3
```chord
  phrase detail while the tin mug is filled and the tin mug's heat is between 1 and 8:
```
- What happened: ``[analysis.unknown-value] `between` is not a state or a known trait.`` The counter's own line, `counter heat between 0 and 16`, uses the word. The message does not offer `at least`.
- Final form: house.chord:187
```chord
  phrase detail while the tin mug is filled and the tin mug's heat is at least 1 and the tin mug's heat is less than 9:
```
- Cost: `the tin mug` three times on one line
- Changed the puzzle: no

### F40 — Asking whether a thing is offstage
- Kind: cannot-be-said
- Topic: behavior/conditions
- Construct: is offstage
- Found by: reader
- Wanted: In the coat's pocket is a tin, which you find when you search it.
- First attempt: pieced together from the compiler's position in compile 3
```chord
    move the cachou tin to the player when the cachou tin is offstage
```
- What happened: ``[analysis.unknown-value] `offstage` is not a state of cachou tin or a known trait.`` A thing can be moved offstage and cannot be asked whether it is there.
- Final form: yard.chord:90
```chord
  on the player searching
    first time
      move the cachou tin to the player
      phrase tin-found
  end on
```
- Cost: small, since `first time` reads well here
- Changed the puzzle: no

### F41 — The keepers desk and the doctors bag
- Kind: diagnostic-misled
- Topic: world/creating-things
- Construct: an apostrophe in a name
- Found by: reader
- Wanted: The Keeper's Office, the Widow's Room, the doctor's bag.
- First attempt: the line the intent suggests. The compile log shows no attempt at it.
```chord
create the doctor's bag aka bag
```
- What happened: The writer left the apostrophe out of four names, and the game prints "The doctors bag can't be opened." and "The doctors bag is fixed in place." The plain form was there all along: `the keeper's desk`, `the doctor's bag` and `the Widow's Room` compile, print properly, and answer to their names in a scratch copy. The page on names does not say so. Only the reading page (`website/src/app/chord/guide/reading/`) says that a word may hold an apostrophe.
- Final form: house.chord:258
```chord
create the Widows Room
  a room
  in the House
  room name:
    Widow's Room
```
- Cost: a `room name:` block to put one apostrophe back, an extra `aka` on the bag, and misspelt names wherever the platform prints them
- Changed the puzzle: no

### F42 — A boat lamp, supper card
- Kind: platform-defect
- Topic: world/creating-things
- Construct: articles in the inventory list
- Found by: reader
- Wanted: The pilot looks at what is in hand.
- First attempt: the line in the story
```chord
create the supper card
  a thing, singular, passage-card
```
- What happened: `inventory`, after taking the lamp and hearing Hester, prints `You are carrying:` and then `a boat lamp, supper card, pump card`. Only the first thing gets an article. `./sharpee play` prints the same.
- Final form: e007-dinner-at-harrow-lock.story:107
```chord
create the supper card
  a thing, singular, passage-card
```
- Cost: none in the code. The play script never types `inventory`.
- Changed the puzzle: no

### F43 — The talkative doctor doesn't respond
- Kind: platform-defect
- Topic: characters-and-conversation/greetings
- Construct: talk to a person with topics and no greetings
- Found by: reader
- Wanted: Nobody is rude, and the doctor above all likes to talk.
- First attempt: the line in the story
```chord
define topics for Dr Amory
  about "the evening", "tonight", "dinner", "supper":
```
- What happened: `talk to amory` prints "Dr Amory doesn't respond." and, below it, his next remark: "I have never lost a patient who took my advice," the doctor says. `talk to rook` prints "Captain Rook doesn't respond." Only Hester has greetings. The primer mentions the line, and nothing warns that a person with a whole topic table will seem to ignore you.
- Final form: e007-dinner-at-harrow-lock.story:251
```chord
define topics for Dr Amory
  about "the evening", "tonight", "dinner", "supper":
```
- Cost: every person who can be asked things needs a greetings block as well, or seems rude
- Changed the puzzle: no

### F44 — You hang a card and are told that you put it
- Kind: said-awkwardly
- Topic: vocabulary/define-action
- Construct: a story verb the platform already counts as another
- Found by: reader
- Wanted: You hang the five cards on the board, and each goes on the next free peg.
- First attempt: compile 3
```chord
define action hanging
  grammar
    hang the item on the place
```
- What happened: ``[analysis.repeats-standard-grammar] `hang :item on :place` is already the standard `putting` grammar``. As an `after` clause on putting, the story's line comes second to the platform's: "You put the chair card on the passage board." and then "You hang the chair card on the highest empty peg." Compile 14 cut the second sentence down so that it would not say the same thing twice.
- Final form: e007-dinner-at-harrow-lock.story:80
```chord
    phrase card-hung
```
- Cost: two paragraphs for every card, the first in a word the player did not type
- Changed the puzzle: no

### F45 — Notes with a gap after every line
- Kind: cannot-be-said
- Topic: flow/each-blocks
- Construct: a list printed one line under another
- Found by: reader
- Wanted: Looking over your notes lists, for each person, whether you have heard them, and then what you have settled.
- First attempt: the lines in the story
```chord
  each heard-witness
    phrase notes-heard with person = the match
  end each
```
- What happened: Each phrase is a paragraph of its own, so `notes` prints nine short lines with a blank line after each. `{br}` breaks a line inside one phrase. I found nothing in the guide that puts two phrases in one paragraph.
- Final form: e007-dinner-at-harrow-lock.story:46
```chord
  each heard-witness
    phrase notes-heard with person = the match
  end each
```
- Cost: a list that reads as nine separate remarks
- Changed the puzzle: no

### F46 — Rook is convinced by a coat nobody showed him
- Kind: wrong-silently
- Topic: characters-and-conversation/memory
- Construct: has seen, for something that was to be shown
- Found by: reader
- Wanted: You show Rook the coat, and then the photograph.
- First attempt: the line in the story
```chord
    phrase rook-corrected when Captain Rook has seen the yellow oilskin
```
- What happened: People remember what the player carries in front of them. With the turn `show oilskin to rook` taken out of the play script, in a scratch copy, `show photograph to rook` still solved the puzzle: "He looks from the little man on the step to the coat". A memory can be asked whether a thing was seen or examined, and not whether it was shown.
- Final form: e007-dinner-at-harrow-lock.story:372
```chord
    phrase rook-corrected when Captain Rook has seen the yellow oilskin
```
- Cost: a player who walks in with both things skips half of the puzzle and never hears why the coat matters
- Changed the puzzle: no

### F47 — A page that forbids what the story does
- Kind: diagnostic-misled
- Topic: behavior/conditions
- Construct: a state test on it in an open condition
- Found by: reader
- Wanted: The notes list each witness who has not been heard.
- First attempt: the line in the story
```chord
define condition waiting-witness: it is a witness and it is waiting
```
- What happened: It compiles and works. The conditions page says that it cannot: "A state test on `it` (`it is ripe`) is rejected as an unknown value, because no one subject owns the state word there." Someone who believes the page would drop the whole notes command.
- Final form: e007-dinner-at-harrow-lock.story:34
```chord
define condition waiting-witness: it is a witness and it is waiting
```
- Cost: none here
- Changed the puzzle: no

## Where the story and the intent differ, with no language reason

- The West Towpath is southwest of the Mooring, because the barge already lies to the west.
- Nan's round also takes in the yard and the stable. Otherwise she could never see Jory.
- After a failed accusation everybody stays at the table (see F13).
- The doctor says one thing about Edmund, then slips, then changes the subject.
