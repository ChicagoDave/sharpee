# Friction log: Going Up

Attempts marked "scratch story" were made in small stories outside the corpus.

### F1 — The car weighs the sum of what is in it
- Kind: said-awkwardly
- Topic: vocabulary/define-condition
- Construct: a sum over the things in a place
- Found by: writer
- Wanted: The car weighs everything and everyone in it, and will not leave when that comes to more than 480 kilos.
- First attempt:
```chord
define condition over-limit: the sum of the kilos in the Lift Car is more than 480
```
- What happened: `error [analysis.unknown-entity] No entity named `sum of the kilos in the Lift Car`.` The second try gave each heavy thing `kilos: number` in a trait and wrote `raise load by the match's kilos` inside `each aboard`: `error [parse.counter-amount] Expected a non-negative number after `by`.` A counter only moves by a number written in the source, so a thing's own weight cannot be added up.
- Final form: e042-elevator-inspector.story:25
```chord
    set load to 0
    raise load by 80 when the player is in the Lift Car
    raise load by 400 when the trolley is in the Lift Car
    raise load by 120 when the trunk is in the Lift Car
```
- Cost: a counter rebuilt every turn, one line for each thing with a weight, and the weights written away from the things that have them. The postcard and the pen weigh nothing.
- Changed the puzzle: no

### F2 — One button clause for every floor
- Kind: read-well
- Topic: vocabulary/define-trait
- Construct: an entity in a trait's data, used by one clause for all carriers
- Final form: e042-elevator-inspector.story:101
```chord
define trait floor-button
  data
    landing: entity

  on the player pushing
    stop dwell
    move lift four to its landing
    phrase floor-called
  end on
```

### F3 — You cannot walk into a car that is not there
- Kind: said-awkwardly
- Topic: world/exits-and-blocked-exits
- Construct: one exit line for every room of a region
- Found by: writer
- Wanted: From any landing you walk into the car only if the car is standing there.
- First attempt:
```chord
create the Landings
  a region
  in to the Lift Car, one-way
  in is blocked while lift four is not here: car-elsewhere
```
- What happened: `error [analysis.exit-non-room] Exits belong to rooms — `Landings` is not a room. Remove the line, or make this block `a room`.`
- Final form: e042-elevator-inspector.story:248
```chord
  in to the Lift Car, one-way admits pushing
  in is blocked while lift four is not at the Lobby: car-elsewhere
```
- Cost: the same two lines on eight landings, each naming itself in the condition
- Changed the puzzle: no

### F4 — Asking a machine what state it is in
- Kind: said-awkwardly
- Topic: flow/state-machines
- Construct: reading a machine's state from outside the machine
- Found by: writer
- Wanted: The lift opens at the odd floor only while the safety chain is bypassed, and you cannot sign until it is sound.
- First attempt:
```chord
define condition can-open: the safety chain is bypassed
```
- What happened: `error [analysis.unknown-entity] No entity named `safety chain`.` and `error [analysis.unknown-value] `bypassed` is not a state or a known trait.` (scratch story). The guide does not say that a machine cannot be read.
- Final form: e042-elevator-inspector.story:638
```chord
  state bypassed
    on enter
      change the controller to bypassed
      phrase chain-bypassed
    end on
    on exit
      change the controller to sound
    end on
    when pushing the relay: sound
    when taking the jumper lead: tripped
```
- Cost: a second copy of the machine's three states on the controller, kept in step by hand on every enter and exit
- Changed the puzzle: no

### F5 — The safety chain moves on what the hands do
- Kind: read-well
- Topic: flow/state-machines
- Construct: a machine with guarded transitions
- Final form: e042-elevator-inspector.story:634
```chord
  state sound
    when pulling the relay while the key switch is test and the jumper lead is in the terminals: bypassed
    when pulling the relay: tripped
```

### F6 — Going up, floor by floor
- Kind: said-awkwardly
- Topic: world/vehicles
- Construct: move a vehicle to the next stop in a list
- Found by: writer
- Wanted: On top of the car, UP takes you one landing higher and DOWN one lower. The lift already has its stops in a list.
- First attempt:
```chord
define condition car-stands-here: it is a lift-stop and lift four is in it

    each car-stands-here
      move lift four to the match's above
    end each
```
- What happened: `error [analysis.unknown-entity] No entity named `match's above`.` There is no word for the next or last stop either. A row of `move … when lift four is at …` lines is no way out: each would move the car on for the next one, so it would have to be written from the top down for UP and from the bottom up for DOWN.
- Final form: e042-elevator-inspector.story:1028
```chord
    select on lift four's location
      when lobby
        move lift four to the Fourth Floor
      when fourth-floor
        move lift four to the Nineteenth Floor
      when nineteenth-floor
        move lift four to the Twenty-Seventh Floor
      when twenty-seventh-floor
        move lift four to the Unnumbered Landing
      when unnumbered-landing
        move lift four to the Twenty-Eighth Floor
      when twenty-eighth-floor
        move lift four to the Thirty-First Floor
      when thirty-first-floor
        move lift four to the Fortieth Floor
    end select
```
- Cost: fourteen arms in two selects that repeat the order of the `destinations:` line
- Changed the puzzle: no

