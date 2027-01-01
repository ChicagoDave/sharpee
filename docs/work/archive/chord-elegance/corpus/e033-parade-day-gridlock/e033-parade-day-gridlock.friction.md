# Friction log: Gridlock

The first attempts of F1 to F14, F21 to F24 and F30 to F32 were written here before they were compiled. The other entries were written down after the compiler or the game had answered, and F33 to F38 were noticed in play. "Scratch story" means a tiny story under `/tmp/elegance/e033-parade-day-gridlock/`.

### F1 — A surgeon at the other end of a telephone
- Kind: said-awkwardly
- Topic: characters-and-conversation/initiative
- Construct: talking to a person who is somewhere else
- Found by: writer
- Wanted: You talk to Yvette on the telephone from anywhere in the city, and she can ring you.
- First attempt:
```chord
create Yvette
  a person, proper
  in the Theatre Corridor
  heard through the telephone
```
- What happened: Nothing says it: `analysis.trait-not-declared` "Trait `heard through the telephone` is not declared". Second try, `in the telephone` (a container you carry): she rang and was heard, but `> ask yvette about heart` answered "Yvette is too far away." So a person in something you hold can speak to you and cannot be spoken to. Scratch story: the same answer when the person is carried by the player directly, and when the player is in a vehicle and the person is in the room. The person has to be directly in whatever the player is directly in.
- Final form: e033-parade-day-gridlock.story:445
```chord
  on every turn
    move Yvette here when on-foot
    move Yvette to the bicycle when the player is in the bicycle
    move Yvette to the city bus when the player is in the city bus
    move Yvette to the dragon float when the player is in the dragon float
  end on
```
- Cost: Yvette is `scenery` and is moved each turn into the room, the bicycle, the bus or the float, whichever the player is in: one line for each vehicle, so a new vehicle means a new line. She also shows in lists: "On the bicycle you see a courier and Yvette." `a person, unlisted` compiles and does not hide a person.
- Changed the puzzle: no

### F2 — Ice that lasts sixty turns
- Kind: cannot-be-said
- Topic: flow/timers
- Construct: a timer with a length in turns
- Found by: writer
- Wanted: The ice lasts sixty turns, and more ice starts it again.
- First attempt:
```chord
define timer melting for the cold box, 60 turns
end timer
```
- What happened: `parse.timer-head` "Expected `define timer <name> [for <owner>]` and nothing more on the line." A timer names each of its turns, so sixty turns would need sixty names.
- Final form: e033-parade-day-gridlock.story:418
```chord
  on every turn
    lower the cold box's ice by 1
    lose heart-lost when the cold box's ice is at most 0
  end on
```
- Cost: A counter lowered by hand each turn, three named conditions for its bands, and three states on Yvette so that each warning is said once. The timer's own expiry clause is lost.
- Changed the puzzle: no

### F3 — An elephant who wanders between three rooms
- Kind: read-well
- Topic: world/people
- Construct: wanderer with allowed-rooms
- Final form: e033-parade-day-gridlock.story:972
```chord
  a person, proper, sociable, wanderer with allowed-rooms [the Fountain Garden, the Town Hall Square, the Bridge Approach] and move-chance 20 and announces-movement true
```

### F4 — A policeman whose mood lifts by a step each time he is thanked
- Kind: said-awkwardly
- Topic: characters-and-conversation/mood
- Construct: change mood
- Found by: writer
- Wanted: Each thank-you lifts his mood one step, from sulking to softening to beaming.
- First attempt:
```chord
  after the player thanking
    change mood to softening when Officer Dunne is sulking
    change mood to beaming when Officer Dunne is softening
  end after
```
- What happened: Two troubles. The lines run in order and each sees the last one's effect, so one thank-you is written to go up two steps; the lines have to be put in reverse. And in a scratch story a detail `while Ada is beaming` was never printed, the drift that is K2.
- Final form: e033-parade-day-gridlock.story:309
```chord
    raise Officer Dunne's goodwill by 1
    phrase dunne-basks when dunne-is-pleased
    phrase dunne-softens when Officer Dunne's goodwill is less than 2
    phrase dunne-wavers when Officer Dunne's goodwill is at least 2 and Officer Dunne's goodwill is less than 3
    phrase dunne-admits when Officer Dunne's goodwill is at least 3 and not dunne-is-pleased
    award won-over-dunne when Officer Dunne's goodwill is at least 3
    change mood to beaming when Officer Dunne's goodwill is at least 3
    change Officer Dunne to radiant when Officer Dunne's goodwill is at least 3
```
- Cost: A counter and a declared state do the work, and `change mood` is left beside them doing nothing anyone sees. The thanked-again line must stand first and the change of state last, or the wrong phrase is chosen.
- Changed the puzzle: no

### F5 — A code typed on a keypad
- Kind: read-well
- Topic: vocabulary/define-action
- Construct: about row on an action
- Final form: e033-parade-day-gridlock.story:541
```chord
define action keying
  grammar
    type or key the code
    type or key the code on [the] keypad
  the code is a topic
  the player must see the keypad: no-keypad
  score opened-the-barrier worth 10
  about "4471":
    change the road barrier to raised
    award opened-the-barrier
    phrase barrier-rises
  otherwise refuse wrong-code
```

