# The Saturday Detectorists: friction log

### F1 — The field answers when you sweep it
- Kind: wrong-silently
- Topic: behavior/on-and-after
- Construct: a room clause on a story verb with no noun
- Found by: writer
- Wanted: SWEEP takes no noun, and each room says for itself what the detector makes of it.
- First attempt:
```chord
create the Gate End
  a room

  after the player sweeping
    phrase tone-low
  end after
```
- What happened: It compiled, and the room never spoke. In a scratch story (`toot`, with `after the player tooting` on the Yard) the game printed "You toot." and nothing from the room. With no body in the action it printed "You can't do that." A trait on the room did the same. The guide page says "A verb with no object is written on the room the player is in", which is true of `jumping` and not of a verb the story defines, and the page does not say so.
- Final form: e006-metal-detector-club.story:193
```chord
  phrase hum-is-low when the player is in the Gate End and the detector is deep
  phrase hum-climbs when one-room-off and the detector is deep
  phrase hum-sags when the player is in the Willows and the detector is deep
```
- Cost: the verb holds a list of the story's rooms, with "the detector is deep" on every line; the rooms themselves say nothing about their own tone
- Changed the puzzle: no

### F2 — The detector sings, and Gwyn takes his cap off
- Kind: platform-defect
- Topic: world/sound-music-and-images
- Construct: the heard line of a sound, and the order of lines in a turn
- Found by: writer
- Wanted: The player reads the note first, and then what Gwyn does when he hears it.
- First attempt:
```chord
define sound tone-sings
  heard: The detector sings, one high clear note that does not waver.
end sound
```
- What happened: The reaction was printed before the sound: "Gwyn takes his cap off, as if someone had come into the room." and then "The detector sings, one high clear note that does not waver." In a scratch story `play sound toot` stood above `phrase tooted`, and the game printed "You toot." and then "Toot." So a `heard:` line always comes last, whatever the order written.
- Final form: e006-metal-detector-club.story:199
```chord
  phrase detector-sings when over-the-cup
  play sound tone-sings when over-the-cup
```
- Cost: `heard:` could not be used at all; each tone is now a sound and a phrase, and each condition is written twice
- Changed the puzzle: no

### F3 — Tam loses patience, one step at a time
- Kind: wrong-silently
- Topic: flow/state-machines
- Construct: emit from an every-turn clause, heard by a machine
- Found by: writer
- Wanted: When a gate is left open the story says so once, and Tam's patience moves on a step.
- First attempt:
```chord
  on every turn while any stray-gate
    emit gate-left-open
  end on
  ...
  state granted
    when event gate-left-open: warned
```
- What happened: The machine never moved. In a scratch story the header emitted `bell-one` on three turns running, printing "Header ran." each time, and the machine stayed where it was. The same machine moved at once on an `emit` from an `after the player examining` clause. So the way round for K6 works from a clause on a command, and not from `on every turn`. No message.
- Final form: e006-metal-detector-club.story:65
```chord
  state granted
    when any stray-gate: warned
```
- Cost: none for the first step, which reads better this way. It cost a great deal to find.
- Changed the puzzle: no

### F4 — Tam walks you back to the yard
- Kind: platform-defect
- Topic: flow/state-machines
- Construct: move the player, inside a machine's on enter
- Found by: writer
- Wanted: Tam throws you off, and you find yourself in the yard.
- First attempt:
```chord
  state barred
    on enter
      change Tam to barring
      phrase tam-bars
      move the player to the Farmyard
    end on
```
- What happened: The player was moved, and the yard was not described until after the next command. `talk to tam` printed "Gates," says Tam, by way of hello. and then "Farmyard. Concrete, straw, and a quad bike...". A `look` printed the yard twice. In a scratch story the same move from the header's `on every turn` described the new room in the same turn. A `define sequence` block on `when Tam becomes ...` ran a whole turn late.
- Final form: e006-metal-detector-club.story:29
```chord
  on every turn while any stray-gate and Tam is watchful
    each stray-gate
      change the match to closed
    end each
    change Tam to barring
    phrase tam-bars
    move Tam to the Farmyard
    move the player to the Farmyard
  end on
```
- Cost: Tam's patience is told in two places, the machine and the header; the extra state `watchful`; and `when Tam is barring: barred`, which only lets the machine catch up
- Changed the puzzle: no

