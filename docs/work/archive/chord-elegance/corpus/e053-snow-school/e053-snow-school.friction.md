# Friction log: e053-snow-school

"Scratch story" means a tiny story of mine under `/tmp/elegance/e053-snow-school/`, run with the same tools. All quoted output is from the seeded run.

### F1 — A stove that burns for a hundred and fifty turns
- Kind: said-awkwardly
- Topic: flow/timers
- Construct: timer longer than its named turns
- Found by: writer
- Wanted: The stove burns down by itself over a long evening, with a warning as it sinks and another when it is nearly out.
- First attempt:
```chord
define timer burning for the stove
  40 turns of glowing
  40 turns of sinking
  20 turns of embers
end timer
```
- What happened: Scratch story: `error [parse.timer-state] Expected a state name (one word), `meanwhile`, or `interrupted one chance in <n>` inside `define timer`.` A timer needs one named line for every turn, so this one would need 150 names. `define sequence` counts turns, but from the start of the story, and it cannot be put back when coal goes on. The same is true of the lamp's oil.
- Final form: e053-snow-school.story:534
```chord
  counter heat starts 150
```
- Cost: The stove and the lamp are counters, lowered by two clauses in the story header with bare numbers for the warnings. Nothing on the stove says that it burns down.
- Changed the puzzle: no

### F2 — The stove is warm on top and hungry inside
- Kind: cannot-be-said
- Topic: world/kinds-traits-and-settings
- Construct: one thing that is both a container and a supporter
- Found by: writer
- Wanted: Coal and wood go in the stove. A pot and a warming stone go on it.
- First attempt:
```chord
create the stove
  a container and a supporter, singular, scenery
```
- What happened: Scratch story: `error [analysis.unknown-kind-noun] `hamper`: unknown kind noun `container and a supporter`.` With a second thing, the stove top, PUT STONE ON STOVE says "You can't put things on the stove." An `on the player putting the stove` clause on the stone compiled and never ran, because the refusal comes first. Giving both things the name "stove" made every command ask "Which do you mean: the stove or the stove top?", and answering "the stove" would still be the wrong one for the stone.
- Final form: e053-snow-school.story:153
```chord
define action toasting
  grammar
    put or set or lay or rest the target on [the] stove
    heat the target
    heat or warm the target on [the] stove
  the target must be reachable
  otherwise refuse not-for-the-stove

```
- Cost: A second thing nobody would name, and a story verb whose only purpose is to catch PUT STONE ON STOVE.
- Changed the puzzle: no

### F3 — One child dressed by another
- Kind: read-well
- Topic: behavior/the-statements
- Construct: make a person wear
- Found by: writer
- Final form: e053-snow-school.story:609
```chord
  after the player giving to Esther
    make Katie wear the small coat
    change Katie to warm
    phrase esther-dresses-katie
  end after
```

### F4 — The derived test cannot follow a random room
- Kind: platform-defect
- Topic: tooling/sharpee-test
- Construct: derived test of move to a random adjacent room
- Found by: writer
- Wanted: Benuel runs out by any open way, chosen at random.
- First attempt:
```chord
  on every turn while Little Benuel is bolting
    move Little Benuel to a random adjacent room
  end on
```
- What happened: In play it works: over three turns he goes to the loft, the cloakroom and the cellar. The test made from the clause fails: `little-benuel.location = adjacent-room: little-benuel.location is "Cloakroom", expected "adjacent-room"`. It takes the words "adjacent room" for the name of one place. The same failure comes from a five-line scratch story.
- Final form: e053-snow-school.story:28
```chord
  on every turn while Little Benuel is bolting
    move Little Benuel to a random adjacent room
  end on
```
- Cost: An accepted failure on every story that uses the form.
- Changed the puzzle: no

### F5 — Nowhere to run
- Kind: wrong-silently
- Topic: behavior/the-statements
- Construct: random adjacent room with no way out
- Found by: writer
- Wanted: When both doors are shut Benuel throws himself at one and stays where he is.
- First attempt:
```chord
  on every turn while Little Benuel is bolting
    move Little Benuel to a random adjacent room
    phrase boots-little-room when Little Benuel is in the Little Room
    phrase benuel-at-the-door when shut-in
```
- What happened: With both doors shut the game printed nothing at all. Scratch story: `phrase before-move`, `move Ben to a random adjacent room`, `phrase after-move` prints BEFORE and AFTER while there is a way out, and neither when there is none. The whole clause is lost, the line above the `move` included. The reason goes only to the terminal of `sharpee test`: "LoadError: Cannot move Little Benuel to a random adjacent room — no exit from Schoolroom is traversable right now." The guide page says "with no candidate nothing moves".
- Final form: e053-snow-school.story:29
```chord
    move Little Benuel to a random adjacent room
  end on
  on every turn while Little Benuel is bolting
    phrase boots-little-room when Little Benuel is in the Little Room and the player is in the Schoolroom
    phrase boots-cloakroom when Little Benuel is in the Cloakroom and the player is in the Schoolroom
```
- Cost: The clause is cut in two, so that the move can fail alone. The reader cannot see why the two halves must not be joined.
- Changed the puzzle: no