### F6 — A float that halts in the square until the mayor is satisfied
- Kind: said-awkwardly
- Topic: world/vehicles
- Construct: a stop where a line vehicle waits
- Found by: writer
- Wanted: The float drives itself, stops in the square, and goes on when the mayor has her gift.
- First attempt:
```chord
  stops: the Assembly Yard, the Grand Parade, the Town Hall Square while the mayor is waiting, the Bridge Approach
```
- What happened: Scratch story: `analysis.unknown-entity` "No entity named `Yard while Ada is here`." A line vehicle under way can only be told to stop, and only once it is there.
- Final form: e033-parade-day-gridlock.story:723
```chord
  on every turn while dragon-in-square and the mayor is waiting
    stop the dragon float
  end on
```
- Cost: A clause that asks every turn whether to stop it, which works because the pace leaves a turn to catch it.
- Changed the puzzle: no

### F7 — The mayor lifts the lid and you snatch the box back
- Kind: said-awkwardly
- Topic: behavior/on-and-after
- Construct: refuse after an effect
- Found by: writer
- Wanted: Offering the box to the mayor fails, and costs some ice.
- First attempt:
```chord
  on the player giving the mayor
    lower the cold box's ice by 20
    refuse mayor-lifts-the-lid
  end on
```
- What happened: `analysis.refusal-after-mutation` "Refusal after mutation — move the check above the first set/change/move". An attempt that fails and has a cost cannot be a refusal.
- Final form: e033-parade-day-gridlock.story:411
```chord
    lower the cold box's ice by 15 when the mayor has the cold box
    set the cold box's ice to 8 when the cold box's ice is less than 8 and the mayor has the cold box
    phrase mayor-lifts-the-lid when the mayor has the cold box
    phrase box-comes-back when not the mayor has the cold box
    move the cold box to the courier
```
- Cost: The gift is allowed to succeed, "You give the cold box to the mayor." is printed, and the box is moved back afterwards.
- Changed the puzzle: no

### F8 — A bus that waits for the policeman's mood
- Kind: read-well
- Topic: world/vehicles
- Construct: start a vehicle when a condition holds
- Final form: e033-parade-day-gridlock.story:245
```chord
    start the city bus when bus-may-go
    start bus-ride when bus-may-go
    phrase bus-pulls-out when bus-may-go
```

### F9 — Bao fetches wire and mends the jaw by himself
- Kind: read-well
- Topic: characters-and-conversation/goals
- Construct: goal steps with a story verb
- Final form: e033-parade-day-gridlock.story:769
```chord
  goal mend-the-jaw, high
    active when the player is in the Parade Ground
    move to the Costume Tent
    take the reel of wire
    move to the Assembly Yard
    mend the dragon's jaw
  end goal
```

### F10 — Officer Dunne admits he was wrong, in public
- Kind: cannot-be-said
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: making a face-act happen
- Found by: writer
- Wanted: When you win him over he admits, in front of the whole crossroads, that he held the bus out of spite.
- First attempt:
```chord
    Officer Dunne admits fault
```
- What happened: Scratch story: `parse.unknown-statement` "Unknown statement `Ada` in `after` block." The guide lists `admits fault` as something that "happens" and does not say how an author makes it happen.
- Final form: e033-parade-day-gridlock.story:313
```chord
    phrase dunne-admits when Officer Dunne's goodwill is at least 3 and not dunne-is-pleased
```
- Cost: It is only a printed line; nobody there records that he lost face.
- Changed the puzzle: no

### F11 — Yvette rings when the ice is half gone
- Kind: cannot-be-said
- Topic: characters-and-conversation/initiative
- Construct: an occasion that is a change in the world
- Found by: writer
- Wanted: Yvette speaks first when the ice is half gone and again when it is nearly gone.
- First attempt:
```chord
define initiative for Yvette
  when the cold box becomes cool, high:
    phrase yvette-half-gone
end initiative
```
- What happened: `parse.initiative-row` "Unrecognized occasion head". The occasions are silence, a change of subject and harm. A goal was the next choice and was set aside: in a scratch story a goal's line did not come in the turns after the player had asked that person something, and the guide says a conversation in progress suspends goals.
- Final form: e033-parade-day-gridlock.story:457
```chord
  on every turn while box-cool and Yvette is unworried
    change Yvette to warned
    phrase yvette-half-gone
  end on
```
- Cost: Two every-turn clauses and three states on Yvette. The calls are printed lines and are not part of the conversation.
- Changed the puzzle: no

### F12 — A gap in the bunting that will not take a lobster
- Kind: read-well
- Topic: world/exits-and-blocked-exits
- Construct: a blocked exit and an exit with while in one direction
- Final form: e033-parade-day-gridlock.story:1000
```chord
  down is blocked while lobster-at-the-gap: lobster-too-wide
  down to the River Steps while the bunting is parted
```