### F5 — If Tam has barred you, he holds the gate
- Kind: said-awkwardly
- Topic: flow/state-machines
- Construct: a condition that reads a machine's state
- Found by: writer
- Wanted: Opening a gate is refused while the permission is barred.
- First attempt:
```chord
    refuse when permission is barred: tam-reaches-over
```
- What happened: `analysis.unknown-entity`: "No entity named `permission`." The machine has a name and states, and no condition can read them.
- Final form: e006-metal-detector-club.story:118
```chord
    refuse when Tam is barring: tam-reaches-over
```
- Cost: Tam's states `easy, watchful, barring` repeat the machine's `granted, warned, barred`, and each `on enter` copies one to the other. A plain `states:` list would have done the whole job, and nothing says which of the two to reach for.
- Changed the puzzle: no

### F6 — Gwyn comes along once he has owned up
- Kind: cannot-be-said
- Topic: world/people
- Construct: follower, with a while
- Found by: writer
- Wanted: From the moment he is asked, Gwyn follows you.
- First attempt:
```chord
create Gwyn
  a person, proper, follower while Gwyn is coming
```
- What happened: `analysis.conditional-composition-unsupported`: "Conditional composition isn't supported for `follower` — move the condition inside the trait (`on the player <action>` clauses can test it) or split the behavior." There is no inside to a platform trait, so the advice cannot be followed. A goal of `seek the player` ran once, finished while I was still beside him, and never followed. An `on every turn` in Gwyn's own block did move him, and its phrase was lost, because he was not with the player when the turn began.
- Final form: e006-metal-detector-club.story:25
```chord
  on every turn while gwyn-with-you and Gwyn is not here
    move Gwyn here
    phrase gwyn-follows
  end on
```
- Cost: Gwyn's following is in the story header, and he is put beside you rather than walking
- Changed the puzzle: no

### F7 — Tam goes his rounds
- Kind: wrong-silently
- Topic: characters-and-conversation/goals
- Construct: a goal that repeats
- Found by: writer
- Wanted: Tam goes round his farm all day: the yard, the barn, the pasture, and back.
- First attempt:
```chord
  goal rounds, low
    active when Tam is easy
    move to the Barn
    act tam-counts-bales
    move to the Farmyard
    act tam-tries-the-gate
  end goal
```
- What happened: He went round once, in the first six turns, and never again, though the condition still held. (Scratch story: "Tam tries." on the sixth turn and nothing after.) The page does not say that a goal is done for good.
- Final form: e006-metal-detector-club.story:1238
```chord
  on every turn while Tam is in the Farmyard and Tam is not barring and one chance in 8
    phrase tam-goes-to-the-barn
    Tam goes east
    restart bale-count
  end on

  when bale-count expires, while Tam is in the Barn
    phrase tam-goes-to-the-yard
    Tam goes west
  end when
```
- Cost: a timer, a dice roll and two clauses for one habit
- Changed the puzzle: yes. Tam's round is the yard and the barn only; the pasture is dropped (see F8).

### F8 — Tam opens his own gates
- Kind: wrong-silently
- Topic: characters-and-conversation/goals
- Construct: an action's own words as a goal step
- Found by: writer
- Wanted: On his round Tam opens each gate, goes through and shuts it.
- First attempt:
```chord
    open the yard gate
    go south
    close the yard gate
```
- What happened: If the gate was already open the step was refused, and Tam tried it again every turn for ever. The refusal was printed as if it were mine: "Time passes..." and then "The yard gate is already open.", six turns running. With `move to the Far Field` and closed gates it was "The yard gate is closed." after every command. No step can say "if it is shut". (Scratch story.)
- Final form: e006-metal-detector-club.story:1240
```chord
    Tam goes east
```
- Cost: Tam never goes through a gate in play
- Changed the puzzle: yes, the pasture is off his round

### F9 — There and back in one turn
- Kind: wrong-silently
- Topic: behavior/on-and-after
- Construct: two every-turn clauses, the second made true by the first
- Found by: writer
- Wanted: Some turns after Tam goes to the barn, he comes back.
- First attempt:
```chord
  on every turn while Tam is in the Farmyard and one chance in 8
    phrase tam-goes-to-the-barn
    Tam goes east
  end on

  on every turn while Tam is in the Barn and one chance in 3
    phrase tam-goes-to-the-yard
    Tam goes west
  end on
```
- What happened: "Tam tries the yard gate with his hand, and goes off east to count his bales." was printed on two turns running. The second clause saw him in the Barn in the same turn, sent him straight back, and its line was not shown because the player was in the yard. I read this from the output and did not test it alone: with the return moved to a timer, the doubled line went away.
- Final form: e006-metal-detector-club.story:1244
```chord
  when bale-count expires, while Tam is in the Barn
```
- Cost: a timer that is there only to keep two clauses out of the same turn
- Changed the puzzle: no

