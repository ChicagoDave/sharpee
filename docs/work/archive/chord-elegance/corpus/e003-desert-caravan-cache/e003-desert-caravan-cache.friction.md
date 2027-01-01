# Friction log: The Well of Nine Camels

About a dozen of the first attempts (weights, the repeating day, following, thirst, the Stone Sea, the memory of a verse, the face-act, the ration, the way out of camp, the changing goal, the halting guide) were written down before the first compile, after reading the guide. The rest are the lines I wrote in the story and then had to change; they were logged afterwards, and some are cut down to the lines that matter. Two were never compiled: the timer in F10, and the mood in F31, where I went straight to the way round for K2. In F14 the words `when asked to go on` are what I would have liked to write; I did not compile them, and the thread I did compile had a plain `beat:` there. Outputs marked "scratch story" come from small stories under `/tmp/elegance/e003-desert-caravan-cache/`; the rest come from this story as it was being built.

### F1 — Adding up the weights on a camel
- Kind: said-awkwardly
- Topic: world/scores-live-on-owners
- Construct: raise a counter by another thing's number
- Found by: writer
- Wanted: Each load has a weight, and a camel's burden is the sum of the weights on it.
- First attempt:
```chord
define trait cargo
  data
    weight: number

  after the player putting
    raise the camel's burden by its weight
  end after
end trait

create the grain sacks
  a thing, plural, cargo with weight 4
```
- What happened: `error [parse.counter-amount] Expected a non-negative number after `by`.` (scratch story). `raise` takes a written number only, `holds` counts things and not weight, and nothing sums what a supporter holds. So a number kept on a thing can be declared and never used in arithmetic. A named second noun does not help either, because each load has to be matched with each camel by hand.
- Final form: e003-desert-caravan-cache.story:72
```chord
  set the grey camel's burden to 0
  raise the grey camel's burden by 5 when the waterskins is in the grey camel
  raise the grey camel's burden by 5 when the sleeping tent is in the grey camel
  raise the grey camel's burden by 5 when the bales of cloth is in the grey camel
  raise the grey camel's burden by 4 when the grain sacks is in the grey camel
  raise the grey camel's burden by 2 when the digging tools is in the grey camel
  raise the grey camel's burden by 2 when the date baskets is in the grey camel
```
- Cost: twenty-one lines, three sets of the same seven, one set for each camel, run every turn in the Camel Ground; a weight written once in the code and once in the prose tag; and nine more clauses in the conditions for "the water is on some camel"
- Changed the puzzle: no

### F2 — The waterskins are in, or is in
- Kind: diagnostic-misled
- Topic: behavior/conditions
- Construct: plural thing with `are` in a condition
- Found by: writer
- Wanted: A plural thing takes a plural verb.
- First attempt:
```chord
    raise the grey camel's burden by 5 when the waterskins are in the grey camel
```
- What happened: `error [analysis.unknown-condition] `are` is not a declared condition or story state.` Thirteen of them. The thing is declared `plural`, so "the waterskins is in" is bad English that the language insists on, and the message does not say that `is` is the word wanted.
- Final form: e003-desert-caravan-cache.story:106
```chord
  define condition water-loaded: the waterskins is in the grey camel or the waterskins is in the tall camel or the waterskins is in the black camel
```
- Cost: every condition on a plural thing reads wrong
- Changed the puzzle: no

### F3 — A caravan that follows on the road and not down shafts
- Kind: said-awkwardly
- Topic: world/people
- Construct: `follower` with a `while`
- Found by: writer
- Wanted: All four people come along on the road, and wait above when the clerk climbs down a shaft.
- First attempt:
```chord
create Tariq
  a person, proper, follower while travelling
```
- What happened: `error [analysis.conditional-composition-unsupported] Conditional composition isn't supported for `follower` — move the condition inside the trait (`on the player <action>` clauses can test it) or split the behavior.` The advice cannot be taken, because `follower` is the platform's trait and has no inside to move it to. Unconditional `follower` went down the pit too (scratch story), and prints a "Tariq follows you." line for each follower.
- Final form: e003-desert-caravan-cache.story:21
```chord
  on every turn while caravan-walks and Tariq is not here
    move Tariq here
    move Zaynab here
    move Yusuf here
    move the factor here
    move the grey camel here
    move the tall camel here
    move the black camel here
    phrase caravan-comes-up
  end on
```
- Cost: one clause that moves seven things by name, keyed on Tariq being absent
- Changed the puzzle: no

### F4 — One rule for every wrong turning
- Kind: wrong-silently
- Topic: vocabulary/define-trait
- Construct: `after the player entering` in a trait on a room
- Found by: writer
- Wanted: Any wrong place costs the caravan half a day of water, and says so.
- First attempt:
```chord
define trait astray
  after the player entering
    lower measures by 8
    phrase half-a-day-lost
  end after
end trait

create the Stone Sea
  a room, astray
```
- What happened: It compiled, and walking into the room did nothing. In a scratch story with two rooms, one with the trait and one with the same clause in its own block, `south` printed only "Road / A road." and `east` printed "Field / A field. / Room spoke." The smallest change that shows the cause is moving the clause from the trait to the room.
- Final form: e003-desert-caravan-cache.story:635
```chord
  create the Stone Sea
    a room
    in the Desert
    north to the Stone Sea, one-way
    west to the Stone Sea, one-way
    south to the Stone Sea, one-way

    Grey stones, and more grey stones. Only the caravan's own tracks, going back east, are any different from the rest.

    after the player entering
      lower measures by 8
      phrase half-a-day-lost
```
- Cost: the same four lines copied onto four rooms
- Changed the puzzle: no

