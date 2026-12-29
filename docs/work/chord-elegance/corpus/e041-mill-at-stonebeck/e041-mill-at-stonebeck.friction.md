# Friction log: The Mill at Stonebeck

Where the finished story and the intent file have drifted apart: Crale no longer walks the stairs (F10), Hannah has one thread and not two (F19), and the tallow stays on the belt (F20). The rest of the intent stands.

### F1 — A place whose name has no article
- Kind: diagnostic-misled
- Topic: world/placing-and-wearing
- Construct: `in <room>` for a room with no `the`
- Found by: writer
- Wanted: The fire is in Hannah's Cottage, and the walls are in Mill Lane.
- First attempt:
```chord
create the fire
  a thing, singular, scenery
  in Hannah's Cottage
```
- What happened: `[analysis.trait-not-declared] Trait `in hannah's cottage` is not declared (`define trait in hannah's cottage`) and is not a v1 adjective.` The message never says that a placement line needs an article. Exits (`north to Hannah's Cottage`) and `starts in Hannah's Cottage` accept the bare name. `in the Hannah's Cottage` compiles, though it is not English.
- Final form: e041-mill-at-stonebeck.story:299
```chord
create the fire aka hearth, grate
  a thing, singular, scenery
  in the Hannah's Cottage
```
- Cost: a wrong `the` on every placement in five places with proper names
- Changed the puzzle: no

### F2 — The weights in the pan add up
- Kind: cannot-be-said
- Topic: behavior/conditions
- Construct: the sum of what a container holds
- Found by: writer
- Wanted: The wheel turns three times a minute for every seven pounds in the pan.
- First attempt:
```chord
define condition true-load: the weight of the pan is 21
```
- What happened: `[analysis.unknown-entity] No entity named `weight of the pan`.` A thing has no number of its own to be summed, so the counter is set to 0 and raised again, a line for each weight, every time a weight moves.
- Final form: e041-mill-at-stonebeck.story:148
```chord
    set the great wheel's turns to 0
    raise the great wheel's turns by 3 when the small weight is in the pan
    raise the great wheel's turns by 6 when the middle weight is in the pan
    raise the great wheel's turns by 12 when the large weight is in the pan
    change the sluice gate to high when the great wheel's turns is more than 9
    change the sluice gate to level when the great wheel's turns is 9
    change the sluice gate to low when the great wheel's turns is less than 9
```
- Cost: the arithmetic is written out a line per weight, inside a trait that has to name its own carriers
- Changed the puzzle: no

### F3 — Two records compared, either way round
- Kind: said-awkwardly
- Topic: vocabulary/define-action
- Construct: two-noun story verb, order-free pair
- Found by: writer
- Wanted: Laying the belt book beside the tally is the same as laying the tally beside the belt book.
- First attempt:
```chord
  after the player comparing the red belt, either way round
```
- What happened: `[parse.head-gerund] Expected one action word after the comma, not `either way round`.` Without the tail: `[analysis.head-counterpart-one-noun] `comparing` acts on one thing, so this head cannot name `the red belt` as a second.` The action has two slots, but a clause head may not use the second one of a story action. (Scratch story.) Four empty traits with one carrier each, and an `or` of both orders on every line, do the work.
- Final form: e041-mill-at-stonebeck.story:233
```chord
  phrase slips-on-high-water when (the item is a belt-record and the other is a water-record) or (the item is a water-record and the other is a belt-record)
  change the belt book to matched when (the item is a belt-record and the other is a water-record) or (the item is a water-record and the other is a belt-record)
```
- Cost: five empty traits, and each pair spelled twice on every line that uses it
- Changed the puzzle: no

### F4 — One verb moves a belt over and back
- Kind: wrong-silently
- Topic: behavior/the-when-suffix
- Construct: toggle a two-state thing
- Found by: writer
- Wanted: Shifting a belt puts it on the other pulley.
- First attempt:
```chord
    change it to idling when it is driving
    change it to driving when it is idling
```
- What happened: It compiled. `> shift red belt` printed "Now driving." for a belt that was driving, because the second line sees what the first one did. (Scratch story.) `select on its state` reads the state once.
- Final form: e041-mill-at-stonebeck.story:103
```chord
    select on its state
      when driving
        change it to idling
        phrase now-idling
      when idling
        change it to driving
        phrase now-driving
    end select
```
- Cost: the order of two lines matters and nothing says so
- Changed the puzzle: no

