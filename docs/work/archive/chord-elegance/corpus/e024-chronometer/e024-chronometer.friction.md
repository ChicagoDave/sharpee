# Friction log: e024-chronometer

Entries F1 to F7, F9, F12, F15, F17, F21, F22, F25, F27, F30 to F32 and F35 began as first attempts noted here before the compile. The others were met on the way.

### F1 — Two values in one phrase
- Kind: wrong-silently
- Topic: behavior/the-statements
- Construct: phrase with two values joined by and
- Found by: writer
- Wanted: The captain reads out three people's standing in one sentence.
- First attempt:
```chord
    phrase captains-book with yours = the assistant's standing and his = Halloran's standing and pilots = Tama's standing
    win ship-is-safe
```
- What happened: The compiler said gate-clean, and the game printed only the winning phrase: the whole reading-out was missing. Smallest case (scratch story): `phrase one with yours = the lamp's glow` prints "One 3."; `phrase two with yours = the lamp's glow and theirs = the torch's glow` prints nothing. It is the same with two things (`with first-one = the lamp and second-one = the torch`). In the compiled story the statement holds only the first value; the second marker is then never filled, and a phrase with an unfilled marker is dropped without a word. The guide says `with` passes "a value" and never says that only one is allowed.
- Final form: e024-chronometer.story:1210
```chord
    phrase captains-book
    phrase book-yours with figure = the assistant's standing
    phrase book-halloran with figure = Halloran's standing
    phrase book-tama with figure = Tama's standing
```
- Cost: three phrases where there was one, and the sentence is broken into lines
- Changed the puzzle: no

### F2 — After a wrong course, put her back where she was
- Kind: platform-defect
- Topic: world/sailing
- Construct: move an open vehicle to a landmark
- Found by: writer
- Wanted: The coral scrapes the cutter, and the crew drag her back to the reach she steered from.
- First attempt:
```chord
  on every turn while the cutter is in the Reef Water
    phrase coral when the cutter is sound
    move the cutter to the Ship's Side when the cutter is sound
```
- What happened: Moving an open vehicle from open water to a landmark puts it in the room and does not give it the landmark's coordinates. Scratch story: after such a move `the cutter is at the Long Swell` is true and `the cutter is within 0 of the Long Swell` is false, on that turn and every turn after; after sailing there, both are true. In my story the next correct course then counted as a wrong one and drowned the player. A phrase spoken by the cutter in the same clause as the move was also lost.
- Final form: e024-chronometer.story:1185
```chord
    stop the cutter when not safe-course
```
- Cost: she is left in open water, so LOOK is headed "Reef Water" and not the name of the reach, and the sea has to carry every reach's reading in its own description
- Changed the puzzle: no

### F3 — The course is right for the place she is in
- Kind: said-awkwardly
- Topic: world/sailing
- Construct: is heading, a course for each landmark
- Found by: writer
- Wanted: Each reach has one course that leads on and one that leads back, and any other is coral.
- First attempt:
```chord
create the Crossing
  after the player steering while the cutter is not heading northwest
    phrase coral-scrapes
```
- What happened: A landmark hears nothing about the steering, because when the course has been set the cutter has already left it: `the cutter is at the Crossing` is false in the cutter's own `after the player steering`, though she has not moved. Only `within 0 of` still knows. So the reaches cannot own their courses, and all nine pairs go into two long conditions on one line each.
- Final form: e024-chronometer.story:1188
```chord
define condition course-in: (the cutter is within 0 of the Ship's Side and the cutter is heading northeast) or (the cutter is within 0 of the Long Swell and the cutter is heading north) or (the cutter is within 0 of the Crossing and the cutter is heading northwest) or (the cutter is within 0 of the Throat and the cutter is heading northeast) or (the cutter is within 0 of the Inner Reach and the cutter is heading east)
```
- Cost: nine pairs of place and heading written out of their places, in lines of 480 and 370 characters
- Changed the puzzle: no

### F4 — The sea notices where the boat is
- Kind: wrong-silently
- Topic: world/expanses
- Construct: is in an expanse, at a landmark
- Found by: writer
- Wanted: Whenever the cutter is out in open water and not at one of the reaches, she is on the coral.
- First attempt:
```chord
  on every turn while the cutter is in the Reef Water
    phrase coral
```
- What happened: The clause ran on right courses too, just before "The cutter arrives at the Long Swell." (scratch story). Every-turn clauses, the story header's and a machine's conditions are all read after the course is set and before the boat has moved, so she is always "in the Reef Water" on the turn she steers, and a real wrong step is only noticed a turn late. I judged the course at the moment of steering instead.
- Final form: e024-chronometer.story:1181
```chord
  after the player steering
    phrase coral-scrapes when not safe-course and the cutter is sound
    kill the player cutter-lost when not safe-course and the cutter is scraped
```
- Cost: the coral is judged by the heading, not by where she is
- Changed the puzzle: no

