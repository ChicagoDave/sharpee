# Friction log: The Automaton Orchestra

The first attempts A1 to A21 were written before the first compile. Each has been carried into the entry it belongs to.

### F1 — Motion that passes from each player to the next
- Kind: cannot-be-said
- Topic: vocabulary/define-trait
- Construct: reading the state of a trait's entity field
- Found by: writer
- Wanted: A player who is going sets the next one going, unless the next is uncoupled.
- First attempt:
```chord
    each line-player
      change the match to turning when the match is coupled and the match's driver is turning
    end each
```
- What happened: A trait can name the player beside its carrier (`driver: entity`), but nothing can ask what state that player is in. `its driver is turning` and `the match's driver is turning` both give ``[analysis.unknown-value] `turning` is not a state or a known trait.``, although every driver composes the trait that declares `turning`. `change the match's driver to turning` gives ``No entity named `match's driver`.`` Only `change its driver to turning`, in the trait, compiles: the neighbour's state can be written and not read. The story keeps one state on the crank instead, and relies on the trait's every-turn clauses running in the order the twelve are created. A crank clause of its own ran before all of them, so the arrival had to go on a trait too. The derived test for that clause fails only because it sets the crank driving and the conductor sound while other players are still out of the line.
- Final form: e040-automaton-orchestra.story:27
```chord
  on every turn while the test crank is driving
    phrase motion-stops with stopper = it when it is not coupled
    change the test crank to stalled when it is not coupled
  end on
```
- Cost: the chain of neighbours is not in the code at all, only the order of the create blocks; an extra crank state, `running`; no player has a `turning` state
- Changed the puzzle: no

### F2 — Say who stopped the motion
- Kind: wrong-silently
- Topic: flow/each-blocks
- Construct: phrase when inside each reads the state after the loop
- Found by: writer
- Wanted: The crank walks along the row and names the first player who is out of the line.
- First attempt:
```chord
    each in-the-line
      phrase motion-stops with stopper = the match when the test crank is driving and the match is not coupled
      change the test crank to stalled when the match is not coupled
    end each
```
- What happened: No line was printed. Inside `each`, all the changes of every pass are made first, and the `when` of each `phrase` is tested afterwards against the final state. Scratch story: three lamps, the loop `phrase three when the crank is going` / `change the crank to stuck when the match is not bright` / `phrase five when the crank is stuck`. `three` never printed, not even for the first lamp, and `five` printed for the first lamp, when the crank was still going. The same lines outside `each` are tested in order. It is so in `on` and in `after`.
- Final form: e040-automaton-orchestra.story:27
```chord
  on every turn while the test crank is driving
    phrase motion-stops with stopper = it when it is not coupled
    change the test crank to stalled when it is not coupled
  end on
```
- Cost: the loop was dropped for an every-turn clause on the trait
- Changed the puzzle: no

### F3 — A line with a marker nobody filled
- Kind: wrong-silently
- Topic: vocabulary/define-phrase
- Construct: unbound marker in a phrase
- Found by: writer
- Wanted: The trait's own carrier is named in the trait's line.
- First attempt:
```chord
    phrase motion-stops when it is not coupled
  ...
  motion-stops:
    The motion runs along the line as far as {the it}. There it stops.
```
- What happened: The compiler says nothing, and at run time the whole line is dropped, not only the marker. Scratch story: `Coin goes to the box, and {the it} shines.` printed an empty turn. An unfilled marker in a `present` phrase is the error `analysis.marker-unbindable`, and here it is silence.
- Final form: e040-automaton-orchestra.story:28
```chord
    phrase motion-stops with stopper = it when it is not coupled
```
- Cost: a parameter written out for a thing the clause already calls `it`
- Changed the puzzle: no

### F4 — A coupling that starts sound
- Kind: wrong-silently
- Topic: vocabulary/define-trait
- Construct: one of field with starts
- Found by: writer
- Wanted: Each player's coupling is fast unless I say otherwise.
- First attempt:
```chord
  data
    hold: one of fast, slipped, toothless, starts fast

  on every turn while it is turning
    phrase motion-stops when its hold is not fast
```
- What happened: The default is never given to the carrier. With `starts slow` and no value on the composition line, reading the field in an `on every turn` clause made the whole clause print nothing, the lines above the read included. Writing it said "One of the story's rules failed here: No trait on this entity carries the field `gait`." Smallest change that cures it (scratch story): `ticking with gait slow` on the thing. The setter misleads as well: `set its hold to fast` gives ``No entity named `fast`.``, and `set its hold to "fast"` works, though the field is declared with bare words.
- Final form: e040-automaton-orchestra.story:25
```chord
  states: bare, slipped, coupled
```
- Cost: the field became the trait's states, and nine players need a `change` line before the game starts because a trait's state cannot be given on the composition line
- Changed the puzzle: no

