# Friction: The Drowned Crew

### F1 — Nothing can ask whether a man has been beaten
- Kind: cannot-be-said
- Topic: vocabulary/use
- Construct: is dead on a combatant
- Found by: writer
- Wanted: When Sergeant Vane is beaten he grounds his sword, says he stands relieved, and lets you by.
- First attempt:
```chord
  after the player attacking
    phrase vane-yields when Sergeant Vane is dead
  end after
```
- What happened: `analysis.unknown-value`: "`dead` is not a state of sergeant vane or a known trait — did you mean `sad`?" Scratch story: `unconscious`, `killed` and `alive` get the same error, and `Sergeant Vane's health is at most 0` gets "`health` is not a declared counter", although `health` is written on his own kind line. `after the player killing` and `after dying` compile clean and then stop the load: "`after killing it` — no standard action consults `if.action.killing`, so this clause would never fire." So the platform prints "You have slain Sergeant Vane!" and the story cannot tell that it did. The only trace I found is that a beaten man drops what he carries, and that happens after his own `after the player attacking` clause has run, so it has to be noticed in an every-turn clause.
- Final form: e072-ghost-of-the-galleon.story:759
```chord
  on every turn while not Sergeant Vane has the marine's hanger, once
    change Sergeant Vane to stood-down
    award guard-eased
    phrase vane-yields
  end on
```
- Cost: an invented test (has he still got his sword?), an every-turn clause, and a state on Vane; a combatant who carries nothing could not be detected at all
- Changed the puzzle: no

### F2 — Turning a question aside only while he is wary
- Kind: wrong-silently
- Topic: characters-and-conversation/initiative
- Construct: deflect to with a condition
- Found by: writer
- Wanted: Salazar turns the question about the lights aside until he trusts you, and answers it afterwards.
- First attempt:
```chord
  about "the lights":
    deflect to "the weather" when Salazar feels wary of the diver
    phrase salazar-tells when Salazar feels trusts toward the diver
```
- What happened: `parse.deflect-target`: "Unexpected words after the deflect target — the form is `deflect to <topic>`." Moving it into an arm of `select on Salazar's state` compiles clean, and in play (scratch story) the turn prints "One of the story's rules failed here: Conversation statement `deflect` outside dialogue dispatch. (line 40)". The guide warns of this on the initiative page only; the compiler does not. A bare `deflect to` in a topic row works, so the row can only ever deflect.
- Final form: e072-ghost-of-the-galleon.story:1026
```chord
  about "the lights", "the light", "that night":
    deflect to "the weather"
```
- Cost: the lights are always turned aside, and the honest answer had to move to a topic of its own, "the false light", which the player must be told to ask about
- Changed the puzzle: no

### F3 — A man who leaves goes nowhere
- Kind: said-awkwardly
- Topic: characters-and-conversation/initiative
- Construct: leave as walking off
- Found by: writer
- Wanted: Asked about the captain, Salazar walks off to the galley.
- First attempt:
```chord
  about "the captain":
    phrase salazar-captain
    leave
```
- What happened: Scratch story: the `on leaving:` line prints ("Salazar turns his back.") and the next `look` still lists him in the room. `leave` ends the talk and speaks the line; it moves nobody. The grammar file calls it "a movement move, world legality consulted at dispatch" and the guide "carries them out of the scene", so I looked for a mistake of mine first. Acting statements do the walking.
- Final form: e072-ghost-of-the-galleon.story:1033
```chord
    leave
    restart Salazar's walk
    Salazar goes north when Salazar is in the Gun Deck
    Salazar goes east when Salazar is in the Forecastle
```
- Cost: one acting statement for each room on his way, each with its own test of where he is, so that asking him again in the galley does not print "Salazar can't go that way."
- Changed the puzzle: no

