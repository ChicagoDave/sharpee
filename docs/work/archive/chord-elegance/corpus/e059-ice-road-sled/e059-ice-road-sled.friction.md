# Friction log: The Ice Road

### F1 — The cask cannot answer when its carrier takes something else
- Kind: wrong-silently
- Topic: behavior/what-a-clause-can-bind
- Construct: anything as the taker
- Found by: writer
- Wanted: The oil cask takes both arms. While you carry it, taking anything else gets the cask's own answer.
- First attempt:
```chord
  on the player taking anything as the taker
    refuse when the player has the oil cask: arms-full
  end on
```
- What happened: it fails two ways. In a trait the clause compiles clean and the story will not start: "Error running the tree: Role-bound trait clauses (`on taking anything as the taker`) are not wired yet — the standard-action role path is post-Zoo scope." The same error comes for a story action's roles, `as the tool` and `as the actor`, and for `after` (scratch stories p/r6, p/r7, p/s-tool, p/d-actor, p/tr-after). In a thing's own block it compiles, starts, and the words `anything as the taker` are ignored: the clause runs when the cask itself is taken. Scratch story p/plain, with `on the player taking anything as the taker` / `phrase arms-full` on the cask: `take cask` prints "ARMS FULL.", and `take coin`, with the cask free to answer, prints "Taken." On the driver's own block it never runs at all (p/r4). `after the player hauling anything as the tool` on the cask is the same: silent for `haul coin with cask`, and printed for `haul cask with coin` (p/own-after). Asked about other actions, the compiler says "`recipient` is not a role of `giving` — roles: (none)", so of the actions tried only `taking` and a story's own actions have roles at all. The guide's example, `on taking anything as the taker` with no actor, is refused: "A role head names who acts" (p/r1).
- Final form: e059-ice-road-sled.story:1106
```chord
  on taking, opening, closing
    refuse when the player has the oil cask: arms-full
  end on
```
- Cost: the answer belongs to the driver and names the cask, so a second bulky load would mean another line here. The feature itself is not shown
- Changed the puzzle: no

### F2 — Riding over a deadly way does not kill
- Kind: wrong-silently
- Topic: flow/death
- Construct: is deadly with a vehicle
- Found by: writer
- Wanted: The way south from the third stretch kills whoever takes it, and everybody on the pan is on a sled.
- First attempt:
```chord
  south is deadly: through-the-ice
```
- What happened: on the sled, `south` prints "You can't go that way." and nothing happens; on foot it kills. Smallest case, scratch story p/dead: a room with `admits: the cart` and `south is deadly: pit`. `get on cart`, `south` prints "You can't go that way."; p/dead2, `exit cart`, `south` prints "PIT DEATH." No warning, though the room admits a vehicle.
- Final form: e059-ice-road-sled.story:407
```chord
  south is deadly: through-the-ice
  south is blocked while the player is in the sled: dogs-sit-down
```
- Cost: the dogs now sit down at the bad ice, and only a driver who gets off and walks ahead is killed. A blocked line and a deadly line on one direction do live together, which nothing says
- Changed the puzzle: yes

### F3 — One of six stretches that has something of its own
- Kind: said-awkwardly
- Topic: world/regions
- Construct: deadly in an exits table
- Found by: writer
- Wanted: Six stretches, all alike, their exits in one table, with the third one deadly to the south.
- First attempt:
```chord
  rooms Stretch 1 to 6
  exits
    the Stretch 3: east to the Stretch 4, south is deadly: through-the-ice
```
- What happened: parse.exit-row-blocked: "A table row holds only exits that lead somewhere. `south is deadly` belongs in the room's own block: give the room a block with `in the <region>` and write the line there." Doing exactly that, with the group still 1 to 6, gives analysis.duplicate-entity: "An entity named `stretch 3` is already declared at line 210." The fix-it does not say that the room must also leave the group.
- Final form: e059-ice-road-sled.story:388
```chord
  rooms Stretch 1 to 2

    {pan-ice}

  rooms Stretch 4 to 6

    {pan-ice}
```
- Cost: the run of six is broken into a two, a one and a three, and the shared words are moved to a phrase so that the odd room still reads like the rest
- Changed the puzzle: no

### F4 — The state of a numbered room
- Kind: diagnostic-misled
- Topic: world/states
- Construct: numbered room name before is
- Found by: writer
- Wanted: The way east is shut while the third stretch has not been listened to.
- First attempt:
```chord
  east is blocked while the Stretch 3 is silent: dogs-hold-to-the-flags
```
- What happened: parse.predicate: "Expected a predicate (is, has, holds, wears) after the subject.", and analysis.ambiguous-reference: "`Stretch` is ambiguous — it could be `stretch 1` or `stretch 2` or ...". The number ends the name. At the end of a condition the same name is fine: `the sled is in the Stretch 5` works. Neither message says that a numbered name cannot stand before `is`.
- Final form: e059-ice-road-sled.story:409
```chord
  east is blocked while the Long Pan is unsounded: dogs-hold-to-the-flags
```
- Cost: the state moved from the room it is about to the whole region
- Changed the puzzle: no

