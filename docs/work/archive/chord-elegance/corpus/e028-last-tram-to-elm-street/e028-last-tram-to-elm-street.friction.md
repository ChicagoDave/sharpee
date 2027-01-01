# Friction log: The Last Tram to Elm Street

### F1 — A story told in the third person
- Kind: cannot-be-said
- Topic: world/the-story-header
- Construct: narrative person
- Found by: writer
- Wanted: The whole story, the platform's own lines included, is told about Harrow in the third person.
- First attempt:
```chord
story
  told in the third person as Harrow
```
- What happened: Known and set aside, so not compiled. The lines that jar most are "You take the mantel clock from the bench.", "You board the number four." and "You show the transfer to Inspector Crabbe.", each beside a sentence about Harrow.
- Final form: e028-last-tram-to-elm-street.story:28
```chord
  prologue:
    October 1953. At midnight the city stops its trams for good.
```
- Cost: every platform line changes the narrator for one sentence
- Changed the puzzle: no

### F2 — A question asked while someone else's talk is still open is lost
- Kind: platform-defect
- Topic: characters-and-conversation/exchanges
- Construct: then asks while another conversation is open
- Found by: writer
- Wanted: Harrow asks Rosalind about the twelve, she asks him something back, and he answers.
- First attempt:
```chord
  about "the twelve":
    phrase rosalind-tests
    then asks which-car
```
- What happened: She printed her question, and on the next turn `say the last car that gets there` gave "No one has asked you anything." It failed when he asked on the first or second turn after arriving, and worked on the fifth. The cause was Inspector Crabbe's goal: `say crabbe-demands to the player` on arrival opened a conversation with Crabbe that was still open. With his goal removed, and nothing else changed, the same command was answered. It also happens with no goal at all: asking Crabbe about the watch three turns after answering Rosalind printed "Can you put it right?" and then "No one has asked you anything." Saying goodbye to Rosalind first, or asking Crabbe a second time, cures it. So a player who moves quickly between two people meets a question that cannot be answered.
- Final form: e028-last-tram-to-elm-street.story:571
```chord
define topics for Rosalind
  about "the twelve", "the number twelve", "the last tram", "elm street":
    phrase rosalind-tests when not Rosalind feels likes Emil Harrow
    phrase rosalind-tells when Rosalind feels likes Emil Harrow
    then asks which-car
```
- Cost: Crabbe's demand had to stop being speech (see the next entry), and the play script waits one turn before asking Crabbe
- Changed the puzzle: no

### F3 — Crabbe demands the ticket, and goes on demanding it
- Kind: said-awkwardly
- Topic: characters-and-conversation/goals
- Construct: goal that repeats until satisfied
- Found by: writer
- Wanted: Crabbe comes up and demands the ticket unasked, and keeps asking until he has seen it.
- First attempt:
```chord
  goal see-the-ticket, high
    active when Inspector Crabbe is officious and the player is in the Guildhall Square
    say crabbe-demands to the player
    wait for one chance in 3
  end goal
```
- What happened: He said "Ticket," once and never again in the next six turns with the goal still active: a goal runs through once each time its `active when` becomes true, and nothing in the guide says so. `say` also opened the conversation that swallowed Rosalind's question, so it became `act`, which means the platform no longer counts it as Crabbe speaking to anyone.
- Final form: e028-last-tram-to-elm-street.story:613
```chord
  goal see-the-ticket, high
    active when Inspector Crabbe is officious and the player is in Guildhall Square
    act crabbe-demands
  end goal

  on every turn while Inspector Crabbe is officious and the player is in the Guildhall Square and one chance in 4
    phrase crabbe-insists
  end on
```
- Cost: the demand is written twice, once as a goal and once as an every-turn rule with dice, and the condition is copied between them
- Changed the puzzle: no

### F4 — A question asked only when it is wanted
- Kind: wrong-silently
- Topic: characters-and-conversation/exchanges
- Construct: conditional then asks
- Found by: writer
- Wanted: Crabbe asks "Can you put it right?" only when he has been shamed and still holds the watch.
- First attempt:
```chord
    phrase crabbe-ashamed-asks when Inspector Crabbe is ashamed
    then asks can-you-mend-it when Inspector Crabbe is ashamed
```
- What happened: `then asks` takes no `when`: "[parse.then-exchange] Expected an exchange key after `then asks` — a single kebab-case word naming a `define exchange` of the same owner." The message does not say that the `when` is the trouble. I put the line inside `select on Inspector Crabbe's state`, which compiled gate-clean, and the game then said "One of the story's rules failed here: Conversation statement `then-open` outside dialogue dispatch. (line 527)". The initiative page warns about blocks inside an initiative row, but the exchanges page does not warn about topic rows.
- Final form: e028-last-tram-to-elm-street.story:664
```chord
define exchange can-you-mend-it for Inspector Crabbe, passive
  answer "yes", "aye", "i can":
    phrase crabbe-hands-watch when watch-shames-him
    move the pocket watch to the player when watch-shames-him
  answer "no":
    phrase crabbe-sighs
  on silence:
    phrase crabbe-waits when watch-shames-him
end exchange
```
- Cost: the exchange opens every time, asked or not, so it had to be `passive` and every answer repeats the condition the question should have had
- Changed the puzzle: no

