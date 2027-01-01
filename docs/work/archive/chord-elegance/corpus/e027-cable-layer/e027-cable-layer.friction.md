# Friction log: e027-cable-layer

The first attempts in F5 to F9, F14, F16, F17, F21 and F22 were written down before they were compiled. The others were logged after they failed. Those in F4 and F6 were never compiled, because K5 and K11 already said what would happen.

### F1 — A person cannot announce their own arrival from an every-turn clause
- Kind: wrong-silently
- Topic: characters-and-conversation/goals
- Construct: phrase in a person's own every-turn clause after they walk in
- Found by: writer
- Wanted: The captain walks into the room where the player is, and a line says so.
- First attempt:
```chord
  on every turn while orde-may-walk
    select on Captain Orde's state
      when on-the-bridge
        change Captain Orde to at-the-charts
        Captain Orde goes east
    end select
    phrase orde-arrives when Captain Orde is here
```
- What happened: The captain was in the next `look`, and nothing had been printed. In a scratch story with `phrase moss-here when Moss is here` and `phrase moss-away when Moss is not here` under the walking lines, "MOSS IS AWAY" printed on each turn he left, and nothing at all printed on the turn he came in. The words seem to be tagged with where the person was when the clause began, so the player, who was not with him then, never sees them. `when Captain Orde moves` prints, and it reads better, but nothing pointed to it.
- Final form: people.chord:195
```chord
  when Captain Orde moves
    phrase orde-arrives when Captain Orde is here
  end when
```
- Cost: a second clause, and a scratch story to find out that the condition was not at fault
- Changed the puzzle: no

### F2 — A timer on scenery that is in several rooms speaks only in the first
- Kind: wrong-silently
- Topic: flow/timers
- Construct: define timer for a backdrop
- Found by: writer
- Wanted: The look of the sea warns the player a turn before it changes, wherever on deck they stand.
- First attempt:
```chord
define timer swell for the sea
  running
  running-on
  turning
    Far out, the look of the sea is changing.
```
- What happened: The timer ran and expired, and the machine moved on it, but the warning never printed on the Drum Platform. In a scratch story with the sea `in the Decks`, a region of two rooms, the line printed when the player stood in the first room of the region and not in the second. A `phrase` or an examine finds the sea in every room; the timer finds it in one.
- Final form: drum.chord:30
```chord
define timer swell for the drum brake
  running
  running-on
  turning
    Far out, the look of the sea is changing.
end timer
```
- Cost: the sea's own timer belongs to the brake
- Changed the puzzle: no

### F3 — Showing a thing to a person with a title
- Kind: diagnostic-misled
- Topic: behavior/on-and-after
- Construct: second noun on a clause head, a name of two words
- Found by: writer
- Wanted: When the player shows the nail to Captain Orde, he looks at it.
- First attempt:
```chord
  on the player showing Captain Orde
```
- What happened: "`on the player showing Captain Orde` — `the player showing Captain` is not the player or a character. A head is `on <who acts> <action>`: the actor first, then the action word (here `Orde`) — e.g. `on the player Orde`." The missing word is `to`. The message takes the captain's surname for a verb and suggests a line that means nothing.
- Final form: proof.chord:33
```chord
  on the player showing to Captain Orde
    refuse when the iron nail is laid: seen-that
    change the iron nail to laid
    phrase orde-sees-nail
  end on
```
- Cost: two compiles
- Changed the puzzle: no

### F4 — Five proofs, one clause five times
- Kind: said-awkwardly
- Topic: behavior/on-and-after
- Construct: showing to a named person, inside a trait
- Found by: writer
- Known: K5
- First attempt:
```chord
define trait proof
  on the player showing to Captain Orde
    change it to laid
```
- Final form: proof.chord:33
```chord
  on the player showing to Captain Orde
    refuse when the iron nail is laid: seen-that
    change the iron nail to laid
    phrase orde-sees-nail
  end on
```

### F5 — Two things more beside the nail
- Kind: said-awkwardly
- Topic: behavior/requirements
- Construct: counting the things a condition holds for
- Found by: writer
- Wanted: The captain wants the nail and any two of the other four proofs.
- First attempt:
```chord
define condition laid-proof: it is a proof and it is laid
  Captain Orde must have at least 2 laid-proof: orde-wants-more
```
- What happened: "Unknown statement `Orde` in `on` block." `any` and `no` ask whether a named condition holds for something, and nothing asks for how many.
- Final form: proof.chord:160
```chord
define condition thin-case: Captain Orde's case is less than 2
```
- Cost: a counter on the captain, raised by hand in four places, that has to agree with four states
- Changed the puzzle: no

