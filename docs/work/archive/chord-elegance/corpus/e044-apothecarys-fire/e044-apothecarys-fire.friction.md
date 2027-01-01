# Friction log: The Assay Office

### F1 — A thing's own states and its trait's states share one slot
- Kind: wrong-silently
- Topic: world/states
- Construct: own states beside trait states
- Found by: writer
- Wanted: The flask is filmed or clean, and, separately, empty, salted or full of aqua regia. Mr Quarles is smooth or ashamed, and, separately, easy or stiff.
- First attempt:
```chord
define trait mine-owner
  states, reversible: easy, stiff
  on the player threatening
    change it to stiff
  end on
end trait

create Mr Quarles
  a person, proper, mine-owner
  states: smooth, ashamed
```
- What happened: It compiled gate-clean. After `threaten quarles`, a card asserting `Mr Quarles is smooth` failed with: State assertion failed: Mr Quarles is smooth. the Mr Quarles is "stiff", expected "smooth". Every row gated on `smooth` stopped matching, so he answered "I don't know anything about that." The flask lost its film line in the same way when it became `empty`. Two composed traits with a clashing state name are an error (`analysis.state-collision`), but two separate lists that overwrite each other are not mentioned. The smallest case is one entity with a `states:` line and one trait with a `states:` line: changing either one takes it out of the other.
- Final form: e044-apothecarys-fire.story:876
```chord
  counter film starts 1
```
- Cost: the second list on each thing became a counter that is only ever 0 or 1 (`film`, `offence`), read through a named condition or `is at least 1`
- Changed the puzzle: no

### F2 — A mood that does not last
- Kind: wrong-silently
- Topic: characters-and-conversation/mood
- Construct: change mood drifts back to the starting mood
- Found by: writer
- Wanted: Bertie's mood climbs from sulky through ordinary to cheerful, and stays there until somebody scolds him. What he washes depends on it.
- First attempt:
```chord
define mood sulky like sad, but darker
  on the player thanking
    change mood to cheerful when Bertie is calm
    change mood to calm when Bertie is sulky
  end on
```
- What happened: It compiled. One turn after `change mood to cheerful` his mood read as `confused`, then `resigned`, then `sad`, and he was never `cheerful` on any turn the player could see. A mood drifts back toward the `mood` line every turn, and passes through unrelated moods on the way. The guide page says only that a mood "changes with `change mood to <word>`"; the drift is mentioned in one comment in chord.ebnf ("Decay (D6) is never declared"). There is no word to make a mood stay.
- Final form: e044-apothecarys-fire.story:1150
```chord
  states, reversible: glum, steady, bright
```
- Cost: a second list of states that says what the mood was meant to say; `mood sulky` is left on him with nothing reading it. Magistrate Finch needed the same (polite, muddled, eased), and his mood only colours his description
- Changed the puzzle: no

### F3 — Raise a counter by the weight of the thing
- Kind: said-awkwardly
- Topic: world/kinds-traits-and-settings
- Construct: raise counter by a trait field
- Found by: writer
- Wanted: Each weight carries its number of grains, and putting it on the pan adds that many to the load.
- First attempt:
```chord
  on the player putting the right pan
    raise the balance's load by its grains
  end on
```
- What happened: error [parse.counter-amount] Expected a non-negative number after `by`. A field declared `number` can be compared but not used as an amount.
- Final form: e044-apothecarys-fire.story:158
```chord
    raise the balance's load by 50 when its grains is 50 and it is in the right pan
    raise the balance's load by 20 when its grains is 20 and it is in the right pan
    raise the balance's load by 10 when its grains is 10 and it is in the right pan
    raise the balance's load by 5 when its grains is 5 and it is in the right pan
    raise the balance's load by 2 when its grains is 2 and it is in the right pan
    raise the balance's load by 1 when its grains is 1 and it is in the right pan
```
- Cost: twelve lines where two were meant, and a new weight means editing the trait
- Changed the puzzle: no

### F4 — Two weights cannot be compared with each other
- Kind: said-awkwardly
- Topic: vocabulary/define-condition
- Construct: compare a counter with another value
- Found by: writer
- Wanted: The beam dips to the left when the thing weighs more than the weights.
- First attempt:
```chord
define condition thing-heavier: the thing-weight is more than the balance's load
```
- What happened: Not compiled: the grammar allows only a number after `is more than`. I wrote each possible weight into three conditions instead.
- Final form: e044-apothecarys-fire.story:213
```chord
define condition big-on-pan: the left pan holds the brass filings or the left pan holds the packet filings or the left pan holds the brown heap
define condition small-on-pan: the left pan holds the brown powder
define condition thing-heavier: (big-on-pan and the balance's load is less than 75) or (small-on-pan and the balance's load is less than 3)
define condition weights-heavier: (big-on-pan and the balance's load is more than 75) or (small-on-pan and the balance's load is more than 3)
define condition beam-is-level: (big-on-pan and the balance's load is 75) or (small-on-pan and the balance's load is 3)
```
- Cost: the numbers 75 and 3 are each written three times, and the filings do not know what they weigh
- Changed the puzzle: no

### F5 — The same three beam lines in three places
- Kind: said-awkwardly
- Topic: vocabulary/define-phrase
- Construct: a phrase inside another phrase
- Found by: writer
- Wanted: One phrase says how the beam lies, whichever hand moved what.
- First attempt:
```chord
define phrase beam-report
  The beam swings and settles{dips-left}{dips-right}{lies-level}.
end phrase
```
- What happened: error [analysis.phrase-in-phrase] `{dips-left}` in phrase `beam-report` names another phrase, but a phrase body cannot invoke a phrase. The message is clear. The define-phrase and prose-paragraphs pages both say a marker "must name something the story declares: a phrase", without saying that this holds only in descriptions. An every-turn clause that reported once and cleared a `swinging` state played well, but the derived tests failed it, because the state was gone by the end of the turn.
- Final form: e044-apothecarys-fire.story:165
```chord
    phrase dips-left when it is counted and thing-heavier
    phrase dips-right when it is counted and weights-heavier
    phrase lies-level when it is counted and beam-is-level
```
- Cost: three phrase lines and a three-line `each` block copied into three clauses
- Changed the puzzle: no

