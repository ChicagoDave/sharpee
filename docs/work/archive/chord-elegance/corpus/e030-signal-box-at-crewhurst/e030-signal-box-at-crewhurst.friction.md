# Friction log: Crewhurst Junction

The first attempts of F1 to F13 and F28 were written down before their first
compile; the others were met on the way and written up after. Evidence marked "scratch story"
was played in a small story under `/tmp/elegance/`.

### F1 — Two ways to read a typed code
- Kind: two-ways
- Topic: vocabulary/define-action
- Construct: matching typed text against fixed answers
- Found by: writer
- Wanted: You ring a code by typing it, and each code has its own answer.
- First attempt:
```chord
define action ringing
  grammar
    ring the code
  the code takes the rest of the line
  phrase goods-taken when the code is "3"
  phrase code-unknown when the code is "9"
```
- What happened: This also works (scratch story: `ring 3` printed "Taken."). `the code is a topic` with `about "3":` rows does the same work, and is better: it takes other spellings, and it has a miss (`otherwise refuse`). With the text form, `ring 4-5-5` printed nothing at all, and there is no way to say "any other code". Neither guide page mentions the other form.
- Final form: e030-signal-box-at-crewhurst.story:101
```chord
  about "3", "three", "3 beats", "three beats":
    phrase wants-one-first when quiet
```
- Cost: one version thrown away
- Changed the puzzle: no

### F2 — A lever that names the levers holding it
- Kind: cannot-be-said
- Topic: vocabulary/define-trait
- Construct: state of the entity in a trait field; a list in a field
- Found by: writer
- Wanted: One rule for all eight levers: a lever lists the levers that hold it, and will not move while any of them is wrong.
- First attempt:
```chord
define trait lever
  data
    needs: list of entity
    barred-by: list of entity
  states, reversible: normal, reversed

  on the player pulling
    refuse when any its needs is normal: held-by
```
- What happened: `parse.trait-field-type: Expected a field type: entity, number, name, or one of`, so a field holds one thing, not several. With single fields, `refuse when its barred is reversed` is refused too: "`reversed` is not a state or a known trait", although the trait that is being written declares `reversed` and every value given to the field carries that trait (scratch story). A platform word such as `is on` is allowed there (scratch story). So no rule can be written once over the frame, and each lever states its own.
- Final form: e030-signal-box-at-crewhurst.story:584
```chord
  on the player pulling
    refuse when the express lever is reversed: already-reversed
    refuse when express-not-given: no-train-given
    the gate lever must be reversed: held-by-the-gates
    the loop lever must be normal: held-by-the-loop
    the junction lever must be normal: held-by-the-junction
  end on
```
- Cost: sixteen clauses where two were meant, with the "already" line copied into each
- Changed the puzzle: no

### F3 — A second value handed to a phrase with `and`
- Kind: wrong-silently
- Topic: vocabulary/define-phrase
- Construct: two parameters on one phrase line
- Found by: writer
- Wanted: Looking at the frame lists each lever by number and says how it stands.
- First attempt:
```chord
    each a-lever
      phrase lever-stands with lever = the match and way = the match's state
    end each
```
- What happened: It compiled, and the second value was lost. "{capitalize the lever} stands {way}." printed "The express lever stands way.", and with a comma in place of `and` it printed the same. In a phrase with `{the other}` in it, the whole line vanished (scratch story). The right form repeats `with`. Then `{way}` printed "a normal", and the number printed "a 1" until it was written `{bare plate}`.
- Final form: e030-signal-box-at-crewhurst.story:572
```chord
      phrase lever-stands-normal with plate = the match's plate with lever = the match when the match is normal
```
- Cost: two phrases, one for each state, and several tries at the marker
- Changed the puzzle: no

### F4 — A machine whose state nothing can ask about
- Kind: said-awkwardly
- Topic: flow/state-machines
- Construct: reading a machine's state in a condition
- Found by: writer
- Wanted: The goods train is held, then drawing in, then in the loop, and other rules ask which.
- First attempt:
```chord
define machine goods-train
  role signal is lever 2
  starts held
  state held
    when pulling the signal: drawing-in

  refuse when goods-train is held: goods-first
```
- What happened: "No entity named `goods-train`." A machine can act when it moves, but no condition reads where it is. I kept a machine only for the lock on lever 7, and it copies its state on to the lock, state by state. The trains became the states of the story itself.
- Final form: e030-signal-box-at-crewhurst.story:219
```chord
    on enter
      change the lever lock to slack
      phrase lock-goes-slack
    end on
```
- Cost: the lock's three states are written twice
- Changed the puzzle: no