### F6 — A small boy goes through a shut door
- Kind: wrong-silently
- Topic: behavior/the-statements
- Construct: random adjacent room and closed doors
- Found by: writer
- Wanted: Shutting the doors keeps Benuel in. Only open ways count.
- First attempt:
```chord
    move Little Benuel to a random adjacent room
```
- What happened: After CLOSE PLANK DOOR and CLOSE INSIDE DOOR he bolted all the same: "Small boots hammer out through the south doorway into the cloakroom." The guide says that blocked exits and locked doors do not count. It does not say that a closed door does.
- Final form: e053-snow-school.story:397
```chord
  north is blocked while the plank door is closed: plank-door-shut
  south is blocked while the inside door is closed: inside-door-shut
```
- Cost: Six exit lines, two for each of three doors, that repeat what a door already is. Each also replaces the platform's own "is closed" line.
- Changed the puzzle: no

### F7 — He hears it from any room, but only for two rooms
- Kind: cannot-be-said
- Topic: world/sound-music-and-images
- Construct: acute-hearing over a distance
- Found by: writer
- Wanted: Benuel hears the school bell from any place, however far off.
- First attempt:
```chord
create Little Benuel
  a person, proper, acute-hearing

  after hearing the school-bell
    change Little Benuel to homeward
```
- What happened: The clause never ran while he was out on the road, six exits away. Scratch story, one hall and a line of rooms: he hears a played sound one or two exits off, and not at three. `can hear` with a `loud` drum reaches three exits, and not four. `acute-hearing` removes the need for `audible` exits, and adds nothing to the distance. Nothing I found says that a sound carries further, or that a person hears from anywhere.
- Final form: e053-snow-school.story:1060
```chord
  east to the Deep Snow, one-way
  east is blocked: off-the-porch
```
- Cost: He is lost in a room called the Deep Snow that no player can enter, joined to the porch by an exit that is blocked and exists only to carry the bell to him.
- Changed the puzzle: yes: he is lost beside the porch and not on the road

### F8 — A bell only the boy can hear
- Kind: read-well
- Topic: world/sound-music-and-images
- Construct: after hearing a sound
- Found by: writer
- Final form: e053-snow-school.story:808
```chord
  after hearing the school-bell
    restart homing when Little Benuel is lost
    change Little Benuel to homeward when Little Benuel is lost
  end after
```

### F9 — How many are missing
- Kind: cannot-be-said
- Topic: behavior/conditions
- Construct: counting the things that meet a condition
- Found by: writer
- Wanted: You count the scholars, and the number is always the true one.
- First attempt:
```chord
define condition strayed: it is a scholar and it is not in the Schoolroom

  phrase tally with number = the number of strayed
```
- What happened: Scratch story: `error [analysis.unknown-entity] No entity named `number of away`.` There is `any` and `no`, and nothing for how many. The fifteen other children are two crowds, so a count of things would be wrong even then.
- Final form: e053-snow-school.story:190
```chord
  phrase count-short when any strayed
  phrase count-esther-out when Esther is in the Cloakroom
  phrase count-twenty when no strayed
  change the roll book to settled when no strayed
```
- Cost: The game says "It comes out short" and never a number. In a story about counting to twenty the number is prose.
- Changed the puzzle: yes: a short count gives no figure

### F10 — Any and no are not opposites
- Kind: diagnostic-misled
- Topic: behavior/conditions
- Construct: any and no in one topic row
- Found by: writer
- Wanted: Esther says no while anybody is missing, and yes when nobody is.
- First attempt:
```chord
    phrase esther-wont-go when any strayed
    phrase esther-would-go when no strayed
```
- What happened: `error [analysis.phrase-overlap] `esther-wont-go` (line 559) and `esther-would-go` can both match the same state — response conditions must be provably exclusive.` They cannot both match. `not any strayed` is accepted. The message does say to add a `not`, and it also says something false about the story.
- Final form: e053-snow-school.story:684
```chord
    phrase esther-wont-go when any strayed
    phrase esther-would-go when not any strayed
```
- Cost: `no strayed` in one place and `not any strayed` in another, for the same fact.
- Changed the puzzle: no