### F5 — One when copied down a list of statements
- Kind: wrong-silently
- Topic: behavior/the-when-suffix
- Construct: repeated when on consecutive statements
- Found by: writer
- Wanted: If he is ashamed and has the watch, he hands it over and we are told so.
- First attempt:
```chord
    move the pocket watch to the player when watch-shames-him
    phrase crabbe-hands-watch when watch-shames-him
```
- What happened: The watch moved and the phrase did not print. The game said only: You answer, "yes." The condition includes "Inspector Crabbe has the pocket watch", the first line made that false, and the second line read it again. Swapping the two lines cures it.
- Final form: e028-last-tram-to-elm-street.story:666
```chord
    phrase crabbe-hands-watch when watch-shames-him
    move the pocket watch to the player when watch-shames-him
```
- Cost: the order of two lines matters and the code does not show why; one condition over a group of statements would remove the problem
- Changed the puzzle: no

### F6 — Proving two conditions exclusive
- Kind: diagnostic-misled
- Topic: behavior/conditions
- Construct: phrase-overlap
- Found by: writer
- Wanted: She says one line if the nine is withdrawn and another if it is in service.
- First attempt:
```chord
      phrase oyelaran-nine-in when the number nine is withdrawn
      phrase oyelaran-nine-out when the number nine is in-service
```
- What happened: "[analysis.phrase-overlap] `oyelaran-nine-in` (line 831) and `oyelaran-nine-out` can apply at the same time, but only one of them can be said." They cannot: they are the only two states of one thing. The same error came for `when A and B` beside `when not (A and B)` in Crabbe's topics, and went away when A and B was given a name, though the meaning is the same.
- Final form: e028-last-tram-to-elm-street.story:876
```chord
      phrase oyelaran-nine-in when the number nine is withdrawn
      phrase oyelaran-nine-out
```
- Cost: a condition had to be named only to satisfy the check, and the second state is no longer written down
- Changed the puzzle: no

### F7 — A room whose name has no article
- Kind: diagnostic-misled
- Topic: world/placing-and-wearing
- Construct: in <place> without the
- Found by: writer
- Wanted: The cobbles are in Quay Lane.
- First attempt:
```chord
create the cobbles
  a thing, plural, scenery
  in Quay Lane
```
- What happened: "[analysis.trait-not-declared] Trait `in quay lane` is not declared (`define trait in quay lane`) and is not a v1 adjective." The message suggests declaring a trait and never mentions the article. `east to Quay Lane`, `stops: Guildhall Square` and `is in Guildhall Square` all take the name without it. The same room prints as "The number four arrives at the Guildhall Square."
- Final form: e028-last-tram-to-elm-street.story:148
```chord
create the cobbles
  a thing, plural, scenery
  in the Quay Lane
```
- Cost: every placement in a street says "the Guildhall Square", which nobody in the city would
- Changed the puzzle: no

### F8 — Giving something to a person with a proper name
- Kind: diagnostic-misled
- Topic: behavior/what-a-clause-can-bind
- Construct: proper-named person as the counterpart
- Found by: writer
- Wanted: After the player gives the watch to Inspector Crabbe, he stamps the ticket.
- First attempt:
```chord
  after the player giving Inspector Crabbe
```
- What happened: "[analysis.head-actor] `after the player giving Inspector Crabbe` — `the player giving Inspector` is not the player or a character. [...] e.g. `after the player Crabbe`." The example it offers is not a sentence, and the cure is again the article. In the final form the head reads as if Crabbe were the thing given away.
- Final form: e028-last-tram-to-elm-street.story:648
```chord
  after the player giving the Inspector Crabbe
```
- Cost: the line says the opposite of what it means until you know the rule
- Changed the puzzle: no

### F9 — A line for the people aboard a tram
- Kind: wrong-silently
- Topic: world/vehicles
- Construct: vehicle clause heard from its rooms aboard
- Found by: writer
- Wanted: When the nine stops, the passengers are told that the doors have opened. It is the tram's own behaviour, so it belongs to the tram.
- First attempt:
```chord
create the number nine
  on every turn while the number nine is at the University Gate and the number nine is under way and not halt-over
    stop the number nine
    phrase nine-halts when the player is in the Car of the Nine
  end on
```
- What happened: The tram stopped and the phrase printed nothing for a player aboard, though its own `when` said he was there. A player standing in the street at the University Gate did read it. The same clause in the story header prints in both places. A vehicle with rooms aboard cannot speak to its own passengers.
- Final form: e028-last-tram-to-elm-street.story:10
```chord
  on every turn while the number nine is at the University Gate and the number nine is under way and not halt-over
    stop the number nine
    restart the university-halt
    phrase nine-halts when the player is in the Car of the Nine or the player is in the University Gate
  end on
```
- Cost: the rule about the nine lives in the story header, far from the nine
- Changed the puzzle: no

### F10 — Boarding a tram does not enter its room
- Kind: wrong-silently
- Topic: world/vehicles
- Construct: after entering on a boarded-through room
- Found by: writer
- Wanted: When Harrow steps inside the car, Moss gives him a ticket.
- First attempt:
```chord
create the Car of the Four
  a room
  out to outside

  after the player entering
    first time
      phrase moss-hands-transfer
      move the transfer to the player
  end after
```
- What happened: Nothing. The player boarded, the room was described, no ticket came, and `x ticket` gave "You can't see any such thing." The same clause on the tram works. The clause on the Front Platform, which is walked into, also works, so it is only boarding that does not count as arriving.
- Final form: e028-last-tram-to-elm-street.story:207
```chord
  after the player entering
    first time
      phrase moss-hands-transfer
      move the transfer to the player
  end after
```
- Cost: the clause moved to the vehicle; the silence cost several plays to understand
- Changed the puzzle: no

