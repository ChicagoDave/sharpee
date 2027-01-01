# Friction log: The Year of the Low Flood

### F1 — The same mark reads differently once you have learned the signs
- Kind: read-well
- Topic: world/per-entity-phrase-overrides
- Construct: phrase detail while a person is in a state
- Final form: e015-nile-in-flood.story:422
```chord
  phrase detail while Henu is unlettered:
    There are temple signs beside it, a hoop and six strokes, and a line of smaller signs under those. You cannot read them.
  phrase detail while Henu is numerate:
    A hoop is ten, and six strokes are six. It says sixteen. The small signs under it name a season and a day, and you cannot read those yet.
  phrase detail while Henu is sky-read:
    It says sixteen cubits, in the third month of the flood, on day ten. By last night's star this is the second month, day twenty. The mark is dated three weeks from now.
```

### F2 — A washed mark needs a new description, not one more sentence
- Kind: said-awkwardly
- Topic: world/per-entity-phrase-overrides
- Construct: phrase description while
- Found by: writer
- Wanted: The mark is brown with mud until it is washed, and after that it is described as white.
- First attempt:
```chord
  phrase description while the upper mark is not grimed:
    A long cut, white as salt inside, a good four steps above the water.
```
- What happened: Compiler: "`while` on `phrase description:` has no defined semantics — only `detail` and `present` blocks take a gate." and "Phrase `upper-mark.description` is declared twice in en-US." The guide's expanses page says a description varies by "the ordinary per-entity override, `phrase description while <condition>:`", so I expected it here.
- Final form: e015-nile-in-flood.story:411
```chord
create the upper mark aka new mark, high mark, false mark
  a thing, singular, scenery, cut-mark with age fresh
  in the Gauge Stair

  A long cut, a good four steps above the water.

  phrase detail while the upper mark is grimed:
    It is brown with mud, like all the rest.
  phrase detail while the upper mark is not grimed:
    Under the mud it is as white as salt.

```
- Cost: The description had to be cut down to what is true in every state, and the state moved into two gated sentences, on both marks.
- Changed the puzzle: no

### F3 — A report that has a number and is also sealed
- Kind: said-awkwardly
- Topic: world/states
- Construct: two state lists on one thing
- Found by: writer
- Known: K1
- First attempt:
```chord
  a thing, singular of papyri, clay-sealed
  states, reversible: blank, says-twelve, says-sixteen
```
- Final form: e015-nile-in-flood.story:322
```chord
  counter figure
```

### F4 — A word field that can be read and never set
- Kind: cannot-be-said
- Topic: vocabulary/define-trait
- Construct: set a one of data field to a word
- Found by: writer
- Wanted: The report holds one of three words, blank, twelve or sixteen, and writing on it sets the word.
- First attempt:
```chord
define trait figured
  data
    figure: one of none, twelve, sixteen
end trait

    set the papyrus's figure to twelve
```
- What happened: Scratch story: outside the trait, "No entity named `twelve`." and, for the condition, "`twelve` is not a state or a known trait." Inside the trait `its figure is twelve` compiles, and `set its figure to twelve` is still "No entity named `twelve`." The guide says fields are "read and written with `its <field>` / `set its <field> to …`".
- Final form: e015-nile-in-flood.story:164
```chord
    set the papyrus's figure to 12 when not sixteen-promised
```
- Cost: A counter named figure, which reads well only because this particular fact is a number.
- Changed the puzzle: no

### F5 — Write the number you mean
- Kind: said-awkwardly
- Topic: vocabulary/define-action
- Construct: a number slot in a story action
- Found by: writer
- Wanted: WRITE takes any number, and the report compares it with the true height.
- First attempt:
```chord
define action writing
  grammar
    write the amount
  the amount is a number
  refuse when the amount is not 12: wrong-number
```
- What happened: Compiler: "`number` is not a slot type — supported: instrument, topic."
- Final form: e015-nile-in-flood.story:162
```chord
  about "twelve", "12", "twelve cubits", "12 cubits":
    phrase hand-will-not when sixteen-promised
    set the papyrus's figure to 12 when not sixteen-promised
    phrase wrote-twelve when not sixteen-promised
  about "sixteen", "16", "sixteen cubits", "16 cubits":
    set the papyrus's figure to 16
    phrase wrote-sixteen
  about "eighty-four", "84", "84 palms", "eighty-four palms", "336", "336 fingers":
    phrase wrong-unit
  otherwise refuse wrong-number
```
- Cost: Each number is a topic row that lists its digits, its word and both with the unit. Any other number is a miss, so the game cannot say whether it was too high or too low.
- Changed the puzzle: no

### F6 — Pour the jar on the wall
- Kind: cannot-be-said
- Topic: vocabulary/extend-action
- Construct: extend emptying with a second noun
- Found by: writer
- Wanted: Pouring is the ordinary emptying of a jar, and the mark adds its own answer when the water lands on it.
- First attempt:
```chord
extend action emptying
  grammar
    pour the item on the target
```
- What happened: Scratch story: it compiles, and `pour jar on scar` answers "You can't empty the scar." The slot `target` keeps the seat it has in emptying, so the wall is what gets emptied. The jar cannot be emptied either ("You can't empty the jar."), because it holds a state and not a thing.
- Final form: e015-nile-in-flood.story:116
```chord
    pour or throw or splash water on or over or at the target
```
- Cost: A story action of its own, washing, with the word water written into its grammar. `pour jar on mark` is not understood.
- Changed the puzzle: no