### F5 — She should not see the next reach in the dark
- Kind: diagnostic-misled
- Topic: world/sailing
- Construct: sight and stride on an open vehicle
- Found by: writer
- Wanted: It is black night: nobody in the boat sees anything until they are in it.
- First attempt:
```chord
  stride: 1 unit
  sight: 0
```
- What happened: `[parse.vehicle-line] Expected `sight: <n>`.` though `sight: 0` has that shape; and then `cutter ... says nothing about how far one sees from it`. With `sight: 1`, LOOK gave the answer away: "The Crossing, on the horizon, to the north." I doubled the distances and wrote `stride: 2 units`, and then northeast carried her one cell each way and not two, so she stopped between reaches: a stride is measured along the diagonal and rounded. With 3 units a diagonal step is two cells and a straight one three, and the reaches had to be placed to suit. Nothing on the page says so.
- Final form: e024-chronometer.story:1150
```chord
  stride: 3 units
  sight: 1
```
- Cost: a chart of six places worked out by trial
- Changed the puzzle: no

### F6 — In the cutter you see an assistant
- Kind: platform-defect
- Topic: world/vehicles
- Construct: player listed among a vehicle's contents
- Found by: writer
- Wanted: LOOK in the boat lists what is in it besides me.
- First attempt:
```chord
create the assistant
  a person, playable
  starts in the Gunroom
```
- What happened: "In the cutter you see a blue light, a tiller, an assistant, and Tama." The assistant is the player.
- Final form: e024-chronometer.story:1033
```chord
create the assistant
  a person, playable
  starts in the Gunroom
```
- Cost: one wrong word in every LOOK of the last scene
- Changed the puzzle: no

### F7 — Tama comes to trust you when you have felt the deck
- Kind: wrong-silently
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: change feeling in a thing's clause
- Found by: writer
- Wanted: When you lay your hand on the deck, Tama's wariness turns to trust.
- First attempt:
```chord
create the deck planks
  after the player touching
    change feeling toward the player to trusts
    phrase felt
```
- What happened: It compiled. In play: "One of the story's rules failed here: `change mood`/`change feeling` targets a character-model person. (line 94)", and the phrase was lost with it. The statement always means the feeling of the block's owner, and a deck has none; the compiler knows that, and there is no way to name whose feeling changes.
- Final form: e024-chronometer.story:901
```chord
    change feeling toward the player to trusts when the deck planks is felt
```
- Cost: a state on the deck, read later in Tama's own topic row
- Changed the puzzle: no

### F8 — A pilot who is wary of you
- Kind: read-well
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: feels as a condition
- Final form: e024-chronometer.story:893
```chord
  feels wary of the player

    phrase tama-said-once when Tama feels wary of the player
    phrase tama-east when Tama feels trusts toward the player
```

### F9 — A man who stops, and waits to be asked
- Kind: wrong-silently
- Topic: characters-and-conversation/continuation-prompts
- Construct: beat that waits for go on
- Found by: writer
- Wanted: Halloran stops after each piece, and goes on only when you say "go on".
- First attempt:
```chord
  beat:
    phrase what-broke when Halloran is asked
```
- What happened: It compiled. On the next WAIT the beat was used up and nothing was said, and the piece was never heard: "One.", "Time passes...", "Three." (scratch story). Written plainly on the beat, `beat, when Halloran is asked:` is `analysis.asked-outside-line`. With no condition he says the next piece by himself after any other command, one a turn, so "go on" only matters if it is the very next thing typed. There is no word for a thread that moves only when it is prompted.
- Final form: e024-chronometer.story:810
```chord
  beat:
    phrase he-dropped-it
  beat:
    phrase what-broke
```
- Cost: his pause is only in the prose; if you wait, he goes on
- Changed the puzzle: no

### F10 — Go on, said to a man with his hand over his eyes
- Kind: said-awkwardly
- Topic: characters-and-conversation/continuation-prompts
- Construct: prompt on the turn a thread opens
- Found by: writer
- Wanted: He cannot speak; you say "go on"; he tells you.
- First attempt:
```chord
  about "clock":
    phrase halloran-breaks when Halloran is spent

define conversation the-confession for Halloran
  opens when Halloran is spent
```
- What happened: "> go on / Talk to whom? / 'I dropped it,' Halloran says." The thread is not open until the turn after its condition comes true, so the prompt finds nobody, and then he speaks anyway in the same turn. WAIT reads properly.
- Final form: e024-chronometer.story:809
```chord
  opens when Halloran is spent
```
- Cost: the one turn on which the player is most likely to say "go on" answers badly
- Changed the puzzle: no

### F11 — The confession in three pieces, dropped and taken up again
- Kind: read-well
- Topic: characters-and-conversation/continuation-prompts
- Construct: on parting and on resuming
- Final form: e024-chronometer.story:814
```chord
  on parting:
    phrase halloran-lets-it-drop
  on resuming:
    phrase halloran-takes-it-up
  conclusion:
    change Halloran to told
```

