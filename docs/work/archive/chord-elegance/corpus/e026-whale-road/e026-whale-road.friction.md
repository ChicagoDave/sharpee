# Friction log: The Whale Road

First attempts were written down before they were compiled. "Scratch story" marks what was learned in a small story of its own under `/tmp/elegance/e026-whale-road/`.

### F1 — A ship with rooms aboard cannot be left when she sails an expanse
- Kind: platform-defect
- Topic: world/vehicles
- Construct: `to outside` from a room aboard a `movement: open` vehicle
- Found by: writer
- Wanted: You walk about the ship while she crosses the sea, and step ashore wherever she lies.
- First attempt:
```chord
  aboard: the Stem, Your Bench, the Raven Hold, the Steerboard, the Awning
  boarded through: Your Bench

create Your Bench
  a room
  out to outside
```
- What happened: It compiled. Lying at the landing, `out` printed "The undefined can't go that way." `south to outside`, `exit` and `disembark` printed the same. Scratch story: the same with nothing but an expanse, one landmark, a ship with two rooms and no sailing. With `movement: flight` and `destinations:` in place of the expanse, `out` works.
- Final form: e026-whale-road.story:160
```chord
  out to the Shingle Landing
  out is blocked while the Sea-Hind is not at the Shingle Landing: cold-water

  passage to the Broad Beach
    grammar
      out
      go ashore
      ashore
    while the Sea-Hind is at the Broad Beach
  end passage
```
- Cost: one way ashore written for every landfall, on the ship and on the shore
- Changed the puzzle: no

### F2 — A way back aboard stole the way out
- Kind: wrong-silently
- Topic: world/exits-and-blocked-exits
- Construct: the inferred return of an exit with `while`
- Found by: writer
- Wanted: Your Bench has its own `out`, to the isle. The beach has a way in to Your Bench, which is there only while the ship lies at the beach.
- First attempt:
```chord
create the Broad Beach
  a room
  in to Your Bench while the Sea-Hind is at the Broad Beach
```
- What happened: It compiled. At the isle, `out` from Your Bench led to the Broad Beach, sixteen days too early, and the middle of the story was gone. The return inferred from the beach's line replaced the `out` that Your Bench writes for itself, and the `while` did not hold on it. Scratch story: the Yard has `out to the Lane`, and the Field has `in to the Yard while foul`. In fair weather `out` from the Yard goes to the Field. Two written exits in one direction are an error (`analysis.duplicate-exit`), so a written one and an inferred one ought to be settled in favour of the written one, or refused.
- Final form: e026-whale-road.story:908
```chord
  in to Your Bench, one-way while the Sea-Hind is at the Broad Beach
```
- Cost: `one-way` on a line that is not one-way in the story
- Changed the puzzle: no

### F3 — Two landings for one direction
- Kind: cannot-be-said
- Topic: world/exits-and-blocked-exits
- Construct: two exits in one direction, each with its own `while`
- Found by: writer
- Wanted: `out` leads ashore at whichever land the ship has reached.
- First attempt:
```chord
  out to the Shingle Landing while the Sea-Hind is at the Shingle Landing
  out to the Broad Beach while the Sea-Hind is at the Broad Beach
```
- What happened: In a scratch story with the same two lines: "`Waist` already has a `out` exit (line 48) — a room has one exit per direction. Remove one of the two lines." The two conditions can never both hold.
- Final form: e026-whale-road.story:163
```chord
  passage to the Broad Beach
    grammar
      out
      go ashore
      ashore
    while the Sea-Hind is at the Broad Beach
  end passage
```
- Cost: a passage that spells the direction `out` as if it were a command of its own
- Changed the puzzle: no

### F4 — The key of a phrasebook at a marker
- Kind: wrong-silently
- Topic: vocabulary/define-phrasebook
- Construct: a phrasebook key as a description marker
- Found by: writer
- Wanted: What the water shows is written once for each water. You read it from the Stem, when you examine the sea, and after each call.
- First attempt:
```chord
define phrasebook at-the-gap while the Sea-Hind is at the Gap Mouth
  water-view:
    Rocks stand out of the sea ...

  Nobody aboard sees further ahead than the one who stands here. {water-view}
```
- What happened: It compiled, and the description printed "Your Bench is aft, to the east. {water-view}" with the braces. `phrase water-view` in a clause prints the right text for the water. The guide says that a book's entry is reached by "`phrase vane-mood` in a clause body, or a `{vane-mood}` marker in prose". Scratch story: a room with `{weather}` from a book prints "A yard. {weather}", while a `define phrase plain-weather while fair` at a marker prints its text.
- Final form: e026-whale-road.story:143
```chord
  phrase detail while skerried:
    There are rocks on every side, and the water between them is worth a long look before you call anything.

  after the player entering
    phrase water-view
  end after
```
- Cost: LOOK in the Stem does not show the water. A line sends the player to EXAMINE WATER, which does
- Changed the puzzle: no