### F6 — A weight that has to remember it was on the pan
- Kind: said-awkwardly
- Topic: behavior/on-and-after
- Construct: where a taken thing was
- Found by: writer
- Wanted: Lifting a weight off the right pan takes its grains off the load. Lifting it out of its box does not.
- First attempt:
```chord
  after the player taking
    lower the balance's load by its grains when it was in the right pan
  end after
```
- What happened: Not compiled: there is no past tense for a place. In `after`, the weight is already in the hand. In `on`, it is still on the pan, but the standard action may yet refuse ("You're carrying too much already.") and the load would have been lowered for nothing.
- Final form: e044-apothecarys-fire.story:155
```chord
  states, reversible: racked, counted
```
- Cost: a state on every weight that exists only to remember where it was
- Changed the puzzle: no

### F7 — An effect in an on clause stands when the action is then refused
- Kind: wrong-silently
- Topic: behavior/on-and-after
- Construct: on clause effects before a standard refusal
- Found by: writer
- Wanted: `empty flask` at the sink pours the acid away.
- First attempt:
```chord
  on the player emptying
    the player must be in the Scullery: empty-at-sink
    change the flask to empty
    phrase flask-emptied
  end on
```
- What happened: The game said "You can't empty the flask." and emptied it: `examine flask` on the next turn showed an empty flask with a film in it. The flask is `a thing`, so the standard action refused after the clause had run. The clause's own phrase was dropped and its changes were kept.
- Final form: e044-apothecarys-fire.story:238
```chord
remove from action emptying
  empty the target

define action draining
```
- Cost: the standard wording removed, and a story action (`draining`) with a clause on a trait
- Changed the puzzle: no

### F8 — A machine that never hears a story action
- Kind: wrong-silently
- Topic: flow/state-machines
- Construct: machine trigger on a story action
- Found by: writer
- Wanted: Turning up the burner moves the flame machine one state.
- First attempt:
```chord
define machine flame
  role cock is the burner
  state low
    when brightening the cock: blue
```
- What happened: It compiled. `turn up burner` printed the clause's line and the machine never moved, with the role and with `brightening the burner`. The guide says "An action trigger fires the turn the action succeeds". `brightening` is a `define action` answered by a trait clause that succeeded. The guide's own example uses a standard action. Emitting an event from the trait's clause worked at once.
- Final form: e044-apothecarys-fire.story:295
```chord
    phrase cock-opened
    emit cock-opened
```
- Cost: two events, and the machine no longer names the thing that drives it
- Changed the puzzle: no

### F9 — An event emitted on every turn is not heard by a machine
- Kind: wrong-silently
- Topic: flow/state-machines
- Construct: emit from an every-turn clause to a machine
- Found by: writer
- Wanted: Now and then the gas pressure moves the flame by itself.
- First attempt:
```chord
  on every turn while the burner is blue
    phrase pressure-moves
    emit pressure-climbed
  end on
```
- What happened: It compiled. With `when event pressure-climbed: roaring` in the blue state, "There is a knock somewhere in the pipes." printed five turns running and the flame stayed blue. The same `emit` from a clause on a command does move the machine. Nothing warns.
- Final form: e044-apothecarys-fire.story:666
```chord
      change the gas pipe to climbing
    or
      change the gas pipe to sinking
```
- Cost: a gas pipe with three states that carry one message to the machine, two named conditions, and a line in two states of the machine to clear it
- Changed the puzzle: no

### F10 — The machine and the burner each keep the state
- Kind: said-awkwardly
- Topic: flow/state-machines
- Construct: read a machine state in a condition
- Found by: writer
- Wanted: The filings dissolve while the flame is blue.
- First attempt:
```chord
define condition flask-at-blue: the flask is in the burner and flame is blue
```
- What happened: Not compiled. The state-machines page shows no way to read what state a machine is in, so the burner has a list of its own with the same four words, and each state of the machine copies itself across when it is entered.
- Final form: e044-apothecarys-fire.story:342
```chord
      change the burner to blue
```
- Cost: the list out, low, blue, roaring is written twice, and four `change` lines keep the two in step
- Changed the puzzle: no

### F11 — A flame heard through the wall
- Kind: wrong-silently
- Topic: flow/state-machines
- Construct: where machine text is heard
- Found by: writer
- Wanted: The player sees the flame change when standing in the Fume Room.
- First attempt:
```chord
    on enter
      change the burner to low
      phrase flame-low
    end on
```
- What happened: In the Laboratory the game printed "The flame burns low and yellow." A machine belongs to the story, so what it says is heard everywhere. An every-turn clause on the burner itself is told only where the burner is.
- Final form: e044-apothecarys-fire.story:335
```chord
      phrase flame-low when the player is in the Fume Room
```
- Cost: the same `when` on four phrases
- Changed the puzzle: no

### F12 — A magistrate who does not wait
- Kind: said-awkwardly
- Topic: characters-and-conversation/continuation-prompts
- Construct: a thread that waits for the player
- Found by: writer
- Wanted: The magistrate stops after each piece of the explanation and waits until the player says go on.
- First attempt:
```chord
define conversation tea-lesson for Magistrate Finch
  opens when Magistrate Finch is following
  beat:
    phrase finch-one
  beat:
    phrase finch-two
  conclusion:
    phrase finch-three
```
- What happened: Three waits in a row played the whole explanation and ended the game. A thread advances on the character's own turns, and a `when` gate that holds a beat also stops "go on" from reaching it. No thread waits for the prompt alone. A blocking exchange after each beat makes him wait, and it accepts "go on" as an answer.
- Final form: e044-apothecarys-fire.story:1347
```chord
    then asks shall-i-go-on
  beat:
    phrase finch-two
    then asks shall-i-go-on
```
- Cost: an exchange that says nothing of its own, and the player says go on twice for each piece: once to answer and once for the beat
- Changed the puzzle: in part

