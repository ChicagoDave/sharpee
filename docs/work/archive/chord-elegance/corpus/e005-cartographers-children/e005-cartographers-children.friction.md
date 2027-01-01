# Friction log: The Cartographer's Children

### F1 — The last piece completes the map
- Kind: wrong-silently
- Topic: behavior/while-once-before-after
- Construct: while on an after head is read before the act
- Found by: writer
- Wanted: When all five pieces are on the lamp, they become one map.
- First attempt:
```chord
  after the player putting the black piece while the red piece is in the tracing lamp and the green piece is in the tracing lamp and the blue piece is in the tracing lamp and the brown piece is in the tracing lamp and the black piece is in the tracing lamp
```
- What happened: It compiled. With the other four on the lamp, `put black piece on lamp` answered only "You put the black piece on the tracing lamp." and the clause never ran. The `while` on an `after` head is read before the piece has moved, so "the black piece is in the tracing lamp" is still false. Smallest change (scratch story): `after the player putting the coin while the coin is in the tray` prints nothing; `after the player putting the coin` with `phrase body-when when the coin is in the plate` prints. The guide says the gate is "checked each time the clause would fire", which does not tell you which side of the act it is on.
- Final form: e005-cartographers-children.story:565
```chord
  after the player putting the black piece while four-are-laid
    each laid-piece
      move the match offstage
    end each
    move the finished map to the player
    award drawn-together
    phrase five-are-one
  end after
```
- Cost: the condition had to describe the lamp before the act, in a clause about after it; a `when` in the body would have been needed on each line, and goes false half way through the `each`
- Changed the puzzle: no

### F2 — Pieces laid in the order of birth
- Kind: read-well
- Topic: behavior/what-a-clause-can-bind
- Construct: trait with an entity field
- Final form: e005-cartographers-children.story:537
```chord
define trait overlaid
  data
    under: entity

  after the player putting
    phrase lines-cross when it is in the tracing lamp and its under is not in the tracing lamp
    each laid-piece
      move the match to the player when its under is not in the tracing lamp
    end each
  end after
end trait
```

### F3 — A bell breaks off Dagny's talk
- Kind: cannot-be-said
- Topic: characters-and-conversation/interruptions
- Construct: a thing that interrupts a person
- Found by: writer
- Wanted: When the wind bell rings Dagny stops in the middle of what she is saying, takes a reading, and then goes on from there.
- First attempt:
```chord
create the wind bell
  interrupts Dagny:
    phrase bell-cuts-in
```
- What happened: "error [analysis.interrupts-host] `interrupts` is for a person, and `the wind bell` is a thing." The message is clear. Nothing holds a line back except another person's line, so what she was saying is never really interrupted: she only refuses new questions while the bell rings.
- Final form: e005-cartographers-children.story:1076
```chord
  about "the map", "her piece", "the brown piece", "the pieces":
    refuse when reading-the-wind: dagny-taking-reading
    phrase dagny-map
```
- Cost: a timer, a named condition, two gated beats, and the same `refuse when` line copied onto four topic rows
- Changed the puzzle: no

### F4 — Colm waits to be told to go on
- Kind: cannot-be-said
- Topic: characters-and-conversation/continuation-prompts
- Construct: a beat that waits for go on
- Found by: writer
- Wanted: Colm owns up and stops. He says the rest only when the player says go on.
- First attempt:
```chord
  beat, when Colm is asked:
    phrase colm-in-the-morning
```
- What happened: "`is asked` can be used only where a character's line is chosen: in a list under `say`, or on a `phrase` line of a `define initiative` row or of a conversation's `beat:` or `conclusion:`." So I wrote `phrase colm-in-the-morning when Colm is asked` inside the beat. That compiled; the beat was held for ever, and `go on` answered "Talk to whom?". Without the condition, each beat comes by itself on the next turn, whatever the player types.
- Final form: e005-cartographers-children.story:951
```chord
define conversation the-bad-night for Colm
  opens when Colm is owned-up
  beat:
    phrase colm-bad-night
  beat:
    phrase colm-in-the-morning
  conclusion:
    phrase colm-never-look
end conversation
```
- Cost: the player never needs the prompt; he tells it all in three turns
- Changed the puzzle: yes, the confession comes out unprompted

### F5 — Ansgar owns up in public
- Kind: cannot-be-said
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: a face-act as a statement
- Found by: writer
- Wanted: Ansgar admits fault at the table in front of Brite, and that is a fact others can know.
- First attempt:
```chord
  after hearing ansgar-owns-up
    Ansgar admits fault
```
- What happened: "error [parse.unknown-statement] Unknown statement `Ansgar` in `after` block." The guide page says face-acts are "observable events rather than declarations" and shows no form that makes one happen. The grammar has the words only inside `define honor`. The apology is therefore just prose, and nobody who sees it records it.
- Final form: e005-cartographers-children.story:866
```chord
  after hearing ansgar-owns-up
    move the red piece to the player
    move the brass handle to the player
    change Ansgar to reconciled
    change Brite to seated
    change the story to gathered
    award same-table
  end after
```
- Cost: Dagny could not learn of the apology as something seen; her row reads a story state instead
- Changed the puzzle: no