### F12 — What it costs him to be asked
- Kind: wrong-silently
- Topic: characters-and-conversation/conscience
- Construct: burdened by
- Found by: writer
- Known: K11
- First attempt:
```chord
  knows the-fall, witnessed, certain
  burdened by the-fall
  opens when Halloran is breaking
```
- Final form: e024-chronometer.story:755
```chord
  states: evading, wavering, spent, told, owned-up

    change Halloran to spent when Halloran is wavering
    change Halloran to wavering when Halloran is evading
```

### F13 — Words a person's own state may not be
- Kind: diagnostic-misled
- Topic: flow/state-machines
- Construct: declared state named by a built-in word
- Found by: writer
- Wanted: Halloran goes from evading to uneasy to breaking, and says a different thing in each.
- First attempt:
```chord
  states: evading, uneasy, breaking, told, owned-up
    phrase halloran-evades when Halloran is evading
    phrase halloran-uneasy when Halloran is uneasy
```
- What happened: `[analysis.phrase-overlap] halloran-evades (line 770) and halloran-uneasy can both match the same state`. They are two states of one list. `evading` and `told` did not clash, so `uneasy` and `breaking` are read as the character model's own words and not as his states, and so is `cornered`, which I tried next. The message sends you to the conditions; the fault is in the name. The declaration itself draws no complaint.
- Final form: e024-chronometer.story:755
```chord
  states: evading, wavering, spent, told, owned-up
```
- Cost: three good words given up, and two compiles
- Changed the puzzle: no

### F14 — The captain's two principles
- Kind: cannot-be-said
- Topic: characters-and-conversation/principles
- Construct: never with the story's own act
- Found by: writer
- Wanted: Captain Reeve never alters course for a feeling, and never punishes a man who brings him a true figure.
- First attempt:
```chord
create Captain Reeve
  never alters course for a feeling
  never punishes a true figure
```
- What happened: `[analysis.unknown-act-category] `alters course for a feeling` is not an act category — the vocabulary: betrays a confidence, lies, harms, steals, breaks a promise, abandons, trespasses.` Neither of his is one of the seven. Both are kept by the lines he says and by the condition on the chart. Nothing in the code states them.
- Final form: e024-chronometer.story:855
```chord
  about "reef", "reefs", "course", "ship", "danger":
    phrase reeve-no-feelings
```
- Cost: the two sentences the character is built on are nowhere in his block
- Changed the puzzle: no

### F15 — Curt, and then civil
- Kind: said-awkwardly
- Topic: characters-and-conversation/manner
- Construct: manner that follows a declared state
- Found by: writer
- Known: K2
- First attempt:
```chord
define mood curt like suspicious, but darker
define mood civil like content, but stiller
    change mood to civil when the chronometer is right
```
- Final form: e024-chronometer.story:828
```chord
  states: curt, civil

define manner for Captain Reeve
  when Captain Reeve is curt:
    beat "He does not take his eyes off the compass."
```

### F16 — A manner may follow a state, and the guide says a mood
- Kind: read-well
- Topic: characters-and-conversation/manner
- Construct: manner block on a declared state
- Final form: e024-chronometer.story:883
```chord
  when Captain Reeve is civil:
    beat "He gives you the whole of his attention, which is new."
```

### F17 — The surgeon's sour mood
- Kind: wrong-silently
- Topic: characters-and-conversation/mood
- Construct: change mood
- Found by: writer
- Known: K2
- First attempt:
```chord
define mood sour like angry, but darker
    change mood to calm
```
- Final form: e024-chronometer.story:925
```chord
  mood resigned
  states: queasy, settled
```

### F18 — Halloran must have told you first
- Kind: diagnostic-misled
- Topic: behavior/requirements
- Construct: must with a person's bare name
- Found by: writer
- Wanted: You may not take the pedometer until Halloran has told you.
- First attempt:
```chord
  on the player taking
    Halloran must be told: halloran-keeps-it
```
- What happened: `[parse.unknown-statement] Unknown statement `Halloran` in `on` block.` The guide says the subject may be "a name (`the player`, `the secateurs`) anywhere". `Obed Tansy must be here` fails in the same way, and `the player must ...` in the same place compiles. So nobody with a proper name can have a requirement, and the message does not say so.
- Final form: e024-chronometer.story:492
```chord
    refuse when Halloran is not told: halloran-keeps-it
```
- Cost: a requirement turned into a prohibition with `not` in it, which the guide tells you not to write
- Changed the puzzle: no

### F19 — The boat must be at the Lagoon
- Kind: diagnostic-misled
- Topic: behavior/requirements
- Construct: must be at
- Found by: writer
- Wanted: You may burn the light only in the Lagoon.
- First attempt:
```chord
    the cutter must be at the Lagoon: light-too-soon
```
- What happened: `[analysis.unknown-entity] No entity named `at the Lagoon`.` `is at` is a condition for a vehicle and `must be at` is not one, and the message looks for a thing of that name.
- Final form: e024-chronometer.story:1205
```chord
    refuse when the cutter is not within 0 of the Lagoon: light-too-soon
```
- Cost: another prohibition with `not` in it
- Changed the puzzle: no