### F6 — His conscience
- Kind: said-awkwardly
- Topic: characters-and-conversation/conscience
- Construct: burdened by
- Found by: writer
- Known: K11
- First attempt:
```chord
  knows the-nails, witnessed, certain
  burdened by the-nails
  goal come-clean, high
    active when Splicer Doyle is breaking
```
- Final form: people.chord:127
```chord
  goal come-clean, high
    active when Splicer Doyle's weight is at least 3
    seek the player
    wait for doyle-lighter-now
    move to the Joint Shop
```

### F7 — He comes, he speaks, and he gives
- Kind: said-awkwardly
- Topic: characters-and-conversation/goals
- Construct: goal steps say then give, when the player walks on
- Found by: writer
- Wanted: Doyle finds the player, says his piece, and hands over the two nails in one breath.
- First attempt:
```chord
    seek the player
    say doyle-comes-clean to the player
    give the twist of rag to the player
    move to the Joint Shop
```
- What happened: He spoke in the Carpenter's Shop: "He holds out a twist of rag." The player walked on, and `give` then waited for the player to come back to that room. The rag was never handed over, and he was gone from the Joint Shop for the rest of the game. There is no way to say that two steps happen on one turn, or that a goal goes back to `seek`.
- Final form: people.chord:134
```chord
  on every turn while doyle-ready and Splicer Doyle is here
    move the twist of rag to the player
    phrase doyle-comes-clean
  end on
```
- Cost: the goal only walks him; the speech and the gift moved to an every-turn clause, with two conditions that are each other's opposite
- Changed the puzzle: no

### F8 — The captain's rounds
- Kind: said-awkwardly
- Topic: characters-and-conversation/goals
- Construct: patrol with a stop at each place
- Found by: writer
- Wanted: The captain goes from the bridge to the chart room to the drum, stays a while at each, and does not leave while someone is talking to him.
- First attempt:
```chord
  a person, proper, patrol with route [the Bridge, the Chart Room, the Drum Platform] while the Constant Anne is steaming
```
- What happened: `patrol with route [...]` alone works, and he takes a step every turn, so he walked out between one `show` and the next: "You can't see any such thing." No page names a setting for how long he stops. A `define machine` with "Captain Orde goes east" under `on enter` is refused: "an `on` clause is deciding whether the triggering action happens, and cannot perform another". Nothing triggers a machine's `on enter`, so that message is about something else.
- Final form: people.chord:177
```chord
  on every turn while orde-may-walk
    select on Captain Orde's state
      when on-the-bridge
        change Captain Orde to at-the-charts
        Captain Orde goes east
      when at-the-charts
        change Captain Orde to by-the-drum
        Captain Orde goes west
        Captain Orde goes down
        Captain Orde goes east
      when by-the-drum
        change Captain Orde to on-the-bridge
        Captain Orde goes west
        Captain Orde goes up
    end select
    restart pause
  end on

  when Captain Orde moves
```
- Cost: a timer of four named turns that say nothing, three states, and nineteen lines for one sentence. He also now stays as long as the player is with him, which the intent file does not say
- Changed the puzzle: no

### F9 — Swayed by the Chief
- Kind: cannot-be-said
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: influence while a condition holds
- Found by: writer
- Wanted: While the Chief blames the makers his certainty fills the room. When he is convinced, it stops.
- First attempt:
```chord
  influence certainty, passive, room while Chief Whitlock is not convinced
    makes mood nervous
    phrase chief-booms on witnessed
  end influence
```
- What happened: "Unexpected trailing text in the `influence` header: `while`." An influence cannot be ended, and by K31 a condition on its phrase would be ignored. I took the influence out. Miss Farrow's caution is a `when chief-listening` on her topic row instead.
- Final form: people.chord:12
```chord
  on every turn while Chief Whitlock is here and Chief Whitlock is blaming and one chance in 5
    phrase chief-booms
  end on
```
- Cost: the influence is gone; a dice roll and a condition on a topic row stand in for it
- Changed the puzzle: no

### F10 — A man who will not judge on a guess
- Kind: cannot-be-said
- Topic: characters-and-conversation/principles
- Construct: a principle of the author's own
- Found by: writer
- Wanted: It is a principle of the captain's that he will not condemn a man without proof.
- First attempt:
```chord
  never condemns without proof
```
- What happened: "`condemns without proof` is not an act category — the vocabulary: betrays a confidence, lies, harms, steals, breaks a promise, abandons, trespasses." He has `never abandons`, which nothing in the story reads. What he will not do is a refusal in the accusing clause.
- Final form: proof.chord:152
```chord
    refuse when thin-case: orde-wants-more
```
- Cost: the principle is not on the captain at all, but in the trait of the man he judges
- Changed the puzzle: no

### F11 — A dead question
- Kind: said-awkwardly
- Topic: characters-and-conversation/exchanges
- Construct: an exchange left by walking away
- Found by: writer
- Known: K14
- First attempt:
```chord
  beat, when the sounder is heard:
    phrase farrow-asks
    then asks the-reading
```
- Final form: people.chord:97
```chord
    refuse when the sounder is unread: farrow-listen-first
    phrase farrow-asks
    then asks the-reading
```