### F6 — The apology and what follows it
- Kind: platform-defect
- Topic: behavior/the-statements
- Construct: after hearing runs before the line prints
- Found by: writer
- Wanted: Ansgar apologises, and then hands over his piece and his half of the key.
- First attempt:
```chord
  after hearing ansgar-owns-up
    move the red piece to the player
    move the brass handle to the player
    phrase ansgar-pays
```
- What happened: The reaction printed before the line it reacts to: "Then, because he has never known what to do after a speech, he takes a folded square of linen out of one pocket ...", and only below that "Ansgar stands up to say it. ..."
- Final form: e005-cartographers-children.story:1306
```chord
  ansgar-owns-up:
    Ansgar stands up to say it. "You sold his theodolite to pay his doctor,
    and I called you a thief in front of the whole street. I was wrong, and
    I was loud, and I'm sorry for both."

    Then, because he has never known what to do after a speech, he takes a
    folded square of linen out of one pocket and half a brass key out of the
    other, and pushes them down the table to you.
  ansgar-map:
```
- Cost: the handing over had to be written into the speech itself; the clause may only do silent things
- Changed the puzzle: no

### F7 — Ansgar hands over his piece
- Kind: platform-defect
- Topic: characters-and-conversation/goals
- Construct: a goal step that gives to the player
- Found by: writer
- Wanted: After the apology Ansgar gives you his piece and the handle.
- First attempt:
```chord
    say ansgar-owns-up to Brite
    give the red piece to the player
    give the brass handle to the player
```
- What happened: The steps waited six turns, until the player spoke to someone, and then printed "Ansgar gives the red piece to Elin." and a turn later "Ansgar gives the brass handle to Elin." In a second-person story the player is called by name. A player who left the room straight after the apology would have gone away without them.
- Final form: e005-cartographers-children.story:781
```chord
  goal settle-the-debt, high
    active when Ansgar knows the debt
    move to the Drawing Room
    wait for at-the-table
    say ansgar-owns-up to Brite
  end goal
```
- Cost: two goal steps became two `move` lines on another person's clause
- Changed the puzzle: no

### F8 — Ansgar sees his debt and goes
- Kind: read-well
- Topic: characters-and-conversation/goals
- Construct: goal active when a person knows a topic
- Final form: e005-cartographers-children.story:775
```chord
  after the player showing the doctor's receipt while Ansgar is unforgiving
    make Ansgar know the debt
    change Ansgar to indebted
    phrase ansgar-reads
  end after
```

### F9 — Ansgar will not let Brite speak first
- Kind: read-well
- Topic: characters-and-conversation/interruptions
- Construct: interrupts with a phrase
- Final form: e005-cartographers-children.story:743
```chord
  interrupts Brite:
    phrase ansgar-cuts-in
```

### F10 — Asked politely, after a question
- Kind: wrong-silently
- Topic: characters-and-conversation/greetings
- Construct: talk to after ask gets no greeting
- Found by: writer
- Wanted: Greeting someone always gets an answer, and a greeting always warms Brite.
- First attempt:
```chord
define greetings for Brite
  first time:
    change Brite to warm
    phrase brite-hello
  on return: phrase brite-nods
end greetings
```
- What happened: `ask brite about dagny` and then `talk to brite` answered "Brite doesn't respond.", and she stayed cool, so good manners were not noticed. The question had opened the conversation and used up the first greeting. Adding `asked once:` and `asked again:` rows changed nothing. An `on the player talking` clause answers every time, and `go on` still works beside it.
- Final form: e005-cartographers-children.story:750
```chord
  on the player talking
    phrase ansgar-greets
  end on
```
- Cost: all five greeting blocks were replaced by a clause and a `stopping` phrase each
- Changed the puzzle: no

### F11 — A person seen at what they are doing
- Kind: said-awkwardly
- Topic: world/people
- Construct: present phrase by state
- Found by: writer
- Wanted: Ansgar is described working in his lodge and sitting at the table, once.
- First attempt:
```chord
  phrase present while Ansgar is in the Lodge:
    Ansgar is bent over the stone with his back to you.
  phrase present while Ansgar is in the Drawing Room:
    Ansgar sits at the long table with his hat on his knee.
```
- What happened: "error [analysis.duplicate-phrase] Phrase `ansgar.present` is declared twice in en-US.", though two `phrase detail while` lines are allowed. One `phrase present` holding two markers is `analysis.phrase-in-phrase`. With a single gated line the platform still added "You can see Brite and Ansgar here." under it. `unlisted` on a person compiled and did nothing.
- Final form: e005-cartographers-children.story:1208
```chord
define phrase ansgar-at-work while Ansgar is in the Lodge
  Ansgar is bent over the stone with his back to you.
end phrase

define phrase ansgar-at-table while Ansgar is in the Drawing Room
  Ansgar sits at the long table with his hat on his knee.
end phrase

```
- Cost: the sentence about a person lives in each room they may be in, as a marker, and both walking people are marked `scenery` to stop the second mention
- Changed the puzzle: no