### F5 — Mr Royd loses face when he is accused
- Kind: cannot-be-said
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: making a face-act happen
- Found by: writer
- Wanted: When you accuse him he takes it as an insult, and those present know it.
- First attempt:
```chord
  after the player accusing
    Mr Royd accepts insult
```
- What happened: `[parse.unknown-statement] Unknown statement `Mr` in `after` block.` The guide lists six face-acts as things that `happen` and gives no way for a story to make one happen, or to react to one. `honor before anyone` compiled and I never saw it do anything. His standing is the story's own state.
- Final form: e041-mill-at-stonebeck.story:193
```chord
define trait proud
  on the player accusing
    refuse when Mr Royd is promised: royd-past-that
    change Mr Royd to stiff
    phrase royd-accused
  end on
end trait
```
- Cost: a four-word `states:` line stands in for face
- Changed the puzzle: no

### F6 — Crale's presence frightens the children
- Kind: cannot-be-said
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: influence that changes a mood
- Found by: writer
- Known: K13
- First attempt:
```chord
  influence hard-eye, passive, room
    makes mood nervous
    phrase crale-looms on witnessed
  end influence
```
- Final form: e041-mill-at-stonebeck.story:1067
```chord
  influence hard-eye, passive, room
    makes mood nervous
    phrase crale-looms on witnessed
  end influence
```

### F7 — Tull greets you as a stranger when he has forgotten you
- Kind: wrong-silently
- Topic: characters-and-conversation/memory
- Construct: `remembers` in an `on return:` greeting
- Found by: writer
- Wanted: You go away, you come back, you speak to him, and he does not know you.
- First attempt:
```chord
define greetings for Old Tull
  on return:
    phrase tull-stranger when not Old Tull remembers the player
    phrase tull-knows-you when Old Tull remembers the player
```
- What happened: It compiled. After six turns away, with `remembers for 3 turns`, `> talk to tull` printed "You again." (Scratch story.) His new memory of you is made at the end of the turn you walk in, so by the time you can speak he always knows you. The only moment his forgetting can be seen is the arrival itself, so it is a clause on the room and not a greeting of his.
- Final form: e041-mill-at-stonebeck.story:706
```chord
    phrase tull-first when not the player has seen Old Tull
    phrase tull-stranger when the player has seen Old Tull and not Old Tull remembers the player and Old Tull is minding
    phrase tull-knot when the player has seen Old Tull and not Old Tull remembers the player and Old Tull is allowing
```
- Cost: Tull's behaviour is written in the Sluice's block, with the same two-part condition twice
- Changed the puzzle: no

### F8 — Tull stops after each piece and asks if you want the rest
- Kind: said-awkwardly
- Topic: characters-and-conversation/continuation-prompts
- Construct: a thread beat that waits for yes or no
- Found by: writer
- Wanted: He tells a piece and asks; "yes" brings the next piece and "no" ends it.
- First attempt:
```chord
define conversation the-flood for Old Tull
  beat:
    phrase flood-one
    then asks the-rest
define exchange the-rest for Old Tull
  answer "yes": continue
```
- What happened: `[parse.unknown-statement] Unknown statement `continue` in `exchange` block.` No statement I found serves the next beat from an answer. With a phrase in the answer, "yes" printed "Good." and the next beat came a turn later. "no" did not stop it: "Bad." and then, on the next turn, "Three." (Scratch story.) So the flood is a chain of exchanges and not a thread. In the finished story "tell me more", which is the prompt for exactly this, is then answered "Talk to whom?" although Tull has just asked whether you want the rest.
- Final form: e041-mill-at-stonebeck.story:1042
```chord
define exchange flood-rest-one for Old Tull, passive
  answer "yes", "more", "the rest", "go on", "continue":
    phrase flood-two
    then asks flood-rest-two
  answer "no":
    phrase flood-no
end exchange
```
- Cost: one exchange for each piece of the story, and the continuation prompts are lost
- Changed the puzzle: no