### F13 — Go on, to somebody who is ready
- Kind: platform-defect
- Topic: characters-and-conversation/continuation-prompts
- Construct: go on before the first beat
- Found by: writer
- Wanted: After "He sits forward", go on brings the first piece.
- First attempt:
```chord
  opens when Magistrate Finch is following
  beat:
    phrase finch-one
```
- What happened: The game answered `go on` with "Talk to whom?" and printed his first beat under it in the same turn. Steps: open the thread from a topic row (`tell finch about tea`), then type `go on`. The second `go on` is answered properly.
- Final form: e044-apothecarys-fire.story:1344
```chord
  opens when Magistrate Finch is following
```
- Cost: none in the code; the play waits one turn instead
- Changed the puzzle: no

### F14 — The ending text is lost when a conclusion wins on its own turn
- Kind: platform-defect
- Topic: characters-and-conversation/conversation-threads
- Construct: win in a conclusion
- Found by: writer
- Wanted: The conclusion ends the story with the judgment.
- First attempt:
```chord
  conclusion:
    phrase finch-three
    win finch-judges when the story is fair-minded
```
- What happened: Reached by `go on`, it printed the last piece and then the judgment. Reached by `wait`, it printed the last piece, ended the game, and never printed the judgment. The next command got "The game has ended; only meta commands (RESTART, RESTORE, QUIT, UNDO) are accepted".
- Final form: e044-apothecarys-fire.story:1302
```chord
  on every turn while Magistrate Finch is convinced
    win finch-judges when the story is fair-minded
    lose finch-fooled when the story is deceived
  end on
```
- Cost: one more state (`convinced`) and an every-turn clause that ends the story
- Changed the puzzle: no

### F15 — Silence that is never answered
- Kind: wrong-silently
- Topic: characters-and-conversation/exchanges
- Construct: on silence row of an exchange
- Found by: writer
- Wanted: When the player says nothing, Dr Roth waits, and says so in her own way.
- First attempt:
```chord
  on silence:
    phrase roth-waits
```
- What happened: I never saw the row run. `wait` prints "Time passes..." and nothing else. `say nothing` prints the platform's "Dr Roth waits for an answer to the question." and leaves the exchange open. It was the same for the blocking exchanges of Dr Roth and the magistrate and for Mr Quarles's, which has no strength word. The guide says the row "fires when they say nothing at all".
- Final form: e044-apothecarys-fire.story:1433
```chord
    phrase roth-waits
```
- Cost: three rows and three phrases that no player will read
- Changed the puzzle: no

### F16 — A question the player can walk away from for ever
- Kind: said-awkwardly
- Topic: characters-and-conversation/exchanges
- Construct: an exchange abandoned by leaving
- Found by: writer
- Wanted: Dr Roth asks her question and it stands until it is answered, whatever the player does in between.
- First attempt:
```chord
define conversation examination for Dr Roth, blocking
  opens when Dr Roth is satisfied
  beat:
    phrase roth-examines
    then asks which-first
```
- What happened: Leaving the room closed the exchange, and nothing reopened it. Back in the Laboratory, `say salt` gave "No one has asked you anything." and the Fume Room stayed barred, so the story could not be finished. Neither the exchange nor the blocking thread asks again.
- Final form: e044-apothecarys-fire.story:149
```chord
    phrase roth-question-stands when Dr Roth is satisfied
```
- Cost: a line when the player comes back in, and a topic row (`ask roth about question`) that opens the exchange again
- Changed the puzzle: no

### F17 — A conscience that never gets heavier
- Kind: cannot-be-said
- Topic: characters-and-conversation/conscience
- Construct: breaking band
- Found by: writer
- Wanted: Mr Quarles is burdened by the widow's money, and when his conscience is worked on hard enough he gives up the key.
- First attempt:
```chord
  knows widow-pell, witnessed, certain
  burdened by widow-pell

  about "widow pell", "the widow":
    move the iron key to the player when Mr Quarles is breaking
```
- What happened: His band stayed at `clear` through ten askings, a threat and a dozen turns, also with three burdens, `confided`, `never betrays a confidence` and `temperament desire over fear` on him. The guide says the band "is derived from what the person is holding and what has been asked of them", but not what raises it, and I found nothing in the documentation that does. `is burdened` was false for a man with a `burdened by` line.
- Final form: e044-apothecarys-fire.story:412
```chord
define condition certificate-read: the share certificate is studied
define condition offended: Mr Quarles's offence is at least 1
define condition widow-told: certificate-read and Mr Quarles is smooth and not offended
```
- Cost: plain states and a counter do the work; the `burdened by` line is left on him and changes nothing
- Changed the puzzle: in part

### F18 — Helpfulness that affects nobody
- Kind: wrong-silently
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: influence block with three people in the room
- Found by: writer
- Wanted: Mr Quarles's helpfulness makes the magistrate uneasy, and Dr Roth shrugs it off.
- First attempt:
```chord
  influence helpfulness, active, room
    makes threat uneasy
    phrase quarles-helps on witnessed
    phrase quarles-resisted on resisted
  end influence
```
- What happened: It compiled. With Mr Quarles, Dr Roth (`resists helpfulness`) and the magistrate all in the Hearing Room, neither phrase was printed on any turn, and `phrase detail while Magistrate Finch is uneasy` never showed. The page does not say what makes an active influence act.
- Final form: e044-apothecarys-fire.story:1220
```chord
  influence helpfulness, active, room
    makes threat uneasy
    phrase quarles-helps on witnessed
    phrase quarles-resisted on resisted
  end influence
```
- Cost: dead lines, kept because they say what I meant
- Changed the puzzle: no