### F12 — One pressed line in an influence
- Kind: platform-defect
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: influence phrase with variants
- Found by: writer
- Wanted: The first time you come near Ansgar you stand up straight.
- First attempt:
```chord
define phrase ansgar-disapproves, stopping while Ansgar is unforgiving
  You find that you are standing up straight.
or
  nothing
end phrase
```
- What happened: On walking in, the game printed the word "variantses". The same with no `while` and two plain variants (scratch story). A phrase with one text prints properly.
- Final form: e005-cartographers-children.story:1224
```chord
define phrase ansgar-disapproves while Ansgar is unforgiving
  You find that you are standing up straight.
end phrase
```
- Cost: the line is repeated every time you walk in on him
- Changed the puzzle: no

### F13 — A silent turn of the bell
- Kind: wrong-silently
- Topic: flow/timers
- Construct: nothing as the text of a timer turn
- Found by: writer
- Wanted: Three turns go by quietly between the veering and the bell.
- First attempt:
```chord
  steady
    nothing
  lull
    nothing
```
- What happened: The game printed the word "nothing" on those turns. In a `define phrase` variant the same word means silence. A turn name with no line under it is silent, which the primer does not mention.
- Final form: e005-cartographers-children.story:1114
```chord
define timer gusts for the wind bell
  veering
    The vane outside swings round and back.
  steady
  settling
  lull
  ringing
    The wind bell rings. "Wait," says Dagny, in the middle of a word, and
    goes to the window to take the reading.
end timer
```
- Cost: none once found
- Changed the puzzle: no

### F14 — A piece hidden in the case
- Kind: platform-defect
- Topic: world/creating-things
- Construct: concealed in an openable container
- Found by: writer
- Wanted: Opening the case shows the fiddle. The piece is found only by feeling under the lining.
- First attempt:
```chord
create the blue piece
  a thing, singular, map-piece, overlaid with under the green piece, concealed
  in the fiddle case
```
- What happened: `open case` printed "In the fiddle case you see a blue piece and a fiddle.", and `look in case` after it printed "Hidden inside the fiddle case, you discover: a blue piece." Opening a container lists what is concealed in it. Scratch story: a pin concealed in a closed tin is listed by `open tin`; a coin concealed in a box with no lid is not listed by `x box`.
- Final form: e005-cartographers-children.story:961
```chord
define trait lined
  on the player searching, looking_under, touching
    the fiddle case must be open: case-is-shut
    refuse when the blue piece is found: lining-empty
    change the blue piece to found
    move the blue piece to the player
    award never-looked
    phrase blue-found
  end on
end trait
```
- Cost: a state on the piece that only remembers that it was found, and the piece kept nowhere until then
- Changed the puzzle: no

### F15 — Lining listed though it is scenery
- Kind: platform-defect
- Topic: world/creating-things
- Construct: scenery inside a container
- Found by: writer
- Wanted: The plush is part of the case and is not listed.
- First attempt:
```chord
create the green plush aka plush, lining
  a thing, singular of green plushes, scenery, lined
  in the fiddle case
```
- What happened: `open case` printed "In the fiddle case you see a green plush and a fiddle." In a room, scenery is not listed.
- Final form: e005-cartographers-children.story:972
```chord
create the green plush aka plush, lining
  a thing, singular of green plushes, scenery, lined
  in the Colm's Loft

  Green plush, coming away along one side.
```
- Cost: the lining of the case is placed in the loft, and not in the case
- Changed the puzzle: no

### F16 — The heron's stairs lead nowhere until the map is read
- Kind: said-awkwardly
- Topic: world/exits-and-blocked-exits
- Construct: two exits in one direction by state
- Found by: writer
- Wanted: Until you have read the map, every way out of the Heron Landing brings you back to the Cistern Court.
- First attempt:
```chord
  up to the Fish Landing while the parapet is charted
  up to the Cistern Court while the parapet is bare
```
- What happened: "error [analysis.duplicate-exit] `Heron Landing` already has a `up` exit (line 420) — a room has one exit per direction." An `after the player entering` that moved the player on printed the Fish Landing first and gave the way away. Until the map is read every stair now brings you back under the heron, and not to the court.
- Final form: e005-cartographers-children.story:450
```chord
  up is blocked while the parapet is bare: stair-turns-you-round
  down is blocked while the parapet is bare: stair-turns-you-round
  east is blocked while the parapet is bare: stair-turns-you-round
  west is blocked while the parapet is bare: stair-turns-you-round
```
- Cost: one blocked line copied four times
- Changed the puzzle: yes, a little: before the map is read the stair returns you to the heron and not to the court

