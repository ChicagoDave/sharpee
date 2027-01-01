# Friction log: The Tenement of Small Magics

Chord 4.5.0. Where the design moved away from the intent file: Mr Achterberg takes his petition to the second floor and the top floor and only passes through the first; showing Ola the packet makes her own up even if nobody has said hello to her; flattery outside the meeting gets a warmer answer from him and nothing more; and he is won over by TELL and not by PRAISE alone (F5).

### F1 — The bucket is judged after it has been emptied
- Kind: wrong-silently
- Topic: behavior/on-and-after
- Construct: when inside an on clause, read after the standard action
- Found by: writer
- Wanted: When the player empties the bucket in the cistern, look at what is in it and settle the Dregs, feed them, or kill the player.
- First attempt:
```chord
  on the player emptying
    phrase dregs-settle when mixture-is-right
    phrase dregs-fed when not mixture-is-right
  end on
```
- What happened: It compiled, and a perfect mixture always gave "It was not the right mixture, but it was a meal", with the feather lying on the cistern floor. The `when` conditions in the body of an `on` clause are read after the standard action has run, so the bucket was already empty. The smallest case is a scratch story (onorder): `on the player taking` / `phrase hat-held when the player has the hat` / `phrase hat-free when not the player has the hat` prints "You have the hat already." on TAKE HAT. A `while` on the head is read before the action, but one thing may have only one clause for a gerund, so a clause with several outcomes cannot use it. The documents say `on` runs before the action.
- Final form: floors/basement.chord:98
```chord
remove from action emptying
  empty the target

define trait pourable
  on the player pouring
    refuse when bucket-is-empty: bucket-empty
    phrase dregs-settle when poured-right
    phrase dregs-fed when poured-short
```
- Cost: the standard verb taken away from the whole story, a new verb, and a trait with one carrier
- Changed the puzzle: no

### F2 — What the neighbours call you, in one place
- Kind: wrong-silently
- Topic: vocabulary/define-phrasebook
- Construct: a phrasebook key as a marker inside a phrase
- Found by: writer
- Wanted: Everybody says "the new caretaker" until the book is signed, and "the caretaker" afterwards. The guide says a key can be spoken as "a `{vane-mood}` marker in prose".
- First attempt:
```chord
define phrasebook proper-caretaker while the master key is yours
  your-title:
    the caretaker
end phrasebook

  dragomir-hello:
    "So, {your-title}!" says Mrs Dragomir, and shakes your hand with a wet one.
```
- What happened: It compiled, and TALK TO MRS DRAGOMIR printed a blank line and nothing else. In a scratch story (book), `sharpee play` shows the reason: "renderMessage("ann-hello") failed: Cannot parse template "Hello, {your-title}.": param 'your-title' is not bound". In a room description the same marker is printed as it stands: "A hall for {your-title}." The key of an ordinary `define phrase` is refused at compile time (analysis.phrase-in-phrase); a phrasebook key is not.
- Final form: voices/house.chord:51
```chord
define phrasebook proper-caretaker while the master key is yours
  dragomir-hello, stopping:
    "So, the caretaker!" says Mrs Dragomir, and shakes your hand with a wet one.
```
- Cost: five whole speeches written out twice to change one word
- Changed the puzzle: no

### F3 — A grab at the pigeon
- Kind: diagnostic-misled
- Topic: behavior/on-and-after
- Construct: on the player taking, on a person or scenery
- Found by: writer
- Wanted: TAKE or GRAB at Felix the pigeon frightens him back up to the wardrobe.
- First attempt:
```chord
  on the player taking
    phrase felix-grabbed when Felix is perched or Felix is at-hand
    change Felix to startled when Felix is not aloft
  end on
```
- What happened: It compiled and never ran: TAKE FELIX says "You can't take Felix." The same clause on the Dregs, which are scenery, failed its derived test with "the standard action refused first: if.action.taking.fixed_in_place". So I declared a verb with `grab the target`, and was told: "`grab :target` is already the standard `taking` grammar [...] To give a thing its own response, write `on the player taking` in that thing's block". That is the clause that cannot run.
- Final form: verbs.chord:40
```chord
remove from action taking
  grab the item

define action grabbing
  grammar
    grab or catch or seize the target
  the target must be reachable
  otherwise refuse no-need-to-grab
```
- Cost: a verb, a trait, and GRAB no longer works as a word for taking anything else. TAKE FELIX still gives the flat platform line
- Changed the puzzle: no