### F5 — A second word of greeting
- Kind: wrong-silently
- Topic: characters-and-conversation/greetings
- Construct: `asked again` in greetings
- Found by: writer
- Wanted: The first time you talk to someone they introduce themselves; after that they give you a nod.
- First attempt:
```chord
define greetings for Tariq
  first time: phrase tariq-hello
  asked again: phrase tariq-nods
end greetings
```
- What happened: My very first line was `otherwise:`, which is refused with a list of rows. From that list I took `asked again:`, and it never ran: talking to the factor twice gave "Three days," and then "The factor doesn't respond." `on return:` runs only after the player has left the room and come back (scratch story: "Return."). No row covers talking to someone a second time while you stand there. In the same scratch story, asking about a topic first made even `first time` give "Tariq doesn't respond."
- Final form: e003-desert-caravan-cache.story:440
```chord
  define greetings for Tariq
    first time: phrase tariq-hello
    on return: phrase tariq-nods
  end greetings
```
- Cost: talking to a person twice in a row still says they do not respond
- Changed the puzzle: no

### F6 — Which way, depending on where we stand
- Kind: wrong-silently
- Topic: flow/select-on-a-value
- Construct: `select on` a location with a room name on the arm
- Found by: writer
- Wanted: Tariq gives a different direction at each marker.
- First attempt:
```chord
  about "the way":
    select on the player's location
      when the Gravel Plain
        phrase way-east
      when the Two Sisters
        phrase way-south
    end select
```
- What happened: It compiled, and no arm ever ran. With nothing else in the row, Tariq answered "I don't know anything about that." In a scratch story a `phrase` line below the `select` did print, so the row ran and the arms did not match. The guide says the value may be any value expression; the EBNF says an arm is one word. The compiler accepts three.
- Final form: e003-desert-caravan-cache.story:454
```chord
  phrase way-east when not the factor is grumbling and Tariq is holding and the player is in the Gravel Plain
  phrase way-south when not the factor is grumbling and Tariq is holding and not the player is in the Gravel Plain and the player is in the Two Sisters
  phrase way-river when not the factor is grumbling and Tariq is holding and not the player is in the Gravel Plain and not the player is in the Two Sisters and the player is in the Old Woman Tree
  phrase way-plain when not the factor is grumbling and Tariq is holding and not the player is in the Gravel Plain and not the player is in the Two Sisters and not the player is in the Old Woman Tree
```
- Cost: see the next entry
- Changed the puzzle: no

### F7 — Two places at once
- Kind: said-awkwardly
- Topic: behavior/topic-tables
- Construct: topic lines for different rooms
- Found by: writer
- Wanted: One line for each marker, each with `the player is in <room>`.
- First attempt:
```chord
    phrase way-east when tariq-can-say and the player is in the Gravel Plain
    phrase way-south when tariq-can-say and the player is in the Two Sisters
    phrase way-river when tariq-can-say and the player is in the Old Woman Tree
```
- What happened: Twenty lines like `error [analysis.phrase-overlap] `tariq-says-east` (line 422) and `tariq-says-south` can both match the same state — response conditions must be provably exclusive.` The player cannot be in two rooms, and the check does not know it. It is like K16, but about places. It also does not look inside a named condition: `tariq-can-say`, which holds `not the factor is grumbling`, was reported as overlapping a line for `the factor is grumbling`, so the condition had to be spelled out on each line. Setting gated phrases into one phrase with markers was refused too, with `analysis.phrase-in-phrase`.
- Final form: e003-desert-caravan-cache.story:454
```chord
  phrase way-east when not the factor is grumbling and Tariq is holding and the player is in the Gravel Plain
  phrase way-south when not the factor is grumbling and Tariq is holding and not the player is in the Gravel Plain and the player is in the Two Sisters
  phrase way-river when not the factor is grumbling and Tariq is holding and not the player is in the Gravel Plain and not the player is in the Two Sisters and the player is in the Old Woman Tree
  phrase way-plain when not the factor is grumbling and Tariq is holding and not the player is in the Gravel Plain and not the player is in the Two Sisters and not the player is in the Old Woman Tree
```
- Cost: each line repeats the `not` of every line above it; the fourth has five clauses
- Changed the puzzle: no

### F8 — Thirst from the hunger meter
- Kind: wrong-silently
- Topic: flow/hunger
- Construct: `nutrition` on an edible or drinkable thing
- Found by: writer
- Wanted: Thirst climbs each turn and a bowl of water puts it back to nothing.
- First attempt:
```chord
  use hunger
    grows 1 each turn
    dry at 12 says mouth-dry
    fatal at 40

create the bowl
  a thing, singular, drinkable with nutrition 40
```
- What happened: In a scratch story with bands at 4 and 14 the meter climbed, and eating did not lower it: with `edible with nutrition 40` I ate at turn 7, which should have put it back to 0, and the band at 14 still announced itself on turn 15. `edible with sweetness 40` compiles just as cleanly, so a setting with an unknown name is taken without a word, and the guide's page has no example of the line that gives a food its `nutrition`. `lower hunger by 40` is `error [analysis.unknown-counter] `hunger` is not a declared counter.` With `fatal`, the player would have died whatever they ate.
- Final form: e003-desert-caravan-cache.story:38
```chord
    raise thirst by 1
    phrase thirst-dry when thirst is 14
    phrase thirst-bad when thirst is 24
    phrase thirst-worst when thirst is 32
    kill the player thirst-kills when thirst is at least 40
  end on
```
- Cost: the meter written by hand: a counter, a clause and three warnings
- Changed the puzzle: no