### F17 — The stair lets you out
- Kind: read-well
- Topic: world/regions
- Construct: after leaving a region
- Final form: e005-cartographers-children.story:438
```chord
create the Folded Stair
  a region

  after the player leaving
    phrase stair-turns-you-out
  end after
```

### F18 — No attacking in Varrow
- Kind: said-awkwardly
- Topic: vocabulary/remove-from-action
- Construct: removing a whole action
- Found by: writer
- Wanted: Nobody can be attacked in this story; the command does not exist.
- First attempt:
```chord
remove action attacking
```
- What happened: "error [parse.remove-from-action] Expected `remove from action <name>`." The block then needs every pattern of the action restated, fourteen lines taken from the reference page, and one missed would leave the verb half there.
- Final form: e005-cartographers-children.story:37
```chord
remove from action attacking
  attack the target
  kill the target
  fight the target
  slay the target
  murder the target
  hit the target
  strike the target
  break the target
  smash the target
  destroy the target
  attack the target with or using the weapon
  kill the target with or using the weapon
  hit the target with or using the weapon
  strike the target with or using the weapon
```
- Cost: fourteen lines to say one thing
- Changed the puzzle: no

### F19 — Brite's shop as a place
- Kind: diagnostic-misled
- Topic: world/creating-things
- Construct: placement in a room whose name has no article
- Found by: writer
- Wanted: Brite is in Brite's Shop.
- First attempt:
```chord
  in Brite's Shop
```
- What happened: "error [analysis.trait-not-declared] Trait `in brite's shop` is not declared (`define trait in brite's shop`) and is not a v1 adjective." The trouble is only that placement needs an article, and the message never says so. `north to Brite's Shop` needs none.
- Final form: e005-cartographers-children.story:175
```chord
  in the Brite's Shop
```
- Cost: `in the Brite's Shop` and `in the Colm's Loft`, which nobody would say
- Changed the puzzle: no

### F20 — Points on the thing that is won
- Kind: diagnostic-misled
- Topic: flow/scoring
- Construct: award from another owner
- Found by: writer
- Wanted: The green piece is worth five points when you come by it fairly.
- First attempt:
```chord
create the green piece
  score fairly-bought worth 5
...
create Brite
  after the player giving the silver crown
    award fairly-bought
```
- What happened: "error [analysis.unknown-score] `fairly-bought` is not a declared score of this owner or the story — did you mean `fairly-bought`?." It suggests the word I had written. What it knows, and does not say, is that the score belongs to the green piece.
- Final form: e005-cartographers-children.story:805
```chord
  score fairly-bought worth 5
  score same-table worth 10
```
- Cost: the points for the piece are declared on the shopkeeper
- Changed the puzzle: no

### F21 — Asking one person to come home
- Kind: said-awkwardly
- Topic: vocabulary/define-action
- Construct: a new verb answered by one person
- Found by: writer
- Wanted: Ask Brite to come home. She comes if she is warm to you and refuses if she is not.
- First attempt:
```chord
  on the player inviting
    phrase brite-wont when Brite is cool
    phrase brite-comes when Brite is warm
```
- What happened: A thing's own `on` clause may not answer a story action, so the verb needs a trait. The trait must print something for everybody else, so Brite, whose answer depends on her mood, overrides that phrase with an empty one and speaks in an `after` clause.
- Final form: e005-cartographers-children.story:822
```chord
  phrase invited, cycling:
    nothing
```
- Cost: a trait worn by five people, and a phrase whose text is `nothing` and whose `cycling` only makes that legal
- Changed the puzzle: no

### F22 — What each of them says to praise
- Kind: read-well
- Topic: vocabulary/define-phrases
- Construct: per-entity phrase override
- Final form: e005-cartographers-children.story:759
```chord
  phrase praised:
    "It's a stone," says Ansgar. "It's meant to be straight." But he turns
    it a little toward the light so that you can see.
```

### F23 — Dagny goes about her work
- Kind: said-awkwardly
- Topic: characters-and-conversation/goals
- Construct: a goal that begins again
- Found by: writer
- Wanted: All day Dagny goes round between the lamp, the window and the logbook.
- First attempt:
```chord
  goal keep-the-watch, low
    act dagny-trims-lamp
    act dagny-looks-out
    act dagny-writes-log
  end goal
```
- What happened: The goal ran once, at the start of the game, with nobody there to see it, and never again. Scratch story: two `act` steps print on turns 1 and 2 and nothing prints after. The guide does not say that a goal is spent when its last step is done.
- Final form: e005-cartographers-children.story:1060
```chord
  on every turn while Dagny is here and not reading-the-wind and one chance in 3
    phrase dagny-keeps-watch
  end on
```
- Cost: her routine is a turn clause with a dice roll, and not a goal of hers
- Changed the puzzle: no

