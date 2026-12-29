# The False Door: friction log

### F1 — The sky, named once for each time of day
- Kind: wrong-silently
- Topic: vocabulary/define-phrase
- Construct: a marker in a description that names a phrasebook key
- Found by: writer
- Wanted: Every outdoor room mentions the sky, and one word in the room text brings the sky of the hour.
- First attempt:
```chord
define phrasebook dusk-sky while dusk
  sky:
    The sun has gone behind the high desert, and the whole west is the red of a cut fig
end phrasebook

  The quay is east. {sky}.
```
- What happened: It compiled gate-clean, and every room printed the marker as typed: `The canal path is east. {sky}.` In a scratch story `phrase spoken` found the same kind of entry in the same book ("Spoken from the book."), and `{sky}` in the room did not, even in a book with no `while`. The define-phrasebook guide page says "or a `{vane-mood}` marker in prose".
- Final form: e014-the-false-door.story:104
```chord
define phrase sky-dawn while dawn
  A line of light lies along the eastern bank, and the first birds are quarrelling in the reeds
end phrase

  The quay is east. {sky-afternoon}{sky-dusk}{sky-night}{sky-dawn}.
```
- Cost: four markers in each of the outdoor rooms and in the sky itself, where one was meant
- Changed the puzzle: no

### F2 — A stranger who says nothing to anyone but a priest
- Kind: said-awkwardly
- Topic: characters-and-conversation/exchanges
- Construct: one requirement in front of a person's whole topic table
- Found by: writer
- Wanted: Whatever you ask him, he turns his face to the wall unless you wear the leopard skin.
- First attempt:
```chord
  on the player asking, telling, talking
    the player must wear the leopard skin: stranger-turns-away
  end on
```
- What happened: The clause answered `talk to stranger`, and every topic row went round it: with bare shoulders, `ask stranger about names` gave "The Scribe of the Nine has cut eight," he says. The topic-tables page does say a hit row owns the response, so the gate has to be written on every row and on every answer of the exchange. `then asks` takes no `when`, so he still asks his question of someone he is refusing to see. The compiler had no remark about an `asking` clause that the table almost always overrides. He also performed a manner beat ("He says it to the wall, in the voice of a man reading an inscription.") and then said nothing, until the manner got the same condition.
- Final form: e014-the-false-door.story:999
```chord
  about "the bread", "the offerings":
    phrase stranger-turns-away when not robed
    phrase stranger-on-bread when robed
  about "the names", "the door", "the false door", "the nine":
    phrase stranger-turns-away when not robed
    phrase stranger-on-names when robed
```
- Cost: the same line written eleven times, a named condition, and the condition again on every other line
- Changed the puzzle: no

### F3 — Hor goes round again if he found you
- Kind: wrong-silently
- Topic: characters-and-conversation/goals
- Construct: a goal that becomes active a second time
- Found by: writer
- Wanted: Hor walks his round at dusk, and walks it again for as long as somebody is about in the chapel.
- First attempt:
```chord
  goal walk-round, high
    active when dusk and Hor is awake
    move to the Pillared Hall
    move to the Offering Chamber
    move to the Pillared Hall
    move to the Statue Niche
    move to the Guard Hut
  end goal
```
- What happened: The first round was perfect. A player who had been sent out once and then hid properly waited fourteen turns and nobody came: a goal that has reached its last step never runs again, even after its `active when` has become false and then true. The game could not be finished from there. The goals page does not say that a goal is spent.
- Final form: e014-the-false-door.story:751
```chord
define timer round for Hor
  setting-out
  in-the-street
  at-the-door
  meanwhile
    Hor goes south when Hor's round is setting-out
    Hor goes west when Hor's round is in-the-street
    Hor goes west when Hor's round is at-the-door
```
- Cost: ten named turns and ten compass directions in place of five lines that named rooms; the rooms are no longer named at all
- Changed the puzzle: no

### F4 — Coming out from behind the statue by walking away
- Kind: platform-defect
- Topic: world/people
- Construct: hiding-spot, and `can see` after the player leaves the room
- Found by: writer
- Wanted: The player is hidden while behind the statue, and not after walking off.
- First attempt:
```chord
  on every turn while dusk and Hor is in the Tomb and Hor can see the player
    phrase hor-catches-you
    move the player to the Forecourt
  end on
```
- What happened: `hide behind statue`, `north`, `west`, and the player stands in the Offering Chamber in front of the guard, unseen. `look` there ends with "(You're hiding behind the seated statue.)", two rooms from the statue. The stdlib hiding page flags that walking does not break concealment; no diagnostic does, and no statement brings the player out.
- Final form: e014-the-false-door.story:746
```chord
define condition hor-finds-you: (Hor is in the Statue Niche and Hor can see the player) or (Hor is in the Pillared Hall and the player is in the Pillared Hall) or (Hor is in the Offering Chamber and the player is in the Offering Chamber)
```
- Cost: a condition that lists the rooms, because `can see` is only true to life in one of them; the wrong "(You're hiding" line still prints
- Changed the puzzle: no