### F19 — How a person loses face
- Kind: cannot-be-said
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: a face-act in a clause
- Found by: writer
- Wanted: When Mr Quarles gives up the key he admits fault, and anyone watching knows it.
- First attempt:
```chord
    Mr Quarles admits fault when widow-told
```
- What happened: Not compiled. The page says face-acts "are observable events rather than declarations" and shows no line that makes one happen. I did not find a statement for it in chord.ebnf, where the words appear only inside `define honor`.
- Final form: e044-apothecarys-fire.story:1236
```chord
    change Mr Quarles to ashamed when widow-told
```
- Cost: he is ashamed in private, as a state
- Changed the puzzle: no

### F20 — Dr Roth's rules are not among the seven
- Kind: cannot-be-said
- Topic: characters-and-conversation/principles
- Construct: a principle of the story's own
- Found by: writer
- Wanted: She has two principles: nothing without a label is used in her laboratory, and nobody tastes a reagent.
- First attempt:
```chord
  never uses an unlabelled reagent
  never lies
```
- What happened: error [analysis.unknown-act-category] `uses an unlabelled reagent` is not an act category — the vocabulary: betrays a confidence, lies, harms, steals, breaks a promise, abandons, trespasses — did you mean `lies`?. The list in the message is useful and the suggestion is not. Her principles also govern what others do in her room, which `never` does not cover.
- Final form: e044-apothecarys-fire.story:57
```chord
    refuse when Dr Roth is waiting: roth-not-yet
    refuse when Dr Roth is satisfied: roth-not-yet
```
- Cost: her rules are refusals on the bottles, and her own block does not mention them
- Changed the puzzle: no

### F21 — A requirement about a person with a name
- Kind: diagnostic-misled
- Topic: behavior/requirements
- Construct: must line with a proper name
- Found by: writer
- Wanted: Dr Roth must be content before any acid is poured.
- First attempt:
```chord
    Dr Roth must be content-with-method: roth-not-yet
```
- What happened: error [parse.unknown-statement] Unknown statement `Dr` in `on` block. The requirements page says the subject opens in lowercase, then allows "a name (`the player`, `the secateurs`) anywhere", so a proper name has no `must` line at all. The message does not mention that. `refuse when not` is an error too, so I listed the states she must not be in.
- Final form: e044-apothecarys-fire.story:57
```chord
    refuse when Dr Roth is waiting: roth-not-yet
    refuse when Dr Roth is satisfied: roth-not-yet
```
- Cost: two refusals for one requirement; a new state on her would need a third
- Changed the puzzle: no

### F22 — A street and a study that need an article
- Kind: said-awkwardly
- Topic: world/placing-and-wearing
- Construct: placement in a place with a proper name
- Found by: writer
- Wanted: The shops are in Assay Street. The notebooks are in Dr Roth's Study.
- First attempt:
```chord
  in Assay Street
```
- What happened: error [analysis.trait-not-declared] Trait `in assay street` is not declared (`define trait in assay street`) and is not a v1 adjective. The message sends you to declare a trait. The line needs an article even where English has none.
- Final form: e044-apothecarys-fire.story:744
```chord
  in the Assay Street
```
- Cost: "in the Assay Street" and "in the Dr Roth's Study" throughout
- Changed the puzzle: no

### F23 — A label that is on no bottle
- Kind: said-awkwardly
- Topic: behavior/conditions
- Construct: is in a kind of thing
- Found by: writer
- Wanted: A label is loose while it is not on one of the bottles.
- First attempt:
```chord
define condition loose-label: it is a printed-label and it is not in a reagent-bottle
```
- What happened: error [analysis.unknown-entity] No entity named `reagent-bottle`. A place in a condition is one named thing and cannot be a sort of thing.
- Final form: e044-apothecarys-fire.story:137
```chord
define condition loose-label: it is a printed-label and it is not in the square bottle and it is not in the round bottle and it is not in the tall bottle and it is not in the ribbed bottle and it is not in the squat bottle
```
- Cost: all five bottles named in one line
- Changed the puzzle: no

### F24 — Named conditions hide what they say from the overlap check
- Kind: said-awkwardly
- Topic: characters-and-conversation/topic-recency
- Construct: phrase overlap through a named condition or counter
- Found by: writer
- Wanted: Mr Quarles has one reply when he has been threatened, one when he gives way, and one afterwards.
- First attempt:
```chord
    phrase quarles-cold when widow-told-cold
    phrase quarles-gives-way when widow-told
    phrase quarles-nods when Mr Quarles is ashamed
```
- What happened: error [analysis.phrase-overlap] `quarles-cold` and `quarles-gives-way` can both match the same state. They cannot: one names `smooth` and `stiff`, the other `smooth` and `easy`. The check does not look inside a named condition. It also rejected `offence is 0` beside `offence is at least 1`, and accepted `offended` beside `not offended`.
- Final form: e044-apothecarys-fire.story:1247
```chord
    phrase quarles-evades when Mr Quarles is smooth and not certificate-read
    phrase quarles-cold when Mr Quarles is smooth and certificate-read and offended
    phrase quarles-gives-way when Mr Quarles is smooth and certificate-read and not offended
    phrase quarles-nods when Mr Quarles is ashamed
```
- Cost: the conditions are spelled out again in the rows, although they have names
- Changed the puzzle: no

### F25 — Reading is not examining
- Kind: said-awkwardly
- Topic: characters-and-conversation/memory
- Construct: has examined after reading
- Found by: writer
- Wanted: The widow moves him only once the player has read the certificate.
- First attempt:
```chord
define condition certificate-read: the player has examined the share certificate
```
- What happened: It compiled. After `read certificate`, which prints the whole text, the condition was still false, and showing it to Mr Quarles did nothing. After `examine certificate` it was true. There is no `has read`.
- Final form: e044-apothecarys-fire.story:784
```chord
  after the player examining, reading
    change the share certificate to studied
  end after
```
- Cost: a state on the certificate (`folded, studied`) that exists only to remember
- Changed the puzzle: no