### F4 — Asking Felix for a feather
- Kind: diagnostic-misled
- Topic: characters-and-conversation
- Construct: on the player asking-for
- Found by: writer
- Wanted: ASK FELIX FOR FEATHER gets the feather, like ASK FELIX ABOUT FEATHER.
- First attempt:
```chord
  on the player asking for the white feather
    phrase felix-gives-feather when Felix is human
    move the white feather to the player when Felix is human
  end on
```
- What happened: analysis.head-counterpart-one-noun: "`asking` acts on one thing". The platform's messages are named asking-for-..., so I wrote `on the player asking-for`. That was gate-clean, and then the story would not load: "`on asking-for it` — no standard action consults `if.action.asking-for`, so this clause would never fire." Without a clause the platform says "Felix doesn't seem inclined to hand over the white feather.", which is a false clue.
- Final form: verbs.chord:201
```chord
override message asking-for-refused
  {capitalize the recipient} does not say no. People here like to be asked about a thing before they are asked for it.
end override
```
- Cost: a line for the whole story that sends the player to another verb
- Changed the puzzle: no

### F5 — A praise that opens a question
- Kind: cannot-be-said
- Topic: characters-and-conversation/exchanges
- Construct: then asks outside a conversation row
- Found by: writer
- Wanted: At the meeting you praise Mr Achterberg, he asks "For what, precisely?", and your answer decides it.
- First attempt:
```chord
  after the player praising
    phrase achterberg-for-what when meeting
    then asks for-what
  end after
```
- What happened: parse.then-context: "`then asks`/`then invites` belongs to conversation rows — topic, greetings, exchange, and initiative bodies only." The best moment for a question in the story comes after an act, and only talk can ask one.
- Final form: tenants/achterberg.chord:95
```chord
  about "pictures", "picture", "straightening", "straightening pictures", "magic", "his magic", "neatness":
    phrase achterberg-on-pictures when not meeting
    phrase achterberg-not-yet when meeting and not achterberg-can-be-turned
    win house-kept when achterberg-can-be-turned
```
- Cost: he asks a question that cannot be answered with one word; his line has to tell the player to tell him about it
- Changed the puzzle: yes, the player types TELL MR ACHTERBERG ABOUT PICTURES

### F6 — Mr Achterberg loses face in front of everybody
- Kind: cannot-be-said
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: making a face-act happen
- Found by: writer
- Wanted: A threat at the meeting makes him lose face in public, and the neighbours remember seeing it.
- First attempt:
```chord
  after the player threatening
    Mr Achterberg backs down
  end after
```
- What happened: In a scratch story (face): parse.unknown-statement, "Unknown statement `Ann` in `after` block." The guide lists six face-acts and says they are "observable events rather than declarations", and neither it nor the grammar has a line that makes one happen. `define honor` can only list them.
- Final form: tenants/achterberg.chord:49
```chord
    phrase achterberg-walks-out when meeting
    move Mr Achterberg to the Top Landing when meeting
    change the story to ordinary when meeting
```
- Cost: his loss of face is only prose, and nobody in the story knows of it
- Changed the puzzle: no

### F7 — The Dregs are climbing
- Kind: said-awkwardly
- Topic: world/creating-things
- Construct: is with a plural name
- Found by: writer
- Wanted: A plural thing takes a plural verb: the Dregs are climbing, the Dregs are settled.
- First attempt:
```chord
  phrase detail while the Dregs are climbing:
```
- What happened: parse.predicate: "Unknown predicate `are` — expected is, is a, is in, has, ..." The thing is declared `plural`.
- Final form: floors/basement.chord:269
```chord
  phrase detail while the Dregs is climbing:
```
- Cost: every condition and counter about the main threat reads as a mistake: `the Dregs is settled`, `the Dregs's level`
- Changed the puzzle: no

### F8 — Things in Mrs Dragomir's Kitchen
- Kind: diagnostic-misled
- Topic: world/creating-things
- Construct: in <room> with no article
- Found by: writer
- Wanted: A room named after its tenant holds things.
- First attempt:
```chord
create the jars
  a thing, plural, scenery
  in Mrs Dragomir's Kitchen
```
- What happened: analysis.trait-not-declared, fifteen times: "Trait `in mrs dragomir's kitchen` is not declared (`define trait in mrs dragomir's kitchen`) and is not a v1 adjective." The cause is the missing article: a placement needs `the`, `a` or `an` after `in`. `starts in Felix's Room`, `east to Ola's Kitchen` and `move to Ola's Bedroom` take the name as it is.
- Final form: floors/first.chord:36
```chord
  in the Mrs Dragomir's Kitchen
```
- Cost: "the Mrs Dragomir's Kitchen" on every line that puts something in one of nine rooms
- Changed the puzzle: no