### F20 — Answer with the thing, or with what it is called
- Kind: said-awkwardly
- Topic: characters-and-conversation/exchanges
- Construct: answer row with a thing and quoted words
- Found by: writer
- Wanted: "What will you leave with me?" can be answered with the pencil case, however the player names it.
- First attempt:
```chord
  answer the silver pencil case, "pencil case", "my pencil case":
```
- What happened: `[parse.exchange-colon] Expected `:` after the response head.` A row takes a thing or quoted words and not both. I kept the quoted words, and wrote out by hand the names the pencil case already has.
- Final form: e024-chronometer.story:971
```chord
  answer "silver pencil case", "pencil case", "my pencil case", "pencil":
```
- Cost: the thing's names written twice
- Changed the puzzle: no

### F21 — He tells you why each pledge will not do
- Kind: said-awkwardly
- Topic: characters-and-conversation/exchanges
- Construct: giving a thing in answer to an exchange
- Found by: writer
- Wanted: Offer him the almanac, by saying so or by holding it out, and he tells you why it will not do.
- First attempt:
```chord
create Bligh-Cole
  on the player giving the silver pencil case
    phrase surgeon-trades
  on the player giving
    refuse not-that
```
- What happened: Saying the word reaches the exchange; giving the thing does not, and is a different command with its own clauses. A general refusal beside the particular one always wins (K34), so his reasons are heard only by a player who answers in words. A player who gives the almanac gets a line that belongs to every kept thing: "You may need that yet, and nobody here has asked for it."
- Final form: e024-chronometer.story:975
```chord
  answer "almanac", "book":
    phrase pledge-almanac
```
- Cost: one half of the intent is dropped for the player who gives and does not say
- Changed the puzzle: no

### F22 — What you need cannot be given to the wrong person
- Kind: said-awkwardly
- Topic: world/kinds-traits-and-settings
- Construct: giving to anyone but one person
- Found by: writer
- Wanted: Nobody but the surgeon will take the ginger from you, and nobody but him the pencil case.
- First attempt:
```chord
define trait kept
  on the player giving
    refuse when the recipient is not Bligh-Cole: keep-it
```
- What happened: By default anybody accepts anything, for good: "You give the tiny spring to Tama." (scratch story). That would leave the game impossible to finish without a word. `[analysis.unknown-entity] No entity named `recipient`.` A clause cannot read who is being given to, so for the three things that one person does want I test the room the player stands in, which works only because that person is always there.
- Final form: e024-chronometer.story:470
```chord
  on the player giving
    the player must be in the Surgeon's Cabin: keep-it
```
- Cost: a trait on twelve things, and a test of place that means a test of person
- Changed the puzzle: no

### F23 — A box you open with a tool
- Kind: diagnostic-misled
- Topic: behavior/on-and-after
- Construct: on the player opening without openable
- Found by: writer
- Wanted: The back of the clock comes off when you have the turnscrew.
- First attempt:
```chord
create the chronometer
  on the player opening
    the player must hold the turnscrew: need-turnscrew
    change the chronometer to bared
    phrase clock-bared
```
- What happened: It compiled, and without the turnscrew the refusal was right. With it, only the derived test told me: "the standard action refused first: if.action.opening.not_openable". A clause for opening on a thing with no `openable` can refuse and can never succeed, and nothing says so at compile time.
- Final form: e024-chronometer.story:525
```chord
  a container, singular, instrument with measures hours, clockwork, openable, starts closed
```
- Cost: the clock now has two facts for one: it is open, and it is bared
- Changed the puzzle: no

### F24 — Opening the clock and taking it apart are one act
- Kind: said-awkwardly
- Topic: world/kinds-traits-and-settings
- Construct: two verbs for one deed
- Found by: writer
- Wanted: `open clock`, `strip clock` and `take apart clock` all take off the back.
- First attempt:
```chord
extend action opening
  grammar
    strip the chronometer
```
- What happened: Not possible for one thing: `strip` must also work on the octant and the pedometer, where it means something else. A story verb is answered in a trait and a standard verb in the thing's block, so the same requirement and the same phrase stand in both.
- Final form: e024-chronometer.story:130
```chord
    the player must hold the turnscrew: need-turnscrew
    change the chronometer to open
    change the chronometer to bared
    phrase clock-bared
```
- Cost: the deed written twice, in two places
- Changed the puzzle: no