### F12 — Talking to her again
- Kind: platform-defect
- Topic: characters-and-conversation/exchanges
- Construct: second TALK TO in an open conversation
- Found by: writer
- Known: K21
- First attempt:
```chord
define greetings for Miss Farrow
  on return:
    phrase farrow-again
```
- Final form: people.chord:86
```chord
define greetings for Miss Farrow
  first time:
    phrase farrow-hello
  on return:
    phrase farrow-again
end greetings
```

### F13 — The ship is she
- Kind: cannot-be-said
- Topic: vocabulary/define-pronouns
- Construct: pronouns on a thing
- Found by: writer
- Wanted: Everyone calls the ship "she", and so does the story.
- First attempt:
```chord
create the Constant Anne aka ship
  a thing, singular, scenery, proper
  pronouns she
```
- What happened: "`pronouns` is a person line — `Constant Anne` is not a person." Ships are the everyday case of a thing with a pronoun.
- Final form: deck.chord:205
```chord
create the Constant Anne aka ship
  a thing, singular, scenery, proper
  in the Weather Decks
  states, reversible: steaming, holding
```
- Cost: the platform calls her "it"; only my own sentences say "she"
- Changed the puzzle: no

### F14 — One person called they
- Kind: said-awkwardly
- Topic: vocabulary/define-pronouns
- Construct: define pronouns for someone never met
- Found by: writer
- Wanted: The operator on shore is one person, called "they", and speaks of "themself".
- First attempt:
```chord
define pronouns operator
  subject they
  object them
  possessive their
  possessive-pronoun theirs
  reflexive themself
end pronouns
```
- What happened: The set compiles and reads well. The operator is only ever talked about, in lines I wrote myself, and the guide page shows no marker that would print the set inside a phrase. Every "they", "them" and "themself" in the story is typed by hand, and the set could be deleted without changing a word.
- Final form: wire.chord:3
```chord
define pronouns operator
  subject they
  object them
  possessive their
  possessive-pronoun theirs
  reflexive themself
end pronouns
```
- Cost: seven lines that do nothing the player can see
- Changed the puzzle: no

### F15 — Clicks as a sound of the world
- Kind: wrong-silently
- Topic: world/sound-music-and-images
- Construct: play sound inside an on listening clause
- Found by: writer
- Wanted: Listening to the sounder makes the leaking clicks heard, in the words the sound's own block gives.
- First attempt:
```chord
  on the player listening
    play sound leaking-clicks when silent
  end on
```
- What happened: "The sounder isn't making any sound." Then Miss Farrow's "Well? Is it a break, or a leak?", and then the clicks. A sound's `heard:` line does not count as the clause having printed something, so the stock line denies the sound first, and the sound's own words come after everyone else has spoken.
- Final form: wire.chord:24
```chord
  on the player listening
    phrase lively-clicks when laying
    phrase leaking-clicks when silent
    phrase line-is-cut when line-in-two
    phrase lively-clicks when spliced
  end on
```
- Cost: the clicks are phrases, and the story's one declared sound has no words
- Changed the puzzle: no

### F16 — The quiet when the engines stop
- Kind: wrong-silently
- Topic: world/regions
- Construct: on the player listening in a region
- Found by: writer
- Wanted: LISTEN anywhere below gives the engines, and gives silence when the ship is stopped.
- First attempt:
```chord
create the Between Decks
  a region
  on the player listening
    phrase engines-beat when the Constant Anne is steaming
```
- What happened: It compiled, and the game said "You hear nothing out of the ordinary." The region's clause never runs for a player's action. The next try, `loud while the Constant Anne is steaming`, is refused: "Conditional composition isn't supported for `loud`".
- Final form: below.chord:3
```chord
define trait below-decks
  on the player listening
    phrase engines-heard when the Constant Anne is steaming
    phrase engines-stopped when the Constant Anne is holding
  end on
end trait
```
- Cost: two traits spread over twenty rooms, beside the region they are already in
- Changed the puzzle: no

### F17 — Gum and tar without end
- Kind: diagnostic-misled
- Topic: vocabulary/define-action
- Construct: putting an endless stuff in a vessel
- Found by: writer
- Wanted: The player puts gum in the pot as often as they like, and the barrel never runs out.
- First attempt:
```chord
create the gum
  a thing, singular, scenery
  on the player inserting the compound pot
    raise the compound pot's gum by 1
```
- What happened: "The gum is fixed in place." The game tries to take the gum before it asks the gum's clause. A verb of my own, `put the stuff in the vessel`, claimed `while the player is in the Galley` as the define-action page shows, is refused: "`put :stuff in :vessel` is already the standard `inserting` grammar". It compiles when the pot is spelled out as a word.
- Final form: splice.chord:79
```chord
define trait measured
  on the player adding
    refuse when the compound pot's fill is 4: pot-full
    raise the compound pot's fill by 1
  end on
end trait

define action adding while the player is in the Galley
  grammar
    add the stuff
    add the stuff to [the] pot or compound or mixture
    put the stuff in or into [the] pot or compound or mixture
  the stuff must be reachable
  the player must reach the compound pot: pot-not-here
  otherwise refuse not-in-the-pot
```
- Cost: a verb, a trait, and an `after` clause on each of the two things
- Changed the puzzle: no