### F7 — The floor a car is at, in a select
- Kind: wrong-silently
- Topic: flow/select-on-a-value
- Construct: select on a location
- Found by: writer
- Known: K27
- First attempt:
```chord
      when twenty-seventh floor
        move lift four to the Unnumbered Landing
```
- Final form: e042-elevator-inspector.story:1035
```chord
      when twenty-seventh-floor
        move lift four to the Unnumbered Landing
```

### F8 — Printing a number
- Kind: diagnostic-misled
- Topic: vocabulary/define-phrase
- Construct: a counter's value printed in a phrase
- Found by: writer
- Wanted: The gauge says how many kilos are in the car.
- First attempt:
```chord
    phrase gauge-reads with total = load

  gauge-reads:
    The needle says {total}.
```
- What happened: `error [analysis.unbound-marker] `{total}` in phrase `gauge-reads` is not a declared phrase.` The value was passed on the line that speaks the phrase, and the message does not say that a passed value needs a word before its name. `{the total}` compiled and printed "The needle says the 480." `{bare total}` is right, and the guide gives it only for things, never for a number.
- Final form: e042-elevator-inspector.story:1494
```chord
  gauge-reads:
    The needle stands at {bare total} kilos. There is a red line at 480.
```
- Cost: five tries, one of them by luck
- Changed the puzzle: no

### F9 — Two values in one phrase
- Kind: wrong-silently
- Topic: vocabulary/define-phrase
- Construct: with a = b and c = d
- Found by: writer
- Wanted: The watch says how many minutes it is past which hour.
- First attempt:
```chord
  phrase the-time with hours = hour and minutes = minute
```
- What happened: It compiled, and TIME printed nothing at all. In a scratch story the smallest change was the second value: `with minutes = minute` printed "One 5.", and `with hours = hour and minutes = minute`, the same with a comma, and `with one = the clock and two = Moe` each printed nothing when the phrase used both. `with one = the clock with two = Moe` printed both. `emit` joins its fields with `and`, so `and` is the natural guess here.
- Final form: e042-elevator-inspector.story:207
```chord
  phrase the-time with hours = hour with minutes = minute
```
- Cost: a silent blank line, found only by playing
- Changed the puzzle: no

### F10 — The number is read too late
- Kind: wrong-silently
- Topic: vocabulary/define-phrase
- Construct: a counter passed to a phrase, then changed in the same turn
- Found by: writer
- Wanted: Each line prints the count as it was when the line was spoken.
- First attempt:
```chord
    raise n by 1
    phrase on-first with v = n
    raise n by 1
    phrase on-second with v = n
```
- What happened: Scratch story: the output was "on first 3.", "on second 3.", with 3 also in the `after` clause's line. Every phrase of the turn printed the final value. In my story the gauge is safe because nothing moves the load on the turn it is read.
- Final form: e042-elevator-inspector.story:840
```chord
    phrase gauge-reads with total = load
```
- Cost: none here, but a countdown spoken twice in a turn would be wrong
- Changed the puzzle: no

### F11 — Nineteen stops half way
- Kind: wrong-silently
- Topic: behavior/on-and-after
- Construct: a trait's on clause and the thing's own after clause
- Found by: writer
- Wanted: Every button takes you to its floor. After that, nineteen looks at the order of the day and may stop the car half way instead.
- First attempt:
```chord
define trait floor-button
  on the player pushing
    stop dwell
    move lift four to its landing
    phrase floor-called
  end on

create button nineteen
  after the player pushing
    move lift four to the Unnumbered Landing when lift four is dined and doors-will-open
```
- What happened: The game said "The doors open on a rug and a smell of toast." and then OUT led to the Nineteenth Floor. The trait's `on` clause runs after the thing's own `after` clause, and moved the car away again. Scratch story, with two phrases in each: a trait's `on` with the thing's `after` printed "on first", "after", "on second"; with both clauses on the thing itself it printed "on first", "on second", "after". The first phrase of the `on` clause still prints first, which hides the cause.
- Final form: e042-elevator-inspector.story:114
```chord
define trait last-of-the-day
  score odd-floor worth 10

  on the player pushing
    stop dwell
    phrase floor-called when lift four is not dined
    phrase odd-stop-wedged when lift four is dined and the wedge is stuck
    phrase odd-stop-refused when lift four is dined and the wedge is pulled and the controller is not bypassed
    phrase odd-stop-opens when lift four is dined and doors-will-open
    move lift four to the Nineteenth Floor when not (lift four is dined and doors-will-open)
    move lift four to the Unnumbered Landing when lift four is dined and doors-will-open
    restart dwell when lift four is dined and doors-will-open
    award odd-floor when lift four is dined and doors-will-open
    change lift four to idle
  end on
end trait

```
- Cost: a trait with one carrier, so that everything is in one `on` clause, and a scratch story to find why
- Changed the puzzle: no