### F11 — Too hungry to lift the coal
- Kind: cannot-be-said
- Topic: flow/hunger
- Construct: a hunger band in a condition
- Found by: writer
- Wanted: When you have gone too long without food your hands shake and you cannot lift the full scuttle.
- First attempt:
```chord
    refuse when the player is famished: arms-shake
```
- What happened: `error [analysis.unknown-value] `famished` is not a state or a known trait.` The bands of `use hunger` are names the story gives, and no condition reads them. The meter can speak, and nothing else in the story can know what it said.
- Final form: e053-snow-school.story:151
```chord
define condition faint-with-hunger: Lydia's fasting is at least 95
```
- Cost: A second hunger beside the first: a counter on Lydia, raised every turn in the header.
- Changed the puzzle: no

### F12 — Eating does not help
- Kind: wrong-silently
- Topic: flow/hunger
- Construct: nutrition on food
- Found by: writer
- Wanted: If you eat, the hunger goes back.
- First attempt:
```chord
create the ginger cake
  a thing, singular, edible with nutrition 50, smelly
```
- What happened: It compiles and changes nothing. Scratch story, with bands at 4 and 9: a bun `edible with nutrition 50` eaten on turn 7 leaves the second band speaking on turn 10. So does a bun that is only `edible`. With nothing eaten it speaks on turn 9. Eating is worth one turn, and the 50 is worth nothing. The guide says "A food item carries a `nutrition` value" and does not show the line. `edible with filling 50` is gate-clean as well, so a wrong setting on `edible` is never pointed out.
- Final form: e053-snow-school.story:997
```chord
    set Lydia's fasting to 0
    phrase cake-eaten
```
- Cost: `use hunger` is left with its first band only, spoken before anybody is likely to have eaten. All the rest is the counter of F11, set to 0 by each food.
- Changed the puzzle: no

### F13 — What weighs on Mr. Pruitt
- Kind: wrong-silently
- Topic: characters-and-conversation/conscience
- Construct: burdened by
- Found by: writer
- Known: K11
- First attempt:
```chord
  burdened by the-oil
  goal own-up, high
    active when Walter Pruitt is breaking
```
- Final form: e053-snow-school.story:883
```chord
  on every turn while Walter Pruitt is fed
    raise Walter Pruitt's weight by 1
  end on
```

### F14 — The word match
- Kind: cannot-be-said
- Topic: world/creating-things
- Construct: reserved word in a list of other names
- Found by: writer
- Wanted: The player may type MATCH for the box of matches.
- First attempt:
```chord
create the matches aka match, matchbox
```
- What happened: `error [analysis.reserved-name] `match` is reserved for the `each`-block binder `the match` — pick another name.` `a thing, plural of match` is accepted on the next line, and gives the player the same word.
- Final form: e053-snow-school.story:520
```chord
create the matches aka matchbox, box of matches
  a thing, plural of match, teachers-own
```
- Cost: None in the end, but the way round is an accident: the word is refused in one place and allowed in the next.
- Changed the puzzle: no

### F15 — Asking for help in the dark
- Kind: said-awkwardly
- Topic: behavior/topic-tables
- Construct: speaking to a person who cannot be seen
- Found by: writer
- Wanted: When the lamp blows out you ask Amos for the matches, because he can see them.
- First attempt:
```chord
define topics for Amos
  about the matches:
    Amos takes the matches
    Amos gives the matches to the player
```
- What happened: ASK AMOS ABOUT MATCHES: "You can't see Amos." ASK AMOS FOR LAMP: "You can't see any such thing." AMOS, TAKE MATCHES: "I don't understand that." Everyone in the room is within arm's reach and wide awake. Nothing makes a person open to talk when they can only be heard.
- Final form: e053-snow-school.story:269
```chord
define action calling
  grammar
    call the helper
    call to or on or for the helper
    call the helper for [the] matches
    call to the helper for [the] matches
  the helper must be remembered
  otherwise refuse nobody-answers
```
- Cost: A new verb, CALL, with a slot that `must be remembered`, two traits to answer it, and a line of the story that tells the player to call.
- Changed the puzzle: no

### F16 — Only one of them can see
- Kind: read-well
- Topic: world/kinds-traits-and-settings
- Construct: night-vision with must see
- Found by: writer
- Final form: e053-snow-school.story:282
```chord
    it must see the matches: rebecca-blind
```

### F17 — Amos must see the matches
- Kind: diagnostic-misled
- Topic: behavior/requirements
- Construct: a named person before must
- Found by: writer
- Wanted: Amos can fetch the matches only when he can see them.
- First attempt:
```chord
    Amos must see the matches: rebecca-blind
```
- What happened: `error [parse.unknown-statement] Unknown statement `Amos` in `on` block.` The grammar file gives any name before `must`. A name with an article works (`the coal scuttle must be full`), and so does `it`. A proper name is read as the start of something Amos does, and the message says nothing of `must`.
- Final form: e053-snow-school.story:282
```chord
    it must see the matches: rebecca-blind
```
- Cost: `it` for Amos, which can be written only because the clause is in a trait.
- Changed the puzzle: no