### F4 — The leaving line is chosen after he has gone
- Kind: wrong-silently
- Topic: characters-and-conversation/greetings
- Construct: when on an on leaving phrase
- Found by: writer
- Wanted: He turns his back in the gun deck, and in the galley, where there is nowhere further to go, he turns to the hearth.
- First attempt:
```chord
  on leaving:
    phrase salazar-walks-off when Salazar is not in the Galley
    phrase salazar-turns-away when Salazar is in the Galley
```
- What happened: Asked in the gun deck, he printed the galley line: "There is nowhere further forward to go. He turns his face to the hearth." The `on leaving:` row is read after the whole topic row, so `leave` written above `Salazar goes north` still sees him in the galley. The order of the lines on the page says the opposite.
- Final form: e072-ghost-of-the-galleon.story:1056
```chord
  on leaving:
    phrase salazar-walks-off
```
- Cost: one leaving line for both places, and the difference moved into two phrases in the topic row
- Changed the puzzle: no

### F5 — OUT does not get you out of the bell
- Kind: platform-defect
- Topic: world/vehicles
- Construct: out from inside a vehicle
- Found by: writer
- Wanted: The player types `out` and gets out of the bell.
- First attempt:
```chord
## nothing: the guide says a rider "leaves with `out` or `exit`"
```
- What happened: Scratch story, in the bell: `> out` prints "You're riding, not walking." `> exit` prints "You get out of the diving bell." The guide's page on vehicles promises both words.
- Final form: e072-ghost-of-the-galleon.story:134
```chord
extend action exiting
  grammar
    out
    get out
```
- Cost: two lines of grammar that every story with a vehicle would need
- Changed the puzzle: no

### F6 — The winch at the after setting, the bell at the after hatch
- Kind: read-well
- Topic: world/vehicles
- Construct: position block on a line vehicle
- Final form: e072-ghost-of-the-galleon.story:491
```chord
  position
    when the winch is aft: the After Hatch
    otherwise: the Fore Hatch
  end position
```

### F7 — Holding out the glass
- Kind: read-well
- Topic: world/placing-and-wearing
- Construct: open-inventory on a person
- Final form: e072-ghost-of-the-galleon.story:543
```chord
  a person, proper, drowned, open-inventory, curious
  pronouns he
  in the Forecastle
  carries the half-hour glass
```

### F8 — A forgetful boatswain
- Kind: read-well
- Topic: characters-and-conversation/memory
- Construct: remembers for and remembers the player
- Final form: e072-ghost-of-the-galleon.story:855
```chord
  on every turn while not Boatswain Creed remembers the player
    change Boatswain Creed to wary
  end on
```

### F9 — The old form of the relief
- Kind: read-well
- Topic: behavior/requirements
- Construct: must lines naming other things in a trait
- Final form: e072-ghost-of-the-galleon.story:64
```chord
  on the player relieving
    the great lamp must be lit: relieve-no-light
    it must be heeding: relieve-no-word
    the half-hour glass must be running: relieve-no-glass
    the ship's bell must be struck: relieve-no-bell
```

### F10 — Told in the wrong person when the player is struck
- Kind: platform-defect
- Topic: vocabulary/use
- Construct: the player as the target of an attack
- Found by: writer
- Wanted: Sergeant Vane swings at you and misses.
- First attempt:
```chord
  a person, proper, drowned, guard, combatant with health 14 and skill 45 and hostile true
```
- What happened: Scratch story: "Sergeant Vane swings at Alex but miss!", "Sergeant Vane has slain Alex!", and in this story "Sergeant Vane lands a solid blow on the diver, dealing 6 damage!" The player is named in the third person in a story told in the second, and `miss` in the platform's own template never agrees with an attacker who is not the player. In an override the noun and its verb disagree as well: `{capitalize the target} {verb:goes target} down.` printed "Alex go down.", since the verb agrees with "you" while the noun prints the name.
- Final form: e072-ghost-of-the-galleon.story:1117
```chord
override message attacking-combat-attack-missed
  {You} {swing} at {the target} and {cut} nothing but air.
end override
```
- Cost: three overrides to dodge the grammar, each worded so that no verb depends on the one who is struck; "the diver" still prints where "you" should
- Changed the puzzle: no

