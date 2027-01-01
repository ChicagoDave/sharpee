# Friction log: Salvage Rights

Quoted output is from seeded runs of the story, or of scratch stories where the entry says so.

### F1 — Giving a robot an order
- Kind: said-awkwardly
- Topic: vocabulary/define-action
- Construct: ordering another person to do something
- Found by: writer
- Wanted: The player tells the robot to open the hatch, to follow, or to wait, in the ordinary words for ordering somebody, and the robot decides whether to obey.
- First attempt:
```chord
  on the player asking Unit Four to open the mast hatch
    the player must wear the rank badge: four-not-your-order
```
- What happened: There is no form for an order, so I wrote no clause and asked the game first. Scratch story: `tell four to open hatch` gives "Tell it where?", `four, open hatch` gives "I don't understand that.", and `four, follow me` gives `I don't know the verb "four".` I had to declare one new action for each order. The comma form, which is what a player of parser games types to a robot, still does not work.
- Final form: e020-salvage-rights.story:137
```chord
define action summoning
  grammar
    tell or order or ask the servant to follow me
    tell or order or ask the servant to come
  the servant must be visible
  otherwise refuse nobody-obeys
```
- Cost: three actions, three trait clauses, and the same rank test copied into each; the obedience of the robot is not written in one place
- Changed the puzzle: no

### F2 — The hatch should answer an order that names it
- Kind: wrong-silently
- Topic: vocabulary/define-trait
- Construct: a trait on an action's second noun
- Found by: writer
- Wanted: The hatch says who may have it opened. The command is `tell four to open hatch`, and the hatch is the second noun.
- First attempt:
```chord
define trait robot-opened
  on the player commanding
    the player must wear the rank badge: four-not-your-order
    the story must be powered: four-no-power
    change it to open
  end on
end trait
```
- What happened: It compiled, and the clause never ran. The game printed the action's `otherwise refuse` line: "Unit Four does not open that," says Unit Four. Smallest change that shows the cause: the same clause moved to a trait on the first noun, the robot, runs. Nothing says that only the first noun's traits are asked.
- Final form: e020-salvage-rights.story:65
```chord
  on the player commanding
    the door must be a robot-opened: four-cannot-open-that
```
- Cost: the rule about the hatch now lives on the robot, which has to name the mast hatch in its trait
- Changed the puzzle: no

### F3 — One dark deck, not five dark rooms
- Kind: cannot-be-said
- Topic: world/regions
- Construct: a region that is dark while a condition holds
- Found by: writer
- Wanted: The lower deck has no light until the ship has power.
- First attempt:
```chord
create the Lower Decks
  a region, dark while cold
```
- What happened: `analysis.conditional-composition-unsupported`: Conditional composition isn't supported for `dark` — move the condition inside the trait (`on the player <action>` clauses can test it) or split the behavior. The message is also misleading, because `a room, dark while cold` compiles and works. The trouble is the region, and the message does not mention it. A room can also be in only one region, so this one would have cost me the region for the whole ship.
- Final form: e020-salvage-rights.story:603
```chord
create the Crew Deck
  a room, dark while cold
```
- Cost: the same words on five rooms, and the lower deck does not exist as a place in the code
- Changed the puzzle: no

### F4 — A robot that follows when told to
- Kind: said-awkwardly
- Topic: world/people
- Construct: follower while a condition holds
- Found by: writer
- Wanted: Unit Four follows the mate when told, and stops when told.
- First attempt:
```chord
create Unit Four aka robot, four
  a person, proper, follower while Unit Four is following
```
- What happened: `analysis.conditional-composition-unsupported`: Conditional composition isn't supported for `follower` — move the condition inside the trait. `follower` is a platform word, so there is no trait of mine to move it into. I wrote the following by hand, as a daemon.
- Final form: e020-salvage-rights.story:24
```chord
  on every turn while Unit Four is following and aboard and Unit Four is not here
    move Unit Four here
    phrase four-follows
  end on
```
- Cost: a daemon in the story header, two states, and the robot arrives by being put there and not by walking
- Changed the puzzle: no