### F5 — Jessop walks to the dock and couples the horse box
- Kind: read-well
- Topic: characters-and-conversation/goals
- Construct: goal with a story verb as a step
- Found by: writer
- Final form: e030-signal-box-at-crewhurst.story:1261
```chord
  goal couple-up, high
    active when Jessop has the consignment label and branch-in
    move to the Horse Dock
    couple the horse box
  end goal
```

### F6 — Changing the subject while Eames is in the middle of a sentence
- Kind: wrong-silently
- Topic: characters-and-conversation/conversation-threads
- Construct: two passive conversations for one person
- Found by: writer
- Wanted: Eames stops in the middle of a sentence. If you ask about something else, he lets the first thing drop and starts on the second.
- First attempt:
```chord
define conversation the-frame for Eames, passive
  about "the levers", "the frame"
  beat:
    phrase eames-frame-half
  conclusion:
    phrase eames-frame-whole
end conversation

define conversation the-bells for Eames, passive
  about "the bells"
  beat:
    phrase eames-bells-half
```
- What happened: With the first conversation half done, asking about the second subject printed "Signaller Eames says, "I don't know anything about that."", though he has a whole conversation about it. In a scratch story with two conversations of two lines each, the same question also made him finish the first: "I don't know anything about that." and then "Boat whole." The guide says a passive thread "parks politely and waits". It did not, with or without `passive`, and with or without `on parting:`. The `on the player asking` clause catches the miss and says "One thing at a time", which hides the fault but refuses the question.
- Final form: e030-signal-box-at-crewhurst.story:1240
```chord
  on the player asking
    phrase eames-not-twice
```
- Cost: he refuses the new subject where he should have taken it up
- Changed the puzzle: yes, in small: you must let him finish

### F7 — Jessop notices when Lady Trask is insulted
- Kind: cannot-be-said
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: initiative on a face-act
- Found by: writer
- Wanted: When Lady Trask loses face in front of somebody, that person shows that they saw it.
- First attempt:
```chord
define initiative for Jessop
  on accepts insult:
    phrase jessop-winces
```
- What happened: `parse.initiative-row: Unexpected words after the occasion head`. An occasion is one word, and every face-act is two. The guide page calls face-acts "observable events" that "happen", but it shows no line that makes one happen and none that hears one. Her offence is a state of hers, and nobody else notices it.
- Final form: e030-signal-box-at-crewhurst.story:1418
```chord
    phrase trask-will-not-be-told when Lady Trask is distant
```
- Cost: the behaviour was dropped
- Changed the puzzle: no

### F8 — The viaduct can be ridden and not walked
- Kind: read-well
- Topic: world/vehicles
- Construct: blocked exit beside a vehicle
- Found by: writer
- Final form: e030-signal-box-at-crewhurst.story:517
```chord
  east is blocked while the player is not in the trolley: no-footway
```

### F9 — The bell codes are a table
- Kind: read-well
- Topic: vocabulary/define-action
- Construct: about rows in an action
- Found by: writer
- Final form: e030-signal-box-at-crewhurst.story:148
```chord
  about "2", "two", "3-1", "3 1", "three one":
    phrase no-such-train
```

### F10 — People turn down what is not for them
- Kind: said-awkwardly
- Topic: behavior/what-a-clause-can-bind
- Construct: role of the receiver in giving
- Found by: writer
- Wanted: Everyone hands back what is not for them. Jessop takes papers and nothing else.
- First attempt:
```chord
  on giving anything as the recipient
    the item must be a paperwork: jessop-wants-paper
  end on
```
- What happened: Two refusals. The head with no actor, which is how the guide page writes it (`on taking anything as the taker`), is an error: "A role head names who acts — write `on the player giving anything as the <role>`". Then: "`recipient` is not a role of `giving` — roles: (none)", though the phrases of the same action do have `{the recipient}`. What works is a clause on the person with no role at all, and the guide does not mention it. It cannot see what is being given: on Jessop it also refused the label (K34). So the things refuse to be given, with a second trait, and Jessop will take a newspaper.
- Final form: e030-signal-box-at-crewhurst.story:323
```chord
define trait takes-nothing
  on the player giving
    refuse not-for-them
  end on
end trait
```
- Cost: two traits, and four single refusals on the tea and the label
- Changed the puzzle: no