### F5 — A place where even a look is fatal
- Kind: cannot-be-said
- Topic: flow/death
- Construct: deadly: room and looking
- Found by: writer
- Wanted: Anything at all you do on the tilting floe kills you, looking included.
- First attempt:
```chord
create the Tilting Floe
  a room
  deadly: floe-turns

  on the player looking
    kill the player floe-turns
  end on
```
- What happened: `deadly:` lets `look` and `examine` through, and Chord has no way to change that list, as the guide says. With the clause added (scratch story p/room) it compiles clean and then will not start: "`on looking it` — no standard action consults `if.action.looking`, so this clause would never fire." That is the start-up check's message for something the compiler accepted.
- Final form: e059-ice-road-sled.story:655
```chord
create the Tilting Floe
  a room
  deadly: floe-turns
```
- Cost: you may look once at your own death. Everything else, waiting included, is fatal
- Changed the puzzle: yes

### F6 — A room's own words for a way that is not there
- Kind: cannot-be-said
- Topic: world/exits-and-blocked-exits
- Construct: one-way and the missing way back
- Found by: writer
- Wanted: The slope goes down and not up, and whoever tries to go back is told so.
- First attempt:
```chord
  phrase going-no-exit-that-way:
    There is no way back up.
```
- What happened: it compiles in the room's block and changes nothing. Scratch stories p/g1 to p/g3 try three spellings of the key; `north` still gives the platform's line. `on the player going` in the room does not run either for a way that is not there, though it runs for the room's other exits (p/vv). The other way, `north is blocked: no-way-back`, prints my words, and then `, one-way` on the slope does nothing that a player can see, and the room has to know about an exit that the other room has already described in full.
- Final form: e059-ice-road-sled.story:1114
```chord
override message going-no-exit-that-way
  There is no road that way.
end override
```
- Cost: one line for the whole story where I wanted one for this slope. `up` is blocked with its own words, and the slope is scenery that answers CLIMB
- Changed the puzzle: no

### F7 — The pot answers when it is what you light with
- Kind: wrong-silently
- Topic: behavior/what-a-clause-can-bind
- Construct: on the player lighting as the tool
- Found by: writer
- Wanted: LIGHT POT is refused, because the coal is alight already. LIGHT LAMP WITH POT is how the story ends.
- First attempt:
```chord
  on the player lighting, extinguishing
    refuse coal-is-coal
  end on
```
- What happened: `light lamp with pot` printed "It is a live coal. It wants air to be seen by and shelter to live, and that is what the lid is for." The pot's clause ran though the pot was the tool and the lamp the object. The guide says that the common form binds the owner as the thing acted on. It is the reverse of F1: here a clause does answer in another role, and nothing written asks for it.
- Final form: e059-ice-road-sled.story:911
```chord
  on the player lighting while the player is not in the Dark Lamp House
    refuse coal-is-coal
  end on
```
- Cost: the pot has to know where the last scene happens
- Changed the puzzle: no

### F8 — A region whose name has no article
- Kind: diagnostic-misled
- Topic: world/regions
- Construct: placement in a proper name
- Found by: writer
- Wanted: The street, the shed and the slipway are in Hallin.
- First attempt:
```chord
  in Hallin
```
- What happened: analysis.trait-not-declared: "Trait `in hallin` is not declared (`define trait in hallin`) and is not a v1 adjective.", and at the region analysis.region-memberless, whose own advice is to "put `in the Hallin` in a room's block". Exits take the bare name: `south to Shore Ice` is fine. The first message sends you to write a trait called `in hallin`.
- Final form: e059-ice-road-sled.story:89
```chord
  in the Hallin
```
- Cost: a town is written as nobody would say it
- Changed the puzzle: no

### F9 — Scenery over a region and one room beside it
- Kind: said-awkwardly
- Topic: world/regions
- Construct: scenery in a region and a room
- Found by: writer
- Wanted: The line of flags starts on the Shore Ice and runs over the whole pan.
- First attempt:
```chord
  in the Shore Ice and the Long Pan
```
- What happened: analysis.backdrop-not-room: "`Long Pan` is not a room — a backdrop's list names the rooms it is present in." A region alone is accepted in the same place (`in the Long Pan`), and rooms joined with `and` are accepted, but not the two together.
- Final form: e059-ice-road-sled.story:376
```chord
  in the Shore Ice and the Stretch 1 and the Stretch 2 and the Stretch 3 and the Stretch 4 and the Stretch 5 and the Stretch 6
```
- Cost: the six rooms made by one line are typed out one at a time
- Changed the puzzle: no