### F24 — Tilde comes and goes
- Kind: platform-defect
- Topic: world/people
- Construct: patrol with announces-movement
- Found by: writer
- Wanted: Tilde walks her round, and you see her go up the steps.
- First attempt:
```chord
  a person, proper, townsfolk, patrol with route [the Fountain Square, the Dyers' Steps, the Middle Landing] and announces-movement true
```
- What happened: "Tilde leaves to the up." and "Tilde enters from the up." The route, and the other fields, are on no guide page; a wrong field name gave me the list. Without `wait-turns` she left on the turn she was met and could not be spoken to.
- Final form: e005-cartographers-children.story:1126
```chord
  a person, proper, townsfolk, patrol with route [the Fountain Square, the Dyers' Steps, the Middle Landing, the Lantern Stair, the Rampart Walk, the Lantern Stair, the Middle Landing, the Dyers' Steps] and wait-turns 4
```
- Cost: nothing is said when she comes or goes; the way back is written out by hand
- Changed the puzzle: no

### F25 — Tests that put things in a supporter
- Kind: platform-defect
- Topic: tooling/sharpee-test
- Construct: derived test of putting on a supporter
- Found by: writer
- Wanted: The derived test of the parapet passes.
- First attempt:
```chord
  after the player putting the finished map while the parapet is bare
    change the parapet to charted
```
- What happened: Real play works. The derived test types `put finished map in parapet` and fails with "the standard action refused first: if.action.inserting.not_container". The same for `put black piece in tracing lamp`. The parapet and the lamp are supporters, so the test should say `on`.
- Final form: e005-cartographers-children.story:386
```chord
  after the player putting the finished map while the parapet is bare
    change the parapet to charted
    award laid-over-the-town
    phrase map-meets-town
  end after
```
- Cost: two failures to excuse
- Changed the puzzle: no

### F26 — Weather, water and feet
- Kind: said-awkwardly
- Topic: world/regions
- Construct: region on every turn phrase
- Found by: writer
- Known: K8
- First attempt:
```chord
create the Low Town
  a region

  on every turn while one chance in 8
    phrase low-town-sounds
  end on
```
- Final form: e005-cartographers-children.story:19
```chord
  on every turn while the player is in the Low Town and one chance in 8
    phrase low-town-sounds
  end on
```

### F27 — Brite warms and cools
- Kind: wrong-silently
- Topic: characters-and-conversation/mood
- Construct: change mood
- Found by: writer
- Known: K2
- First attempt:
```chord
    change mood to content when Brite is suspicious
```
- Final form: e005-cartographers-children.story:804
```chord
  states, reversible: cool, warm, bidden, seated
```

### F28 — What Colm carries
- Kind: wrong-silently
- Topic: characters-and-conversation/conscience
- Construct: burdened by
- Found by: writer
- Known: K11
- First attempt:
```chord
  burdened by the-lost-piece
```
- Final form: e005-cartographers-children.story:908
```chord
  burdened by the-lost-piece
  states: guarded, owned-up, relieved
```

### F29 — Taking stock
- Kind: said-awkwardly
- Topic: behavior/refusals
- Construct: a change of state on a refused act
- Found by: writer
- Wanted: Helping yourself to the piece in the frame makes Brite cool toward you.
- First attempt:
```chord
  on the player taking
    change Brite to cool
    refuse brite-not-that-way
```
- What happened: Scratch story: "error [analysis.refusal-after-mutation] Refusal after mutation — move the check above the first set/change/move (`refuse trims` must precede mutations)." Above the change, a bare `refuse` ends the clause and the change never runs. With `phrase` in place of `refuse` it compiles, prints the words, and the thing is taken all the same. So her answer to helping yourself is words, and she is no colder after it.
- Final form: e005-cartographers-children.story:599
```chord
    refuse when the green piece is in the shop frame: brite-not-that-way
```
- Cost: only a rude word chills her
- Changed the puzzle: yes, a little: taking from the frame does not change Brite's mood

### F30 — The question she asks back
- Kind: read-well
- Topic: characters-and-conversation/exchanges
- Construct: exchange opened from a topic row
- Final form: e005-cartographers-children.story:892
```chord
define exchange the-manners for Brite, assertive
  answer "please", "please may i", "thank you":
    change Brite to warm when Brite is cool
    phrase brite-pleased
  answer "no", "nothing":
    change Brite to cool when Brite is warm
    phrase brite-not-pleased
end exchange
```