### F25 — Set the clock to one of three hours
- Kind: said-awkwardly
- Topic: flow/select-on-a-value
- Construct: means on a grammar line
- Found by: writer
- Wanted: The player sets the clock to an hour, and it is right if that is the hour that belongs to the angle in the notebook.
- First attempt:
```chord
    set [the] chronometer or clock to eight or 8
      means hour eight
```
- What happened: `[parse.pattern-or] `or` joins single pattern words (`in or inside`) — it cannot join slots or bracketed elements.` The thing that stopped it was the `8` (`eight or ate` compiles): alternatives may not be numbers, and the message speaks of slots and brackets, of which there are none beside that `or`. The settable form would have needed the hours to be the clock's states, and those are taken by its works (K1).
- Final form: e024-chronometer.story:170
```chord
    set [the] chronometer to eight
      means hour eight
    set [the] clock to eight
      means hour eight
```
- Cost: nine grammar lines with nine `means` lines for three hours; `set clock to 8` is not understood
- Changed the puzzle: no

### F26 — The hour that goes with the angle
- Kind: read-well
- Topic: flow/select-on-a-value
- Construct: means value read in a condition
- Final form: e024-chronometer.story:191
```chord
  change the chronometer to right when hour is eight and the notebook is low
  change the chronometer to right when hour is eleven and the notebook is middling
  change the chronometer to right when hour is three and the notebook is wide
```

### F27 — The moon's angles, and what the intent said they were
- Kind: said-awkwardly
- Topic: flow/select-on-a-value
- Construct: states that stand for three numbers
- Found by: writer
- Wanted: The angle grows with the night, and the table turns it into an hour.
- First attempt:
```chord
create the moon
  states: low, climbing, westering
    change the notebook to the moon's state
```
- What happened: Two things. `[analysis.undeclared-state] `the` is not a declared state of notebook.` A state cannot be copied from one thing to another, so the three readings are matched by hand in a `select`. And the sums in my intent were wrong: the moon moves about half a degree an hour, and the three watches are three and four hours apart, so the angles are now 40 degrees, 41 degrees 30 and 43 degrees 30, for eight, eleven and three o'clock. The intent has 41 and 41.30, for seven, eight and nine.
- Final form: e024-chronometer.story:216
```chord
  select on the moon's state
    when low
      change the notebook to low
      phrase sight-low
```
- Cost: three arms, three phrases that differ by a number
- Changed the puzzle: yes

### F28 — A lock that opens at 1612
- Kind: read-well
- Topic: flow/select-on-a-value
- Construct: number compared with typed text
- Final form: e024-chronometer.story:240
```chord
  change the brass lock to freed when the number is 1612
  phrase lock-gives when the number is 1612
  phrase lock-clicks when the number is not 1612
```

### F29 — The night, as a machine
- Kind: read-well
- Topic: flow/state-machines
- Construct: machine moved by a counter
- Final form: e024-chronometer.story:41
```chord
  state middle-watch
    on enter
      change the moon to climbing
      phrase middle-watch-called
    end on
    when bells is at least 170: morning-watch
```

### F30 — Each person's standing in the captain's book
- Kind: wrong-silently
- Topic: world/scores-live-on-owners
- Construct: score that belongs to somebody else
- Found by: writer
- Wanted: Everybody aboard has a standing with the captain under their own name, and it can fall.
- First attempt:
```chord
create Halloran
  score confessed worth -3
    award confessed to Halloran
```
- What happened: `worth -3` is `[parse.score-worth] Expected a number after `worth`.` `award confessed to Halloran` compiles, even with no such score declared, and then in play (scratch story): "One of the story's rules failed here: Only `award <score-name>` is supported (expression awards are later scope).", and the rest of the clause is lost. A phrase given `the assistant's score` compiles too, and in play is "Field `score` is not supported here." So the standings are counters, and the player has both a score and a counter, raised side by side in six places.
- Final form: e024-chronometer.story:754
```chord
  counter standing starts 6

    lower Halloran's standing by 3
```
- Cost: two sets of books for the player
- Changed the puzzle: no

### F31 — Halloran goes up and owns up
- Kind: said-awkwardly
- Topic: characters-and-conversation/principles
- Construct: a goal whose end changes something
- Found by: writer
- Wanted: Once the clock is going, Halloran climbs to the deck by himself and tells the captain, and his standing falls.
- First attempt:
```chord
  goal own-up, high
    active when Halloran is told and clock-going
    seek Captain Reeve
    say halloran-owns-up to Captain Reeve
    lower Halloran's standing by 3
  end goal
```
- What happened: `[analysis.unknown-entity] No entity named `Halloran's standing by 3`.`, and for `change`, `[parse.goal-step] Unrecognized goal line`. A goal's steps move and speak and cannot change anything, and the walk is a goal and its end is an every-turn clause that looks for him on the Quarterdeck. His first confession was also made while the player was still below, and nothing told the player of it; he now waits at the ladder until you are there.
- Final form: e024-chronometer.story:771
```chord
  goal own-up, high
    active when Halloran is told and clock-going
    move to the Quarterdeck
  end goal

  on every turn while Halloran is told and Halloran is in the Quarterdeck and the player is in the Quarterdeck
```
- Cost: one act in two clauses, and he no longer confesses wholly by himself
- Changed the puzzle: yes