### F7 — Two traits answer one new verb, and their order on the line decides
- Kind: wrong-silently
- Topic: behavior/while-once-before-after
- Construct: before <trait> on a story action
- Found by: writer
- Wanted: Sitre refuses before the pole gives its reading, whatever order the traits are listed in.
- First attempt:
```chord
define trait lent
  on the player measuring, before gauge
    refuse when Sitre is guarded: pole-not-yours
  end on
end trait
```
- What happened: The compiler said "gate-clean". Loading then failed: "`, before gauge` places nothing on this `measuring` clause. An order is stated between clauses that answer a standard action done to the thing". Without it the order of the words decides: with `gauge ..., lent` an unread pole answered "You cannot read it.", and with `lent, gauge ...` the same command answered "Not yours." (scratch story). The guide says the order holds "regardless of the order the traits were listed in" and does not limit it to standard actions.
- Final form: e015-nile-in-flood.story:784
```chord
  a thing, singular, lent, gauge with unit fingers and script carved
```
- Cost: The trait words must be listed in the right order on the pole, and nothing on the line says so.
- Changed the puzzle: no

### F8 — You still lack two gauges
- Kind: said-awkwardly
- Topic: behavior/refusals
- Construct: refuse with a value
- Found by: writer
- Wanted: Writing too soon is refused, and the refusal says how many readings are missing.
- First attempt:
```chord
  refuse when readings-wanted > 0: too-few-readings with count = readings-wanted
```
- What happened: Scratch story, same shape: "Expected a phrase key after the colon." A bare `refuse` takes a value and `refuse when` does not.
- Final form: e015-nile-in-flood.story:161
```chord
  refuse when readings-wanted > 0: too-few-readings
```
- Cost: The refusal no longer says how many. The count is said by the gauges instead.
- Changed the puzzle: no

### F9 — Two more, one more
- Kind: said-awkwardly
- Topic: vocabulary/define-phrases
- Construct: a counter printed as a word in a sentence
- Found by: writer
- Wanted: After a reading the game says how many more gauges you want, in words.
- First attempt:
```chord
    phrase readings-left with count = readings-wanted when it is unread and readings-wanted > 0

  readings-left:
    You still want {number:count} more before you would swear to a number.
```
- What happened: It printed "You still want 1 more before you would swear to a number." I found no marker that prints the word, or that changes the noun after it.
- Final form: e015-nile-in-flood.story:47
```chord
    phrase want-two-more when it is unread and readings-wanted is 2
    phrase want-one-more when it is unread and readings-wanted is 1
```
- Cost: One phrase for each value of the counter.
- Changed the puzzle: no

### F10 — A question asked only while she is guarded
- Kind: wrong-silently
- Topic: characters-and-conversation/exchanges
- Construct: then asks inside select
- Found by: writer
- Wanted: Asked about the river, a guarded Sitre asks you her question, and a frank one just answers.
- First attempt:
```chord
    select on Sitre's state
      when guarded
        phrase sitre-asks
        then asks her-question
      when frank
        phrase sitre-river
    end select
```
- What happened: The compiler said "gate-clean". In play: "One of the story's rules failed here: Conversation statement `then-open` outside dialogue dispatch. (line 795)", and her line was lost as well. Only the initiative page warns of this. `then asks` takes no `when`, so it cannot be gated in the row either.
- Final form: e015-nile-in-flood.story:834
```chord
    phrase sitre-asks when Sitre is guarded
    phrase sitre-river when Sitre is frank
    then asks her-question
```
- Cost: Her frank answer now ends in a question too, so that asking it every time makes sense, and the exchange has an extra line for it.
- Changed the puzzle: the frank Sitre asks again

### F11 — Asking someone who sits in the boat
- Kind: platform-defect
- Topic: tooling/sharpee-test
- Construct: derived test of a person inside a vehicle
- Found by: writer
- Wanted: Every topic row of Sitre's passes its own small test.
- First attempt:
```chord
create Sitre
  a person, proper
  in the ferry
```
- What happened: All eight derived tests of her topics fail: "the standard action refused first: if.action.asking.too_far", with "arranged: player.location = ferry-landing". The test stands the player beside the boat and not in it. In real play the rows work from inside the ferry.
- Final form: e015-nile-in-flood.story:801
```chord
create Sitre aka ferrywoman
  a person, proper, honest, stubborn
  pronouns she
  in the ferry
```
- Cost: Eight accepted derived failures.
- Changed the puzzle: no

### F12 — Sealing what you hold
- Kind: platform-defect
- Topic: tooling/sharpee-test
- Construct: derived test of an action whose slot must be held
- Found by: writer
- Wanted: You seal a thing that is in your hand.
- First attempt:
```chord
define action sealing
  grammar
    seal the target
  the target must be held
```
- What happened: The derived tests of the sealing and unsealing clauses fail with "parse failure: Parse failed: SCOPE_VIOLATION". They arrange the seal and the place, and do not put the roll in the player's hand, which the action asks for in so many words.
- Final form: e015-nile-in-flood.story:173
```chord
define action sealing
  grammar
    seal the target
    seal the target with [the] seal or beetle or scarab
  the target must be held
  otherwise refuse nothing-to-seal
```
- Cost: Seven accepted derived failures.
- Changed the puzzle: no

### F13 — A follower only while he is willing
- Kind: cannot-be-said
- Topic: world/kinds-traits-and-settings
- Construct: follower while
- Found by: writer
- Wanted: Ipi follows you while he is willing, and stops if you frighten him.
- First attempt:
```chord
  a person, proper, follower while Ipi is willing and not ipi-frightened
```
- What happened: Compiler: "Conditional composition isn't supported for `follower` — move the condition inside the trait (`on the player <action>` clauses can test it) or split the behavior." The trait is the platform's, so there is no inside to move it to.
- Final form: e015-nile-in-flood.story:14
```chord
  on every turn while Ipi is willing and not ipi-frightened and not Ipi is here
    move Ipi here
  end on
```
- Cost: He is put beside the player every turn by a line in the story header, far from his own block.
- Changed the puzzle: no