### F12 — The same refusals for every button that moves the car
- Kind: read-well
- Topic: behavior/while-once-before-after
- Construct: two traits answering one verb, in order
- Final form: e042-elevator-inspector.story:92
```chord
define trait wants-a-working-car
  on the player pushing, before floor-button, before last-of-the-day
    refuse when the controller is tripped: brake-is-down
    refuse when the key switch is test: car-on-test
    refuse when the inspection switch is inspection: car-on-inspection
    refuse when over-limit: overloaded
  end on
end trait
```

### F13 — Ruthanne's conscience
- Kind: cannot-be-said
- Topic: characters-and-conversation/conscience
- Construct: burdened by
- Found by: writer
- Known: K11
- First attempt:
```chord
  knows the-tenant, witnessed, certain
  burdened by the-tenant
```
- Final form: e042-elevator-inspector.story:1247
```chord
    raise ruthanne-weight by 1 when Mr Lindgren is alone
    phrase ruthanne-turns-aside when Mr Lindgren is alone and ruthanne-weight is less than 3
    phrase ruthanne-nearly when Mr Lindgren is alone and ruthanne-weight is at least 3
```

### F14 — The voice goes on
- Kind: read-well
- Topic: characters-and-conversation/continuation-prompts
- Construct: a thread whose beats are pulled with go on
- Final form: e042-elevator-inspector.story:1332
```chord
define conversation the-day for the lift voice
  about "the tenant", "lindgren", "mr lindgren", "the pattern", "the buttons"
  beat:
    phrase voice-four
  beat:
    phrase voice-thirty-one
  beat:
    phrase voice-nineteen
  conclusion:
    phrase voice-silent
```

### F15 — Which floor?
- Kind: said-awkwardly
- Topic: characters-and-conversation/exchanges
- Construct: an answer that does what another command does
- Found by: writer
- Wanted: The voice asks which floor, and saying "forty" is the same as pressing forty.
- First attempt:
```chord
define exchange which-floor for the lift voice
  answer "forty", "40":
    the player pushes button forty
```
- What happened: `error [analysis.act-player-actor] `the player pushes button forty` — the player cannot be made to act; an acting statement names a character. Write the character's own name, or use `move` for an authorial change.` The button's checks and effects then had to be said again. The voice also asks only when it is greeted. I meant it to ask after any idle remark too, and a remark that is not a question has nowhere to be caught.
- Final form: e042-elevator-inspector.story:1401
```chord
  answer "forty", "40", "floor forty":
    phrase voice-forty when fit-to-run
    phrase voice-will-not when not fit-to-run
    change lift four to idle
    stop dwell
    move lift four to the Fortieth Floor when fit-to-run
```
- Cost: seven rows of six lines, a condition that repeats four refusals as one vague one, and floors named aloud do not count towards the pattern
- Changed the puzzle: no

### F16 — He goes about his morning
- Kind: said-awkwardly
- Topic: characters-and-conversation/goals
- Construct: a goal that comes round again
- Found by: writer
- Wanted: Mr Lindgren makes tea, goes to look at the river, comes back and sits down, over and over.
- First attempt:
```chord
  goal the-morning, low, repeating
```
- What happened: `error [parse.goal-priority] Expected `, <priority>` on the goal header (critical, high, medium, low).` There is no word for it. A finished goal starts again only when its `active when` has been false and becomes true, which the guide does not say. Tying it to the clock gives one round an hour.
- Final form: e042-elevator-inspector.story:1210
```chord
  goal the-morning, low
    active when minute is less than 40
    act lindgren-fills-the-kettle
    act lindgren-goes-to-the-gallery
    move to the Truss Gallery
    act lindgren-looks-at-the-river
    act lindgren-goes-to-sit
    move to the Sitting Room
    act lindgren-sits
  end goal
```
- Cost: he drinks one cup an hour instead of pottering, and the condition is about minutes when it means again
- Changed the puzzle: no

### F17 — What Ruthanne and Mr Lindgren do on their own
- Kind: read-well
- Topic: characters-and-conversation/goals
- Construct: a goal as a list of steps with lines between them
- Final form: e042-elevator-inspector.story:1135
```chord
  goal the-paperwork, low
    active when minute is less than 10 and hour is less than 8
    act ruthanne-goes-to-the-office
    move to the Manager's Office
    act ruthanne-files
    wait for minute is at least 10
    act ruthanne-goes-back
    move to the Lobby
    act ruthanne-returns
```