### F32 — Tama's reading, on arrival and on every look
- Kind: said-awkwardly
- Topic: vocabulary/define-phrase
- Construct: several gated markers in one description
- Found by: writer
- Wanted: Tama reads the swell when you arrive, and again whenever you look, wherever the boat is lying.
- First attempt:
```chord
create the Crossing
  A patch of broken water. {crossing-swell}
  after the player entering
    phrase crossing-swell
  end after
```
- What happened: The one phrase serves both places, which is good. But the open sea needs all five readings in its own description, and the empty ones leave their spaces behind: "lying on her oars in it.  Tama says: ..." and "waiting for you. " with a space at the end. The gate is also read only when the phrase is a marker and not when it is spoken (K31), which happens to suit me here.
- Final form: e024-chronometer.story:1071
```chord
  Black water, and the boat lying on her oars in it. {side-swell} {long-swell} {crossing-swell} {throat-swell} {inner-swell}
```
- Cost: five markers in a row, of which four are always empty
- Changed the puzzle: no

### F33 — In Halloran's Cabin
- Kind: diagnostic-misled
- Topic: world/doors
- Construct: place whose name starts with a person's name
- Found by: writer
- Wanted: The pedometer is in Halloran's Cabin.
- First attempt:
```chord
create the pedometer
  in Halloran's Cabin
```
- What happened: `[analysis.trait-not-declared] Trait `in halloran's cabin` is not declared`. Without `the`, a placement is read as a trait, though exits (`east to Halloran's Cabin`) accept the name. It is the same for `in Bligh-Cole`. The message never mentions the missing article.
- Final form: e024-chronometer.story:481
```chord
  in the Astronomer's Cabin
```
- Cost: the room had to be renamed
- Changed the puzzle: no

### F34 — A part of one instrument that another needs
- Kind: read-well
- Topic: world/kinds-traits-and-settings
- Construct: trait with an entity setting
- Final form: e024-chronometer.story:486
```chord
  a thing, singular, instrument with measures paces, spare with part the small spring, kept
```

### F35 — What an instrument measures, in a word or two
- Kind: said-awkwardly
- Topic: world/kinds-traits-and-settings
- Construct: text as a trait setting
- Found by: writer
- Wanted: Every instrument says what it measures: the octant, "the angle between two lights".
- First attempt:
```chord
define trait instrument
  data
    measures: phrase
```
- What happened: `[parse.trait-field-type] Expected a field type: entity, number, name, or `one of …`.` There is no text type: a field is an entity, a number, a name or one of a list, and only the last word of a setting is its value. So each instrument measures one word, and the guide names no marker for printing it; `{verbatim:measure}`, from the table of platform messages, works.
- Final form: e024-chronometer.story:86
```chord
  data
    measures: name

    phrase what-it-measures with measure = its measures
```
- Cost: "It measures angles." and nothing better
- Changed the puzzle: no

### F36 — "Show me", says the captain, and keeps the chart
- Kind: wrong-silently
- Topic: behavior/on-and-after
- Construct: phrase alone in an on clause for giving
- Found by: reader
- Wanted: Hold the chart out to the captain and he tells you to show it to him instead; you still have it.
- First attempt: the finished line; the compile log has no other version
```chord
  on the player giving the reef chart
    phrase reeve-wants-to-see-it
  end on
```
- What happened: The phrase takes the place of "You give the reef chart to Captain Reeve.", and the giving goes ahead without a word. Scratch copy: "> give chart to reeve / 'Show me,' says Captain Reeve. 'Hold it to the lamp.' / > show chart to reeve / You can't see any such thing. / > ask reeve for chart / Captain Reeve doesn't seem inclined to hand over the reef chart. / > take chart / You can't reach the reef chart." Only showing the chart launches the cutter, so the game can no longer be won. Smallest change: `refuse reeve-wants-to-see-it` prints the same words and leaves the chart with the player, and the next SHOW works. `phrase` and `refuse` read alike here, and neither the compiler nor the game says that the first one lets the act happen.
- Final form: e024-chronometer.story:845
```chord
  on the player giving the reef chart
    phrase reeve-wants-to-see-it
  end on
```
- Cost: the most natural command at the turning point of the story ends it silently
- Changed the puzzle: no

### F37 — Each asking moves him one step
- Kind: two-ways
- Topic: characters-and-conversation/conscience
- Construct: when on each line, or select on a state, in a topic row
- Found by: reader
- Wanted: He evades the first time, and his conscience troubles him more each time you ask.
- First attempt: the finished lines; the compile log shows only the state names changing
```chord
    change Halloran to spent when Halloran is wavering
    change Halloran to wavering when Halloran is evading