### F5 — A pipe's pitch, moved a step at a time
- Kind: wrong-silently
- Topic: world/states
- Construct: a counter read from a trait
- Found by: writer
- Wanted: Each tap moves the collar one step, and all three pipes share the rule.
- First attempt:
```chord
define trait tunable
  on the player sounding
    phrase pipe-flat when its pitch is less than 3
    phrase pipe-true when its pitch is 3
  on the player raising
    refuse when its pitch is 5: collar-at-top
    raise its pitch by 1
```
- What happened: `counter pitch` is not allowed in a trait, so each pipe declared its own. `its pitch is less than 3` is then ``[analysis.unknown-counter] `pitch` is not a declared counter``. `its pitch is 3` compiles, and every SOUND, RAISE and LOWER in play said "One of the story's rules failed here: Field `pitch` is not supported here." This is the reading side of K37. A number kept as trait data does no better: it can be tested against a written number, and never compared (`at least`) or stepped by one.
- Final form: e040-automaton-orchestra.story:485
```chord
    change it to sharp when it is in-tune
    change it to in-tune when it is flat
    change it to flat when it is low
```
- Cost: four states and three `change` lines for each direction, which must be written from the far end inwards or one tap runs the pipe through every state; there is no `change it to the next state`
- Changed the puzzle: no

### F6 — A pin is right when it goes in at its own place
- Kind: said-awkwardly
- Topic: flow/select-on-a-value
- Construct: comparing a counter with a field
- Found by: writer
- Wanted: The order is right when each pin went in at its own place in the song.
- First attempt:
```chord
define trait pin
  data
    place: number
  after the player inserting the drum
    raise filled by 1
    raise right by 1 when its place is filled
```
- What happened: ``[analysis.unknown-value] `filled` is not a state or a known trait.`` A counter can be compared only with a number written in the line, and never with another number the story holds. The tail `the drum` in a trait is also ignored (K5), so the clause moved to each pin.
- Final form: e040-automaton-orchestra.story:646
```chord
  after the player inserting the tune drum
    move the brass pin offstage
    raise filled by 1
    raise right by 1 when filled is 3
    phrase taps-doh
  end after
```
- Cost: the same clause on four pins, each with its number and its note
- Changed the puzzle: no

### F7 — The drum plays back the four notes as set
- Kind: cannot-be-said
- Topic: flow/each-blocks
- Construct: each in the order things were put
- Found by: writer
- Wanted: You hear the wrong tune you made.
- First attempt:
```chord
  on the player turning
    each pin-in-the-drum, in the order they were set
      phrase one-note with note = the match's note
    end each
```
- What happened: `each` runs in the order things were created and takes no other. `the match's note` is not a value either: `the match` stands alone. The order the player chose is lost once the pin is in, so the player hears each note as the pin is tapped home, and a wrong drum only says that it is not the song.
- Final form: e040-automaton-orchestra.story:1602
```chord
  drum-false:
    You turn the drum. Four notes come out in the order you set them, and it is not the song. The drum gives a cough, and all four pins drop out into the tray.
```
- Cost: the wrong try tells the player less than it should
- Changed the puzzle: yes, the wrong tune is described and not played

### F8 — Only pins go in the drum
- Kind: cannot-be-said
- Topic: behavior/what-a-clause-can-bind
- Construct: the other noun in a container's clause
- Found by: writer
- Wanted: The holes take pins and nothing else.
- First attempt:
```chord
  on the player inserting
    refuse when the item is not a pin: only-pins
```
- What happened: ``No entity named `item` — did you mean `jem`?`` A container's clause cannot ask what sort of thing is being put in it; it can only name one thing in the head. A drum that is not a container cannot take the pins, because the standard action refuses first ("You can't insert things into the tune drum.") before the pins' own clause runs. So the drum takes anything, and a screwdriver put in it sits there until it is taken out.
- Final form: e040-automaton-orchestra.story:603
```chord
create the tune drum aka drum, holes
  a container, singular, scenery
  in the Drum Room
  holds 4
```
- Cost: a set pin has to be moved offstage, or PUT takes it back out past the refusal on TAKE, and is counted twice
- Changed the puzzle: yes, the drum accepts any object

### F9 — Hand the bird over and have it go in the case
- Kind: wrong-silently
- Topic: behavior/the-statements
- Construct: move into a closed container
- Found by: writer
- Wanted: The bird goes in and the case is locked again.
- First attempt:
```chord
  after the player giving the clockwork nightingale
    move the clockwork nightingale to the glass case
    move the conductor's arm to the player
    phrase lark-swaps
```
- What happened: The nightingale stayed in Miss Lark's hands and the text said it was in the case. `move` into a closed container does nothing and says nothing. The guide says of `move` that "nothing can refuse it". A second story with a coin and a closed box does the same.
- Final form: e040-automaton-orchestra.story:1271
```chord
    change the glass case to open
    move the clockwork nightingale to the glass case
    change the glass case to closed
```
- Cost: the case is opened and shut by hand round the move
- Changed the puzzle: no