### F14 — He comes in behind you, and nobody is told
- Kind: wrong-silently
- Topic: behavior/what-a-clause-can-bind
- Construct: phrase after move here in the mover's own every turn
- Found by: writer
- Wanted: When Ipi catches up with you the game says so.
- First attempt:
```chord
  on every turn while Ipi is willing and not Ipi is here
    move Ipi here
    phrase ipi-keeps-up
  end on
```
- What happened: He arrived and the line was never printed, and neither was the one in his `when Ipi moves` clause. Smallest case, in a scratch story with a cat: the same `move the cat here` prints the `when the cat moves` line when it is written in a clock that stands with the player, and prints nothing when it is written in the cat's own block. The clause seems to be judged by where its owner stood when it began, and everything it causes is hidden with it.
- Final form: e015-nile-in-flood.story:1067
```chord
  when Ipi moves
    phrase ipi-comes-in when Ipi is here and not Ipi is willing
    phrase ipi-keeps-up when Ipi is here and Ipi is willing
  end when
```
- Cost: The move had to leave Ipi's block for the story header, only so that its words would be seen.
- Changed the puzzle: no

### F15 — Go with the keeper, not once but always
- Kind: wrong-silently
- Topic: characters-and-conversation/goals
- Construct: seek the player as a standing goal
- Found by: writer
- Wanted: While he is willing, Ipi keeps walking to wherever you are.
- First attempt:
```chord
  goal go-with-the-keeper, high
    active when Ipi is willing and not ipi-frightened
    seek the player
  end goal
```
- What happened: He walked with me for three rooms, then stayed behind in the Grain Office for the rest of the game. This is not K15: the condition stayed true all the time. Once the goal's last step was done (we stood still together for a turn), the goal was over and never began again. No message says that a goal runs once.
- Final form: e015-nile-in-flood.story:14
```chord
  on every turn while Ipi is willing and not ipi-frightened and not Ipi is here
    move Ipi here
  end on
```
- Cost: The goal was dropped for a move each turn, so he no longer walks.
- Changed the puzzle: no

### F16 — A requirement about a person by name
- Kind: diagnostic-misled
- Topic: behavior/requirements
- Construct: must with a proper name as subject
- Found by: writer
- Wanted: Comforting Ipi requires that he is frightened.
- First attempt:
```chord
    Ipi's fright must be 1: ipi-calm-enough
```
- What happened: Compiler: "Unknown statement `Ipi's` in `on` block." A must line may begin only with lower-case `the`, `it` or `its`, so a proper-named person can never be its subject. The guide says "a name (`the player`, `the secateurs`) anywhere". The message does not mention any of this.
- Final form: e015-nile-in-flood.story:219
```chord
    refuse when Ipi's fright is 0: ipi-calm-enough
```
- Cost: The requirement is turned round into a refusal.
- Changed the puzzle: no

### F17 — Its own counter, raised but not readable
- Kind: wrong-silently
- Topic: vocabulary/define-trait
- Construct: its <counter> in a must line
- Found by: writer
- Wanted: The trait asks whether its carrier is offended before it accepts an apology.
- First attempt:
```chord
    its chill must be 1: no-offence-taken
    lower its chill by 1
```
- What happened: The compiler said "gate-clean". In play: "One of the story's rules failed here: Field `chill` is not supported here." `raise its chill by 1` and `lower its chill by 1` in the same trait work. `refuse when its chill > 5` is caught by the compiler ("`chill` is not a declared counter"). So the counter can be written through `its` and not read, and only one of the two reads is reported.
- Final form: e015-nile-in-flood.story:232
```chord
    refuse when Sehetep's chill is 0: no-offence-taken
    lower its chill by 1
```
- Cost: The trait names Sehetep, so it is no longer a trait for anyone else.
- Changed the puzzle: no

### F18 — OUT of the ferry
- Kind: platform-defect
- Topic: world/vehicles
- Construct: out in a movement open vehicle
- Found by: writer
- Wanted: At the far bank, OUT puts you ashore.
- First attempt:
```chord
create the ferry aka boat
  a vehicle, singular
  movement: open
  carries: in
  drive: control
```
- What happened: With the ferry lying at the Far Bank, `out` answered "You're riding, not walking." while `exit` answered "You get out of the ferry." The vehicles page says the player "leaves with `out` or `exit`".
- Final form: e015-nile-in-flood.story:272
```chord
extend action exiting
  grammar
    out
    go ashore
    step or climb out
    leave [the] ferry or boat
```
- Cost: Extra grammar for exiting, which makes `out` work.
- Changed the puzzle: no

### F19 — Khety gives the hook to Henu
- Kind: platform-defect
- Topic: world/the-player-role
- Construct: a named player in second person narration
- Found by: writer
- Wanted: Khety gives you the hook.
- First attempt:
```chord
    Khety gives the bolt-hook to the player
```
- What happened: "Khety gives the bolt-hook to Henu." In a story told to "you", the player's character is suddenly a third person. LOOK inside the ferry does the same: "In the ferry you see a sounding pole, Sitre, and Henu."
- Final form: e015-nile-in-flood.story:996
```chord
    Khety gives the bolt-hook to the player when the commission is sealed and Khety is doubting
```
- Cost: None. The two sentences stay in the game as they are.
- Changed the puzzle: no