### F31 — Claims for the finished story
- Kind: said-awkwardly
- Topic: tooling/claims
- Construct: claims file named by the manifest
- Found by: writer
- Wanted: The three claims are checked with the story every time.
- First attempt:
```chord
  claim the story can be won
    the story ends in victory
```
- What happened: The claims file sits beside the story. The corpus tool writes the manifest again each time without a `claims` key, so the story's own run does not read it. In a scratch copy with the key added, all three were held: "HELD  the story can be won — by line "main line" at turn 113". `sharpee claim` with a turn number answered at once.
- Final form: e005-cartographers-children.story:513
```chord
    win five-seats-filled
```
- Cost: the claims are proved in a copy and not in the corpus run
- Changed the puzzle: no

### F32 — Nobody stands up straight for a reconciled brother
- Kind: wrong-silently
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: while on a phrase spoken by an influence
- Found by: reader
- Wanted: You stand up straight near Ansgar only while he has not forgiven anyone.
- First attempt:
```chord
define phrase ansgar-disapproves while Ansgar is unforgiving
```
- What happened: The finished story still has this line. The gate is not read. On the winning line, nineteen turns after `Ansgar is reconciled`, walking into the Drawing Room still prints "You find that you are standing up straight." Scratch copy: with `while Ansgar is reconciled`, which is false at the start, the line prints on the first visit to the lodge all the same. The gate cannot go on the block either: `influence disapproval, passive, room while Ansgar is unforgiving` gives "[parse.influence-header] Unexpected trailing text in the `influence` header: `while`."
- Final form: e005-cartographers-children.story:1224
```chord
define phrase ansgar-disapproves while Ansgar is unforgiving
  You find that you are standing up straight.
end phrase
```
- Cost: a gate that reads as if it works; the line goes on after the quarrel is over
- Changed the puzzle: no

### F33 — Ask her to come home
- Kind: wrong-silently
- Topic: vocabulary/define-action
- Construct: order of grammar lines that begin alike
- Found by: reader
- Wanted: `ask brite to come`, `ask brite to come home` and `ask brite to come to the table` all invite her.
- First attempt:
```chord
    ask the person to come
    ask the person to come home
    ask the person to come to [the] table
```
- What happened: The finished story still has this line. It compiled. Only the first works. Scratch copy: `ask tilde to come home` and `ask tilde to come to the table` both answer "Ask it where?". With the longest line first and the shortest last, all three work. With the first line taken out, the other two work. With `beg` in place of `ask`, `beg tilde to come home` works in the order written. The guide says that the line spelling out more words wins "whatever its tier", and that order matters only between equally specific lines. `ask the person to come [home]` also works.
- Final form: e005-cartographers-children.story:704
```chord
define action inviting
  grammar
    invite the person
    ask the person to come
    ask the person to come home
    ask the person to come to [the] table
```
- Cost: two of the four ways to ask do not work, and nothing says so
- Changed the puzzle: no

### F34 — The garden is made part of the stair
- Kind: said-awkwardly
- Topic: world/regions
- Construct: after leaving a region, whichever way
- Found by: reader
- Wanted: A wrong turning on the Folded Stair lets you out into the court. Going through the gate does not.
- First attempt:
```chord
create the Fifth Terrace
  a room
```
- What happened: First attempt: compile 2, with the leaving clause already on the region. Scratch copy: with the terrace outside the region, the story ends with "The stair lets you out into the court, where it began.", printed after the ending text. A leaving clause cannot say where the player went. Compile 6 put the terrace in the region to stop it. The line also prints when the player walks south out of the Heron Landing on purpose, by the exit the room names.
- Final form: e005-cartographers-children.story:507
```chord
create the Fifth Terrace
  a room
  in the Folded Stair
```
- Cost: a garden that is not on the stair is declared as part of it
- Changed the puzzle: no

### F35 — One answer for each of Brite's moods
- Kind: two-ways
- Topic: flow/select-on-a-value
- Construct: when on every line, or select on a state
- Found by: reader
- Wanted: Asked to come, Brite refuses if she is cool, comes if she is warm, and says so if she has already agreed.
- First attempt:
```chord
    select on Brite's state
      when cool
        phrase brite-wont
      when warm
        change Brite to bidden
        move the green piece to Brite when the green piece is in the shop frame
        phrase brite-comes
```
- What happened: The first attempt is the guide's form, which the writer did not use, tried in a scratch copy. The `select` plays the same, and its lines may stand in any order. In the `when` form the change must come last. Scratch copy: with `change Brite to bidden when Brite is warm` moved to the top, a warm Brite answers "I said I would, and I have" and leaves without a word of agreement. Nothing warns of it, and the guide's page on the `when` suffix does not mention `select` as the cure. Dagny's row (line 1067) has the same trap, with `gathered and Dagny is watching` written three times. There `select` is less help, because `select on the story's state` fails with "No entity named `story` — did you mean `study`?".
- Final form: e005-cartographers-children.story:858
```chord
  after the player inviting
    phrase brite-wont when Brite is cool
    phrase brite-comes when Brite is warm
    phrase brite-already when Brite is bidden or Brite is seated
    move the green piece to Brite when Brite is warm and the green piece is in the shop frame
    change Brite to bidden when Brite is warm
  end after