### F5 — A thread that has not opened yet
- Kind: wrong-silently
- Topic: characters-and-conversation/continuation-prompts
- Construct: opens when on a conversation that claims a topic
- Found by: writer
- Wanted: Hor talks about his watch only once he has been woken.
- First attempt:
```chord
define conversation the-long-watch for Hor
  about "the watch", "guarding", "his work", "tombs"
  opens when Hor is awake
  beat:
    phrase hor-watch-first
```
- What happened: Asked about the watch while asleep, he told the story and snored in the same turn: "Eleven years," says Hor. ... "Hor snores, and the palm roof trembles." In a scratch story the thread ran to its conclusion with `opens when` false throughout. With the `about` line taken out it stayed shut, so asking about a claimed topic is what goes round the gate. The threads page says `opens when` "gates it from starting at all".
- Final form: e014-the-false-door.story:783
```chord
  opens when Hor is awake
  beat, when Hor is awake:
    phrase hor-watch-first
  beat, when Hor is awake:
    phrase hor-watch-second
```
- Cost: the gate is written three times
- Changed the puzzle: no

### F6 — Not in the chapel, or not with your father there: which refusal comes first
- Kind: wrong-silently
- Topic: behavior/requirements
- Construct: order of must and refuse when in a define action
- Found by: writer
- Wanted: Speaking the names in the wrong place says that it is the wrong place, and only in the chamber do you hear who is missing.
- First attempt:
```chord
  the player must be in the Offering Chamber: not-here
  the player must have the woven band: names-missing-one
  the player must wear the leopard skin: not-as-a-girl
  the stranger must be in the Offering Chamber: ninth-not-here
  refuse when father-is-away: father-not-here
```
- What happened: Out in the street, without the band or the skin, the answer was the last line's: "Not without your father." A scratch story with one `must` above one `refuse when` did the same. All the `refuse when` lines run before all the `must` lines, whatever order they are written in, and nothing says so. I had only used `refuse when` because of F7.
- Final form: e014-the-false-door.story:1085
```chord
  the stranger must be in the Offering Chamber: ninth-not-here
  the priest must be in the Offering Chamber: father-not-here
```
- Cost: an order that cannot be seen in the source
- Changed the puzzle: no

### F7 — Ankhu must be in the room
- Kind: diagnostic-misled
- Topic: behavior/requirements
- Construct: must with a proper name as its subject
- Found by: writer
- Wanted: The names cannot be spoken until Ankhu is in the chamber.
- First attempt:
```chord
  Ankhu must be in the Offering Chamber: father-not-here
```
- What happened: ``error [parse.unknown-statement] Unknown statement `Ankhu` in `action` block.`` The guide says the subject opens the line in lower case, and that a name is allowed; for a person who has only a name both cannot be true. The message does not mention the capital letter.
- Final form: e014-the-false-door.story:1086
```chord
  the priest must be in the Offering Chamber: father-not-here
```
- Cost: an alias, `aka father, priest`, put to a use the reader has to look up
- Changed the puzzle: no

### F8 — Credit that belongs to the thing put right
- Kind: wrong-silently
- Topic: world/scores-live-on-owners
- Construct: awarding another thing's score from a trait
- Found by: writer
- Wanted: The credit for the reading belongs to the ring, and it is earned at the quay stela.
- First attempt:
```chord
create the strange ring aka ring, name ring, loop
  score ring-read worth 15

define trait ring-of-hotepib
  on the player comparing
    award ring-read
```
- What happened: ``error [analysis.unknown-score] `ring-read` is not a declared score of this owner or the story — did you mean `ring-read`?.`` The suggestion is the word I wrote. So I wrote `award the strange ring's ring-read`, which compiled gate-clean, and the game then stopped the clause at that line: "One of the story's rules failed here: Only `award <score-name>` is supported (expression awards are later scope). (line 694)".
- Final form: e014-the-false-door.story:11
```chord
  score offering-made worth 15
  score unseen worth 10
  score ring-read worth 15
  score slot-found worth 15
  score called-by-name worth 15
```
- Cost: five of the six scores live in the header, and only Tia's belongs to its owner
- Changed the puzzle: no