### F18 — The hamper that smells of nothing
- Kind: platform-defect
- Topic: world/kinds-traits-and-settings
- Construct: smelling a closed container
- Found by: writer
- Wanted: Through the shut lid you smell ginger cake.
- First attempt:
```chord
create the ginger cake
  a thing, singular, edible, smelly
  in the dinner hamper
```
- What happened: SMELL in the room: "You smell food nearby." SMELL HAMPER, the next thing anyone types: "The dinner hamper has no particular smell." LISTEN and LISTEN TO HAMPER agree with each other: "You hear a kitten." and "You hear faint sounds from inside the dinner hamper." But LISTEN names the kitten to a player who has never seen it. The scratch story does the same with a cheese.
- Final form: e053-snow-school.story:992
```chord
  a thing, singular, edible, smelly
  in the dinner hamper
```
- Cost: The puzzle works from the room, and the closer look tells the player it was a mistake.
- Changed the puzzle: no

### F19 — Weather for every room outdoors
- Kind: wrong-silently
- Topic: world/regions
- Construct: phrase detail on a region
- Found by: writer
- Wanted: As the storm gets worse, every room outdoors says so in its description.
- First attempt:
```chord
create the Outdoors
  a region

  phrase detail while blinding:
    The snow comes so thick now that you find the way by counting steps.
```
- What happened: Gate-clean, and never printed. Scratch story, one region and one room with a `phrase detail` each: the room prints "ROOM DETAIL." and nothing comes from the region.
- Final form: e053-snow-school.story:64
```chord
  on every turn while blinding and out-in-it and one chance in 4
    phrase snow-thickens
  end on
```
- Cost: Two clauses in the header that speak now and then, in place of a description. K8 is the same silence for `phrase` in a region's turn clause.
- Changed the puzzle: no

### F20 — Snow in two regions
- Kind: cannot-be-said
- Topic: world/creating-things
- Construct: scenery in more than one region
- Found by: writer
- Wanted: There is snow to look at everywhere out of doors.
- First attempt:
```chord
create the snow
  a thing, singular of snows, scenery
  in the Outdoors and the Fence Line
```
- What happened: `error [analysis.backdrop-not-room] `Outdoors` is not a room — a backdrop's list names the rooms it is present in.` One region is allowed alone, several rooms are allowed, and two regions are not. A room can be in one region only, so the fence could not be part of the outdoors either.
- Final form: e053-snow-school.story:1313
```chord
create the driven snow aka snow, drift, storm, blizzard, white
  a thing, singular of driven snows, scenery
  in the Fence Line

  It does not fall. It goes past.
```
- Cost: The snow is written twice, word for word, under two names.
- Changed the puzzle: no

### F21 — What a person will take from your hands
- Kind: cannot-be-said
- Topic: behavior/what-a-clause-can-bind
- Construct: the person given to answering giving
- Found by: writer
- Wanted: Rebecca, Amos and the rest hand back whatever you give them that is not for them.
- First attempt:
```chord
define trait hands-full
  on the player giving anything as the recipient
    refuse hands-it-back
  end on
end trait
```
- What happened: `error [analysis.unknown-role] `recipient` is not a role of `giving` — roles: (none).` Without it every person takes anything and says nothing: "You give the store key to Rebecca." Nobody gives it back, and the story can no longer be finished.
- Final form: e053-snow-school.story:316
```chord
define trait teachers-own
  on the player giving
    refuse hands-it-back
  end on
end trait
```
- Cost: The answer is on twelve things instead of on the people. The three things meant as gifts carry a clause of their own.
- Changed the puzzle: no

### F22 — The clause for one person must come first
- Kind: wrong-silently
- Topic: behavior/on-and-after
- Construct: after giving, general and for one person
- Found by: writer
- Wanted: Benuel keeps the kitten. Anybody else hands it back.
- First attempt:
```chord
  after the player giving
    move the kitten to the player when not Little Benuel is comforted
    phrase hands-it-back when not Little Benuel is comforted
  end after

  after the player giving to Little Benuel
    change Little Benuel to comforted
    phrase benuel-comforted
  end after
```
- What happened: Both ran, in the order written: "It comes straight back to you, politely." and then "Benuel opens his jacket and the kitten walks in as if it were her own front door." The general clause does not give way to the one that names a person. K34 is the same pair with `on`, where the order does not help. With `after`, putting the named one first does.
- Final form: e053-snow-school.story:1012
```chord
  after the player giving to Little Benuel
    change Little Benuel to comforted
    move Little Benuel to the Schoolroom
    phrase benuel-comforted
  end after

  after the player giving
    move the kitten to the player when not Little Benuel is comforted
    phrase hands-it-back when not Little Benuel is comforted
  end after
```
- Cost: The general clause must stand second, on the coat, the kitten and the soup, and nothing says so.
- Changed the puzzle: no