### F18 — Pouring over the joint
- Kind: wrong-silently
- Topic: vocabulary/define-trait
- Construct: a trait clause on the second noun of a story verb
- Found by: writer
- Wanted: POUR COMPOUND OVER ENDS is the third step of the joint, so the joint answers it, as it does the other three.
- First attempt:
```chord
define action pouring
  grammar
    pour the stuff on or over or onto the target
define trait jointed
  on the player pouring
    it must be twisted: twist-first
```
- What happened: "That would do no good here." Only the first noun's traits are asked. There was no warning that a clause on the second noun's trait can never run. The other three steps are on the joint, and this one had to go on the pot.
- Final form: splice.chord:109
```chord
  on the player pouring
    the player must see the cable ends: nothing-to-pour-on
    refuse when the cable ends is raw-ended: strip-first
    refuse when the cable ends is stripped: twist-first
    the cable ends must be twisted: step-done
    the player must have the compound pot: needs-compound
```
- Cost: the four steps of one job are in two traits, and this one names the joint five times
- Changed the puzzle: no

### F19 — The ends is stripped
- Kind: said-awkwardly
- Topic: behavior/conditions
- Construct: is with a plural thing
- Found by: writer
- Wanted: The cable ends are stripped.
- First attempt:
```chord
    refuse when the cable ends are stripped: twist-first
```
- What happened: "Unknown predicate `are` — expected is, is a, is in, has, holds, wears, feels, knows, remembers, or can see/reach/hear." The thing is declared `plural`, and the grammar has `are` for the sails of a vehicle only.
- Final form: splice.chord:111
```chord
    refuse when the cable ends is raw-ended: strip-first
    refuse when the cable ends is stripped: twist-first
    the cable ends must be twisted: step-done
```
- Cost: three lines of bad English in the source
- Changed the puzzle: no

### F20 — Reading a card
- Kind: wrong-silently
- Topic: world/kinds-traits-and-settings
- Construct: readable with no text
- Found by: writer
- Wanted: READ CARD gives the words on it.
- First attempt:
```chord
create the carpenter's book
  a thing, singular, readable

  The carpenter writes down everything that leaves his shop. NAILS...
```
- What happened: "The carpenter's book reads:" and then an empty line. The words were in the description, and `readable` compiled without its `with text`, and without a word about it.
- Final form: wire.chord:82
```chord
create the printed card aka card
  a thing, singular, scenery, readable
  in the Instrument Store

  A square of card, printed in capitals, and meant to be read.

  on the player reading
    phrase printed-text
  end on

  phrase printed-text:
    TO TELL ONE FAULT FROM ANOTHER.{br}A BREAK: THE SOUNDER IS QUITE SILENT, AND THE SPOT RESTS AT ZERO.{br}A LEAK: THE CLICKS ARE FAINT AND RUN TOGETHER, AND THE SPOT SWINGS TOO FAR.
```
- Cost: a clause and a phrase on each of six things that are read
- Changed the puzzle: no

### F21 — Sixteen turns
- Kind: said-awkwardly
- Topic: flow/timers
- Construct: a long timer with nothing to say
- Found by: writer
- Wanted: The compound stays hot for sixteen turns.
- First attempt:
```chord
define timer cooling for the compound pot
  16 turns
end timer
```
- What happened: "Expected a state name (one word), `meanwhile`, or `interrupted one chance in <n>` inside `define timer`." The guide says a timer never sees a number. For the ten strokes of the bell that is right, because each turn is said. For a pot going cold it means typing one to sixteen.
- Final form: splice.chord:60
```chord
define timer cooling for the compound pot
  one
  two
  three
  four
  five
```
- Cost: five timers in the story and forty-four turn names, of which ten say anything
- Changed the puzzle: no

### F22 — Rowing the gig
- Kind: said-awkwardly
- Topic: world/sailing
- Construct: a new word for steer
- Found by: writer
- Wanted: The player rows the gig to the buoy with ROW EAST.
- First attempt:
```chord
extend action steering
  grammar
    row the direction
```
- What happened: It compiled, and ROW EAST answered "You can't see any such thing." The same shape, with a `directions` block, works on `going` (F33), so the direction is read as a noun here. The gig became a sailing boat with a wind from the south, and the boatswain's mate tells the player to steer. (The intent file says twenty-three rooms; the rooms it lists come to twenty-five, and all are built.)
- Final form: water.chord:55
```chord
  A narrow boat with one brown sail and four oars. The boatswain's mate sits forward, and will do what you tell him: steer east, or steer west. When you are back at the ship, get out of the gig to climb the ladder.

  sailing
    0 to 44 degrees: stopped
    45 to 180 degrees: 1 turn
    calm: stopped
```
- Cost: the word "row" is gone, and the gig sails
- Changed the puzzle: yes, the crossing is a small matter of wind, and steering into it stops the boat