### F9 — Hannah will not lie, and it weighs on her until she tells you
- Kind: said-awkwardly
- Topic: characters-and-conversation/conscience
- Construct: burdened by
- Found by: writer
- Known: K11
- First attempt:
```chord
  never lies
  burdened by the-tallowing
  about "the belts":
    phrase hannah-confesses when Hannah Sykes is breaking
```
- Final form: e041-mill-at-stonebeck.story:917
```chord
    phrase hannah-cannot-say when Hannah Sykes is watchful and puzzled
    phrase hannah-confesses when Hannah Sykes is watchful and not puzzled
    phrase hannah-has-said when Hannah Sykes is open-hearted
    change Hannah Sykes to open-hearted when not puzzled
```

### F10 — Crale walks a round, and stays while you talk to him
- Kind: wrong-silently
- Topic: world/people
- Construct: patrol with route
- Found by: writer
- Wanted: He walks from floor to floor, and when you come up to him you can ask him for his book.
- First attempt:
```chord
  a person, proper, patrol with route [the Carding Room, the Stair Foot, the First Landing, the Spinning Room]
```
- What happened: It compiled. He walks off at the end of the turn you arrive in: `> up` printed "You can see Amos Crale here.", and the next command, `> talk to crale`, printed "You can't see any such thing." The room shows a man who has already gone. Nothing in the route form makes him wait. He is now moved by a clause that does nothing while you are with him, and he starts by standing still until you have first seen him. The belts have a cousin of this: Crale puts a belt back in the same turn, and the two small tests made from `when driving` expect it to stay off, so they fail although the clause is right in play.
- Final form: e041-mill-at-stonebeck.story:1072
```chord
  on every turn while the player has seen Amos Crale and not Amos Crale is here and not gathered and one chance in 4
    select cycling
      move Amos Crale to the Spinning Room
    or
      move Amos Crale to the Weaving Room
    or
      move Amos Crale to the Carding Room
    end select
  end on
```
- Cost: he jumps between three rooms and no longer walks the stairs between them
- Changed the puzzle: no

### F11 — You understand once you have seen three things, in any order
- Kind: read-well
- Topic: flow/state-machines
- Construct: a condition trigger with an `on enter` body
- Final form: e041-mill-at-stonebeck.story:51
```chord
define machine inquiry
  starts asking

  state asking
    when reason-known: knowing

  state knowing
    on enter
      change the story to understood
      phrase the-reason
    end on
```

### F12 — A weight lifted off the ground moves nothing
- Kind: wrong-silently
- Topic: behavior/on-and-after
- Construct: a condition on an effect in an `on` clause
- Found by: writer
- Wanted: Taking a weight out of the pan tips the beam. Picking one up off the grass does not.
- First attempt:
```chord
  on the player taking
    refuse when Old Tull is minding: tull-minds
    change the pan to swinging when it is in the pan
  end on
```
- What happened: It compiled, and the pan never swung. The guide says `on` "runs before the action commits", and `refuse when` does; but a `when` on an effect in the same clause is read after the thing has moved. Smallest case (scratch story): with `on the player taking` / `change the pan to swinging when the candle is in the pan`, "Not swinging."; the same line without its `when`, "Swinging." It is the same in a trait and in a thing's own block. So each weight has to remember for itself where it was.
- Final form: e041-mill-at-stonebeck.story:164
```chord
    change it to aside when it is not in the pan
    change it to aboard when it is in the pan
```
- Cost: two states that exist only to remember where a weight was before it was taken
- Changed the puzzle: no

### F13 — Joss tells you a secret of his own accord once he trusts you
- Kind: read-well
- Topic: characters-and-conversation/initiative
- Construct: goal with `active when` and `say`
- Final form: e041-mill-at-stonebeck.story:966
```chord
  goal tell-of-the-book, high
    active when Little Joss is trusting
    say joss-book to the player
  end goal
```

### F14 — The danger is over when the wheel stops
- Kind: wrong-silently
- Topic: flow/endings
- Construct: a timer that is running when the story is won
- Found by: writer
- Wanted: You pull the lever and the story ends well.
- First attempt:
```chord
    change the story to stopped when gathered
    win joss-saved when stopped
```
- What happened: The winning text was followed, as the last line of the game, by the timer's own next turn: "Joss has stopped screaming, which is worse." An ending does not stop the timers of that turn. The line that stops the timer has to be written by hand and has to stand before the state changes.
- Final form: e041-mill-at-stonebeck.story:173
```chord
    stop the-catch when gathered
    change the story to stopped when gathered
    win joss-saved when stopped
```
- Cost: one line in an order that matters
- Changed the puzzle: no