### F23 — Coal on a fire that is burning down
- Kind: platform-defect
- Topic: tooling/sharpee-test
- Construct: derived test of raise beside a turn clause
- Found by: writer
- Wanted: Coal makes the fire last longer.
- First attempt:
```chord
    raise the stove's heat by 80
```
- What happened: In play it is right. The test made from the clause says `stove's heat = 230: stove's heat is 229`, because the fire also burns down by one on that turn.
- Final form: e053-snow-school.story:538
```chord
    raise the stove's heat by 80
```
- Cost: An accepted failure.
- Changed the puzzle: no

### F24 — Water poured on the lock
- Kind: wrong-silently
- Topic: vocabulary/define-trait
- Construct: a trait on the second noun of a story verb
- Found by: writer
- Wanted: The lock says what happens when water is poured on it.
- First attempt:
```chord
define action pouring
  grammar
    pour the liquid on or over the target

define trait frozen-shut
  on the player pouring
    phrase water-freezes
  end on
end trait
```
- What happened: POUR DIPPER ON LOCK: "That would only make a mess, and then a frozen mess.", which is the verb's `otherwise` line. Only the first noun's traits are asked. The lock's trait compiled and never ran, and no warning says that it cannot.
- Final form: e053-snow-school.story:127
```chord
define trait splashy
  on the player pouring
    refuse when the target is not a ice-bound: pour-what
    phrase water-freezes
  end on
end trait
```
- Cost: The dipper has to know about locks.
- Changed the puzzle: no

### F25 — Katie gives the key to Lydia
- Kind: platform-defect
- Topic: characters-and-conversation/goals
- Construct: giving to the player in a goal
- Found by: writer
- Wanted: Katie gives you the key.
- First attempt:
```chord
    give the store key to the player
```
- What happened: "Katie gives the store key to Lydia." The story is in the second person, and in every other line Lydia is "you". Mr. Pruitt does the same: "Walter Pruitt gives the trunk key to Lydia." The scratch story does it with a nail.
- Final form: e053-snow-school.story:771
```chord
  goal open-the-fist, high
    active when Katie is warm
    say katie-opens to the player
    give the store key to the player
  end goal
```
- Cost: Left as it is, at two of the best moments in the story.
- Changed the puzzle: no

### F26 — A grue in the schoolroom
- Kind: platform-defect
- Topic: world/kinds-traits-and-settings
- Construct: walking into a dark room
- Found by: writer
- Wanted: You stop at the door of a dark room full of sleeping children.
- First attempt:
```chord
create the Schoolroom
  a room, dark while the lamp is not lit
```
- What happened: "It is pitch dark. You are likely to be eaten by a grue." That is a joke from another game, and it is the default line for every story with a dark room.
- Final form: e053-snow-school.story:343
```chord
override message going-too-dark
  You stop on the sill. It is pitch dark in there, and the floor is covered with children.
end override
```
- Cost: An override that every story with a dark room will need.
- Changed the puzzle: no

### F27 — Two ways to say not ready
- Kind: said-awkwardly
- Topic: behavior/refusals
- Construct: refuse when not
- Found by: writer
- Wanted: You cannot settle for the night while the fire will not last or the light will not last.
- First attempt:
```chord
  refuse when not fire-will-last: watch-fire
  refuse when not light-will-last: watch-light
```
- What happened: `error [analysis.negated-requirement] State requirements positively — `refuse when not …` is not a form. Write `<subject> must <predicate>: <phrase-key>` for the requirement`. A named condition has no subject to put before `must`, so the advice cannot be followed.
- Final form: e053-snow-school.story:172
```chord
define condition fire-will-last: the stove is coaled and the armful of firewood is in the stove

define condition fire-too-small: not fire-will-last

define condition light-will-last: the lamp is in the window sill and the lamp is lit and the lamp is brimming

define condition light-too-weak: not light-will-last
```
- Cost: Each condition is written twice, once under a name that means its opposite: `fire-too-small: not fire-will-last`.
- Changed the puzzle: no