### F9 — Waking a man
- Kind: wrong-silently
- Topic: behavior/on-and-after
- Construct: a person's own `on` clause for an action the story has to define
- Found by: writer
- Wanted: Shaking Hor's foot wakes him up.
- First attempt:
```chord
  on the player waking
    refuse when Hor is awake: hor-is-up
    change Hor to awake
    phrase hor-wakes
  end on
```
- What happened: Gate-clean both ways, and dead both ways. With no `waking` action in the story, `wake hor` is "I don't understand that." With `define action waking` added, the clause is passed over and the action's own miss line answers: "There is nobody asleep there." The primer promises `analysis.story-action-on-clause` for the second. A clause for another unknown word behaves differently again: `on the player waiting` on a room compiles and then the story does not load ("no standard action consults `if.action.waiting`").
- Final form: e014-the-false-door.story:1051
```chord
define trait sleeper
  on the player waking
    refuse when Hor is awake: hor-is-up
    change Hor to awake
    phrase hor-wakes
  end on
end trait
```
- Cost: a trait with one carrier, which has to call him by name because a trait's own `states:` would clash with his
- Changed the puzzle: no

### F10 — The flake is compared with the stone
- Kind: wrong-silently
- Topic: vocabulary/define-action
- Construct: a trait on the second noun of a story action
- Found by: writer
- Wanted: `compare flake with stela`, and the stone answers.
- First attempt:
```chord
define action comparing
  grammar
    compare or match the item with or to the target
  the target must be reachable
  otherwise refuse no-ring-there

define trait ring-of-hotepib
  on the player comparing
```
- What happened: Standing in front of the stela: "There is no ring on that." Only the first noun's traits are asked. Nothing at compile time says that a clause on a thing in the second seat will not run. What fixed it was a shorter grammar line above the long one, which gives `the target` the first seat for both.
- Final form: e014-the-false-door.story:1170
```chord
  grammar
    compare or match the target
    compare or match the item with or to the target
    hold the item against the target
```
- Cost: the first line has to stay first, and it looks like a mere shorthand
- Changed the puzzle: no

### F11 — The words of the offering
- Kind: cannot-be-said
- Topic: vocabulary/define-action
- Construct: a story grammar line beginning with say
- Found by: writer
- Wanted: The player types the formula itself: say an offering which the king gives.
- First attempt:
```chord
define action reciting
  grammar
    recite
    say an offering which the king gives
```
- What happened: The game answered "No one has asked you anything." A scratch story with only that line did the same. The define-action page says the line that spells out more of what was typed wins, whatever its tier, and this one spells out all of it. `say iru`, two words, does reach its story action.
- Final form: e014-the-false-door.story:1203
```chord
define action reciting
  grammar
    recite
    recite or say or speak [the] words or formula or offering
```
- Cost: the player types RECITE THE WORDS and the formula is quoted back
- Changed the puzzle: yes, a little: the player no longer has to know the words

### F12 — Setting light to the incense
- Kind: wrong-silently
- Topic: behavior/on-and-after
- Construct: a phrase in an `on` clause for a standard action the thing cannot take
- Found by: writer
- Wanted: A censer with two states, cold and smoking, that is lit from the lamp and gives smoke, not light.
- First attempt:
```chord
  states, reversible: cold, smoking

  on the player lighting
    the oil lamp must be lit: no-flame
    change the censer to smoking
    phrase smoke-rises
  end on
```
- What happened: The refusals in the clause all worked, so it looked right, and then the success answered "The censer isn't something you can light." and changed nothing. The clause runs its refusals and then the standard action turns the thing down.
- Final form: e014-the-false-door.story:357
```chord
  a thing, singular, light-source, starts unlit

  after the player lighting
    change the offering table to censed when the offering table is bare
  end after
```
- Cost: the smouldering censer now lights a dark room as well as the lamp does
- Changed the puzzle: no

### F13 — Six names, then seven, then eight
- Kind: diagnostic-misled
- Topic: flow/select-with-a-strategy
- Construct: select on the story's state
- Found by: writer
- Wanted: What the door says depends on the time of day.
- First attempt:
```chord
    select on the story's state
      when afternoon
        phrase six-names
      when dusk
        phrase seven-names
```
- What happened: ``error [analysis.unknown-entity] No entity named `story` — did you mean `stars`?.``, four times. A thing's state can be selected on and the story's cannot, and the message offers the night sky.
- Final form: e014-the-false-door.story:593
```chord
    phrase six-names when afternoon
    phrase seven-names when dusk
    phrase eight-names when night or dawn
```
- Cost: none in the end; three lines, and they read better
- Changed the puzzle: no

### F14 — A test that pours a jar it is not holding
- Kind: platform-defect
- Topic: tooling/sharpee-test
- Construct: a derived test for a verb whose noun must be held
- Found by: check
- Wanted: The refusal for pouring the beer in the wrong place is tested as it plays.
- First attempt:
```chord
define action pouring
  grammar
    pour [out] the item
  the item must be held
```
- What happened: `FAILED derived rule test: beer jar · on pouring · refused not-here`, "Parse failed: SCOPE_VIOLATION". The test puts the player in the Bakehouse with the jar on its shelf and does not hand it over, though the action says it must be held. In play the clause works.
- Final form: e014-the-false-door.story:1191
```chord
  the item must be held
  otherwise refuse cannot-pour
```
- Cost: one accepted failure in the puzzles file
- Changed the puzzle: no