### F13 — The road is too long unless you are on the bicycle
- Kind: read-well
- Topic: world/vehicles
- Construct: blocked while the player is not in the vehicle
- Final form: e033-parade-day-gridlock.story:134
```chord
  south to the Viaduct Road
  south is blocked while the player is not in the bicycle: too-far-to-walk
```

### F14 — A story with no sleeping in it
- Kind: read-well
- Topic: vocabulary/remove-from-action
- Construct: remove from action
- Final form: e033-parade-day-gridlock.story:37
```chord
remove from action sleeping
  sleep
```

### F15 — A bus called the number 9
- Kind: said-awkwardly
- Topic: world/creating-things
- Construct: a number inside a name
- Found by: writer
- Wanted: The bus is the number 9 bus, as buses are.
- First attempt:
```chord
create the number 9 bus aka bus
    phrase driver-waits when the number 9 bus is at the Linden Road Stop
```
- What happened: The `create` line was accepted. Every later use was `parse.predicate` "Expected a predicate (is, has, holds, wears) after the subject.", which says nothing about the number. An `aka` may hold the number.
- Final form: e033-parade-day-gridlock.story:230
```chord
create the city bus aka bus, number 9, number 9 bus
  a vehicle, singular of city buses
```
- Cost: The game lists "a city bus", and the number is only in the prose.
- Changed the puzzle: no

### F16 — A score named by the thing it is about and earned somewhere else
- Kind: diagnostic-misled
- Topic: flow/scoring
- Construct: award of another owner's score
- Found by: writer
- Wanted: The bicycle owns the score for riding it, and the viaduct pays it when you arrive.
- First attempt:
```chord
create the bicycle
  score rode-the-viaduct worth 5

create the Viaduct Road
  after the player entering
    award rode-the-viaduct
  end after
```
- What happened: `analysis.unknown-score` "`rode-the-viaduct` is not a declared score of this owner or the story — did you mean `rode-the-viaduct`?." It suggests the word that was written, and does not name the owner that has it.
- Final form: e033-parade-day-gridlock.story:157
```chord
  score rode-the-viaduct worth 5
```
- Cost: The score moved to the road.
- Changed the puzzle: no

### F17 — A crossroads whose name has no article
- Kind: diagnostic-misled
- Topic: world/creating-things
- Construct: placement in a room with a bare name
- Found by: writer
- Wanted: Officer Dunne stands in Five Ways.
- First attempt:
```chord
  in Five Ways
```
- What happened: `analysis.trait-not-declared` "Trait `in five ways` is not declared (`define trait in five ways`) and is not a v1 adjective." The room was created as `create Five Ways` and an exit `south to Five Ways` is accepted; only placement needs `the`, and the message suggests defining a trait. The game also adds the article: "The city bus arrives at the Barrier Lane."
- Final form: e033-parade-day-gridlock.story:179
```chord
  in the Five Ways
```
- Cost: The source says `in the Five Ways`.
- Changed the puzzle: no

### F18 — A counter named inside its owner's own block
- Kind: diagnostic-misled
- Topic: world/scores-live-on-owners
- Construct: a bare counter name in the owner's block
- Found by: writer
- Wanted: In Dunne's own block, his goodwill goes up by one.
- First attempt:
```chord
    raise goodwill by 1
```
- What happened: `analysis.unknown-counter` "`goodwill` is not a declared counter." It is declared six lines above in the same block. A timer is named bare in its owner's block and a score is too; a counter must have its owner's name.
- Final form: e033-parade-day-gridlock.story:309
```chord
    raise Officer Dunne's goodwill by 1
```
- Cost: The owner's name on every line that uses the counter.
- Changed the puzzle: no

### F19 — Getting off the bus with OUT
- Kind: platform-defect
- Topic: world/vehicles
- Construct: out from inside a line vehicle
- Found by: writer
- Wanted: OUT gets you off a bus that is standing still, as the vehicles guide says ("leaves with `out` or `exit`").
- First attempt:
```chord
> out
```
- What happened: "You're riding, not walking." Scratch story: the same on a bus at a stop with nothing else in the story, while `exit`, `get out`, `get off bus` and `go out` all answered "You get out of the city bus."
- Final form: e033-parade-day-gridlock.story:1186
```chord
override message going-vehicle-ride
  You are riding, not walking. You would have to get off first.
end override
```
- Cost: The refusal was reworded to say that you must get off first.
- Changed the puzzle: no

### F20 — The rider listed on what she is riding
- Kind: platform-defect
- Topic: world/vehicles
- Construct: the player listed among a vehicle's contents
- Found by: writer
- Wanted: Looking round while riding shows the street, not me.
- First attempt:
```chord
create the bicycle
  a vehicle, singular
  movement: streets
  carries: on
```
- What happened: "You can see a bicycle here." then "On the bicycle you see a courier." at every room of the ride, and "In the city bus you see a bell cord, a courier, and Yvette." Scenery is listed too, though it is not listed in a room. `unlisted` on the player and `scenery` on the vehicle do not stop it, and the message cannot be reworded without its list (`analysis.message-missing-variable` "must use {items}").
- Final form: e033-parade-day-gridlock.story:145
```chord
create the bicycle aka bike, cycle
  a vehicle, singular
  in the Forecourt
  movement: streets
  carries: on
  drive: player
  commands: compass
```
- Cost: The lines stay in the game and read badly.
- Changed the puzzle: no