### F10 — The boards are laid
- Kind: said-awkwardly
- Topic: behavior/conditions
- Construct: are after a plural thing
- Found by: writer
- Wanted: The way south is shut while the long boards are stacked.
- First attempt:
```chord
  south is blocked while the long boards are stacked: crack-too-wide
```
- What happened: parse.predicate: "Unknown predicate `are` — expected is, is a, is in, has, holds, wears, feels, knows, remembers, or can see/reach/hear." The boards are declared `plural`, so the language knows.
- Final form: e059-ice-road-sled.story:640
```chord
  south is blocked while the long boards is stacked: crack-too-wide
```
- Cost: every line about the boards is bad English
- Changed the puzzle: no

### F11 — Three answers sorted by named conditions
- Kind: said-awkwardly
- Topic: vocabulary/define-condition
- Construct: named conditions in a topic row
- Found by: writer
- Wanted: Uluk grips the pot while it is open, tells his story while he rides with it shut, and lets go in the hut with it shut.
- First attempt:
```chord
define condition uluk-can-let-go: Uluk has the fire pot and Uluk is in the Ridge Hut and the fire pot is not open
    phrase uluk-grips when the fire pot is open
    phrase uluk-lets-go when uluk-can-let-go
```
- What happened: analysis.phrase-overlap: "`uluk-grips` (line 729) and `uluk-lets-go` can both match the same state — response conditions must be provably exclusive." They cannot: one says `is open` and the other holds `is not open` inside its definition. The check does not look inside a named condition; with the same words written out on each line it passes. The message suggests adding a `not`, and there was one. Differs from K16: these are not two states of one thing, and there is one `not` already written.
- Final form: e059-ice-road-sled.story:853
```chord
    phrase uluk-lets-go when the fire pot is not open and Uluk is travelling and Uluk is in the Ridge Hut
    phrase uluk-after when Uluk is unburdened
    move the fire pot to the player when the fire pot is not open and Uluk is travelling and Uluk is in the Ridge Hut
```
- Cost: `define condition` is no use in the one place that needs it most: the same long condition is written out on every line
- Changed the puzzle: no

### F12 — Two sentences for the sled in the room
- Kind: said-awkwardly
- Topic: world/per-entity-phrase-overrides
- Construct: phrase present while, twice on one thing
- Found by: writer
- Wanted: The room says one thing of the sled with no dogs, and another when Marrow's boards are on it.
- First attempt:
```chord
  phrase present while the sled is resting:
    Your sled lies along the middle of the floor.

  phrase present while the sled is not resting:
    The dogs stand in the traces of your sled.
```
- What happened: analysis.duplicate-phrase: "Phrase `sled.present` is declared twice in en-US." `phrase detail while` may be written as often as you like on one thing, and the two look alike.
- Final form: e059-ice-road-sled.story:350
```chord
  phrase present while the team is in the sled:
    The dogs stand steaming in the traces of your sled.
```
- Cost: each sentence hangs on a different thing: the resting sled on the shed, the dogs on the team, the boards on the sled
- Changed the puzzle: no

### F13 — The driver is listed among the load
- Kind: platform-defect
- Topic: world/vehicles
- Construct: player listed aboard a vehicle
- Found by: writer
- Wanted: The room tells me what is on the sled that I am sitting on.
- First attempt:
```chord
create the sled aka sledge
  a vehicle, singular
  in the Sledge Shed
```
- What happened: an earlier build of this story printed at every stop "On the sled you see Uluk, a net anchor, an oil cask, and a driver." The driver is you. `unlisted` on the driver changes nothing (scratch story p/v3).
- Final form: e059-ice-road-sled.story:212
```chord
  a vehicle, singular, scenery, unlisted
```
- Cost: the list had to go altogether, and with it any small thing the player puts on the sled: neither LOOK nor EXAMINE SLED mentions it now
- Changed the puzzle: no

### F14 — Sessa gives it to the driver
- Kind: platform-defect
- Topic: behavior/the-statements
- Construct: acting statement giving to the player
- Found by: writer
- Wanted: Sessa hands you the staff.
- First attempt:
```chord
    Sessa gives the sounding staff to the player
```
- What happened: an earlier build printed "Sessa gives the sounding staff to the driver." In a story told in the second person that is a stranger.
- Final form: e059-ice-road-sled.story:305
```chord
    move the sounding staff to the player
```
- Cost: the giving is no longer an act anybody can see or react to; it is a thing that changes places after a sentence about it
- Changed the puzzle: no