### F15 — A step out of order spoils the offering
- Kind: said-awkwardly
- Topic: behavior/refusals
- Construct: a refusal that also changes something
- Found by: writer
- Wanted: Setting down the bread before the incense is refused, and the table is cleared so that you begin again.
- First attempt:
```chord
  on the player putting the offering table
    refuse when the offering table is bare: bread-too-soon
    change the offering table to bare
  end on
```
- What happened: I wrote this and did not compile it, because the primer rules it out: a refusal ends the clause, so nothing can be undone together with it, and an effect above it is `analysis.refusal-after-mutation`. The bread has to be allowed down and then handed back, and the player reads both: "You put the offering bread on the offering table." and then "You take it back, wipe the table with your sleeve, and begin again." With dirty hands or a jar poured too soon I settled for a plain refusal that leaves the earlier steps standing.
- Final form: e014-the-false-door.story:210
```chord
    phrase bread-too-soon when the offering table is bare
    move the offering bread to the player when the offering table is bare
    phrase bread-set-down when the offering table is censed
    change the offering table to fed when the offering table is censed
```
- Cost: two outcomes told apart by a `when` on every line
- Changed the puzzle: yes: only a real mistake with the bread is undone; the others are stopped before they happen

### F16 — Tia hands over the band
- Kind: platform-defect
- Topic: behavior/the-statements
- Construct: an acting statement whose other noun is the player
- Found by: writer
- Wanted: Tia gives you the band.
- First attempt:
```chord
    Tia gives the woven band to the player when Tia is fretting
```
- What happened: "Tia gives the woven band to Merit." The player is Merit, and everywhere else she is "you". In a scratch story `Hor takes the band` printed "Taken.", as if the player had done it, and `Hor goes east` printed nothing with the player watching, though the statements page says the player sees the act in the third person.
- Final form: e014-the-false-door.story:934
```chord
    move the woven band to the player when Tia is fretting
```
- Cost: she no longer does it; it is done to the band, and the phrase has to carry the giving
- Changed the puzzle: no

### F17 — What the guard says as he puts you out
- Kind: wrong-silently
- Topic: flow/timers
- Construct: a phrase in a person's own clause when he and the player are in different rooms at the end of the turn
- Found by: writer
- Wanted: Hor catches you, says his piece, and you are in the forecourt.
- First attempt:
```chord
  on every turn while dusk and Hor is in the Tomb and Hor can see the player
    phrase hor-catches-you
    move the player to the Forecourt
  end on
```
- What happened: In Hor's own block the player was moved and the words were lost: "Time passes..." and then the Forecourt. The phrase is written above the move, and he was in the room when he said it. The same thing took the nightfall text out of `when round expires`, because Hor was at his hut by then.
- Final form: e014-the-false-door.story:71
```chord
define sequence the nightfall
  when the story becomes night
    phrase night-falls
end sequence
```
- Cost: Hor's own act moved to the story header, and a sequence of one step
- Changed the puzzle: no

### F18 — Two sounds, never the same twice running
- Kind: cannot-be-said
- Topic: flow/select-with-a-strategy
- Construct: random choice without a repeat
- Found by: writer
- Wanted: The loom and the wind make small sounds in no order, never the same one twice running.
- First attempt:
```chord
define phrase wind-sounds, randomly
```
- What happened: "The wind picks up a handful of sand, and puts it down again." on the Causeway, and the same line one turn later at the Boundary. None of the five strategies is random without repeating.
- Final form: e014-the-false-door.story:1238
```chord
define phrase wind-sounds, cycling
```
- Cost: the sounds come in a fixed order
- Changed the puzzle: no

### F19 — The king is named, or he is not
- Kind: said-awkwardly
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: phrase-overlap between the two states of one other thing
- Found by: writer
- Known: K16
- First attempt:
```chord
    phrase ankhu-which-king when the strange ring is unread
    phrase ankhu-remembers when the strange ring is known
```
- Final form: e014-the-false-door.story:860
```chord
    phrase ankhu-which-king when not king-is-named
    phrase ankhu-remembers when king-is-named
```

### F20 — A lie that weighs on her
- Kind: wrong-silently
- Topic: characters-and-conversation/conscience
- Construct: burdened by, and is breaking
- Found by: writer
- Known: K11
- First attempt:
```chord
  knows the-secret, witnessed, certain
  burdened by the-secret

  about "bread":
    phrase lies when Tia is not breaking
    phrase tells when Tia is breaking
```
- Final form: e014-the-false-door.story:906
```chord
  states: cheery, fretting, unburdened
```