### F10 — Could I come along?
- Kind: said-awkwardly
- Topic: characters-and-conversation/exchanges
- Construct: then asks, from a clause
- Found by: writer
- Wanted: Accused with proof, Gwyn owns up and asks whether he can come. The player says yes.
- First attempt:
```chord
  on the player accusing
    phrase gwyn-owns-up
    then asks come-along
  end on
```
- What happened: `parse.then-context`: "`then asks`/`then invites` belongs to conversation rows — topic, greetings, exchange, and initiative bodies only." The message is clear. Without it, YES got "Nobody asked you anything." one line after Gwyn asked me something.
- Final form: e006-metal-detector-club.story:504
```chord
  on the player saying_yes while Gwyn is owned-up
    change Gwyn to coming
    phrase gwyn-comes
  end on
```
- Cost: Gwyn's question is answered by the bus shelter, and the same answers are written again in `define exchange come-along` for asking later
- Changed the puzzle: no

### F11 — A question asked only while it still matters
- Kind: said-awkwardly
- Topic: characters-and-conversation/exchanges
- Construct: then asks, with a when
- Found by: writer
- Wanted: While he is troubled the Reverend asks whether he should break his word. Once you have answered well he does not ask again.
- First attempt:
```chord
    phrase reverend-asks when Reverend Oduya is troubled
    phrase reverend-will-not when Reverend Oduya is trusting
    then asks break-his-word when Reverend Oduya is troubled
```
- What happened: `parse.then-exchange`: "Expected an exchange key after `then asks` — a single kebab-case word". The key was there; it was the `when` that was refused, and the message does not say so. Without the `when`, a second "no" made him take the same tin key from round his neck again.
- Final form: e006-metal-detector-club.story:1200
```chord
  answer "no", "never", "of course not":
    phrase reverend-hands-key when Reverend Oduya is troubled
    phrase reverend-nods when Reverend Oduya is not troubled
    move the tin key to the player when Reverend Oduya is troubled
    change Reverend Oduya to trusting when Reverend Oduya is troubled
```
- Cost: three exchanges have the same condition on every line and a filler reply (`reverend-nods`, `gwyn-says-little`, `nesta-tea-done`) for a question nobody asked
- Changed the puzzle: no

### F12 — Nesta offers before she is spoken to
- Kind: wrong-silently
- Topic: characters-and-conversation/greetings
- Construct: a goal that speaks first, and then talk to
- Found by: writer
- Wanted: Nesta offers tea when you come in. If you then talk to her, she says hello.
- First attempt:
```chord
  goal offer-tea, high
    active when the player is in the Kitchen
    say nesta-offers to the player
  end goal
...
define greetings for Nesta
  first time:
    phrase nesta-hello
    then asks tea-offer
end greetings
```
- What happened: After her offer, TALK TO NESTA printed "Nesta doesn't respond." and YES printed "Nobody asked you anything." Her own line had opened the conversation, so her `first time:` row was used up unsaid. After GOODBYE she answered with her `on return:` row.
- Final form: e006-metal-detector-club.story:1046
```chord
  on the player saying_yes while Nesta is offering
  on the player saying_no while Nesta is offering
  on the player talking while Nesta is offering
```
- Cost: three clauses in place of one row, and the tea is brewed in two places
- Changed the puzzle: no

### F13 — One condition for the whole confession
- Kind: said-awkwardly
- Topic: behavior/the-when-suffix
- Construct: the same when on every line of a clause
- Found by: writer
- Wanted: If you have proof and he has not yet owned up, then Gwyn confesses, hands over his key, and the Reverend is free.
- First attempt:
```chord
    when proof-against-gwyn and gwyn-has-not-owned-up
      phrase gwyn-owns-up
      move the iron key to the player
      change Reverend Oduya to unburdened
      change Gwyn to owned-up
    end when
```
- What happened: `parse.unknown-statement`: "Unknown statement `when` in `on` block.", with five more errors that follow from it. The condition is on each of the four lines. The `change` must also be last, because it makes the condition false for every line below it. I got that wrong once elsewhere: with the change first, asking a glum Gwyn about bottle tops cheered him up and then printed the line for a Gwyn who was already cheerful. Nothing warned me but a derived test ("gwyn-teaches was not emitted").
- Final form: e006-metal-detector-club.story:173
```chord
    phrase gwyn-owns-up when proof-against-gwyn and gwyn-has-not-owned-up
    move the iron key to the player when proof-against-gwyn and gwyn-has-not-owned-up
    change Reverend Oduya to unburdened when proof-against-gwyn and gwyn-has-not-owned-up
    change Gwyn to owned-up when proof-against-gwyn and gwyn-has-not-owned-up
```
- Cost: one condition written four times, a double negative (`not gwyn-has-not-owned-up`), and an order of lines that matters
- Changed the puzzle: no