### F11 — Unconscious, and still fighting
- Kind: platform-defect
- Topic: vocabulary/use
- Construct: a combatant knocked out
- Found by: writer
- Wanted: A man who is knocked out stops fighting.
- First attempt:
```chord
  a person, combatant with health 14 and skill 55
```
- What happened: Scratch story, an earlier run with the platform's own words: "Alex collapses, unconscious!" and on the next command "You graze Sergeant Vane, doing 1 damage." The player swings on for five more turns, until "Sergeant Vane has slain Alex!" Nothing but the sentence changes.
- Final form: e072-ghost-of-the-galleon.story:1121
```chord
override message attacking-combat-attack-knocked-out
  That blow puts {the target} down on one knee, but not for long.
end override
```
- Cost: an override so that the sentence says what really happens, which is nothing
- Changed the puzzle: no

### F12 — Reading with full hands prints an empty line
- Kind: platform-defect
- Topic: world/kinds-traits-and-settings
- Construct: reading a thing that must first be taken
- Found by: writer
- Wanted: The player reads the ship's log on the captain's table.
- First attempt:
```chord
  a thing, singular, readable with text "14th October 1741 ..."
  on the bolted table
```
- What happened: `> read log` printed a blank line and no reason. READ takes the thing first, the hands were full (ten things), and the refusal is lost. Scratch story: after ten pebbles `> read black book` prints nothing, `> take black book` prints "You're carrying too much already.", and once one pebble is dropped `> read black book` reads it. This was the clue the whole ending hangs on.
- Final form: e072-ghost-of-the-galleon.story:728
```chord
create the ship's log aka log, book
  a thing, singular, scenery, readable with text "14th October 1741. Wind SW, thick. Pencarrow light made at two bells, bearing north and closer than I like. Took the clapper out of the bell and put it under guard in the magazine, that no privateer shall hear us. Word for the night: CANDLEMAS. H. Vye."
  on the bolted table
```
- Cost: the log is scenery, chained to the table, so that READ does not try to take it
- Changed the puzzle: no

### F13 — A place with a name and no article
- Kind: diagnostic-misled
- Topic: world/placing-and-wearing
- Construct: in before a room without the
- Found by: writer
- Wanted: The drying rack is in Cove Beach.
- First attempt:
```chord
create the drying rack aka rack, nets
  a thing, singular, scenery
  in Cove Beach
```
- What happened: `analysis.trait-not-declared`: "Trait `in cove beach` is not declared (`define trait in cove beach`) and is not a v1 adjective." The same words are right after `to` (`west to Tregear's Cottage`) and after `starts in`. Nothing in the message says that a `the` is wanted, and it offers a trait instead.
- Final form: e072-ghost-of-the-galleon.story:185
```chord
create the drying rack aka rack, nets
  a thing, singular, scenery
  in the Cove Beach
```
- Cost: the lines `in the Cove Beach` and `in the Tregear's Cottage`, which nobody would say
- Changed the puzzle: no

### F14 — A requirement about a person by name
- Kind: diagnostic-misled
- Topic: behavior/requirements
- Construct: must with a proper name as subject
- Found by: writer
- Wanted: The cord does nothing unless Nell is on the barge.
- First attempt:
```chord
  on the player pulling
    Nell Tregear must be in the Barge Deck: nobody-above
```
- What happened: `parse.unknown-statement`: "Unknown statement `Nell` in `on` block." A `must` line has to open with a small letter, so nobody with a proper name can be its subject. The message does not mention `must`.
- Final form: e072-ghost-of-the-galleon.story:503
```chord
    refuse when nell-away: nobody-above
```
- Cost: a named condition written as an absence, `nell-away`, for what was a plain requirement
- Changed the puzzle: no