### F10 — Miss Lark sweeps in
- Kind: wrong-silently
- Topic: behavior/the-statements
- Construct: phrase after a character moves herself to the player
- Found by: writer
- Wanted: You see her come in.
- First attempt:
```chord
  on every turn while Jem is not here
    move Jem to the Green Room
    phrase jem-arrives when Jem is here
```
- What happened: No phrase in that clause prints when the move brings him into the player's room, not even one with no `when`. `when Jem moves` in his block is silent for `move` as well, and so is `after Jem entering` in the room, though the guide says both react to a `move`. With the acting form, `Jem goes east`, both clauses run. The room's clause then prints wherever the player is, Drum Room or cellar, until it has `when Jem is here`. Nothing in the guide says that the two ways of moving a person differ in who hears of it.
- Final form: e040-automaton-orchestra.story:314
```chord
  after Jem entering
    phrase jem-arrives when Jem is here
  end after
```
- Cost: the same two-line clause on six rooms
- Changed the puzzle: no

### F11 — Jem and Miss Lark walk a round and stop for you
- Kind: cannot-be-said
- Topic: characters-and-conversation/goals
- Construct: patrol that waits for a conversation
- Found by: writer
- Wanted: She goes round selling, and stops when you talk to her.
- First attempt:
```chord
  goal fill-the-house, medium, repeating
    move to the Front Steps
    say lark-cries
    move to the Box Office
    move to the Foyer
```
- What happened: A goal takes no `repeating` (`parse.goal-priority`), and it runs once and then rests for good. `patrol with route [...]` repeats, but it does not stop for a conversation as a goal does: Jem left between "talk to jem" and the next question. `patrol ... while Jem is not here` is ``Conditional composition isn't supported for `patrol` ``. Only the head above works, so both stand still for as long as the player is in the room, and not only while the talk lasts.
- Final form: e040-automaton-orchestra.story:1249
```chord
  on every turn while Miss Lark is not here and one chance in 2
    select cycling
      Miss Lark goes east
    or
      Miss Lark goes west
    or
      Miss Lark goes north
    or
      Miss Lark goes south
    end select
  end on
```
- Cost: the plan is no longer a goal; intent and story differ on when she stops
- Changed the puzzle: no

### F12 — Zoller hands over the key of his own accord
- Kind: said-awkwardly
- Topic: characters-and-conversation/goals
- Construct: give in a goal
- Found by: writer
- Wanted: He comes to you, says his line and gives you the key.
- First attempt:
```chord
  goal hand-over-the-key, high
    active when twelve-go
    seek the player
    say zoller-key to the player
    give the winding key to the player
  end goal
```
- What happened: It works, over three turns. The player can walk away between the words and the giving, and he does not follow, because `seek` is behind him. The singer did exactly that with the song sheet: she said "Here." in the Workshop, the player went on, and the sheet stayed with her. The giving also prints "Herr Zoller gives the winding key to Ness Cordery.", the player's name in a story told to "you".
- Final form: e040-automaton-orchestra.story:1115
```chord
  goal hand-over-the-key, high
    active when twelve-go
    seek the player
  end goal

  on every turn while twelve-go and Herr Zoller has the winding key and Herr Zoller is here
    move the winding key to the player
    phrase zoller-key
  end on
```
- Cost: the goal only walks; an every-turn clause does the giving
- Changed the puzzle: no

### F13 — Fit a cog to a player, or a player with a cog
- Kind: said-awkwardly
- Topic: vocabulary/define-action
- Construct: which noun's trait answers a story action
- Found by: writer
- Wanted: The player who lacks the cog says whether it fits.
- First attempt:
```chord
define action fitting
  grammar
    fit the part to the machine
```
- What happened: A trait on the machine never heard it: "No.", the `otherwise` line, with a clean compile. Only the traits of the noun in the first seat are asked, and in `fit the part to the machine` that is the cog. Writing a line first that names the machine first (`fit the machine with the part`) gives the machine the seat for every other line too.
- Final form: e040-automaton-orchestra.story:95
```chord
define action fitting
  grammar
    fit the machine with the part
    fit or fix or attach the part to or on or in or into the machine
```
- Cost: an odd first grammar line whose place in the list matters
- Changed the puzzle: no

### F14 — PUT and GIVE for the cogs
- Kind: said-awkwardly
- Topic: vocabulary/define-action
- Construct: a natural wording owned by a standard action
- Found by: writer
- Wanted: A player types put, fit or attach, and the cog goes in.
- First attempt:
```chord
    put the part in or on or into the machine
    attach the part to the machine
```
- What happened: `analysis.repeats-standard-grammar` for both. `attach` could be taken from `tying`. `put` could not, since the drum needs it, so PUT COG IN TROMBONIST is answered by a line telling the player to say FIT.
- Final form: e040-automaton-orchestra.story:40
```chord
  on the player inserting, putting, giving
    refuse fit-it-instead
  end on
```
- Cost: a clause that corrects the player's wording
- Changed the puzzle: no