### F11 — People riding in a carries: in vehicle
- Kind: platform-defect
- Topic: world/vehicles
- Construct: person placed in a carries: in vehicle
- Found by: writer
- Wanted: Moss and Pike ride in the number four, a small open car the player climbs into.
- First attempt:
```chord
create the number four
  a vehicle, singular, tramcar
  carries: in

create Conductor Moss
  a person, proper
  in the number four
```
- What happened: It compiled, and then three derived tests of Moss's topics failed, for example: "the standard action refused first: if.action.asking.too_far", arranged with "player.location = harbour-terminus". The test puts the player beside the tram and not in it. A story with a talking passenger in such a vehicle can never have a green run.
- Final form: e028-last-tram-to-elm-street.story:202
```chord
  aboard: the Car of the Four
  boarded through: the Car of the Four
```
- Cost: each tram became a vehicle with a room aboard, which is more than the number four needed
- Changed the puzzle: no

### F12 — A tram that stands at the stops on its way
- Kind: said-awkwardly
- Topic: world/vehicles
- Construct: dwell at an intermediate stop
- Found by: writer
- Wanted: The nine calls at the University for a few turns and then goes on to Mill Road.
- First attempt:
```chord
  pace: 3 turns
  waits: 3 turns at each stop
```
- What happened: A line vehicle passes its middle stops without stopping: the turn after "The number nine arrives at the University Gate.", `out` gives "The number nine is under way." A player who sees the arrival and types `out` is refused. The vehicles page shows a Midway Halt and does not say this.
- Final form: e028-last-tram-to-elm-street.story:514
```chord
define timer university-halt
  doors-open
  doors-still-open
  bell-rings
end timer

define condition halt-over: university-halt has expired
```
- Cost: a timer with three names that mean nothing, a named condition, two every-turn rules and an expiry clause, and the first turn after arrival still refuses `out`
- Changed the puzzle: no

### F13 — A timetable
- Kind: said-awkwardly
- Topic: flow/sequences
- Construct: recurring departures
- Found by: writer
- Wanted: The four leaves the harbour every sixteen turns until its last run, whether anyone is there or not.
- First attempt:
```chord
  timetable
    leaves the Harbour Terminus at turn 12, and every 16 turns until turn 28
```
- What happened: There is no repeating step, so each departure is written out. The nine needs five identical `start` steps, and which way each one goes is known only by counting. A departure also has no hook: `when the number four becomes under way` belongs to a sequence and fires once, so the bell line is repeated under each start.
- Final form: e028-last-tram-to-elm-street.story:302
```chord
define sequence the four's timetable
  at turn 12
    start the number four
    phrase four-leaves when the player is in the Harbour Terminus
  8 turns later
    start the number four
    phrase four-leaves when the player is in Guildhall Square
  8 turns later
    start the number four
    phrase four-leaves-last when the player is in the Harbour Terminus
  2 turns later
    lose left-at-the-harbour when the player is in the Harbour Side
end sequence
```
- Cost: the timetable reads as arithmetic; changing one pace meant working out all the numbers again
- Changed the puzzle: no

### F14 — Trams that wait for one another
- Kind: said-awkwardly
- Topic: world/vehicles
- Construct: hold a vehicle at a stop
- Found by: writer
- Wanted: The dispatcher holds the twelve at Mill Road.
- First attempt:
```chord
    hold the number twelve at the Mill Road
```
- What happened: There is no such statement, and no way to say "start it as far as Mill Road". A rule has to catch the tram each turn as it passes. A `drive: control` line cannot be sent to a stop, though a flight can be sent to a destination.
- Final form: e028-last-tram-to-elm-street.story:955
```chord
  on every turn while the number twelve is at the Mill Road and the number twelve is called
    stop the number twelve when the number twelve is under way
  end on
```
- Cost: a state (`called`) and an every-turn rule in place of one statement
- Changed the puzzle: no

### F15 — Someone who is only a voice on the telephone
- Kind: said-awkwardly
- Topic: world/people
- Construct: remote voice
- Found by: writer
- Wanted: Oyelaran is on the other end of the telephone at Mill Road and is never in the street.
- First attempt:
```chord
create Dispatcher Oyelaran
  a person, proper
  on the telephone
```
- What happened: A person can be spoken to only in the room, and the `ask` command refuses anyone elsewhere. So lifting the receiver carries her bodily to Mill Road, hanging up carries her back, and a rule returns her if Harrow walks away. She needed a Control Room to stand in that nobody can enter.
- Final form: e028-last-tram-to-elm-street.story:912
```chord
define action telephoning
  grammar
    use [the] telephone or phone
    lift [the] telephone or phone or receiver
    telephone or phone or ring or call [the] dispatcher or oyelaran
  the player must be in the Mill Road: no-telephone-here
  move Dispatcher Oyelaran to the Mill Road
  change the telephone to connected
  phrase line-opens
```
- Cost: an unreachable room, two states, two `move` lines, a guard on every turn, and `scenery` on a person
- Changed the puzzle: no

### F16 — Unlisted people are listed
- Kind: wrong-silently
- Topic: world/kinds-traits-and-settings
- Construct: unlisted on a person
- Found by: writer
- Wanted: Ilse is described in the room's own text and should not be named again under it.
- First attempt:
```chord
create Ilse
  a person, proper, unlisted
```
- What happened: It compiled, and the room still said "You can see Ilse here." Oyelaran did the same: "You can see Dispatcher Oyelaran here." `scenery` on the person does keep them out of the list.
- Final form: e028-last-tram-to-elm-street.story:1101
```chord
create Ilse
  a person, proper, scenery
```
- Cost: Ilse is scenery, which is an unkind thing to write about her
- Changed the puzzle: no