```
- Cost: `Brite is warm` three times, and an order that matters
- Changed the puzzle: no

### F36 — The first piece lies over nothing
- Kind: wrong-silently
- Topic: vocabulary/define-trait
- Construct: entity field with no value
- Found by: reader
- Wanted: All five are pieces of one map, and each but the first lies over another.
- First attempt:
```chord
define trait overlaid
  data
    under: optional entity
```
- What happened: First attempt: from the intent; scratch copy, with one trait on all five and no `under` on the red piece. It compiled, with `optional` and without it. `put red piece on lamp` then printed "One of the story's rules failed here: Field `under` is not supported here." So the red piece cannot wear the trait, and a second trait with nothing in it marks the five as one set.
- Final form: e005-cartographers-children.story:549
```chord
define trait map-piece
end trait
```
- Cost: an empty trait, listed on five things beside the real one
- Changed the puzzle: no

### F37 — What kind of people they are
- Kind: wrong-silently
- Topic: characters-and-conversation/personality-and-temperament
- Construct: character lines with no effect
- Found by: reader
- Wanted: Ansgar is stubborn and puts duty over love, Colm is remorseful, and Dagny keeps her promises.
- First attempt:
```chord
  answers honestly
  temperament duty over love
```
- What happened: The finished story still has this line. Scratch copy: I took out every personality word, the temperament, `answers honestly`, `feels devoted to Elin`, `knows the-lost-piece`, `burdened by`, `never breaks a promise` and `makes mood nervous`, and set every opening mood to `calm`. The whole script, all branches, printed the same text to the letter. Each behaviour comes from a declared state or a phrase. The guide says these words generate nothing on their own; the compiler does not say that nothing reads them.
- Final form: e005-cartographers-children.story:734
```chord
  a person, proper, scenery, stubborn, townsfolk
  pronouns he
  in the Lodge
  carries the red piece
  carries the brass handle
  answers honestly
  temperament duty over love
  mood angry
```
- Cost: lines that describe the people to a reader and do nothing in the game
- Changed the puzzle: no

### F38 — Dagny's piece is put in two places
- Kind: wrong-silently
- Topic: world/placing-and-wearing
- Construct: in a room and carried by a person
- Found by: reader
- Wanted: Dagny has the fourth piece and half the key.
- First attempt:
```chord
create the brown piece aka brown linen
  a thing, singular, map-piece, overlaid with under the blue piece
  in the Weather Tower
```
- What happened: The finished story still has this line. Dagny's block also says `carries the brown piece`. It compiled, and the carrying wins: "You can't reach the brown piece." Scratch copy: with `in the Study` on the piece it still compiles clean, and Dagny still has it. The iron shank (line 660) is placed twice in the same way.
- Final form: e005-cartographers-children.story:1035
```chord
  carries the brown piece
  carries the iron shank
```
- Cost: two placements that disagree, and no word about it
- Changed the puzzle: no

### F39 — Fit the handle to the shank
- Kind: diagnostic-misled
- Topic: vocabulary/define-action
- Construct: a second slot that nothing uses
- Found by: reader
- Wanted: The two halves fit each other and nothing else.
- First attempt:
```chord
    fit or join the piece to or with or into the other
    fit or join the piece
  the piece must be reachable
```
- What happened: First attempt: compile 3. "warning [analysis.slot-unused] `the other` is a slot of `fitting` that nothing uses, so it accepts any noun the player types. For the word itself, write `[the] other`." `the other must be reachable` silenced it and left the fault: with both halves in hand, `fit handle to receipt` makes the key. The message offers only the literal word. Scratch copy: `the other must be a half-key: nothing-to-fit` in the action answers "That was never part of anything else." The same line in the trait compiles too, and then `fit handle` prints "One of the story's rules failed here: Context value `other` is not bound here."
- Final form: e005-cartographers-children.story:669
```chord
  the piece must be reachable
  the other must be reachable
  otherwise refuse nothing-to-fit
```
- Cost: the warning is gone and the puzzle accepts any second noun
- Changed the puzzle: yes, a little: the handle can be fitted to anything within reach

### F40 — The piece in the frame, said twice
- Kind: said-awkwardly
- Topic: world/prose-paragraphs-and-markers
- Construct: a thing named by a marker is listed again
- Found by: reader
- Wanted: The shop's description says whether the piece is still in its frame.
- First attempt:
```chord
  Clocks, china dogs, half a set of everything{piece-in-frame}. A counter