### F11 — Jessop never moves a vehicle without its label
- Kind: cannot-be-said
- Topic: characters-and-conversation/principles
- Construct: a principle of the author's own
- Found by: writer
- Wanted: Jessop has a rule of his own that he will not break.
- First attempt:
```chord
  never moves a vehicle without its label
```
- What happened: "`moves a vehicle without its label` is not an act category — the vocabulary: betrays a confidence, lies, harms, steals, breaks a promise, abandons, trespasses." His rule is a condition on his goal, and a speech. I gave him `never breaks a promise` and Eames `answers honestly`; neither changed a word of anything I played.
- Final form: e030-signal-box-at-crewhurst.story:1262
```chord
    active when Jessop has the consignment label and branch-in
```
- Cost: the principle is not a principle
- Changed the puzzle: no

### F12 — The lock on lever 7 is a machine moved by the bell
- Kind: read-well
- Topic: flow/state-machines
- Construct: machine moved by an emitted event
- Found by: writer
- Final form: e030-signal-box-at-crewhurst.story:216
```chord
  state holding
    when event marl-lets-go: slack
```

### F13 — Jessop walks past you
- Kind: said-awkwardly
- Topic: characters-and-conversation/goals
- Construct: a line when another person leaves
- Found by: writer
- Wanted: You see Jessop come in and you see him go out.
- First attempt:
```chord
  when Jessop moves
    phrase jessop-passes
  end when
```
- What happened: Near K18, but there is a clause for half of it. `when Jessop moves` fires, and prints wherever the player is, two rooms away included. With `while Jessop is here` it prints when he comes in and never when he goes out, because the condition is read after the move. Walking behind him all the way across the station printed nothing of him but "You can see Jessop here." There is no word for the room he left, so an every-turn clause speaks just before he goes.
- Final form: e030-signal-box-at-crewhurst.story:1257
```chord
  on every turn while branch-in and Jessop is here and Jessop has the consignment label and Jessop is not in the Horse Dock
    phrase jessop-goes-on
  end on
```
- Cost: a long condition that repeats his goal's own
- Changed the puzzle: no

### F14 — One trait, a porter's clause and a player's clause
- Kind: wrong-silently
- Topic: vocabulary/define-trait
- Construct: two actors for one story verb in one trait
- Found by: writer
- Wanted: Jessop can couple the horse box, and you are told that it is his work.
- First attempt:
```chord
define trait couplable
  on the player coupling
    refuse no-coupling
  end on
  on Jessop coupling
    phrase coupled
  end on
end trait
```
- What happened: `compose --check` said gate-clean and then the story would not load: "Trait `couplable` declares more than one clause for the dispatch action `coupling` … the second clause could never fire. Merge the bodies into one clause." They have different actors, so they cannot be merged. With only Jessop's clause, the player's `couple horse box` printed nothing at all, not even the action's `otherwise refuse`. Two traits on the same thing, one clause in each, work as meant, and the message does not say so.
- Final form: e030-signal-box-at-crewhurst.story:278
```chord
define trait porters-work
  on the player coupling
    refuse porters-work-only
  end on
end trait
```
- Cost: a second trait for one refusal
- Changed the puzzle: no

### F15 — A topic row swallows the first line of a conversation
- Kind: wrong-silently
- Topic: characters-and-conversation/conversation-threads
- Construct: topic rows and a conversation on the same words
- Found by: writer
- Wanted: Once Eames has finished a subject, asking again gets "I've told you that".
- First attempt:
```chord
define topics for Eames
  about "the bells":
    phrase eames-told-bells when the-bells is concluded
    phrase eames-one-thing when the-bells is not concluded
```
- What happened: It compiled. Asked about the bells while another subject was half done, he said the topic row's line, and the conversation about the bells moved on a step without saying its first line. `go on` then gave its ending: "You give it him back," to a player who had never heard what "it" was. The same in a scratch story: "Other row." and then "Net whole.", and "Net half." was never said.
- Final form: e030-signal-box-at-crewhurst.story:1370
```chord
define topics for Eames
  about "the locking room"
```
- Cost: the rows were removed, and one general clause answers for every subject
- Changed the puzzle: no

### F16 — `{The lever}` makes the whole line disappear
- Kind: wrong-silently
- Topic: vocabulary/define-phrase
- Construct: capital letter in a marker for a parameter
- Found by: writer
- Wanted: A sentence that begins with the name of a thing.
- First attempt:
```chord
  lever-stands:
    {The lever} stands reversed.
```
- What happened: It compiled and the phrase printed nothing (scratch story: of two phrases, "{capitalize the thing} is here." printed and "{The thing} is here." did not). The guide says that capital letters count, and an `override message` gets an error for it. A story's own phrase gets neither the error nor the line.
- Final form: e030-signal-box-at-crewhurst.story:1707
```chord
    {capitalize the recipient} looks at it, and then at you, and does not
    take it.
```
- Cost: an empty turn, and a search for the reason
- Changed the puzzle: no