### F14 — Gwyn must have come with you
- Kind: diagnostic-misled
- Topic: behavior/requirements
- Construct: must, with a proper name as its subject
- Found by: writer
- Wanted: You cannot hand Gwyn the trowel unless he is with you.
- First attempt:
```chord
    Gwyn must be coming: gwyn-no-trowel
```
- What happened: `parse.unknown-statement`: "Unknown statement `Gwyn` in `on` block." The three lines below it, `the player must`, `the detector must` and `the silver cup must`, were accepted, so the subject needs an article even when it is somebody's name. The message does not mention it. `the Gwyn` compiles.
- Final form: e006-metal-detector-club.story:943
```chord
    the Gwyn must be coming: gwyn-no-trowel
```
- Cost: a line nobody would say aloud
- Changed the puzzle: no

### F15 — A room in Long Acre
- Kind: diagnostic-misled
- Topic: world/regions
- Construct: in, before a place with no article
- Found by: writer
- Wanted: The Ridge is in Long Acre.
- First attempt:
```chord
create the Ridge
  a room
  in Long Acre
```
- What happened: `analysis.trait-not-declared`: "Trait `in long acre` is not declared (`define trait in long acre`) and is not a v1 adjective", eleven times for three places, with `analysis.region-memberless` for two regions besides. The cure is `in the Long Acre`. In a condition, `the player is in Long Acre` is accepted as it stands, so the same words are right in one line and wrong in another.
- Final form: e006-metal-detector-club.story:693
```chord
  in the Long Acre
```
- Cost: "the Long Acre", "the Withy Bottom" and "the Church Lane" all through the file
- Changed the puzzle: no

### F16 — Fitting a coil that is still in the cupboard
- Kind: diagnostic-misled
- Topic: tooling/sharpee-test
- Construct: a derived test for a held thing
- Found by: writer
- Wanted: The coil can be fitted once you hold it.
- First attempt:
```chord
  the item must be held
```
- What happened: The derived tests put the player in the right room with the detector and the cupboard open, and did not pick up the coil: "parse failure: Parse failed: SCOPE_VIOLATION". The play script fits it with no trouble ("You unscrew the little coil and screw on the big one."). The test fails only because of how it is set up, and I accept it.
- Final form: e006-metal-detector-club.story:242
```chord
  on the player fitting, tying
    the player must have the detector: need-detector
    change the detector to deep
    remove it
    phrase coil-fitted
  end on
```
- Cost: two accepted failures
- Changed the puzzle: no

### F17 — Nobody lets you give your kit away
- Kind: diagnostic-misled
- Topic: tooling/sharpee-test
- Construct: a derived test for giving, when the gift has its own answer
- Found by: writer
- Wanted: People hand gifts straight back, and the club's own kit does not leave your hand.
- First attempt:
```chord
define trait suspect
  on the player giving
    refuse gift-refused
  end on
end trait

define trait club-kit
  on the player giving
    refuse you-will-need-it
  end on
end trait
```
- What happened: It plays as meant: GIVE TROWEL TO PAULINE gets "It's yours," says Pauline. The derived tests all chose the detector as the gift, and the detector's own answer came first: "gift-refused was not emitted. Emitted: if.event.give_blocked (you-will-need-it)". When both nouns have a clause, the thing given answers before the person, and I found that only here.
- Final form: e006-metal-detector-club.story:158
```chord
  on the player giving
    refuse gift-refused
  end on
```
- Cost: four accepted failures
- Changed the puzzle: no

### F18 — Three furrows, three things in them
- Kind: wrong-silently
- Topic: vocabulary/define-trait
- Construct: its, with a field the trait never declared
- Found by: writer
- Wanted: Digging a furrow turns up whatever is in it, once.
- First attempt:
```chord
define trait buried-signal
  states: loaded, dug

  on the player digging
    change it to dug
    move its find to the player
```
- What happened: It compiled clean, though no `find` was declared anywhere. In play, DIG LEFT FURROW printed "One of the story's rules failed here: Field `find` is not supported here." The form wanted a `data` block and `with find the horseshoe` on each furrow, and works very well once you know. The primer never mentions `data`; it says "a kind takes no `with`". I had already copied the whole clause onto three furrows because of that.
- Final form: e006-metal-detector-club.story:132
```chord
define trait buried-signal
  data
    find: entity
  states: loaded, dug
...
    move its find to the player
...
  a thing, singular, scenery, diggable with the trowel, buried-signal with find the horseshoe
```
- Cost: none in the end; three copies until I found the page
- Changed the puzzle: no