### F9 — Sixty turns for each floor
- Kind: said-awkwardly
- Topic: flow/timers
- Construct: a timer of a given number of turns
- Found by: writer
- Wanted: The Dregs climb a floor about every sixty turns, and the drain cock starts the count again.
- First attempt:
```chord
define timer climb for the Dregs
  creeping for 60 turns
end timer
```
- What happened: parse.timer-state: "Expected a state name (one word), `meanwhile`, or `interrupted one chance in <n>` inside `define timer`." A timer is one named line for each turn, so this one would have sixty names. A `define sequence` counts turns, but I found no way to set one back.
- Final form: e037-alchemists-tenement.story:23
```chord
  on every turn while the Dregs is climbing
    raise the Dregs's pressure by 1
    raise the Dregs's level by 1 when dregs-surge
    phrase dregs-at-first when dregs-surge and the Dregs's level is 1
    set the Dregs's pressure to 0 when dregs-surge
```
- Cost: a counter and a condition, with an order of lines that matters; every other timer in the story is a real one
- Changed the puzzle: no

### F10 — The pigeon is called a pigeon
- Kind: cannot-be-said
- Topic: world/people
- Construct: a name that changes with a state
- Found by: writer
- Wanted: Felix is listed as a grey pigeon while he is one, and as Felix when he is a man.
- First attempt:
```chord
create Felix
  a person, proper
  name while Felix is not human:
    pigeon
```
- What happened: parse.composition-trailing and analysis.conditional-composition-unsupported: "Conditional composition isn't supported for `name`". `room name while ...` does this for a room, and on a person it is analysis.room-name-owner. The room therefore says "You can see Felix here." under a sentence about a pigeon.
- Final form: floors/second.chord:33
```chord
  phrase detail while Felix is aloft and Felix is in Felix's Room:
    On top of the wardrobe is a grey pigeon in a very small tie, trying to look like a hat.
```
- Cost: three extra sentences on the room, and the listing still gives him away
- Changed the puzzle: no

### F11 — He eats, and you keep the corn
- Kind: said-awkwardly
- Topic: behavior/refusals
- Construct: a refusal that also changes something
- Found by: writer
- Wanted: You hold out the corn; Felix comes to your hand; you still have the corn.
- First attempt:
```chord
  on the player giving the twist of corn
    change Felix to at-hand
    refuse felix-comes-to-hand
  end on
```
- What happened: In a scratch story (refuse): analysis.refusal-after-mutation, "Refusal after mutation — move the check above the first set/change/move". No form says that the act does not go through as typed, but this happens in its place.
- Final form: tenants/felix.chord:55
```chord
    phrase felix-comes-to-hand
    change Felix to at-hand
  end on

  after the player giving the twist of corn
    move the twist of corn to the player
  end after
```
- Cost: the corn is really given and then taken back, in a second clause; the soda, the honey and the bleach need the same pair
- Changed the puzzle: no

### F12 — Only Felix may have the corn
- Kind: said-awkwardly
- Topic: behavior/what-a-clause-can-bind
- Construct: the recipient, from the block of the thing given
- Found by: writer
- Wanted: Nobody else in the building may be given the corn, since the player needs it.
- First attempt:
```chord
  on the player giving
    refuse when the recipient is not Felix: corn-is-for-birds
  end on
```
- What happened: In a scratch story (giving): analysis.unknown-entity, "No entity named `recipient`." A clause can name one other noun on its head, and cannot ask who the other noun is.
- Final form: floors/basement.chord:160
```chord
  on the player giving
    refuse when Felix is not here: corn-is-for-birds
    refuse when meeting: corn-is-for-birds
  end on
```
- Cost: the clause asks who is in the room, which happens to give the same answer
- Changed the puzzle: no