### F21 — Bao mends the jaw as the last step of his errand
- Kind: said-awkwardly
- Topic: characters-and-conversation/goals
- Construct: change as a goal step
- Found by: writer
- Wanted: The last step of the errand is that the jaw is mended.
- First attempt:
```chord
    act bao-mends-jaw
    change the dragon's jaw to wired
```
- What happened: `parse.goal-step` "Unrecognized goal line: `change the box to open`" (scratch story). A goal can say things and do actions, and cannot change a state.
- Final form: e033-parade-day-gridlock.story:747
```chord
define trait mendable
  on Bao mending
    change the dragon's jaw to wired
    change Bao to ready
    phrase bao-mends-the-jaw
  end on
end trait
```
- Cost: A verb, `mending`, and a trait with one carrier, made so that Bao can perform the change.
- Changed the puzzle: no

### F22 — A question that Bao asks again until he is answered
- Kind: cannot-be-said
- Topic: characters-and-conversation/exchanges
- Construct: a row for any other answer
- Found by: writer
- Wanted: Yes gets you on, no leaves it open, and anything else makes him ask again.
- First attempt:
```chord
define exchange ride-offer for Bao, blocking
  answer "yes":
    phrase bao-says-get-on
  otherwise:
    phrase bao-asks
    then asks ride-offer
end exchange
```
- What happened: Scratch story: `parse.exchange-row` "Unrecognized line in `define exchange`: `otherwise:`".
- Final form: e033-parade-day-gridlock.story:823
```chord
define exchange ride-offer for Bao, assertive
  answer "yes", "yes please", "aye", "please", "ok":
    phrase bao-not-yet when Bao is busy
    phrase bao-says-get-on when Bao is ready
    phrase bao-is-driving when Bao is willing
    move Bao to the dragon float when Bao is ready
    change Bao to willing when Bao is ready
  answer "no", "no thanks", "not yet":
    phrase bao-shrugs
end exchange
```
- Cost: The repeated asking was dropped. He answers other subjects as usual, and ASK BAO ABOUT RIDE puts the question again.
- Changed the puzzle: yes

### F23 — A tub of ice you can help yourself from
- Kind: said-awkwardly
- Topic: behavior/on-and-after
- Construct: on taking that prints and does not take
- Found by: writer
- Wanted: TAKE ICE at the tub packs the box, and the tub stays where it is.
- First attempt:
```chord
  on the player taking
    set the cold box's ice to 60
    phrase you-pack-the-box
  end on
```
- What happened: Scratch story: the phrase replaced "Taken." and the tub was in the inventory. An `on` clause that answers does not stop the action, and `refuse` may not follow an effect.
- Final form: e033-parade-day-gridlock.story:678
```chord
    move the tub of ice to the Tea Urn
    set the cold box's ice to 60 when has-box
    phrase you-pack-the-box when has-box
    phrase cold-hands when not has-box
```
- Cost: The tub is taken and put back in the same turn, so "Taken." is printed first.
- Changed the puzzle: no

### F24 — The mayor's good cheer spreads to whoever is near her
- Kind: wrong-silently
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: active influence
- Found by: writer
- Known: K13
- First attempt:
```chord
  influence bonhomie, active, room
    makes mood cheerful
    phrase bonhomie-spreads on witnessed
  end influence
```
- Final form: e033-parade-day-gridlock.story:894
```chord
  influence bonhomie, passive, room
    makes mood cheerful
    phrase bonhomie-spreads on witnessed
  end influence
```

### F25 — Giving the box to Bao
- Kind: diagnostic-misled
- Topic: behavior/what-a-clause-can-bind
- Construct: giving to a person with no article
- Found by: writer
- Wanted: If the player gives the box to Bao, he hands it back.
- First attempt:
```chord
  after the player giving Bao
    move the cold box to the courier
  end after
```
- What happened: `analysis.head-counterpart-bare-name` "Name the other noun with `the`, or with `at`, `for` or `from`: `after the player giving at Bao`." So the story said `giving for Bao` for a time. `giving to Bao`, which is what one would say, compiles and works (scratch story), and neither the message nor the grammar file's list of prepositions mentions it.
- Final form: e033-parade-day-gridlock.story:285
```chord
    change the mayor to gifted when the mayor has the biscuit tin
    award gave-the-gift when the mayor has the biscuit tin
    phrase mayor-has-her-gift when the mayor has the biscuit tin
    phrase not-for-giving when not the mayor has the biscuit tin
    move the biscuit tin to the courier when not the mayor has the biscuit tin
```
- Cost: One clause for every giving, with a `when` on each line asking who has the thing now. It has turned out shorter than a clause for each person.
- Changed the puzzle: no