### F9 — The day comes round again
- Kind: wrong-silently
- Topic: flow/sequences
- Construct: a sequence that repeats
- Found by: writer
- Wanted: The watches of the day follow one another for ever.
- First attempt:
```chord
define sequence the day, repeating
  at turn 8
    change the sun to climbing
  8 turns later
    change the sun to overhead
end sequence
```
- What happened: It is gate-clean, and it runs once. In a scratch story with steps at turn 2 and 2 turns later, dawn and dusk each printed one time in eight turns. The words `, repeating` seem to be taken as part of the sequence's name; no message says they mean nothing.
- Final form: e003-desert-caravan-cache.story:46
```chord
    raise the sun's hour by 1
  end on

  on every turn while the sun's hour is at least 5
    set the sun's hour to 0
    change the ration to owed
    select on the sun's state
      when rising
        change the sun to climbing
        phrase watch-morning
      when climbing
        change the sun to overhead
        phrase watch-noon
      when overhead
        change the sun to sinking
        phrase watch-evening
      when sinking
        change the sun to hidden
        phrase watch-night
      when hidden
        change the sun to rising
        phrase watch-dawn
    end select
  end on

  on every turn while the player is in the Camel Ground
```
- Cost: a counter that is set back to 0, and a `select` that names the next watch in each arm
- Changed the puzzle: no

### F10 — A timer that names every turn
- Kind: said-awkwardly
- Topic: flow/timers
- Construct: a timer longer than a few turns
- Found by: writer
- Wanted: The factor gives you sixteen turns, and warns you with six to go.
- First attempt:
```chord
define timer patience for the factor
  sixteen turns
  at 6 left
    The factor has begun to walk beside the lead camel.
end timer
```
- What happened: I did not compile it, because the guide rules it out: "You never write a number: you name the turns". Sixteen turns would be sixteen names, fifteen of them meaning nothing. Nor can a running timer be made longer, which the bowl given to a camel does.
- Final form: e003-desert-caravan-cache.story:591
```chord
  on every turn while seeking and (the factor is grumbling or the factor is dug-in)
    lower the factor's patience by 1
    phrase factor-looks-north when the factor's patience is 6
    lose turned-back when the factor's patience is at most 0
  end on
```
- Cost: a counter and a clause; the word `timer` is nowhere in a story full of time limits
- Changed the puzzle: no

### F11 — A goal that changes something
- Kind: said-awkwardly
- Topic: characters-and-conversation/goals
- Construct: `change` as a step of a goal
- Found by: writer
- Wanted: The factor walks to Zaynab, complains, and is from then on a man who is grumbling.
- First attempt:
```chord
  goal turn-us-back, high
    active when water-half-gone
    seek Zaynab
    say factor-complains
    change the factor to grumbling
  end goal
```
- What happened: `error [parse.goal-step] Unrecognized goal line: `change the story to early` — expected `active when`, seek, acquire, wait for, move to, act, say, give, drop, or an action's own words` (scratch story). A goal can say and do, and cannot record that it has.
- Final form: e003-desert-caravan-cache.story:485
```chord
  after hearing factor-complains
    change the factor to grumbling
  end after
```
- Cost: the factor's change of state is written in Zaynab's block, because she is the one who hears him; a reader looking at the factor will not find it
- Changed the puzzle: no

### F12 — The answer comes before the complaint
- Kind: platform-defect
- Topic: world/sound-music-and-images
- Construct: `after hearing <phrase-key>` with a `phrase` in it
- Found by: writer
- Wanted: The factor complains, and Zaynab answers him.
- First attempt:
```chord
  after hearing factor-complains
    change the factor to grumbling
    phrase zaynab-answers-the-factor
  end after
```
- What happened: The reply printed above the line it replies to: first '"Half is what you have when you ... in the middle," says Zaynab, and ties off the skin.', and under it '"Half of it is gone," says the factor to Zaynab, and everybody hears.' The guide says the clause runs "in the same turn" and does not say the words come first.
- Final form: e003-desert-caravan-cache.story:1196
```chord
  factor-complains:
    "Half of it is gone," says the factor to Zaynab, and everybody hears. "Half! A sane man turns round at half. I say we turn, while we can still turn."

    "Half is what you have when you are in the middle," says Zaynab, and ties off the skin.
```
- Cost: both speakers are in one phrase, and the clause only changes a state
- Changed the puzzle: no

### F13 — A reply that arrives turns late
- Kind: wrong-silently
- Topic: characters-and-conversation/goals
- Construct: a goal waiting on a conversation between two others
- Found by: writer
- Wanted: Zaynab answers the factor on her next turn.
- First attempt:
```chord
  goal answer-the-factor, high
    active when the factor is grumbling
    say zaynab-answers-the-factor to the factor
  end goal
```
- What happened: Her line printed five turns after his in one branch and seven in two others, once after the player had already won him over. The factor's `say ... to Zaynab` looks to open a conversation that has to lapse before her goal can move ("A conversation in progress suspends pursuit"). Nothing on the page says that one character's single line holds another's for that long.
- Final form: e003-desert-caravan-cache.story:585
```chord
  goal turn-us-back, high
    active when water-half-gone and the factor is biding
    seek Zaynab
    say factor-complains to Zaynab
  end goal
```
- Cost: the goal was taken out; see the entry above
- Changed the puzzle: no

### F14 — A singer who stops until he is asked
- Kind: cannot-be-said
- Topic: characters-and-conversation/continuation-prompts
- Construct: a thread that waits for "go on"
- Found by: writer
- Wanted: Yusuf sings one verse and stops. He sings the next only when you say "go on".
- First attempt:
```chord
define conversation the-road-song for Old Yusuf
  beat:
    phrase verse-two
  beat, when asked to go on:
    phrase verse-three
```
- What happened: A thread moves on by itself. After `go on` gave the second verse, the third came at the end of a later turn, while the player was asking Tariq the way. There is no word for a beat that only a prompt may bring. The gate by place does work. While a beat is gated, though, "go on" answers "Talk to whom?" with Yusuf in front of you, and the person cannot be given a line for it.
- Final form: e003-desert-caravan-cache.story:537
```chord
  beat, when the player has seen the Two Sisters:
    phrase verse-two
  beat, when the player has seen the Two Sisters:
    phrase verse-three
  beat, when the player has seen the Old Woman Tree:
    phrase verse-four
  on parting:
    phrase song-parts
```
- Cost: the third verse sometimes sings itself; Yusuf's own answer to an early "go on" is lost
- Changed the puzzle: yes