### F15 — The number of turns is said as a word, and said when it is true
- Kind: wrong-silently
- Topic: behavior/the-statements
- Construct: `phrase … with <name> = <counter>`
- Found by: writer
- Wanted: The wheel tells you its rate: fifteen turns a minute.
- First attempt:
```chord
    phrase wheel-rate with rate = the great wheel's turns in words
```
- What happened: It compiled clean, and in play the clause failed: "One of the story's rules failed here: Field `turns in words` is not supported here." (scratch story). I found no other way to print a counter as a word. In figures, `{rate}` in `define phrases` is refused, "`{rate}` in phrase `turns-now` is not a declared phrase", though the guide shows it; `{the rate}` prints "the 15"; only `{bare rate}` prints "15". And the counter is read when the text is printed, not when `phrase` runs: `set` to 5, `phrase`, `set` to 7, `phrase` prints "First 7." and "Then 7." (scratch story). In the mill, `take all from pan` said "It settles at 0 turns a minute. That is too many." So each rate has a phrase of its own.
- Final form: e041-mill-at-stonebeck.story:478
```chord
    phrase turns-0 when the great wheel's turns is 0
    phrase turns-3 when the great wheel's turns is 3
    phrase turns-6 when the great wheel's turns is 6
    phrase turns-9 when the great wheel's turns is 9
    phrase turns-12 when the great wheel's turns is 12
    phrase turns-15 when the great wheel's turns is 15
    phrase turns-18 when the great wheel's turns is 18
    phrase turns-21 when the great wheel's turns is 21
```
- Cost: eight phrases, and the same eight lines in two places
- Changed the puzzle: no

### F16 — Use the pole, the lantern, the lever
- Kind: said-awkwardly
- Topic: vocabulary/define-action
- Construct: `use <thing>` meaning the thing's own verb
- Found by: writer
- Wanted: "Use" does whatever that thing is for.
- First attempt:
```chord
define action using
  grammar
    use the target
create the trip lever
  on the player using: the player pulls the trip lever
```
- What happened: `[analysis.act-player-actor] `the player pulls the lever` — the player cannot be made to act; an acting statement names a character.` (scratch story, in an `after` clause). So one verb cannot hand on to another for the player. Because a story verb is answered only by traits, the lever, the lantern and the pole each need a trait with one carrier, and the lantern's repeats what LIGHT already does.
- Final form: e041-mill-at-stonebeck.story:179
```chord
define trait lamp-gear
  on the player using
    refuse when it is lit: lantern-lit-already
    change it to lit
    phrase lantern-lit
  end on
end trait
```
- Cost: three traits, each with one carrier
- Changed the puzzle: no

### F17 — The mill's beat belongs to the mill
- Kind: wrong-silently
- Topic: world/regions
- Construct: `phrase` in a region's `on every turn`
- Found by: writer
- Known: K8
- First attempt:
```chord
create the Mill
  a region
  on every turn while one chance in 12
    phrase beat-hard when the sluice gate is high
```
- Final form: e041-mill-at-stonebeck.story:16
```chord
  on every turn while the player is in the Mill and not gathered and one chance in 12
    phrase beat-hard when the sluice gate is high
    phrase beat-true when the sluice gate is level
    phrase beat-slow when the sluice gate is low
  end on
```

### F18 — Records look like ink on ruled paper
- Kind: read-well
- Topic: vocabulary/define-browser-classes
- Construct: a named bracket in prose
- Final form: e041-mill-at-stonebeck.story:31
```chord
define browser classes
  ledger
  chalk
end classes
```