### F26 — A longer description the first time you see the elephant
- Kind: said-awkwardly
- Topic: world/the-first-visit-description
- Construct: first time prose on a thing
- Found by: writer
- Wanted: The first look at the elephant is longer than later ones.
- First attempt:
```chord
create Duchess aka elephant
  a person, proper

  first time
    You have been told about the elephant by several people, and you were still not ready.
```
- What happened: `analysis.first-time-non-room` "`first time` prose is only supported on rooms". The message is clear.
- Final form: e033-parade-day-gridlock.story:981
```chord
      phrase duchess-first-seen
```
- Cost: An examining clause with a `first time` block and a phrase kept in another part of the file.
- Changed the puzzle: no

### F27 — Bao must be willing
- Kind: diagnostic-misled
- Topic: behavior/requirements
- Construct: must with a person's name
- Found by: writer
- Wanted: You must be in costume, and Bao must be willing.
- First attempt:
```chord
    the player must wear the lobster costume: marshal-lifts-you-off
    Bao must be willing: bao-has-not-offered
```
- What happened: `parse.unknown-statement` "Unknown statement `Bao` in `on` block." A `must` line has to open with `the` or `it`, so nobody with a proper name can be required to be anything, and the message does not say so. `refuse when Bao is not willing` compiles.
- Final form: e033-parade-day-gridlock.story:716
```chord
    refuse when Bao is not willing: bao-has-not-offered
```
- Cost: Two requirements that belong together are written in two shapes, one as what must be so and one as what must not.
- Changed the puzzle: no

### F28 — The jaw answers Bao one way and the player another
- Kind: diagnostic-misled
- Topic: vocabulary/define-trait
- Construct: two actors on one verb in a trait
- Found by: writer
- Wanted: If the player tries to mend the jaw, Bao says to leave it. If Bao does, it is mended.
- First attempt:
```chord
define trait mendable
  on the player mending
    refuse leave-it-to-bao
  end on

  on Bao mending
    change the dragon's jaw to wired
    phrase bao-mends-the-jaw
  end on
end trait
```
- What happened: The compile was gate-clean. The story then would not load: "Trait `mendable` declares more than one clause for the dispatch action `mending` — the capability registry holds one behavior per (trait, action), so the second clause could never fire. Merge the bodies into one clause." They cannot be merged, because the actor is on the clause head.
- Final form: e033-parade-day-gridlock.story:748
```chord
  on Bao mending
    change the dragon's jaw to wired
    change Bao to ready
    phrase bao-mends-the-jaw
  end on
```
- Cost: The player's own answer was dropped; the verb's general refusal is printed.
- Changed the puzzle: no

### F29 — Somebody strolls into view
- Kind: wrong-silently
- Topic: behavior/on-and-after
- Construct: a phrase from an owner who arrives during its own clause
- Found by: writer
- Wanted: Duchess's own clause moves her now and then, with one line when she goes and one when she arrives.
- First attempt:
```chord
  on every turn while one chance in 5
    phrase duchess-leaves when Duchess is here
    select cycling
      move Duchess to the Town Hall Square
    or
      move Duchess to the Fountain Garden
    end select
    phrase duchess-arrives when Duchess is here
  end on
```
- What happened: The leaving line was printed and the arriving line never was. Scratch story, smallest case: a person's own `on every turn` that moves her from the Yard to the Hall, where the player is, and then has `phrase ada-in-hall when Ada is in the Hall`: nothing is printed. When she starts the turn in the player's room, the same phrase is printed even though she has been away and back in the clause. So whether the player hears an owner's clause is settled where the owner stood before the clause ran. The same clause in the story header printed both lines.
- Final form: e033-parade-day-gridlock.story:972
```chord
  a person, proper, sociable, wanderer with allowed-rooms [the Fountain Garden, the Town Hall Square, the Bridge Approach] and move-chance 20 and announces-movement true
```
- Cost: None in the end, because `wanderer` does it. Before that, the elephant's movements had to live in the story header.
- Changed the puzzle: no

### F30 — One heron that points a different way in each place
- Kind: read-well
- Topic: world/prose-paragraphs-and-markers
- Construct: phrase detail on scenery in several rooms
- Final form: e033-parade-day-gridlock.story:1081
```chord
create the painted heron aka heron, herons
  a thing, singular, scenery
  in the Towpath, Under the North Arch, the Middle Pier and Under the South Arch

  A tall grey bird, painted by somebody who had looked at a good many of them.

  phrase detail while the player is in the Towpath:
    It is facing south, into the opening.
  phrase detail while the player is in Under the North Arch:
    It is in full flight, going south.
  phrase detail while the player is in the Middle Pier:
    It stands with its back to the gutter and looks hard to the south.
  phrase detail while the player is in Under the South Arch:
    Its neck is stretched up towards the stair.
```