### F20 — Talking to somebody twice
- Kind: platform-defect
- Topic: characters-and-conversation/greetings
- Construct: a second talk to in one conversation
- Found by: writer
- Wanted: A second TALK TO gets a shorter greeting.
- First attempt:
```chord
define greetings for Nebet
  first time: phrase nebet-first
  asked again: phrase nebet-again
end greetings
```
- What happened: The second `talk to nebet` answered "Nebet doesn't respond." with that row in place, and Khety, who has only `on return` rows, does the same. The greetings page says `asked again:` lets a character "notice being pressed". She was speaking a turn before, so the line is also untrue.
- Final form: e015-nile-in-flood.story:879
```chord
define greetings for Nebet
  first time: phrase nebet-first
  on return: phrase nebet-again
end greetings
```
- Cost: The row was removed. The untrue line stays.
- Changed the puzzle: no

### F21 — He believes a man who swears against himself
- Kind: cannot-be-said
- Topic: characters-and-conversation/principles
- Construct: a principle of the story's own
- Found by: writer
- Wanted: The nomarch has one principle: he will not call a man a liar who swears against his own interest.
- First attempt:
```chord
  never doubts a man who swears against himself
```
- What happened: The guide fixes the categories at seven (betray, lie, harm, steal, break a promise, abandon, trespass), so I did not compile this line. None of the seven is about what a person accepts as true.
- Final form: e015-nile-in-flood.story:1129
```chord
  never lies
  honor before anyone
```
- Cost: The principle is only a sentence he speaks. What he does is decided by the story state. `never lies` and `honor before anyone` are declared and change nothing I could see.
- Changed the puzzle: no

### F22 — A smile that bends the player's own hand
- Kind: cannot-be-said
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: influence acting on the player
- Found by: writer
- Wanted: Having agreed with the nomarch, you find you want to write sixteen until you talk to somebody who will pay for it.
- First attempt:
```chord
  influence favour, active, targeted
    makes mood swayed
    phrase favour-takes-hold on witnessed
  end influence

  refuse when Henu is swayed: hand-will-not
```
- What happened: Not compiled as written. K13 says that an active influence shows nothing and that its mood does not arrive, and no condition asks whether somebody is under an influence.
- Final form: e015-nile-in-flood.story:151
```chord
define condition sixteen-promised: Sehetep is promised and not Henu knows seed-price
```
- Cost: A named condition over the nomarch's state and your knowledge does the work. The influence block only prints a line.
- Changed the puzzle: no

### F23 — The smile lands on the scribe
- Kind: wrong-silently
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: phrase on witnessed for another person
- Found by: writer
- Wanted: The line is said when the nomarch's attention falls on you.
- First attempt:
```chord
    phrase favour-warms on witnessed

  favour-warms:
    The nomarch's attention rests on you, and it is pleasant, like sun on a wall.
```
- What happened: It printed when I came in, and again when Ipi and then Khety came in, still saying "rests on you". Nothing in the block says whom the influence reached.
- Final form: e015-nile-in-flood.story:1348
```chord
  favour-warms:
    The nomarch's attention moves along the hall, and wherever it rests it is pleasant, like sun on a wall.
```
- Cost: The sentence was rewritten so that it is true whoever it lands on.
- Changed the puzzle: no

### F24 — Seeing who is in the next field
- Kind: said-awkwardly
- Topic: world/expanses
- Construct: seeing a person in the next room
- Found by: writer
- Wanted: The far bank is open country, and from any place in it you can see who is in the next.
- First attempt:
```chord
  phrase detail while the player can see Nebet from here:
    A woman is bent over the rows in the bean fields to the west.
```
- What happened: I found no form that sees from one room into the next, so I did not compile this. An expanse has sight, but only from a vehicle or a landmark on coordinates, and a person has no `seen from afar`.
- Final form: e015-nile-in-flood.story:910
```chord
  phrase detail while Nebet is in the Bean Fields:
    A woman is bent over the rows in the bean fields to the west.
```
- Cost: One sentence for each pair of rooms, three in all, each naming its place.
- Changed the puzzle: no

### F25 — One river, except in the middle of it
- Kind: cannot-be-said
- Topic: world/expanses
- Construct: a backdrop present in an expanse
- Found by: writer
- Wanted: The river is the same thing from every bank and from the boat.
- First attempt:
```chord
  in the Stair Foot and the Quay and the Ferry Landing and the Far Bank and the Midstream
```
- What happened: Compiler: "`Midstream` is not a room — a backdrop's list names the rooms it is present in." The guide says "An expanse lowers to a room".
- Final form: e015-nile-in-flood.story:458
```chord
create the river aka water, nile
  a thing, singular, scenery
  in the Stair Foot and the Quay and the Ferry Landing and the Far Bank
```
- Cost: In midstream the river is the one thing you cannot examine.
- Changed the puzzle: no

### F26 — The ferry starts at its landing
- Kind: diagnostic-misled
- Topic: world/expanses
- Construct: an open vehicle starting in a landmark
- Found by: writer
- Wanted: The ferry starts at the Ferry Landing.
- First attempt:
```chord
create the ferry aka boat
  a vehicle, singular
  in the Ferry Landing
  movement: open
```
- What happened: Compiler: "`ferry` is `movement: open` and must start in an expanse — `Ferry Landing` is not one. Write `in <expanse> at <x>, <y>`." The guide says it "starts `in <expanse> at <x>, <y>` or in a landmark".
- Final form: e015-nile-in-flood.story:770
```chord
create the ferry aka boat
  a vehicle, singular
  in the Midstream at 1, 0
  movement: open
```
- Cost: The landing's coordinates are written twice, once in the landmarks and once on the ferry.
- Changed the puzzle: no