```
- What happened: The steps are written last one first, because each line reads the state the line above has just changed. Scratch copy: with the two lines swapped, which is the order of the story, he goes from evading to spent in one asking, and the second asking prints "He opens his mouth to say something easy, and cannot." It compiles without a remark. `select on Halloran's state` in the same row, with the phrase and the change together under each `when`, plays exactly the same and has no order to get wrong. The guide shows `select on` in clauses and shows no topic row that uses it.
- Final form: e024-chronometer.story:791
```chord
    change Halloran to spent when Halloran is wavering
    change Halloran to wavering when Halloran is evading
```
- Cost: seven conditions where five arms would do, and two lines whose order matters
- Changed the puzzle: no

### F38 — The spring goes in, told in one clause and done in another
- Kind: two-ways
- Topic: behavior/on-and-after
- Construct: phrase in on, change in after, for one deed
- Found by: reader
- Wanted: You put the spring in, the game says how it sits, and the clock is sprung.
- First attempt: the line the intent suggests, tried in a scratch copy
```chord
  after the player inserting the small spring
    change the chronometer to sprung
    phrase spring-goes-in
  end after
```
- What happened: That prints both lines: "You put the small spring in the chronometer." and then "The spring sits down into the empty place as if it had been made for it." Only an `on` clause replaces the stock line, and only an `after` clause is sure that the act took place, so the author wrote both. Scratch copy: one `on` clause holding the refusal, the change and the phrase plays the same as the pair on every turn of the script. Nothing says which to use, or what the shorter one risks.
- Final form: e024-chronometer.story:562
```chord
  on the player inserting the small spring
    refuse when the chronometer is sealed: still-sealed
    phrase spring-goes-in
  end on

  after the player inserting the small spring
    change the chronometer to sprung
  end after
```
- Cost: five deeds in two clauses each: opening the clock, the spring, the screw, the ginger, the pencil case
- Changed the puzzle: no

### F39 — The lock wants 1612, said five times
- Kind: two-ways
- Topic: behavior/requirements
- Construct: must be on a typed value
- Found by: reader
- Wanted: The lock opens at 1612, and any other number gets a click.
- First attempt: the finished lines; the compile log has no other version
```chord
  change the brass lock to freed when the number is 1612
  award desk-opened when the number is 1612
```
- What happened: The same condition stands on four lines and its opposite on a fifth. Scratch copy: `the number must be 1612: lock-clicks` as the last requirement, with the four effects bare below it, plays the same on every turn. The requirements page says that `must be` "compares a state or value" but shows it only on things, so a typed value does not look like something that can be required.
- Final form: e024-chronometer.story:240
```chord
  change the brass lock to freed when the number is 1612
  award desk-opened when the number is 1612
  raise the assistant's standing by 1 when the number is 1612
  phrase lock-gives when the number is 1612
  phrase lock-clicks when the number is not 1612
```
- Cost: five conditions for one requirement
- Changed the puzzle: no

### F40 — Reading the page is looking at the page
- Kind: said-awkwardly
- Topic: vocabulary/define-phrase
- Construct: readable thing whose text is its description
- Found by: reader
- Wanted: The notebook and the slate say the same whether you read them or examine them.
- First attempt: the line the intent suggests, tried in a scratch copy
```chord
create the notebook aka page
  a thing, singular, readable, kept
```
- What happened: With `readable` and no text of its own, READ prints "The notebook reads:" and then nothing, though the thing has a description. The story therefore gives each angle once in `phrase detail` and again in a phrase for reading, and writes the slate's three noons out twice, once in the `readable with text` line and once in the prose.
- Final form: e024-chronometer.story:1057
```chord
  on the player reading
    phrase page-blank when the notebook is blank
    phrase page-low when the notebook is low
    phrase page-middling when the notebook is middling
    phrase page-wide when the notebook is wide
  end on
```
- Cost: four phrases, a clause and a second slate, all repeating what EXAMINE says
- Changed the puzzle: no

### F41 — He never lies, and it makes no difference
- Kind: wrong-silently
- Topic: characters-and-conversation/principles
- Construct: never lies, answers honestly and knows with no effect
- Found by: reader
- Wanted: Mr Halloran cannot tell a lie to a plain question; the captain answers honestly; Pilot Tama knows how far east the ship is.
- First attempt: the finished lines
```chord
  never lies
  knows the-fall, witnessed, certain
  answers honestly
  knows the-longitude, inferred, certain
```
- What happened: They compile and do nothing. Scratch copy: with `remorseful`, `never lies`, `answers honestly`, `burdened by the-fall` and all three `knows` lines taken out (and `mood calm` put on two people so that the story loads, K39), every turn of the script prints the same words. What Halloran will and will not say is carried by his states and his topic rows. Nothing tells the author that a principle or a fact is read by no line in the story. The burden alone is F12.
- Final form: e024-chronometer.story:756
```chord
  never lies
  knows the-fall, witnessed, certain
```
- Cost: six lines that look like the character and are not
- Changed the puzzle: no