### F15 — The dark has a grue in it
- Kind: platform-defect
- Topic: world/starting-state
- Construct: arriving in a dark room
- Found by: writer
- Wanted: You ride into the berg and it is black.
- First attempt:
```chord
create the Blue Hollow
  a room, dark
```
- What happened: the platform's own line on arriving was "It is pitch dark. You are likely to be eaten by a grue." That is another game's monster, in every story that has a dark room and does not think to look for the message.
- Final form: e059-ice-road-sled.story:1110
```chord
override message going-too-dark
  It is black in here. You can hear your own breath and nothing else.
end override
```
- Cost: an override in a story whose author has to meet the line first
- Changed the puzzle: no

### F16 — TAKE ALL goes round the full arms
- Kind: wrong-silently
- Topic: behavior/refusals
- Construct: refuse when, with several things at once
- Found by: writer
- Wanted: With the cask in your arms you can take nothing else.
- First attempt:
```chord
  on taking, opening, closing
    refuse when the player has the oil cask: arms-full
  end on
```
- What happened: scratch story p/takeall: `take cask`, `take coin` prints "ARMS FULL." But `take cask and coin` prints "a cask: Taken. a coin: Taken.", and so does `take all`. The condition is read for every item before the first of them is moved. In this story `take all` in the shed picked up the cask, an anchor heavier than the driver, and the fish.
- Final form: e059-ice-road-sled.story:260
```chord
  on every turn while the player has the net anchor and the player has the oil cask
    move the net anchor here
    phrase iron-or-oil
  end on
```
- Cost: a clause that takes the anchor away again afterwards; small things still slip through
- Changed the puzzle: no

### F17 — Clauses that the derived tests cannot set up
- Kind: platform-defect
- Topic: behavior/refusals
- Construct: derived tests for a held or carried thing
- Found by: writer
- Wanted: Pouring is refused away from the lamp. Uluk's fingers are locked on the pot.
- First attempt:
```chord
    refuse when the player is not in the Dark Lamp House: nowhere-to-pour
```
- What happened: `sharpee test` puts the player in the Sledge Shed and types `pour oil cask` without giving them the cask, though the action says `the target must be held`: "Parse failed: SCOPE_VIOLATION". For the pot it puts the pot in Uluk's hands and then places it in the room as well ("uluk.inventory contains fire-pot","fire-pot.location = lamp-house"), so he no longer has it and it is simply taken. In real play `take pot` prints "You take hold of the pot. Uluk does not let go of it."; both clauses are right.
- Final form: e059-ice-road-sled.story:791
```chord
    refuse when the player is not in the Dark Lamp House: nowhere-to-pour
```
- Cost: two failures to accept by hand
- Changed the puzzle: no

### F18 — A pot in somebody's hands that you may touch and not take
- Kind: said-awkwardly
- Topic: world/placing-and-wearing
- Construct: open-inventory
- Found by: writer
- Wanted: You can shut the lid of the pot that Uluk is holding. You cannot take it from him.
- First attempt:
```chord
create Uluk
  a person, proper
  carries the fire pot
```
- What happened: without `open-inventory`, `close pot` prints "You can't see any such thing." about a pot that his description has just shown you. With it, the lid shuts, and `take all` in the shed printed "a fire pot: Taken." Seeing it, touching it and taking it are one word.
- Final form: e059-ice-road-sled.story:898
```chord
  on the player taking
    refuse when Uluk has the fire pot: uluk-holds-on
  end on
```
- Cost: a refusal to undo part of what the trait word gives
- Changed the puzzle: no

### F19 — The guide's own play sound line does not compile
- Kind: diagnostic-misled
- Topic: world/sound-music-and-images
- Construct: play sound when client has sound
- Found by: writer
- Wanted: The ice groans for players whose client can play it, with a written line for everybody.
- First attempt:
```chord
    play sound ice-groan when client has sound
```
- What happened: analysis.play-sound-client-has: "`play sound` cannot depend on `client has sound` — leave the condition off". The guide page for this topic has `play sound boiler-thump when client has sound` as its example under Playing and showing. The message is clear; the page is wrong.
- Final form: e059-ice-road-sled.story:15
```chord
    play sound ice-groan
```
- Cost: none, once the message is read
- Changed the puzzle: no