### F15 — What Tariq is told runs out of him
- Kind: cannot-be-said
- Topic: characters-and-conversation/memory
- Construct: a fading memory of something told
- Found by: writer
- Wanted: Tariq holds a verse for a dozen turns after you tell it to him, and then it is gone.
- First attempt:
```chord
create Tariq
  a person, proper
  remembers for 12 turns

define topics for Tariq
  about "the verse":
    make Tariq remember the verse
```
- What happened: `error [analysis.unknown-entity] No entity named `verse`.` (scratch story). Memory is of things, people and rooms; what is told is `know`, and knowledge never fades. Using a marker room to stand for the verse would not help, since the guide says "A memory you gave him ... never fades".
- Final form: e003-desert-caravan-cache.story:412
```chord
  on every turn while Tariq is holding
    lower Tariq's hold by 1
    phrase tariq-forgets when Tariq's hold is 0
    change Tariq to guessing when Tariq's hold is 0
  end on
```
- Cost: two states and a counter that do by hand what `remembers for` does for things
- Changed the puzzle: no

### F16 — One bowl in each watch
- Kind: said-awkwardly
- Topic: characters-and-conversation/principles
- Construct: a principle of the author's own
- Found by: writer
- Wanted: Zaynab never gives a second bowl in one watch, whoever asks and however they ask.
- First attempt:
```chord
create Zaynab
  never gives a second cup in one watch
```
- What happened: `error [analysis.unknown-act-category] `gives a second cup` is not an act category — the vocabulary: betrays a confidence, lies, harms, steals, breaks a promise, abandons, trespasses — did you mean `lies`?` (scratch story). The `never lies` and `never breaks a promise` lines I kept show nothing in play. The rule that is her whole character is a `refuse when` on one verb.
- Final form: e003-desert-caravan-cache.story:477
```chord
  refuse when the ration is poured: zaynab-no-second
```
- Cost: an off-stage thing called `the ration`, which exists only to remember that she has poured, because her own state list is in use for her temper
- Changed the puzzle: no

### F17 — Shaming the factor
- Kind: cannot-be-said
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: writing a face-act
- Found by: writer
- Wanted: Shamed in front of the others, the factor loses face, and that is why he digs in.
- First attempt:
```chord
  on the player shaming
    the factor accepts insult
  end on
```
- What happened: `error [parse.unknown-statement] Unknown statement `Tariq` in `after` block.` (scratch story). The page lists `backs down`, `accepts insult` and the rest and says they "are observable events rather than declarations", and gives no line that makes one happen or that hears one.
- Final form: e003-desert-caravan-cache.story:155
```chord
  phrase factor-shamed when not the factor is persuaded
  phrase factor-shamed-late when the factor is persuaded
  change the factor to dug-in when not the factor is persuaded
```
- Cost: a plain state; who was there to see it plays no part
- Changed the puzzle: no

### F18 — Gloom only while he grumbles
- Kind: said-awkwardly
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: an influence with a condition
- Found by: writer
- Wanted: While the factor complains, his gloom takes away Tariq's nerve.
- First attempt:
```chord
  influence gloom, passive, room while the factor is grumbling
    makes mood nervous
  end influence
```
- What happened: `error [parse.influence-header] Unexpected trailing text in the `influence` header: `while`.` (scratch story). Without a condition it is on from the first turn, and it printed its line each time the player came into the room.
- Final form: e003-desert-caravan-cache.story:452
```chord
  phrase tariq-silenced when the factor is grumbling
  phrase tariq-guesses when not the factor is grumbling and Tariq is guessing
```
- Cost: no influence at all: Tariq's topic row reads the factor's state
- Changed the puzzle: no

### F19 — Walking in the Stone Sea
- Kind: cannot-be-said
- Topic: world/expanses
- Construct: an expanse crossed on foot
- Found by: writer
- Wanted: The Stone Sea is wide, and you can walk in it for a long time.
- First attempt:
```chord
create the Stone Sea
  an expanse
  size: 20 by 20
```
- What happened: On foot in an expanse, `west` and `east` both say "You can't go that way." (scratch story). Only a vehicle moves in one.
- Final form: e003-desert-caravan-cache.story:635
```chord
  create the Stone Sea
    a room
    in the Desert
    north to the Stone Sea, one-way
    west to the Stone Sea, one-way
    south to the Stone Sea, one-way
```
- Cost: a room whose exits lead back to itself
- Changed the puzzle: yes

### F20 — South is off the map
- Kind: wrong-silently
- Topic: world/expanses
- Construct: which way the second coordinate runs
- Found by: writer
- Wanted: The Two Sisters stand on the north shore of the pan and the tree on the south.
- First attempt:
```chord
  size: 8 by 4
  landmarks
    the Two Sisters: 5, 0
    the Old Woman Tree: 1, 3
```
- What happened: Steering south from the Two Sisters stopped at once: "A low shore of gravel stands across the way." The second number grows to the north. The page does not say so.
- Final form: e003-desert-caravan-cache.story:708
```chord
  the Two Sisters: 5, 3
  the Old Woman Tree: 1, 0
  the Soft Crust: 7, 0
```
- Cost: one lost play-through
- Changed the puzzle: no