### F31 — Bao speaks as the dragon arrives
- Kind: wrong-silently
- Topic: world/vehicles
- Construct: when a vehicle moves
- Found by: writer
- Wanted: When the dragon reaches the square it stops, and Bao calls back to you.
- First attempt:
```chord
  when the dragon float moves
    stop the dragon float when dragon-in-square
    phrase float-halts when dragon-in-square
  end when
```
- What happened: It compiled and never ran, and the float drove straight through the square to the bridge. Scratch story: `when the city bus moves` / `phrase bb` on a bus with one ride: nothing, while "The city bus arrives at the Yard." was printed. The same clause on a person runs.
- Final form: e033-parade-day-gridlock.story:727
```chord
  on every turn while dragon-in-square and the Grand Parade is packed
    change the Grand Parade to cleared
    award rode-in-the-parade
    phrase float-halts
  end on
```
- Cost: An every-turn clause, and the words come a turn after the arrival.
- Changed the puzzle: no

### F32 — ASK ODILE FOR ICE
- Kind: diagnostic-misled
- Topic: behavior/on-and-after
- Construct: the action word for ask for
- Found by: writer
- Wanted: Asking Odile for ice does the same as asking her about it.
- First attempt:
```chord
create the crushed ice aka ice
  on the player asking-for
    phrase odile-ices when has-box
  end on
```
- What happened: Gate-clean, then at load "`on asking-for it` — no standard action consults `if.action.asking-for`, so this clause would never fire. Check the action word's spelling, or create the verb with `define action asking-for`." The word is `asking_for`, with an underscore, in a language where every other joined word has a hyphen and where the messages of that very action are called `asking-for-…`. The message does not offer it.
- Final form: e033-parade-day-gridlock.story:206
```chord
  on the player asking_for
    set the cold box's ice to 60 when has-box
    phrase odile-ices when has-box
    phrase odile-no-box when not has-box
  end on
```
- Cost: none once found; the reference page has it
- Changed the puzzle: no

### F33 — Her voice goes flat when she is frightened
- Kind: wrong-silently
- Topic: characters-and-conversation/manner
- Construct: voice
- Found by: writer
- Wanted: The way Yvette speaks changes when the box is warm.
- First attempt:
```chord
  when Yvette is alarmed:
    voice clipped
```
- What happened: Nothing in the game changed. Scratch story: `ask ada about rain` gave the bare line, twice, with a `voice clipped` row in force. The guide says "A `voice` word colors the delivery" and does not say that a player sees nothing.
- Final form: e033-parade-day-gridlock.story:504
```chord
  when Yvette is alarmed:
    beat "Her voice has gone short and flat."
    beat "She has stopped clicking the pen."
```
- Cost: Two beats in its place.
- Changed the puzzle: no

### F34 — Yvette's gestures vanish beside the mayor
- Kind: wrong-silently
- Topic: characters-and-conversation/manner
- Construct: beats while another person has an on silence row
- Found by: writer
- Wanted: Yvette's beats come with her answers wherever you are.
- First attempt:
```chord
define initiative for the mayor
  on silence, when the mayor is waiting:
    phrase mayor-looks-at-the-box
end initiative
```
- What happened: In the square, after talking to the mayor, Yvette answered with no beat, twice, in both of her moods. One street north, on the next turn, the beats were back. In a copy of the story (scratch) with only the mayor's initiative block taken out, "You hear a pen click, once." was printed in the square; taking out the mayor's influence or Duchess's wandering instead changed nothing. Two people in one room of a small scratch story, one with greetings and an `on silence` row, did not show it, so something else in the square is needed as well and I did not find it.
- Final form: e033-parade-day-gridlock.story:930
```chord
define initiative for the mayor
  on silence, when the mayor is waiting:
    phrase mayor-looks-at-the-box
end initiative
```
- Cost: Yvette is flatter in the square than anywhere else.
- Changed the puzzle: no

### F35 — A rope that turns back the elephant
- Kind: platform-defect
- Topic: world/exits-and-blocked-exits
- Construct: a blocked exit met by a wandering person
- Found by: writer
- Wanted: The rope across the square turns you back, in words addressed to you.
- First attempt:
```chord
  south is blocked while the mayor is waiting: square-is-roped-off

  square-is-roped-off:
    A steward unhooks the rope, looks past you at the mayor, and hooks it up again.
```
- What happened: `> wait` printed the whole refusal: Duchess, a `wanderer`, had tried to go south, and her refusal was told to the player as his own. Scratch story: with a `wanderer` of `move-chance 100` and one blocked exit, the blocked-exit phrase was printed on every turn.
- Final form: e033-parade-day-gridlock.story:866
```chord
  south is blocked while the mayor is waiting: square-is-roped-off
```
- Cost: The phrase was reworded so that it is true whoever tried the rope.
- Changed the puzzle: no