```
- What happened: First attempt: compile 1, and the finished story still has it. "... and in a frame on the wall, a piece of a map." is followed by "In the shop frame you see a green piece." Scratch copy: `unlisted` or `scenery` on the piece changes nothing, and `concealed` hides it so well that `x green piece` answers "You can't see any such thing." The open fiddle case does the same: "a fiddle case lying open on the boards", then "You can see a fiddle case here."
- Final form: e005-cartographers-children.story:1166
```chord
define phrase piece-in-frame while the green piece is in the shop frame
  and in a frame on the wall, a piece of a map
end phrase
```
- Cost: both rooms that describe their own changes say the thing twice
- Changed the puzzle: no

### F41 — Brite answers the apology five turns late
- Kind: wrong-silently
- Topic: characters-and-conversation/goals
- Construct: a goal's say step after talking to its owner
- Found by: reader
- Wanted: Ansgar owns up, and Brite answers him.
- First attempt:
```chord
    wait for at-the-table
    say brite-begins to Ansgar
```
- What happened: The finished story still has this line. When Brite is asked first, she answers on the turn after the apology. When Ansgar is sent first and Brite is asked second, he speaks and she says nothing. Scratch copy: five turns after his speech, during a plain `wait`, comes "It was never the money, Ansgar". Taking out `interrupts Brite:` does not change it, nor does taking out `change Brite to seated`. The player had spoken to her last. The goals page says a conversation in progress suspends a goal, which may be the cause, and may be what delayed the gifts in F7; but her walk to the house was not held up, and nothing tells the author.
- Final form: e005-cartographers-children.story:875
```chord
  goal go-home, high
    active when Brite is bidden
    move to the Drawing Room
    wait for at-the-table
    say brite-begins to Ansgar
  end goal
```
- Cost: in one of the two orders, a player who does not wait about misses her half of the scene
- Changed the puzzle: no

### F42 — A bell that rings again and again
- Kind: said-awkwardly
- Topic: flow/timers
- Construct: a timer that repeats
- Found by: reader
- Wanted: The wind bell rings every few turns, all day.
- First attempt:
```chord
define timer gusts for the wind bell, repeating
```
- What happened: The first attempt is from the intent. Scratch copy: "[parse.timer-head] Expected `define timer <name> [for <owner>]` and nothing more on the line." The guide's page gives a timer one run and one end. So one clause starts it, another starts it again, and each silent turn needs a name: `steady`, `settling` and `lull` are never read by anything and mean only "three turns". Scratch copy: `start the wind bell's gusts` in `before the game starts` works too and saves the first clause.
- Final form: e005-cartographers-children.story:1105
```chord
  on every turn while the wind bell's gusts has not started and the player is in the Weather Tower
    start the wind bell's gusts
  end on

  when gusts expires
    restart the wind bell's gusts
    phrase dagny-comes-back when the player is in the Weather Tower
  end when
```
- Cost: two clauses and three invented names to say "every few turns"
- Changed the puzzle: no

### F43 — Through the streets, a room at a time
- Kind: platform-defect
- Topic: characters-and-conversation/goals
- Construct: a goal's walk is not narrated
- Found by: reader
- Known: K18
- First attempt:
```chord
    move to the Drawing Room
```
- What happened: Brite is asked to come, and on the next `look` she is gone from her shop with no line. F11's cure makes it worse: she is `scenery`, so a street she is standing in does not list her. Scratch copy: in Chandlers' Row the room names nobody, and `x brite` describes her.
- Final form: e005-cartographers-children.story:877
```chord
    move to the Drawing Room
```

### F44 — Laying a piece on the lamp
- Kind: wrong-silently
- Topic: behavior/what-a-clause-can-bind
- Construct: named second noun in a trait clause
- Found by: reader
- Known: K5
- First attempt:
```chord
  after the player putting the tracing lamp
```
- What happened: First attempt: from the intent. The trait's clause has no second noun, so it runs wherever a piece is put, and only its first line asks about the lamp. Scratch copy: with the red and green pieces on the lamp, `put black piece on parapet`, up on the ramparts, brings both back into the player's hands with no message.
- Final form: e005-cartographers-children.story:541
```chord
  after the player putting
    phrase lines-cross when it is in the tracing lamp and its under is not in the tracing lamp
```

### F45 — What you are carrying
- Kind: platform-defect
- Topic: world/placing-and-wearing
- Construct: articles in the inventory
- Found by: reader
- Known: K10
- First attempt:
```chord
  carries the black piece
  carries the silver crown
```
- What happened: "a black piece, green piece, doctor's receipt, red piece, brass handle"
- Final form: e005-cartographers-children.story:1161
```chord
  carries the black piece
  carries the silver crown
```

### F46 — Ansgar makes people nervous
- Kind: wrong-silently
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: makes mood in an influence
- Found by: reader
- Known: K13
- First attempt:
```chord
    makes mood nervous
```
- Final form: e005-cartographers-children.story:754
```chord
  influence disapproval, passive, room
    makes mood nervous
    phrase ansgar-disapproves on witnessed
  end influence
```