### F28 — A timer that speaks only where the boy is
- Kind: wrong-silently
- Topic: flow/timers
- Construct: timer owned by a person who is elsewhere
- Found by: writer
- Wanted: When Benuel's flight ends you hear the front door crash open, wherever he has got to.
- First attempt:
```chord
define timer flight for Little Benuel
  first-door
  second-door
  third-door
end timer

  when Little Benuel's flight expires
    phrase benuel-gone when the player is in the Schoolhouse
```
- What happened: The clause is in the story header. Its changes were made and its words were lost. Scratch story: the same header clause prints when Ben is in the room with the player, and prints nothing when he is elsewhere. With no `for` it speaks everywhere. K54 sends such words to the story header, and here the header is not enough.
- Final form: e053-snow-school.story:836
```chord
define timer flight
  first-door
  second-door
  third-door
end timer
```
- Cost: The timer that is about Benuel belongs to nobody.
- Changed the puzzle: no

### F29 — The wind has no recording
- Kind: cannot-be-said
- Topic: world/sound-music-and-images
- Construct: play ambient without a file
- Found by: writer
- Wanted: The wind is a sound outdoors, and fainter indoors.
- First attempt:
```chord
define sound gale

  after the player entering
    play ambient gale
```
- What happened: Scratch story: `error [analysis.asset-no-file] `gale` is a sound in the world with no file — an ambient bed needs one: `define sound gale from "<file>"`.` A single sound may exist only in the world. A lasting one may not, and I have no recording.
- Final form: e053-snow-school.story:67
```chord
  on every turn while howling and out-in-it and one chance in 4
    phrase wind-takes-breath
  end on
```
- Cost: The wind is told in prose now and then, and LISTEN outdoors hears nothing out of the ordinary.
- Changed the puzzle: no

### F30 — Two verbs on one rope
- Kind: said-awkwardly
- Topic: vocabulary/define-trait
- Construct: one answer for a standard verb and a story verb
- Found by: writer
- Wanted: PULL ROPE and RING BELL are the same act.
- First attempt:
```chord
  on the player pulling, ringing
    phrase bell-thuds when the bell is iced
```
- What happened: In a copy of the story: `error [analysis.story-action-on-clause] `on the player ringing` in `bell rope`'s block would never run: `ringing` is this story's own action`. The message is clear, and it leaves the two verbs apart. So `ringing` is answered by a trait and `pulling` by the rope.
- Final form: e053-snow-school.story:642
```chord
  on the player pulling
    phrase bell-thuds when the bell is iced
    phrase bell-rings when the bell is free
    phrase bell-shut-in when the bell is free and the front door is closed
    play sound school-bell when the bell is free
  end on
```
- Cost: The same four lines about the bell stand in a trait and on the rope.
- Changed the puzzle: no

### F31 — A coal store that opens itself
- Kind: read-well
- Topic: world/doors
- Construct: opens when unlocked
- Found by: writer
- Final form: e053-snow-school.story:1086
```chord
  opens when unlocked
```

### F32 — What the children do next door
- Kind: read-well
- Topic: world/sound-music-and-images
- Construct: action sounds through an audible exit
- Found by: writer
- Final form: e053-snow-school.story:71
```chord
    the small ones open the toy chest
```

### F33 — Nobody can be struck
- Kind: read-well
- Topic: vocabulary/remove-from-action
- Construct: removing every wording of a verb
- Found by: writer
- Final form: e053-snow-school.story:349
```chord
remove from action attacking
  attack the target
  kill the target
  fight the target
  slay the target
```

### F34 — Only the first thing has its article
- Kind: platform-defect
- Topic: world/creating-things
- Construct: the inventory line
- Found by: writer
- Known: K10
- First attempt:
```chord
create the coal scuttle
  a thing, singular
```
- Final form: e053-snow-school.story:588
```chord
create the coal scuttle aka scuttle, bucket
  a thing, singular, coal-bucket, teachers-own
```

### F35 — He owns up, and then denies it
- Kind: cannot-be-said
- Topic: characters-and-conversation/goals
- Construct: change as a step of a goal
- Found by: reader
- Wanted: Mr. Pruitt owns up and gives you the trunk key. From then on he has owned up.
- First attempt:
```chord
    say pruitt-owns-up to the player
    give the trunk key to the player
    change Walter Pruitt to confessed
    act pruitt-lighter
```
- What happened: The attempt is the reader's, in a scratch copy: `error [parse.goal-step] Unrecognized goal line: `change Walter Pruitt to confessed` — expected `active when`, seek, acquire, wait for, move to, act, say, give, drop, or an action's own words`. The finished story declares the state `confessed` and has a reply for it, and nothing in the story ever changes him to it. Scratch copy, three turns after he has said "I put it in my trunk to light a fire with" and handed over the key: ASK PRUITT ABOUT OIL prints "Oil?" says Mr. Pruitt, and drops his hat. "I couldn't say, ma'am." No warning says that the state is never reached. The guide's page on goals shows a person with `states: denying, confessed` and a goal, and does not show how the goal gets him from one to the other.
- Final form: e053-snow-school.story:875
```chord
  goal own-up, high
    active when Walter Pruitt is fed
    wait for Walter Pruitt's weight is at least 3
    say pruitt-owns-up to the player
    give the trunk key to the player
    act pruitt-lighter
  end goal