### F19 — The Pauline's boots
- Kind: wrong-silently
- Topic: world/creating-things
- Construct: a possessive in a thing's name
- Found by: writer
- Wanted: "Which do you mean: Pauline's boots, or Gwyn's boots?"
- First attempt:
```chord
create Gwyn's boots
  a thing, plural, scenery, porch-boots
```
- What happened: "Which do you mean: the Pauline's boots, the Reverend's boots, the Nesta's boots, or the Gwyn's boots?" No warning. Adding `proper` puts it right, though boots are not a proper name; and then "the Reverend's boots", which does want its article, had to become "Reverend Oduya's boots".
- Final form: e006-metal-detector-club.story:300
```chord
create Gwyn's boots
  a thing, plural, proper, scenery, porch-boots
```
- Cost: a trait that means something else, and one name changed
- Changed the puzzle: no

### F20 — Sweep, and sweep the furrow
- Kind: said-awkwardly
- Topic: vocabulary/define-action
- Construct: one verb with and without a noun
- Found by: writer
- Wanted: SWEEP listens where you stand, and SWEEP LEFT FURROW listens there.
- First attempt:
```chord
define action sweeping
  grammar
    sweep
    sweep the target
```
- What happened: It compiled. In the village SWEEP HOLLYHOCKS printed "The detector beeps at a different drain." The body is a list of rooms, it runs whether or not a thing was named, and the only test for that is a refusal (`refuse without target`). DIG is split in the same way, into the standard `digging` and `digging-down`.
- Final form: e006-metal-detector-club.story:203
```chord
define action sweeping-over
  grammar
    sweep [over] the target
    scan the target
```
- Cost: two verbs with two names, and the line about needing the detector in both
- Changed the puzzle: no

### F21 — Rooks heard only in Long Acre
- Kind: wrong-silently
- Topic: world/regions
- Construct: phrase in a region's every-turn clause
- Found by: writer
- Known: K8
- First attempt:
```chord
create Long Acre
  a region

  on every turn while one chance in 5
    phrase rooks-talk
  end on
```
- Final form: e006-metal-detector-club.story:19
```chord
  on every turn while the player is in Long Acre and one chance in 5
    phrase rooks-talk
  end on
```

### F22 — The Reverend cannot sleep
- Kind: wrong-silently
- Topic: characters-and-conversation/conscience
- Construct: burdened by
- Found by: writer
- Known: K11
- First attempt:
```chord
    phrase reverend-asks when Reverend Oduya is burdened
```
- Final form: e006-metal-detector-club.story:1184
```chord
  burdened by the-confession
  states: troubled, trusting, unburdened
```

### F23 — Tam goes off to the barn
- Kind: wrong-silently
- Topic: behavior/the-statements
- Construct: an acting statement that moves a person
- Found by: writer
- Known: K18
- First attempt:
```chord
    Tam goes east
```
- Final form: e006-metal-detector-club.story:1239
```chord
    phrase tam-goes-to-the-barn
    Tam goes east
```

### F24 — The guide says an open condition cannot ask a state
- Kind: diagnostic-misled
- Topic: behavior/conditions
- Construct: a state test on it, in an open condition
- Found by: writer
- Wanted: A stray gate is any gate that is open and that you are no longer beside.
- First attempt:
```chord
define condition stray-gate: it is a farm-gate and it is open and it is not here
```
- What happened: It compiled and worked. The guide page says "A state test on `it` (`it is ripe`) is rejected as an unknown value, because no one subject owns the state word there", and that nearly put me off writing the best line in the story.
- Final form: e006-metal-detector-club.story:47
```chord
define condition stray-gate: it is a farm-gate and it is open and it is not here and Tam is not trusting
```
- Cost: none
- Changed the puzzle: no

### F25 — Three locks, in order
- Kind: read-well
- Topic: behavior/requirements
- Construct: must be, on another thing
- Final form: e006-metal-detector-club.story:425
```chord
    the top lock must be unlocked: top-lock-holds
    the middle lock must be unlocked: middle-lock-holds
    the bottom lock must be unlocked: bottom-lock-holds
```