### F26 — People who know nothing of what you have not seen
- Kind: diagnostic-misled
- Topic: behavior/topic-tables
- Construct: an entity topic row out of sight
- Found by: writer
- Wanted: Mr Quarles talks about the gold bar while it is locked in the strong room.
- First attempt:
```chord
  about the gold bar:
    phrase quarles-on-bar
```
- What happened: He said "I don't know anything about that." Dr Roth did the same about Mr Quarles, the magistrate about tea and Bertie about the flask, each until the player had come across the thing. The topic-tables page says entity rows "resolve like any noun", which is the only hint. A quoted row with the same words works everywhere.
- Final form: e044-apothecarys-fire.story:1254
```chord
  about "bar", "gold bar":
```
- Cost: every row about a thing is quoted, and the aliases on the thing are written a second time
- Changed the puzzle: no

### F27 — A thing and other words in one row
- Kind: said-awkwardly
- Topic: behavior/topic-tables
- Construct: entity and quoted topics in one row
- Found by: writer
- Wanted: Asking Bertie about washing or about the flask gets the same answer.
- First attempt:
```chord
  about "washing", the flask:
    phrase bertie-washing
```
- What happened: error [parse.topics-alias] Expected a quoted alias after the comma. The other way round (`about the iron key, "strong room":`) is a different error, [parse.topics-colon] Expected `:` after the topic key, which does not say that the two sorts cannot share a row.
- Final form: e044-apothecarys-fire.story:1202
```chord
  about "washing", "flask":
```
- Cost: none in the end, because F26 made all the rows quoted; before that, whole rows were written twice
- Changed the puzzle: no

### F28 — Bertie speaks first
- Kind: said-awkwardly
- Topic: characters-and-conversation/initiative
- Construct: on an open floor
- Found by: writer
- Wanted: When the player comes into the Scullery, Bertie speaks without being asked, and what he says fits his mood.
- First attempt:
```chord
define initiative for Bertie
  on an open floor, when Bertie is sulky:
    phrase bertie-speaks-sulky
```
- What happened: It compiled and he never spoke. The initiative page warns about it: "The same is true of `on an open floor:`, so do not use it yet." No other occasion covers somebody walking in. A goal with a `say` list does, and it starts again at each visit.
- Final form: e044-apothecarys-fire.story:1182
```chord
  goal speak-first, medium
    active when the player is in the Scullery
    say to the player:
      phrase bertie-speaks-cheerful when Bertie is bright
      phrase bertie-speaks-sulky when Bertie is glum
      phrase bertie-speaks-ordinary when Bertie is steady
  end goal
```
- Cost: speaking first is written as an errand
- Changed the puzzle: no

### F29 — Odds and ends that do not repeat
- Kind: cannot-be-said
- Topic: flow/select-with-a-strategy
- Construct: randomly without repeating the last one
- Found by: writer
- Wanted: Bertie sings, drops a spoon or looks out of the window, in no fixed order and never the same thing twice running.
- First attempt:
```chord
define phrase bertie-idles, shuffled
```
- What happened: Not compiled. The five strategies are listed on the page. `randomly` may repeat and `cycling` has a fixed order.
- Final form: e044-apothecarys-fire.story:1450
```chord
define phrase bertie-idles, randomly
  Bertie sings two lines of a hymn and forgets the third.
or
  Bertie drops a spoon in the sink.
```
- Cost: he may drop the spoon twice running
- Changed the puzzle: no

### F30 — its for a field, but not for a counter
- Kind: wrong-silently
- Topic: world/scores-live-on-owners
- Construct: its with a counter in a trait clause
- Found by: writer
- Wanted: Emptying the flask leaves a film in it.
- First attempt:
```chord
    set its film to 1
```
- What happened: It compiled, with `counter film` on the flask that carries the trait. In play: "One of the story's rules failed here: No trait on this entity carries the field `film`. (line 233)". The player reads that sentence. The compiler could have said it.
- Final form: e044-apothecarys-fire.story:233
```chord
    set the flask's film to 1
```
- Cost: the trait names its one carrier
- Changed the puzzle: no

### F31 — A verb the check allows and the story will not load
- Kind: diagnostic-misled
- Topic: behavior/on-and-after
- Construct: clause on a verb that is not standard
- Found by: writer
- Wanted: Tasting a bottle is refused.
- First attempt:
```chord
  on the player tasting, smelling, drinking
    refuse never-taste
  end on
```
- What happened: The compile said "gate-clean". Loading the story then failed: "`on tasting it` — no standard action consults `if.action.tasting`, so this clause would never fire." The message is good and comes one step too late.
- Final form: e044-apothecarys-fire.story:114
```chord
define action tasting
  grammar
    taste the target
  the target must be reachable
  otherwise refuse not-lunch
```
- Cost: one small action
- Changed the puzzle: no

### F32 — Hands full, and nothing said
- Kind: platform-defect
- Topic: world/placing-and-wearing
- Construct: put with an implicit take that fails
- Found by: writer
- Wanted: Moving a label from one bottle to another while carrying a lot.
- First attempt:
```chord
> take all
> put water label on square bottle
> put water label on round bottle
```
- What happened: `take all` picked up fourteen things. The limit counted later: `take water label` then gave "You're carrying too much already.", and `put water label on round bottle` printed an empty line and nothing else. In another play the same limit refused an eleventh thing taken by name, so `take all` goes past it.
- Final form: e044-apothecarys-fire.story:21
```chord
  on the player taking
    refuse when Dr Roth is waiting: bottles-stay
  end on
```
- Cost: the bottles stay on the bench until they are labelled, which suits Dr Roth
- Changed the puzzle: no

### F33 — The description that a branch remembers
- Kind: platform-defect
- Topic: tooling/sharpee-test
- Construct: phrase detail while, after a branch forks
- Found by: writer
- Wanted: After the bun, examining Bertie shows him whistling.
- First attempt:
```chord
  phrase detail while Bertie is bright:
    He is whistling, and holding every glass up to the window.
```
- What happened: In a branch of the test tree that forks in the Front Hall, `Bertie is bright` passed as a state after `give bun to bertie`, and `examine bertie` still printed the line for `glum`. The same commands in `./sharpee play` printed the right line. The condition on a description seems to read an earlier world once a branch has been restored. I could not test RESTORE itself: `save` said "Save failed." in that player.
- Final form: e044-apothecarys-fire.story:1154
```chord
  phrase detail while Bertie is bright:
    He is whistling, and holding every glass up to the window.
```
- Cost: the branch checks the state and not the words
- Changed the puzzle: no