### F5 — The robot's own arrival line is lost
- Kind: wrong-silently
- Topic: behavior/what-a-clause-can-bind
- Construct: phrase after move in a person's own every-turn clause
- Found by: writer
- Wanted: When the robot catches up with you, the game says so.
- First attempt:
```chord
  on every turn while Unit Four is following and Unit Four is not here and aboard
    move Unit Four here
    phrase four-follows
  end on
```
- What happened: In Unit Four's own block the robot moved and the line was not printed. The Bridge was described with no robot in it, and the robot was there on the next turn. A scratch story does the same with a phrase before the move and one after it: neither prints. The clause seems to belong to the place its owner was in when the turn began. The same clause in the story header prints. Near to K8 and K18, but this is a person's own clause, and the person is in front of the player by the time the line is said.
- Final form: e020-salvage-rights.story:24
```chord
  on every turn while Unit Four is following and aboard and Unit Four is not here
    move Unit Four here
    phrase four-follows
  end on
```
- Cost: the robot's behaviour is in the header and not in the robot's block
- Changed the puzzle: no

### F6 — The clamp holds the tender
- Kind: wrong-silently
- Topic: world/vehicles
- Construct: on the player going in a vehicle's block
- Found by: writer
- Wanted: While the clamp is on, the tender does not move, and says why.
- First attempt:
```chord
  on the player going
    refuse when the tender is clamped: clamp-holds
  end on
```
- What happened: In the tender's block it compiled, and `south` flew the clamped tender to the next room without a word. Nothing I found lets a vehicle refuse its own journey. The way round is a blocked line in each room it can leave from.
- Final form: e020-salvage-rights.story:254
```chord
  south is blocked while riding and the tender is clamped: clamp-holds
```
- Cost: one line in each room where the clamp can be on, about a fact that belongs to the tender. A third airlock would need another
- Changed the puzzle: no

### F7 — You can see yourself in the boat
- Kind: platform-defect
- Topic: world/vehicles
- Construct: the player listed among a vehicle's contents
- Found by: writer
- Wanted: Sitting in the tender, I look round and see the clamp and Boz.
- First attempt:
```chord
create the salvager
  a person, unlisted
  playable
  starts in the tender
```
- What happened: "In the tender you see a mooring clamp, Boz, and a salvager." The salvager is the player. The clamp is `scenery` and is listed as well. `unlisted` changed nothing. `concealed` took the player out of the list, and then `examine me` answered "You can't see any such thing."
- Final form: e020-salvage-rights.story:1160
```chord
create your reflection aka salvager
  a person, proper
  playable
  starts in the tender
```
- Cost: the player character is named `your reflection`, so that the list reads "a mooring clamp, Boz, and your reflection"
- Changed the puzzle: no

### F8 — A player character called you
- Kind: wrong-silently
- Topic: world/the-player-role
- Construct: create you
- Found by: writer
- Wanted: The story is told to "you", so the player's person is called that.
- First attempt:
```chord
create you aka salvager
  a person, proper
  playable
```
- What happened: The compiler said gate-clean. The game would not start: "Error running the tree: No player entity exists yet." In a scratch story of one room the names `you` and `yourself` both do this, and the same story starts with the name `your reflection`. No message names the word.
- Final form: e020-salvage-rights.story:1160
```chord
create your reflection aka salvager
```
- Cost: a word to avoid that nothing tells you about
- Changed the puzzle: no

### F9 — The reactor is a machine nobody can look at
- Kind: said-awkwardly
- Topic: flow/state-machines
- Construct: reading a machine's state in a condition
- Found by: writer
- Wanted: The reactor's start is a machine with states. The valve, the breaker, the button and the reactor's description all read which state it is in.
- First attempt:
```chord
    phrase v-flow when the startup is flowing
```
- What happened: Scratch story: `analysis.unknown-entity` No entity named `startup`. and `analysis.unknown-value` `flowing` is not a state or a known trait. No condition can read a machine. So the reactor also has `states, reversible:`, and each state of the machine does nothing on entering but copy itself onto the reactor. With the copy in place, the machine says nothing the clauses could not have said with `change`, and nothing tells an author which of the two to use.
- Final form: e020-salvage-rights.story:199
```chord
  state flowing
    when pulling the breaker: contained
    when turning the valve: idle
    when pushing the igniter: idle

    on enter
      change the reactor to cooled
    end on
```
- Cost: every state written twice, once on the machine and once on the reactor
- Changed the puzzle: no