### F17 — A player called You
- Kind: wrong-silently
- Topic: world/the-player-role
- Construct: a person named You
- Found by: writer
- Wanted: The player has no name; the story calls them "you".
- First attempt:
```chord
create You
  a person, proper
  playable
```
- What happened: Gate-clean, and then "Error running the tree: No player entity exists yet." The only change that mattered was the name (scratch story).
- Final form: e030-signal-box-at-crewhurst.story:1317
```chord
create the trainee
  a person, proper
  playable
```
- Cost: the player is called "the trainee", which the game then prints
- Changed the puzzle: no

### F18 — Lamps in Platform One
- Kind: diagnostic-misled
- Topic: world/placing-and-wearing
- Construct: placement in a room whose name has no article
- Found by: writer
- Wanted: The gas lamps are in Platform One.
- First attempt:
```chord
create the gas lamps
  a thing, plural of gas lamp, scenery
  in Platform One
```
- What happened: "Trait `in platform one` is not declared (`define trait in platform one`) and is not a v1 adjective." The line needs `the`, though the room was created as `create Platform One` and exits say `south to Platform One`. The message sends you to declare a trait. `starts in Platform One` on a person is accepted.
- Final form: e030-signal-box-at-crewhurst.story:1070
```chord
  in the Platform One
```
- Cost: a wrong article, in the story's one place where the name is a proper one
- Changed the puzzle: no

### F19 — Lever 1 is called lever 1
- Kind: said-awkwardly
- Topic: behavior/conditions
- Construct: a digit or no article in a name
- Found by: writer
- Wanted: The levers are called by their numbers, as signallers call them.
- First attempt:
```chord
create lever 1 aka express signal

    refuse when lever 1 is reversed: already-over
    lever 2 must be reversed: held-by
```
- What happened: `create lever 1` compiled. `refuse when lever 1 is reversed` was "Expected a predicate (is, has, holds, wears) after the subject", and `lever 2 must be reversed` was "Unknown statement `lever` in `on` block". A name with a digit can be created and never spoken of again, and a `must` line needs a name with an article.
- Final form: e030-signal-box-at-crewhurst.story:577
```chord
create the express lever aka lever 1, 1, lever one, express signal
```
- Cost: the code speaks of "the express lever" and the player types "lever 1"
- Changed the puzzle: no

### F20 — Remembering what Eames has said
- Kind: said-awkwardly
- Topic: characters-and-conversation/conversation-threads
- Construct: is concluded outside dialogue
- Found by: writer
- Wanted: Eames knows which things he has already told you.
- First attempt:
```chord
  on the player asking
    phrase eames-told-frame when the-frame is concluded
```
- What happened: `analysis.dialogue-only: is concluded holds only inside dialogue … record the fact where the row can see it`. The clause that catches a missed question is not counted as dialogue, though a missed question is all it ever runs for. The message is clear and its advice works.
- Final form: e030-signal-box-at-crewhurst.story:1242
```chord
    phrase eames-told-frame when the frame is explained
```
- Cost: four states whose only work is to remember: on the frame, the bell, the slides and the register
- Changed the puzzle: no

### F21 — Has the player read it?
- Kind: said-awkwardly
- Topic: characters-and-conversation/memory
- Construct: has examined after reading
- Found by: writer
- Wanted: If you have looked in the old register, you know the code.
- First attempt:
```chord
    phrase card-whole when the player has examined the old register
```
- What happened: `read register` does not count: after it, a line with `when the player has examined the register` stayed silent (scratch story). There is no `has read`. So reading and examining each have the same clause, and the code card has a state to say that you know. The same pair is on the card and on the notice.
- Final form: e030-signal-box-at-crewhurst.story:968
```chord
  on the player examining
    phrase register-reads
    change the code card to completed
  end on
```
- Cost: three clauses written twice, and a state
- Changed the puzzle: no