### F18 — Dilys works her way round
- Kind: diagnostic-misled
- Topic: characters-and-conversation/goals
- Construct: a person walking a fixed round
- Found by: writer
- Wanted: The night cleaner moves between the lobby, the basement passage and the office.
- First attempt:
```chord
  a person, proper, patrol with the Yard, the Barn
```
- What happened: Scratch story: four errors, the first `unknown kind noun `barn`` and the third with an empty name in it, ``` `` is not a `patrol` field```. The last one gives the form with its brackets: `needs `with route [ … ]``. The guide's pages on people and goals do not mention `patrol` at all; I first wrote a goal with nine steps. A patrol is silent, so her arrival is a clause of its own.
- Final form: e042-elevator-inspector.story:1222
```chord
  a person, proper, patrol with route [the Basement Passage, the Lobby, the Manager's Office, the Lobby] and wait-turns 6
```
- Cost: a goal written and thrown away
- Changed the puzzle: no

### F19 — What time it is
- Kind: said-awkwardly
- Topic: flow/timers
- Construct: a clock face
- Found by: writer
- Wanted: Each turn is a minute from twenty to five, and the player can ask the time.
- First attempt:
```chord
  clock starts at 4:40, one turn is one minute
```
- What happened: `error [parse.header-field] Expected `key: value` in the story header.` Two counters do it. A phrase cannot pad a number, so 5:07 would print as 5:7, and the watch says "It is 9 minutes past 5."
- Final form: e042-elevator-inspector.story:22
```chord
    raise minute by 1
    raise hour by 1 when minute is 60
    set minute to 0 when minute is 60
```
- Cost: two counters, and the chimes counted separately in turns, so the two could drift if either changed
- Changed the puzzle: no

### F20 — Falling
- Kind: diagnostic-misled
- Topic: flow/death
- Construct: an exit that is deadly only while a condition holds
- Found by: writer
- Wanted: Stepping through the open doors kills you unless the car is just below.
- First attempt:
```chord
  in is deadly while the landing doors is open and lift four is not at the Twenty-Seventh Floor: you-fall
```
- What happened: Scratch story: `error [analysis.deadly-while-unsupported] `is deadly while <condition>` is not wired yet — the conditional deadly exit is post-scope. Use an unconditional `is deadly:` or an `on going` clause with `kill the player when <condition>`.` The `on going` it suggests is for a whole room, whichever way the player goes. The shaft became a thing you enter.
- Final form: e042-elevator-inspector.story:475
```chord
  on the player entering, climbing
    the landing doors must be open: shaft-shut
    kill the player you-fall when not roof-in-reach
    move the player to the Car Top when roof-in-reach
  end on
```
- Cost: a scenery shaft standing in for an exit, and no direction word that leads into it
- Changed the puzzle: no

### F21 — A requirement about a person by name
- Kind: diagnostic-misled
- Topic: behavior/requirements
- Construct: a must line whose subject has no article
- Found by: writer
- Wanted: You cannot sign unless Ruthanne is in the lobby.
- First attempt:
```chord
    Ruthanne must be in the Lobby: sign-needs-ruthanne
```
- What happened: `error [parse.unknown-statement] Unknown statement `Ruthanne` in `on` block.` `lift four must be at the Unnumbered Landing` failed the same way, `Unknown statement `lift``. It is the missing `the`, not the capital letter: a name without an article cannot open a `must` line. The guide says the subject opens the line in lower case and shows only names with `the`. The message does not mention `must`.
- Final form: e042-elevator-inspector.story:169
```chord
    refuse when Ruthanne is not in the Lobby: sign-needs-ruthanne
```
- Cost: two requirements turned round into refusals among six that read as requirements
- Changed the puzzle: no

### F22 — Pushing the trunk out of the car again
- Kind: wrong-silently
- Topic: world/exits-and-blocked-exits
- Construct: admits pushing on an exit to outside
- Found by: writer
- Wanted: You push the trunk into the car, and later you push it out onto whatever landing the car is at.
- First attempt:
```chord
create the Lift Car aka car
  a room
  out to outside admits pushing
```
- What happened: It compiled. PUSH TRUNK OUT answered "You can't push the trunk that way.", while OUT on its own worked. The same `admits pushing` on the way in worked.
- Final form: e042-elevator-inspector.story:141
```chord
define trait rolls-out
  on the player pulling
    the player must be in the Lift Car: pull-only-from-car
    move it to lift four's location
    phrase rolled-out
    restart dwell when lift four is at the Unnumbered Landing
  end on
end trait

```
- Cost: PUSH TRUNK OUT is taught as a kind of pulling, and the player stays in the car, which reads less well than going with the trunk
- Changed the puzzle: no