### F17 — A mood that does not stay changed
- Kind: wrong-silently
- Topic: characters-and-conversation/mood
- Construct: change mood then read it later
- Found by: writer
- Wanted: Asking Moss about the old days cheers him up, and he greets Harrow brightly afterwards.
- First attempt:
```chord
  on return:
    phrase moss-again when Conductor Moss is sad
    phrase moss-again-bright when Conductor Moss is cheerful
```
- What happened: `change mood to cheerful` ran, and his cheerful gesture printed on that turn. Four turns later `talk to moss` gave "Conductor Moss doesn't respond.": he was neither sad nor cheerful, so no row applied. With the first line unconditional, or with `not Conductor Moss is sad`, he answers. The mood page does not say that a mood fades, or what it fades to.
- Final form: e028-last-tram-to-elm-street.story:282
```chord
  on return:
    phrase moss-again when Conductor Moss is sad
    phrase moss-again-bright when not Conductor Moss is sad
```
- Cost: a mood cannot be named with confidence after it is set; only the one it is not
- Changed the puzzle: no

### F18 — Talking to someone who has just spoken
- Kind: platform-defect
- Topic: characters-and-conversation/greetings
- Construct: talk to during an open conversation
- Found by: writer
- Wanted: Moss says something, Harrow says "talk to moss", and he answers.
- First attempt:
```chord
  asked again:
    phrase moss-again
```
- What happened: On the Rear Platform Moss said "You'd think they'd let a man keep the bell," and `talk to moss` two turns later gave "Conductor Moss doesn't respond." While a conversation is open none of `on return`, `on return, again so soon` and `asked again` answered, and the platform's line says the reverse of what the player has just seen.
- Final form: e028-last-tram-to-elm-street.story:285
```chord
  on return, again so soon:
    phrase moss-again when
```
- Cost: none in the code; a talkative man looks mute
- Changed the puzzle: no

### F19 — Moss breaks off to call a stop
- Kind: said-awkwardly
- Topic: characters-and-conversation/interruptions
- Construct: a person interrupting himself
- Found by: writer
- Wanted: Moss breaks off his own talk to call the stop, then picks up where he left off.
- First attempt:
```chord
create Conductor Moss
  interrupts Conductor Moss while the number four is at the Guildhall Square:
    phrase moss-calls-the-stop
```
- What happened: The grammar says an `interrupts` line may not name its own block's person, so I did not compile it. I gave the calling to a driver, Pike, who shouts over Moss. That then worked as the page says: Moss's held line came out on the next turn.
- Final form: e028-last-tram-to-elm-street.story:258
```chord
  interrupts Conductor Moss:
    phrase pike-cuts-in
```
- Cost: one more person in the story than I meant to have
- Changed the puzzle: no

### F20 — A goal finished somewhere else
- Kind: wrong-silently
- Topic: characters-and-conversation/goals
- Construct: active when after a goal has begun
- Found by: writer
- Wanted: Moss thinks aloud while the four is moving and Harrow is aboard, and not otherwise.
- First attempt:
```chord
  goal think-aloud, medium
    active when the number four is under way and the player is in the Car of the Four
    say moss-thinks-aloud to the player
    say moss-thinks-on to the player
  end goal
```
- What happened: He said the first line on the four, standing at a stop with the tram no longer under way. He said the second much later, on the Rear Platform of the twelve. `active when` decides when a goal starts, and does not stop one that has begun, which "gates the goal" does not say. I left it, because the line suits the place.
- Final form: e028-last-tram-to-elm-street.story:247
```chord
  goal think-aloud, medium
    active when the number four is under way and the player is in the Car of the Four
    say moss-thinks-aloud to the player
    say moss-thinks-on to the player
  end goal
```
- Cost: none, by luck
- Changed the puzzle: no

### F21 — A man who never takes a gift
- Kind: cannot-be-said
- Topic: characters-and-conversation/principles
- Construct: a principle outside the seven
- Found by: writer
- Wanted: Crabbe never takes a gift and never lets a wrong ticket ride. These are what he is.
- First attempt:
```chord
  never takes a gift
  never lets a wrong ticket ride
```
- What happened: The principles page fixes seven categories and neither rule is one of them, so I did not compile it. `never lies` and `never breaks a promise` are true of him, but no act in the story touches them, and nothing he does reads them. His real rules are a refusal on one coin and a trait on a tram.
- Final form: e028-last-tram-to-elm-street.story:622
```chord
  on the player giving the half-crown
    refuse crabbe-no-gifts
  end on
```
- Cost: his character is stated in two lines that do nothing and enacted in two places that do not name it
- Changed the puzzle: no

### F22 — Both sides of the case weigh the same
- Kind: said-awkwardly
- Topic: world/kinds-traits-and-settings
- Construct: weight
- Found by: writer
- Wanted: The case hangs level when what is in one side weighs the same as what is in the other.
- First attempt:
```chord
define condition case-level: the left side's weight is the right side's weight
```
- What happened: Things have no weight and cannot carry a number that conditions can add up or compare with another. So each arrangement is listed by name. A fourth heavy thing would mean editing every condition, and the tool roll has to be left out on purpose because it is too light.
- Final form: e028-last-tram-to-elm-street.story:692
```chord
define condition case-light: the mantel clock is in the carrying case and not the bag of sand is in the carrying case and not the flat iron is in the carrying case
define condition case-heavy: the mantel clock is in the carrying case and the flat iron is in the carrying case
define condition case-level: the mantel clock is in the carrying case and the bag of sand is in the carrying case
```
- Cost: three long conditions in place of one, and the balance is a list of answers
- Changed the puzzle: no