### F10 — Boz sighs only while he is unhappy
- Kind: wrong-silently
- Topic: vocabulary/define-phrase
- Construct: while on a define phrase header
- Found by: writer
- Wanted: His gloom stops when he agrees to stay.
- First attempt:
```chord
define phrase boz-gloom while Boz is restless
  Boz sighs, and the cabin seems smaller.
end phrase
```
- What happened: It compiled, and Boz went on sighing after he had agreed to stay. In a scratch story the gate is ignored for an `influence` line and for a plain `phrase` statement alike: with Bo in the state `loyal`, `define phrase sigh while Bo is resigned` still printed "Bo sighs, gated." when a bell was touched. The guide says the gate decides whether the fragment appears and is mainly for markers in descriptions. It does not say that a statement ignores it. An `influence` block takes no `while` either.
- Final form: e020-salvage-rights.story:1347
```chord
  boz-gloom:
    Boz breathes out through his nose. It is catching.
```
- Cost: I rewrote the line so that it is true of Boz in any mood
- Changed the puzzle: no

### F11 — A requirement that begins with a name
- Kind: diagnostic-misled
- Topic: behavior/requirements
- Construct: must with a proper name for its subject
- Found by: writer
- Wanted: Boz has to have agreed before you can offer a share.
- First attempt:
```chord
    Boz must be agreed: share-not-yours-to-give
```
- What happened: `parse.unknown-statement` Unknown statement `Boz` in `on` block. A `must` line may not begin with a capital letter, so a person whose name has no article can never be its subject. The message does not say so. The guide mentions it in passing, as the way a requirement is told from prose. The primer teaches that `refuse when ... is not` is the wrong shape for a requirement, and here it is the only one.
- Final form: e020-salvage-rights.story:121
```chord
    refuse when Boz is not agreed: share-not-yours-to-give
```
- Cost: a requirement written as a prohibition
- Changed the puzzle: no

### F12 — The clamp pays the tender's score
- Kind: diagnostic-misled
- Topic: world/scores-live-on-owners
- Construct: award a score declared on another thing
- Found by: writer
- Wanted: Flying is the tender's achievement, and setting the clamp is the moment it is earned.
- First attempt:
```chord
    award flown when the tender is in the Alongside Aft
```
- What happened: With `score flown` in the tender's block and the award in the clamp's: `analysis.unknown-score` `flown` is not a declared score of this owner or the story — did you mean `flown`?. The message suggests the word I had written.
- Final form: e020-salvage-rights.story:319
```chord
  score flown worth 10
```
- Cost: the score is declared on the clamp
- Changed the puzzle: no

### F13 — Placing a thing in a room whose name has no article
- Kind: diagnostic-misled
- Topic: world/creating-things
- Construct: in <room> without the
- Found by: writer
- Wanted: The tender is in Alongside Fore.
- First attempt:
```chord
create the tender aka Small Claims, boat
  a vehicle, singular
  in Alongside Fore
```
- What happened: `analysis.trait-not-declared` Trait `in alongside fore` is not declared (`define trait in alongside fore`) and is not a v1 adjective. It takes the place for a trait and proposes a trait with four words in its name. `starts in Alongside Fore`, and an exit `south to Alongside Aft`, need no article, so I had no reason to suspect it.
- Final form: e020-salvage-rights.story:299
```chord
  in the Alongside Fore
```
- Cost: "the Alongside Fore", "the Engine Control" and "the Hydroponics", which are not English, wherever something is put there
- Changed the puzzle: no

### F14 — Thorne speaks first
- Kind: wrong-silently
- Topic: characters-and-conversation/initiative
- Construct: an initiative row for the player's arrival
- Found by: writer
- Wanted: When you first walk into her camp, Thorne asks whether you withdraw, and waits for an answer.
- First attempt:
```chord
define initiative for Captain Thorne
  on arrival:
    phrase thorne-opens
    then asks will-you-withdraw
end initiative
```
- What happened: Scratch story: it compiles, and the row never runs. The guide warns that act words other than `harm` never run, and `arrival` is one more word the compiler accepts without a remark. The next natural place, `after the player entering` on the room, refuses `then asks` with `parse.then-context`. What does work is a conversation thread. It reads well once found, but the pages on exchanges and greetings do not point to it, and it has to have a `conclusion:` as well (`parse.conversation-no-conclusion`).
- Final form: e020-salvage-rights.story:1045
```chord
define conversation the-proceedings for Captain Thorne, high
  about "the proceedings"
  opens when the player is in the Aft Hold
  beat:
    phrase thorne-opens
    then asks will-you-withdraw
```
- Cost: an invented topic, which must not share a word with a real topic row: with `about "the claim"` the derived test for `ask Captain Thorne about claim` got the thread's opening line and not the row
- Changed the puzzle: no