### F5 — Markers whose condition is false leave their spaces behind
- Kind: platform-defect
- Topic: vocabulary/define-phrase
- Construct: several `{marker}`s with `while` in one description
- Found by: writer
- Wanted: Five views, of which one is there at a time, side by side in one description.
- First attempt:
```chord
  Grey water in long hills, one behind another. {gap-view} {tooth-view} {kelp-view} {kettle-view} {seal-view}
```
- What happened: The four that did not apply left their spaces: "one behind another.   Kelp fills the water ahead", and "one behind another.     The isle lies behind you" with none of them.
- Final form: e026-whale-road.story:816
```chord
define phrasebook at-the-gap while the Sea-Hind is at the Gap Mouth
  water-view:
```
- Cost: the views moved to phrasebooks, which then hit F4
- Changed the puzzle: no

### F6 — Speaking after LOOK
- Kind: diagnostic-misled
- Topic: behavior/on-and-after
- Construct: `after the player looking`
- Found by: writer
- Wanted: Whoever looks round in the Stem sees the water.
- First attempt:
```chord
  after the player looking, entering
    phrase water-view
  end after
```
- What happened: The compiler said "gate-clean". Then nothing would play: "Error running the tree: `after looking it` — no standard action consults `if.action.looking`, so this clause would never fire." The check that knows this runs only when the story loads, and it names the clause as "looking it", which nobody wrote.
- Final form: e026-whale-road.story:146
```chord
  after the player entering
    phrase water-view
  end after
```
- Cost: the view is not repeated by LOOK
- Changed the puzzle: no

### F7 — A backdrop of a region cannot be taken away
- Kind: wrong-silently
- Topic: world/regions
- Construct: `remove` or `move offstage` on scenery placed in a region
- Found by: writer
- Wanted: A bank that turns out to be cloud comes apart, and then it is not there.
- First attempt:
```chord
define trait cloudbank
  on the player pointing
    remove it
```
- What happened: It compiled, and the bank could still be examined, "It stands up like a headland". `move it offstage` did the same. Scratch story: `remove the flag` (in a region) and `remove the post` (in a room) in one clause. Afterwards the post is gone and the flag is there in every room of the region.
- Final form: e026-whale-road.story:1067
```chord
define trait cloudbank
  states: looming, parted

  on the player pointing
    refuse when it is parted: bank-gone
    change it to parted
    change Ketil to sunk
    phrase bank-parts
  end on

  on the player examining
    phrase bank-gone when it is parted or not seeking
  end on
```
- Cost: a state, a clause and a phrase to say that a thing is not there. The birds and the land bank need the same
- Changed the puzzle: no

### F8 — Listening on a region
- Kind: wrong-silently
- Topic: world/regions
- Construct: `on the player listening` in a region's block
- Found by: writer
- Wanted: Listening anywhere on the ship gives the sounds of the ship.
- First attempt:
```chord
create the Deck
  a region

  on the player listening
    phrase deck-sounds
  end on
```
- What happened: It compiled, and `listen` printed "You hear nothing out of the ordinary." On a room the same clause works.
- Final form: e026-whale-road.story:69
```chord
define trait aboard-sounds
  on the player listening
    phrase deck-sounds when afloat
    phrase beached-sounds when not afloat
  end on
end trait
```
- Cost: a trait written on every room beside the region it already belongs to, three times over: ship, isle and land
- Changed the puzzle: no

### F9 — Showing something as an answer
- Kind: wrong-silently
- Topic: characters-and-conversation/exchanges
- Construct: an act row (`on showing:`) in an exchange
- Found by: writer
- Wanted: Ragnfrid asks what you have to show her, and you answer by showing her the branch.
- First attempt:
```chord
define exchange the-proof for Ragnfrid, blocking
  on showing:
    phrase branch-convinces
```
- What happened: It compiled. With the exchange open, `show branch to ragnfrid` printed only "You show the green branch to Ragnfrid." The guide says that an act row "fires when the player does something instead of replying". Scratch story: the same with one person, one row and a token. K12 and K25 are the same for `on silence` and `on leaving`, so no act row that I know of runs.
- Final form: e026-whale-road.story:1200
```chord
  on the player showing the green branch
    refuse when Ragnfrid is hard: ragnfrid-is-hard
    refuse when no-council: ragnfrid-wants-council
    refuse when stood-by-nobody: nobody-stands
    refuse when stood-by-skorri: only-skorri-stands
    refuse when stood-by-ketil: only-ketil-stands
    refuse when the hard cakes is wanted: no-food-no-road
    change the story to westering
    phrase you-hold-it-up
  end on
```
- Cost: no condition says that an exchange is open, so the six refusals of the topic row are written a second time in this clause
- Changed the puzzle: no

### F10 — Saying it twice
- Kind: wrong-silently
- Topic: characters-and-conversation/exchanges
- Construct: `asked once` and `asked again` in an exchange's answer row
- Found by: writer
- Wanted: If you tell Ragnfrid to go home she warns you. If you say it again she goes, and the story ends.
- First attempt:
```chord
  answer "home", "go home", "turn back":
    phrase home-warning when asked once
    lose the-way-home when asked again
```
- What happened: It compiled, and both times the game said only: You answer, "go home." Neither condition was true. Scratch story: the same with two phrases.
- Final form: e026-whale-road.story:1393
```chord
    lose the-way-home when the Council Stone is warned
    phrase home-warning when the Council Stone is undecided
    change the Council Stone to warned
```
- Cost: a state on a stone that exists only to remember that you were warned, and an order of lines that matters
- Changed the puzzle: no