### F23 — Two reasons not to go the same way
- Kind: two-ways
- Topic: world/exits-and-blocked-exits
- Construct: several blocked lines on one direction
- Found by: writer
- Wanted: Going forward fails in one way with the clock in his arms and in another with the case hung crooked.
- First attempt:
```chord
  on the player going east
    refuse when the player has the mantel clock: shouldered-back
    refuse when not case-level: case-swings
  end on
```
- What happened: The clause form was refused: "[analysis.head-actor] `on the player going east` — `the player going` is not the player or a character. [...] e.g. `on the player east`." Three `blocked` lines on one direction compiled and the first that held was used. The exits page shows only one line for a direction and does not say that several are allowed, or that their order counts.
- Final form: e028-last-tram-to-elm-street.story:1013
```chord
  east is blocked while the player has the mantel clock: shouldered-back
  east is blocked while the carrying case is not in the strap rail: not-without-the-clock
  east is blocked while not case-level: case-swings
```
- Cost: the order of the three lines matters, and they lie on top of one another
- Changed the puzzle: no

### F24 — Bells the whole city hears
- Kind: said-awkwardly
- Topic: world/sound-music-and-images
- Construct: sound heard across a whole map
- Found by: writer
- Wanted: St Anne's rings the quarter and it is heard in every street and every tram, faintly when far off.
- First attempt:
```chord
define sound quarter-bell
  heard: St Anne's rings, right overhead.
  heard from afar: St Anne's rings the quarter.
end sound
```
- What happened: The sound page says a played sound carries one or two exits, and only through exits marked `audible`. The city is in four parts that no exit joins, and an exit `to outside` cannot be `audible`. So a bell cannot be a sound here, and I did not compile it.
- Final form: e028-last-tram-to-elm-street.story:984
```chord
define sequence the bells of St Anne's
  at turn 30
    phrase bells-eleven
```
- Cost: the bells are lines of text in a sequence; nobody in the story can hear them
- Changed the puzzle: no

### F25 — Supporters in the derived tests
- Kind: platform-defect
- Topic: tooling/sharpee-test
- Construct: derived test of putting on a supporter
- Found by: writer
- Wanted: When the clock is put on the mantelpiece, the mantelpiece starts the ending.
- First attempt:
```chord
create the mantelpiece
  a supporter, singular, scenery
  in the Front Room

  after the player putting the mantel clock
    start the midnight
    phrase clock-home
  end after
```
- What happened: The derived test typed "put mantel clock in mantelpiece" and failed: "the standard action refused first: if.action.inserting.not_container". The clause is legal and the test wrote the wrong preposition for a supporter. With the clause on the clock the test passes.
- Final form: e028-last-tram-to-elm-street.story:110
```chord
  after the player putting the mantelpiece
    start the midnight
    phrase clock-home
  end after
```
- Cost: the clause had to move to the other noun to get a green run
- Changed the puzzle: no

### F26 — A derived test that cannot be arranged
- Kind: said-awkwardly
- Topic: vocabulary/define-action
- Construct: must be reachable against a thing someone carries
- Found by: writer
- Wanted: Mending needs the thing in hand, and if Crabbe is holding it Harrow is told so.
- First attempt:
```chord
  the target must be held
  the player must have the tool roll: no-tools
```
- What happened: With `held`, and again with `reachable`, the derived tests failed with "parse failure: Parse failed: SCOPE_VIOLATION", because the watch starts in Crabbe's hands. `visible` passes, and then the trait has to ask again whether the player has it.
- Final form: e028-last-tram-to-elm-street.story:674
```chord
define action mending
  grammar
    mend or repair or fix or regulate the target
  the target must be visible
  the player must have the tool roll: no-tools
  otherwise refuse not-broken
```
- Cost: the requirement that belongs to the verb moved into the trait
- Changed the puzzle: no

### F27 — Two traits with a say about boarding
- Kind: read-well
- Topic: vocabulary/define-trait
- Construct: two traits on one verb
- Final form: e028-last-tram-to-elm-street.story:42
```chord
define trait tramcar
  on the player entering
    the player must have the clock: not-without-the-clock
    the player must have the tool roll: not-without-the-tools
  end on
end trait
```

### F28 — Wilf wakes at the bell
- Kind: read-well
- Topic: world/sound-music-and-images
- Construct: listener and after hearing
- Final form: e028-last-tram-to-elm-street.story:718
```chord
  after hearing the car-bell
    phrase wilf-wakes when Wilf is asleep
    change Wilf to awake when Wilf is asleep
  end after
```

### F29 — A story told in pieces
- Kind: read-well
- Topic: characters-and-conversation/continuation-prompts
- Construct: thread beats and go on
- Final form: e028-last-tram-to-elm-street.story:736
```chord
define conversation the-bricks for Wilf, passive
  about "the bridge", "the bricks", "his story"
  opens when Wilf is not asleep
  beat:
    phrase wilf-bricks-one
  beat:
    phrase wilf-bricks-two
  beat:
    phrase wilf-bricks-three
  conclusion:
    move the spirit level to the player
    phrase wilf-gives-level
end conversation
```