### F19 — Hannah carries two subjects, and goes back to each where it was left
- Kind: wrong-silently
- Topic: characters-and-conversation/conversation-threads
- Construct: two threads for one person
- Found by: writer
- Wanted: Ask about the paper, turn to Ellen, turn back, and she goes on with each.
- First attempt:
```chord
define conversation the-petition for Hannah Sykes, passive
  about "the paper", "petition"
define conversation about-ellen for Hannah Sykes, passive
  about "ellen", "the accident"
```
- What happened: It compiled. With the first thread open, `> ask hannah about ellen` printed "Hannah Sykes says, "I don't know anything about that."" about the girl who lodges with her. A plain topic row parks a passive thread; the topic of another thread does not. (The same in a scratch story with two threads of three lines.) Ellen is now a plain row with `select stopping`. A thread that has concluded gives the same "I don't know anything about that" for its own subject, so the paper needs a plain row as well, and the small test made from that row fails because the thread answers first, which is right in play.
- Final form: e041-mill-at-stonebeck.story:921
```chord
  about "ellen", "ellen firth", "the accident", "accidents":
    select stopping
      phrase ellen-one
    or
      phrase ellen-two
    or
      phrase ellen-three
    or
      phrase ellen-told
    end select
```
- Cost: the second thread is gone, and with it "tell me more" about Ellen
- Changed the puzzle: no

### F20 — Ten things in your hands
- Kind: platform-defect
- Topic: world/placing-and-wearing
- Construct: how much the player can carry
- Found by: writer
- Wanted: Put the middle weight in the pan.
- First attempt:
```chord
> put middle weight in pan
```
- What happened: The turn printed nothing at all. The player was carrying ten things, and an eleventh is refused. TAKE says "You're carrying too much already."; PUT, which takes the thing first, prints a blank line, and the run says: `blocked event "if.event.insert_blocked" rendered blank: no template registered for "if.action.inserting.container_full"`. `sharpee messages` has no such alias to reword. I found no mention of a limit in the guide pages or the primer. I took the letter out of the story, and the tallow stays on the belt, so that the player who does everything never holds more than ten.
- Final form: e041-mill-at-stonebeck.story:623
```chord
    refuse tallow-left
```
- Cost: two things you should have been able to carry
- Changed the puzzle: yes: the tallow is seen and not taken

### F21 — The gate comes down with a clang, and then Crale comes
- Kind: wrong-silently
- Topic: world/sound-music-and-images
- Construct: `heard:` line of a sound played first
- Found by: writer
- Wanted: You hear the clang, and then you read what followed from it.
- First attempt:
```chord
define sound trip-clang from "audio/trip-clang.wav"
  heard: The gate comes down on its sill with a clang you feel in your feet.
end sound
```
- What happened: `play sound` stood first in the clause, and its line was printed last in the turn, after the mill had started again. Scratch story: `play sound clang` / `phrase after-clang` prints "After the clang." and then "CLANG." The sound now has no words of its own.
- Final form: e041-mill-at-stonebeck.story:171
```chord
    play sound trip-clang
    phrase lever-early when not gathered
```
- Cost: the sound says nothing, so nobody in another room can be told of it
- Changed the puzzle: no

### F22 — Tull's weights are Tull's, however you reach for them
- Kind: said-awkwardly
- Topic: behavior/refusals
- Construct: `refuse` on taking, when PUT takes the thing first
- Found by: writer
- Known: K20
- First attempt:
```chord
  on the player taking
    refuse when Old Tull is minding: tull-minds
```
- Final form: e041-mill-at-stonebeck.story:143
```chord
  on the player inserting, giving, showing, dropping, throwing
    refuse when Old Tull is minding: tull-minds
  end on
```

### F23 — Mr Royd will not let the question go
- Kind: wrong-silently
- Topic: characters-and-conversation/exchanges
- Construct: a `blocking` exchange
- Found by: writer
- Wanted: He has asked whether that is the name, and he will talk of nothing else until you say yes or no.
- First attempt:
```chord
define exchange the-name for Mr Royd, blocking
```
- What happened: It compiled, and it does not hold the floor. Scratch story: with a `blocking` exchange open, `> ask ada about cat` printed "Cat.", and a later "yes" was still taken as the answer. The guide says "other subjects are refused until it resolves". Here that makes a "yes" typed later mean more than the player remembers, so the question itself says what "yes" will do.
- Final form: e041-mill-at-stonebeck.story:882
```chord
define exchange the-name for Mr Royd, blocking
  answer "yes", "hannah", "hannah sykes":
    lose hannah-named
  answer "no":
    phrase royd-no-name
```
- Cost: none in code; the question had to spell out its consequence
- Changed the puzzle: no