### F34 — A list that loses its articles
- Kind: platform-defect
- Topic: world/creating-things
- Construct: inventory list
- Found by: writer
- Wanted: The inventory reads as a sentence.
- First attempt:
```chord
> inventory
```
- What happened: You are carrying: "a notebook, litmus book, packet filings, share certificate". Only the first thing has its article.
- Final form: e044-apothecarys-fire.story:1045
```chord
create the notebooks
  a thing, plural, scenery
```
- Cost: none
- Changed the puzzle: no

### F35 — A test for each bottle
- Kind: read-well
- Topic: flow/select-on-a-value
- Construct: select on a trait field
- Final form: e044-apothecarys-fire.story:27
```chord
    select on its contents
      when salt
        phrase litmus-red when the tool is a litmus-paper
        phrase silver-cloud when the tool is a silver-solution
        phrase copper-dull when the tool is a copper-wire
        phrase splint-wet when the tool is a pine-splint
```

### F36 — A label in the wrong home
- Kind: read-well
- Topic: vocabulary/define-condition
- Construct: is not in its field
- Final form: e044-apothecarys-fire.story:136
```chord
define condition misplaced-label: it is a printed-label and it is not in its home
```

### F37 — An afternoon on the clock
- Kind: read-well
- Topic: flow/sequences
- Construct: define sequence with turns later
- Final form: e044-apothecarys-fire.story:1436
```chord
define sequence the afternoon
  at turn 100
    change the hall clock to middling
    phrase bell-one
  60 turns later
    change the hall clock to late
    phrase bell-two
  50 turns later
    change the hall clock to last
    phrase bell-three
  60 turns later
    lose coach-gone
```

### F38 — A bottle washed by and by
- Kind: read-well
- Topic: flow/timers
- Construct: define timer for a person
- Final form: e044-apothecarys-fire.story:1194
```chord
define timer washing for Bertie
  scrubbing
  rinsing
end timer
```

### F39 — The same question, answered twice
- Kind: read-well
- Topic: flow/select-with-a-strategy
- Construct: define phrase, stopping
- Final form: e044-apothecarys-fire.story:1460
```chord
define phrase roth-on-bottles, stopping
  "Five bottles, five labels. Test, then label. I will not have a thing used in my laboratory that does not say what it is."
or
  "You have had my rule. Litmus first, and it will save you half the work."
end phrase
```

### F40 — An answer and its lesson
- Kind: read-well
- Topic: characters-and-conversation/exchanges
- Construct: answer rows that ask again
- Final form: e044-apothecarys-fire.story:1425
```chord
define exchange which-first for Dr Roth, blocking
  answer "salt", "spirits of salt":
    change Dr Roth to content-with-method
    phrase roth-right
  answer "nitre", "aqua fortis":
    phrase roth-wrong
    then asks which-first
```

### F41 — The magistrate warms to you
- Kind: read-well
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: detail while someone feels likes
- Final form: e044-apothecarys-fire.story:1296
```chord
  phrase detail while Magistrate Finch feels likes toward Nora Vance:
    He looks at you as a man looks at whoever brought the tea.
```

### F42 — The second wash never ends
- Kind: wrong-silently
- Topic: flow/timers
- Construct: start a timer that has already expired
- Found by: reader
- Wanted: Every time the flask is given to Bertie he washes it, and it comes back. The intent sends a dirty flask back to him after each mistake.
- First attempt:
```chord
  after the player giving the flask
    start washing
```
- What happened: (First attempt from the finished story.) The first wash works. Give him the flask a second time and the game says "Bertie takes the flask over to the sink.", and it never comes back: eleven turns later `take flask` says "You can't reach the flask." `start` does nothing on a timer that has expired, and neither the compiler nor the game says so. The timers page says "`start` on a running timer is a no-op; `restart` is the explicit form", and nothing about an expired one. Smallest change, scratch copy: `restart washing` in place of `start washing`, and both washes finish. A scratch story with one person, one timer and one flask does the same.
- Final form: e044-apothecarys-fire.story:1163
```chord
  after the player giving the flask
    start washing
    phrase bertie-takes-flask
  end after
```
- Cost: any mistake with the acid that needs a second wash makes the story impossible to finish. No turn in the play script washes twice
- Changed the puzzle: yes, by accident: the player gets one wash

### F43 — A question that lapses while you stand there
- Kind: wrong-silently
- Topic: characters-and-conversation/exchanges
- Construct: an open exchange lapses after a few turns
- Found by: reader
- Wanted: Dr Roth asks which acid goes in first and waits for an answer.
- First attempt:
```chord
define exchange which-first for Dr Roth, blocking
  on silence:
    phrase roth-waits
```
- What happened: (First attempt from the finished story.) F16 is about leaving the room. This happens without leaving. Scratch copy: after her question, four `wait`s and then `say salt` gave "No one has asked you anything.", and `north` was still refused. Looking about and dropping things for five turns did the same. In a scratch story the answer still worked after two waits and not after three. The exchange closed with nothing printed: not the `on silence` row, and not an `on leaving` row either, which also stayed silent when the player walked out. The page says a blocking exchange "holds the floor" until it resolves.
- Final form: e044-apothecarys-fire.story:1425
```chord
define exchange which-first for Dr Roth, blocking
  answer "salt", "spirits of salt":
    change Dr Roth to content-with-method
    phrase roth-right
  answer "nitre", "aqua fortis":
    phrase roth-wrong
    then asks which-first
  on silence:
    phrase roth-waits
end exchange
```
- Cost: she reminds the player only on coming back into the room (line 149), so a player who stays is told nothing and finds the door barred
- Changed the puzzle: no