### F13 — The meeting breaks up
- Kind: said-awkwardly
- Topic: behavior/the-statements
- Construct: a named group of statements
- Found by: writer
- Wanted: Three things break up the meeting (a lost vote, foul pipes, an insult), and each time everybody goes home.
- First attempt:
```chord
define routine adjourning
  change the story to ordinary
  move Mrs Dragomir to Mrs Dragomir's Kitchen
end routine
```
- What happened: parse.unknown-define: "Unknown declaration `define routine`." Statements cannot be named and used from several clauses.
- Final form: tenants/dragomir.chord:44
```chord
  goal go-home, high
    active when ordinary and Mrs Dragomir is not in Mrs Dragomir's Kitchen
    move to Mrs Dragomir's Kitchen
  end goal
```
- Cost: the same goal on four people. It plays better than the group would have, because they walk
- Changed the puzzle: no

### F14 — Four civil verbs
- Kind: wrong-silently
- Topic: vocabulary/define-action
- Construct: a story action with no body, answered by after clauses
- Found by: writer
- Wanted: PRAISE, THREATEN, BEG and APOLOGISE are verbs, and each neighbour answers in their own block.
- First attempt:
```chord
define action praising
  grammar
    praise or compliment or flatter or thank the listener
  the listener must be reachable
  the listener must be a person: only-people-hear
```
- What happened: It compiled, and THANK MRS DRAGOMIR said "You can't do that." although her block has `after the player praising`. An action that has no line of its own and no trait clause counts as not answered, and the `after` clauses are not reached. One `phrase` line in the action is enough to cure it.
- Final form: verbs.chord:7
```chord
  the listener must be a person: only-people-hear
  phrase you-praise
```
- Cost: four extra sentences that come before every answer
- Changed the puzzle: no

### F15 — A vote that can stop half way
- Kind: said-awkwardly
- Topic: vocabulary/define-action
- Construct: leaving a clause early after an effect
- Found by: writer
- Wanted: If the pipes are foul the vote goes against you at once. Otherwise count the hands one by one.
- First attempt:
```chord
  phrase vote-foul when pipes-foul
  change the story to ordinary when pipes-foul
  stop when pipes-foul
```
- What happened: In a scratch story (stop): parse.value, "Expected a value.", and analysis.unknown-timer, "`` is not a declared timer." `stop` belongs to timers, and no statement ends a clause early. `refuse when` does, but it may not change the story.
- Final form: verbs.chord:124
```chord
  phrase dragomir-aye when dragomir-votes-with-you and not pipes-foul
  phrase dragomir-nay when not dragomir-votes-with-you and not pipes-foul
  phrase felix-aye when felix-votes-with-you and not pipes-foul
  phrase felix-nay when not felix-votes-with-you and not pipes-foul
```
- Cost: `and not pipes-foul` ten times, and seven named conditions
- Changed the puzzle: no

### F16 — Mr Achterberg puts up his notice
- Kind: platform-defect
- Topic: characters-and-conversation/goals
- Construct: drop as a goal step
- Found by: writer
- Wanted: He walks to the hall and pins his notice to the board.
- First attempt:
```chord
    move to the Entrance Hall
    act achterberg-pins-notice
    drop the sale notice
```
- What happened: With the player in the hall, the turn after "Mr Achterberg pins a notice to the board with four pins, one at each corner." printed "Dropped.", which is the line for the player dropping something. The steps were: north, z, look, read notice.
- Final form: tenants/achterberg.chord:25
```chord
    move to the Entrance Hall
    pin the sale notice
```
- Cost: a verb and a trait for one act. The result reads better than what I wrote first
- Changed the puzzle: no

### F17 — The notes reads
- Kind: platform-defect
- Topic: world/creating-things
- Construct: readable on a plural thing
- Found by: writer
- Wanted: Ola's notes can be read.
- First attempt:
```chord
create the notes
  a thing, plural of notes page, scenery, readable with text "To make them go quiet: ..."
```
- What happened: READ NOTES prints "The notes reads:". The thing is declared plural, and other lines agree with it.
- Final form: floors/second.chord:127
```chord
create the notes
  a thing, plural of notes page, scenery, readable with text "To make them go quiet: something to SCOUR
```
- Cost: one bad sentence left in the game
- Changed the puzzle: no