### F15 — Madame Orsini will not sing out of tune
- Kind: cannot-be-said
- Topic: characters-and-conversation/principles
- Construct: never with an act of the story's own
- Found by: writer
- Wanted: It is a rule with her, and not a mood.
- First attempt:
```chord
  never sings out of tune
```
- What happened: `` `sings out of tune` is not an act category — the vocabulary: betrays a confidence, lies, harms, steals, breaks a promise, abandons, trespasses.`` The rule the whole character is built on lives in the condition on her topic rows. `never breaks a promise` and `temperament honor over desire` stand beside it and change nothing the player can see.
- Final form: e040-automaton-orchestra.story:1510
```chord
  about "singing", "tonight", "the show", "the song", "the waltz":
    phrase orsini-refuses when not pipes-true
    phrase orsini-pleased when pipes-true
```
- Cost: the principle is only told
- Changed the puzzle: no

### F16 — What a demand does to Miss Lark
- Kind: cannot-be-said
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: reacting to how the player speaks
- Found by: writer
- Wanted: A demand in front of her customers makes her dig in, and a compliment brings her round.
- First attempt:
```chord
define initiative for Miss Lark
  on demand:
    phrase lark-digs-in
```
- What happened: `on demand:` compiles without a word, and the guide's initiative page says that any act but `on harm:` compiles and never runs, so I did not build on it. No word tells the player's flattering, demanding or apologising apart, and `honor before anyone` compiles and shows nothing in play. The three became story actions, each with a trait worn by one person, and what they do to her is a list of states.
- Final form: e040-automaton-orchestra.story:1205
```chord
define trait vain-about-the-hall
  on the player flattering
    change Miss Lark to softened
    phrase lark-softens
  end on

  on the player apologising
    change Miss Lark to brisk
    phrase lark-forgives
  end on
end trait
```
- Cost: three actions, two traits and three states for one woman's pride
- Changed the puzzle: no

### F17 — Jem's conscience
- Kind: wrong-silently
- Topic: characters-and-conversation/conscience
- Construct: burdened by
- Found by: writer
- Known: K11
- First attempt:
```chord
  burdened by the-cogs
  goal own-up, high
    active when Jem is breaking
```
- Final form: e040-automaton-orchestra.story:1380
```chord
  on every turn while Jem is here and Jem is hiding and Jem's weight is at least 3
    move the large cog to the player
    move the middle cog to the player
    move the small cog to the player
    change Jem to honest
    award cogs-back
    phrase jem-owns-up
  end on
```

### F18 — Zoller cheers up as the players are mended
- Kind: said-awkwardly
- Topic: characters-and-conversation/mood
- Construct: change mood to
- Found by: writer
- Known: K2
- First attempt:
```chord
  raise mood when any player is mended
```
- Final form: e040-automaton-orchestra.story:1100
```chord
  on every turn while mended is at least 3 and Herr Zoller is despairing
    change Herr Zoller to hopeful
    phrase zoller-rises when Herr Zoller is here
  end on
```

### F19 — Asking again about the conductor
- Kind: platform-defect
- Topic: characters-and-conversation/conversation-threads
- Construct: a topic after its thread has concluded
- Found by: writer
- Wanted: Once he has told you, he remembers having told you.
- First attempt:
```chord
define conversation lotte for Herr Zoller
  about "the conductor", "lotte", "his sister", "the waltz", "the tune"
```
- What happened: After the conclusion he said "I don't know anything about that.", about his own sister. A topic row with the same words is accepted, and answers once the thread is over. `sharpee test` then fails that row, because it asks on the first turn and the thread answers. The clause works in play.
- Final form: e040-automaton-orchestra.story:1139
```chord
  about "the conductor", "lotte", "his sister", "the waltz", "the tune"
```
- Cost: the thread's topics written out twice
- Changed the puzzle: no

### F20 — Him, her and thon
- Kind: platform-defect
- Topic: vocabulary/define-pronouns
- Construct: the player typing a person's pronoun
- Found by: writer
- Wanted: The player can use the word Zoller uses.
- First attempt:
```chord
create the harpist
  a person, scenery, bandsman, cogged with gauge the middle cog
  pronouns thon
```
- What happened: `x harpist`, then `x thon`: "You can't see any such thing." It is not only the coined word. Scratch story with two people, `pronouns he` and `pronouns she`: `x tom`, `x him` gives "You can't see any such thing.", and `x her` the same; so does a story with no `pronouns` lines. `x them` found the harpist and `x it` found the conductor. HIM and HER are never understood. The harpist also had to become a person, because `pronouns` on a machine is `analysis.pronouns-person-only`.
- Final form: e040-automaton-orchestra.story:173
```chord
create the harpist aka thon
  a person, scenery, bandsman, cogged with gauge the middle cog
  in the Orchestra Pit
  pronouns thon
```
- Cost: `thon` had to be made one of the harpist's names; HIM and HER have no way round
- Changed the puzzle: no

### F21 — The dressing room is hers
- Kind: diagnostic-misled
- Topic: world/placing-and-wearing
- Construct: in with a name that has no article
- Found by: writer
- Wanted: The room is called Madame Orsini's Dressing Room.
- First attempt:
```chord
create the roses
  a thing, plural of rose, scenery
  in Madame Orsini's Dressing Room
```
- What happened: ``Trait `in madame orsini's dressing room` is not declared (`define trait in madame orsini's dressing room`) and is not a v1 adjective.`` Nothing says that a placement needs `the`. An exit to the same room, `east to Madame Orsini's Dressing Room`, is accepted.
- Final form: e040-automaton-orchestra.story:379
```chord
create the Dressing Room
  a room
```
- Cost: both owned rooms lost their owners' names
- Changed the puzzle: no