### F23 — Out of the gig
- Kind: platform-defect
- Topic: world/sailing
- Construct: OUT aboard a compass vehicle
- Found by: writer
- Wanted: OUT gets the player out of the gig.
- First attempt:
```chord
  on the player exiting
    refuse when afloat: stay-in-gig
  end on
```
- What happened: "You can't steer the gig that way." OUT is taken as a direction to steer, even at the ship's side. UP, the way back to the ladder, gets the same answer. GET OUT works. LEAVE GIG is "I don't understand that."
- Final form: water.chord:63
```chord
  on the player exiting
    refuse when afloat: stay-in-gig
  end on
```
- Cost: the gig's description has to teach the words
- Changed the puzzle: no

### F24 — Boarding a boat
- Kind: diagnostic-misled
- Topic: world/vehicles
- Construct: on the player boarding
- Found by: writer
- Wanted: BOARD GIG gets into it, as anyone would type.
- First attempt:
```chord
  on the player boarding
    refuse get-in-instead
  end on
```
- What happened: BOARD GIG answers "You can't board the gig." The clause above passed the compiler ("gate-clean") and then the story would not load: "no standard action consults `if.action.boarding`, so this clause would never fire". `remove from action boarding` says "no standard action has that name", though the vehicles page calls BOARD a command. Adding the wording to `entering` works, with no complaint that `boarding` has it.
- Final form: water.chord:67
```chord
extend action entering
  grammar
    board the portal
```
- Cost: three compiles, and a story that compiled and did not load
- Changed the puzzle: no

### F25 — The player among the things in the gig
- Kind: platform-defect
- Topic: world/vehicles
- Construct: LOOK from inside a vehicle
- Found by: writer
- Wanted: LOOK, from the gig, shows the water, the buoy and what is lying in the boat.
- First attempt:
```chord
create the gig
  a vehicle, singular
  carries: in
```
- What happened: "In the gig you see a junior electrician and a jointer's knife." The player is listed to themself. The Expanses page shows the same thing in its own transcript, "In the skiff you see a telescope and an Alex."
- Final form: water.chord:44
```chord
create the gig
  a vehicle, singular
  in the Grey Water at 1, 2
  movement: open
  carries: in
```
- Cost: none; it is left as it is
- Changed the puzzle: no

### F26 — Two carried things
- Kind: platform-defect
- Topic: world/placing-and-wearing
- Construct: inventory of several things
- Found by: writer
- Known: K10
- First attempt:
```chord
create the carpenter's book aka book, stores book
  a thing, singular
```
- Final form: proof.chord:54
```chord
create the carpenter's book aka book, stores book
  a thing, singular, readable, needed
  in the Carpenter's Shop
```

### F27 — Named by a stranger to the captain
- Kind: read-well
- Topic: world/the-player-role
- Construct: remembers, and must be remembered
- Final form: e027-cable-layer.story:36
```chord
  remembers Chief Whitlock
  remembers Miss Farrow
  remembers Splicer Doyle
  remembers Captain Orde
  remembers Tolley
```

### F28 — The trick at the brake
- Kind: read-well
- Topic: flow/state-machines
- Construct: a machine moved by a timer while a condition holds
- Final form: drum.chord:44
```chord
  state calm-water
    on enter
      change the sea to calm
      restart the drum brake's swell
      phrase trick-calm
    end on
    when brake-left: walked-off
    when the drum brake's swell has expired while brake-right: long-swell
    when the drum brake's swell has expired: snatched
```

### F29 — A lever with three notches
- Kind: read-well
- Topic: flow/state-machines
- Construct: settable over reversible states
- Final form: drum.chord:5
```chord
  a thing, singular, scenery, settable
  in the Drum Platform
  states, reversible: easy, slack, hard
```

### F30 — She waits for the sounder
- Kind: read-well
- Topic: characters-and-conversation/exchanges
- Construct: a conversation beat with its own condition, and then asks
- Final form: people.chord:60
```chord
define conversation the-dead-line for Miss Farrow
  opens when silent
  beat:
    phrase farrow-begins
  beat, when the sounder is heard:
    phrase farrow-asks
    then asks the-reading
  conclusion:
    phrase farrow-waits
end conversation
```

### F31 — Her regard
- Kind: read-well
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: change feeling, read in a description
- Final form: people.chord:57
```chord
  phrase detail while Miss Farrow feels likes the junior electrician:
    She has put your name in the log beside hers.
```