### F36 — The mayor is vain
- Kind: said-awkwardly
- Topic: characters-and-conversation/personality-and-temperament
- Construct: personality words
- Found by: writer
- Wanted: She is vain and easily delighted, and it shows in what she does.
- First attempt:
```chord
  a person, very vain, generous, effusive
  temperament love over duty
```
- What happened: It compiles and nothing in play comes of it. The guide says so for these words ("Neither generates behavior on its own"). Everything that makes her vain is in her written lines.
- Final form: e033-parade-day-gridlock.story:880
```chord
  a person, sociable, very vain, generous, effusive
  temperament love over duty
```
- Cost: Words on five people that a reader of the source sees and a player never does.
- Changed the puzzle: no

### F37 — The mayor listed as a mayor
- Kind: said-awkwardly
- Topic: world/people
- Construct: a person known by a title
- Found by: writer
- Wanted: The square has the mayor in it.
- First attempt:
```chord
create the mayor
  a person, sociable
```
- What happened: "You can see a mayor, a dragon float, and Duchess here." There is one mayor. `proper` drops the article altogether (scratch story: "You can see Ada, mayor, a box" and "You touch mayor.").
- Final form: e033-parade-day-gridlock.story:879
```chord
create the mayor
  a person, sociable, very vain, generous, effusive
```
- Cost: The line stays in the game.
- Changed the puzzle: no

### F38 — Two rides on the bus with something out of the window
- Kind: read-well
- Topic: flow/timers
- Construct: define timer with a line for each turn
- Final form: e033-parade-day-gridlock.story:256
```chord
define timer bus-ride
  corner
    The bus swings past a bakery, two bandstands and a street of people waving at it by mistake.
  crawl
    The bus creeps round a stranded float in the form of a teapot. The teapot's crew salute.
end timer
```

### F39 — Points for riding the viaduct that are never paid
- Kind: wrong-silently
- Topic: world/vehicles
- Construct: a room's after the player entering when the player rides in
- Found by: reader
- Wanted: There are points for each stage of the journey, and the viaduct pays when you ride along it.
- First attempt: the story's own lines, from the compile log.
```chord
  after the player entering
    award rode-the-viaduct
  end after
```
- What happened: Nothing. In a scratch copy, `> score` after riding on to the viaduct says "You have scored 0 out of 85, earning you the rank of Pedestrian." Scratch story, one lane with an entering clause that prints and pays: on foot both happen; on the bicycle neither does; in a `movement: line` tram both do. A region round the same lane is the other way about: its entering clause runs for the bicycle and not for the tram. Nobody can enter the viaduct except by riding, so its clause can never run.
- Final form: e033-parade-day-gridlock.story:164
```chord
  after the player entering
    award rode-the-viaduct
  end after
```
- Cost: The five points cannot be won. The winning play in the script stands at 55 before the last room, so it ends on 75, short of the 80 for the top rank, and no message says why.
- Changed the puzzle: no

### F40 — How the city sounds in the district where you begin
- Kind: wrong-silently
- Topic: world/regions
- Construct: a region's after the player entering, when the player starts inside it
- Found by: reader
- Wanted: When you come into a district for the first time, a line tells you how the city sounds there.
- First attempt: the story's own lines, from the compile log.
```chord
create the North Bank
  a region

  after the player entering, once
    phrase north-bank-sounds
  end after
```
- What happened: "The city sounds wrong. There are no engines..." is nowhere in the play. The other three districts speak. Scratch story: starting inside the region prints nothing, moving about in it prints nothing, and walking out and back prints the line. The guide says the clause belongs to "boundary crossings" and does not mention the starting region. The only way back into this one is by bus, which does not run a region's clause either (F39).
- Final form: e033-parade-day-gridlock.story:107
```chord
  after the player entering, once
    phrase north-bank-sounds
  end after
```
- Cost: One of the four district lines is written and never heard.
- Changed the puzzle: no

### F41 — Arriving by bus or float without being told where you are
- Kind: platform-defect
- Topic: world/vehicles
- Construct: the room description after a line vehicle arrives
- Found by: reader
- Wanted: The first time you see the square it is described at more length than afterwards.
- First attempt: the story's own lines, from the compile log.
```chord
create the Town Hall Square
  first time
    The whole city has been saving itself up for this square.
```
- What happened: The game prints "The dragon float arrives at the Town Hall Square." and no description, and "You get out of the dragon float." adds none. At Barrier Lane the player gets off the bus and is never told of the barrier, the keypad or Colm. A bicycle does describe each room it enters. The long description of the square is kept until the player next walks in, which in the winning play is after the gift, when it still says "somewhere behind the ropes to the south" though the rope has been unhooked.
- Final form: e033-parade-day-gridlock.story:868
```chord
  first time
    The whole city has been saving itself up for this square. There are flags, there are balconies, there is a brass band on every corner playing something slightly different, and in the middle of it all is the mayor, with her arms already open. The Town Hall steps are west, the fountain garden is east, and the bridge is somewhere behind the ropes to the south.
```
- Cost: Two important places are not shown unless the player types LOOK, and one first description comes too late to be true.
- Changed the puzzle: no