### F26 — Each furrow has its own voice
- Kind: read-well
- Topic: world/per-entity-phrase-overrides
- Construct: phrase override on a trait's line
- Final form: e006-metal-detector-club.story:735
```chord
  phrase signal-noise:
    Over the left furrow the detector grunts, low and rude.
  phrase signal-meaning:
    A grunt is iron.
```

### F27 — What counts as proof
- Kind: read-well
- Topic: characters-and-conversation/memory
- Construct: has examined
- Final form: e006-metal-detector-club.story:53
```chord
define condition proof-against-gwyn: the player has examined Gwyn's boots and the player has examined the boot print
```

### F28 — What Gwyn teaches you
- Kind: read-well
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: make know, and a condition that reads it
- Final form: e006-metal-detector-club.story:1129
```chord
    make the newcomer know the tones
...
    phrase signal-meaning when the newcomer knows the tones
```

### F29 — Shut every stray gate
- Kind: read-well
- Topic: flow/each-blocks
- Construct: each, over a named condition
- Final form: e006-metal-detector-club.story:30
```chord
    each stray-gate
      change the match to closed
    end each
```

### F30 — Looking up a field in the tithe map
- Kind: read-well
- Topic: behavior/topic-tables
- Construct: topics on a readable thing
- Final form: e006-metal-detector-club.story:619
```chord
define topics for the tithe map
  about "blue clay", "clay", "withy bottom", "blue": phrase map-clay
```

### F31 — A sound for each kind of signal
- Kind: cannot-be-said
- Topic: world/sound-music-and-images
- Construct: play sound, with the name held by each carrier
- Found by: writer
- Wanted: The grunt, the chirp and the ring are sounds as well as words.
- First attempt:
```chord
  data
    find: entity
    noise: name
...
    play sound its noise
```
- What happened: `parse.media`: "Unexpected trailing text: `noise`." `its` was read as the name of the sound.
- Final form: e006-metal-detector-club.story:147
```chord
    phrase signal-noise
```
- Cost: the three furrows make their noises in words only, and play nothing. To play them I would have to take the clause out of the trait and copy it onto each furrow.
- Changed the puzzle: no

### F32 — Tam leaves the barn in front of you
- Kind: wrong-silently
- Topic: flow/timers
- Construct: phrase and then a move, in a when-expires clause
- Found by: reader
- Wanted: When Tam has counted his bales, anyone in the barn reads that he has gone, and he goes.
- First attempt:
```chord
  when bale-count expires, while Tam is in the Barn
    phrase tam-goes-to-the-yard
    Tam goes west
  end when
```
- What happened: With the player in the barn, Tam vanishes and nothing is printed: after `examine bales` come five turns of "Time passes..." and then "You can't see any tam here." With the player in the yard, where he arrives, the line about leaving is printed: "Tam gets the same number of bales as before, and goes back west to the yard." Scratch copy: with `Tam goes west` taken out, the line prints in the barn. With the same two statements in `on every turn while Tam is in the Barn and one chance in 3`, it also prints in the barn, move and all. So a line in `when ... expires` is given to whoever is with the owner after the move, though it stands above the move, and the two kinds of clause disagree.
- Final form: e006-metal-detector-club.story:1244
```chord
  when bale-count expires, while Tam is in the Barn
    phrase tam-goes-to-the-yard
    Tam goes west
  end when
```
- Cost: the departure is told in the wrong room. The timer the writer brought in to mend F9 is what caused it.
- Changed the puzzle: no

### F33 — Saying sorry to Tam
- Kind: said-awkwardly
- Topic: behavior/on-and-after
- Construct: a clause on yes, no or sorry, with and without a conversation
- Found by: reader
- Wanted: Say sorry to Tam while he has you barred, and he lets you back on.
- First attempt: the line the intent suggests, once, on Tam
```chord
  on the player saying_sorry while Tam is barring
    emit sorry-said
    phrase tam-forgives
  end on
```
- What happened: The clause is in the story twice, on Tam and on the Farmyard. Scratch copy: on Tam alone, SORRY to a man standing in front of you prints "There is nothing to apologize for." unless you have talked to him first. On the Farmyard alone, it works until you have talked to him, and then prints the same. The guide gives the two places as a choice, the person for a live conversation and the room "for an answer given to nobody", and does not say that an apology to somebody needs both.
- Final form: e006-metal-detector-club.story:650
```chord
  on the player saying_sorry while Tam is barring
    emit sorry-said
    phrase tam-forgives
  end on
```
- Cost: the clause is copied whole at line 1249
- Changed the puzzle: no