### F23 — Taking hold of the trolley without saying where
- Kind: wrong-silently
- Topic: world/exits-and-blocked-exits
- Construct: a thing's own pushing clause beside its pushing block
- Found by: writer
- Wanted: PUSH TROLLEY with no direction asks which way. PUSH TROLLEY NORTH moves it.
- First attempt:
```chord
  on the player pushing
    phrase push-which-way
  end on
```
- What happened: PUSH TROLLEY NORTH printed "Push it which way? …" and then moved the trolley and the player to the Lobby. The clause runs for both, and nothing in it can tell whether a direction was given.
- Final form: e042-elevator-inspector.story:231
```chord
create the trolley aka test weights, weights, weight trolley
  a thing, singular, pushable, rolls-out
  in the Loading Bay

  Twenty cast-iron test weights at twenty kilos each, on a trolley. Four
  hundred kilos, certified. It rolls well once you get it going: push it
  the way you want it to go.

  pushing
    between the Loading Bay and the Lobby
  end pushing

```
- Cost: dropped. PUSH TROLLEY prints the platform's "You push the trolley." and nothing happens
- Changed the puzzle: no

### F24 — Text that changes with the hour, inside a description
- Kind: platform-defect
- Topic: vocabulary/define-phrasebook
- Construct: a phrasebook entry as a marker in prose
- Found by: writer
- Wanted: The lobby's description has a sentence about the lights that comes from whichever phrasebook the hour selects.
- First attempt:
```chord
  Marble, and a great deal of it. {lobby-light} Lift four is in the
  north wall, the manager's office is east, the loading bay south, and a
  service stair goes down.
```
- What happened: The game printed the marker: "Marble, and a great deal of it. {lobby-light} Lift four is in the north wall". The guide page says a `{vane-mood}` marker in prose is supplied by the book. Scratch story: one book with no `while` and one entry prints `{plain}` in a room and in a thing's description; the same text as a `define phrase` prints properly; inside another phrase the marker comes out as the bare word "sky". `phrase sky` in a clause works.
- Final form: e042-elevator-inspector.story:256
```chord
    phrase lobby-light
```
- Cost: the sentence about the light stands apart at the end of the room, and five clauses do what one marker should
- Changed the puzzle: no

### F25 — Words chosen by the hour
- Kind: read-well
- Topic: vocabulary/define-phrasebook
- Construct: phrasebooks gated by a counter
- Final form: e042-elevator-inspector.story:60
```chord
define phrasebook small-hours while hour is less than 6
  sky:
    The sky is black, and the rain comes out of it sideways.
  lobby-light:
    One light in three is on.
```

### F26 — Two ways north out of one passage
- Kind: wrong-silently
- Topic: world/exits-and-blocked-exits
- Construct: two inferred return exits in the same direction
- Found by: writer
- Wanted: The crawlway runs between the wardrobe at one end and the hose cabinet at the other.
- First attempt:
```chord
create the Sitting Room
  south to the Crawlway while the wardrobe is parted

create the Service Stair
  south to the Crawlway through the hose cabinet
```
- What happened: My geometry was wrong, but nothing said so. Both lines give the Crawlway a way back to the north, one of them was dropped, and the player who opened the cabinet was told "You can't go that way." In a scratch story with `south to the Loft` in two rooms, NORTH from the Loft led to the second room. It compiled clean.
- Final form: e042-elevator-inspector.story:407
```chord
  north to the Crawlway through the hose cabinet
```
- Cost: the cabinet moved to the other wall
- Changed the puzzle: no

### F27 — Pulling a wedge out of a wall
- Kind: wrong-silently
- Topic: behavior/on-and-after
- Construct: an on clause for taking a scenery thing
- Found by: writer
- Wanted: The wedge is part of the doors until you pull it, and then you are holding it.
- First attempt:
```chord
create the wedge
  a thing, singular, scenery

  on the player taking, pulling
    change the wedge to pulled
```
- What happened: TAKE WEDGE answered "The wedge is fixed in place." The clause never runs, because the standard refusal comes first. The guide says `on` runs before the action commits. `sharpee test` does report it, as a failed test of the clause.
- Final form: e042-elevator-inspector.story:1044
```chord
    move the wedge here when the wedge is stuck and lift four is at the Unnumbered Landing
    move the wedge offstage when the wedge is stuck and lift four is not at the Unnumbered Landing
```
- Cost: the wedge is not scenery, and is brought on and taken off as the car passes, twice over, so that it can be seen only where it is
- Changed the puzzle: no

### F28 — A person who is a voice
- Kind: platform-defect
- Topic: world/people
- Construct: unlisted on a person
- Found by: writer
- Wanted: The lift voice can be spoken to and is not listed in the car.
- First attempt:
```chord
create the lift voice aka voice
  a person, unlisted
```
- What happened: "You can see a lift voice here." Scratch story: `a person, unlisted` and `a person, proper, unlisted` are both listed, "You can see a clock, Moe, and a Zed here." It compiled clean.
- Final form: e042-elevator-inspector.story:1178
```chord
  a person, scenery
```
- Cost: a person described as scenery
- Changed the puzzle: no