### F27 — Apologize to the nomarch
- Kind: diagnostic-misled
- Topic: vocabulary/extend-action
- Construct: a clause on the standard apology
- Found by: writer
- Wanted: The nomarch reacts to the ordinary APOLOGIZE.
- First attempt:
```chord
  after the player apologizing
    lower Sehetep's chill by 1
    phrase sehetep-thaws
  end after
```
- What happened: The compiler said "gate-clean". Loading failed: "no standard action consults `if.action.apologizing`, so this clause would never fire. Check the action word's spelling, or create the verb with `define action apologizing`." `./sharpee messages` lists a standard section "Saying sorry", so there is a verb and no way to hang a clause on it.
- Final form: e015-nile-in-flood.story:231
```chord
  on the player making-amends
    refuse when Sehetep's chill is 0: no-offence-taken
```
- Cost: A second apology verb of my own, answered by a trait with one carrier.
- Changed the puzzle: no

### F28 — In Potters' Street
- Kind: diagnostic-misled
- Topic: world/creating-things
- Construct: in a place whose name takes no article
- Found by: writer
- Wanted: The pots stand in Potters' Street.
- First attempt:
```chord
  a thing, plural, scenery
  in Potters' Street
```
- What happened: Compiler: "Trait `in potters' street` is not declared (`define trait in potters' street`) and is not a v1 adjective." A placement needs an article, and the message offers a trait. An exit line takes the same name without one.
- Final form: e015-nile-in-flood.story:509
```chord
  in the Potters' Street
```
- Cost: An article that is wrong in English.
- Changed the puzzle: no

### F29 — A roll that begins sealed
- Kind: said-awkwardly
- Topic: world/starting-state
- Construct: starts <state of the story's own>
- Found by: writer
- Wanted: The old roll is sealed and the new report is not, and both are the same kind of thing.
- First attempt:
```chord
create the commission aka roll
  a thing, singular, clay-sealed, starts sealed
```
- What happened: Scratch story, same shape: "`full` is not a state `starts` can initialize — known states: locked, unlocked, closed, open, off, on, broken, lit, unlit".
- Final form: e015-nile-in-flood.story:1433
```chord
  change the commission to sealed
```
- Cost: The fact stands in the start block at the end of the file, a thousand lines from the roll.
- Changed the puzzle: no

### F30 — Learn, then say so, in the wrong order
- Kind: said-awkwardly
- Topic: behavior/the-when-suffix
- Construct: change and phrase under the same when
- Found by: writer
- Wanted: If you cannot read the signs yet, you learn them, and the game tells you.
- First attempt:
```chord
    change Henu to numerate when Henu is unlettered
    phrase signs-learned when Henu is unlettered
```
- What happened: Scratch story with a clock, dull then bright: it compiles, the clock becomes bright, and the phrase is not printed. Each `when` is read as its own line runs, so the change makes the second condition false. The words have to come before the event they report, and the same condition is written twice. Khety's hook needs it four times.
- Final form: e015-nile-in-flood.story:695
```chord
    phrase signs-learned when Henu is unlettered
    change Henu to numerate when Henu is unlettered
```
- Cost: No message warns of it. An order of lines that matters, and a condition copied onto each line.
- Changed the puzzle: no

### F31 — A frightened boy says one thing to every question
- Kind: said-awkwardly
- Topic: characters-and-conversation/mood
- Construct: one state that silences every topic row
- Found by: writer
- Wanted: While he is frightened, Ipi says nothing useful, whatever he is asked.
- First attempt:
```chord
define topics for Ipi while ipi-frightened
  about anything: phrase ipi-silent
end topics
```
- What happened: There is no gate on a topic table in the grammar, so I did not compile this. A select on his state cannot hold the exception either, so every line of both rows carries it.
- Final form: e015-nile-in-flood.story:1106
```chord
  about "the mark", "the upper mark", "the new mark", "the false mark", "sixteen", "the gauge", "the wall", "the chisel":
    phrase ipi-silent when ipi-frightened
    phrase ipi-denies when Ipi is denying and not ipi-frightened
    phrase ipi-ashamed when Ipi is shaken and not ipi-frightened
    phrase ipi-ready when Ipi is willing and not ipi-frightened
    phrase ipi-done when Ipi is confessed and not ipi-frightened
  about "the seed", "the seed grain", "the farmers", "nebet", "the tax":
    phrase ipi-silent when ipi-frightened
    phrase you-have-only-heard when not Henu knows seed-price and not ipi-frightened
    phrase ipi-not-mine when Ipi is denying and Henu knows seed-price and not ipi-frightened
    phrase ipi-will-come when Ipi is shaken and Henu knows seed-price and not ipi-frightened
    phrase ipi-ready when Ipi is willing and Henu knows seed-price and not ipi-frightened
```
- Cost: `and not ipi-frightened` is written on nine lines, and every new topic needs it again.
- Changed the puzzle: no

### F32 — Fear as a mood
- Kind: said-awkwardly
- Topic: characters-and-conversation/mood
- Construct: change mood and test it later
- Found by: writer
- Known: K2
- First attempt:
```chord
define mood fearful like anxious, but darker

    change mood to fearful

    phrase ipi-silent when Ipi is fearful
```
- Final form: e015-nile-in-flood.story:1044
```chord
  counter fright between 0 and 1
```

### F33 — The lie weighs on him
- Kind: said-awkwardly
- Topic: characters-and-conversation/conscience
- Construct: burdened by
- Found by: writer
- Known: K11
- First attempt:
```chord
  knows the-carving, witnessed, certain
  burdened by the-carving

    phrase ipi-breaks-down when Ipi is breaking
```
- Final form: e015-nile-in-flood.story:1090
```chord
define phrase ipi-fidgets, stopping
  Ipi rubs one thumb across the palm of his other hand.
or
  Ipi scrubs his hands with sand, though they are clean.
```

### F34 — Street noise in the town, chanting in the temple
- Kind: said-awkwardly
- Topic: world/regions
- Construct: phrase in a region's every turn
- Found by: writer
- Known: K8
- First attempt:
```chord
create the Town
  a region

  on every turn while one chance in 9
    phrase town-noise
  end on
```
- Final form: e015-nile-in-flood.story:8
```chord
  on every turn while standing and the player is in the Town and one chance in 9
    phrase town-noise
  end on
```