### F20 — A description that changes
- Kind: said-awkwardly
- Topic: world/expanses
- Construct: phrase description while
- Found by: writer
- Wanted: The harbour is described one way in the dark and another way when the lamp is lit.
- First attempt:
```chord
  phrase description while the Ostrey lamp is lit:
    The boats have shadows now.
```
- What happened: analysis.override-gate: "`while` on `phrase description:` has no defined semantics — only `detail` and `present` blocks take a gate." The Expanses page calls the same line "the ordinary per-entity override". Two phrases with a `while` of their own, spoken from markers, do it; the message does not mention them.
- Final form: e059-ice-road-sled.story:704
```chord
  {harbour-dark}{harbour-lit} The town climbs up from the ice to the south, and
```
- Cost: two phrases defined far from the room, one of which always prints nothing
- Changed the puzzle: no

### F21 — Marrow's gloom outlives his change of heart
- Kind: said-awkwardly
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: influence with a condition
- Found by: writer
- Wanted: Marrow tells everybody that Ostrey is dead, and people give up, until he is turned.
- First attempt:
```chord
  influence despair, passive, room
    makes mood sad
    phrase marrow-despair on witnessed
  end influence
```
- What happened: the block takes no `while`, and an earlier build had him say "Dead as nails, the lot of them." when you came back to the tent after he had given you his boards for Ostrey. A gate on the phrase would be ignored (K31). `makes mood sad` shows in nothing Pell says or does.
- Final form: e059-ice-road-sled.story:534
```chord
  after the player entering while Marrow is not turned
    phrase marrow-says-it
  end after
```
- Cost: his influence now says only something that is true at all times, and what he preaches moved to the room
- Changed the puzzle: no

### F22 — An expanse that the sled can drive on
- Kind: cannot-be-said
- Topic: world/expanses
- Construct: expanse and a streets vehicle
- Found by: writer
- Wanted: The pan is one open plain, and the same sled that comes down the street drives out over it.
- First attempt:
```chord
create the Pan
  an expanse
  size: 3 by 6
  admits: the cart
```
- What happened: scratch story p/exp, analysis.admits-owner: "`Pan` is not a room, a `rooms` group or a region." An expanse carries only a vehicle with `movement: open`, and a vehicle has one movement for the whole story. The guide says that "an expanse lowers to a room".
- Final form: none
- Cost: the pan is six numbered rooms, as the intent has it. The expanse my catalogue entry lists is not in the story
- Changed the puzzle: no

### F23 — Getting off a sled in the dark
- Kind: platform-defect
- Topic: world/vehicles
- Construct: leaving a vehicle in a dark room
- Found by: writer
- Wanted: You are sitting on the sled, and you can get off it.
- First attempt:
```chord
create the Blue Hollow
  a room, dark
  admits: the sled
```
- What happened: in the hollow with the lid shut, `get off sled` prints "You can't see any such thing." You are sitting on it. `exit` works, and then `enter cart` prints the same line, so you cannot get back on by feel (scratch story p/dk).
- Final form: e059-ice-road-sled.story:672
```chord
create the Blue Hollow
  a room, dark
  admits: the sled
```
- Cost: none in the code; the player has to find EXIT
- Changed the puzzle: no

### F24 — Uluk in two places in one turn
- Kind: platform-defect
- Topic: world/per-entity-phrase-overrides
- Construct: phrase present while, and a person who moves in that turn
- Found by: writer
- Wanted: When you walk in, Uluk is standing in the shed; then he gets on the sled.
- First attempt:
```chord
  phrase present while Uluk is in the sled:
    Uluk sits up behind with the pot held out over the snow.
```
- What happened: in a scratch copy, walking in on the turn when he gets on printed all three in one answer: "Uluk sits up behind with the pot held out over the snow." in the description, "You can see an oil cask, a net anchor, a dried fish, Sessa, and Uluk here.", and "Uluk gets onto the sled." The list was made before he moved and the sentence was chosen after.
- Final form: e059-ice-road-sled.story:821
```chord
  phrase present while Uluk is in the sled:
    Uluk sits up behind with the pot held out over the snow.
```
- Cost: an odd paragraph on one turn
- Changed the puzzle: no

### F25 — Trust that shows in the words
- Kind: said-awkwardly
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: change feeling in another thing's clause
- Found by: writer
- Wanted: Tell Sessa that you have seen her eyes failing, and she is ashamed first and then trusts you more.
- First attempt:
```chord
  feels likes the driver
    change feeling toward the driver to trusts
```
- What happened: I did not build on it: a feeling can be changed only in her own block (K42) and a mood drifts away (K2), and her walk to the ice, her refusal and her gift all have to turn on it. Her `feels` line is there and nothing in the story reads it.
- Final form: e059-ice-road-sled.story:281
```chord
  states: proud, ashamed, trusting
```
- Cost: her feelings are a list of states, and the line about feelings is an ornament
- Changed the puzzle: no