### F29 — After the last line
- Kind: platform-defect
- Topic: characters-and-conversation/goals
- Construct: a person's goals after the story has ended
- Found by: writer
- Wanted: When the building opens the story is over, and nobody says anything more.
- First attempt:
```chord
    lose building-opens when hour is 8
```
- What happened: After the ending's text the game went on: "Nothing is settled, and everybody has gone to work." and then ""Papers," says Ruthanne. "Ten minutes." She goes into her office." This differs from K17, which is about lines below `lose` in its own clause: here it is another person's goal. The clause `when Dilys moves` spoke after the ending in the same way.
- Final form: e042-elevator-inspector.story:1136
```chord
    active when minute is less than 10 and hour is less than 8
```
- Cost: a condition in two places that only says the story has not ended
- Changed the puzzle: no

### F30 — Asking for it, and asking about it
- Kind: said-awkwardly
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: ask for and ask about with one answer
- Found by: writer
- Wanted: Asking Ozzie for his drop key, or about it, gets the key.
- First attempt:
```chord
define topics for Ozzie
  about "the drop key", "key":
    move the drop key to the player when Ozzie has the drop key
```
- What happened: ASK OZZIE FOR THE DROP KEY answered "Ozzie doesn't seem inclined to hand over the drop key.", which reads as a refusal from a man who would lend it.
- Final form: e042-elevator-inspector.story:1157
```chord
  on the player asking_for the drop key
    phrase ozzie-lends-key when Ozzie has the drop key
    phrase ozzie-key-lent when not Ozzie has the drop key
    move the drop key to the player when Ozzie has the drop key
  end on

  on the player asking_for the jumper lead
    phrase ozzie-no-lead when Ozzie is gloomy
    phrase ozzie-lends-lead when Ozzie is cheered and Ozzie has the jumper lead
    phrase ozzie-lead-lent when Ozzie is cheered and not Ozzie has the jumper lead
    move the jumper lead to the player when Ozzie is cheered and Ozzie has the jumper lead
  end on
```
- Cost: both answers written twice, once in his block and once in his topics
- Changed the puzzle: no

### F31 — Walking away from Ozzie's question
- Kind: cannot-be-said
- Topic: characters-and-conversation/exchanges
- Construct: on leaving in an exchange
- Found by: writer
- Known: K25
- First attempt:
```chord
  on leaving:
    phrase ozzie-cake-left
```
- Final form: e042-elevator-inspector.story:1317
```chord
  on leaving:
    phrase ozzie-cake-left
```

### F32 — Ozzie waits for an answer
- Kind: cannot-be-said
- Topic: characters-and-conversation/exchanges
- Construct: on silence in an exchange
- Found by: writer
- Known: K12
- First attempt:
```chord
  on silence:
    phrase ozzie-cake-silence
```
- Final form: e042-elevator-inspector.story:1319
```chord
  on silence:
    phrase ozzie-cake-silence
```

### F33 — Two answers for one cabinet
- Kind: said-awkwardly
- Topic: behavior/topic-tables
- Construct: two phrases on a row, for the two states of another thing
- Found by: writer
- Known: K16
- First attempt:
```chord
    phrase ruthanne-way-secret when the hose cabinet is bolted
    phrase ruthanne-way when the hose cabinet is known
```
- Final form: e042-elevator-inspector.story:1260
```chord
    phrase ruthanne-way-secret when the hose cabinet is bolted
    phrase ruthanne-way when not the hose cabinet is bolted
```

### F34 — Saying good morning twice
- Kind: wrong-silently
- Topic: characters-and-conversation/greetings
- Construct: on return, while the talk is still open
- Found by: writer
- Known: K21
- First attempt:
```chord
  on return: phrase ozzie-again
```
- Final form: e042-elevator-inspector.story:1309
```chord
  on return: phrase ozzie-again
```

### F35 — A state called wary
- Kind: diagnostic-misled
- Topic: world/states
- Construct: a declared state whose name is also a built-in word
- Found by: writer
- Wanted: Mr Lindgren is wary, then at ease, then trusting, and answers differently in each.
- First attempt:
```chord
  states: alone, wary, at-ease, trusting

    phrase lindgren-way-wary when Mr Lindgren is wary
    phrase lindgren-way-at-ease when Mr Lindgren is at-ease
```
- What happened: `error [analysis.phrase-overlap] `lindgren-way-wary` (line 1414) and `lindgren-way-at-ease` can both match the same state — response conditions must be provably exclusive.` They are two states of one person. Only the lines with `wary` were refused: `at-ease` and `trusting` passed, and renaming the one state to `cautious` made it compile. I take it that `wary` is read as something built in (`wary of` is a feeling), but no message says that the word is taken. This is not K16, which is about another thing's states.
- Final form: e042-elevator-inspector.story:1195
```chord
  states: alone, cautious, at-ease, trusting
```
- Cost: a word avoided
- Changed the puzzle: no