### F21 — The old man has a name now
- Kind: cannot-be-said
- Topic: world/people
- Construct: a person whose name changes during play
- Found by: writer
- Wanted: Once he has answered to his name, the game calls him Iru.
- First attempt:
```chord
  room name while the stranger is called:
    Iru
```
- What happened: In a scratch story: ``error [analysis.room-name-owner] `room name` belongs on a room, in a `rooms` group, or on an `enterable` thing``. I found no other form for a person: the name on the `create` line is fixed, and the guide says `proper while ...` is rejected. After he has turned round and spoken, the room still says "You can see a stranger here."
- Final form: e014-the-false-door.story:956
```chord
create the stranger aka man, old man
```
- Cost: the point of the story is that he gets his name back, and the game never uses it outside my own prose
- Changed the puzzle: no

### F22 — A sentence that is there only sometimes, at the end of a paragraph
- Kind: said-awkwardly
- Topic: vocabulary/define-phrase
- Construct: full stop after a gated marker
- Found by: writer
- Wanted: The chamber's description gains a last sentence once the bread is gone.
- First attempt:
```chord
define phrase bread-gone while the crumbs is in the Offering Chamber
  The bread is gone. White crumbs lie on the floor
end phrase
```
- What happened: The guide says a fragment has no trailing full stop, because the platform owns the join. At the end of a paragraph nobody adds one: "White crumbs lie on the floor" and nothing after. A full stop in the room's own text would be left behind when the sentence is not there. With the stop put in the fragment it compiles without a word and reads correctly. The condition also has to say `the crumbs is in`: the grammar gives `are` only before a state.
- Final form: e014-the-false-door.story:1222
```chord
define phrase bread-gone while the crumbs is in the Offering Chamber
  The bread is gone. White crumbs lie on the floor.
end phrase
```
- Cost: a rule of the guide broken to get a full stop, and "the crumbs is"
- Changed the puzzle: no

### F23 — The chapel door stands open
- Kind: diagnostic-misled
- Topic: world/doors
- Construct: starts open on a door
- Found by: writer
- Wanted: A door that is open when the story begins.
- First attempt:
```chord
create the chapel door
  a door, singular, starts open
```
- What happened: ``error [analysis.starts-state-pairing] `starts open` requires `openable` composed on this entity.`` The doors page says a door starts closed and that `starts open` overrides it, with no mention of `openable`, and that OPEN and CLOSE work with one declaration.
- Final form: e014-the-false-door.story:509
```chord
create the chapel door
  a door, singular, openable, starts open
```
- Cost: one word
- Changed the puzzle: no

### F24 — The band that can be read
- Kind: platform-defect
- Topic: vocabulary/define-action
- Construct: readable without a text
- Found by: writer
- Wanted: Reading the band shows the nine names that its description gives.
- First attempt:
```chord
create the woven band aka band, belt
  a thing, singular, readable

  A belt of white linen with a pattern in blue. When you turn it to the light, the pattern is writing.
```
- What happened: `read band` printed "The woven band reads:" and an empty line. The bare word `readable` compiles without a warning.
- Final form: e014-the-false-door.story:915
```chord
  a thing, singular, readable with text "Meru, Khui, Ipi, Heti, Nefu, Djau, Sebi, Tjeti, Iru."
```
- Cost: none, once the setting was found on another page
- Changed the puzzle: no

### F25 — Ankhu asks what has changed
- Kind: read-well
- Topic: characters-and-conversation/exchanges
- Construct: then asks, with a yes and a no
- Final form: e014-the-false-door.story:887
```chord
define exchange has-it-changed for Ankhu, assertive
  answer "yes", "aye", "six", "it has changed":
    phrase ankhu-is-told
    make Ankhu know new-names, told, certain
    change Ankhu to frightened
  answer "no", "nay", "nothing":
    phrase ankhu-is-soothed
```

### F26 — What happens by itself when the light changes
- Kind: read-well
- Topic: flow/sequences
- Construct: when the story becomes, then turns later
- Final form: e014-the-false-door.story:76
```chord
define sequence the morning
  when the story becomes dawn
    phrase first-birds
      Somewhere above, very small, a bird tries one note.
  3 turns later
    phrase bakers-smoke
```

### F27 — Tia's hands give her away
- Kind: read-well
- Topic: characters-and-conversation/manner
- Construct: manner on a declared state
- Final form: e014-the-false-door.story:948
```chord
define manner for Tia
  when Tia is cheery:
    beat "The shuttle does not stop while she talks."
  when Tia is fretting:
    beat "She looks at the door before she looks at you."
```

### F28 — Hor may tell only what you have seen
- Kind: read-well
- Topic: world/people
- Construct: has seen, as a condition
- Final form: e014-the-false-door.story:777
```chord
define condition has-met-him: Merit has seen the stranger
```

### F29 — The hours of the night
- Kind: read-well
- Topic: flow/timers
- Construct: named turns that speak
- Final form: e014-the-false-door.story:54
```chord
define timer small-hours
  settling
    The dark settles. You can hear your own ears.
  listening
    Something small runs along the foot of a wall and stops.
  scraping
    Stone moves on stone in the offering chamber, slowly, by somebody who has oiled it.
end timer
```