### F18 — Ola has two things to remember
- Kind: wrong-silently
- Topic: world/states
- Construct: two independent facts on one person
- Found by: writer
- Wanted: Ola knows whether she has been greeted, and whether she has owned up.
- First attempt:
```chord
  states: waiting, met
  states: silent, owned-up
```
- What happened: I wrote this down and did not put it in the story, and then tried it in a scratch story (merge): a lamp with `states: dim, bright` and `states: warm, cold`. It compiles without a word, and the two lines become one list of four. TOUCH LAMP makes it bright; PUSH LAMP changes it to cold, and then prints "Cold, and no longer bright."
- Final form: floors/ground.chord:231
```chord
create the torn packet aka packet, paper, sachet
  a thing, singular, tools-of-the-trade, readable with text "GROWING POWDER
  states: anonymous, explained
```
- Cost: her confession is a state of a piece of paper, and the vote reads `ola-votes-with-you: the torn packet is explained`
- Changed the puzzle: no

### F19 — The key goes home
- Kind: read-well
- Topic: behavior/on-and-after
- Construct: on every turn while a named condition
- Final form: floors/ground.chord:5
```chord
define condition key-is-at-ease: the master key is yours or the player wears the brown coat

define condition key-is-astray: not key-is-at-ease and the master key is not in the key hook

  on every turn while key-is-astray
    move the master key to the key hook
    phrase key-goes-home
  end on
```

### F20 — A second ring at the bell
- Kind: platform-defect
- Topic: tooling/sharpee-test
- Construct: the derived test of a refusal when other people act on their own
- Found by: writer
- Wanted: Ringing the bell during a meeting is refused, and nothing changes.
- First attempt:
```chord
    refuse when meeting: meeting-already
```
- What happened: In play it works. The derived test starts the meeting without moving anybody, so Mr Achterberg sets off for the Common Room by his own goal, and the test takes that for a change made by the refusal: "unchanged: mr-achterberg's location: mr-achterberg's location changed from "mr-achterberg's-parlour" to "first-landing"".
- Final form: verbs.chord:80
```chord
    refuse when meeting: meeting-already
```
- Cost: one accepted failure
- Changed the puzzle: no

### F21 — Which flat the bath drains to
- Kind: read-well
- Topic: flow/state-machines
- Construct: define condition over the states of three things
- Final form: floors/first.chord:110
```chord
define condition goes-to-felix: not goes-to-return and the lever is west and the wheel is upper

    phrase cordial-to-felix when goes-to-felix
    change Felix to perched when goes-to-felix and Felix is aloft
```

### F22 — Pinning up the notice as a step of his own
- Kind: read-well
- Topic: characters-and-conversation/goals
- Construct: a story verb as a goal step
- Final form: tenants/achterberg.chord:23
```chord
  goal post-the-notice, high
    active when ordinary and Mr Achterberg has the sale notice
    move to the Entrance Hall
    pin the sale notice
  end goal
```

### F23 — The house changes its voice when it is cured
- Kind: read-well
- Topic: vocabulary/define-phrasebook
- Construct: define phrasebook while a state
- Final form: voices/house.chord:3
```chord
define phrasebook quiet-house while the Dregs is settled
  pipes-in-the-basement:
    Water goes by overhead, minding its own business.
```

### F24 — A lever that is told which way
- Kind: read-well
- Topic: world/states
- Construct: on the player setting to a value
- Final form: floors/basement.chord:191
```chord
  on the player setting to west
    change the lever to west
    phrase lever-goes-west
  end on
```

### F25 — Something weighs on Ola
- Kind: cannot-be-said
- Topic: characters-and-conversation/conscience
- Construct: burdened by
- Found by: writer
- Known: K11
- First attempt:
```chord
  burdened by the-packet

    phrase ola-confesses when Ola is breaking
```
- Final form: tenants/ola.chord:51
```chord
define condition ola-is-bursting: Ola's qualms is at least 2
```

### F26 — Mrs Dragomir is put out
- Kind: wrong-silently
- Topic: characters-and-conversation/mood
- Construct: change mood to
- Found by: writer
- Known: K2
- First attempt:
```chord
    change mood to angry
```
- Final form: tenants/dragomir.chord:8
```chord
  states, reversible: pleased, cross
```

### F27 — The noises of each floor
- Kind: wrong-silently
- Topic: world/regions
- Construct: phrase in a region's on every turn
- Found by: writer
- Known: K8
- First attempt:
```chord
create the Basement
  a region

  on every turn while one chance in 7
    phrase pipes-in-the-basement
  end on
```
- Final form: e037-alchemists-tenement.story:15
```chord
    phrase pipes-in-the-basement when the player is in the Basement
```