### F15 — Nell turning the winch
- Kind: cannot-be-said
- Topic: behavior/the-statements
- Construct: an acting statement that sets a dial
- Found by: writer
- Wanted: You pull the cord, and up on the barge Nell sets the winch to the other hatch.
- First attempt:
```chord
  after the player pulling
    Nell Tregear turns the winch to aft when the winch is forward
  end after
```
- What happened: Two errors: "No entity named `aft` — did you mean `cot`?" and `analysis.act-unseated-slot`: "`value` is a topic slot of `setting`, which an acting statement cannot carry." The player can set a dial and no one else can.
- Final form: e072-ghost-of-the-galleon.story:504
```chord
    select on the winch's state
      when forward
        change the winch to aft
      when aft
        change the winch to forward
    end select
```
- Cost: the winch changes by itself, and Nell's part in it is only a sentence
- Changed the puzzle: no

### F16 — A way down that kills only when the bell is elsewhere
- Kind: cannot-be-said
- Topic: flow/death
- Construct: is deadly while
- Found by: writer
- Wanted: Going down a hatch the bell does not hang over drowns you, with a warning the first time.
- First attempt:
```chord
  down is deadly while the winch is forward: drowned-below
```
- What happened: `analysis.deadly-while-unsupported`: "`is deadly while <condition>` is not wired yet — the conditional deadly exit is post-scope. Use an unconditional `is deadly:` or an `on going` clause with `kill the player when <condition>`." An `on the player going` clause on the room fires for every way out of it, north and up as well, and cannot say which way was asked for: `on the player going down` is `analysis.head-actor` and `going to down` is `analysis.head-value-tail`. So the advice does not serve a room with three exits.
- Final form: e072-ghost-of-the-galleon.story:656
```chord
  after the player entering while the winch is forward
    restart foul-air
    phrase air-not-yours
  end after
```
- Cost: a timer, two regions, and four clauses where one line was meant. The danger is now three turns of bad air, which plays better than the design did
- Changed the puzzle: yes

### F17 — One sentence for all the dead
- Kind: cannot-be-said
- Topic: vocabulary/define-trait
- Construct: phrase detail in a trait
- Found by: writer
- Wanted: Anyone who examines one of the dead is told that the deck is wet where he stands.
- First attempt:
```chord
define trait drowned
  phrase detail:
    Where he has been standing the deck is wet.
```
- What happened: `parse.trait-section`: "Unrecognized line in `define trait`: `phrase detail:` — expected data, states, score, phrases, or an `on`/`after` clause." A thing may add a sentence to its own description and a kind of thing may not.
- Final form: e072-ghost-of-the-galleon.story:50
```chord
  after the player examining
    phrase drowned-wet
  end after
```
- Cost: the sentence comes as a paragraph of its own after the description
- Changed the puzzle: no

### F18 — Three answers in one topic row
- Kind: said-awkwardly
- Topic: behavior/topic-tables
- Construct: phrase when with named conditions
- Found by: writer
- Wanted: Salazar says he has already told you, or that you are guessing, or tells you.
- First attempt:
```chord
  about "the false light":
    phrase salazar-again when Salazar is unburdened
    phrase salazar-not-yet when salazar-waiting
    phrase salazar-tells when salazar-ready
```
- What happened: `analysis.phrase-overlap`, three times: "`salazar-again` (line 971) and `salazar-not-yet` can both match the same state — response conditions must be provably exclusive." Both named conditions began with `Salazar is guarded`, which excludes `unburdened`. The check does not look inside a named condition. "Split them on a state axis" is what I had done.
- Final form: e072-ghost-of-the-galleon.story:1041
```chord
    select on Salazar's state
      when unburdened
        phrase salazar-again
      when guarded
        phrase salazar-not-yet when not salazar-ready
        phrase salazar-tells when salazar-ready
        move the cabin key to the player when salazar-ready
        award lookout-eased when salazar-ready
        change Salazar to unburdened when salazar-ready
```
- Cost: a `select` round the row, with the two halves of the second question inside one arm
- Changed the puzzle: no