### F42 — Until you have learned it
- Kind: said-awkwardly
- Topic: world/states
- Construct: state that names not yet
- Found by: reader
- Wanted: Until you have learned the method, a sight of the moon means nothing to you.
- First attempt: from the compile log
```chord
  states: untaught, taught
```
- What happened: "[analysis.negated-state] `untaught` names the absence of `taught`, not a condition of assistant. Name what it IS when not taught — feedable's answer was `hungry`/`content`." The one fact wanted is whether the assistant has been taught, so a word had to be found for the other half, and no line in the story ever reads it. `states: untried, felt` on the deck planks says the same sort of thing and passes, because the two words do not share a root. The message also cites `feedable`, which is nothing in this story.
- Final form: e024-chronometer.story:1037
```chord
  states: green, taught
```
- Cost: a state that exists only to be left
- Changed the puzzle: no

### F43 — "The clock", "clock"
- Kind: diagnostic-misled
- Topic: behavior/topic-tables
- Construct: topic row with and without the article
- Found by: reader
- Wanted: Ask him about the clock, with or without "the".
- First attempt: from the compile log
```chord
  about "the clock", "clock", "the chronometer", "chronometer", "the time", "the dent":
```
- What happened: "[analysis.duplicate-topic] "clock" is already declared in this table (line 769) — aliases included, a topic answers in one place.", reported at line 769: the row is said to clash with itself, and the article, which is the cause, is not named. The first compile printed 34 of these. The guide's topic page says that aliases match by "normalized whole-topic equality" and writes its own with "the"; only the primer says that the article is dropped.
- Final form: e024-chronometer.story:785
```chord
  about "clock", "chronometer", "time", "dent":
```
- Cost: a rewrite of nearly every topic row
- Changed the puzzle: no

### F44 — The boat you are sitting in is here
- Kind: platform-defect
- Topic: world/vehicles
- Construct: own vehicle listed in the room
- Found by: reader
- Wanted: LOOK from the cutter describes the sea and what is in the boat.
- First attempt: the finished lines
```chord
create the cutter aka boat
  a vehicle, singular
```
- What happened: "You can see a cutter here." on every LOOK while the player sits in it, at the ship's side and in open water. F6 is the next line of the same output, where the player is listed as one of the contents.
- Final form: e024-chronometer.story:1143
```chord
create the cutter aka boat
  a vehicle, singular
```
- Cost: a wrong line in every LOOK of the last scene
- Changed the puzzle: no

### F45 — a sextant: Taken.
- Kind: platform-defect
- Topic: world/creating-things
- Construct: label for each thing when several are taken
- Found by: reader
- Wanted: TAKE SEXTANT AND OCTANT reports two things taken.
- First attempt: the finished lines
```chord
create the sextant
  a thing, singular, instrument with measures angles, needed-whole, kept
```
- What happened: "a sextant: Taken." and "an octant: Taken.", each a line that starts with a small letter and calls the one sextant in the ship "a sextant". The same for the almanac, the pencil case, the key and the lantern.
- Final form: e024-chronometer.story:581
```chord
create the sextant
  a thing, singular, instrument with measures angles, needed-whole, kept
```
- Cost: six clumsy lines in the winning play
- Changed the puzzle: no

### F46 — You have felt it, or you have not
- Kind: said-awkwardly
- Topic: behavior/topic-tables
- Construct: two topic lines on another thing's states
- Found by: reader
- Known: K16
- First attempt: from the compile log
```chord
    phrase tama-put-your-hand when the deck planks is untried
    phrase tama-teaches when the deck planks is felt
```
- Final form: e024-chronometer.story:902
```chord
    phrase tama-put-your-hand when the deck planks is untried
    phrase tama-teaches when the deck planks is not untried
```

### F47 — He asks for a pledge only when he will lend
- Kind: wrong-silently
- Topic: characters-and-conversation/exchanges
- Construct: then asks on a condition
- Found by: reader
- Known: K24
- First attempt: the line the intent suggests
```chord
    then asks the-pledge when Bligh-Cole is settled and Bligh-Cole has the silver watch
```
- Final form: e024-chronometer.story:962
```chord
    then asks the-pledge
```

### F48 — "That is mine. Leave it be."
- Kind: platform-defect
- Topic: behavior/refusals
- Construct: refuse on taking, passed by another verb
- Found by: reader
- Known: K20
- First attempt: the finished lines; in a scratch copy SHOW PEDOMETER TO HALLORAN takes it from under his eyes before he has told you
```chord
  on the player taking
    refuse when Halloran is not told: halloran-keeps-it
```
- Final form: e024-chronometer.story:491
```chord
  on the player taking
    refuse when Halloran is not told: halloran-keeps-it
```

### F49 — A surgeon who must have a mood
- Kind: diagnostic-misled
- Topic: characters-and-conversation/mood
- Construct: exchange on a person with no character line
- Found by: reader
- Known: K39
- First attempt: the line the intent suggests; in a scratch copy it compiles and the story will not load
```chord
  states: queasy, settled
```
- Final form: e024-chronometer.story:925
```chord
  mood resigned
  states: queasy, settled
```