### F28 — Say hello to Ola, after asking her something
- Kind: wrong-silently
- Topic: characters-and-conversation/greetings
- Construct: a second TALK TO while the talk is open
- Found by: writer
- Known: K21
- First attempt:
```chord
define greetings for Ola
  first time:
    change Ola to met
    phrase ola-hello
end greetings
```
- Final form: tenants/ola.chord:16
```chord
  on the player talking
    change Ola to met
    phrase ola-hello
  end on
```

### F29 — The cordial has three conditions
- Kind: said-awkwardly
- Topic: behavior/topic-tables
- Construct: topic lines for the states of another thing
- Found by: writer
- Known: K16
- First attempt:
```chord
    phrase dragomir-asks-who when the bath is reserved
    phrase dragomir-cordial-ready when the bath is promised
    phrase dragomir-cordial-brewing when the bath is brewing
```
- Final form: tenants/dragomir.chord:75
```chord
    phrase dragomir-asks-who when cordial-is-hers
    phrase dragomir-cordial-ready when not cordial-is-hers and not cordial-is-brewing
    phrase dragomir-cordial-brewing when not cordial-is-hers and cordial-is-brewing
```

### F30 — Felix has nothing to say while he is a pigeon
- Kind: said-awkwardly
- Topic: behavior/topic-tables
- Construct: one answer for every topic while a state holds
- Found by: writer
- Known: K23
- First attempt:
```chord
  on the player asking while Felix is not human
    refuse felix-coos
  end on
```
- Final form: tenants/felix.chord:101
```chord
  about "dregs", "pipes":
    phrase felix-coos when Felix is not human
    phrase felix-on-dregs when Felix is human
```

### F31 — Mr Achterberg comes and goes
- Kind: said-awkwardly
- Topic: characters-and-conversation/goals
- Construct: another person coming or going
- Found by: writer
- Known: K18
- First attempt:
```chord
  goal carry-the-petition, medium
    move to the Second Landing
```
- Final form: tenants/achterberg.chord:38
```chord
  when Mr Achterberg moves, while the player can see Mr Achterberg
    phrase achterberg-straightens
  end when
```

### F32 — A neighbour you have met introduces herself again
- Kind: wrong-silently
- Topic: vocabulary/define-phrasebook
- Construct: stopping inside two phrasebooks
- Found by: reader
- Wanted: Everyone greets you in their own way the first time, and more briefly after that.
- First attempt: from the compile log (compile 5), where F2's two books each took on the greeting's variants
```chord
  dragomir-hello, stopping:
    "So, the caretaker!" says Mrs Dragomir, and shakes your hand with a wet one.
  or
    "You again. Good. Mind the steam."
```
- What happened: Scratch copy: TALK TO MRS DRAGOMIR twice gives "So, the new caretaker!" and then "You again. Good. Mind the steam." Sign the book, come back and talk to her: "So, the caretaker!" says Mrs Dragomir, and shakes your hand with a wet one. "You are thin. Never mind. I brew: tonics, cordials." Ola and Miss Hasp do the same. Each book keeps its own count, so a change of book starts the variants again. The phrasebook page says "Counters are per book", but nothing is said when the same key has `stopping` in both. No line in the play script shows it, because there the player signs first.
- Final form: voices/house.chord:51
```chord
define phrasebook proper-caretaker while the master key is yours
  dragomir-hello, stopping:
    "So, the caretaker!" says Mrs Dragomir, and shakes your hand with a wet one. "You are thin. Never mind. I brew: tonics, cordials. If you want something, you ask me, and I ask you why."
  or
    "You again. Good. Mind the steam."
```
- Cost: three neighbours forget that they have met the player
- Changed the puzzle: no

### F33 — A question asked only when it matters
- Kind: said-awkwardly
- Topic: characters-and-conversation/exchanges
- Construct: then asks with a when
- Found by: reader
- Wanted: Mrs Dragomir asks who the cordial is for, until she has been told.
- First attempt: the line the intent suggests
```chord
    then asks who-is-it-for when cordial-is-hers
```
- What happened: Scratch story (ask): parse.then-exchange, "Expected an exchange key after `then asks` — a single kebab-case word naming a `define exchange` of the same owner." K24 is the same wish inside `select`, where it compiles and then fails. The story therefore asks every time, and sorts it out in the answers. Scratch copy: once she has promised the cordial, ASK MRS DRAGOMIR ABOUT CORDIAL gives "The valves first, the plug after. Then he drinks. What is difficult?", and ME then gives "You? You came to work here. You have enough courage already.", which answers a question she has not asked.
- Final form: tenants/dragomir.chord:75
```chord
    phrase dragomir-asks-who when cordial-is-hers
    phrase dragomir-cordial-ready when not cordial-is-hers and not cordial-is-brewing
    phrase dragomir-cordial-brewing when not cordial-is-hers and cordial-is-brewing
    then asks who-is-it-for
```
- Cost: a condition on each effect of the answer, and a question left open behind lines that ask nothing
- Changed the puzzle: no