### F44 — Active does nothing, passive works
- Kind: two-ways
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: influence mode active or passive
- Found by: reader
- Wanted: Mr Quarles's helpfulness is felt by whoever is in the room with him.
- First attempt:
```chord
  influence helpfulness, active, room
```
- What happened: (First attempt from the finished story.) This is the cause of the silence in F18. Scratch copy: with `passive` in place of `active` and nothing else changed, "Mr Quarles offers to explain the whole thing to the magistrate himself, to save you the trouble." prints in the Hearing Room. It also prints in the Front Hall, with only the player there, each time she comes in. In a scratch story with two other people, `passive` printed the `witnessed` and the `resisted` phrase once each, for `room` and for `proximity`. `active` printed neither for `room`, `proximity` or `targeted`. The page names the two modes, does not say how they differ, and uses `active` in its example. Even when it lands, `makes threat` and `makes mood` never showed: the person still read as `safe` and `calm` on every turn.
- Final form: e044-apothecarys-fire.story:1220
```chord
  influence helpfulness, active, room
    makes threat uneasy
    phrase quarles-helps on witnessed
    phrase quarles-resisted on resisted
  end influence
```
- Cost: the block stayed silent for want of one word, and that word would still not make the magistrate uneasy
- Changed the puzzle: no

### F45 — A trait for one thing, so that a clause may answer
- Kind: said-awkwardly
- Topic: vocabulary/define-trait
- Construct: story action needs a trait on its one carrier
- Found by: reader
- Wanted: Threatening Mr Quarles makes him stiffen. Filing the bar gives filings.
- First attempt:
```chord
create Mr Quarles
  on the player threatening
    phrase quarles-stiffens
  end on
```
- What happened: (First attempt is the line the intent suggests.) A scratch copy with such a clause in a thing's own block gives error [analysis.story-action-on-clause] "`filing` is this story's own action, and it runs a thing's `after` clauses and the `on` clauses of its traits, never a thing's own `on` clause." The message is clear. A standard verb such as `taking` has no such rule. So seven traits have exactly one carrier each: `mine-owner`, `bottle-washer`, `gas-cock`, `fillable`, `precipitant`, `soft-metal` and `reaction-vessel`.
- Final form: e044-apothecarys-fire.story:417
```chord
define trait mine-owner
  on the player threatening
    set Mr Quarles's offence to 1
    phrase quarles-stiffens
  end on
  on the player flattering
    phrase quarles-flattered
  end on
end trait
```
- Cost: what Mr Quarles does when threatened is written nearly 800 lines away from Mr Quarles, in a trait that names him anyway
- Changed the puzzle: no

### F46 — Four traits that only name four things
- Kind: two-ways
- Topic: vocabulary/define-action
- Construct: the tool is a named thing
- Found by: reader
- Wanted: A drop of silver solution does one thing, and copper wire does another.
- First attempt:
```chord
        phrase silver-cloud when the tool is the silver dropper
```
- What happened: (First attempt is the line the intent suggests.) The primer says an action asking which thing was named is an error, `analysis.slot-identity-test`, and to ask what sort of thing it is. The story follows that with four empty traits, each on one thing. The rule does not reach a trait's clause. Scratch copy: all four traits removed and the tools named, it compiled clean and every test gave the same result. I did not find this in the guide pages I read.
- Final form: e044-apothecarys-fire.story:97
```chord
define trait litmus-paper
end trait
define trait silver-solution
end trait
define trait copper-wire
end trait
define trait pine-splint
end trait
```
- Cost: four empty traits, and `testing-tool, litmus-paper` on a thing that is already the litmus book
- Changed the puzzle: no

### F47 — Every test written out for every bottle
- Kind: two-ways
- Topic: flow/select-on-a-value
- Construct: select arms or conditions on a field
- Found by: reader
- Wanted: Silver makes a white cloud only in the spirits of salt. Copper fumes only in the aqua fortis. The splint blackens only in the oil of vitriol.
- First attempt:
```chord
    phrase silver-cloud when the tool is a silver-solution and its contents is salt
    phrase silver-clear when the tool is a silver-solution and not its contents is salt
```
- What happened: (First attempt is the line the intent suggests.) F35 calls the `select` a form that reads well, and each arm does. But the word "only" is gone: silver staying clear is written four times, and so are the dull copper and the wet splint. Scratch copy: nine lines like the two above replaced the whole block and gave the same results on every turn of the play. The select page does not mention that a field can be tested in a `when`.
- Final form: e044-apothecarys-fire.story:27
```chord
    select on its contents
      when salt
        phrase litmus-red when the tool is a litmus-paper
        phrase silver-cloud when the tool is a silver-solution
        phrase copper-dull when the tool is a copper-wire
        phrase splint-wet when the tool is a pine-splint
      when nitre
        phrase litmus-red when the tool is a litmus-paper
        phrase silver-clear when the tool is a silver-solution
        phrase copper-fumes when the tool is a copper-wire
        phrase splint-wet when the tool is a pine-splint
      when vitriol
        phrase litmus-red when the tool is a litmus-paper
        phrase silver-clear when the tool is a silver-solution
        phrase copper-dull when the tool is a copper-wire
        phrase splint-black when the tool is a pine-splint
      when ammonia
        phrase litmus-blue when the tool is a litmus-paper
        phrase silver-clear when the tool is a silver-solution
        phrase copper-dull when the tool is a copper-wire
        phrase splint-wet when the tool is a pine-splint
      when water
        phrase litmus-violet when the tool is a litmus-paper
        phrase silver-clear when the tool is a silver-solution
        phrase copper-dull when the tool is a copper-wire
        phrase splint-wet when the tool is a pine-splint
    end select
```
- Cost: 27 lines for nine facts
- Changed the puzzle: no