### F42 — Nothing out of the window on the way back
- Kind: wrong-silently
- Topic: flow/timers
- Construct: start on an expired timer
- Found by: reader
- Known: K7
- First attempt: the story's own line. F38 calls this two rides with something out of the window; the second and third rides show nothing. In a scratch copy with `restart bus-ride` in both places, every ride has its two lines.
```chord
    start bus-ride
```
- Final form: e033-parade-day-gridlock.story:273
```chord
    start bus-ride
```

### F43 — No ice here
- Kind: diagnostic-misled
- Topic: vocabulary/define-condition
- Construct: refusing when a named condition does not hold
- Found by: reader
- Wanted: You can pack the box only where there is ice.
- First attempt: the line the story's two conditions suggest, tried in a scratch copy.
```chord
    refuse when not near-ice: no-ice-here
```
- What happened: `analysis.negated-requirement` "State requirements positively — `refuse when not …` is not a form. Write `<subject> must <predicate>: <phrase-key>` for the requirement". Following it, `the player must be near-ice: no-ice-here` gives `analysis.unknown-value` "`near-ice` is not a state or a known trait." So a named condition cannot be required either way. `refuse when Bao is not willing` (line 716) and `when not has-box` on a phrase are both accepted.
- Final form: e033-parade-day-gridlock.story:65
```chord
    refuse when not-near-ice: no-ice-here
```
- Cost: A second condition, `define condition not-near-ice: not near-ice`, that exists only to move the `not` somewhere it is allowed.
- Changed the puzzle: no

### F44 — Filling the box with ice, written four times
- Kind: said-awkwardly
- Topic: behavior/the-statements
- Construct: one set of effects used from several clauses
- Found by: reader
- Wanted: Odile's ice puts the box back to cold, and so does the tub. However you ask for it, it is one act.
- First attempt: the line the intent suggests, not compiled. Neither the primer nor the guide's list of statements has a form that names a group of effects.
```chord
  about "ice", "scoop":
    fill the cold box
```
- What happened: The refilling is spelled out in the icing clause (66), in asking for ice (207), in Odile's topic row (381) and in taking from the tub (679), each with its own lines for having the box and not having it. The copies have drifted: only the topic row awards the points. In a scratch copy, `ask odile for ice` left the score at 0 and `ask odile about ice` on the next turn made it 5, with the same words printed. Bao's question is another case: the same three `phrase` lines and `then asks ride-offer` stand at 794, 799 and 807.
- Final form: e033-parade-day-gridlock.story:679
```chord
    set the cold box's ice to 60 when has-box
    phrase you-pack-the-box when has-box
```
- Cost: Four copies of one effect and three of one question. Five points depend on which wording the player types.
- Changed the puzzle: no

### F45 — A trait so that one box can be packed
- Kind: said-awkwardly
- Topic: vocabulary/define-trait
- Construct: a thing's own on clause for a story verb
- Found by: reader
- Wanted: You can pack the box with ice, and the box says what happens.
- First attempt: the line the intent suggests, tried in a scratch copy.
```chord
create the cold box aka box, heart
  on the player icing
    set the cold box's ice to 60
  end on
```
- What happened: `analysis.story-action-on-clause` "`on the player icing` in `cold box`'s block would never run: `icing` is this story's own action, and it runs a thing's `after` clauses and the `on` clauses of its traits, never a thing's own `on` clause." The message is clear. The rule is the odd part: `on the player opening` stands in the same block and works.
- Final form: e033-parade-day-gridlock.story:63
```chord
define trait needs-ice
  on the player icing
```
- Cost: A trait with one carrier, which names the cold box in its body and could not be given to anything else. The box's behaviour is in two places over 300 lines apart.
- Changed the puzzle: no

### F46 — A band heard anywhere in the parade ground
- Kind: wrong-silently
- Topic: world/regions
- Construct: phrase in a region's on every turn
- Found by: reader
- Known: K8
- First attempt: the lines the intent suggests. The compile log shows only the way round.
```chord
create the Parade Ground
  a region

  on every turn while one chance in 6
    phrase band-heard
  end on
```
- Final form: e033-parade-day-gridlock.story:15
```chord
  on every turn while the player is in the Parade Ground and one chance in 6
    phrase band-heard
  end on
```

### F47 — A joke after the ending
- Kind: platform-defect
- Topic: flow/endings
- Construct: other owners' lines after the story is lost
- Found by: reader
- Wanted: You lose when the ice runs out. The story says what happened, kindly.
- First attempt: the story's own line, from the compile log.
```chord
    lose heart-lost when the cold box's ice is at most 0
```
- What happened: The card `lost` prints the ending, whose last words are "The ice ran out before the road did.", and then: "I'm not looking at it," says the mayor, looking at the box. The mayor's `on silence` row still speaks on the turn the story ends. K17 is about later lines in the same clause; this is another person's block, so there is no line in the losing clause to put a condition on.
- Final form: e033-parade-day-gridlock.story:420
```chord
    lose heart-lost when the cold box's ice is at most 0
```
- Cost: The last thing the player reads after the patient's chance is gone is a joke. Each block that can speak would need a condition of its own.
- Changed the puzzle: no