### F22 — One player's score
- Kind: diagnostic-misled
- Topic: world/scores-live-on-owners
- Construct: award in a trait of a score on the thing
- Found by: writer
- Wanted: The conductor is worth ten points.
- First attempt:
```chord
create the conductor
  a thing, singular, scenery, bandsman, one-armed
  score arm-restored worth 10
```
- What happened: The trait's `award arm-restored` gave `` `arm-restored` is not a declared score of this owner or the story — did you mean `arm-restored`?`` The suggestion is the word it refuses. It does not say that the score sits on a carrier, where the trait cannot reach it.
- Final form: e040-automaton-orchestra.story:61
```chord
define trait one-armed
  score arm-restored worth 10
  score line-turns worth 10
```
- Cost: the score moved into the trait, and the pipes' score into the header
- Changed the puzzle: no

### F23 — A round by cycling select
- Kind: read-well
- Topic: flow/select-with-a-strategy
- Construct: select cycling over acting statements
- Final form: e040-automaton-orchestra.story:1250
```chord
    select cycling
      Miss Lark goes east
    or
      Miss Lark goes west
    or
      Miss Lark goes north
    or
      Miss Lark goes south
    end select
```

### F24 — The performance
- Kind: read-well
- Topic: flow/state-machines
- Construct: define machine with timers as triggers
- Final form: e040-automaton-orchestra.story:956
```chord
define machine performance
  role lever is the starting lever
  starts waiting

  state waiting
    when pulling the lever: playing

  state playing
    on enter
      change the story to overture
      play music larkspur-waltz
      restart waltz
    end on
    when waltz has expired: clapped

  state clapped
    on enter
      change the story to applause
      stop music
      set windings to 0
      restart clapping
      phrase applause-breaks when the player is in the Spring Room
      phrase applause-far-off when the player is not in the Spring Room
    end on
    when spring-tight: encored
    when clapping has expired: curtained

  state curtained
    on enter
      change the story to preparing
      phrase curtain-comes-in
    end on
    when pulling the lever: playing

  state encored, terminal
    on enter
      change the story to encore
      award spring-rewound
      play music larkspur-waltz
      win the-larkspur-plays
    end on
end machine
```

### F25 — Zoller tells it a little at a time
- Kind: read-well
- Topic: characters-and-conversation/conversation-threads
- Construct: beats asked for by tell me more
- Final form: e040-automaton-orchestra.story:1138
```chord
define conversation lotte for Herr Zoller
  about "the conductor", "lotte", "his sister", "the waltz", "the tune"
  beat: phrase lotte-one
  beat: phrase lotte-two
  beat: phrase lotte-three
  conclusion:
    phrase lotte-four when the conductor is not coupled
    phrase lotte-four-whole when the conductor is coupled
```

### F26 — The house fills as she sells
- Kind: read-well
- Topic: behavior/on-and-after
- Construct: on every turn while with a counter
- Final form: e040-automaton-orchestra.story:1261
```chord
  on every turn while tickets is less than 90 and (Miss Lark is in the Front Steps or Miss Lark is in the Box Office)
    raise tickets by 2
    phrase lark-sells when Miss Lark is here
  end on
```

### F27 — The swap is asked and answered
- Kind: read-well
- Topic: characters-and-conversation/exchanges
- Construct: then asks from a topic row
- Final form: e040-automaton-orchestra.story:1422
```chord
  about "a swap", "a trade", "a bargain", "the top", "the spinning top":
    refuse when Jem is sulking: jem-sulks
    refuse when Jem is honest: jem-all-given
    phrase jem-might-swap
    then asks jem-bargain
```