### F30 — Where the intent and the code part company
- Kind: said-awkwardly
- Topic: vocabulary/define-action
- Construct: the same effects on two traits' clauses and on two ways of saying a thing
- Found by: writer
- Wanted: The smoke finds the slot whether you look at the wall or hold the censer to it, and the stranger hears his name whether you say it or tell it to him.
- First attempt:
```chord
  on the player examining, searching, censing
    phrase smoke-shows-slot when smoke-leans
    phrase plain-wall when not smoke-leans
```
- What happened: Not compiled in that form. The two ways need different words when there is no smoke, so they are two clauses, and a body of statements cannot be named and used twice: five lines that find the slot stand in both. In the same way the four lines that call Iru stand in his `about "iru"` row and in the action for `say iru`. Other places where the game differs from the intent: Ankhu lifts a seal and does not unbar the chest; Iru goes to the door by himself at once and does not wait to walk with you; the names are spoken when both men have arrived, which the player learns only from my own arrival lines.
- Final form: e014-the-false-door.story:1132
```chord
    move the hidden slot to the Offering Chamber when smoke-leans
    move the sliding block to the Offering Chamber when smoke-leans
    award slot-found when smoke-leans
    change the west wall to cracked when smoke-leans
```
- Cost: nine lines written twice
- Changed the puzzle: no

### F31 — Hor tells his life story to somebody he cannot see
- Kind: platform-defect
- Topic: characters-and-conversation/conversation-threads
- Construct: a thread that opens to a hidden player
- Found by: reader
- Wanted: If you are hiding in the statue niche he goes by.
- First attempt: the line in the story, which carries the intent's "he starts conversations himself":
```chord
define conversation the-long-watch for Hor
  opens when Hor is awake
```
- What happened: The play script wakes Hor in the afternoon, so his talk is used up by dusk. In a scratch copy the same winning play without `wake hor` gave this, with the player behind the statue: "Good evening, lady," says Hor to the statue, and the light goes away again. Then, in the same turn: "Eleven years," says Hor. "Eleven years I have guarded this street, and nobody has stolen anything." The clause above it had just tested `not Hor can see the player` and found it true. The threads page does not say that a thread starts for a player the person cannot see. Hor also stops in the forecourt to begin the story in the middle of his round.
- Final form: e014-the-false-door.story:781
```chord
define conversation the-long-watch for Hor
  about "the watch", "guarding", "his work", "tombs"
  opens when Hor is awake
```
- Cost: the scene the hiding puzzle is built on is spoiled for every player who never woke him; the gate would have to mention hiding and dusk by hand
- Changed the puzzle: no

### F32 — The donkey nobody hears about
- Kind: wrong-silently
- Topic: characters-and-conversation/initiative
- Construct: when the subject changes, on a turn of silence
- Found by: reader
- Wanted: When he is awake he starts conversations himself and wanders off the subject.
- First attempt: the lines in the story:
```chord
  on silence, when Hor is awake:
    phrase hor-wanders
  when the subject changes, when Hor is awake:
    phrase hor-changes-back
```
- What happened: The first row never spoke in the whole played output. On WAIT after WAIT, with no subject raised, the second one did: "What I was going to say," says Hor, "was about the donkey." The donkey has not been mentioned. In a scratch copy with the second row taken out, the first row spoke: "I had a donkey once that could count," says Hor, to nobody. The initiative page says the first matching row in the file runs, and that the second occasion is "when the talk turns".
- Final form: e014-the-false-door.story:801
```chord
define initiative for Hor
  on silence, when Hor is awake:
    phrase hor-wanders
  when the subject changes, when Hor is awake:
    phrase hor-changes-back
end initiative
```
- Cost: one written line is never seen, and the other answers a remark that was not made
- Changed the puzzle: no

### F33 — Tia's hands change before she has told the lie
- Kind: wrong-silently
- Topic: characters-and-conversation/manner
- Construct: manner chosen after the row's change
- Found by: reader
- Wanted: She lies about the bread, and the lie works on her, and she grows uneasy.
- First attempt: the lines in the story:
```chord
    phrase tia-lies when Tia is cheery
    phrase tia-nearly when Tia is fretting
    phrase tia-bread-now when Tia is unburdened
    change Tia to fretting when Tia is cheery
```
- What happened: The lie is printed under the wrong beat: "She looks at the door before she looks at you." and then "Khenu was a big man," says Tia, much too fast. The `change` stands below the phrase, but the beat is chosen after it. In a scratch copy without the `change` line the same turn began "The shuttle does not stop while she talks." The manner page does not say which state counts.
- Final form: e014-the-false-door.story:926
```chord
    phrase tia-lies when Tia is cheery
    phrase tia-nearly when Tia is fretting
    phrase tia-bread-now when Tia is unburdened
    change Tia to fretting when Tia is cheery
```
- Cost: the player is shown she is lying before she lies, and the beat written for the lie is not used on it
- Changed the puzzle: no