### F22 — A cold voice
- Kind: wrong-silently
- Topic: characters-and-conversation/manner
- Construct: voice in a manner
- Found by: writer
- Wanted: Lady Trask speaks coldly when she is angry.
- First attempt:
```chord
define manner for Lady Trask
  when Lady Trask is angry:
    voice cold
```
- What happened: It compiled and changed nothing. In a scratch story a person with `mood angry` and `voice cold` answered `"It is wet," says Ann.` with no sign of it. The guide says a voice word "colors the delivery". The `beat` lines beside it do print, and well: "She rubs the grey nose with one knuckle."
- Final form: e030-signal-box-at-crewhurst.story:1441
```chord
  when Lady Trask is angry:
    voice cold
```
- Cost: the coldness is written into the lines themselves
- Changed the puzzle: no

### F23 — The player sees the player on the trolley
- Kind: platform-defect
- Topic: world/vehicles
- Construct: the player listed among a vehicle's contents
- Found by: writer
- Wanted: You ride the trolley over the viaduct.
- First attempt:
```chord
  carries: on
  drive: player
```
- What happened: Every room entered on it ends: "You can see a trolley here." and "On the trolley you see trainee." It happens in a vehicle that never moves too: "In the tub you see Wren." (scratch story).
- Final form: e030-signal-box-at-crewhurst.story:997
```chord
create the trolley aka hand trolley, platelayers' trolley
  a vehicle, singular
```
- Cost: two bad sentences on every turn of the ride
- Changed the puzzle: no

### F24 — Hobday hears the bell before it rings
- Kind: platform-defect
- Topic: world/sound-music-and-images
- Construct: after hearing prints before the sound
- Found by: writer
- Wanted: The bell strikes, and Hobday remarks on it.
- First attempt:
```chord
  after hearing the attention-bell, once
    phrase hobday-on-the-bell
  end after
```
- What happened: The reaction is printed first: "That'll be Marl Cross," says Hobday. "One beat." and then "The block bell strikes once, and waits." The same in a scratch story: "Hob hears it." and then "Ding." I rewrote his line so that he lifts a finger, which reads well before the sound.
- Final form: e030-signal-box-at-crewhurst.story:1299
```chord
  after hearing the attention-bell, once
    phrase hobday-on-the-bell
  end after
```
- Cost: one line written to suit the order
- Changed the puzzle: no

### F25 — Talking to somebody twice
- Kind: platform-defect
- Topic: characters-and-conversation/greetings
- Construct: second TALK TO while the talk is open
- Found by: writer
- Known: K21
- First attempt:
```chord
  on return:
    phrase eames-again
```
- Final form: e030-signal-box-at-crewhurst.story:1386
```chord
  on return:
    phrase eames-again
```

### F26 — Eames waits to be asked
- Kind: cannot-be-said
- Topic: characters-and-conversation/continuation-prompts
- Construct: a line that waits for GO ON
- Found by: writer
- Wanted: If you tell Eames to go on, he finishes the sentence. If you do not, he does not.
- First attempt:
```chord
  conclusion:
    phrase eames-frame-whole
```
- What happened: `go on` works at once and needs nothing written, which is a pleasure. But WAIT works as well: a turn later he finishes unasked. A conversation always moves on the person's own turn, and no form says "only when prompted".
- Final form: e030-signal-box-at-crewhurst.story:1332
```chord
  conclusion:
    phrase eames-frame-whole
    change the frame to explained
```
- Cost: the half sentences ask less of the player than they were meant to
- Changed the puzzle: no

### F27 — Which lever is holding this one
- Kind: said-awkwardly
- Topic: behavior/refusals
- Construct: a value handed to a refusal with a condition
- Found by: writer
- Wanted: One refusal, "Lever 8 is holding it", with the lever filled in.
- First attempt:
```chord
    refuse when its barred is on: held-by with lever = its barred
```
- What happened: "`parse.refuse-when`: Expected a phrase key after the colon." A plain `refuse` may carry a value and a `phrase` may, but `refuse when` and `must` may not, and those are the two that a condition needs.
- Final form: e030-signal-box-at-crewhurst.story:1599
```chord
  held-by-the-gates:
    The handle comes an inch and stops. Lever 8 is holding it: the gates
    are not locked across the lane.
```
- Cost: ten refusals with nearly the same first sentence
- Changed the puzzle: no

### F28 — Everything before the goods is clear
- Kind: said-awkwardly
- Topic: world/states
- Construct: an earlier or later state in a list
- Found by: writer
- Wanted: The evening goes forward through its states. A rule holds for all of them up to a point.
- First attempt:
```chord
define condition goods-in-the-way: the story is before goods-clear
```
- What happened: "The story has only a state to read — write `the story is <state>` or `the story is not <state>`." The states only go forward and their order is written, but no condition can use the order. `use chapters` has `before`, for chapters only.
- Final form: e030-signal-box-at-crewhurst.story:50
```chord
define condition goods-in-the-way: answered or goods-taken or goods-coming or goods-in
```
- Cost: three conditions that list states by name, to be kept in step by hand
- Changed the puzzle: no