### F21 — Company on the white pan
- Kind: platform-defect
- Topic: world/expanses
- Construct: people and things moved into an expanse with the player
- Found by: writer
- Wanted: The whole caravan crosses the pan with you, and Yusuf sings the third verse out on it.
- First attempt:
```chord
  on every turn while the player is in the White Pan
    move Yusuf here
    move the tall camel here
  end on
```
- What happened: `look` listed everyone ("You can see Tariq, Zaynab, Old Yusuf, a factor, and a riding camel here."), and `ask tariq about the way` answered "Tariq is too far away." The three camels were lost with everything on them: "The grey camel drifts away. The tall camel drifts away. The black camel drifts away." The story could no longer be finished, and the compiler had said nothing.
- Final form: e003-desert-caravan-cache.story:104
```chord
  define condition caravan-walks: seeking and the player is in the Desert
```
- Cost: the caravan goes round by the shore and you cross alone; the third verse is sung at the Two Sisters, before it is needed
- Changed the puzzle: yes

### F22 — Nothing to look at on the pan
- Kind: cannot-be-said
- Topic: world/expanses
- Construct: scenery in an expanse
- Found by: writer
- Wanted: The glare, the salt and the sun can be examined on the pan.
- First attempt:
```chord
create the white glare aka glare, sun, sky, salt
  a thing, singular, scenery
  in the White Pan
```
- What happened: `error [analysis.expanse-not-open-vehicle] Only a `movement: open` vehicle or a thing that `floats` may be in an expanse — `white glare` is neither.` So `x sun` on the pan says "You can't see any such thing.", and the salt its own description names is not there to look at.
- Final form: e003-desert-caravan-cache.story:705
```chord
  Salt crust, white and flat, too bright to look at for long. The loaded camels cannot come this way: the caravan has gone round by the shore, and you are alone on it.
```
- Cost: nouns in the prose that nobody can examine
- Changed the puzzle: no

### F23 — Arriving without seeing where
- Kind: platform-defect
- Topic: world/expanses
- Construct: a vehicle reaching a landmark
- Found by: writer
- Wanted: When the camel comes to the tree, you see the tree.
- First attempt:
```chord
create the Old Woman Tree
  a room
  seen from afar: one bent tree on the shore
```
- What happened: The game says "The riding camel arrives at the Old Woman Tree." and gives no description of the room; the player has to type `look`. When they do, the last line is "On the riding camel you see Idris.", and Idris is the player. `out` answers "You can't steer the riding camel that way.", and `mount`, `ride` and `dismount` were unknown verbs until I added them to `entering` and `exiting`.
- Final form: e003-desert-caravan-cache.story:763
```chord
  phrase tree-reached
```
- Cost: a phrase that repeats the exits, printed once on arrival
- Changed the puzzle: no

### F24 — One sun over camp and road
- Kind: said-awkwardly
- Topic: world/regions
- Construct: a backdrop placed in a region and a second place
- Found by: writer
- Wanted: The sun is overhead in the camp and all along the road.
- First attempt:
```chord
create the sun
  a thing, singular, scenery
  in the Camp and the Open Road
```
- What happened: `error [analysis.backdrop-not-room] `Camp` is not a room — a backdrop's list names the rooms it is present in.` One region is allowed, or a list of rooms, and not two regions; a room can be in one region only.
- Final form: e003-desert-caravan-cache.story:209
```chord
  create the Desert
    a region
```
- Cost: the camp and the road are one region, so "on the road" has to be a story state
- Changed the puzzle: no

### F25 — A bowl that is there the second time
- Kind: wrong-silently
- Topic: world/kinds-traits-and-settings
- Construct: a drinkable vessel that is filled again
- Found by: writer
- Wanted: Zaynab fills the same bowl in each watch.
- First attempt:
```chord
create the wooden bowl
  a thing, singular, drinkable
  states, reversible: empty, full

  on the player drinking
    the wooden bowl must be full: cup-is-empty
    change the wooden bowl to empty
    phrase bowl-drunk
  end on
```
- What happened: The first drink printed my phrase and took the bowl out of the world. The next time Zaynab poured, the player read "One of the story's rules failed here: Expected an entity, got `wooden-bowl`." Without `drinkable` the clause never runs: "That's not something you can drink."
- Final form: e003-desert-caravan-cache.story:508
```chord
  servings 99
```
- Cost: a bowl of ninety-nine sips, a number that stands for "always"
- Changed the puzzle: no

### F26 — Rings on the lid of a box
- Kind: wrong-silently
- Topic: world/kinds-traits-and-settings
- Construct: `attached to` a thing that is carried about
- Found by: writer
- Wanted: Three rings are fixed to the lid of the box and go wherever it goes.
- First attempt:
```chord
create the outer ring
  a thing, singular, scenery, settable, attached to the compass box
  states, reversible: noon, morning, evening, star
```
- What happened: It compiled. With the box in hand, `turn outer ring to morning` said "You can't see any such thing." As far as I can tell, `attached to` ties a thing down and does not place it, so with no `in` line the rings were nowhere, and no warning said so. `in` a closed box would have hidden them.
- Final form: e003-desert-caravan-cache.story:812
```chord
  create the outer ring
    a thing, singular, scenery, settable
    in the compass box
    states, reversible: noon, morning, evening, star
```
- Cost: the box is a supporter that opens, with its rings lying on it, and the slip of paper is moved to the player's hand because the box cannot have an inside as well
- Changed the puzzle: no

### F27 — Leaving camp
- Kind: diagnostic-misled
- Topic: behavior/on-and-after
- Construct: `after the player leaving` in a room's block
- Found by: writer
- Wanted: When the player leaves the camp, the story changes.
- First attempt:
```chord
create the Camp
  a room

  after the player leaving
    change the story to travelling
  end after
```
- What happened: The compile tool said "gate-clean", and then the story would not load: "`after the player leaving` — `leaving` is a region crossing reaction, and `Camp` is not a region." (scratch story). The message is a good one. It comes from the wrong place: a story that passes `compose --check` cannot be played.
- Final form: e003-desert-caravan-cache.story:623
```chord
  change the story to seeking
```
- Cost: the change is written on the room arrived at
- Changed the puzzle: no