### F26 — Where the story left the plan
- Kind: said-awkwardly
- Topic: world/exits-and-blocked-exits
- Construct: design changes
- Found by: writer
- Wanted: The intent file, sentence by sentence.
- First attempt:
```chord
  south is deadly: through-the-ice
```
- What happened: these moved. Following the flags kills only a driver on foot (F2). A look at the floe is free (F5). ASK ULUK FOR POT gets the platform's "Uluk doesn't seem inclined to hand over the fire pot." and not his grip, which TAKE POT and talk of the fire do get. If Marrow robs you, his boards are still needed for the crack, so he has to be turned in any case; the poorer ending is for a driver who then leaves the oil in his tent. No line is printed when Sessa walks away. The pot must be open to see the hollow and shut to leave it, so the dogs refuse only until the hollow has been seen once. The rest stands as written.
- Final form: e059-ice-road-sled.story:407
```chord
  south is deadly: through-the-ice
```
- Cost: small ones, each named above
- Changed the puzzle: yes

### F27 — A second TALK TO
- Kind: said-awkwardly
- Topic: characters-and-conversation/greetings
- Construct: on return: while the talk is open
- Found by: writer
- Known: K21
- First attempt:
```chord
define greetings for Uluk
  first time: phrase uluk-hello
  on return: phrase uluk-nods
end greetings
```
- Final form: e059-ice-road-sled.story:859
```chord
define greetings for Uluk
  first time: phrase uluk-hello
  on return: phrase uluk-nods
end greetings
```

### F28 — What Marrow is carrying
- Kind: wrong-silently
- Topic: characters-and-conversation/conscience
- Construct: burdened by
- Found by: writer
- Known: K11
- First attempt:
```chord
    phrase marrow-breaks when Marrow is breaking
```
- Final form: e059-ice-road-sled.story:571
```chord
    phrase marrow-hardens when Marrow is not breaking
    change Marrow to hardened when Marrow is grasping
```

### F29 — The pan talks
- Kind: wrong-silently
- Topic: world/regions
- Construct: phrase in a region's every turn
- Found by: writer
- Known: K8
- First attempt:
```chord
  on every turn while one chance in 4
    play sound ice-groan
  end on
```
- Final form: e059-ice-road-sled.story:14
```chord
  on every turn while the player is in the Long Pan and one chance in 3
    play sound ice-groan
    phrase pan-talks
  end on
```

### F30 — The wind takes the sled
- Kind: read-well
- Topic: world/regions
- Construct: move to a region with a landing
- Final form: e059-ice-road-sled.story:18
```chord
  on every turn while sled-light and the sled is in the Stretch 5
    phrase wind-takes-the-sled
    move the sled to the Long Pan
  end on
```

### F31 — The pan's exits in one table
- Kind: read-well
- Topic: world/regions
- Construct: exits table
- Final form: e059-ice-road-sled.story:396
```chord
  exits
    the Stretch 1: south to the Stretch 2
    the Stretch 2: south to the Stretch 3
    the Stretch 3: east to the Stretch 4
    the Stretch 4: south to the Stretch 5
    the Stretch 5: south to the Stretch 6
    the Stretch 6: south to the Ridge Foot
```

### F32 — The load told in the room's prose
- Kind: read-well
- Topic: world/per-entity-phrase-overrides
- Construct: phrase present while
- Final form: e059-ice-road-sled.story:250
```chord
  phrase present while the oil cask is in the sled:
    The oil cask is roped down amidships.
```

### F33 — Uluk finds the sled
- Kind: read-well
- Topic: characters-and-conversation/goals
- Construct: goal with seek and an action's words
- Final form: e059-ice-road-sled.story:836
```chord
  goal ride-with-the-fire, high
    active when the sled is harnessed
    seek the sled
    get on the sled
  end goal
```

### F34 — Two reasons why the crack is shut
- Kind: read-well
- Topic: world/exits-and-blocked-exits
- Construct: is blocked while, twice
- Final form: e059-ice-road-sled.story:640
```chord
  south is blocked while the long boards is stacked: crack-too-wide
  south is blocked while cask-crossing: edge-drops
```

### F35 — The keeper leads up to it and stops
- Kind: read-well
- Topic: characters-and-conversation/continuation-prompts
- Construct: tell me more
- Final form: e059-ice-road-sled.story:147
```chord
define conversation the-old-ice for the dogs' keeper
  about "the ice", "the road", "the pan", "ostrey"
  beat:
    phrase keeper-one
  beat:
    phrase keeper-two
  conclusion:
    phrase keeper-three
end conversation
```