### F11 — A loop that changes its own condition
- Kind: wrong-silently
- Topic: flow/each-blocks
- Construct: `when` inside `each`, read again for every match
- Found by: writer
- Wanted: When the mixture is right, everything in the pot goes into the cakes.
- First attempt:
```chord
    each in-the-pot
      move the match offstage when keeping-mix
    end each
```
- What happened: The limpets went, and the dulse and the tallow stayed in the pot. `keeping-mix` says that all three are in the pot, so it was false from the second match on. The `when` reads as if it were asked once.
- Final form: e026-whale-road.story:560
```chord
    change the hard cakes to made when keeping-mix
    move the hard cakes to the player when keeping-mix
    each in-the-pot
      move the match offstage when the hard cakes is made
    end each
```
- Cost: a state changed first, so that the loop has something steady to read, and `when keeping-mix` on four lines above it
- Changed the puzzle: no

### F12 — The ship comes to land
- Kind: cannot-be-said
- Topic: world/sailing
- Construct: reacting to a vehicle's arrival
- Found by: writer
- Wanted: When the Sea-Hind comes to the isle, everybody goes ashore to their own work.
- First attempt:
```chord
  when the Sea-Hind moves
    phrase landfall when the Sea-Hind is at the Shingle Landing
  end when
```
- What happened: It compiled, and it did not fire on any step of the voyage or on arrival. In the landing's block, `after the Sea-Hind entering` was refused: "`the Sea-Hind` cannot act; a head names the player or a character (`a person`)". The guide has an anchor for a vehicle that sets off (`becomes under way`) and one for a thing that comes into sight. There is none for a vehicle that arrives.
- Final form: e026-whale-road.story:16
```chord
  on every turn while the Sea-Hind is at the Shingle Landing, once
    change the story to ashore
    change the crew to idle
    move Ragnfrid to the Shingle Landing
```
- Cost: the arrival is something the story asks about every turn, and it speaks a turn after "The Sea-Hind arrives"
- Changed the puzzle: no

### F13 — One rule for each water
- Kind: cannot-be-said
- Topic: vocabulary/define-action
- Construct: a trait's data naming a destination (`send ... to the match's beyond`)
- Found by: writer
- Wanted: Every water knows its safe call and the water that lies beyond it, and the call has one rule for all of them.
- First attempt:
```chord
define trait skerry
  data
    safe-way: one of ahead, steerboard, larboard
    beyond: entity

  each this-water
    send the Sea-Hind to the match's beyond when the direction is the match's safe-way
  end each
```
- What happened: "No entity named `match's beyond`." Reading `the match's safe-way` in a condition works, so half of the rule could be said. `move the match to the match's home`, for putting weed back where it grew, is refused in the same words.
- Final form: e026-whale-road.story:766
```chord
  select on the Sea-Hind's location
    when gap-mouth
      send the Sea-Hind to the Tooth Channel when the direction is ahead
    when tooth-channel
      send the Sea-Hind to the Kelp Street when the direction is steerboard
      send the Sea-Hind to the Gap Mouth when the direction is not steerboard
```
- Cost: the safe way of each water is written twice, once on the water and once in the action, and the two must agree. The pot names the home of every ingredient
- Changed the puzzle: no

### F14 — Steering where the player calls
- Kind: cannot-be-said
- Topic: world/sailing
- Construct: `start <vehicle> heading` with the direction the player typed
- Found by: writer
- Wanted: You call a stroke, and the ship goes that way.
- First attempt:
```chord
      start the Sea-Hind heading the direction
```
- What happened: "Expected a direction after `heading` (`start the Marigold heading north`, or `heading 135 degrees`)." The word that the player called is held by the action's own `directions` block and cannot be handed on.
- Final form: e026-whale-road.story:768
```chord
      send the Sea-Hind to the Tooth Channel when the direction is ahead
```
- Cost: the ship is sent to named places, and `heading` is never used
- Changed the puzzle: no

### F15 — A requirement that is a named condition
- Kind: said-awkwardly
- Topic: behavior/requirements
- Construct: `refuse when not <condition>` and its negative twin
- Found by: writer
- Wanted: She will not look at the branch until the council has met.
- First attempt:
```chord
    refuse when not council-met: ragnfrid-wants-council
```
- What happened: "State requirements positively — `refuse when not …` is not a form. Write `<subject> must <predicate>: <phrase-key>` for the requirement". A named condition has no subject. `council-met must hold: ...` is "Unknown statement `council-met` in `on` block", and so is `westering must be so`. But `refuse when no-council`, where `no-council` is defined as `not council-met`, is accepted. So the rule can be got round by giving the negative a name, and the message does not say what to do about a condition.
- Final form: e026-whale-road.story:863
```chord
define condition no-council: not council-met
define condition stood-by-nobody: not ketil-stands and not skorri-stands
define condition stood-by-skorri: skorri-stands and not ketil-stands
define condition stood-by-ketil: ketil-stands and not skorri-stands
```
- Cost: `no-council`, `no-raven-water` and `hearth-unseen` exist only to say `not` in a place where `not` is refused
- Changed the puzzle: no