### F32 — Is anyone watching him
- Kind: read-well
- Topic: vocabulary/define-condition
- Construct: any and no over an open condition with can see
- Final form: proof.chord:52
```chord
define condition onlooker: it is a person and it is not the junior electrician and it is not Chief Whitlock and it can see Chief Whitlock
```

### F33 — Forward and aft
- Kind: read-well
- Topic: vocabulary/extend-action
- Construct: new direction words for going
- Final form: deck.chord:6
```chord
extend action going
  grammar
    go the direction
    the direction
  directions
    west or forward or fore
    east or aft
```

### F34 — Eight files
- Kind: read-well
- Topic: project/multi-file-stories
- Construct: import by subject
- Final form: e027-cable-layer.story:24
```chord
import "deck"
import "below"
import "water"
import "drum"
import "wire"
import "proof"
import "splice"
import "people"
```

### F35 — He comes in, and he is not there
- Kind: wrong-silently
- Topic: behavior/the-statements
- Construct: a person walks several rooms in one clause
- Found by: reader
- Wanted: The captain walks from the chart room to the drum, and is announced where he stops.
- First attempt:
```chord
  move Captain Orde to the Drum Platform
```
- What happened: The first attempt is the line the intent suggests. With three `goes` lines he passes through the Bridge and the Main Deck inside one turn, and `when Captain Orde moves` runs in each room on the way. The Main Deck and the Bridge both say "Captain Orde comes in on his rounds, and nods to everybody." Scratch copy: LOOK on the next turn does not list him, and TALK TO CAPTAIN answers "You can't see any such thing." This happens twice on the main line of the played story, at m-43 and m-53. With the single `move` above in place of the walk (scratch copy), `when Captain Orde moves` never runs, and all his arrival lines are lost.
- Final form: people.chord:182
```chord
      when at-the-charts
        change Captain Orde to by-the-drum
        Captain Orde goes west
        Captain Orde goes down
        Captain Orde goes east
```
- Cost: a line that says he has come when he has already gone, and nothing says that he went
- Changed the puzzle: no

### F36 — Proud, exact, and bound by duty
- Kind: wrong-silently
- Topic: characters-and-conversation/personality-and-temperament
- Construct: personality, temperament, principles and knowledge that nothing reads
- Found by: reader
- Wanted: The Chief is proud and quick-tempered, Miss Farrow is exact, and Doyle and the captain put duty first, and it shows in what they do.
- First attempt:
```chord
  a person, proper, very vain, impulsive, loyal, blameless
```
- What happened: The first attempt comes from the finished story. Scratch copy: I took out every personality word on the five people, both `temperament` lines, `never lies`, `never abandons`, `answers honestly` and `knows the-reading-of-the-line`, and made Tolley's `mood content` calm. I also took out the line that turns Miss Farrow `wary of` the player for a wrong answer: she begins wary, so it changes nothing, and she does not cool as the intent file says. All 203 cards printed exactly the same text. Everything these people do comes from states, counters, topic rows and phrases. The compiler does not say that the lines are unread. The guide page says that personality "colors how a line is delivered".
- Final form: people.chord:165
```chord
create Captain Orde aka captain, orde
  a person, proper, honest, stubborn, blameless
  pronouns he
  in the Bridge
  mood calm
  temperament duty over desire
  never abandons
```
- Cost: each character is written twice, once in words that do nothing and once in clauses
- Changed the puzzle: no

### F37 — One outcome, and a condition on every line of it
- Kind: said-awkwardly
- Topic: behavior/the-when-suffix
- Construct: several statements under one named condition
- Found by: reader
- Wanted: If the mixture is right it melts, is hot, and says so. If not, it is spoiled, and says why.
- First attempt:
```chord
    when good-mix
      change the compound pot to molten
      restart the compound pot's cooling
      phrase melt-good
```
- What happened: The first attempt is the line the intent suggests. The guide gives a block only for `select on` a value, so a named condition is repeated on each line. The same habit left a hole in proof.chord:22, where two lines say `when the iron nail is hidden` and the third, `change the iron nail to found`, does not. Scratch copy: once the captain has the nail, X LENGTH prints "One of the story's rules failed here: `change` to `found` moves iron-nail backward in a forward-only set (currently `laid`)". That one has a state, so `select on the iron nail's state` with a single `when hidden` arm works (scratch copy), and the second look then gives the ordinary description. The compiler did not warn of it.
- Final form: splice.chord:101
```chord
    change the compound pot to molten when good-mix
    restart the compound pot's cooling when good-mix
    change the compound pot to spoiled when not good-mix
    phrase melt-good when good-mix
    phrase melt-treacle when too-much-tar
    phrase melt-cracks when too-much-gum
```
- Cost: six conditions for two outcomes, and one missed condition that shows the player an error
- Changed the puzzle: no