### F19 — The bell swung, the bell attacked
- Kind: said-awkwardly
- Topic: behavior/on-and-after
- Construct: a story verb and attacking on one trait
- Found by: writer
- Wanted: You strike eight bells.
- First attempt:
```chord
define action ringing
  grammar
    ring the target
    strike the target
```
- What happened: I did not keep `strike the target`: the guide says a story line beats the standard one at equal length, so `strike vane` would have become ringing him. Left to the standard verb, `strike eight bells` first printed "Your attack has no effect on the ship's bell." above the sound of it. Listing `attacking` beside `ringing` on the trait's head answers both, once the clause speaks a phrase of its own; the sound's `heard:` line does not count as speaking.
- Final form: e072-ghost-of-the-galleon.story:79
```chord
  on the player ringing, attacking
    refuse when it is dumb: bell-dumb
    refuse when the half-hour glass is run-out: bell-before-glass
    change it to struck
    phrase bell-struck
    play sound eight-bells
```
- Cost: the bell is named "eight bells" so that the phrase of the trade can be typed, and the sound's own words moved from `heard:` into a phrase
- Changed the puzzle: no

### F20 — A test of the beacon that has no tinderbox
- Kind: platform-defect
- Topic: tooling/sharpee-test
- Construct: a derived test of a light that needs a tool
- Found by: writer
- Wanted: The test made from `after the player lighting` lights the lamp with the tinderbox.
- First attempt:
```chord
  after the player lighting
    award true-light
    phrase beacon-burns
  end after
```
- What happened: `sharpee test` reports the clause as failed: "the standard action refused first: if.action.lighting.needs_tool". It fills the lamp and puts the player in the room, and does not put the tinderbox in the player's hands, though `light-source with the tinderbox` names it. The clause runs in the winning play.
- Final form: e072-ghost-of-the-galleon.story:407
```chord
  after the player lighting
    award true-light
    phrase beacon-burns
  end after
```
- Cost: one accepted failure
- Changed the puzzle: no

### F21 — A test of Creed before he has seen you
- Kind: platform-defect
- Topic: tooling/sharpee-test
- Construct: a derived test of a clause beside remembers
- Found by: writer
- Wanted: The test made from the row about the wreck finds him shutting you out.
- First attempt:
```chord
  about "the wreck":
    change Boatswain Creed to shutting-out
```
- What happened: `sharpee test` reports: "the boatswain-creed is \"wary\", expected \"shutting-out\"". It puts the player on the quarterdeck and asks in the same turn. A memory forms at the end of a turn, so his own every-turn clause finds that he does not remember the player and puts him back to wary. In play the player has always been there for a turn, and the row holds.
- Final form: e072-ghost-of-the-galleon.story:1061
```chord
  about "the wreck", "the reef", "the sinking", "the ship":
    change Boatswain Creed to shutting-out
    phrase creed-madman
```
- Cost: one accepted failure
- Changed the puzzle: no

### F22 — The old man's silence
- Kind: wrong-silently
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: whom an influence speaks about
- Found by: writer
- Wanted: When Old Tregear is in the room he quiets Nell.
- First attempt:
```chord
  influence hush, passive, room
    makes mood nervous
    phrase nell-hushed on witnessed
  end influence
```
- What happened: With Nell away on the barge, walking into the cottage printed "Nell glances at her father and looks at the floor." The influence falls on the player too, the phrase is said for that, and it cannot tell who was influenced or say "Nell only".
- Final form: e072-ghost-of-the-galleon.story:903
```chord
  influence hush, passive, room
    makes mood nervous
    phrase hush-falls on witnessed
  end influence
```
- Cost: the phrase now describes the room, and Nell's own silence is two `when` tests in her topic row; the mood half of the block shows nowhere (K13)
- Changed the puzzle: no