### F16 — Lowering somebody else's mood
- Kind: cannot-be-said
- Topic: characters-and-conversation/mood
- Construct: `change mood` from another thing's clause
- Found by: writer
- Wanted: When you call a cloud land, Ketil's heart sinks.
- First attempt:
```chord
    change Ketil's mood to sad
```
- What happened: "No entity named `Ketil's mood`", and then "`sad` is not a state any thing or trait in the story declares — did you mean `laid`?" The mood can be changed only from his own block, and nothing in his own block hears you point at a cloud.
- Final form: e026-whale-road.story:1233
```chord
  states, reversible: low, sunk, steady, merry
  mood sad
```
- Cost: his mood is a list of states, changed from the cloudbank's trait, and the `mood` line is there only so that he may have manners and topics
- Changed the puzzle: no

### F17 — Ketil's mood as a mood
- Kind: said-awkwardly
- Topic: characters-and-conversation/mood
- Construct: `change mood to`
- Found by: writer
- Known: K2
- First attempt:
```chord
  mood sad

  on the player giving the hard cakes
    change mood to cheerful
```
- Final form: e026-whale-road.story:1254
```chord
    change Ketil to merry
```

### F18 — Ragnfrid will not hear you
- Kind: said-awkwardly
- Topic: behavior/topic-tables
- Construct: one refusal for every topic
- Found by: writer
- Known: K23
- First attempt:
```chord
  on the player asking
    refuse when Ragnfrid is hard: ragnfrid-is-hard
  end on
```
- Final form: e026-whale-road.story:1349
```chord
  about "land", "west", "old man":
    refuse when Ragnfrid is hard: ragnfrid-is-hard
    phrase ragnfrid-on-land
```

### F19 — Mutter that does not repeat itself
- Kind: cannot-be-said
- Topic: flow/select-with-a-strategy
- Construct: a strategy that is random and never the same twice running
- Found by: writer
- Wanted: What the crew say varies, and nobody says the same thing twice in a row.
- First attempt:
```chord
define phrase crew-mutters, randomly, never twice running
```
- What happened: "Expected a strategy (randomly, cycling, stopping, sticky, first-time), `verbatim`, or `claims <fact> is <value>` after the comma." `randomly` is "a fresh seeded random arm every firing", so it may repeat. The `beat` lines of a manner are never back to back, so the behaviour exists elsewhere.
- Final form: e026-whale-road.story:1334
```chord
define phrase crew-mutters, cycling
```
- Cost: the crew say their five lines in the same order for ever
- Changed the puzzle: no

### F20 — Forward and aft
- Kind: said-awkwardly
- Topic: world/exits-and-blocked-exits
- Construct: a direction word of the story's own
- Found by: writer
- Wanted: You walk forward and aft on a ship.
- First attempt:
```chord
  aft to Your Bench
```
- What happened: "Trait `aft to your bench` is not declared (`define trait aft to your bench`) and is not a v1 adjective." An action can have a `directions` block with any words in it, and an exit cannot use them. The message takes the line for a list of traits.
- Final form: e026-whale-road.story:139
```chord
  east to Your Bench

  passage to Your Bench
    grammar
      go aft
      aft
  end passage
```
- Cost: every way along the ship is written twice, once as a compass exit and once as a passage, and the prose has to give both names
- Changed the puzzle: no

### F21 — A room whose name has no article
- Kind: diagnostic-misled
- Topic: world/placing-and-wearing
- Construct: `in <room>` for a room called Your Bench
- Found by: writer
- Wanted: Ketil is in Your Bench.
- First attempt:
```chord
create Ketil aka neighbour
  a person, proper
  in Your Bench
```
- What happened: "Trait `in your bench` is not declared (`define trait in your bench`) and is not a v1 adjective." The missing word is `the`, and the message does not mention it. `starts in Your Bench`, `aboard: ... Your Bench`, `move Ketil to Your Bench` and `the player must be in Your Bench` all take the name without one.
- Final form: e026-whale-road.story:1232
```chord
  in the Your Bench
```
- Cost: a line that is not English
- Changed the puzzle: no

### F22 — Two plural things
- Kind: said-awkwardly
- Topic: behavior/conditions
- Construct: `are` in a condition
- Found by: writer
- Wanted: The birds are read.
- First attempt:
```chord
define condition signs-read: the birds are read and the second swell is felt
```
- What happened: "Unknown predicate `are` — expected is, is a, is in, has, holds, wears, ..." The birds are declared `plural`. The `must` line has no such trouble, because it says `must be`.
- Final form: e026-whale-road.story:412
```chord
    refuse when the limpets is loose: limpets-already
```
- Cost: the limpets is loose, the hard cakes is wanted, the hearthstones is told
- Changed the puzzle: no

### F23 — Things that are stuff
- Kind: cannot-be-said
- Topic: world/creating-things
- Construct: a noun that is not counted
- Found by: writer
- Wanted: You can see dulse, driftwood and tallow.
- First attempt:
```chord
create the dulse aka red weed, thin weed
  a thing, uncounted
```
- What happened: "Trait `uncounted` is not declared". As `a thing, singular` the game said "You can see a driftwood and a green branch here", "a dulse and a tallow". For `the surf` the compiler asked for a plural it does not have: "write `singular of <its plural>` — the rule cannot tell the other form of `surf`."
- Final form: e026-whale-road.story:424
```chord
create the handful of dulse aka dulse, red weed, thin weed, handful
  a thing, singular of handfuls of dulse, ingredient, needful
```
- Cost: four things renamed to what holds them, longer names in every condition, and `singular of surfs`
- Changed the puzzle: no