### F35 — Whole or broken seal, asked from her row
- Kind: diagnostic-misled
- Topic: behavior/topic-tables
- Construct: two topic lines for two states of another thing
- Found by: writer
- Known: K16
- First attempt:
```chord
    phrase sitre-token when the commission is loose
    phrase sitre-old-keeper when the commission is sealed
```
- Final form: e015-nile-in-flood.story:843
```chord
    phrase sitre-token when the commission is loose
    phrase sitre-old-keeper when not the commission is loose
```

### F36 — Hold the chisel to the mark, or the mark to the chisel
- Kind: read-well
- Topic: vocabulary/define-action
- Construct: two slots in either order with a kind for the tool
- Final form: e015-nile-in-flood.story:100
```chord
define action comparing
  grammar
    compare the target with or to the tool
    compare the tool with or to the target
    fit the tool to or in or into or against the target
    hold the tool to or against the target
    match the tool with or to the target
  the target must be reachable
  the tool must be held
  the tool must be a blade: wrong-tool
  otherwise refuse nothing-to-compare
```

### F37 — The number as rows of an action
- Kind: read-well
- Topic: vocabulary/define-action
- Construct: about rows in a story action
- Final form: e015-nile-in-flood.story:169
```chord
  about "eighty-four", "84", "84 palms", "eighty-four palms", "336", "336 fingers":
    phrase wrong-unit
  otherwise refuse wrong-number
```

### F38 — A scribe who thaws
- Kind: read-well
- Topic: characters-and-conversation/manner
- Construct: manner by the person's own state
- Final form: e015-nile-in-flood.story:1012
```chord
define manner for Khety
  when Khety is doubting:
    beat "He squares the edge of a docket while he speaks."
    beat "He does not look up."
  when Khety is trusting:
    beat "He puts his brush down to answer you."
    beat "He inclines his head by the width of a finger."
end manner
```

### F39 — The nomarch leans on you
- Kind: read-well
- Topic: characters-and-conversation/conversation-threads
- Construct: a thread that ends in an exchange
- Final form: e015-nile-in-flood.story:1139
```chord
define conversation the-request for Sehetep, assertive
  opens when Sehetep is courting
  beat:
    phrase sehetep-flatters
  beat:
    phrase sehetep-leans
    then asks write-sixteen
  conclusion:
    phrase sehetep-ends
end conversation
```

### F40 — The scribe comes when he is sent for
- Kind: read-well
- Topic: characters-and-conversation/goals
- Construct: a goal gated on the story's state
- Final form: e015-nile-in-flood.story:982
```chord
  goal attend-the-hall, high
    active when withdrawn
    move to the Audience Hall
  end goal
```

### F41 — Where the story has drifted from what I meant
- Kind: said-awkwardly
- Topic: world
- Construct: the map and the small rules
- Found by: writer
- Wanted: Twenty-three rooms, a ferry that is a room, and a roll that may be opened like a box.
- First attempt:
```chord
create the Ferry
  a room
  north to the Ferry Landing
  south to the Far Bank
```
- What happened: The list in the intent file already named twenty-five places, so the count there is wrong. I did not compile this ferry: a boat that crosses an expanse says more than a room with two exits, so I chose that. OPEN COMMISSION answers "The commission can't be opened."; only READ and BREAK SEAL open it, and only READ gives the warning. Ipi's fidgets grow each time you see one, and not with the hours the lie has stood.
- Final form: e015-nile-in-flood.story:710
```chord
  about "sixteen", "good years", "the high years":
    phrase list-good-years
```
- Cost: Small. The flood list, with its own topics, was added.
- Changed the puzzle: the crossing is a vehicle now

### F42 — Which room is Ipi in
- Kind: wrong-silently
- Topic: flow/select-on-a-value
- Construct: select on a person's location
- Found by: reader
- Wanted: Ipi walks between the workshop, the pillared court and the forecourt.
- First attempt:
```chord
    select on Ipi's location
      when the Priests' Workshop
        Ipi goes south
```
- What happened: The first attempt is mine, from the intent; the log never shows it. Scratch copy: with the rooms written by name, as every other line writes them, the compiler says "gate-clean" and no arm ever matches. Ipi stays where he began, and "A young priest comes in" is printed 0 times in the whole play script, against 3 with the hyphenated words. `when Priests' Workshop`, without the article, fails the same way. The select page shows only states, so neither the hyphenated spelling nor the silence of the ordinary one is documented there.
- Final form: e015-nile-in-flood.story:1053
```chord
    select on Ipi's location
      when priests'-workshop
        Ipi goes south
```
- Cost: Five arms, on two people, name rooms in lower case with hyphens, a spelling used nowhere else in the story. A writer who uses the room's name gets a person who never moves and no message.
- Changed the puzzle: no

### F43 — Ashore, and no word of where
- Kind: platform-defect
- Topic: world/vehicles
- Construct: getting out of a vehicle in a new place
- Found by: reader
- Wanted: You cross the river and see the far bank.
- First attempt:
```chord
create the ferry aka boat
  a vehicle, singular
  movement: open
  carries: in
```
- What happened: The first attempt is the ferry as the compile log first shows it. The boat prints "The ferry arrives at the Far Bank." and `out` prints "You get out of the ferry." Neither turn prints the room's name or its description. In the winning play the Far Bank is first described on the way home, when the player walks back to it from the canal.
- Final form: e015-nile-in-flood.story:770
```chord
create the ferry aka boat
  a vehicle, singular
  in the Midstream at 1, 0
  movement: open
  carries: in
```
- Cost: The Far Bank's prose is not seen on arrival unless the player types LOOK.
- Changed the puzzle: no