### F30 — The crossing of the bridge
- Kind: read-well
- Topic: flow/sequences
- Construct: when a thing becomes a state
- Final form: e028-last-tram-to-elm-street.story:973
```chord
define sequence the crossing
  when the number twelve becomes crossing
    phrase crossing-ramp
  1 turns later
    phrase crossing-middle
  1 turns later
    phrase crossing-far-bank
end sequence
```

### F31 — The last two minutes before midnight
- Kind: read-well
- Topic: flow/timers
- Construct: named turns with text
- Final form: e028-last-tram-to-elm-street.story:1116
```chord
define timer midnight
  waiting-for-it
    The clock ticks. The fire settles. Far off, on Orchard Road, a tram bell rings.
  passing
    The last tram goes by. The window hums, the cups hum on the dresser, a line of yellow lights slides across the ceiling, and then there is only the street.
end timer
```

### F32 — Harrow knows what Moss wants
- Kind: read-well
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: make know and when knows
- Final form: e028-last-tram-to-elm-street.story:273
```chord
    make Harrow know the-elm-street-wish, told
```

### F33 — What the city sounds like
- Kind: read-well
- Topic: world/regions
- Construct: region daemon
- Final form: e028-last-tram-to-elm-street.story:66
```chord
create the Harbour Side
  a region

  on every turn while one chance in 9
    phrase harbour-air
  end on
```

### F34 — A tram that has left is still at the stop
- Kind: platform-defect
- Topic: world/vehicles
- Construct: departure of a line vehicle
- Found by: reader
- Wanted: The four rings its bell and goes. If Harrow is not aboard by then, he has missed it.
- First attempt:
```chord
  four-leaves:
    The number four rings twice and grinds away from the stop.
```
- What happened: (First attempt: from the compile log, rewritten at compile 10.) `start` puts the tram under way, but it stays in the room until the turn it arrives at the next stop. "The number four pulls away." is printed two turns after the bell for `pace: 3 turns`, and that is the turn it reaches the Square. Between the two, the street still lists "a number four". Scratch copy: boarding two turns after the bell worked, and the same turn printed "The number four arrives at the Guildhall Square.", so the ride took no time. A passenger aboard is never told that the tram has set off: on the winning line the nine rings its bell and the next thing said is that it has arrived. The vehicles page does not say when a vehicle leaves its stop.
- Final form: e028-last-tram-to-elm-street.story:1332
```chord
  four-leaves:
    The number four rings its bell twice. It is about to go.
```
- Cost: the author's line was weakened to fit the delay, and the number twelve needs its own refusal, `going-too-fast`, to stop Harrow boarding a tram that is moving
- Changed the puzzle: no

### F35 — The number four, not a number four
- Kind: cannot-be-said
- Topic: world/people
- Construct: a unique thing listed with "the"
- Found by: reader
- Wanted: The room lists "the number four", because there is only one.
- First attempt:
```chord
create the number four
  a vehicle, singular, tramcar
```
- What happened: (First attempt: the line the intent suggests.) "You can see a number nine, Rosalind, Inspector Crabbe, and a number four here." The Square's own text has just said "The number nine leaves from here." The people page says the article on the create line is never read. Scratch copy: with `proper` added it prints "You can see number nine, Rosalind, Inspector Crabbe, and number four here." and "You board number four." There is `a` or nothing, and no word that asks for `the`.
- Final form: e028-last-tram-to-elm-street.story:194
```chord
create the number four aka four, tram, car
  a vehicle, singular, tramcar
```
- Cost: all three trams are listed wrongly wherever they stand
- Changed the puzzle: no

### F36 — Vehicle messages take no notice of proper
- Kind: platform-defect
- Topic: world/vehicles
- Construct: proper on a stop
- Found by: reader
- Wanted: "The number four arrives at Guildhall Square."
- First attempt:
```chord
create Guildhall Square
  a room, proper
```
- What happened: (First attempt: the line the intent suggests; not in the compile log.) The game prints "The number four arrives at the Guildhall Square.", and the same for "the Mill Road" and "the Orchard Road". Scratch copy: `proper` on the five stops and the three trams compiled, and every arrival line came out unchanged. The same word on the trams did change the room listings. This is separate from the article that `in the Guildhall Square` needs in the source.
- Final form: e028-last-tram-to-elm-street.story:325
```chord
create Guildhall Square
  a room
```
- Cost: a wrong street name at every arrival
- Changed the puzzle: no

### F37 — Rosalind waits for an answer
- Kind: wrong-silently
- Topic: characters-and-conversation/exchanges
- Construct: on silence in an exchange
- Found by: reader
- Wanted: She waits for an answer, and the player sees her waiting.
- First attempt:
```chord
  on silence:
    phrase rosalind-waits when not Rosalind feels likes Emil Harrow
```
- What happened: (First attempt: as it stands in the story.) Nothing. Two turns of `z` after her question print only "Time passes...", and "Rosalind waits, pencil up." appears nowhere in the played output. Nor does Crabbe's `crabbe-waits`. The exchanges page says the row "fires when they say nothing at all". Scratch copies: six turns without an answer, the phrase with no `when`, Crabbe's goal removed, and the exchange made `passive` or `blocking` all print nothing. `say nothing` gives the platform's "Rosalind waits for an answer to the question." The same phrase under `on silence:` in a `define initiative for Rosalind` block does print, on the second turn. The exchanges page does not send the reader there.
- Final form: e028-last-tram-to-elm-street.story:596
```chord
  on silence:
    phrase rosalind-waits when not Rosalind feels likes Emil Harrow
```
- Cost: two written lines that no player will read
- Changed the puzzle: no