### F24 — An answer remembered
- Kind: said-awkwardly
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: a topic of knowledge used to remember what the player said
- Found by: writer
- Wanted: Ketil remembers whether you said that you would turn round.
- First attempt:
```chord
    make Ketil know the rower's longing
```
- What happened: I did not compile this wording. I took a topic with a name of its own, and it worked the first time. It reads well when you said yes. But "no" and no answer at all are then the same to him, so each answer needs a topic of its own.
- Final form: e026-whale-road.story:730
```chord
  answer "yes", "i would", "aye":
    make Ketil know the homesickness, told, certain
    phrase ketil-hears-yes
```
- Cost: two invented topics, `homesickness` and `stubbornness`, that nobody can ask about
- Changed the puzzle: no

### F25 — A score for telling
- Kind: diagnostic-misled
- Topic: flow/scoring
- Construct: `award` of a score that another thing owns
- Found by: writer
- Wanted: The points for finding that the land has hosts belong to the hearth, and are paid when you tell Ragnfrid.
- First attempt:
```chord
create the hearthstones
  score told-of-the-hosts worth 10

  about "hearth":
    award told-of-the-hosts
```
- What happened: "`told-of-the-hosts` is not a declared score of this owner or the story — did you mean `told-of-the-hosts`?" It offers the same word back.
- Final form: e026-whale-road.story:1181
```chord
  score told-of-the-hosts worth 10
```
- Cost: the score sits on Ragnfrid, who has nothing to do with finding it
- Changed the puzzle: no

### F26 — Speaking down the length of a ship
- Kind: cannot-be-said
- Topic: world/sound-music-and-images
- Construct: talking to a person in the next room over an `audible` exit
- Found by: writer
- Wanted: The ship is small, and what is said at one end is heard at the other.
- First attempt:
```chord
  east to Your Bench, audible

> ask ragnfrid about the geese
```
- What happened: Scratch story, two rooms and an `audible` exit: "You can't see Rook." Sound carries to the player and to listeners, and the player's own words carry to nobody.
- Final form: e026-whale-road.story:1726
```chord
  how-do-you-know:
    "That one," you say. Ragnfrid's voice comes the whole length of the ship. "How do you know?"
```
- Cost: you walk to whoever you want to speak to, and only the prose says that a shout carries
- Changed the puzzle: no

### F27 — Going as soon as she is told
- Kind: said-awkwardly
- Topic: characters-and-conversation/goals
- Construct: a goal that begins from a conversation
- Found by: writer
- Wanted: When she hears about the hearth, Ragnfrid goes to see it.
- First attempt:
```chord
  goal see-the-hearth, high
    active when the hearthstones is told
    move to the Warm Hearth
```
- What happened: She stood in the meadow. Three waits beside her changed nothing, and neither did `goodbye` and two waits. She came several turns later. When the same state was changed by touching the stones, with no talk, she had left the meadow three turns later. The guide says that "a conversation in progress suspends pursuit", but not when a conversation is over, and `goodbye` did not seem to end it. In a smaller scratch story, with no greetings and no exchange, the person left on the next turn, so I could not find what decides it.
- Final form: e026-whale-road.story:1217
```chord
  goal see-the-hearth, high
    active when the hearthstones is told
    move to the Warm Hearth
    act ragnfrid-warms-hand
  end goal
```
- Cost: most players will set the comb down before she comes, and will not see it
- Changed the puzzle: no

### F28 — Greeting the ravens
- Kind: wrong-silently
- Topic: behavior/on-and-after
- Construct: `on the player talking` on a thing that is not a person
- Found by: writer
- Wanted: Asa likes her ravens to be greeted too.
- First attempt:
```chord
define trait raven
  on the player talking
    phrase raven-greeted
  end on
```
- What happened: It compiled and loaded. `talk to hop` printed "You can only talk to people." The clause can never run on a thing, and nothing said so.
- Final form: e026-whale-road.story:590
```chord
define trait raven
  data
    moment: one of astern, empty, crossing
  states: caged, flown
```
- Cost: the greeting of the ravens is gone from the story. Asa speaks for them
- Changed the puzzle: no

### F29 — The ship seen from inside her
- Kind: said-awkwardly
- Topic: world/vehicles
- Construct: the vehicle's own name in a room aboard
- Found by: writer
- Wanted: Aboard the ship, `examine ship` shows you the ship.
- First attempt:
```chord
create the Sea-Hind aka ship, longship, sea hind
  a vehicle, singular of Sea-Hinds
  aboard: the Stem, Your Bench
```
- What happened: "You can't see any such thing." From the beach the same words work.
- Final form: e026-whale-road.story:228
```chord
create the timbers aka ship, longship, sea-hind, mast, sail, stem, neck, carved neck
  a thing, plural of timber, scenery
  in the Deck
```
- Cost: a second ship made of scenery, with the first one's names and a description of its own
- Changed the puzzle: no