### F24 — A book that is not here
- Kind: platform-defect
- Topic: vocabulary/define-action
- Construct: a story verb with two nouns, one of them absent
- Found by: writer
- Wanted: You try to compare a book you have not got.
- First attempt:
```chord
> compare belt book with tally stick
```
- What happened: With the tally in hand and the belt book still on Crale's belt in another room, the reply was "I don't understand that." A player who has the right idea is told that the sentence is wrong. The usual reply for a thing out of sight is "You can't see any such thing."
- Final form: e041-mill-at-stonebeck.story:224
```chord
define action comparing
  grammar
    compare the item with or to or and the other
    lay the item beside or against the other
    check the item against the other
  the item must be reachable
```
- Cost: none found; the player is misled
- Changed the puzzle: no

### F25 — A choice by number
- Kind: said-awkwardly
- Topic: flow/select-on-a-value
- Construct: `select on` a counter
- Found by: writer
- Wanted: One line for each rate the wheel can turn at.
- First attempt:
```chord
    select on the great wheel's turns
      when 9
        phrase turns-9
```
- What happened: `[parse.select-arm] Expected a value after `when` in the select arm.` A number is not a value here, and the message does not say what is. `set the great wheel's turns-before to the great wheel's turns`, to notice a change, is refused as well: "takes a number — tally arithmetic is later scope".
- Final form: e041-mill-at-stonebeck.story:157
```chord
    phrase turns-3 when (it is aboard or it is in the pan) and the great wheel's turns is 3
    phrase turns-6 when (it is aboard or it is in the pan) and the great wheel's turns is 6
```
- Cost: the counter is named again on every line
- Changed the puzzle: no

### F26 — Tull knows the knot when he does not know you
- Kind: read-well
- Topic: characters-and-conversation/memory
- Construct: `has seen` and `remembers` together
- Final form: e041-mill-at-stonebeck.story:708
```chord
    phrase tull-knot when the player has seen Old Tull and not Old Tull remembers the player and Old Tull is allowing
```

### F27 — Joss tells you his name the second time you speak to him
- Kind: wrong-silently
- Topic: characters-and-conversation/greetings
- Construct: `on return:` while the talk is still open
- Found by: writer
- Known: K21
- First attempt:
```chord
define greetings for Little Joss
  first time:
    phrase joss-hides
  on return:
    phrase joss-name
```
- Final form: e041-mill-at-stonebeck.story:971
```chord
define greetings for Little Joss
  first time:
    phrase joss-hides
  on return:
    phrase joss-name
    change Little Joss to trusting
```

### F28 — The words of the turns while the belt has Joss
- Kind: read-well
- Topic: flow/timers
- Construct: a timer whose named turns speak
- Final form: e041-mill-at-stonebeck.story:70
```chord
define timer the-catch
  taken
    There is a small sound, like cloth tearing, and then Joss screams. The belt has his sleeve. It is winding him in toward the drum, a hand's breadth at a time. No one will hold that belt while the wheel is turning.
  winding
    The belt slaps and drags. Joss has his heels against the frame, and he is losing.
```

### F29 — The carding belt is idle when you arrive
- Kind: said-awkwardly
- Topic: world/starting-state
- Construct: starting a thing in a state of its own trait
- Found by: reader
- Wanted: Carding is idle when the story opens, spinning and weaving run, and two of the three weights are in the pan.
- First attempt: (the line the intent suggests)
```chord
  a thing, singular, iron-weight, starts aboard
```
- What happened: scratch copy: `[parse.starts-state] `aboard` is not a state `starts` can initialize — known states: locked, unlocked, closed, open, off, on, broken, lit, unlit`. Every carrier of a trait starts in the trait's first state, so the exceptions are set in a block at the far end of the file, away from the things they describe. The two weights already say `in the pan` in their own blocks and have to be told `aboard` as well.
- Final form: e041-mill-at-stonebeck.story:1437
```chord
  change the carding belt to idling
  change the small weight to aboard
  change the large weight to aboard
```
- Cost: three lines about 700 to 850 lines away from the things they belong to
- Changed the puzzle: no