### F38 — Wilf waits to be told to go on
- Kind: cannot-be-said
- Topic: characters-and-conversation/conversation-threads
- Construct: a thread that advances only when prompted
- Found by: reader
- Wanted: He tells it in three pieces, and after each he waits to be told to go on.
- First attempt:
```chord
define conversation the-bricks for Wilf, passive
  waits for the player to go on
```
- What happened: (First attempt: the line the intent suggests.) The threads page says a thread advances on the character's own turns, and gives no way to stop it. `passive` does not. When Harrow hands over the coffee, Wilf begins "You know the bridge?" with nobody asking. On the `university` branch, two turns of `z` bring out the next two pieces. Scratch copy: `x wilf`, `x seats` and `x cord` were enough to finish the story and win the spirit level. A beat can wait for a condition, but no condition says that the player has asked for more.
- Final form: e028-last-tram-to-elm-street.story:736
```chord
define conversation the-bricks for Wilf, passive
  about "the bridge", "the bricks", "his story"
  opens when Wilf is not asleep
```
- Cost: the exchange between the two men became a recitation; the level comes to anyone who sits still
- Changed the puzzle: no

### F39 — Wilf talks on after goodbye
- Kind: platform-defect
- Topic: characters-and-conversation/conversation-threads
- Construct: goodbye during a thread
- Found by: reader
- Wanted: When Harrow says goodbye, Wilf stops, and picks the story up another time.
- First attempt:
```chord
define conversation the-bricks for Wilf, passive
```
- What happened: (First attempt: as it stands in the story.) On the `wilf again` branch, `say goodbye to wilf` prints "You say goodbye to Wilf." and then, in the same turn, "Wilf feels about in the inner overcoat. "Here. I've nothing left to lay," he says, and gives Harrow a spirit level." Scratch copy: a goodbye earlier in the story brings out the next piece in the same turn, and `z` brings out the one after. The threads page says a passive thread "parks politely and waits", and the greetings page says goodbye closes the conversation.
- Final form: e028-last-tram-to-elm-street.story:736
```chord
define conversation the-bricks for Wilf, passive
```
- Cost: none in the code; the player cannot end the talk
- Changed the puzzle: no

### F40 — A gesture before the words it goes with
- Kind: wrong-silently
- Topic: characters-and-conversation/manner
- Construct: where a manner beat is printed
- Found by: reader
- Wanted: Moss speaks, and looks at the bell cord while he says it.
- First attempt:
```chord
    beat "He looks at the bell cord while he says it."
```
- What happened: (First attempt: as it stands in the story.) The beat is printed first, as its own paragraph: "He looks at the bell cord while he says it." and then ""Evening," says Moss." The "he" and the "it" have nothing to refer to. On the telephone, "The line hums, and for once nobody rings on it." comes before "Harrow tells her." The manner page says a beat is printed "alongside the reply" and does not say it comes first.
- Final form: e028-last-tram-to-elm-street.story:292
```chord
    beat "He looks at the bell cord while he says it."
    beat "He straightens a strap that was straight."
```
- Cost: every beat has to be written to stand before a line the author cannot see from there
- Changed the puzzle: no

### F41 — Taken twice in one command
- Kind: platform-defect
- Topic: world/placing-and-wearing
- Construct: implicit take reported twice
- Found by: reader
- Wanted: Harrow takes the clock out of the case and shows it to Crabbe.
- First attempt:
```
> show clock to crabbe
```
- What happened: (First attempt: from the play script.) "(first taking the mantel clock)", then "You take the mantel clock from the carrying case.", then "You show the mantel clock to Inspector Crabbe.", and only then what Crabbe does. The first two say the same thing. `put clock on mantelpiece`, the last act of the story, does it too.
- Final form: e028-last-tram-to-elm-street.story:632
```chord
  after the player showing the mantel clock
    phrase crabbe-ashamed when the pocket watch is slow
    change Inspector Crabbe to ashamed when the pocket watch is slow
  end after
```
- Cost: three platform lines stand in front of two of the best moments in the story
- Changed the puzzle: no

### F42 — The tram pulls away after the story is over
- Kind: platform-defect
- Topic: flow/endings
- Construct: output after an ending in the same turn
- Found by: reader
- Wanted: The story ends on the sentence that ends it.
- First attempt:
```chord
  2 turns later
    lose left-at-the-harbour when the player is in the Harbour Side
```
- What happened: (First attempt: as it stands in the story.) "Ilse has been awake all night." is followed by "The number four pulls away." The losing end at Mill Road is followed in the same way by "The number twelve pulls away." The vehicle takes its turn after the ending has been given.
- Final form: e028-last-tram-to-elm-street.story:312
```chord
  2 turns later
    lose left-at-the-harbour when the player is in the Harbour Side
```
- Cost: two of the four losing ends close on a platform line
- Changed the puzzle: no