### F30 — Tests made from clauses that need something set up
- Kind: platform-defect
- Topic: tooling/sharpee-test
- Construct: the small tests that `sharpee test` makes from clauses
- Found by: writer
- Wanted: The two clauses below work in play, on the winning line and in two branches.
- First attempt:
```chord
  after the player putting the whalebone comb
    win guests-of-the-land
  end after
```
- What happened: For the flat stone, a supporter, the test types `put whalebone comb in flat stone`, and "the standard action refused first: if.action.inserting.not_container". For the pot it types `empty soapstone pot` with nothing in it: "if.action.emptying.already_empty".
- Final form: e026-whale-road.story:1017
```chord
  after the player putting the whalebone comb
    win guests-of-the-land
  end after
```
- Cost: two accepted failures
- Changed the puzzle: no

### F31 — The loosing words were taken
- Kind: said-awkwardly
- Topic: vocabulary/remove-from-action
- Construct: `release` belongs to dropping
- Found by: writer
- Wanted: You release a raven from its cage.
- First attempt:
```chord
define action loosing
  grammar
    loose or release or free the target
    let go of the target
```
- What happened: "`release :target` is already the standard `dropping` grammar, so this action would take that command from it." The message is good and gave the way out. But the ravens' word is now taken from dropping for the whole story, where `release` on anything else says that it cannot be let go.
- Final form: e026-whale-road.story:609
```chord
remove from action dropping
  release the item
  let go of the item
```
- Cost: two standard wordings lost everywhere for the sake of three birds
- Changed the puzzle: no

### F32 — Where the story and the intent differ
- Kind: said-awkwardly
- Topic: world/sailing
- Construct: moving everybody at each landfall
- Found by: writer
- Wanted: At each landfall everybody goes where they belong. The intent also has the swell seen from anywhere on deck, a clause for bringing Ragnfrid to the hearth yourself, and the ravens greeted.
- First attempt:
```chord
    each ship-person
      move the match to its landfall
    end each
```
- What happened: "`it` is not bound in a story-owned clause — the story has no entity referent." The loop can move everybody to one place and cannot move each to their own (see F13). The other differences are choices or follow from entries above. The swell is felt in the hold only, because that is where Skorri sends you. Ragnfrid walks to the hearth by herself after you tell her, instead of being brought (F27). Ragnfrid also refuses to row on until the right raven has flown, which the intent did not say.
- Final form: e026-whale-road.story:30
```chord
    move Ragnfrid to the Broad Beach
    move Ketil to the Broad Beach
    move Asa to the River Mouth
    move the wicker cage to the River Mouth
    move Skorri to the Birch Wood
    move the crew to the Headland
```
- Cost: three lists of moves, one for each time the ship lands or leaves
- Changed the puzzle: no

### F33 — What the player has learned
- Kind: read-well
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: `make <person> know` for the player, read by `when`
- Final form: e026-whale-road.story:1446
```chord
  about "birds", "auks":
    phrase skorri-birds
    make the rower know the bird sign, told, certain

    phrase birds-read when seeking and the rower knows the bird sign
```

### F34 — The right moment for each raven
- Kind: read-well
- Topic: world/per-entity-phrase-overrides
- Construct: trait data compared with another thing's state, and a refusal each bird words for herself
- Final form: e026-whale-road.story:604
```chord
    its moment must be the sea's state: raven-comes-back
    change it to flown

  phrase raven-comes-back:
    Hop goes up the mast, looks round and comes straight down to Asa's wrist.
```

### F35 — Everybody comes when the horn is blown
- Kind: read-well
- Topic: characters-and-conversation/goals
- Construct: a goal gated on a state
- Final form: e026-whale-road.story:1195
```chord
  goal answer-the-horn, high
    active when the crew is gathered
    move to the Council Stone
  end goal
```

### F36 — A sour man who thaws
- Kind: read-well
- Topic: characters-and-conversation/manner
- Construct: manner and topic rows that read a feeling
- Final form: e026-whale-road.story:1466
```chord
  when Skorri feels dislikes the rower:
    beat "He does not take his eyes off the water."
    beat "He spits over the side."
  when Skorri feels trusts the rower:
    beat "He makes room for you beside him."
```

### F37 — Beginning again with Asa
- Kind: read-well
- Topic: characters-and-conversation/greetings
- Construct: a refusal in a topic row until the greeting has run
- Final form: e026-whale-road.story:1474
```chord
  about "ravens", "birds":
    refuse when Asa is unmet: asa-begin-again
    phrase asa-on-ravens
```

### F38 — The water she is in
- Kind: read-well
- Topic: vocabulary/define-condition
- Construct: an open condition over landmarks, with `each`
- Final form: e026-whale-road.story:745
```chord
define condition this-water: it is a skerry and the Sea-Hind is at it
```

### F39 — Chapters that begin when something happens
- Kind: read-well
- Topic: flow/chapters
- Construct: `begins when`
- Final form: e026-whale-road.story:57
```chord
  raven-water - The Third Part: The Raven Water
    Of three birds, and of the way between the rocks.
    begins when the story becomes westering
```