### F28 — Zoller waits to be asked for more
- Kind: cannot-be-said
- Topic: characters-and-conversation/conversation-threads
- Construct: beat that waits for the player to ask
- Found by: reader
- Wanted: He goes on about Lotte "a little further each time you ask more".
- First attempt:
```chord
  beat, when Herr Zoller is asked: phrase lotte-two
```
- What happened: He goes on whether he is asked or not. Scratch copy: after `ask zoller about the conductor`, the turns `x harpist`, `x drummer` and `wait` brought out the second beat, the third and the conclusion, one a turn. The winning play hides it, because it types `tell me more` three times running. The line above (the reader's) is refused: ``[analysis.asked-outside-line] `is asked` can be used only where a character's line is chosen``. It may stand on the `phrase` in a beat, and not on the beat. The guide says that a thread advances on the character's own turns, but on the page about continuation prompts and not on the page about threads.
- Final form: e040-automaton-orchestra.story:1138
```chord
define conversation lotte for Herr Zoller
  about "the conductor", "lotte", "his sister", "the waltz", "the tune"
  beat: phrase lotte-one
  beat: phrase lotte-two
  beat: phrase lotte-three
  conclusion:
    phrase lotte-four when the conductor is not coupled
    phrase lotte-four-whole when the conductor is coupled
end conversation
```
- Cost: the slow confidence of the intent comes out in four turns to a player who is looking at the drummer; F25 calls this passage one that reads well
- Changed the puzzle: no

### F29 — Where the performance has got to
- Kind: said-awkwardly
- Topic: flow/state-machines
- Construct: asking what state a machine is in
- Found by: reader
- Wanted: Winding during the music is heard. The machine already knows that the music is playing.
- First attempt:
```chord
    refuse when the performance is playing: ratchet-is-loud
```
- What happened: Scratch copy, the reader's line: ``No entity named `performance`.`` and `` `playing` is not a state or a known trait.`` A machine's state cannot be read from outside it. So the story header has a second list, `preparing, overture, applause, encore`, and every state the machine enters copies itself there with a `change the story to` line.
- Final form: e040-automaton-orchestra.story:963
```chord
  state playing
    on enter
      change the story to overture
      play music larkspur-waltz
      restart waltz
    end on
```
- Cost: the same four stages declared twice and kept in step by hand
- Changed the puzzle: no

### F30 — Her question, asked two ways
- Kind: cannot-be-said
- Topic: characters-and-conversation/exchanges
- Construct: then asks in an asking_for clause
- Found by: reader
- Wanted: Ask for the fork, and she asks what you want it for. You tell her.
- First attempt:
```chord
  on the player asking_for the tuning fork
    refuse when the player has the tuning fork: orsini-lent-it
    phrase orsini-what-for
    then asks what-for
  end on
```
- What happened: Scratch copy, the reader's lines: ``[parse.then-context] `then asks`/`then invites` belongs to conversation rows``. In the story she puts the question and cannot hear the answer. `ask orsini for the fork` gives "And what would you want it for?", and `the pipes` then gives "I don't know the verb "the"." After `ask orsini about the fork` the same answer works.
- Final form: e040-automaton-orchestra.story:1455
```chord
  on the player asking_for the tuning fork
    refuse when the player has the tuning fork: orsini-lent-it
    refuse orsini-what-for
  end on
```
- Cost: the likelier of the two wordings leads to a question that cannot be answered
- Changed the puzzle: no

### F31 — The platform's sentence before the author's
- Kind: two-ways
- Topic: behavior/on-and-after
- Construct: on or after for a gift
- Found by: reader
- Wanted: Jem has the top out of your hand before you have finished offering it.
- First attempt:
```chord
  on the player giving the spinning top
    move the large cog to the player
    phrase jem-swaps
  end on
```
- What happened: The story prints "You give the spinning top to Jem." and then "Jem has the top out of your hand before you have finished offering it." The compile log shows the top, the bird, the letter and the pins under `on` up to compile 8, and moved to `after` in compile 9. Scratch copy: put back under `on`, all of them work, and the author's line stands alone. The top is with Jem, the bird is in the case, the letter is back in hand and the drum plays. That a phrase in `on` replaces the standard sentence is in section 5 of the primer. The guide's page on `on` and `after` divides them by whether they can stop the action, and says it only of verbs such as JUMP.
- Final form: e040-automaton-orchestra.story:1351
```chord
  after the player giving the spinning top
    move the large cog to the player
    move the middle cog to the player
    move the small cog to the player
    change Jem to honest
    award cogs-back
    phrase jem-swaps
  end after
```
- Cost: seven actions announce themselves twice, and two of them contradict their own first line
- Changed the puzzle: no

### F32 — While the fork rings
- Kind: said-awkwardly
- Topic: flow/timers
- Construct: asking whether a timer is running
- Found by: reader
- Wanted: While the fork rings, a pipe can be judged. It rings for three turns.
- First attempt:
```chord
define condition fork-rings: ring is singing or ring is fading or ring is dying
```
- What happened: No word says that a timer is running. `has started` is still true after it has expired, so the condition needs both halves. The reader's line compiles, and in a scratch copy it fails on the turn straight after STRIKE FORK, because the first named state begins a turn late. So three names make four turns: struck once, the fork judged four pipes running and fell silent on the fifth.
- Final form: e040-automaton-orchestra.story:506
```chord
define condition fork-rings: (the tuning fork is here or the player has the tuning fork) and ring has started and not ring has expired
```
- Cost: `has started and not ring has expired` for "is ringing"; the fork rings a turn longer than its three names, the intent and nearly its own text say
- Changed the puzzle: no

### F33 — Opposites the compiler cannot see
- Kind: said-awkwardly
- Topic: behavior/topic-tables
- Construct: phrase-overlap on a counter, a possession and any/no
- Found by: reader
- Wanted: He denies it until something has begun to weigh on him.
- First attempt:
```chord
    phrase jem-denies when Jem's weight is 0
    phrase jem-wavers when Jem's weight is at least 1
```
- What happened: The compile log has this at compile 7: `` `jem-denies` (line 1275) and `jem-wavers` can both match the same state — response conditions must be provably exclusive.`` A weight cannot be both 0 and 1. The same went for the fork, which either she has or you have. This is wider than K16, which is about two states of one thing. Even `any untuned-pipe` and `no untuned-pipe` are refused as a pair (scratch copy). A `not` before the same words is accepted, so the name is there for the compiler to compare.
- Final form: e040-automaton-orchestra.story:1404
```chord
define condition jem-untroubled: Jem's weight is 0
```
- Cost: two named conditions, `jem-untroubled` and `fork-is-hers`, for things already plain
- Changed the puzzle: no

### F34 — One person answers a new verb
- Kind: said-awkwardly
- Topic: vocabulary/define-action
- Construct: a story action in the thing's own block
- Found by: reader
- Wanted: Flatter Miss Lark and she softens.
- First attempt:
```chord
create Miss Lark
  on the player flattering
    change Miss Lark to softened
    phrase lark-softens
  end on
```
- What happened: Scratch copy, the reader's lines: ``[analysis.story-action-on-clause] `on the player flattering` in `Miss Lark`'s block would never run``. The message is clear and tells the way round. A standard verb is answered in the block and a new one is not, so what Miss Lark does is in three places: a trait above her, her own block and the trait on the arm. F16 counts the traits but not the cause.
- Final form: e040-automaton-orchestra.story:1205
```chord
define trait vain-about-the-hall
  on the player flattering
    change Miss Lark to softened
    phrase lark-softens
  end on

  on the player apologising
    change Miss Lark to brisk
    phrase lark-forgives
  end on
end trait
```
- Cost: four traits with one wearer each (`vain-about-the-hall`, `easily-frightened`, `showpiece`, `windable`), three of which call their wearer or her neighbour by name
- Changed the puzzle: no

### F35 — Sorry, said two ways
- Kind: two-ways
- Topic: vocabulary/extend-action
- Construct: a story verb beside saying_sorry
- Found by: reader
- Wanted: An apology brings Miss Lark round, however it is worded.
- First attempt:
```chord
extend action saying_sorry
  grammar
    apologise or apologize to the target
```
- What happened: The standard `saying_sorry` hears a bare SORRY in a conversation. The story's own `apologising` hears APOLOGISE TO LARK and SAY SORRY TO LARK. Neither hears the other's wording, so she has the same two lines under both. Extending the standard verb (scratch copy) compiled and served her, but SAY SORRY TO LARK then gave "No one has asked you anything." Jem has only one of the two.
- Final form: e040-automaton-orchestra.story:1288
```chord
  on the player saying_sorry
    change Miss Lark to brisk
    phrase lark-forgives
  end on
```
- Cost: one response written twice for Miss Lark, and a bare SORRY that Jem does not hear
- Changed the puzzle: no

### F36 — A right drum and a wrong one
- Kind: two-ways
- Topic: flow/select-on-a-value
- Construct: one condition over several statements
- Found by: reader
- Wanted: If the order is right the drum is pinned. If not, the pins drop out.
- First attempt:
```chord
    change the tune drum to pinned when right is 4
    select on the tune drum's state
      when pinned
        award drum-pinned
        phrase drum-true
      when blank
        phrase drum-false
        set filled to 0
        set right to 0
    end select
```
- What happened: The clause tests `when right is 4` three times and `when the tune drum is blank` three times, and the two outcomes are mixed together. The reader's form works in a scratch copy, wrong try and right one. It is documented at flow/select-on-a-value, but only as one arm for each thing said on examining. The primer says there is no `if` and advises "a `when` on every line".
- Final form: e040-automaton-orchestra.story:621
```chord
  on the player turning
    refuse when filled is less than 4: drum-wants-pins
    phrase drum-true when right is 4
    phrase drum-false when right is less than 4
    change the tune drum to pinned when right is 4
    award drum-pinned when right is 4
    each drum-pin
      move the match to the pin tray when the tune drum is blank
    end each
    set filled to 0 when the tune drum is blank
    set right to 0 when the tune drum is blank
  end on
```
- Cost: six repeated conditions, where two arms would show the two outcomes
- Changed the puzzle: no

### F37 — Nobody takes what is not for them
- Kind: said-awkwardly
- Topic: behavior/refusals
- Construct: a person refuses gifts by default
- Found by: reader
- Wanted: Everything handed over is handed to the right person or handed back.
- First attempt:
```chord
  on the player giving
    refuse when the recipient is not Jem: keep-hold
  end on
```
- What happened: A person takes whatever is offered, and keeps it. The reader's line gives ``No entity named `recipient`.`` in a scratch copy: the clause on the thing cannot ask who it is being given to (F8 is the same want from the container's side). So nine things wear a trait that refuses every gift, and the top, the bird and the letter each refuse when the right person is not in the room. That is not the same: with Jem beside her, Madame Orsini may still be given the top. The writer mentions this below without an entry.
- Final form: e040-automaton-orchestra.story:1219
```chord
define trait needed-tonight
  on the player giving
    refuse keep-hold
  end on
end trait
```
- Cost: one trait on nine things and three clauses that test the wrong fact
- Changed the puzzle: no