### F29 — Six statements for one case
- Kind: said-awkwardly
- Topic: behavior/the-when-suffix
- Construct: one condition over several statements
- Found by: writer
- Wanted: When the line is clear and the card is whole, taking the express does five things.
- First attempt:
```chord
    when branch-clear and the code card is not gapped
      phrase express-accepted
      change the express to coming
      change the runaway wagon to running
      start runaway
      change the story to express-taken
```
- What happened: "Unknown statement `when` in `after` block" (scratch story): there is no such block, and a condition goes on each statement. The order matters as well, because each line reads the state the line above has just changed, so `change the story` has to come after everything that asks about the story, and the card's change after that.
- Final form: e030-signal-box-at-crewhurst.story:119
```chord
    change the express to coming when branch-clear and the code card is not gapped
    change the runaway wagon to running when branch-clear and the code card is not gapped
    start runaway when branch-clear and the code card is not gapped
```
- Cost: the same condition five times, and an order of lines that must not be disturbed
- Changed the puzzle: no

### F30 — Why a lever will not move
- Kind: read-well
- Topic: behavior/requirements
- Construct: must lines over other things' states
- Found by: writer
- Final form: e030-signal-box-at-crewhurst.story:609
```chord
    the gate lever must be reversed: held-by-the-gates
    the bolt lever must be reversed: held-for-want-of-the-bolt
```

### F31 — The bell carries down the stairs and along the platform
- Kind: read-well
- Topic: world/sound-music-and-images
- Construct: a sound with heard and heard from afar
- Found by: writer
- Final form: e030-signal-box-at-crewhurst.story:233
```chord
define sound attention-bell
  heard: The block bell strikes once, and waits.
  heard from afar: From the signal box, thin in the fog, comes one stroke of a bell.
end sound
```

### F32 — The runaway is heard everywhere alike
- Kind: said-awkwardly
- Topic: flow/timers
- Construct: where a timer's lines are heard
- Found by: writer
- Wanted: You hear the wagon more or less clearly according to where you are.
- First attempt:
```chord
define timer runaway for the runaway wagon
```
- What happened: A timer with no owner speaks to the player wherever they are, and one that has an owner speaks only where its owner is. A `define sound` carries two exits and no further. So nothing in between can be said, and "On the shelf the quarry gong strikes" is right only because the timer must start with the player in the box. The first attempt, with the player one room from the wagon, printed nothing at all (scratch story).
- Final form: e030-signal-box-at-crewhurst.story:182
```chord
  struck
    On the shelf the quarry gong strikes, all by itself.
```
- Cost: lines written so as to fit any room
- Changed the puzzle: no

### F33 — A lever with nothing to hold it
- Kind: wrong-silently
- Topic: vocabulary/define-trait
- Construct: an optional field left empty, read in a condition
- Found by: writer
- Wanted: Some levers are held by another, and some are not.
- First attempt:
```chord
  data
    barred: optional entity

  on the player pulling
    refuse when its barred is on: held
```
- What happened: Met while trying to save F2. It compiled. On a lever that leaves the field out, PULL printed, to the player: "One of the story's rules failed here: Field `barred` is not supported here." On a lever that fills it in, the rule worked (scratch story). A field may be declared optional, and then a condition may not touch it.
- Final form: e030-signal-box-at-crewhurst.story:58
```chord
define trait lever
  data
    plate: number
```
- Cost: one more reason to write the locks lever by lever
- Changed the puzzle: no

### F34 — Lady Trask makes people nervous
- Kind: wrong-silently
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: makes mood in a passive influence
- Found by: writer
- Known: K13
- First attempt:
```chord
  influence hauteur, passive, room
    makes mood nervous
```
- Final form: e030-signal-box-at-crewhurst.story:1282
```chord
    makes mood nervous
    phrase trask-looks-you-over on witnessed
```

### F35 — Lever words for the player
- Kind: read-well
- Topic: vocabulary/extend-action
- Construct: extend action with the trade's own words
- Found by: writer
- Final form: e030-signal-box-at-crewhurst.story:72
```chord
extend action pulling
  grammar
    reverse the target
    throw the target
```