### F40 — The same errand for five people
- Kind: cannot-be-said
- Topic: characters-and-conversation/goals
- Construct: a goal in a trait
- Found by: reader
- Wanted: When the horn is blown everyone walks to the Council Stone from wherever they are.
- First attempt:
```chord
define trait shipmate
  goal answer-the-horn, high
    active when the crew is gathered
    move to the Council Stone
  end goal
end trait
```
- What happened: The line the intent suggests; the writer did not compile it. Scratch story: "Unrecognized line in `define trait`: `goal answer-the-horn, high` — expected data, states, score, phrases, or an `on`/`after` clause." F35 is right that one copy reads well. The story has five.
- Final form: e026-whale-road.story:1195
```chord
  goal answer-the-horn, high
    active when the crew is gathered
    move to the Council Stone
  end goal
```
- Cost: the same four lines on Ragnfrid (1195), Ketil (1247), Skorri (1273), Asa (1302) and, at `medium`, the crew (1321)
- Changed the puzzle: no

### F41 — Skorri's respect, earned by a sign
- Kind: wrong-silently
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: `change feeling toward` from another thing's clause
- Found by: reader
- Wanted: Skorri's respect grows when you read a sign correctly, which is when you point at the low bank.
- First attempt:
```chord
  on the player pointing
    the birds must be read: how-do-you-know
    change feeling toward the rower to neutral
```
- What happened: The line the intent suggests; the compile log does not show it tried. Scratch copy, with `trusts` in the trait of the low bank: the compiler said "gate-clean". In play, `point at low bank` printed "One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 1090)", and the ship was never sent. `change Rook's feeling toward the rower to trusts` and `make Rook feel trusts the rower` are both refused, so no form names the person. F16 is the same wall for mood, where the forms the writer tried were refused at compile time. This one is not.
- Final form: e026-whale-road.story:1269
```chord
  on every turn while the story is ashore, once
    change feeling toward the rower to neutral
  end on
```
- Cost: Skorri asks every turn whether the ship has landed, and thaws because of that and not because you were right
- Changed the puzzle: no

### F42 — The horn sounds after they have heard it
- Kind: wrong-silently
- Topic: world/sound-music-and-images
- Construct: `play sound` before `phrase`
- Found by: reader
- Wanted: You blow the horn, it sounds, and then heads turn.
- First attempt:
```chord
    play sound horn-call
    phrase people-come
```
- What happened: It compiled, and the game printed the two lines the other way round: "Down on the shingle, heads turn. It is done now. ..." and then "The horn makes one long flat note that you can feel in your teeth." Scratch story: the same with one sound and one phrase, "They all come." and then "The horn sounds."
- Final form: e026-whale-road.story:885
```chord
    play sound horn-call
    phrase people-come
```
- Cost: the effect is read before its cause, and the order written in the clause does not show it
- Changed the puzzle: no

### F43 — Two ways to remember that somebody was told
- Kind: two-ways
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: a state on a thing, or knowledge on a person
- Found by: reader
- Wanted: Ragnfrid has been told about the hearth, and acts on it.
- First attempt:
```chord
    make Ragnfrid know the hosts, told, certain

  goal see-the-hearth, high
    active when Ragnfrid knows the hosts
```
- What happened: The line the intent suggests. Scratch copy: with that in place of the state on the stones, every turn printed the same words. The story uses knowledge for what Skorri teaches you and what Ketil heard, and states for `the hearthstones is told`, `the birds is read` and `the second swell is felt`, which are also things that a person knows. The guide pages do not say which to choose, and two limits push toward the state: `the rower must know the bird sign: how-do-you-know` is "Unknown predicate `know` after `must`", and a test line `= the rower knows the bird sign` is "Could not parse expression".
- Final form: e026-whale-road.story:1372
```chord
    change the hearthstones to told
```
- Cost: `states: found, told` on a ring of stones, where `found` is never read and `told` is a fact about Ragnfrid
- Changed the puzzle: no

### F44 — One fire, kept twice
- Kind: two-ways
- Topic: world/states
- Construct: `light-source` beside a state that also means lit
- Found by: reader
- Wanted: The ring is empty, or laid with dry wood, or burning.
- First attempt:
```chord
  a container, singular, scenery, light-source, starts unlit
  states, reversible: cold, laid

  phrase detail while the hearth is lit:
    A small hot fire is burning in it.
```
- What happened: The writer first had `cold, laid, burning` on a plain container (compile 5), then added `light-source` (compile 6) and kept both. The two part company. Scratch story made from this one: `extinguish hearth` prints "You put out the hearth.", and `examine hearth` still prints "A small hot fire is burning in it." With the lines above it goes back to "Dry wood is stacked in it, ready for an ember." The form is in the guide (world/kinds-traits-and-settings, world/starting-state), but nothing warns that `burning` repeats `lit`. Also, `starts unlit` and `change ... to unlit` are forms, and yet `while the hearth is unlit` is "`unlit` is not a state of hearth or a known trait — did you mean `lit`?" You must write `is not lit`.
- Final form: e026-whale-road.story:487
```chord
    change the hearth to lit when the hearth is laid
    change the hearth to burning when the hearth is laid
```
- Cost: two lines for one event, the second of which must come last, and a fire that burns after it is put out
- Changed the puzzle: no