### F48 — The same condition on every line, in the right order
- Kind: said-awkwardly
- Topic: behavior/the-when-suffix
- Construct: when repeated on each statement of one outcome
- Found by: reader
- Wanted: When his conscience works on him, he gives up the key and is ashamed. When he has been threatened, he is cold, and the threat wears off.
- First attempt:
```chord
  when widow-told:
    phrase quarles-gives-way
    move the iron key to the player
    change Mr Quarles to ashamed
```
- What happened: (First attempt is the line the intent suggests; no page shows a block that puts one condition over several statements.) Each statement tests again, and an earlier line can make a later test false. Scratch copy: the `change` and `move` lines swapped, it compiled clean. He says he puts the key in your hand, the inventory shows no key, and he then says "You have it". The story can no longer be finished. The same pattern is at lines 67 to 75, 1251 to 1253, 263 to 268, 903 to 916 and 1328 to 1331.
- Final form: e044-apothecarys-fire.story:1231
```chord
  after the player showing the share certificate
    change the share certificate to studied
    phrase quarles-cold when widow-told-cold
    phrase quarles-gives-way when widow-told
    move the iron key to the player when widow-told
    change Mr Quarles to ashamed when widow-told
    set Mr Quarles's offence to 0 when widow-told-cold
  end after
```
- Cost: one condition written three times, twice over, and an order that matters with nothing to show it
- Changed the puzzle: no

### F49 — The flame moves after everything else has spoken
- Kind: wrong-silently
- Topic: flow/state-machines
- Construct: machine runs after every-turn clauses
- Found by: reader
- Wanted: You turn the flame up, it roars, and the acid climbs.
- First attempt:
```chord
    when event cock-opened: roaring
```
- What happened: (First attempt from the finished story.) At the card after `turn up burner` with the flame at blue, the game prints "You open the cock a quarter turn.", then "The acid simmers under a blue flame, and the filings grow smaller.", then "The flame leaps up, roaring." Turning it down from roaring prints "The acid climbs the neck of the flask." and then the flame going blue. The machine takes its step after the every-turn clauses, so the flask reads the old flame. A scratch story shows the same order with an action trigger on a standard verb. The page says an action trigger fires "in the same turn's output as the clause that made it succeed", and says nothing of what comes between.
- Final form: e044-apothecarys-fire.story:340
```chord
  state blue
    on enter
      change the burner to blue
      phrase flame-blue when the player is in the Fume Room
    end on
    when gas-shut: out
    when event cock-opened: roaring
    when event cock-closed: low
    when pressure-climbs: roaring
    when pressure-sinks: low
```
- Cost: on every turn the flame changes, the flask speaks and counts by the old flame
- Changed the puzzle: no

### F50 — On the pan, in the pan
- Kind: said-awkwardly
- Topic: behavior/conditions
- Construct: is in for a thing on a supporter
- Found by: reader
- Wanted: The thing to be weighed is on the left pan.
- First attempt:
```chord
define condition sample-on-pan: it is a sample and it is on the left pan
```
- What happened: (First attempt is the line the intent suggests.) Scratch copy: error [analysis.unknown-entity] No entity named `on the left pan`. The message does not say to write `in`; the primer does. Things are placed with `on the slate bench`, and the player types `put filings on left pan`, but every test says `in`.
- Final form: e044-apothecarys-fire.story:212
```chord
define condition sample-on-pan: it is a sample and it is in the left pan
```
- Cost: `in the left pan`, `in the right pan` and `in the burner` all through, for things that lie on top
- Changed the puzzle: no

### F51 — A story that is not deceived
- Kind: said-awkwardly
- Topic: world/states
- Construct: state for nothing having happened yet
- Found by: reader
- Wanted: The story remembers whether Mr Quarles's filings were used.
- First attempt:
```chord
  states, reversible: undeceived, deceived
```
- What happened: From the compile log, compile 6: error [analysis.negated-state] `undeceived` names the absence of `deceived`, not a condition of the story. There is nothing for the story to be until the packet goes into the flask, so a virtue was found for it.
- Final form: e044-apothecarys-fire.story:9
```chord
  states, reversible: fair-minded, deceived
```
- Cost: the good ending and the brown powder depend on `the story is fair-minded`, which means only that nothing has happened
- Changed the puzzle: no

### F52 — A description nobody will read
- Kind: two-ways
- Topic: behavior/on-and-after
- Construct: examining clause or phrase detail while
- Found by: reader
- Wanted: The clock is a tall clock with a brass face, and it shows roughly how long is left.
- First attempt:
```chord
  phrase detail while the hall clock is early:
    There are some hours in hand before the coach goes at five.
```
- What happened: (First attempt is the line the intent suggests.) The story uses `on the player examining` with a `select`, as the primer's example does. That replaces the description, so "A tall clock with a brass face." is never printed: `examine clock` gives only "There are some hours in hand before the coach goes at five." The burner has its description written a second time in `burner-is-out` to get round this. Nothing warns that a description cannot be reached. Scratch copy: four `phrase detail while` lines print both sentences. The flask, the teacup and Bertie in this story already use that form.
- Final form: e044-apothecarys-fire.story:717
```chord
create the hall clock aka clock, tall clock
  a thing, singular, scenery
  in the Front Hall
  states: early, middling, late, last

  A tall clock with a brass face.

  on the player examining
    select on the hall clock's state
      when early
        phrase clock-early
      when middling
        phrase clock-middling
      when late
        phrase clock-late
      when last
        phrase clock-last
    end select
  end on
```
- Cost: one dead description, one copied, and four phrases with names of their own
- Changed the puzzle: no

### F53 — Taken twice on the way to the pan
- Kind: platform-defect
- Topic: world/placing-and-wearing
- Construct: implicit take narrated twice
- Found by: reader
- Wanted: Putting a label straight on a bottle reads as one action.
- First attempt:
```chord
> put water label on round bottle
```
- What happened: The game printed three paragraphs: "(first taking the water label)", "You take the water label from the slate bench.", "You put the water label on the round bottle." The first two say the same thing. It happens for every label and every weight, ten times on the winning line.
- Final form: e044-apothecarys-fire.story:122
```chord
define trait printed-label
  data
    home: entity
```
- Cost: none in the code; the two puzzles about labels and weights are the wordiest turns in the story
- Changed the puzzle: no