### F36 — The dogs go once you have seen the way
- Kind: read-well
- Topic: characters-and-conversation/memory
- Construct: has seen a room
- Final form: e059-ice-road-sled.story:676
```chord
  south is blocked while not the player has seen the Blue Hollow: dogs-fear-the-dark
```

### F37 — Which of two reasons is given at the crack
- Kind: said-awkwardly
- Topic: world/exits-and-blocked-exits
- Construct: is blocked while, twice on one direction
- Found by: reader
- Wanted: The crack is too wide until the boards are laid; after that, the sled is too heavy with the cask aboard.
- First attempt: the line the intent suggests
```chord
define condition cask-crossing: cask-aboard and the player is in the sled
```
- What happened: when both lines hold, the one written first speaks, and no message or guide page says so. Scratch copies, driving south with the cask aboard and the boards not laid: without `and the long boards is laid`, the story's order prints "Ten feet. The dogs could jump it.", which is right. With the two lines changed over it prints "The dogs are over and the runners are on the boards when the edge drops", with no boards there. The writer's extra words make the order harmless.
- Final form: e059-ice-road-sled.story:45
```chord
define condition cask-crossing: cask-aboard and the player is in the sled and the long boards is laid
```
- Cost: the second reason repeats the opposite of the first
- Changed the puzzle: no

### F38 — A going clause speaks for a missing way only when it refuses
- Kind: wrong-silently
- Topic: world/exits-and-blocked-exits
- Construct: on the player going, no exit that way
- Found by: reader
- Wanted: Whoever tries to go back up from the Glass is told about the slope.
- First attempt: the line the intent suggests
```chord
  on the player going
    phrase no-way-back
  end on
```
- What happened: F6 says that this clause does not run for a way that is not there. It is lost only when it uses `phrase`. Smallest case, a scratch story of one room with no exits: with `phrase arms-full`, `north` prints "There are no obvious exits."; with `refuse arms-full`, it prints "ARMS FULL." Even so `refuse` does not help here: I found no documented condition that names the direction, so it would shut the ways south and east as well.
- Final form: e059-ice-road-sled.story:510
```chord
  up is blocked: no-way-back
```
- Cost: NORTH, the way back by compass, prints "There is no road that way.", word for word what WEST prints
- Changed the puzzle: no

### F39 — The player does not have the staff
- Kind: diagnostic-misled
- Topic: behavior/conditions
- Construct: does not have
- Found by: reader
- Wanted: Listening with no staff gives you only wind.
- First attempt: from the compile log, compile 6
```chord
    phrase only-wind when the player does not have the sounding staff
```
- What happened: parse.predicate: "Expected a predicate (is, has, holds, wears) after the subject.", and analysis.unknown-entity: "No entity named `player does not have the sounding staff`." Neither message gives the form that works, `not` in front of the whole sentence. The guide shows it on the memory page (`when not the player has seen the brass key`). `is not` is accepted inside a sentence, so the negative goes in two different places.
- Final form: e059-ice-road-sled.story:1102
```chord
    phrase only-wind when not the player has the sounding staff
```
- Cost: a line that nobody would say. Line 676 has the same shape: `while not the player has seen the Blue Hollow`
- Changed the puzzle: no

### F40 — Handling anything at all with full arms
- Kind: cannot-be-said
- Topic: behavior/on-and-after
- Construct: one clause for every action
- Found by: reader
- Wanted: While you carry the cask, if you take or handle anything else, you are told that you have no arm to spare.
- First attempt: the line the intent suggests
```chord
  on doing anything
    refuse when the player has the oil cask: arms-full
  end on
```
- What happened: not compiled; I found no such form in the primer or the guide, where a head takes a list of named actions. The story lists three. In a scratch copy, with the cask in both arms, `eat fat` prints "You eat the parcel of seal fat.", `put pot on sled` prints "You put the fire pot on the sled.", and `get on sled` prints "You get onto the sled." A room can already do this with `deadly:`, which catches every action but two.
- Final form: e059-ice-road-sled.story:1106
```chord
  on taking, opening, closing
    refuse when the player has the oil cask: arms-full
  end on
```
- Cost: the rule holds for three actions, and each further one has to be thought of and added
- Changed the puzzle: no

### F41 — Tallow is two things
- Kind: two-ways
- Topic: world/vehicles
- Construct: a second thing standing in for a person aboard
- Found by: reader
- Wanted: Tallow is hitched to the sled with the rest of the team, and is still Tallow.
- First attempt: the line the intent suggests
```chord
    move Tallow to the sled
```
- What happened: the story sends the dog offstage and brings on a thing that also answers to her name. After that `talk to tallow` prints "You can only talk to people." In a scratch copy the plain line works: with `phrase present while Tallow is in the sled` on her, she is described in the traces and rides along, and `pat tallow` still gets her own answer (`talk to tallow` prints "Tallow doesn't respond." there). The story does just this with Uluk.
- Final form: e059-ice-road-sled.story:336
```chord
    move Tallow offstage
    move the team to the sled
```
- Cost: a second Tallow, with a second patting line, and a lead dog who cannot be spoken to once she has agreed to run
- Changed the puzzle: no