### F38 — Three cogs out of one pocket
- Kind: said-awkwardly
- Topic: flow/each-blocks
- Construct: moving everything a person has
- Found by: reader
- Wanted: He turns out his pocket.
- First attempt:
```chord
    each pocketed
      move the match to the player
    end each
```
- What happened: The three moves, the change, the award and a phrase are written in full twice, once for the swap and once for his conscience, and nothing lets two clauses share them. With `define condition pocketed: Jem has it`, the reader's loop compiles and gives back the top as well, just swapped (scratch copy). It works once the cogs wear a marking trait and the condition asks for it.
- Final form: e040-automaton-orchestra.story:1352
```chord
    move the large cog to the player
    move the middle cog to the player
    move the small cog to the player
```
- Cost: five of the six lines repeated
- Changed the puzzle: no

### F39 — How many are mended
- Kind: said-awkwardly
- Topic: behavior/conditions
- Construct: counting the things in a condition
- Found by: reader
- Wanted: Herr Zoller's mood lifts as the players are mended.
- First attempt:
```chord
define condition sound-player: it is a bandsman and it is coupled
  on every turn while at least 3 sound-player and Herr Zoller is despairing
```
- What happened: Scratch copy, the reader's lines: ``Expected a predicate (is, has, holds, wears) after the subject.`` `any` and `no` are the only questions about a set, so a counter is raised by hand in each of the three clauses that couple a player.
- Final form: e040-automaton-orchestra.story:83
```chord
define counter mended
```
- Cost: a counter and three `raise` lines for a number the world already holds
- Changed the puzzle: no