### F45 — Laying the fire a second time
- Kind: wrong-silently
- Topic: world/states
- Construct: `change` back to an earlier state, in a clause that can run twice
- Found by: reader
- Wanted: You put dry wood in the ring and it is laid.
- First attempt:
```chord
  states: cold, laid, burning

  after the player inserting the armful of driftwood
    change the hearth to laid
```
- What happened: It compiled. The guide says that "a `change` back to an earlier state is a load error (`analysis.irreversible-state`)", but this one was not reported. Scratch story made from this one: light the fire, take the driftwood out and put it in again. The player reads "One of the story's rules failed here: `change` to `laid` moves hearth backward in a forward-only set (currently `burning`) — declare the set as `states, reversible: cold, laid, burning` to permit back-transitions. (line 479)".
- Final form: e026-whale-road.story:478
```chord
  after the player inserting the armful of driftwood
    change the hearth to laid
```
- Cost: the player is shown a message meant for the author, and the author is not shown it
- Changed the puzzle: no

### F46 — A name that always has "the"
- Kind: cannot-be-said
- Topic: world/people
- Construct: the article of a unique thing in the room list
- Found by: reader
- Wanted: You can see Ketil and the crew here. You can see the Sea-Hind.
- First attempt:
```chord
create the crew aka rowers, others, men, women
  a person, plural of rower
```
- What happened: The room lists print "You can see Ketil and crew here." and "You can see a hammer stone, Sea-Hind, and Ragnfrid here." `board ship` prints "You board Sea-Hind." Scratch story: `singular of crews` gives "a crew", `plural of rower, proper` gives "crew", and a ship without `proper` is "a Gull". The `the` on the `create` line is not used.
- Final form: e026-whale-road.story:1313
```chord
create the crew aka rowers, others, men, women
  a person, plural of rower
```
- Cost: every list with the crew or the ship in it is not quite English
- Changed the puzzle: no

### F47 — One cake out of the bag
- Kind: cannot-be-said
- Topic: world/creating-things
- Construct: giving away one of a thing that stands for many
- Found by: reader
- Wanted: You give Ketil a cake to eat, and there are still cakes for the ship.
- First attempt:
```chord
  on the player giving the hard cakes
    change Ketil to merry
    phrase ketil-eats
```
- What happened: The bag is one thing, so giving it gives all of it. Scratch copy: without the clause below, `inventory` after feeding Ketil no longer has the cakes. No form says that one is taken from a store.
- Final form: e026-whale-road.story:516
```chord
  after the player giving
    move the hard cakes to the player
    phrase bag-comes-back
  end after
```
- Cost: a clause that takes the gift back, and a second paragraph to explain it: "One cake goes, and the bag comes back to you."
- Changed the puzzle: no

### F48 — Several things that follow from one condition
- Kind: said-awkwardly
- Topic: behavior/the-when-suffix
- Construct: one condition over a group of statements
- Found by: reader
- Wanted: When the mixture is right you get cakes, points and a full bag.
- First attempt:
```chord
    when keeping-mix
      phrase cakes-made
      award made-the-cakes
```
- What happened: The line the intent suggests. Scratch copy: "Unknown statement `when` in `on` block." `select on` matches values and not conditions, so every statement carries its own `when`. This is apart from F11, which is about reading the condition again inside a loop.
- Final form: e026-whale-road.story:554
```chord
    phrase cakes-made when keeping-mix
    award made-the-cakes when keeping-mix
    phrase slime-made when slime-mix
    phrase supper-made when supper-mix
    phrase half-made when not keeping-mix and not slime-mix and not supper-mix
```
- Cost: `when keeping-mix` four times here, and `when the direction is not the match's safe-way` three times running in the calling action (760 to 762)
- Changed the puzzle: no

### F49 — Emptying a pot onto the floor of a field
- Kind: platform-defect
- Topic: behavior/on-and-after
- Construct: `emptying` out of doors
- Found by: reader
- Wanted: You tip the pot out on the grass.
- First attempt:
```chord
  after the player emptying
    phrase pot-tipped
```
- What happened: The game printed "You empty the soapstone pot onto the floor: limpets and a hank of bladderwrack." and then the story's own "You tip it out on the grass and scour the pot with sand." The Hearth Hollow is a dip in the turf. Scratch story: the same in a yard described as grass.
- Final form: e026-whale-road.story:567
```chord
  after the player emptying
    move the limpets to the Tide Pools
```
- Cost: the pot is emptied twice in one turn, once onto a floor and once onto grass
- Changed the puzzle: no

### F50 — Ragnfrid steadies people, again and again
- Kind: said-awkwardly
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: how often `on witnessed` speaks
- Found by: reader
- Wanted: People are steadier near Ragnfrid, and you notice it once.
- First attempt:
```chord
    phrase ragnfrid-steadies on witnessed, once
```
- What happened: The first attempt is mine. Scratch copy: "Expected `on witnessed`, `on resisted`, or `on expired` after the phrase key." As written, the line "Nobody hurries when Ragnfrid is near. Even the noise seems to be done more quietly." prints on three waits running at the Council Stone, and again on three running in the branch where nobody stands. Making the phrase `first-time` does not help, because then it prints "variantses" (K32).
- Final form: e026-whale-road.story:1190
```chord
  influence steadiness, passive, room
    makes mood calm
    phrase ragnfrid-steadies on witnessed
  end influence
```
- Cost: a quiet observation that becomes a refrain
- Changed the puzzle: no