### F42 — The load is told once for the room and once for the sled
- Kind: said-awkwardly
- Topic: world/per-entity-phrase-overrides
- Construct: phrase present on the load, phrase detail on the carrier
- Found by: reader
- Wanted: What the sled carries is told in prose.
- First attempt: the line the intent suggests
```chord
  phrase present while the oil cask is in the sled:
    The oil cask is roped down amidships.
```
- What happened: that line on the cask is used when the room is described and not when the sled is examined, so the sled has a line of its own for each thing it can carry. The cask's sentence is there twice, word for word; the anchor's and the boards' are there twice in two wordings.
- Final form: e059-ice-road-sled.story:226
```chord
  phrase detail while the oil cask is in the sled:
    The oil cask is roped down amidships.
```
- Cost: three sentences written twice, and two more for each new load
- Changed the puzzle: no

### F43 — Sitting on the sled
- Kind: said-awkwardly
- Topic: vocabulary/extend-action
- Construct: sit on and ride for entering
- Found by: reader
- Wanted: You drive by sitting on the sled and going.
- First attempt: the player's own words, in the intent
```chord
  drive: player
```
- What happened: without the story's own grammar (scratch copy), `sit on sled` prints "I don't know the verb "sit"." and `ride sled` prints "I don't know the verb "ride"." The author has to add both, and to call the sled `the portal`, which is entering's slot name although `vehicle` is on the guide's list of slot names too.
- Final form: e059-ice-road-sled.story:621
```chord
extend action entering
  grammar
    sit on the portal
    ride the portal
```
- Cost: two everyday commands written by hand, with a word for the sled that does not mean a sled
- Changed the puzzle: no

### F44 — Already in the sled
- Kind: platform-defect
- Topic: world/vehicles
- Construct: carries on, already aboard
- Found by: reader
- Wanted: You sit on the sled, and every line about it says "on".
- First attempt: the line in the story
```chord
  carries: on
```
- What happened: `get on sled` prints "You get onto the sled.", and the same command again prints "You're already in the sled." A scratch story with a plain cart does the same: "You're already in the cart."
- Final form: e059-ice-road-sled.story:215
```chord
  carries: on
```
- Cost: none in the code
- Changed the puzzle: no

### F45 — A crack that is solid
- Kind: platform-defect
- Topic: world/creating-things
- Construct: touching scenery
- Found by: reader
- Wanted: The crack, the snow and the steam can be looked at, and say nothing false when they are touched.
- First attempt: the line in the story
```chord
create the crack
  a thing, singular, scenery
```
- What happened: scratch copy: `touch crack` prints "The crack is solid and immovable." `touch snow` prints "The packed snow is solid and immovable.", and `touch steam` prints "The straw is solid and immovable." The platform says this of all the scenery I touched.
- Final form: e059-ice-road-sled.story:649
```chord
create the crack
  a thing, singular, scenery
```
- Cost: a clause for each soft or empty thing, or a false sentence. The story has the false sentence
- Changed the puzzle: no

### F46 — The wind plays on after the end
- Kind: platform-defect
- Topic: world/sound-music-and-images
- Construct: heard line after lose
- Found by: reader
- Wanted: When the coal goes out, the ending is the last thing the player reads.
- First attempt: the lines in the story
```chord
        lose fire-lost
```
- What happened: card wind-out prints the ending, "...and forty miles to think about them in.", and below it "The wind in the gap holds one low note, and holds it." The `heard:` line of a sound comes after everything else in the turn, the ending included. Scratch story: a room's every-turn clause has `play sound hum` and then `phrase coin-says`, and a bell's clause then loses the game. It prints "COIN SAYS.", "ARMS FULL." (the ending), "THE HUM."
- Final form: e059-ice-road-sled.story:691
```chord
  on every turn while the player is in the Wind Gap
    play sound gap-wind
  end on
```
- Cost: the ending is followed by a line of weather
- Changed the puzzle: no

### F47 — What the driver is carrying
- Kind: platform-defect
- Topic: world/placing-and-wearing
- Construct: inventory list articles
- Found by: reader
- Known: K10
- First attempt:
```chord
create the tally stick aka tally, stick
  a thing, singular
```
- Final form: e059-ice-road-sled.story:475
```chord
create the tally stick aka tally, stick
  a thing, singular
```