### F40 — An upright piano
- Kind: said-awkwardly
- Topic: world/creating-things
- Construct: singular of for a name the rule cannot turn
- Found by: reader
- Wanted: There is one piano.
- First attempt:
```chord
create the upright piano aka piano
  a thing, singular, scenery
```
- What happened: From the compile log: ``[analysis.singular-plural-unsafe-ending] `upright piano`: write `singular of <its plural>` — the rule cannot tell the other form of `piano`.`` The message is clear. The word `singular` has already said all that the story needs, and no pianos are ever spoken of. The shelves, the roses and the benches wanted the same.
- Final form: e040-automaton-orchestra.story:391
```chord
  a thing, singular of upright pianos, scenery
```
- Cost: a plural that nothing uses; `shelf`, `rose` and `bench` had to leave the `aka` lines
- Changed the puzzle: no

### F41 — Taking a pin on the way to the drum
- Kind: platform-defect
- Topic: behavior/on-and-after
- Construct: an implied take reported twice
- Found by: reader
- Wanted: You tap the pin home.
- First attempt:
```chord
  after the player inserting the tune drum
    phrase taps-soh
```
- What happened: With the pin still in the tray, `put steel pin in drum` prints four paragraphs: "(first taking the steel pin)", "You take the steel pin from the pin tray.", "You put the steel pin in the tune drum.", "You tap the pin home. Soh." The first two are both the platform's, and say one thing. With the bird on the floor, GIVE gives "(first taking the clockwork nightingale)" and then "Taken." After a wrong tune the player reads this for each of the four pins.
- Final form: e040-automaton-orchestra.story:672
```chord
  after the player inserting the tune drum
    move the steel pin offstage
    raise filled by 1
    raise right by 1 when filled is 1
    phrase taps-soh
  end after
```
- Cost: eight lines of the platform's for four pins
- Changed the puzzle: no

### F42 — Jem waits for an answer
- Kind: wrong-silently
- Topic: characters-and-conversation/exchanges
- Construct: on silence
- Found by: reader
- Known: K12
- First attempt:
```chord
  on silence:
    phrase jem-waits
```
- Final form: e040-automaton-orchestra.story:1439
```chord
  on silence:
    phrase jem-waits
```

### F43 — What you are carrying
- Kind: platform-defect
- Topic: world/creating-things
- Construct: articles in the inventory
- Found by: reader
- Known: K10
- First attempt:
```chord
  carries the letter
  carries the tool roll
  carries the screwdriver
```
- Final form: e040-automaton-orchestra.story:1023
```chord
  carries the letter
  carries the tool roll
  carries the screwdriver
```

### F44 — Talking to Zoller again
- Kind: platform-defect
- Topic: characters-and-conversation/greetings
- Construct: on return
- Found by: reader
- Known: K21
- First attempt:
```chord
  on return: phrase zoller-again
```
- Final form: e040-automaton-orchestra.story:1135
```chord
  on return: phrase zoller-again
```

## Where the intent and the story differ

- The intent says twenty-three places and lists twenty-six. The story has the twenty-six.
- Miss Lark and Jem stand still while the player is in the room, not only during talk (F11).
- Herr Zoller's mood lifts in three steps, at the third mending and at the twelfth player, and not at each one (F18).
- A wrong drum is described and not played (F7).
- Two rooms lost their owners' names (F21).
- The things the evening depends on cannot be given away to the wrong person. The intent only promised that no mistake shuts the player out; the platform lets anyone be given anything, so each such thing carries a trait that refuses.