### F34 — Gwyn's confession is kept away from Gwyn
- Kind: said-awkwardly
- Topic: vocabulary/define-trait
- Construct: a person's own answer to a verb the story defines
- Found by: reader
- Wanted: Accuse Gwyn, and what he does is written with Gwyn.
- First attempt: from the compile log, compile 1
```chord
create Gwyn
  a person, proper, suspect, listener

  on the player accusing
    phrase gwyn-denies when not proof-against-gwyn and gwyn-has-not-owned-up
```
- What happened: `analysis.story-action-on-clause`: "`on the player accusing` in `Gwyn`'s block would never run: `accusing` is this story's own action, and it runs a thing's `after` clauses and the `on` clauses of its traits, never a thing's own `on` clause." The message is clear and gives the cure, and the primer says a trait with one carrier is normal. The clause then moved, unchanged, into a trait only Gwyn has.
- Final form: e006-metal-detector-club.story:169
```chord
define trait guilty
  on the player accusing
```
- Cost: a trait named for one man, 927 lines above him. It names Gwyn and not `it`, so it could serve nobody else. `screw-on`, for the coil, is another.
- Changed the puzzle: no

### F35 — Through both gates, and both shut behind you
- Kind: said-awkwardly
- Topic: characters-and-conversation/memory
- Construct: a state that remembers something the player did
- Found by: reader
- Wanted: Tam takes the chain off when you have come through both upper gates and shut them behind you.
- First attempt: the line the intent suggests
```chord
define condition gates-well-kept: the player has been in the Ewe Pasture and the yard gate is closed and the middle gate is closed
```
- What happened: Scratch copy: `analysis.unknown-entity`: "No entity named `been in the Ewe Pasture`." The story instead marks a gate `shut-behind` when it is closed from either side. In a scratch copy I opened and shut the middle gate without going through it, and Tam said "You came back through both and you shut both." A form that works was there: `the player has seen the ewes`, from the memory page. With it, the same play got "Bottom gate's chained". It has to be said of something in the room.
- Final form: e006-metal-detector-club.story:49
```chord
define condition gates-well-kept: the yard gate is shut-behind and the middle gate is shut-behind and the yard gate is closed and the middle gate is closed
```
- Cost: two states and an `after` clause on every gate, only to remember, and Tam says something that may not be true
- Changed the puzzle: yes, slightly: you need never enter the pasture

### F36 — How far Gwyn has come
- Kind: said-awkwardly
- Topic: world/states
- Construct: asking whether a state has been reached or passed
- Found by: reader
- Wanted: Gwyn goes from glum to cheered to owned-up to coming to proud, and some lines are for any time before or after he owns up.
- First attempt: the line the intent suggests; not compiled
```chord
    phrase gwyn-cup-sorry when Gwyn is at least owned-up
```
- What happened: The states are written in order, but `is at least` is listed only for counters. Each stretch of the list needs its own named condition that spells out its states: `gwyn-low`, `gwyn-has-not-owned-up` and `gwyn-with-you`. "After he has owned up" is then `not gwyn-has-not-owned-up`, and a new state must be added by hand to each. The compile log shows `Gwyn is coming` having to grow into `gwyn-with-you` when `proud` was used.
- Final form: e006-metal-detector-club.story:1117
```chord
define condition gwyn-has-not-owned-up: Gwyn is glum or Gwyn is hurt or Gwyn is cheered
```
- Cost: three conditions for one list
- Changed the puzzle: no

### F37 — Three turns to boil
- Kind: said-awkwardly
- Topic: flow/timers
- Construct: a timer's length, as a list of names
- Found by: reader
- Wanted: The urn takes three turns to boil.
- First attempt: the line the intent suggests; not compiled
```chord
define timer boiling, 3 turns
```
- What happened: The guide says "You never write a number: you name the turns". None of the five names in the story's two timers has any text or is ever read, and one is `counting-again`. Three names also make four turns: `yes`, then four waits, and "There is a click like a dropped spoon." comes on the fourth.
- Final form: e006-metal-detector-club.story:93
```chord
define timer boiling
  ticking
  muttering
  rattling
end timer
```
- Cost: made-up names to be counted by eye, and the count is one more than it looks
- Changed the puzzle: no

### F38 — A furrow nobody has dug
- Kind: said-awkwardly
- Topic: world/states
- Construct: a name for the state before anything happens
- Found by: reader
- Wanted: A furrow is undug until you dig it.
- First attempt: from the compile log, compile 1
```chord
  states: undug, dug
```
- What happened: `analysis.negated-state`: "`undug` names the absence of `dug`, not a condition of trait `buried-signal`. Name what it IS when not dug". Nothing in the story asks about that state, so the word is there only to fill the place. In the same file `untried, shut-behind` was accepted, though `untried` is an absence too.
- Final form: e006-metal-detector-club.story:135
```chord
  states: loaded, dug
```
- Cost: a loaded furrow
- Changed the puzzle: no