### F34 — The stranger's question has no words
- Kind: wrong-silently
- Topic: characters-and-conversation/exchanges
- Construct: then asks, where no phrase holds the question
- Found by: reader
- Wanted: Once he answers, he asks you a question back, and waits for your reply.
- First attempt: the lines in the story:
```chord
    phrase stranger-title when robed
    then asks who-sends-you
```
- What happened: `ask stranger about himself` prints only "I am the Sole Companion of the Stone." The exchange opens and nothing is asked. The play script then types `khenu`, an answer to a question the player never sees. An exchange has a name and answers and no place for its question, so the words must be put in some phrase above it, as they are for Ankhu ("Has something changed?") and Hor ("Shall I go on?"). Neither the compiler nor the exchanges page says so.
- Final form: e014-the-false-door.story:1030
```chord
define exchange who-sends-you for the stranger, passive
  answer "khenu", "the dead":
    phrase stranger-laughs when robed
    phrase stranger-turns-away when not robed
```
- Cost: four written answers that a player can reach only by guessing
- Changed the puzzle: no

### F35 — Telling is the same as asking
- Kind: cannot-be-said
- Topic: behavior/topic-tables
- Construct: one topic row for ASK and TELL
- Found by: reader
- Wanted: When you tell him about the new names he is frightened, and then he trusts you.
- First attempt: suggested by the intent, not compiled:
```chord
define topics for Ankhu
  telling about "the names": phrase ankhu-is-told
```
- What happened: The topic-tables page says one block serves both ASK and TELL, and that a row that matches owns the response, so a clause on telling is never reached. In a scratch copy `tell ankhu about names` printed "Five names below Khenu's," your father says. "There have always been five. His sons." The player has told him and he answers as if asked. With Tia it goes the other way: the row she answers with "You tell her about the names, one after another" also runs on `ask tia about names`.
- Final form: e014-the-false-door.story:855
```chord
  about "the names", "the door", "the false door", "the new names":
    phrase ankhu-names-same when not told-of-names
    then asks has-it-changed
```
- Cost: a question and a YES stand in for telling him
- Changed the puzzle: yes, a little: he is told by answering him, not by telling him

### F36 — What Ankhu believes about the door
- Kind: cannot-be-said
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: changing or testing a belief declared with thinks
- Found by: reader
- Wanted: He believes the names are unchanged until you tell him.
- First attempt: suggested by the intent, compiled in a scratch copy:
```chord
define condition told-of-names: Ankhu thinks the list-of-names is changed

    make Ankhu think the list-of-names is changed, certain, told
```
- What happened: ``error [parse.make-verb] Expected `wear`, `take off`, `know`, `remember`, `forget`, `stop remembering` or `start remembering` after the actor in the `make` statement.`` and ``error [analysis.unknown-entity] No entity named `Ankhu thinks the list-of-names`.`` The `thinks` line can be declared, and I found no form that reads it or changes it. The writer kept it and added a second piece of knowledge, `new-names`, that does the work. In a scratch copy with the `thinks` line and its fact taken out, the played output was the same, line for line.
- Final form: e014-the-false-door.story:885
```chord
define condition told-of-names: Ankhu knows new-names
```
- Cost: a fact and a belief that do nothing, and he still believes the names unchanged after he has been told
- Changed the puzzle: no

### F37 — One outcome, written as a condition on every line
- Kind: two-ways
- Topic: behavior/the-when-suffix
- Construct: when on each statement, or while on two clauses
- Found by: reader
- Wanted: A few turns later it is night, and you hear stone move in the offering chamber, and the bread is gone.
- First attempt: the lines in the story:
```chord
  when small-hours expires
    phrase nothing-stirs when watcher-in-the-way
    restart small-hours when watcher-in-the-way
    phrase bread-is-taken when not watcher-in-the-way
    remove the offering bread when not watcher-in-the-way
```
- What happened: The plainer form was there. In a scratch copy, `when small-hours expires, while watcher-in-the-way` and a second clause `when small-hours expires, while not watcher-in-the-way`, with bare statements in each, compiled and played the same. The same change to `when round expires` worked too. The while page describes the gate. The primer sends the writer the other way: a clause with two outcomes "puts a `when` on every line". It cannot be done everywhere: two `on the player examining, searching` clauses with opposite gates in the trait `draughty` are ``analysis.duplicate-clause``, "a second one would silently mask it", so the smoke still needs a condition on every line.
- Final form: e014-the-false-door.story:24
```chord
  when small-hours expires
    phrase nothing-stirs when watcher-in-the-way
    restart small-hours when watcher-in-the-way
    phrase bread-is-taken when not watcher-in-the-way
    remove the offering bread when not watcher-in-the-way
```
- Cost: twelve suffixes in these two clauses, where four gates would do
- Changed the puzzle: no