### F36 — The train is in, and it is not in yet
- Kind: wrong-silently
- Topic: flow/timers
- Construct: a timer's last line is spoken a turn before it expires
- Found by: reader
- Wanted: When the last wagon has gone by, the train is in, and you can ring 2-1 for it.
- First attempt: from the first compile
```chord
  clearing
    The goods grinds over the points and away into the loop. The last
    wagon goes by with its tail lamp lit, and the main line is empty.
end timer
```
- What happened: The last named turn speaks, and `when drawing-in expires` runs on the turn after. A player who reads "the main line is empty" and types `ring 2-1` is told "There is nothing to ring clear." (scratch copy). The winning play shows the same for the branch train: "The branch train is in at platform two." and then `ring 2-1` gives "There is nothing to ring clear." instead of "Not yet. The branch train is still standing in platform two." The guide does say that a timer "expires the turn after its last named state". Moving the words into the `when drawing-in expires` clause as a phrase put it right (scratch copy), as the story already does for the wagon in the sand.
- Final form: e030-signal-box-at-crewhurst.story:162
```chord
  clearing
    The goods grinds over the points and away into the loop. The last
    wagon goes by with its tail lamp lit, and the main line is empty.
end timer
```
- Cost: for one turn after each arrival the right code gets a wrong answer
- Changed the puzzle: no

### F37 — Hobday's finger, seen from the refreshment room
- Kind: platform-defect
- Topic: world/sound-music-and-images
- Construct: after hearing prints where the player is not
- Found by: reader
- Wanted: Hobday, in the box, lifts a finger when the bell strikes.
- First attempt: the lines in the finished story
```chord
  after hearing the attention-bell, once
    phrase hobday-on-the-bell
  end after
```
- What happened: The phrase prints wherever the player is. With the player in the Refreshment Room, out of reach of the bell, asking Miss Orchard about Eames ended with: `Hobday lifts a black finger. "There's Marl Cross," he says. "One beat. He wants one back."` (scratch copy, same story, other turns). No bell was printed. This is not F24, which is about the order of the two lines. `, once` makes it worse, because the line is then spent.
- Final form: e030-signal-box-at-crewhurst.story:1299
```chord
  after hearing the attention-bell, once
    phrase hobday-on-the-bell
  end after
```
- Cost: a man four rooms away is seen and heard
- Changed the puzzle: no

### F38 — The click from under the floor comes too late
- Kind: wrong-silently
- Topic: flow/state-machines
- Construct: a machine's on enter line printed after the timers' lines
- Found by: reader
- Wanted: Marl Cross repeats 4-5-5, and at once the lock clicks. You draw the pin, and at once the box drops open.
- First attempt: the lines in the finished story
```chord
    on enter
      change the lever lock to slack
      phrase lock-goes-slack
    end on
```
- What happened: A running timer's line comes between the act and the machine's answer. After TAKE PIN: "Taken.", then "The rumble turns hollow. It must be coming up to the viaduct.", and only then "The iron box drops open." After the code, on a turn when the timer speaks: "The express will be held at Marl Cross.", "The gong strikes again. …", "And from under the floor, below lever 7, comes a click." The phrase begins with "And" because it was written to follow the code. The guide says that the transition speaks "in the same turn's output as the clause that made it succeed", which is true and does not say that other things come first.
- Final form: e030-signal-box-at-crewhurst.story:219
```chord
    on enter
      change the lever lock to slack
      phrase lock-goes-slack
    end on
```
- Cost: the cause and its effect are parted at the climax
- Changed the puzzle: no

### F39 — Hobday goes down the stairs and is still here
- Kind: said-awkwardly
- Topic: characters-and-conversation/goals
- Construct: a goal step that speaks and moves in one turn
- Found by: reader
- Wanted: Hobday says that his train is in, and goes back to it.
- First attempt: from the first compile
```chord
  goal back-to-the-engine, high
    active when goods-in
    act hobday-goes
    move to the Goods Yard
  end goal
```
- What happened: Each step takes a turn, so he is still in the box for the turn after "He goes down the stairs to find his engine." LOOK as the next command printed "You can see a hand lamp, a green flag, and Fireman Hobday here." (scratch copy). `when Hobday moves` is no better: it speaks for every room he passes through, and he said his goodbye five times (scratch copy). It is the other half of F13: no form says "as he leaves this room".
- Final form: e030-signal-box-at-crewhurst.story:1303
```chord
  goal back-to-the-engine, high
    active when goods-in
    act hobday-goes
    move to the Goods Yard
  end goal
```
- Cost: a man who has left is listed in the room
- Changed the puzzle: no