### F30 — The tallow is on the belt and not lying in the room
- Kind: wrong-silently
- Topic: world/kinds-traits-and-settings
- Construct: `unlisted` on the thing that should not be listed
- Found by: reader
- Wanted: The tallow can be examined but is not named among the things in the room.
- First attempt: (compile 14, and still in the story)
```chord
  a thing, singular of curls of tallow, unlisted
```
- What happened: It compiled and changed nothing: the Belt Alley still prints "You can see a curl of tallow here." `unlisted` keeps a holder's contents out of the listing, and not the thing itself. That is said only in `docs/architecture/chord-grammar-changes.md`, in the row for 2026-09-06; the primer gives the bare word in a list, and no guide page has it. Nothing warns that a thing which holds nothing has no use for it. Scratch copy: `scenery` in its place does what was wanted, and the tallow can still be examined. `concealed` hides it altogether: "You can't see any such thing."
- Final form: e041-mill-at-stonebeck.story:616
```chord
create the curl of tallow aka tallow, grease, curl
  a thing, singular of curls of tallow, unlisted
```
- Cost: a listing the writer tried to remove is still there
- Changed the puzzle: no

### F31 — Some tallow
- Kind: cannot-be-said
- Topic: world/creating-things
- Construct: a substance that is neither one nor many
- Found by: reader
- Wanted: There is tallow on the belt.
- First attempt: (compiles 1 to 5)
```chord
create the tallow aka grease, smear
  a thing, singular of tallows
```
- What happened: A thing must be `singular` or `plural`, and there is no word for a substance. Scratch copy, with the thing named `the tallow`: the room prints "You can see a tallow here." The writer renamed it "the curl of tallow", and the condition on which the whole inquiry turns now asks whether a curl is found, though the player finds a belt rubbed white from edge to edge.
- Final form: e041-mill-at-stonebeck.story:43
```chord
define condition reason-known: the curl of tallow is found and the belt book is matched and the accident book is matched
```
- Cost: a name chosen for its article, used in every line about the tallow
- Changed the puzzle: no

### F32 — Hannah goes on from where she stopped
- Kind: wrong-silently
- Topic: characters-and-conversation/conversation-threads
- Construct: `on resuming:` before the next beat
- Found by: reader
- Wanted: You ask about the paper again, and she picks the subject up and goes on with it.
- First attempt: (in the story)
```chord
  on resuming:
    phrase paper-resumes
```
- What happened: `> ask hannah about the paper` prints only ""I was telling you about the paper," says Hannah, and goes on from the same word." She does not go on. The question gets the resuming line and nothing about the paper. Scratch copy: the next piece came a turn later, on `> z`. The guide says a character makes one move a turn, but its `on resuming:` is "how it is picked back up", and does not say that this line takes the place of the beat.
- Final form: e041-mill-at-stonebeck.story:951
```chord
  on resuming:
    phrase paper-resumes
```
- Cost: a sentence that is untrue when it is printed
- Changed the puzzle: no

### F33 — Everyone is in the Spinning Room when you come in
- Kind: wrong-silently
- Topic: behavior/on-and-after
- Construct: moving people into a room as the player enters it
- Found by: reader
- Wanted: You come in and find Mr Royd, Hannah and Joss there.
- First attempt: (in the story)
```chord
  after the player entering while ready-for-the-rail and understood
    move Mr Royd to the Spinning Room
```
- What happened: The room prints "You can see Little Joss here.", and the next paragraph says that Mr Royd has come up and Hannah has come down. Scratch copy: `> look` on the next turn prints "You can see Mr Royd, Hannah Sykes, and Little Joss here." The list of who is here is made before the clause runs. The room's `phrase detail while the spinning belt is idling` is judged after it: the same clause puts the belt back on, and the line about the still mules is not printed. So one description shows the room from both sides of the clause. `on the player entering` gives the same result (scratch copy).
- Final form: e041-mill-at-stonebeck.story:554
```chord
  after the player entering while ready-for-the-rail and understood
    move Mr Royd to the Spinning Room
    move Hannah Sykes to the Spinning Room
```
- Cost: none in code; the list contradicts the paragraph under it, at the story's climax
- Changed the puzzle: no