### F28 — Saying a number
- Kind: diagnostic-misled
- Topic: vocabulary/define-phrases
- Construct: a number passed with `with`
- Found by: writer
- Wanted: Zaynab says how many measures are left.
- First attempt:
```chord
    phrase zaynab-level-calm with left = measures

  zaynab-level-calm:
    "{left} measures," says Zaynab.
```
- What happened: `error [analysis.unbound-marker] `{load}` in phrase `camel-load` is not a declared phrase.` (scratch story). The word is passed on the `with` line, and the guide's own example is `with girth = the pumpkin's tally`. What it wants is `{number:left}`, which the guide shows only among the forms for overriding platform messages.
- Final form: e003-desert-caravan-cache.story:1146
```chord
  "{number:left} measures," says Zaynab. "That is enough, if we are not fools."
```
- Cost: one guess
- Changed the puzzle: no

### F29 — Did you mean the same thing
- Kind: diagnostic-misled
- Topic: world/scores-live-on-owners
- Construct: awarding one thing's score from a trait
- Found by: writer
- Wanted: The factor's score is awarded by the trait that handles thanks.
- First attempt:
```chord
    award won-over
```
- What happened: `error [analysis.unknown-score] `won-over` is not a declared score of this owner or the story — did you mean `won-over`?.` It suggests the very word I wrote. The fault was that the score lived on the factor and the clause in a trait.
- Final form: e003-desert-caravan-cache.story:12
```chord
  score won-over worth 10
```
- Cost: the score is in the story header, away from the factor
- Changed the puzzle: no

### F30 — Night in the open
- Kind: wrong-silently
- Topic: world/per-entity-phrase-overrides
- Construct: `phrase detail` on a region
- Found by: writer
- Wanted: Rooms in the open read a little differently by day and by night.
- First attempt:
```chord
create the Desert
  a region

  phrase detail while the sun is hidden:
    The dark is thick with stars.
```
- What happened: It is gate-clean and prints nothing: in a scratch story the room in the region read "Camp / A camp." with the condition true. What works is a gated phrase set into each room by a marker. Only night got one: five watches would be five phrases and five markers in every room.
- Final form: e003-desert-caravan-cache.story:115
```chord
  define phrase night-sky while the sun is hidden
    The dark is thick with stars, and only the one in the north keeps still
  end phrase
```
- Cost: the marker is repeated in five rooms, and dawn, noon and evening show only on the sun and the tallest stone
- Changed the puzzle: no

### F31 — Zaynab's temper
- Kind: said-awkwardly
- Topic: characters-and-conversation/mood
- Construct: `change mood to` as the water falls
- Found by: writer
- Known: K2
- First attempt:
```chord
  on every turn while water-half-gone
    change mood to angry
  end on
```
- Final form: e003-desert-caravan-cache.story:496
```chord
  phrase zaynab-level-calm with left = measures when not water-half-gone
  phrase zaynab-level-short with left = measures when water-half-gone and not water-nearly-gone
  phrase zaynab-level-grim with left = measures when water-half-gone and water-nearly-gone
```

### F32 — Two reasons the camels stay put
- Kind: read-well
- Topic: world/exits-and-blocked-exits
- Construct: two blocked lines on one exit
- Final form: e003-desert-caravan-cache.story:332
```chord
  south to the Gravel Plain, one-way
  south is blocked while overburdened: camel-will-not-rise
  south is blocked while not provisioned: not-without-the-needful
```

### F33 — The compass box
- Kind: read-well
- Topic: behavior/requirements
- Construct: `must be` on three settable rings
- Final form: e003-desert-caravan-cache.story:804
```chord
  the outer ring must be morning: rings-click
  the middle ring must be star: rings-click
  the inner ring must be evening: rings-click
```

### F34 — The shadow of the tallest stone
- Kind: read-well
- Topic: world/per-entity-phrase-overrides
- Construct: `phrase detail while` another thing's state
- Final form: e003-desert-caravan-cache.story:941
```chord
  phrase detail while the sun is climbing:
    Its shadow lies on the western sand, shorter than it was.
  phrase detail while the sun is overhead:
    Its shadow has shrunk to one dark finger, and the tip of it rests on the northern sand.
```

### F35 — A verse for the place where it begins
- Kind: read-well
- Topic: characters-and-conversation/conversation-threads
- Construct: a beat gated on what the player has seen
- Final form: e003-desert-caravan-cache.story:541
```chord
  beat, when the player has seen the Old Woman Tree:
    phrase verse-four
  on parting:
    phrase song-parts
  on resuming:
    phrase song-resumes
```

### F36 — Tariq when he is guessing
- Kind: read-well
- Topic: characters-and-conversation/manner
- Construct: manner on a declared state
- Final form: e003-desert-caravan-cache.story:418
```chord
  define manner for Tariq
    when Tariq is guessing:
      beat "Tariq rubs at his eyes with the end of his veil."
      beat "He turns half round, and back again."
  end manner
```

### F37 — The factor goes to the water keeper
- Kind: read-well
- Topic: characters-and-conversation/goals
- Construct: `active when` a named condition
- Final form: e003-desert-caravan-cache.story:585
```chord
  goal turn-us-back, high
    active when water-half-gone and the factor is biding
    seek Zaynab
    say factor-complains to Zaynab
  end goal
```

### F38 — Singing set apart from speech
- Kind: read-well
- Topic: vocabulary/define-browser-classes
- Construct: a story's own bracket in prose
- Final form: e003-desert-caravan-cache.story:119
```chord
  define browser classes
    verse
  end classes