```
- Cost: The reply `pruitt-after` can never be heard, and he goes back on his confession if he is asked. A condition such as `the player has the trunk key` on the two topic lines would stand in for the state.
- Changed the puzzle: no

### F36 — A brick can be heard in a box
- Kind: platform-defect
- Topic: world/kinds-traits-and-settings
- Construct: listening to a closed container
- Found by: reader
- Wanted: LISTEN TO HAMPER tells you that something alive is in it.
- First attempt:
```chord
create the kitten aka cat
  a thing, singular, loud
  in the dinner hamper
```
- What happened: "You hear faint sounds from inside the dinner hamper." Scratch copy with `loud` taken off the kitten: the same words. Scratch story, a closed box with a brick in it: LISTEN says "You hear nothing out of the ordinary." and LISTEN TO FULL BOX says "You hear faint sounds from inside the full box." An empty box "isn't making any sound." So the line means only that the box is not empty. It is the opposite of the fault in F18, where SMELL HAMPER misses what is there. Only LISTEN alone, without a noun, depends on `loud`.
- Final form: e053-snow-school.story:985
```chord
create the dinner hamper aka hamper, basket, lid
  a container, singular, openable, starts closed
  in the Cloakroom
```
- Cost: Listening to any shut container gives away that something is in it. The play script's line for LISTEN TO HAMPER passes with or without the kitten being loud.
- Changed the puzzle: no

### F37 — The small ones are told that the chest is closed
- Kind: platform-defect
- Topic: behavior/the-statements
- Construct: a refused act by another person
- Found by: reader
- Wanted: The small ones open and shut the toy chest now and then, and it can be heard next door.
- First attempt:
```chord
  on every turn while one chance in 5
    the small ones close the toy chest
  end on
```
- What happened: The attempt is the story's own. When the dice choose a lid that is shut already, the player standing in the Little Room reads the refusal meant for a player. TAKE TOY CHEST prints "The toy chest is fixed in place." and then "The toy chest is already closed." Scratch copy, WAIT in the Little Room, twice running: "The toy chest is already closed." Nothing says who tried. When the act succeeds the line does name them: "The small ones close the toy chest."
- Final form: e053-snow-school.story:73
```chord
  on every turn while one chance in 5
    the small ones close the toy chest
  end on
```
- Cost: An answer to a command nobody typed. Adding `the toy chest is open` to the condition would avoid it here.
- Changed the puzzle: no

### F38 — Any other way is the open field
- Kind: said-awkwardly
- Topic: world/exits-and-blocked-exits
- Construct: one destination for every other direction
- Found by: reader
- Wanted: If you walk any other way than along the rail you are in the open field.
- First attempt:
```chord
  any other way to the Open Field, one-way
```
- What happened: The line is what the intent suggests, tried by the reader in a scratch copy: `error [analysis.trait-not-declared] Trait `any other way to the open field` is not declared`. The guide's page on exits has no form for the directions that are left over.
- Final form: e053-snow-school.story:1168
```chord
  exits, one-way: north to the Open Field, south to the Open Field, west to the Open Field, northwest to the Open Field, southeast to the Open Field, northeast to the Open Field
```
- Cost: `to the Open Field` is written 40 times, 30 of them on five rooms along the fence. Each list must leave out just the ways the fence goes, and one missed direction would be a wall in the middle of a blizzard. The Woodshed has no list, so there the other ways are refused and do not lead into the white. The Open Field needs the same list of eight to get back.
- Changed the puzzle: no

### F39 — Where she had got to
- Kind: cannot-be-said
- Topic: characters-and-conversation/conversation-threads
- Construct: which beat a conversation has reached
- Found by: reader
- Wanted: Rebecca tells the snow of 1899 in pieces and picks it up again where she stopped.
- First attempt:
```chord
  on resuming:
    phrase rebecca-takes-up
```
- What happened: The attempt is the story's own. Scratch copy: after the wash line and then the lamp in the window, GOODBYE, then ASK REBECCA ABOUT GRANDMOTHER prints "I had got to the wash line," says Rebecca. Then comes the bell. The conversation goes on from the right place, and she names the wrong one. The guide gives `is concluded` and nothing that says which beat was last told.
- Final form: e053-snow-school.story:721
```chord
  on resuming:
    phrase rebecca-takes-up