### F43 — A trait whose carrier is a vehicle
- Kind: diagnostic-misled
- Topic: vocabulary/define-trait
- Construct: it is under way in a trait
- Found by: reader
- Wanted: The twelve cannot be boarded while it is moving.
- First attempt:
```chord
define trait last-car
  on the player entering
    refuse when it is shedded and it is at the Car Barn: barn-dark
    refuse when it is under way: going-too-fast
  end on
end trait
```
- What happened: (First attempt: from the compile log, compile 7.) "[analysis.not-a-vehicle] `is under way` reads a vehicle — name one as the subject." The only thing that carries the trait is a vehicle, and `it is shedded` on the same line is accepted. So the trait names its one carrier and can serve no other. The trait was not needed: scratch copy, the same two `refuse` lines written as `on the player entering` on the number twelve gave the same output on every turn, and `tramcar` still refused Harrow without his tool roll. The primer's section 9 says the opposite, that a thing's own clause silences its trait's, which is a good reason to write a trait here.
- Final form: e028-last-tram-to-elm-street.story:959
```chord
define trait last-car
  on the player entering
    refuse when it is shedded and the number twelve is at the Car Barn: barn-dark
    refuse when the number twelve is under way: going-too-fast
  end on
end trait
```
- Cost: a trait for one thing, which calls that thing `it` and `the number twelve` in one sentence
- Changed the puzzle: no

### F44 — Half of the city
- Kind: said-awkwardly
- Topic: world/regions
- Construct: a region inside a region
- Found by: reader
- Wanted: Zone two is one place with one sound, and Harrow can be stranded on the near side of it.
- First attempt:
```chord
create the Mill Quarter
  a region
  in the City
```
- What happened: (First attempt: the line the intent suggests.) The regions page says that a room is in at most one region and that regions do not nest. So zone two is two regions, and the second repeats the first one's every-turn clause.
- Final form: e028-last-tram-to-elm-street.story:753
```chord
create the Mill Quarter
  a region

  on every turn while one chance in 9
    phrase city-air
  end on
```
- Cost: one clause copied, and no name in the story for the whole of zone two
- Changed the puzzle: no

### F45 — Crabbe is not satisfied
- Kind: said-awkwardly
- Topic: world/states
- Construct: a state that is the lack of another
- Found by: reader
- Wanted: Crabbe goes on asking until he is satisfied.
- First attempt:
```chord
  states: unsatisfied, satisfied, ashamed
```
- What happened: (First attempt: from the compile log, compile 4.) "[analysis.negated-state] `unsatisfied` names the absence of `satisfied`, not a condition of inspector crabbe. Name what it IS when not satisfied". The message is clear. The word it led to, `officious`, is what Crabbe is all night, before and after he has seen the ticket.
- Final form: e028-last-tram-to-elm-street.story:604
```chord
  states: officious, satisfied, ashamed
```
- Cost: `while Inspector Crabbe is officious` has to be read as "while he has not seen the ticket"
- Changed the puzzle: no

### F46 — A dispatcher who clears the lines
- Kind: said-awkwardly
- Topic: characters-and-conversation/goals
- Construct: a goal that changes the world
- Found by: reader
- Wanted: She works all night towards having every car home, and closes the lines in order.
- First attempt:
```chord
  goal clear-the-lines, medium
    close the number four
    close the number nine
    close the number twelve
```
- What happened: (First attempt: the line the intent suggests.) The goals page gives steps for walking, carrying, speaking and doing an action. None changes a state or starts a vehicle directly; she would need a made-up action for it. So her goal of that name waits for the telephone and says one line, once. The lines close in three sequences that never mention her, and `withdrawn` is set by the nine's timetable. She reports work that she does not do.
- Final form: e028-last-tram-to-elm-street.story:873
```chord
  goal clear-the-lines, medium
    wait for the telephone is connected
    say to the player:
      phrase oyelaran-nine-in when the number nine is withdrawn
      phrase oyelaran-nine-out
  end goal
```
- Cost: what she wants is a name on a goal and nothing more
- Changed the puzzle: no

### F47 — The stamped ticket still says zone one in the test report
- Kind: platform-defect
- Topic: tooling/sharpee-test
- Construct: phrase detail on a branch card
- Found by: reader
- Wanted: After the stamp, `x ticket` on any branch shows ZONE THREE.
- First attempt:
```
branch look at the ticket
  > x ticket
end branch
```
- What happened: (First attempt: scratch copy, added after the stamping card.) The branch printed "It is printed ZONE ONE, HARBOUR ONLY." On the unbranched line the same command printed "ZONE ONE is struck out. Over it, in violet ink: ZONE THREE. CRABBE.", and `./sharpee play` was right as well. The mended watch and the wakened Wilf went wrong in the same way. The cause is a branch that forks from the opening card, here `without the clock`: with that branch removed the later branch was right, and with any one of the other earlier branches kept in its place it was right too. A story of one room, one token with two states and a branch off the opening shows the same fault. The state itself has changed; only the `phrase detail` line is stale.
- Final form: e028-last-tram-to-elm-street.story:234
```chord
  phrase detail while the transfer is zone-three:
    ZONE ONE is struck out. Over it, in violet ink: ZONE THREE. CRABBE.
```
- Cost: a branch card cannot be trusted for anything a `phrase detail` prints
- Changed the puzzle: no

## Where the finished story and the intent file have drifted apart

- Each tram has its own room aboard. The intent counted only the twelve as rooms (see the entry on `carries: in`).
- The driver, Pike, is not in the intent. He is there because Moss cannot interrupt himself.
- The intent has three zones. The finished story splits zone two at Mill Road, because being left behind by the last nine is a question about which side of it he is on.
- Wilf goes on with his story by himself after a turn. The intent said he waits to be told. A thread always advances on its owner's own turns, and only `go on` was meant to move it.
- Rosalind's liking is a feeling, and reads as `Rosalind feels likes Emil Harrow`.
- A Control Room exists that no player can reach.