### F38 — What must come first
- Kind: said-awkwardly
- Topic: world/states
- Construct: compare a state with its place in the list
- Found by: reader
- Wanted: The four steps go in order, and a step taken too soon is told what comes first.
- First attempt:
```chord
    refuse when it is at least stripped: step-done
```
- What happened: The first attempt is the line the intent suggests. Scratch copy: "`it` is not a declared counter — a comparison reads a counter." and "No entity named `stripped`." The states are written in order, and a forward-only list even enforces the order, but no condition can ask whether a thing has got as far as one of them. Every earlier state has to be named.
- Final form: splice.chord:187
```chord
  on the player binding
    refuse when it is raw-ended: strip-first
    refuse when it is stripped: twist-first
    refuse when it is twisted: seal-first
```
- Cost: a refusal for each earlier state in each step, longer with every step added
- Changed the puzzle: no

### F39 — Must be at least two
- Kind: diagnostic-misled
- Topic: behavior/requirements
- Construct: a requirement on a count
- Found by: reader
- Wanted: The captain's case must be at least two things strong.
- First attempt:
```chord
    the captain's case must be at least 2: orde-wants-more
```
- What happened: The first attempt is the line the intent suggests. Scratch copy: "No entity named `at least`." `the compound pot's fill must be 4` is accepted at splice.chord:100, and `is at least 2` is accepted in a condition, but the two do not join, and the message takes the comparison for a thing. Written as `Captain Orde's case must be at least 2`, it fails sooner: "Unknown statement `Captain` in `on` block." A requirement cannot open with a capital letter, so no line can start with the name of a person who has no "the". The requirements page says so in passing; the message does not. `the captain must be by-the-drum` compiles, through his other name.
- Final form: proof.chord:152
```chord
    refuse when thin-case: orde-wants-more
```
- Cost: the requirement is turned inside out, into a named condition for its failure
- Changed the puzzle: no

### F40 — Arrives at the Alongside
- Kind: platform-defect
- Topic: world/vehicles
- Construct: arrival line for a room with a proper name
- Found by: reader
- Wanted: The gig comes back alongside, in good English.
- First attempt:
```chord
create Alongside
  a room, proper
```
- What happened: The first attempt comes from the finished story. "The gig arrives at the Alongside." LOOK from the water gets the same name right: "Alongside, close by, to the west." Adding `room name: Alongside` changes nothing (scratch copy).
- Final form: water.chord:16
```chord
create Alongside
  a room, proper
  seen from afar: the long black side of the Constant Anne
```
- Cost: none; the bad line is on the main line of play
- Changed the puzzle: no

### F41 — Taking the line from the Mark Buoy
- Kind: platform-defect
- Topic: world/vehicles
- Construct: taking a thing in the room from inside a vehicle
- Found by: reader
- Wanted: The player, sitting in the gig, takes the line.
- First attempt:
```chord
create the messenger line aka line, rope
  a thing, singular, needed
  in the Mark Buoy
```
- What happened: The first attempt comes from the finished story. "You take the messenger line from the Mark Buoy." The room is spoken of as if it were a box. Scratch copy: taken again from the floor of the gig, the line answers with the usual "Taken."
- Final form: water.chord:34
```chord
create the messenger line aka line, rope
  a thing, singular, needed
  in the Mark Buoy
```
- Cost: none; it reads well enough here only because the room is named after a thing
- Changed the puzzle: no

### F42 — A place reached by boat is not described
- Kind: wrong-silently
- Topic: world/vehicles
- Construct: the room's own words on arrival in a vehicle
- Found by: reader
- Wanted: The gig goes out over the waves and comes to the buoy, and the player sees both.
- First attempt:
```chord
create the Mark Buoy
  a room
  seen from afar: a red buoy with a flag on it

  The red buoy rolls and shows its weed. The sea end of the cable hangs under it. The ship is to the west.
```
- What happened: The first attempt comes from the finished story. STEER EAST prints "You steer the gig east." and nothing about the open water. Three turns later comes "The gig arrives at the Mark Buoy.", and nothing about that either. On foot, every room is described on arrival. The whole crossing is played without a word of the prose written for it, and without a sight of the messenger line, unless the player types LOOK (scratch copy). The guide page's transcripts show the bare arrival line, and do not say that the room stays unseen.
- Final form: water.chord:22
```chord
create the Mark Buoy
  a room
  seen from afar: a red buoy with a flag on it

  The red buoy rolls and shows its weed. The sea end of the cable hangs under it. The ship is to the west.
```
- Cost: two descriptions that the main line never shows
- Changed the puzzle: no