```


### F39 — One rule for the load of any camel
- Kind: wrong-silently
- Topic: vocabulary/define-trait
- Construct: `set its <counter> to 0` in a trait or an `each` block
- Found by: reader
- Wanted: Each load has a weight, and a camel's burden is the sum of the weights on it, whichever camel it is.
- First attempt:
```chord
define trait pack-camel
  on every turn while the player is in the Camel Ground
    set its burden to 0
    raise its burden by 5 when the waterskins is in it
    raise its burden by 4 when the grain sacks is in it
  end on
```
- What happened: This is the line the intent suggests; the compile log does not show it tried (scratch copy). It is gate-clean, and the clause then does nothing: waterskins on the grey camel drew no bellow, and `south` was refused only for the missing grain. In a small scratch story, a trait clause of `set its burden to 5` and `phrase trait-ticks` printed nothing on any turn; with `raise its burden by 5` in place of the `set`, it printed and the counter rose. `set the match's burden` inside `each` stops the rest of its clause in the same way. `lower its burden by 40` on a counter declared `between 0 and 40` does what `set` should. With that, seven lines in the trait replace the twenty-one, and every turn the play script judges passes but one (the three tests `sharpee test` makes for the clause itself also fail): the bellow comes a turn late, because the story header's clause runs before the trait's. The trait cannot make the comparison itself: `its burden is more than 4` is `error [analysis.unknown-counter] `burden` is not a declared counter — a comparison reads a counter.`, though `raise its burden` is accepted.
- Final form: e003-desert-caravan-cache.story:72
```chord
  set the grey camel's burden to 0
  raise the grey camel's burden by 5 when the waterskins is in the grey camel
```
- Cost: seven lines written three times, once for each camel, beside a `pack-camel` trait that all three already have
- Changed the puzzle: no

### F40 — The water is on some camel
- Kind: two-ways
- Topic: vocabulary/define-condition
- Construct: `any` with an open condition
- Found by: reader
- Wanted: You cannot leave without the water, the grain and the tools on a camel's back.
- First attempt:
```chord
define condition water-loaded: the waterskins are in the grey camel or the waterskins are in the tall camel or the waterskins are in the black camel
```
- What happened: This is the first compile in the log, and only `are` was changed afterwards. A plainer form was there: `define condition water-camel: it is a pack-camel and it holds the waterskins`, and then `any water-camel and any grain-camel and any tools-camel`. In a scratch copy it compiled and played the same. The pages on conditions and on `define condition` show `any` counting tomatoes in a basket, and neither says it is the way to write "on one of the camels".
- Final form: e003-desert-caravan-cache.story:106
```chord
define condition water-loaded: the waterskins is in the grey camel or the waterskins is in the tall camel or the waterskins is in the black camel
define condition grain-loaded: the grain sacks is in the grey camel or the grain sacks is in the tall camel or the grain sacks is in the black camel
define condition tools-loaded: the digging tools is in the grey camel or the digging tools is in the tall camel or the digging tools is in the black camel
```
- Cost: nine clauses where three would do, and a fourth camel would need a change to each line
- Changed the puzzle: no

### F41 — The sun announces its own watches
- Kind: wrong-silently
- Topic: behavior/what-a-clause-can-bind
- Construct: `phrase` in the `on every turn` of scenery placed in a region
- Found by: reader
- Wanted: The five watches come round in order, and each is announced.
- First attempt:
```chord
create the sun aka sky, shadow of the sun
  a thing, singular, scenery
  in the Desert

  on every turn while the sun's hour is at least 6
    set the sun's hour to 0
    select on the sun's state
      when rising
        change the sun to climbing
        phrase watch-morning
```
- What happened: The clause stood in the sun's block for seven compiles, and at the eighth it was moved to the story header. Put back in the sun's block (scratch copy), every test still passes, and not one watch is announced: the state changes and the words are lost. A small scratch story shows the cause. Scenery placed in a region, or in a list of rooms, speaks each turn only in the first of those rooms, though the player can examine it in all of them: "Sky ticks." printed in the Yard and never in the Lane. The page says narration is hidden when its owner is elsewhere, and does not say that scenery present in every room counts as being in one. This is close to K8, but the owner here is a thing and not the region.
- Final form: e003-desert-caravan-cache.story:49
```chord
  on every turn while the sun's hour is at least 5
    set the sun's hour to 0
    change the ration to owed
    select on the sun's state
      when rising
        change the sun to climbing
        phrase watch-morning
```
- Cost: the sun's states and counter are in its own block, and the clauses that move them are 320 lines above it
- Changed the puzzle: no

### F42 — Tariq speaks haltingly
- Kind: wrong-silently
- Topic: characters-and-conversation/manner
- Construct: `voice` in a manner
- Found by: reader
- Wanted: Tariq speaks haltingly when he is guessing, and plainly when he knows.
- First attempt:
```chord
define manner for Tariq
  when Tariq is guessing:
    voice halting
end manner
```
- What happened: The log shows this from the first compile until the fourteenth, where two `beat` lines took its place. With it put back (scratch copy) the story is gate-clean, and every line Tariq says prints exactly as written, with nothing added or changed. The page says a voice "colors the delivery" and does not say that a player reading text sees no difference.
- Final form: e003-desert-caravan-cache.story:418
```chord
define manner for Tariq
  when Tariq is guessing:
    beat "Tariq rubs at his eyes with the end of his veil."
    beat "He turns half round, and back again."
end manner
```
- Cost: he fidgets before any answer while he is guessing; the halting words are typed by hand in one phrase, `tariq-guesses`
- Changed the puzzle: no