### F15 — Kesh warms to you
- Kind: wrong-silently
- Topic: characters-and-conversation/mood
- Construct: change mood to
- Found by: writer
- Known: K2
- First attempt:
```chord
    change mood to content
```
- Final form: e020-salvage-rights.story:1139
```chord
define manner for Kesh
  when the coffee flask is shared:
```

### F16 — Thorne answers your silence
- Kind: wrong-silently
- Topic: characters-and-conversation/exchanges
- Construct: on silence in an exchange
- Found by: writer
- Known: K12
- First attempt:
```chord
  on silence:
    phrase thorne-hears-nothing
```
- Final form: e020-salvage-rights.story:1051
```chord
  on parting:
    phrase thorne-hears-nothing
```

### F17 — Walking out on a question
- Kind: wrong-silently
- Topic: characters-and-conversation/exchanges
- Construct: on leaving in an exchange
- Found by: writer
- Wanted: If you walk away from Thorne's question, she takes that as an answer.
- First attempt:
```chord
define exchange will-you-withdraw for Captain Thorne
  on leaving:
    phrase thorne-hears-nothing
end exchange
```
- What happened: The guide's own example has this row. In a scratch copy I walked in, heard the question and walked straight out. Nothing was printed on the way out, and on coming back `yes` got "Nobody asked you anything." The conversation's `on parting:` row does run when the player walks out at once: "I shall put you down as thinking," says Captain Thorne. The question itself is lost, as K14 says.
- Final form: e020-salvage-rights.story:1051
```chord
  on parting:
    phrase thorne-hears-nothing
```
- Cost: her answer to being walked out on is in another block from her question
- Changed the puzzle: no

### F18 — Kesh comes and goes in silence
- Kind: said-awkwardly
- Topic: characters-and-conversation/goals
- Construct: a person walking on a goal
- Found by: writer
- Known: K18
- First attempt:
```chord
    move to the Reactor Hall
```
- Final form: e020-salvage-rights.story:1102
```chord
    act kesh-arrives
```

### F19 — Take all empties the lamp in your hand
- Kind: platform-defect
- Topic: world/kinds-traits-and-settings
- Construct: powered by, and take all
- Found by: writer
- Wanted: The lamp is lit and in my hand. I take everything on the bench.
- First attempt:
```chord
create the hand lamp aka lamp, light
  a container, singular, light-source, switchable, powered by the power cell
```
- What happened: `take all` in the Assay Office printed "a power cell: Taken." and then the slip and the payroll sheet. It took the cell out of the lit lamp the player was carrying, and put the light out. Below decks that would leave the player in the dark for typing an ordinary command. A scratch story does the same.
- Final form: e020-salvage-rights.story:453
```chord
    refuse when the hand lamp is lit and the power cell is in the hand lamp: cell-is-busy
```
- Cost: a clause on the cell. `take all` now prints that refusal among the things taken
- Changed the puzzle: no

### F20 — Derived tests cannot talk to a person in a vehicle
- Kind: platform-defect
- Topic: tooling/sharpee-test
- Construct: a derived test for someone aboard a vehicle
- Found by: writer
- Wanted: Boz sits in the tender, and the player talks to him there.
- First attempt:
```chord
  in the tender
```
- What happened: Nine derived tests about Boz fail, for example: the standard action refused first: if.action.asking.too_far, arranged ["player.location = alongside-fore"]. The test puts the player beside the tender and not in it. All nine clauses work in play, and the branch `boz early` shows them.
- Final form: e020-salvage-rights.story:917
```chord
create Boz aka partner
```
- Cost: nine accepted failures
- Changed the puzzle: no