### F38 — The wall must crack last
- Kind: wrong-silently
- Topic: behavior/the-when-suffix
- Construct: a condition read again on every line
- Found by: reader
- Wanted: The smoke bends into a crack behind the linen hanging. Behind it is a slot, and beside the slot a block that slides.
- First attempt: the same lines in the order a reader might expect, tried in a scratch copy:
```chord
    phrase smoke-shows-slot when smoke-leans
    change the west wall to cracked when smoke-leans
    move the hidden slot to the Offering Chamber when smoke-leans
    move the sliding block to the Offering Chamber when smoke-leans
```
- What happened: It compiled without a word. The smoke found the slot, and then `examine slot` and `push block` both said "You can't see any such thing." and the story could not be finished. `smoke-leans` asks whether the wall is whole, and it is read afresh on each line, so the `change` turns off everything below it. The when-suffix page does not say so.
- Final form: e014-the-false-door.story:1132
```chord
    move the hidden slot to the Offering Chamber when smoke-leans
    move the sliding block to the Offering Chamber when smoke-leans
    award slot-found when smoke-leans
    change the west wall to cracked when smoke-leans
```
- Cost: an order that matters and looks like chance, here twice, and again in Tia's rows
- Changed the puzzle: no

### F39 — A sketch is a flake
- Kind: said-awkwardly
- Topic: vocabulary/define-action
- Construct: an empty trait to name one thing in an action
- Found by: reader
- Wanted: You draw it on a flake of limestone with charcoal, carry the drawing round, and compare it with rings that you know.
- First attempt: suggested by the intent, compiled in a scratch copy:
```chord
  refuse when the item is not the limestone flake: compare-what
```
- What happened: ``error [analysis.slot-identity-test] `the item is not the limestone flake` asks which thing the player named. A response that belongs to one thing is written on that thing``. This response belongs to everything except that thing. The compile log shows `[the] limestone flake` as fixed words in the grammar, then a slot tested against `a sketch`.
- Final form: e014-the-false-door.story:1176
```chord
  refuse when the item is not a sketch: compare-what
```
- Cost: `define trait sketch` with nothing in it, worn by one thing, which has to be looked up to learn that it means the flake
- Changed the puzzle: no

### F40 — Tia grows uneasy
- Kind: diagnostic-misled
- Topic: world/states
- Construct: a state whose name is one of the platform's own mood or threat words
- Found by: reader
- Wanted: The lie works on her, she grows uneasy.
- First attempt: from the compile log:
```chord
  states: easy, uneasy, unburdened
```
- What happened: ``error [analysis.negated-state] `uneasy` names the absence of `easy`, not a condition of tia.`` That sent the writer to a new pair of words. In a scratch copy `states: cheery, uneasy, unburdened` passed that rule and failed on another: ``error [analysis.phrase-overlap] `tia-lies` (line 926) and `tia-nearly` can both match the same state``, four times, though they are two states of one list. `anxious` failed in the same way, and `troubled` and `puzzled` compiled clean. `uneasy` is on the guide's list of threat levels and `anxious` on its list of moods, so the likely cause is that a person's `is uneasy` is not read as her own state. Neither message says that the word is taken.
- Final form: e014-the-false-door.story:906
```chord
  states: cheery, fretting, unburdened
```
- Cost: the intent's own word is lost, with a wrong reason given for it. `unmet` was refused for the stranger in the same compile and became `aloof`
- Changed the puzzle: no

### F41 — Taking the band from Tia
- Kind: platform-defect
- Topic: world/people
- Construct: taking what another person carries
- Found by: reader
- Wanted: You cannot get it by taking it; she has to give it.
- First attempt: the line in the story, with nothing said about taking:
```chord
  carries the woven band
```
- What happened: Standing beside her, `take band` prints "You can't reach the woven band." It is round her waist and she is within reach. The sentence gives the wrong reason and hides that she could give it. In a scratch copy, `on the player taking` with `refuse when Tia is not unburdened: tia-keeps-band` on the band gave her own answer.
- Final form: e014-the-false-door.story:905
```chord
  carries the woven band
```
- Cost: a wrong sentence at the first thing a player would try
- Changed the puzzle: no

### F42 — People who come and go in silence
- Kind: wrong-silently
- Topic: characters-and-conversation/goals
- Construct: another person arriving
- Found by: reader
- Known: K18
- First attempt: from the compile log, before the arrival clauses were added:
```chord
  goal go-to-the-door, critical
    active when dawn
    move to the Offering Chamber
```
- Final form: e014-the-false-door.story:840
```chord
  when Ankhu moves, while Ankhu is in the Offering Chamber and the player is in the Offering Chamber
    phrase ankhu-arrives
  end when
```