### F23 — Forgetting what he was told
- Kind: said-awkwardly
- Topic: characters-and-conversation/memory
- Construct: forgetting a topic
- Found by: writer
- Wanted: Tell Creed the ship is lost, and a few turns later he has forgotten that you said it.
- First attempt:
```chord
  about "the wreck":
    make Boatswain Creed know the-loss, told
## and later
    make Boatswain Creed forget the-loss
```
- What happened: `forget the-loss` is `analysis.unknown-entity`: "No entity named `the-loss`." Memory is of things, people and rooms, what was said is knowledge, and no form takes knowledge away. What can fade is his memory of the player, so he forgets the person who said it.
- Final form: e072-ghost-of-the-galleon.story:846
```chord
  remembers for 5 turns
  states, reversible: wary, heeding, shutting-out
```
- Cost: the player has to go below for six turns before he forgets, where I had meant him to forget while you stood there; Wat tells the player so
- Changed the puzzle: yes

### F24 — You are in the bell, and so is a diver
- Kind: platform-defect
- Topic: world/vehicles
- Construct: the contents list of a vehicle the player is in
- Found by: writer
- Wanted: Examining the bell from inside describes the bell.
- First attempt:
```chord
  A brass bell as tall as you are, with a bench round the inside and a hose that trails down the hatch beneath it.
```
- What happened: From inside: "In the diving bell you see a signal cord and a diver." The player is listed among the contents. The cord is `scenery` and is listed all the same, here and in the room's own description ("In the diving bell you see a signal cord."); writing `scenery, unlisted` changed neither line.
- Final form: e072-ghost-of-the-galleon.story:496
```chord
create the signal cord aka cord
  a thing, singular, scenery, pullable
  in the diving bell
```
- Cost: none that I could take away; the line stands
- Changed the puzzle: no

### F25 — He confesses when he can carry it no longer
- Kind: cannot-be-said
- Topic: characters-and-conversation/conscience
- Construct: burdened by and is breaking
- Found by: writer
- Known: K11
- First attempt:
```chord
  about "the light":
    phrase tregear-tells when Old Tregear is breaking
```
- Final form: e072-ghost-of-the-galleon.story:971
```chord
    select on Old Tregear's state
      when silent
        phrase tregear-denies
      when sullen
        phrase tregear-nothing
      when shaken
        change Old Tregear to confessed
        move the beacon key to the player
        award truth-told
        phrase tregear-tells
      when confessed
        phrase tregear-told
```

### F26 — A dial after an UNDO
- Kind: wrong-silently
- Topic: world/kinds-traits-and-settings
- Construct: settable after undo
- Found by: writer
- Known: K19
- First attempt:
```chord
  a thing, singular, scenery, settable
  states, reversible: forward, aft
```
- Final form: e072-ghost-of-the-galleon.story:230
```chord
  on the player setting to aft
    change the winch to aft
    phrase winch-aft
  end on
```

### F27 — The boatswain asks again
- Kind: wrong-silently
- Topic: characters-and-conversation/exchanges
- Construct: talk to a second time
- Found by: writer
- Known: K21
- First attempt:
```chord
define greetings for Boatswain Creed
  on return:
    phrase creed-challenge
    then asks the-word
```
- Final form: e072-ghost-of-the-galleon.story:1067
```chord
  about "the word", "the watchword":
    phrase creed-challenge
    then asks the-word
```

### F28 — Salazar coming back
- Kind: wrong-silently
- Topic: behavior/on-and-after
- Construct: a person arriving in the room
- Found by: writer
- Known: K18
- First attempt:
```chord
  on every turn while Salazar's walk has expired and Salazar is in the Galley
    Salazar goes west
    Salazar goes south
```
- Final form: e072-ghost-of-the-galleon.story:31
```chord
  on every turn while Salazar's walk has expired and Salazar is in the Galley
    Salazar goes west
    Salazar goes south
    phrase salazar-back when Salazar is here
  end on
```