### F21 — The noun check needs the player in a room
- Kind: platform-defect
- Topic: tooling/sharpee-test
- Construct: Examinable lens with a player who starts in a vehicle
- Found by: writer
- Wanted: I want the list of nouns the player cannot examine.
- First attempt:
```chord
  starts in the tender
```
- What happened: `./sharpee test` printed "rooms reached 0 of 28 declared" and, for every room, "not reached: the story places no player in a room". The player is in the tender, and the tender is in a room. I ran it on scratch copies with the player on foot. The report there says "1 more hidden as not-a-thing; --all shows them", and `./sharpee test <dir> --all` answers "unknown flag '--all'".
- Final form: e020-salvage-rights.story:1163
```chord
  starts in the tender
```
- Cost: three scratch copies to read one report
- Changed the puzzle: no

### F22 — The dark has a grue in it
- Kind: platform-defect
- Topic: vocabulary/define-phrases
- Construct: the platform's line for walking into the dark
- Found by: writer
- Wanted: Going down the ladder without a light says it is dark.
- First attempt:
```chord
create the Ladder Well
  a room, dark while cold
```
- What happened: "It is pitch dark. You are likely to be eaten by a grue." That is another game's joke, and it is the default line for every Chord story with a dark room. `override message` made it easy to replace once I had found its name in 797.
- Final form: e020-salvage-rights.story:1190
```chord
override message going-too-dark
  It is dark in there, and nothing you own is shining.
end override
```
- Cost: one override, which every story with a dark room will need
- Changed the puzzle: no

### F23 — Two sets of quotation marks around a voice in the dark
- Kind: platform-defect
- Topic: world/sound-music-and-images
- Construct: a line heard from an unseen speaker
- Found by: writer
- Wanted: Someone speaks in a dark room, and you hear the words.
- First attempt:
```chord
    phrase t-hello
```
- What happened: Scratch story: `You hear: ""Do you withdraw?""`. The platform puts quotation marks round a line that has its own. Nearly every line of speech in this story is written as quotation and attribution, and all of them would print this way.
- Final form: e020-salvage-rights.story:1047
```chord
  opens when the player is in the Aft Hold
```
- Cost: none here, because Thorne's hold is lit
- Changed the puzzle: no

### F24 — The noise comes after the person who hears it
- Kind: platform-defect
- Topic: world/sound-music-and-images
- Construct: heard: beside a listener's after hearing
- Found by: writer
- Wanted: The reactor clears its throat, and Kesh shuts her eyes to listen.
- First attempt:
```chord
define sound reactor-wakes
  heard: Something enormous clears its throat under the deck, and keeps on clearing it.
end sound
```
- What happened: The turn printed the phrase that followed `play sound`, then "Kesh shuts her eyes to listen.", and last "Something enormous clears its throat under the deck". The `heard:` line comes at the end of the turn, below the reactions to it, wherever `play sound` stands in the body. It did the same under the winning text, so the story ended on a sound effect.
- Final form: e020-salvage-rights.story:40
```chord
define sound reactor-wakes
```
- Cost: the noise is described in an ordinary phrase before `play sound`, so the sound's own declaration is empty
- Changed the puzzle: no

### F25 — Kesh's principle does not refuse for her
- Kind: said-awkwardly
- Topic: characters-and-conversation/principles
- Construct: never steals, when asked for something
- Found by: writer
- Wanted: Kesh will not hand over Thorne's key, because she does not steal.
- First attempt:
```chord
  never steals
```
- What happened: The line compiles, and nothing I could do in play showed it at work. Asking her for the key needs its own clause and its own topic row, both gated on her states. If `never steals` were taken out, no turn I have played would change: a scratch copy with every principle and `answers honestly` removed plays my whole script word for word the same. The same is true of `never harms` and `never trespasses` on Unit Four.
- Final form: e020-salvage-rights.story:1120
```chord
  on the player asking_for the start key
    refuse when Kesh is not resigned: kesh-will-not-steal
  end on
```
- Cost: her conscience is written twice, once as a line that declares it and once as clauses that act on it
- Changed the puzzle: no

### F26 — A play script cannot ask whether the badge is worn
- Kind: said-awkwardly
- Topic: tooling/sharpee-test
- Construct: a state assertion on worn
- Found by: writer
- Wanted: The badge puzzle is solved when the badge is worn.
- First attempt:
```chord
  = the rank badge is worn
```
- What happened: State assertion failed: the rank badge is worn. the rank badge: declares no states. `is worn` is one of the guide's platform state words, and `the hand lamp is lit` is accepted in the same place.
- Final form: e020-salvage-rights.story:978
```chord
  states, reversible: waiting, following
```
- Cost: the puzzle is judged one turn later, when the robot obeys
- Changed the puzzle: no