### F34 — The ruled ink is lost when you read the book
- Kind: wrong-silently
- Topic: world/brackets-in-prose
- Construct: a bracket in `readable with text`
- Found by: reader
- Wanted: The words of the records have their own look, however the player comes to read them.
- First attempt: (the line the intent suggests)
```chord
  a thing, singular, record, belt-record, readable with text "[ledger:Belts off or slipping, spinning floor.] Feb. 20."
```
- What happened: Scratch copy: it compiles, and `> read belt book` prints the bracket itself: "[ledger:Belts off or slipping, spinning floor.] Feb. 20." The guide says brackets are read "wherever a story writes prose", and this text is not among its three exceptions. In the finished story EXAMINE shows ruled ink and READ shows plain text, and each record is written out twice, once for each verb. The form that works is bare `readable` with an `on the player reading` clause, which that guide page uses without saying why. The drawing is done that way.
- Final form: e041-mill-at-stonebeck.story:785
```chord
  a thing, singular, record, belt-record, readable with text "Belts off or slipping, spinning floor. Feb. 20. March 8. March 21. April 3. April 10. In every case found to be done by some person. A. Crale."
```
- Cost: the words of three records and the petition are each written twice, and their look is lost on READ
- Changed the puzzle: no

### F35 — What you see of Joss from the stairs
- Kind: said-awkwardly
- Topic: flow/timers
- Construct: a timer turn whose words depend on where the player is
- Found by: reader
- Wanted: Each turn while the belt has Joss is told by what you can see or hear from where you are.
- First attempt: (the line the intent suggests)
```chord
  winding, while the player is in the Spinning Room
```
- What happened: Scratch copy: `[parse.timer-state] Expected a state name (one word), `meanwhile`, or `interrupted one chance in <n>` inside `define timer`.` The words under a turn are printed wherever the player stands. The way to the lever leaves the room at once, so on the winning play "Joss has his heels against the frame, and he is losing." is printed at the Stair Foot, two rooms and a floor away. Scratch copy: `meanwhile` with `phrase wind-a when the-catch is winding and the player is in the Spinning Room` works, but it takes the words out of the turns that F28 praises and names each turn a second time.
- Final form: e041-mill-at-stonebeck.story:73
```chord
  winding
    The belt slaps and drags. Joss has his heels against the frame, and he is losing.
```
- Cost: lines of sight that are wrong on the way to the lever
- Changed the puzzle: no

### F36 — What you are carrying
- Kind: platform-defect
- Topic: world/placing-and-wearing
- Construct: the inventory list's articles
- Found by: reader
- Known: K10
- First attempt:
```chord
> i
```
- Final form: e041-mill-at-stonebeck.story:801
```chord
create the meeting list aka list
  a thing, singular, record, meeting-record, readable with text "Evenings, at seven. Feb. 17. March 3. March 17. March 31. April 14."
```

### F37 — You put everything down
- Kind: platform-defect
- Topic: world/placing-and-wearing
- Construct: `drop all`, one line for each thing
- Found by: reader
- Wanted: A sentence for each thing you put down.
- First attempt: (from the play script)
```chord
> drop all
```
- What happened: It prints "a meeting list: Dropped.", "a drawing: Dropped." and eight more, each starting with a small letter and an article, like a label. `take all from pan`, in the same branch, prints whole sentences: "You take the small weight from the pan."
- Final form: e041-mill-at-stonebeck.story:740
```chord
create the middle weight aka fourteen, fourteen-pound weight, 14
  a thing, singular, iron-weight
```
- Cost: none in code
- Changed the puzzle: no

### F38 — A book that has not been compared yet
- Kind: said-awkwardly
- Topic: world/states
- Construct: naming the first of two states when it only means "not yet"
- Found by: reader
- Wanted: The story remembers that you have laid this book against the tally.
- First attempt: (compile 1)
```chord
  states: unmatched, matched
```
- What happened: `[analysis.negated-state] `unmatched` names the absence of `matched`, not a condition of belt book. Name what it IS when not matched — feedable's answer was `hungry`/`content`.` Nothing is true of the book before it is compared, so the writer chose `alone`, which no line of the story ever reads. The message explains itself by a trait, `feedable`, that this author has never met.
- Final form: e041-mill-at-stonebeck.story:786
```chord
  states: alone, matched
```
- Cost: a word invented for a fact nobody asks about, on two things
- Changed the puzzle: no