### F29 — Two seas, before the light and after
- Kind: read-well
- Topic: vocabulary/define-phrasebook
- Construct: a phrasebook gated on a lit lamp
- Final form: e072-ghost-of-the-galleon.story:1093
```chord
define phrasebook lit-sea while the great lamp is lit
  sea-voice, cycling:
    A long swell comes in and breaks without spite.
  or
    The beam goes over the water and the water lies down under it.
```

### F30 — If he beats you, you die, and nothing says so
- Kind: cannot-be-said
- Topic: flow/death
- Construct: an ending text for a death in combat
- Found by: reader
- Wanted: If Sergeant Vane beats you, you die, and the story says so in its own words, as it does when you drown.
- First attempt:
```chord
  on every turn while the diver is dead
    kill the player drowned-below
  end on
```
- What happened: First attempt: the line the intent suggests, in a scratch copy. `analysis.unknown-value`: "`dead` is not a state of diver or a known trait — did you mean `sad`?" The whole of the printed death is "Sergeant Vane has beaten the diver to the deck.", and then the game takes no more commands. That is the same message, `attacking-combat-attack-killed`, that prints "You have beaten Sergeant Vane to the deck." when the player wins, so one wording has to serve a man who gets up again and a man who does not. The platform's list has `attacking-combat-player-died` ("You have been slain!"), which looks like the way to do it. Scratch copy: an override of it compiles clean and was never printed when the player fell. F1 is the same gap for the sergeant; this is the player's side, where it costs an ending.
- Final form: e072-ghost-of-the-galleon.story:1125
```chord
override message attacking-combat-attack-killed
  {You} {have} beaten {the target} to the deck.
end override
```
- Cost: one of the story's two deaths has no text and no name, and `sharpee test` does not count it among the endings
- Changed the puzzle: no

### F31 — He will not hear you, and asks you for the word
- Kind: said-awkwardly
- Topic: characters-and-conversation/exchanges
- Construct: then asks with a condition
- Found by: reader
- Known: K24
- First attempt:
```chord
    then asks the-word when Boatswain Creed is not shutting-out
```
- Final form: e072-ghost-of-the-galleon.story:1067
```chord
  about "the word", "the watchword":
    phrase creed-challenge
    then asks the-word
```

### F32 — Nell is easier for a while
- Kind: wrong-silently
- Topic: characters-and-conversation/mood
- Construct: change mood to
- Found by: reader
- Known: K2
- First attempt:
```chord
    change mood to content
```
- Final form: e072-ghost-of-the-galleon.story:960
```chord
    change Nell Tregear to willing
    change mood to content
    phrase nell-willing
```

### F33 — Six names for six turns of sand
- Kind: said-awkwardly
- Topic: flow/timers
- Construct: a timer's length
- Found by: reader
- Wanted: The sand runs for six turns.
- First attempt:
```chord
define timer glass-time
  6 turns
end timer
```
- What happened: First attempt: the line the intent suggests, in a scratch copy. `parse.timer-state`: "Expected a state name (one word), `meanwhile`, or `interrupted one chance in <n>` inside `define timer`." The guide says it outright: "You never write a number". So three timers in this story hold twelve names (`running-one` to `running-six`, `fuming`, `stewing`, `cooling`, `pacing`, `turning`, `returning`) that print nothing and that no condition reads. `remembers for 5 turns`, in the same story, does take a number.
- Final form: e072-ghost-of-the-galleon.story:155
```chord
define timer glass-time
  running-one
  running-two
  running-three
  running-four
  running-five
  running-six
end timer
```
- Cost: twelve invented names, and a reader has to count lines to learn how long anything lasts
- Changed the puzzle: no