### F27 — Pushing the dead beacon
- Kind: said-awkwardly
- Topic: flow/endings
- Construct: an intent sentence that contradicts another
- Found by: writer
- Wanted: My intent file says that pushing the beacon switch without power does nothing.
- First attempt:
```chord
    the story must be powered: beacon-dead
```
- What happened: This is a fault in the design and not in Chord. The hatch below the switch opens only with power, so nobody can reach a dead switch, and the clause could never run. I left it out.
- Final form: e020-salvage-rights.story:581
```chord
  on the player pushing, switching_on, pulling, turning
    award beacon-restored
```
- Cost: none
- Changed the puzzle: yes

### F28 — Doors that run on ship's power, and one that also needs a robot
- Kind: read-well
- Topic: behavior/while-once-before-after
- Construct: after <trait> on a clause head
- Final form: e020-salvage-rights.story:57
```chord
  on the player opening, after ship-powered
    refuse when it is closed: four-opens-that
  end on
```

### F29 — Two different refusals at one door
- Kind: read-well
- Topic: world/exits-and-blocked-exits
- Construct: two blocked lines for one direction
- Final form: e020-salvage-rights.story:480
```chord
  north is blocked while Unit Four is in the Bridge Lobby and the player has the rank badge and not ranking: badge-in-hand
  north is blocked while Unit Four is in the Bridge Lobby and not ranking: not-listed
```

### F30 — Kesh walks back to resign to Thorne's face
- Kind: read-well
- Topic: characters-and-conversation/goals
- Construct: seek, say to, move to
- Final form: e020-salvage-rights.story:1097
```chord
  goal resign-in-person, high
    active when Kesh is resigned
    seek Captain Thorne
    say kesh-tells-thorne to Captain Thorne
    move to the Reactor Hall
```

### F31 — Thorne turns cold when she hears it
- Kind: read-well
- Topic: world/sound-music-and-images
- Construct: after hearing a line
- Final form: e020-salvage-rights.story:1041
```chord
  after hearing kesh-tells-thorne
    change Captain Thorne to bereft
  end after
```

### F32 — Boz's patience runs out
- Kind: read-well
- Topic: flow/sequences
- Construct: turns later
- Final form: e020-salvage-rights.story:229
```chord
define sequence the patience of Boz
  at turn 110
    phrase boz-first-warning when Boz is restless
  45 turns later
    phrase boz-last-warning when Boz is restless
  45 turns later
    lose boz-leaves when Boz is restless
end sequence
```

### F33 — A law book you can look things up in
- Kind: read-well
- Topic: behavior/topic-tables
- Construct: define topics for a thing
- Final form: e020-salvage-rights.story:1183
```chord
define topics for the Salvage Code
  about "claims", "claim", "ownership": phrase code-claims
```

### F34 — The lamp needs its cell
- Kind: read-well
- Topic: world/kinds-traits-and-settings
- Construct: powered by
- Final form: e020-salvage-rights.story:372
```chord
  a container, singular, light-source, switchable, powered by the power cell
```

### F35 — Thorne concludes that we understand each other
- Kind: wrong-silently
- Topic: characters-and-conversation/conversation-threads
- Construct: when a thread's conclusion fires
- Found by: reader
- Wanted: Thorne asks her question, hears an answer, and closes the subject.
- First attempt: the line in the story, which is what the compile log shows from the start.
```chord
  conclusion:
    phrase thorne-concludes
```
- What happened: The conclusion is said one turn after the answer, whatever that turn holds. On the winning play that turn is `show claim form to thorne`, so she says "You have misspelled 'undersigned'," and then "Then we understand each other," and turns a page. It is also said when the question was never answered: walk out, come back, and she greets you with "Then we understand each other". By then `yes` gets "Nobody asked you anything." The guide explains the turn's delay. It does not say that a question walked away from counts as finished. A row's `when` can hold the line back (scratch copy: with `when Captain Thorne is yielding` none of the three was said), but I found no condition for "the question was answered".
- Final form: e020-salvage-rights.story:1053
```chord
  conclusion:
    phrase thorne-concludes
```
- Cost: a line that must make sense after any command at all, and after no answer
- Changed the puzzle: no