### F43 — A trait that only the factor has
- Kind: said-awkwardly
- Topic: vocabulary/define-action
- Construct: `on the player <story verb>` in a thing's own block
- Found by: reader
- Wanted: Counting the slabs ends the story. Thanking or shaming the factor changes him.
- First attempt:
```chord
create the salt slabs
  a thing, plural
  score counted worth 5

  on the player counting
    award counted
    win salt-counted
  end on
```
- What happened: This is the line the intent suggests; the writer went straight to a trait (scratch copy). `error [analysis.story-action-on-clause] `on the player counting` in `salt slabs`'s block would never run: `counting` is this story's own action, and it runs a thing's `after` clauses and the `on` clauses of its traits, never a thing's own `on` clause.` The message is clear. The rule splits the slabs in two: `on the player taking` is in their block and `on the player counting` cannot be. It is also why the factor's score had to leave him (F29).
- Final form: e003-desert-caravan-cache.story:190
```chord
define trait tallied
  on the player counting
    award counted
    win salt-counted
  end on

  score counted worth 5
end trait
```
- Cost: two traits, `tallied` and `proud`, each with one owner and a name nobody would miss; the end of the story is 800 lines from the salt
- Changed the puzzle: no

### F44 — A song nobody has heard yet
- Kind: said-awkwardly
- Topic: world/states
- Construct: a state that means something has not happened
- Found by: reader
- Wanted: You cannot tell Tariq a verse until you have heard Yusuf sing.
- First attempt:
```chord
create Old Yusuf aka yusuf, singer
  a person, proper
  states: unheard, heard
```
- What happened: The log shows it at the first compile, and the second refused it: `error [analysis.negated-state] `unheard` names the absence of `heard`, not a condition of old yusuf. Name what it IS when not heard`. Not having been heard is all there is to say, so a word was found that passes and means something else: Yusuf is "resting", and never leaves "sung" once he has begun.
- Final form: e003-desert-caravan-cache.story:524
```chord
  states: resting, sung
```
- Cost: `phrase tariq-no-verse when Yusuf is resting` no longer says that the player has not heard the song
- Changed the puzzle: no

### F45 — Thanked, or not
- Kind: said-awkwardly
- Topic: behavior/the-when-suffix
- Construct: several statements under one condition
- Found by: reader
- Wanted: Dig the north patch at noon and you find the planks; at any other hour you get a hole and lose some water. Thank the factor and he comes round.
- First attempt:
```chord
    award won-over when factor-can-be-thanked
    change the factor to persuaded when factor-can-be-thanked
```
- What happened: This is the form in every compile. A clause with two outcomes has no block for either one, so each line carries the whole condition again. The condition is tested afresh at each line, so the order matters: with these two lines swapped (scratch copy) the story is gate-clean, all 71 judged turns pass, and the ten points are never given, because the factor is already persuaded when `award` asks. The only sign was a rank reached one turn later. `select on` would group the lines, but it has no arm for "any other hour".
- Final form: e003-desert-caravan-cache.story:979
```chord
    lower measures by 4 when not the sun is overhead
    phrase hole-with-nothing when not the sun is overhead
    award found-the-planks when the sun is overhead
    phrase planks-found when the sun is overhead
    change the northern sand to opened when the sun is overhead
```
- Cost: five conditions for one question; in the factor's trait, a change of state that has to be the last line
- Changed the puzzle: no

### F46 — The pan is part of the desert
- Kind: cannot-be-said
- Topic: world/expanses
- Construct: an expanse in a region
- Found by: reader
- Wanted: The White Pan is one of the open places on the road, under the same sun.
- First attempt:
```chord
create the White Pan
  an expanse
  in the Open Road
  size: 8 by 4
```
- What happened: From the first compile: `error [analysis.thing-in-region] `White Pan` is placed in the region `Open Road` — a region holds rooms, not objects. Which of its rooms is `White Pan` in? Name that room instead.` The advice cannot be taken, because the pan is a place and is in no room. The expanses page does not mention regions. So the sun, which is placed in the region, is missing from the one place where the player steers by it: `x sun` there says "You can't see any such thing." F22 is about scenery of the pan's own; this shuts out the scenery it should share.
- Final form: e003-desert-caravan-cache.story:697
```chord
create the White Pan
  an expanse
  size: 8 by 4
```
- Cost: anything said of the Desert leaves out its widest part
- Changed the puzzle: no

### F47 — Your cup to a camel
- Kind: said-awkwardly
- Topic: behavior/on-and-after
- Construct: `giving` to an animal that is not a person
- Found by: reader
- Wanted: Refusing your cup, so that a camel may have it, warms Zaynab to you.
- First attempt:
```chord
create the wooden bowl
  on the player giving the grey camel
    phrase camel-drinks
  end on
```
- What happened: This is the line the intent suggests; the writer went straight to an action (scratch copy). It is gate-clean and never runs: `give bowl to grey camel` says "You can only give things to people." So the story has a `watering` action whose grammar holds the words `give bowl to the animal`. That line then takes the command for everyone: with the bowl in hand, `give bowl to zaynab` says "That has no use for water.", of Zaynab.
- Final form: e003-desert-caravan-cache.story:163
```chord
define action watering
  grammar
    water the animal
    give water to the animal
    give bowl to the animal
  the animal must be reachable
  otherwise refuse cannot-water
```
- Cost: a new verb for an ordinary gift, and a wrong answer when the bowl is given back to the woman who poured it
- Changed the puzzle: no

### F48 — The factor, not a factor
- Kind: cannot-be-said
- Topic: world/people
- Construct: a person known by "the" and a title
- Found by: reader
- Wanted: There is one factor, and everyone calls him the factor.
- First attempt:
```chord
create the factor
  a person, proud
```
- What happened: Every room the caravan is in lists him as a stranger: "You can see Tariq, Zaynab, Old Yusuf, and a factor here." With `proper` added (scratch copy) it is "You can see Tariq, Zaynab, Old Yusuf, and factor here." The page says the article on the `create` line is never read, and gives no way to ask for "the".
- Final form: e003-desert-caravan-cache.story:575
```chord
create the factor
  a person, proud
```
- Cost: a wrong article for a main character in nearly every room of the road
- Changed the puzzle: no