### F34 — A trait for each thing with a verb of its own
- Kind: said-awkwardly
- Topic: vocabulary/define-trait
- Construct: on clause for a story verb in the thing's own block
- Found by: reader
- Wanted: The handbell says what ringing it does, and the book says what signing it does.
- First attempt: the line the intent suggests
```chord
create the handbell
  on the player ringing
    phrase meeting-gathers
  end on
```
- What happened: Scratch story (ring): analysis.story-action-on-clause, "`on the player ringing` in `handbell`'s block would never run: `ringing` is this story's own action, and it runs a thing's `after` clauses and the `on` clauses of its traits, never a thing's own `on` clause." The message gives the way round. A standard verb such as `pulling` needs no trait.
- Final form: verbs.chord:78
```chord
define trait summoning
  on the player ringing
    refuse when meeting: meeting-already
    the player must be in the Common Room: ring-it-there
    change the story to meeting
```
- Cost: five traits with one carrier each: signable, summoning, pourable, postable and shy-of-hands. What the bell does is in one file and the bell is in another
- Changed the puzzle: no

### F35 — Feeding him is giving him the corn
- Kind: said-awkwardly
- Topic: vocabulary/extend-action
- Construct: one command that means another
- Found by: reader
- Wanted: FEED FELIX does what GIVE CORN TO FELIX does.
- First attempt: the line the intent suggests
```chord
  on the player giving the twist of corn, feeding
    phrase felix-comes-to-hand
  end on
```
- What happened: Scratch story (feed): parse.head-counterpart-list, "A head that names the other noun takes one action word — split it into one clause per action." A clause on `feeding` must also be in a trait (F34), so the two cannot stand side by side. In a second scratch story (feedb), `extend action giving` with `feed the recipient` compiles, and FEED BOB answers "Give what?": the wording cannot say which thing is meant.
- Final form: tenants/felix.chord:11
```chord
  on the player feeding
    refuse when Felix is human: felix-corn-human
    refuse when Felix is aloft: felix-corn-aloft
    refuse when Felix is at-hand: felix-corn-at-hand
    phrase felix-comes-to-hand
    change Felix to at-hand
  end on
```
- Cost: a new action, and the same five lines again at tenants/felix.chord:51
- Changed the puzzle: no

### F36 — Three of the four votes
- Kind: said-awkwardly
- Topic: vocabulary/define-condition
- Construct: at least N of several conditions
- Found by: reader
- Wanted: Three of the four other votes are needed.
- First attempt: the line the intent suggests
```chord
define condition vote-carries: at least 3 of dragomir-votes-with-you, felix-votes-with-you, ola-votes-with-you and hasp-votes-with-you
```
- What happened: Scratch story (votes), with `at least 1 of ann-aye and bob-aye`: parse.predicate, "Expected a predicate (is, has, holds, wears) after the subject.", and analysis.unknown-entity, "No entity named `at least`."
- Final form: verbs.chord:118
```chord
  set ayes to 0
  phrase vote-foul when pipes-foul
  raise ayes by 1 when dragomir-votes-with-you
  raise ayes by 1 when felix-votes-with-you
  raise ayes by 1 when ola-votes-with-you
  raise ayes by 1 when hasp-votes-with-you
```
- Cost: a counter that is cleared and filled each time, and has to be filled before the lines that read it
- Changed the puzzle: no