### F36 — She puts the clipboard down before you have told her
- Kind: wrong-silently
- Topic: characters-and-conversation/manner
- Construct: a manner beat on the turn a topic row changes the person's state
- Found by: reader
- Wanted: Ruthanne is brisk until you tell her you have met Mr Lindgren, and then she turns plain and gentle.
- First attempt:
```chord
    phrase ruthanne-tells when Mr Lindgren is not alone and Ruthanne is guarded
    phrase ruthanne-told when Mr Lindgren is not alone and Ruthanne is plain
    change Ruthanne to plain when Mr Lindgren is not alone
```
- What happened: This is the finished story's own form. TELL RUTHANNE ABOUT LINDGREN prints "She has put the clipboard down." and only then "You tell her you have met Mr Lindgren. She breathes out". The beat is printed first but is chosen by the state she has after the row has run, so the reaction comes before its cause. The `when` on the phrases reads the state at its own line, so one turn uses both states.
- Final form: e042-elevator-inspector.story:1250
```chord
    phrase ruthanne-tells when Mr Lindgren is not alone and Ruthanne is guarded
    phrase ruthanne-told when Mr Lindgren is not alone and Ruthanne is plain
    change Ruthanne to plain when Mr Lindgren is not alone
```
- Cost: the turning point of her part reads in the wrong order, and nothing says so
- Changed the puzzle: no

### F37 — She is back before she comes back
- Kind: wrong-silently
- Topic: characters-and-conversation/goals
- Construct: a line that goes with a move step
- Found by: reader
- Wanted: Ruthanne goes to her office and back, and you see her go and see her return.
- First attempt:
```chord
    move to the Lobby, ruthanne-returns
```
- What happened: The attempt is the line the intent suggests; it was not compiled. The line and the move are two steps, and a step is a turn. Scratch copy: after ""Papers," says Ruthanne. "Ten minutes." She goes into her office.", LOOK still listed "You can see Ruthanne here.", and she left on the next turn with no line. Coming back, LOOK listed "You can see Ruthanne and Dilys here." and the turn after it printed "Ruthanne comes back from her office and stands by the lift." A conversation holds a goal still, so when the player spoke to her on that turn the line waited: ASK RUTHANNE ABOUT OZZIE got an answer, and five turns later she "comes back from her office". On the winning play she tells her whole story and her return is never printed. A `when Ruthanne moves` clause, the form used for Dilys, speaks on the turn of the move, but the guide's page on goals does not mention it.
- Final form: e042-elevator-inspector.story:1141
```chord
    act ruthanne-goes-back
    move to the Lobby
    act ruthanne-returns
```
- Cost: each coming and going is told a turn early or late, and F17's step list reads better than it plays. Mr Lindgren's walk has the same fault
- Changed the puzzle: no

### F38 — Telling somebody something
- Kind: said-awkwardly
- Topic: behavior/topic-tables
- Construct: a topic row for telling only
- Found by: reader
- Wanted: Ruthanne changes once you tell her you have met Mr Lindgren, and Ozzie does not know it until you tell him.
- First attempt:
```chord
  on the player telling about "lindgren"
```
- What happened: The attempt is the line the intent suggests; it was not compiled. A row answers both ASK and TELL and cannot tell which was typed. Scratch copy: ASK RUTHANNE ABOUT THE ODD FLOOR printed "You tell her you have met Mr Lindgren." when the player had only asked a question. A plain `on the player telling` clause on her was reached for TELL ABOUT CHEESE but not for TELL ABOUT LINDGREN, because the matching row answers first. So nobody is told anything: each row looks at whether Mr Lindgren himself has been met, and any question will do.
- Final form: e042-elevator-inspector.story:1294
```chord
  about "lindgren", "mr lindgren", "the tenant":
    phrase ozzie-who when Mr Lindgren is alone
    phrase ozzie-lindgren when Mr Lindgren is not alone
```
- Cost: what Ruthanne and Ozzie know is read off another person's state, and the word `alone` has to mean that the player has not met him
- Changed the puzzle: no