### F34 — The other reefs
- Kind: said-awkwardly
- Topic: world/creating-things
- Construct: singular of a plural nobody uses
- Found by: reader
- Wanted: The reef is a piece of scenery.
- First attempt:
```chord
create the reef aka sea, waves, water
  a thing, singular, scenery
```
- What happened: First attempt: from the compile log. `analysis.singular-plural-unsafe-ending`: "`reef`: write `singular of <its plural>` — the rule cannot tell the other form of `reef`." The message is clear, but there is one reef and the story never speaks of two. Scratch copy: the same is demanded for "list of names", "long row of stones" and "thrift"; on the four other things where the writer supplied a second form, plain `singular` compiles.
- Final form: e072-ghost-of-the-galleon.story:191
```chord
create the reef aka sea, waves, water
  a thing, singular of reefs, scenery
```
- Cost: `singular of reefs`, `singular of lists of names`, `singular of long rows of stones` and `plural of thrift plants`, none of which the story means
- Changed the puzzle: no

### F35 — Two goals to go to one winch
- Kind: two-ways
- Topic: characters-and-conversation/goals
- Construct: or in a goal's active when
- Found by: reader
- Wanted: Nell goes to tend the winch once she has agreed, unless she has gone to face her father, and then once he has confessed.
- First attempt:
```chord
  goal tend-the-winch, medium
    active when Nell Tregear is willing
```
- What happened: First attempt: from the compile log, where the goal was written once and a second was added when she had another errand. The writer copied the goal under a second name for the second case. Scratch copy: `define condition nell-free: the horn lantern is unowned or Old Tregear is confessed`, with `active when Nell Tregear is willing and nell-free` on one goal, gives the same output on every turn of the play script. The guide's page on goals speaks only of "a compound joined with `and`" and does not say that a named condition may stand there.
- Final form: e072-ghost-of-the-galleon.story:880
```chord
  goal tend-the-winch, medium
    active when Nell Tregear is willing and the horn lantern is unowned
    move to the Barge Deck
  end goal

  goal go-to-the-winch, medium
    active when Nell Tregear is willing and Old Tregear is confessed
    move to the Barge Deck
  end goal
```
- Cost: one goal written twice, and a pair of states on the lantern that say something about Nell
- Changed the puzzle: no

### F36 — Rules he will not break, which nobody can see
- Kind: wrong-silently
- Topic: characters-and-conversation/principles
- Construct: never and temperament lines
- Found by: reader
- Wanted: Creed holds to rules he will not break: he never leaves a post unrelieved, and never takes the word of a stranger over an order.
- First attempt:
```chord
  temperament duty over fear
  never abandons
  never breaks a promise
  answers honestly
```
- What happened: First attempt: as in the story. Scratch copy: with these four lines gone, and with them `loyal, stubborn` on Creed, `honest, remorseful` and `never lies` on Salazar, `curious` on Wat, and `remorseful, stubborn` on Old Tregear, every turn of the play script prints the same words. What Creed refuses is all in the four `must` lines of `watch-standing`. The guide says that neither personality nor temperament "generates behavior on its own", so the lines read like the rules of the man and are not.
- Final form: e072-ghost-of-the-galleon.story:842
```chord
  temperament duty over fear
  never abandons
  never breaks a promise
  answers honestly
```
- Cost: the intent's sentence is in the story twice, once where it reads well and once where it works
- Changed the puzzle: no

### F37 — Turned aside, or simply answered
- Kind: two-ways
- Topic: characters-and-conversation/initiative
- Construct: deflect to in a topic row
- Found by: reader
- Wanted: Asked about the lights, Salazar turns the question aside and talks of the weather.
- First attempt:
```chord
  about "the lights", "the light", "that night":
    deflect to "the weather"
```
- What happened: First attempt: as in the story. Scratch copy: with the row taken out, `ask salazar about the lights` prints "Salazar says, "I don't know anything about that."" With `phrase salazar-weather` in place of the `deflect to` line, every turn of the play script prints the same words as before. The guide gives one difference, that the other topic becomes the subject, and nothing in this story reads the subject. The words "as though you had asked him that" are the author's, and they are what tells the player he was turned aside.
- Final form: e072-ghost-of-the-galleon.story:1026
```chord
  about "the lights", "the light", "that night":
    deflect to "the weather"
```
- Cost: `phrase` would also have taken the `when` that F2 wanted, and nothing points the author to it
- Changed the puzzle: no