### F37 — She has not owned up yet
- Kind: said-awkwardly
- Topic: world/states
- Construct: a state named for what has not happened
- Found by: reader
- Wanted: The packet is unexplained until Ola explains it, and Ola is unmet until she is greeted.
- First attempt: from the compile log (compiles 1 and 2)
```chord
  states: unexplained, explained
  states: unmet, met
```
- What happened: analysis.negated-state, "`unexplained` names the absence of `explained`, not a condition of torn packet. Name what it IS when not explained". The same for `unmet`. In both cases the absence is the whole of what is meant, and a first state has to be named.
- Final form: floors/ground.chord:233
```chord
  states: anonymous, explained
```
- Cost: two words chosen to satisfy the rule, `anonymous` and `waiting`; the story reads them back as `not the torn packet is explained`, because `anonymous` does not say it
- Changed the puzzle: no

### F38 — What is in the bucket
- Kind: said-awkwardly
- Topic: world/creating-things
- Construct: a supply that does not run out
- Found by: reader
- Wanted: The soda and the honey do not run out: some goes in the bucket and the box stays full.
- First attempt: from the compile log (compile 2)
```chord
  states, reversible: boxed, stirred-in

  phrase detail while the washing soda is stirred-in:
    There is washing soda in it.
```
- What happened: It was gate-clean, and the writer rewrote it at compile 4. A scratch story (tub) shows what is wrong with it: LOOK IN BUCKET says "The bucket is empty." and EXAMINE BUCKET says "There is soda in it." Only a thing can be in a container, and one thing is in one place, so each ingredient needs a second thing for the part that has been used.
- Final form: floors/basement.chord:73
```chord
create the white froth aka froth
  a thing, singular, dissolved

  Washing soda, scouring away at nothing in particular.
```
- Cost: three extra things, a trait to keep them in the bucket, and three lines to send them away
- Changed the puzzle: no

### F39 — The box goes in, and you keep the box
- Kind: two-ways
- Topic: behavior/on-and-after
- Construct: phrase in on, which replaces, or in after, which adds
- Found by: reader
- Wanted: Putting the soda in the bucket shakes in a scoop, and you keep the box.
- First attempt: from the compile log, and unchanged since
```chord
  after the player inserting the bucket
    move the box of washing soda to the player
    move the white froth to the bucket
    phrase soda-goes-in
  end after
```
- What happened: PUT SODA IN BUCKET prints "You put the box of washing soda in the bucket." and then "You shake in a good scoop and keep the box." The honey and the bleach do the same. In a scratch story (tub), the phrase in an `on` clause and the moves in an `after` clause print only "You shake in a scoop and keep the box." The writer has that very pair for Felix's corn (F11). The primer says it in section 5: a phrase in `on` replaces the action's own message, and one in `after` adds to it. Nothing at the clause shows which will happen.
- Final form: floors/ground.chord:175
```chord
  after the player inserting the bucket
    move the box of washing soda to the player
    move the white froth to the bucket
    phrase soda-goes-in
  end after
```
- Cost: two sentences that contradict each other, on three ingredients
- Changed the puzzle: no

### F40 — An empty bucket
- Kind: two-ways
- Topic: behavior/conditions
- Construct: whether a container is empty
- Found by: reader
- Wanted: Pouring an empty bucket is refused.
- First attempt: from the compile log (compile 2, and with the new things at compile 8)
```chord
define condition bucket-is-empty: the white froth is not in the bucket and the golden swirl is not in the bucket and the yellow smoke is not in the bucket and the white feather is not in the bucket
```
- What happened: Scratch copy: with the coat and the corn in the bucket, POUR BUCKET says "There is nothing in the bucket to pour." A plainer form was there: `define condition in-the-bucket: it is in the bucket` and `define condition bucket-is-empty: no in-the-bucket`. In the scratch copy it compiles, refuses the empty bucket and pours the full one. It is on the page behavior/conditions, near the end, under named conditions whose `it` is left free, and not where a writer looks for containers.
- Final form: floors/basement.chord:128
```chord
define condition bucket-is-empty: the white froth is not in the bucket and the golden swirl is not in the bucket and the yellow smoke is not in the bucket and the white feather is not in the bucket
```
- Cost: four clauses that name every ingredient, and are wrong for anything else
- Changed the puzzle: no

### F41 — A letter, bucket, twist of corn
- Kind: platform-defect
- Topic: world/creating-things
- Construct: the inventory list
- Found by: reader
- Known: K10
- First attempt:
```chord
create the bucket aka zinc bucket, pail, mixture
  a container, singular, pourable, tools-of-the-trade
```
- Final form: floors/basement.chord:56
```chord
create the bucket aka zinc bucket, pail, mixture
  a container, singular, pourable, tools-of-the-trade
```