### F44 — He fidgets before he comes in
- Kind: wrong-silently
- Topic: behavior/while-once-before-after
- Construct: order of two every turn clauses on one person
- Found by: reader
- Wanted: Ipi comes in, and then you notice his hands.
- First attempt:
```chord
  on every turn while (Ipi is denying or Ipi is shaken) and one chance in 4
  on every turn while standing and Ipi is here and one chance in 3
    phrase ipi-fidgets
```
- What happened: The first attempt is from compile 4, shortened. Card m-22 prints "Ipi rubs one thumb across the palm of his other hand." and after it "A young priest comes in, sees you, and finds something else to look at." His walking clause moves him, his fidget clause then finds him here and speaks, and the `when Ipi moves` line comes last. Scratch copy: with the fidget clause written above the walking clause, that turn prints only his arrival.
- Final form: e015-nile-in-flood.story:1072
```chord
  on every turn while standing and Ipi is here and one chance in 5
    phrase ipi-fidgets
  end on
```
- Cost: The order of two clauses decides whether he is seen before he arrives, and nothing says so.
- Changed the puzzle: no

### F45 — He follows the boat on foot
- Kind: wrong-silently
- Topic: behavior/the-statements
- Construct: move a person here when the player is in a vehicle
- Found by: reader
- Wanted: He follows you wherever you go.
- First attempt:
```chord
    move Ipi here
```
- What happened: The first attempt is the line in the story. Scratch copy, taking Ipi to the ferry: he stays on the bank when you board ("You can see a ferry and Ipi here."). When the boat slides out into midstream the game says "Ipi comes in close behind you.", though he is not in the boat. `here` means the room, and never the vehicle the player sits in. A second clause that moves him to the ferry puts him aboard, and then he stays in it when you go ashore, because `Ipi is here` is true from inside the boat. The stock `follower` trait is no better: he is left on the landing.
- Final form: e015-nile-in-flood.story:14
```chord
  on every turn while Ipi is willing and not ipi-frightened and not Ipi is here
    move Ipi here
  end on
```
- Cost: A follower who can cross water needs a clause for boarding and another for going ashore. The story has neither.
- Changed the puzzle: no

### F46 — Nothing is written on the report
- Kind: platform-defect
- Topic: world/kinds-traits-and-settings
- Construct: reading a thing that is not readable
- Found by: reader
- Wanted: Once you have written the number, the report shows it.
- First attempt:
```chord
  phrase detail while the papyrus's figure is 12:
    In the space for the number you have written twelve cubits.
```
- What happened: The first attempt is the line in the story. Scratch copy: after `write twelve`, `examine papyrus` shows the number and `read papyrus` answers "There's nothing written on the papyrus." The report has no `readable` text, and the answer states that as a fact about what is on it. The one text a `readable` line takes is fixed, so it cannot hold the number either.
- Final form: e015-nile-in-flood.story:329
```chord
  phrase detail while the papyrus's figure is 12:
    In the space for the number you have written twelve cubits.
```
- Cost: The central document of the story is reported blank after the player has written on it.
- Changed the puzzle: no

### F47 — A trait for each thing that answers a new verb
- Kind: said-awkwardly
- Topic: vocabulary/define-trait
- Construct: on clause for a story action in a thing's own block
- Found by: reader
- Wanted: The report refuses the seal until a number is on it.
- First attempt:
```chord
  refuse when the target is the papyrus and the papyrus's figure is 0: nothing-written
```
- What happened: The first attempt is from compile 4: "`the target is the papyrus` asks which thing the player named. A response that belongs to one thing is written on that thing". It cannot be written there, though. Scratch copy, with `on the player threatening` in Ipi's block: "it runs a thing's `after` clauses and the `on` clauses of its traits, never a thing's own `on` clause". For a standard verb the thing's own clause is right, as in the pole's `on the player taking`. The primer states the rule and says that a trait with one carrier is normal.
- Final form: e015-nile-in-flood.story:192
```chord
define trait blank-form
  on the player sealing
    refuse when the papyrus's figure is 0: nothing-written
  end on
```
- Cost: Six traits with one carrier each: lent, fillable, brittle-seal, blank-form, timid and proud. Four of them name their one carrier inside the trait, and each person's answers stand hundreds of lines from the person.
- Changed the puzzle: no

### F48 — He thinks better of you, twice
- Kind: two-ways
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: a feeling and a state for the same change of heart
- Found by: reader
- Wanted: When you show Khety something sealed he thinks better of you, and his way of speaking warms.
- First attempt:
```chord
  when Khety feels trusts toward Henu:
    beat "He puts his brush down to answer you."
```
- What happened: The first attempt is mine, from the intent. The story changes his feeling, never reads it, and reads a state named trusting instead. Scratch copy: the line above compiles in his manner block, and the play script's output is the same to the letter. The feelings page and the conditions page do not say that a feeling can be tested; I guessed the words from a compiler message ("Split them on a state axis (mood, band, threat, story phase, `feels`)"). `when Khety trusts Henu` is refused with "Expected a predicate (is, has, holds, wears) after the subject."
- Final form: e015-nile-in-flood.story:997
```chord
    change feeling toward Henu to trusts when the commission is sealed and Khety is doubting
    change Khety to trusting when the commission is sealed
```
- Cost: One fact is kept in two places, and only one of them does anything.
- Changed the puzzle: no