### F40 — Pulled over already, said once for eight levers
- Kind: said-awkwardly
- Topic: vocabulary/define-trait
- Construct: a trait's refusal beside the thing's own clause for the same verb
- Found by: reader
- Wanted: Any lever that is pulled over already says so, before it says anything else.
- First attempt: the line F2 suggests, in the trait
```chord
define trait lever
  on the player pulling
    refuse when it is reversed: already-reversed
  end on
```
- What happened: This much of F2 can be written once. It compiled with the line taken out of all eight levers, and `pull 8` twice gave "That lever is pulled over already." (scratch copy). But the thing's own clause is asked first, so lever 2, pulled twice, said "A signal will not clear for a train you have not been given." instead. `, before <trait>` orders two traits, and nothing puts a trait's clause before the thing's own. The primer says that the trait's clause "prints nothing" when the thing has one too; it does print, when the thing's own clause lets the act go on.
- Final form: e030-signal-box-at-crewhurst.story:608
```chord
    refuse when the goods lever is reversed: already-reversed
```
- Cost: the same refusal written sixteen times, with the lever's name changed
- Changed the puzzle: no

### F41 — Lady Trask is ordered about by being asked
- Kind: cannot-be-said
- Topic: vocabulary/define-action
- Construct: an order given to a person (name, comma, command)
- Found by: reader
- Wanted: Lady Trask takes offence at being ordered about.
- First attempt: the line the intent suggests
```chord
define action ordering
  grammar
    the hearer, the order
  the order takes the rest of the line
```
- What happened: "Unexpected `,` in a grammar pattern." In the story, `trask, take the branch train` prints "I don't understand that." So the insult became a polite question: ASK LADY TRASK ABOUT THE HORSE BOX, before asking about the mare, prints "Am I to be told which train I shall take", and the player told her nothing. The order can be had with a verb in front: `tell the hearer to the order` and `order the hearer to the order` both compiled, and ORDER TRASK TO GO HOME offended her (scratch copy).
- Final form: e030-signal-box-at-crewhurst.story:1416
```chord
  about "branch train", "horse box", "label", "consignment label":
    phrase trask-cold when Lady Trask is offended
    phrase trask-will-not-be-told when Lady Trask is distant
```
- Cost: she is angry at something the player did not do
- Changed the puzzle: yes: the offence is asking too soon, not giving orders

### F42 — The day book reads nothing
- Kind: wrong-silently
- Topic: world/kinds-traits-and-settings
- Construct: readable with no text
- Found by: reader
- Wanted: You can read the day book.
- First attempt: the line in the finished story
```chord
create the day book aka train book
  a thing, singular, scenery, readable
```
- What happened: It compiled without a word. READ DAY BOOK prints "The day book reads:" and nothing after the colon (scratch copy). `readable` can be written without `with text "…"`, and neither the compiler nor the game says that there is nothing to read.
- Final form: e030-signal-box-at-crewhurst.story:788
```chord
  a thing, singular, scenery, readable
```
- Cost: an unfinished sentence
- Changed the puzzle: no

### F43 — The slides is explained
- Kind: said-awkwardly
- Topic: behavior/conditions
- Construct: is with a plural name
- Found by: reader
- Wanted: The slides are explained.
- First attempt: the line plain English suggests
```chord
    phrase eames-told-seal when the slides are explained
```
- What happened: "Unknown predicate `are` — expected is, is a, is in, has, holds, wears, feels, knows, remembers, or can see/reach/hear." (scratch copy). The thing is declared `plural`, and its conditions must still be written in the singular.
- Final form: e030-signal-box-at-crewhurst.story:1245
```chord
    phrase eames-told-seal when the slides is explained
```
- Cost: a line of bad English in the code
- Changed the puzzle: no

### F44 — Nowhere to sit
- Kind: platform-defect
- Topic: world/kinds-traits-and-settings
- Construct: an enterable supporter
- Found by: reader
- Wanted: The player can sit on Eames's stool.
- First attempt: the lines in the finished story
```chord
create the stool
  a supporter, singular, scenery, enterable
```
- What happened: SIT ON STOOL prints `I don't know the verb "sit".`, and ENTER STOOL prints "You get into the stool." (scratch copy). It is a supporter, so the word should be "onto", as it is for the trolley: "You get onto the trolley."
- Final form: e030-signal-box-at-crewhurst.story:800
```chord
create the stool
  a supporter, singular, scenery, enterable
```
- Cost: the stool is named, and cannot be sat on by the word anyone would type
- Changed the puzzle: no