### F39 — Two outcomes, and every line says which
- Kind: said-awkwardly
- Topic: behavior/the-when-suffix
- Construct: several statements under one condition, and others when it is false
- Found by: reader
- Wanted: If the day was done in order and the doors will open, the car stops at the odd floor, the doors open, the three turns begin and you score. If not, it goes on to nineteen.
- First attempt:
```chord
    when lift four is dined and doors-will-open
      phrase odd-stop-opens
      move lift four to the Unnumbered Landing
      restart dwell
      award odd-floor
    otherwise
      move lift four to the Nineteenth Floor
```
- What happened: The attempt is the line the intent suggests; it was not compiled. There is no such block. `select on` makes a block, but the guide says it "compares values; it does not evaluate conditions". One condition is written five times here, once inside `not ( )`. The same shape is all over the story: the inspection sheet has four boxes and eight lines, and Ozzie's key and lead are each a set of lines with `when Ozzie has` and `when not Ozzie has`. The condition is read again at every line, so the order matters: the line that changes the thing tested must come last, and nothing warns when it does not.
- Final form: e042-elevator-inspector.story:122
```chord
    phrase odd-stop-opens when lift four is dined and doors-will-open
    move lift four to the Nineteenth Floor when not (lift four is dined and doors-will-open)
    move lift four to the Unnumbered Landing when lift four is dined and doors-will-open
    restart dwell when lift four is dined and doors-will-open
    award odd-floor when lift four is dined and doors-will-open
    change lift four to idle
```
- Cost: the most important moment in the story has to be put together from its suffixes, by the reader and by the next person to edit it
- Changed the puzzle: no

### F40 — Warned once
- Kind: said-awkwardly
- Topic: flow/ordinal-blocks
- Construct: a warning first, and the act the second time
- Found by: reader
- Wanted: Going up past forty on top is warned against once, and the second time kills you. The certificate asks the same way before you condemn the lift.
- First attempt:
```chord
  states: unwarned, warned
```
- What happened: `error [analysis.negated-state] `unwarned` names the absence of `warned`, not a condition of up button.` The states became `fresh, warned` on a button and `blank, hovering` on the certificate. All they do is remember that a line has been printed. `first time` and `second time` count every run of the clause, so they cannot count only the pushes made at forty. Scratch copy: they do work for condemning, but each carrier of the trait has its own count, so CONDEMN LIFT then CONDEMN CERTIFICATE gave the warning twice.
- Final form: e042-elevator-inspector.story:1024
```chord
    kill the player shaft-ceiling when lift four is at the Fortieth Floor and the up button is warned
    phrase ceiling-warning when lift four is at the Fortieth Floor and the up button is fresh
    change the up button to warned when lift four is at the Fortieth Floor
```
- Cost: two pairs of states used only as flags, and `fresh` where the story means that no warning has been given
- Changed the puzzle: no

### F41 — A lift with no way out
- Kind: platform-defect
- Topic: world/vehicles
- Construct: out to outside, and a direction that leads nowhere
- Found by: reader
- Wanted: In the car, a direction that is not OUT is refused, and OUT walks onto the landing.
- First attempt:
```chord
create the Lift Car aka car
  a room
  out to outside
```
- What happened: Scratch copy: WEST in the car answered "There are no obvious exits." The next command, OUT, led to the Fortieth Floor. PUSH TRUNK WEST in the car gives the same sentence. The way out is not counted, and the platform tells the player there is none.
- Final form: e042-elevator-inspector.story:814
```chord
  out to outside
```
- Cost: a false statement about the room the player uses most
- Changed the puzzle: no

### F42 — You get into the shaft
- Kind: wrong-silently
- Topic: behavior/on-and-after
- Construct: an on clause that moves the player and prints nothing
- Found by: reader
- Wanted: You step through the doors onto the roof of the car.
- First attempt:
```chord
    move the player to the Car Top when roof-in-reach
```
- What happened: ENTER SHAFT on the winning play prints "You get into the shaft." and then the Car Top. The clause has moved the player somewhere else, and the standard sentence still says the act happened. It is worst here, since getting into the shaft is what kills you. Scratch copy: one line above the move, `phrase shaft-step when roof-in-reach`, replaces it.
- Final form: e042-elevator-inspector.story:478
```chord
    move the player to the Car Top when roof-in-reach
```
- Cost: a wrong sentence at the start of the first puzzle, which the writer did not notice
- Changed the puzzle: no

### F43 — With before when
- Kind: diagnostic-misled
- Topic: behavior/the-when-suffix
- Construct: a phrase with values and a condition on one line
- Found by: reader
- Wanted: The watch uses one wording before ten past the hour and another after it.
- First attempt:
```chord
  phrase the-time when not single-figures with hours = hour and minutes = minute
```
- What happened: From the compile log, compile 5: `error [parse.predicate] Unknown predicate `with` — expected is, is a, is in, has, holds, wears, feels, knows, remembers, or can see/reach/hear.` and `error [analysis.unknown-condition] `with` is not a declared condition or story state.` Eight errors came from four lines. None says that the values go before the condition. The order was turned round and it compiled, the second value then failed as in F9, and the pair of phrases was dropped. Scratch copy: the two phrases do what F19 says cannot be done. `{bare hours}:{bare minutes}` from ten minutes on, and `{bare hours}:0{bare minutes}` before that, print "It is 5:00." and "It is 5:01."
- Final form: e042-elevator-inspector.story:207
```chord
  phrase the-time with hours = hour with minutes = minute
```
- Cost: the finished watch says "It is 0 minutes past 5." and "It is 1 minutes past 5."
- Changed the puzzle: no