### F49 — A character on paper
- Kind: wrong-silently
- Topic: characters-and-conversation/personality-and-temperament
- Construct: personality words and temperament with no effect
- Found by: reader
- Wanted: Ipi is troubled and easily frightened, Khety is stiff, and the nomarch is vain, and it shows.
- First attempt:
```chord
  a person, proper, very remorseful, cowardly
  temperament fear over duty
```
- What happened: The first attempt is from compile 4. Scratch copy: I took out every personality word on the five people, both temperaments, both principles, `burdened by`, `knows the-carving` and Khety's feeling. The whole seeded run, branches included, printed the same words. The guide says that personality "colors how a line is delivered" and that temperament "decides what a person actually does under pressure". It also says that neither generates behavior on its own, and names no line that must be added for them to be read.
- Final form: e015-nile-in-flood.story:1040
```chord
  a person, proper, very remorseful, cowardly, timid
```
- Cost: About a dozen words that tell a reader who these people are and tell the game nothing. Everything that shows is done by states, counters and phrases. F21 has the principles and F33 the burden; this entry is the rest.
- Changed the puzzle: no

### F50 — One hook, and what several would be called
- Kind: said-awkwardly
- Topic: world/creating-things
- Construct: singular of its plural for a thing that is unique
- Found by: reader
- Wanted: There is one papyrus, one hook and one shelf.
- First attempt:
```chord
create the papyrus aka report, sheet
  a thing, singular
```
- What happened: The first attempt is from compile 1: "`papyrus`: write `singular of <its plural>` — the rule cannot tell the other form of `papyrus`." The same was asked for the seal shelf.
- Final form: e015-nile-in-flood.story:600
```chord
  a thing, singular of bolt-hooks
```
- Cost: Four things carry a plural that the story never uses: papyri, bolt-hooks, seal shelves and rows of sandals.
- Changed the puzzle: no

### F51 — You cannot see any ipi
- Kind: platform-defect
- Topic: vocabulary/define-action
- Construct: out of scope message for a proper name
- Found by: reader
- Wanted: Comforting somebody who has walked away says that he is not here.
- First attempt:
```chord
define action comforting
  grammar
    comfort or calm or reassure or soothe the target
  the target must be visible
```
- What happened: The first attempt is the action in the story. Scratch copy, with Ipi in the next room: `comfort ipi` answers "You can't see any ipi here.", with a small letter and "any" before a person's name. `ask ipi about the mark` in the same position answers "You can't see any such thing."
- Final form: e015-nile-in-flood.story:244
```chord
define action comforting
  grammar
    comfort or calm or reassure or soothe the target
  the target must be visible
```
- Cost: Two different wrong sentences for one absent person. Ipi walks about, so players will meet both.
- Changed the puzzle: no

### F52 — The roll at your feet cannot be seen
- Kind: platform-defect
- Topic: vocabulary/define-action
- Construct: must be held with a phrase before the slot
- Found by: reader
- Wanted: Breaking the seal of a roll you have put down tells you that you are not holding it.
- First attempt:
```chord
    unseal the target
    break [the] seal on or of the target
  the target must be held
```
- What happened: The first attempt is from the story. Scratch copy, with the roll dropped in the same room: `unseal commission` answers "You aren't holding the commission.", as the guide promises, and `break seal on commission` answers "You can't see any such thing." Both are lines of one action.
- Final form: e015-nile-in-flood.story:203
```chord
define action unsealing
  grammar
    unseal the target
    break [the] seal on or of the target
  the target must be held
```
- Cost: One wording of the verb denies that a thing in plain view is there.
- Changed the puzzle: no

### F53 — The far bank, in small letters
- Kind: platform-defect
- Topic: world/expanses
- Construct: examining a landmark from the boat
- Found by: reader
- Wanted: From midstream you can look at the bank ahead.
- First attempt:
```chord
  seen from afar: the far bank, a line of dry reeds
```
- What happened: The first attempt is the line in the story, in the form the guide shows. Scratch copy: in midstream `examine far bank` prints "the far bank, a line of dry reeds" and nothing else, with no capital and no full stop. LOOK does not use the line at all; it prints "The Far Bank, in the distance, to the north."
- Final form: e015-nile-in-flood.story:896
```chord
  seen from afar: the far bank, a line of dry reeds
```
- Cost: A fragment stands where a sentence should. Written as a sentence it would read well here, and the guide does not say that this is where it is printed.
- Changed the puzzle: no

### F54 — Sitre waits for an answer
- Kind: wrong-silently
- Topic: characters-and-conversation/exchanges
- Construct: on silence in an exchange
- Found by: reader
- Known: K12
- First attempt:
```chord
  on silence:
    phrase sitre-waits
```
- Final form: e015-nile-in-flood.story:828
```chord
  on silence:
    phrase sitre-waits
```

### F55 — Walking out on the nomarch's question
- Kind: cannot-be-said
- Topic: characters-and-conversation/exchanges
- Construct: a question left unanswered
- Found by: reader
- Known: K14
- First attempt:
```chord
  answer "later", "perhaps", "maybe", "i must measure":
    phrase sehetep-patient
```
- Final form: e015-nile-in-flood.story:1157
```chord
  answer "later", "perhaps", "maybe", "i must measure":
    phrase sehetep-patient
```

### F56 — They walk only when you are not looking
- Kind: said-awkwardly
- Topic: behavior/the-statements
- Construct: a person leaving the room the player is in
- Found by: reader
- Known: K18
- First attempt:
```chord
  on every turn while (Ipi is denying or Ipi is shaken) and one chance in 4
```
- Final form: e015-nile-in-flood.story:1052
```chord
  on every turn while (Ipi is denying or Ipi is shaken) and not Ipi is here and one chance in 4
```

### F57 — Yes or no, kept as a number
- Kind: said-awkwardly
- Topic: world/states
- Construct: a counter used as a second state
- Found by: reader
- Known: K1
- First attempt:
```chord
  states: high-water, falling
```
- Final form: e015-nile-in-flood.story:394
```chord
  counter fall
```