### F43 — Looking at the buoy from the gig
- Kind: platform-defect
- Topic: world/expanses
- Construct: examining a landmark across an expanse
- Found by: reader
- Wanted: X BUOY, from the open water, says what can be seen of it from there.
- First attempt:
```chord
  seen from afar: a red buoy with a flag on it
```
- What happened: The first attempt comes from the finished story. Scratch copy, on the open water: X BUOY prints "a red buoy with a flag on it", as the whole answer, with no capital and no full stop. The words are a noun phrase, as in the guide's own examples ("a glint of hull against the dark"), and nothing puts them in a sentence.
- Final form: water.chord:24
```chord
  seen from afar: a red buoy with a flag on it
```
- Cost: none; it is left as it is
- Changed the puzzle: no

### F44 — Beats of the engines
- Kind: said-awkwardly
- Topic: world/creating-things
- Construct: singular of, for a thing that is never more than one
- Found by: reader
- Wanted: There is one twist of rag, one reel of yarn, one knife.
- First attempt:
```chord
create the mess shelf aka shelf
  a thing, singular, scenery
```
- What happened: The first attempt comes from the compile log, compile 1. "`mess shelf`: write `singular of <its plural>` — the rule cannot tell the other form of `shelf`." Scratch copy: the compiler asks the same for every name with "of" in it: "a name with a small word inside it has its head before its last word". So the author writes "singular of beats of the engines" and "singular of twists of rag", for things that will never be plural. The writer also wrote it on things that did not need it, such as "singular of coals" and "singular of oil men".
- Final form: splice.chord:255
```chord
create the reel of yarn aka yarn, reel
  a thing, singular of reels of yarn, needed
```
- Cost: thirteen of these in the story. Six are demanded, for plurals that no player will need
- Changed the puzzle: no

### F45 — Heard and unheard
- Kind: said-awkwardly
- Topic: world/states
- Construct: a state that means not yet
- Found by: reader
- Wanted: The sounder has been listened to, or it has not.
- First attempt:
```chord
  states: unheard, heard
```
- What happened: The first attempt comes from the compile log, compile 4. "`unheard` names the absence of `heard`, not a condition of sounder." The writer changed it to `unread`, which names an absence as well, and it compiled, because the rule looks only for a word and its own negative. `unshown, laid` passes in the same way on three of the proofs. The states are now a pair that do not match, and the check has not been met, only passed.
- Final form: wire.chord:20
```chord
  states: unread, heard
```
- Cost: a pair of words that are not opposites
- Changed the puzzle: no

### F46 — Not silent, under another name
- Kind: two-ways
- Topic: behavior/requirements
- Construct: refuse when not
- Found by: reader
- Wanted: Once the line is no longer dead, Miss Farrow has nothing to ask.
- First attempt:
```chord
    refuse when not laying: brake-not-yours
```
- What happened: The first attempt comes from the compile log, compile 2, on the brake. "State requirements positively — `refuse when not …` is not a form." The writer used `the story must be laying` there. For Miss Farrow a named condition whose whole body is `not silent` gets past the same rule. `the story must be silent: farrow-line-after` works in her topic row too (scratch copy), and needs no condition. The requirements page shows `must` in `on` bodies and says it is legal there and on `define action` lines. It does not mention topic rows.
- Final form: people.chord:96
```chord
    refuse when line-not-dead: farrow-line-after
```
- Cost: a named condition that exists only to hold a `not`
- Changed the puzzle: no

### F47 — Press the key, or send a signal
- Kind: two-ways
- Topic: vocabulary/define-action
- Construct: one act with a noun and without one
- Found by: reader
- Wanted: PRESS KEY and SEND SIGNAL are the same act.
- First attempt:
```chord
define action signalling
  grammar
    send [a] signal or message
    push or tap or press [the] key
```
- What happened: The first attempt is the line the intent suggests. The story has the act twice: a `pushing` clause on the key (wire.chord:62) and this action, with the same three refusals and the same ending. Scratch copy: with the grammar above and the key's clause taken out, PUSH KEY and PRESS KEY both work and every judged card passes. Nothing suggests it. PUSH is a standard verb, and the known message for a clash ("is already the standard `inserting` grammar", F17) teaches the writer not to try.
- Final form: wire.chord:95
```chord
define action signalling
  grammar
    send [a] signal or message
    signal [the] shore
    tap or press [the] key
  the player must be in the Testing Room: no-key-here
  refuse when silent: key-into-leak
  refuse when line-in-two: key-into-nothing
  refuse when laying: key-not-now
  win cable-speaks
```
- Cost: four lines written twice, and two places where the story can end
- Changed the puzzle: no

### F48 — Asking about a man who is not in the room
- Kind: wrong-silently
- Topic: behavior/topic-tables
- Construct: about a person who is elsewhere
- Found by: reader
- Known: K4
- First attempt:
```chord
  about Tolley:
    raise Splicer Doyle's weight by 1 when hauled
    phrase doyle-on-tolley
```
- Final form: people.chord:155
```chord
  about "tolley":
    raise Splicer Doyle's weight by 1 when hauled
    phrase doyle-on-tolley
```