### F39 — Giving something to Gwyn
- Kind: diagnostic-misled
- Topic: behavior/on-and-after
- Construct: a person's name as the other noun on a head
- Found by: reader
- Wanted: The trowel answers differently when it is given to Gwyn.
- First attempt: from the compile log, compile 1
```chord
  on the player giving Gwyn
```
- What happened: `analysis.head-counterpart-bare-name`: "`Gwyn` follows `giving` with no article or preposition, so it reads as the action word. Name the other noun with `the`, or with `at`, `for` or `from`: `on the player giving at Gwyn`." The one preposition anybody would use, `to`, is not in the list, and the example it offers is not English. The guide's page does say that `giving to Tobias` works.
- Final form: e006-metal-detector-club.story:942
```chord
  on the player giving to Gwyn
```
- Cost: none once found
- Changed the puzzle: no

### F40 — You give the trowel, and then you hold it out
- Kind: two-ways
- Topic: behavior/on-and-after
- Construct: on or after, for an action's own telling
- Found by: reader
- Wanted: Gwyn takes the trowel, digs, and cannot speak. It is the best moment in the story.
- First attempt: from the compile log, compile 1
```chord
  after the player giving Gwyn
    phrase gwyn-digs-it-up
  end after
```
- What happened: It printed "You give the trowel to Gwyn." and then "You hold out the trowel. Gwyn looks at it, and at you", so the trowel is handed over twice. Scratch copy: with the four effects moved up into the `on` clause, below its four `must` lines, the first sentence goes, and the trowel and the cup still change hands. The primer says that a phrase in `on` replaces the action's message. The guide's page, which says `on` may stop the action and `after` reacts to it, does not mention it where it divides the two.
- Final form: e006-metal-detector-club.story:949
```chord
  after the player giving to Gwyn
    change the silver cup to found-by-gwyn
    move the silver cup to the player
    change Gwyn to proud
    phrase gwyn-digs-it-up
  end after
```
- Cost: two clauses where one would do, and a flat sentence before the best one
- Changed the puzzle: no

### F41 — Two places for not
- Kind: two-ways
- Topic: behavior/conditions
- Construct: not before the subject, or after is
- Found by: reader
- Wanted: Tam is not trusting; the player is not in the Hummock.
- First attempt: the line the intent suggests
```chord
  phrase wet-hole when the player is not in the Hummock
```
- What happened: The story has both forms, for the same test of the same man: `Tam is not trusting` at line 47 and `not Tam is trusting` at line 1271. Scratch copy: with `not` moved after `is` in every such line, it compiled and the winning route printed the same lines as far as finding the cup. The conditions page gives both and prefers neither. It says that `has seen` and `has examined` take only the one in front.
- Final form: e006-metal-detector-club.story:221
```chord
  phrase wet-hole when not the player is in the Hummock
```
- Cost: lines that nobody would say aloud, when the plain one was allowed
- Changed the puzzle: no

### F42 — You can't see any tam here
- Kind: platform-defect
- Topic: world/people
- Construct: the refusal for a person who is not here
- Found by: reader
- Wanted: The game knows that Tam is a man with a name.
- First attempt: the turn from the play script's branch `hang about`
```chord
create Tam aka farmer
  a person, proper, suspect
```
- What happened: ACCUSE TAM, when he has gone, prints "You can't see any tam here.": a small letter, and "any" before a name. In a scratch copy ASK TAM ABOUT CUP, when he has gone, prints "You can't see any such thing."
- Final form: e006-metal-detector-club.story:1227
```chord
create Tam aka farmer
  a person, proper, suspect
```
- Cost: a bad sentence, often seen, since Tam comes and goes
- Changed the puzzle: no

### F43 — Gwyn's question, if you walk away
- Kind: wrong-silently
- Topic: characters-and-conversation/exchanges
- Construct: a question left unanswered
- Found by: reader
- Known: K14
- First attempt:
```chord
  first time:
    phrase gwyn-hello
    then asks bottle-tops
```
- Final form: e006-metal-detector-club.story:1154
```chord
  about "bottle tops", "bottle top", "collection", "his collection", "biscuit tin", "tin":
    phrase gwyn-teaches when gwyn-low
```