### F36 — Boz says he wants to go home, once
- Kind: wrong-silently
- Topic: characters-and-conversation/goals
- Construct: a goal that should repeat
- Found by: reader
- Wanted: The intent says that Boz wants to go home "and says so aloud now and then".
- First attempt: the line in the story.
```chord
  goal go-home, medium
    active when Boz is restless
    say boz-wants-home to the player
  end goal
```
- What happened: "We could just go," says Boz, is printed on the first turn and never again. Two hundred turns of waiting beside him in the tender, with Boz `restless` the whole time, do not bring it back. `active when` reads like a standing condition, but the goal is over once its one step is done, and the goals page does not say so. In a scratch copy, `on every turn while Boz is restless and one chance in 8` in his block, with a plain `phrase`, does say it now and then.
- Final form: e020-salvage-rights.story:932
```chord
  goal go-home, medium
    active when Boz is restless
    say boz-wants-home to the player
  end goal
```
- Cost: the behaviour that defines Boz happens once, and nothing reports it
- Changed the puzzle: no

### F37 — A topic already declared, on its own line
- Kind: diagnostic-misled
- Topic: behavior/topic-tables
- Construct: a topic row with and without the article
- Found by: reader
- Wanted: The player may ask about "share" or "a share".
- First attempt: from the compile log.
```chord
  about "share", "a share", "kesh", "hiring kesh", "shares":
```
- What happened: `analysis.duplicate-topic` "a share" is already declared in this table (line 943) — aliases included, a topic answers in one place. The error is reported on line 943 too, so it says the word clashes with itself. It never says that the article is dropped before topics are compared, which is the whole cause. The compiler gave this error 13 times in one compile. The primer explains it in one line.
- Final form: e020-salvage-rights.story:957
```chord
  about "share", "kesh", "hiring kesh", "shares":
```
- Cost: thirteen words taken out of the tables
- Changed the puzzle: no

### F38 — Two ways to describe the reactor's state
- Kind: two-ways
- Topic: flow/select-on-a-value
- Construct: a description that depends on a state
- Found by: reader
- Wanted: Looking at the reactor shows its present state.
- First attempt: the plainer form, tried in a scratch copy.
```chord
  phrase detail while the reactor is contained:
    It is singing on one note.
```
- What happened: Four such blocks compile and print as meant: "A steel bell three storeys high. It is singing on one note." The story uses `phrase detail` for the tender, the lamp, the pipes and the Bridge. For the reactor it replaces the whole of examining with a `select` and four phrases, each of which begins again "A steel bell three storeys high". The thing's own prose, at line 870, is then never printed. The primer documents `phrase detail` for this. The guide pages I searched show it only inside examples about other subjects.
- Final form: e020-salvage-rights.story:872
```chord
  on the player examining
    select on the reactor's state
      when shut-down
        phrase reactor-is-shut-down
```
- Cost: a clause, a select, four phrases with the same opening words, and a description nobody sees
- Changed the puzzle: no

### F39 — Proud, stubborn and slightly cowardly change nothing
- Kind: said-awkwardly
- Topic: characters-and-conversation/personality-and-temperament
- Construct: personality words and temperament with no effect in play
- Found by: reader
- Wanted: Thorne is proud and cold, Kesh is honest, and Boz is a little afraid.
- First attempt: the lines in the story.
```chord
  a person, proper, vain, stubborn, cunning, unmoved-by-salutes
  temperament honor over desire
```
- What happened: I took every personality word and every `temperament` line off Boz, Thorne and Kesh in a scratch copy. The whole play script printed word for word the same. F25 found this for principles. The guide says these words do not generate behaviour on their own but that personality "colors how a line is delivered", and no line here is delivered differently. Everything these people are is in their phrases.
- Final form: e020-salvage-rights.story:1015
```chord
  a person, proper, vain, stubborn, cunning, unmoved-by-salutes
```
- Cost: ten words and lines that read as behaviour and are not
- Changed the puzzle: no