```
- Cost: The line is true after the first piece only. To say it right would take a state changed in every beat, or a line that names no place.
- Changed the puzzle: no

### F40 — The first time, and every other time
- Kind: said-awkwardly
- Topic: behavior/the-when-suffix
- Construct: one condition over several statements
- Found by: reader
- Wanted: The first time Benuel comes home he brings the stranger, the wind and the dark. After that he only creeps in.
- First attempt:
```chord
  when homing expires while Walter Pruitt is stranded
    phrase two-come-in when the player is in the Schoolhouse
    change the lamp to unlit
    change Walter Pruitt to indoors
  end when
  when homing expires while Walter Pruitt is not stranded
    phrase benuel-comes-in when the player is in the Schoolhouse
  end when
```
- What happened: The attempt is the reader's, shortened, from a scratch copy. It compiles, and then both clauses run on the one turn: the stranger comes in, the lamp blows out, and "Benuel creeps back into the schoolroom, red to the ears." is printed as well. The second `while` is read after the first clause has changed him to `indoors`. With the two clauses the other way about, every turn of the play script prints what it did before. The same split of `when flight expires` works in the order tried. The guide says that every form of clause takes a `while`, on its page about `while`; the page on timers does not show one.
- Final form: e053-snow-school.story:46
```chord
  when homing expires
    phrase two-come-in when Walter Pruitt is stranded and the player is in the Schoolhouse
    phrase door-far-off when Walter Pruitt is stranded and the player is not in the Schoolhouse
    change the front door to closed
    phrase benuel-comes-in when Walter Pruitt is not stranded and the player is in the Schoolhouse
    change the lamp to unlit when Walter Pruitt is stranded
    move the matches to the Schoolroom when Walter Pruitt is stranded
    move Walter Pruitt to the Schoolroom when Walter Pruitt is stranded
    change Walter Pruitt to indoors when Walter Pruitt is stranded
```
- Cost: Sixteen lines, in the two timer clauses and on the stove, end in Mr. Pruitt being stranded or not, though the scenes are about Benuel. In both forms the line that changes him has to be in the right place, and nothing says so.
- Changed the puzzle: no

### F41 — Never lies, never abandons
- Kind: said-awkwardly
- Topic: characters-and-conversation/principles
- Construct: a principle and the refusal it should give
- Found by: reader
- Wanted: Esther will not leave the school while a child is unaccounted for, and she will not tell the little ones that all is well when it is not. If you ask her to do either she says no, and why.
- First attempt:
```chord
create Esther
  a person, proper, scholar, loyal, lamp-eyed
  never abandons
  never lies
```
- What happened: Scratch copy with `loyal`, `never abandons` and `never lies` taken out: every line the play script prints is the same. The refusals are four topic lines about `strayed`, and they would work for a person who lies. Nothing ties what the player asks for to the principle against it. ESTHER, GO SOUTH is "I don't understand that."
- Final form: e053-snow-school.story:684
```chord
    phrase esther-wont-go when any strayed
    phrase esther-would-go when not any strayed
```
- Cost: The two lines that say what kind of person she is do nothing in this story, and the reader of the code will think that they do.
- Changed the puzzle: no

### F42 — Rebecca waits for you to be done
- Kind: said-awkwardly
- Topic: characters-and-conversation/conversation-threads
- Construct: asking one person while talking to another
- Found by: reader
- Known: K45
- First attempt:
```chord
  about "big snow", "grandmother", "her grandmother", "snow", "blizzard", "1899", "story"
```
- Final form: e053-snow-school.story:705
```chord
  on the player asking
    phrase rebecca-waits
  end on
```

### F43 — Nobody is seen to leave
- Kind: said-awkwardly
- Topic: characters-and-conversation/goals
- Construct: a person who comes and goes
- Found by: reader
- Known: K18
- First attempt:
```chord
    move to the Cloakroom
```
- Final form: e053-snow-school.story:191
```chord
  phrase count-esther-out when Esther is in the Cloakroom
```

### F44 — The second time you speak to Mr. Pruitt
- Kind: wrong-silently
- Topic: characters-and-conversation/greetings
- Construct: on return in a greeting
- Found by: reader
- Known: K21
- First attempt:
```chord
  on return:
    phrase pruitt-nods
```
- Final form: e053-snow-school.story:893
```chord
  on return:
    phrase pruitt-nods
```

## Where the story and the intent differ by my own choice

- Mr. Pruitt does not walk to the porch to hear his radio. One reply tells it.
- The small ones are heard singing, crying and opening the toy chest. They do not recite or whisper.
- The first time the shutter bangs Benuel runs even if he already has the kitten, because the stranger must come in behind him.
- His flight ends out of doors the first time by the story's choice. Only the rooms on the way are chosen at random. Later flights are random throughout.
- The lamp and the fire give their warnings only where they can be seen or, for the fire, anywhere.