### F40 — Kesh gives the flask back, and keeps it
- Kind: wrong-silently
- Topic: behavior/on-and-after
- Construct: an on clause on giving, and the gift still changes hands
- Found by: reader
- Wanted: Kesh drinks, "keeps the cup and gives you back the flask".
- First attempt: the clause in the story.
```chord
  on the player giving the coffee flask
    change the coffee flask to shared
    phrase kesh-drinks
  end on
```
- What happened: The clause's phrase stands in place of the usual report, so nothing shows that the usual action went on to happen. Scratch copy: after the text says she gave the flask back, `inventory` does not list it, and `ask kesh for flask` answers "Kesh doesn't seem inclined to hand over the coffee flask." Ending the clause with a refusal would stop the gift, but that is `analysis.refusal-after-mutation`. What works is a second clause, `after the player giving the coffee flask`, with `move the coffee flask to the player`.
- Final form: e020-salvage-rights.story:1109
```chord
  on the player giving the coffee flask
    change the coffee flask to shared
    phrase kesh-drinks
  end on
```
- Cost: the text and the world disagree, and only an inventory shows it
- Changed the puzzle: no

### F41 — A promotion after the end
- Kind: platform-defect
- Topic: flow/scoring
- Construct: the rank line on the winning turn
- Found by: reader
- Wanted: The story ends on its last paragraph, "She can afford it now."
- First attempt: the lines in the story.
```chord
    award beacon-restored
    play sound beacon-call
    win beacon-lit
```
- What happened: The last line of the winning play is "You have risen to the rank of Owner of Record.", below the ending, although the `award` stands above the `win`. F24 found the same of a sound. `announce silent` would remove it, but from every other turn as well.
- Final form: e020-salvage-rights.story:582
```chord
    award beacon-restored
    play sound beacon-call
    win beacon-lit
```
- Cost: the platform has the last word
- Changed the puzzle: no

### F42 — You can see the boat you are sitting in
- Kind: platform-defect
- Topic: world/vehicles
- Construct: the vehicle listed in the room while the player is aboard
- Found by: reader
- Wanted: From the second seat I see the gap, and not my own boat from outside.
- First attempt: the lines in the story.
```chord
create the tender aka small claims, boat, controls
  a vehicle, singular
```
- What happened: Every room the tender flies into prints "You can see a tender here." while the player is in it. F7 is about the next line, which lists the player. This one treats the player as standing outside, and calls the player's own boat "a tender".
- Final form: e020-salvage-rights.story:297
```chord
create the tender aka small claims, boat, controls
  a vehicle, singular
```
- Cost: a wrong sentence on every flight
- Changed the puzzle: no

### F43 — Kesh very nearly smiles about her wages
- Kind: said-awkwardly
- Topic: characters-and-conversation/manner
- Construct: a beat on every reply
- Found by: reader
- Wanted: After the coffee, Kesh is a little warmer.
- First attempt: the lines in the story.
```chord
define manner for Kesh
  when the coffee flask is shared:
    beat "She has both hands round the cup."
    beat "She very nearly smiles."
```
- What happened: A beat is printed before every reply she makes from then on, in strict alternation, as a paragraph of its own above the line that names her. Seven questions running gave the cup, the smile, the cup, the smile. `ask kesh about wages` prints "She very nearly smiles." and then "Seven months," says Kesh. "It's only late." Her shrug at an unknown topic gets one too. The page on manner shows no way to have a beat now and then, or to leave it off one line.
- Final form: e020-salvage-rights.story:1139
```chord
define manner for Kesh
  when the coffee flask is shared:
```
- Cost: a small touch becomes a tic
- Changed the puzzle: no

### F44 — The other number of a thing there is only one of
- Kind: said-awkwardly
- Topic: world/creating-things
- Construct: singular of, plural of
- Found by: reader
- Wanted: There is one safe, in one cabin.
- First attempt: from the compile log.
```chord
  a container, singular, scenery, openable, starts closed, ship-powered
```
- What happened: `analysis.singular-plural-unsafe-ending` `wall safe`: write `singular of <its plural>` — the rule cannot tell the other form of `safe`. The message is clear. The story now has seven such forms for things that exist once: wall safes, mast hatches, shelves, benches, debris fields, "plural of lathe", and "plural of dead lettuce", which is not the singular of anything.
- Final form: e020-salvage-rights.story:528
```chord
  a container, singular of wall safes, scenery, openable, starts closed, ship-powered
```
- Cost: seven words the player never meets, some of them invented to satisfy the rule
- Changed the puzzle: no
