# Friction log: The Forty-One

F1 to F18 have the first attempts written before they were compiled. The rest were met on the way.

### F1 — Everybody waiting at a stop gets on when the doors open
- Kind: read-well
- Topic: vocabulary/define-trait
- Construct: on every turn in a trait, with a per-person phrase
- Final form: e029-bus-driver-strike.story:40
```chord
  on every turn while it is waiting and the player is in the bus and the doors is open and the bus is in its location
    change it to aboard
    move it to the bus
    raise the waybill's tickets by 1
    raise the fare tin's takings by 5 when it is not Kit
    phrase gets-on
  end on
```

### F2 — The bell reacts when the bus moves
- Kind: wrong-silently
- Topic: world/vehicles
- Construct: when the bus moves
- Found by: writer
- Wanted: When the bus pulls away with the bell still ringing, everybody aboard complains.
- First attempt:
```chord
  when the bus moves
    phrase whole-bus-complains when the bell is ringing
  end when
```
- What happened: It compiled and never ran, in the bell's block or in the bus's own. In a scratch story an unconditional `phrase` under `when the bus moves` printed nothing on any drive. The smallest change that works is `after going` in the driver's block. The primer says `when <person> moves` fires and that it did not for a thing the player carries; it says nothing of a vehicle, and the compiler accepts the head.
- Final form: e029-bus-driver-strike.story:863
```chord
  after going while Frankie is in the bus
    change the bell to missed when the bell is ringing
  end after
```
- Cost: a third state on the bell (`missed`), a clause on the driver to set it, and a trait to clear it
- Changed the puzzle: no

### F3 — Stan is a voice on the radio, and he cuts across Mrs Abara
- Kind: said-awkwardly
- Topic: characters-and-conversation/interruptions
- Construct: a character heard over a radio
- Found by: writer
- Wanted: Stan sits in the office and his voice interrupts people on the bus.
- First attempt:
```chord
create Stan
  a person, proper
  in the Paying-In Office
  interrupts Mrs Abara:
    phrase radio-cuts-in

  goal report-the-main, critical
    active when the bus is in Wharf Road
    say stan-main-burst to the player
  end goal
```
- What happened: Compiled in a scratch story, and Stan never spoke: the only line was `"My husband hated this hill," says Mrs Abara.` The guide does say both people must be in the same room. So the radio itself had to be a person, `aka stan`, beside the real Stan in the office. With that the interruption works very well: `The radio barks, and Mrs Abara stops with her mouth open.`, then Stan, then next turn `"I was saying," says Mrs Abara.` Two people now stand for one man. The intent also has Stan turn formal when the bus is off its route without leave; the bus can never get there, so that was dropped, and he has a manner before leave is given and another after.
- Final form: e029-bus-driver-strike.story:562
```chord
create the radio aka set, handset, radio set, stan, control
  a person
  pronouns he
  in the bus
  mood calm
  interrupts Mrs Abara:
    phrase radio-cuts-in

  A grey box with a handset on a curly wire. Stan is at the other end of
  it.

  on every turn while routine and the bus is in Wharf Road
    change the story to warned
  end on

  goal report-the-main, critical
```
- Cost: a second person for the same man, with his own topic table
- Changed the puzzle: no

### F4 — Mr Ollerton will not speak while Colin is in his seat
- Kind: said-awkwardly
- Topic: behavior/topic-tables
- Construct: on the player asking with refuse
- Found by: writer
- Known: K23
- First attempt:
```chord
  on the player asking while Colin is in the front seat
    refuse ollerton-says-nothing
  end on
```
- Final form: e029-bus-driver-strike.story:659
```chord
    refuse when the front seat is taken: ollerton-says-nothing
```

### F5 — Tell Colin to sit in the back seat
- Kind: diagnostic-misled
- Topic: vocabulary/define-action
- Construct: a story action with two nouns, and a clause naming the second
- Found by: writer
- Wanted: Say who and say where, and let Colin answer for each seat.
- First attempt:
```chord
define action seating
  grammar
    tell the rider to sit in the place

create Colin
  after the player seating the back seat
    move Colin to the back seat
    award seat-put-right
  end after
```
- What happened: `[analysis.head-counterpart-one-noun] `seating` acts on one thing, so this head cannot name `the back seat` as a second.` The action has two slots, and still said so after `the place must be reachable` was added. The message does not say that a story action consults only its first noun. A scratch story shows it: `lash bell to tin` runs the bell's trait, and `lash tin to bell` does not. The response had to go on the seat, which must then be the first noun, and the first grammar line decides that. So the action opens with a line nobody will type, `fill the place with the rider`, only to seat `the place` first.
- Final form: e029-bus-driver-strike.story:1140
```chord
define action seating
  grammar
    fill the place with the rider
    tell the rider to sit in or on the place
    ask the rider to sit in or on the place
    seat the rider in or on the place
  the rider must be reachable
  the place must be reachable
  refuse when the rider is not a newcomer: nobody-moves
```
- Cost: a grammar line that exists to order the nouns, a trait on the seats, and an empty trait `newcomer` on Colin
- Changed the puzzle: no

### F6 — Kit is weighed down by his lie
- Kind: said-awkwardly
- Topic: characters-and-conversation/conscience
- Construct: burdened by
- Found by: writer
- Known: K11
- First attempt:
```chord
  knows the-lie, witnessed, certain
  burdened by the-lie

  beat, when Kit is breaking:
    phrase kit-pays
```
- Final form: e029-bus-driver-strike.story:982
```chord
define conversation the-fare for Kit
  about "fare", "his fare", "ticket", "money", "lie", "purse"
  beat:
    phrase kit-lies
    then asks put-off
  beat, when kit-is-riding:
    phrase kit-shuffles
  conclusion:
    phrase kit-pays
    raise the fare tin's takings by 5
    award kit-paid-up
```

### F7 — When the doors open at the green, Colin goes to the church by himself
- Kind: wrong-silently
- Topic: characters-and-conversation/goals
- Construct: move to from inside a vehicle
- Found by: writer
- Wanted: Colin runs for the church as soon as the doors open.
- First attempt:
```chord
  goal get-married, critical
    active when the bus is in St Barnabas Green and the doors are open
    move to the Church Porch
  end goal
```
- What happened: He sat still for good, and nothing said why: at the depot Stan still said `There's a lad in a suit not got to his wedding`. A `move to` does not know how to leave a vehicle. The smallest change is a step before it, `get off the bus`, and then he walks. The game prints `Colin gets out of the bus.`
- Final form: e029-bus-driver-strike.story:811
```chord
  goal get-married, critical
    active when the bus is in St Barnabas Green and the doors is open
    get off the bus
    act colin-goes-in
    move to the Church Porch
  end goal
```
- Cost: one step, and an `act` line for the running, because a line in the porch is not heard from the bus
- Changed the puzzle: no

### F8 — Stan names whoever has not been asked
- Kind: read-well
- Topic: flow/each-blocks
- Construct: each over an open condition, in a topic row
- Final form: e029-bus-driver-strike.story:894
```chord
    each not-yet-willing
      phrase stan-names-one with who = the match
    end each
    phrase stan-gives-leave when no not-yet-willing
    award everybody-agreed when no not-yet-willing
    change the story to cleared when no not-yet-willing
```

### F9 — Nobody drives with the doors open
- Kind: said-awkwardly
- Topic: world/vehicles
- Construct: on going, and the word out
- Found by: writer
- Wanted: Refuse to drive with the doors open, and let the driver step out.
- First attempt:
```chord
  on going while Frankie is in the bus and the doors are open
    refuse doors-are-open
  end on
```
- What happened: `out` typed in the bus is a direction, so getting off with the doors open answered `You cannot drive with the doors open. Somebody would fall out.` The clause cannot ask which way the player is going. `exit` and `get out` were not caught.
- Final form: e029-bus-driver-strike.story:1118
```chord
extend action exiting
  grammar
    out
    go out
```
- Cost: `out` given to `exiting` for the whole story
- Changed the puzzle: no

### F10 — The road is shut to the bus and not to you
- Kind: read-well
- Topic: world/exits-and-blocked-exits
- Construct: is blocked while the player is in the bus
- Final form: e029-bus-driver-strike.story:247
```chord
  north is blocked while the player is in the bus: dip-is-flooded
```

### F11 — Each person's yes to the detour depends on something different
- Kind: read-well
- Topic: characters-and-conversation/topic-recency
- Construct: was discussed
- Final form: e029-bus-driver-strike.story:1031
```chord
    phrase dunmore-refuses when not wedding was discussed
    phrase dunmore-agrees when wedding was discussed
    change Miss Dunmore to agreed when wedding was discussed
```

### F12 — The tin must hold what the waybill says
- Kind: cannot-be-said
- Topic: behavior/requirements
- Construct: a counter in a must line, and one counter against another
- Found by: writer
- Wanted: Stan accepts the tin when it agrees with the waybill.
- First attempt:
```chord
  the fare tin's takings must be at least the waybill's tickets times 5: tin-is-short
```
- What happened: `[analysis.unknown-entity] No entity named `at least the waybill`.` With a plain number, `must be at least 30`, it is `No entity named `at least`.` So a `must` line cannot hold a counter to a number at all, although `when the takings is at least 30` is a condition, and the message takes the comparison for a name. No form compares two counters, so the story cannot check that the tin agrees with the waybill. It checks for thirty pence, which is right because by then six people must have ridden, or twenty-five if Kit was left on the pavement.
- Final form: e029-bus-driver-strike.story:33
```chord
define condition tin-is-short: the fare tin's takings is less than 25 or (the fare tin's takings is less than 30 and Kit is not waiting)
```
- Cost: the right totals worked out by hand and written into a condition
- Changed the puzzle: the player sees the same puzzle, but the check is on fixed sums

### F13 — Kit asks whether you will put him off
- Kind: read-well
- Topic: characters-and-conversation/exchanges
- Construct: define exchange
- Final form: e029-bus-driver-strike.story:995
```chord
define exchange put-off for Kit
  answer "yes", "yeah", "off", "get off":
    phrase kit-put-off
    change the doors to closed
    change Kit to waiting
    move Kit to the bus's location
    lower the waybill's tickets by 1
  answer "no", "stay", "you can stay", "of course not":
    phrase kit-let-be
end exchange
```

### F14 — Mrs Abara's story comes a piece at a time along the route
- Kind: wrong-silently
- Topic: characters-and-conversation/conversation-threads
- Construct: beat, when, asked about while the gate is shut
- Found by: writer
- Wanted: Asked too early, she says there is more to come.
- First attempt:
```chord
  beat, when the heater is on and the bus is not in the Market Cross:
    phrase abara-two
  beat, when cleared:
    phrase abara-three
```
- What happened: The gates hold and the pieces come at the right places. But each time she is asked while the next gate is shut she says the last piece again word for word, `"He could tell you every person on this bus by their cough," she says.`, four times running in a scratch story. A topic row beside the thread, `I tell it as we go`, does not answer there. The guide says a gate `holds that step until its moment comes`, and does not say that the step before is repeated.
- Final form: e029-bus-driver-strike.story:959
```chord
  beat, when the heater is on and the bus is not in the Market Cross:
    phrase abara-two
  beat, when cleared:
    phrase abara-three
```
- Cost: the repeat is left in
- Changed the puzzle: no

### F15 — Asking a second person about their secret while the first one's story is open
- Kind: wrong-silently
- Topic: characters-and-conversation/conversation-threads
- Construct: two people with a thread each
- Found by: writer
- Wanted: Ask Kit about his fare whoever spoke last.
- First attempt:
```chord
define conversation the-conductor for Mrs Abara
  about "emmanuel"

define conversation the-fare for Kit
  about "fare"
```
- What happened: After `ask abara about emmanuel`, `ask kit about fare` answered `Kit says, "I don't know anything about that."` It went on answering so for several turns after her story had ended. After `say goodbye to abara`, or some turns of waiting, the same words opened his thread. The player is told that Kit knows nothing about the one thing they need from him, with no sign that the time is wrong. Plain topic rows are not affected. The smallest change that helps is a topic row under the same words, which answers only while the thread cannot open.
- Final form: e029-bus-driver-strike.story:977
```chord
  about "fare", "his fare", "ticket", "money", "lie", "purse":
    phrase kit-has-paid when the-fare is concluded
    phrase kit-in-a-minute when the-fare is not concluded
```
- Cost: the same six words written twice for Kit and six for Mrs Abara, and a line telling the player to try again in a minute
- Changed the puzzle: no

### F16 — Mrs Abara warms up, and it shows in how she talks
- Kind: said-awkwardly
- Topic: characters-and-conversation/mood
- Construct: change mood to, with a manner
- Found by: writer
- Known: K2
- First attempt:
```chord
  on every turn while the heater is on, once
    change mood to cheerful
  end on

define manner for Mrs Abara
  when Mrs Abara is cheerful:
```
- Final form: e029-bus-driver-strike.story:1056
```chord
define manner for Mrs Abara
  when the heater is on:
    beat "Her needles go faster."
    beat "She finds the end of her wool."
```

### F17 — Colin frets aloud when nobody is talking
- Kind: read-well
- Topic: characters-and-conversation/initiative
- Construct: on silence
- Final form: e029-bus-driver-strike.story:1070
```chord
define initiative for Colin
  on silence, when Colin is aboard or Colin is agreed:
    phrase colin-fidgets
end initiative
```

### F18 — Kit gets back on a second time, in different words
- Kind: read-well
- Topic: world/per-entity-phrase-overrides
- Construct: a phrase with stopping variants in a person block
- Final form: e029-bus-driver-strike.story:730
```chord
  phrase gets-on, stopping:
    A boy gets on behind the others. You have run off his ticket before he
    starts patting his pockets. "I'm Kit," he says, as if that would do,
    and he is away down to the back seat.
  or
    Kit gets back on, without looking at you, and goes to the back seat. You
    run him off another ticket.

  score kit-paid-up worth 1
```

### F19 — The doors are open
- Kind: said-awkwardly
- Topic: behavior/conditions
- Construct: a plural thing in a condition
- Found by: writer
- Wanted: Say it as English says it.
- First attempt:
```chord
  on every turn while it is waiting and the doors are open
```
- What happened: `[parse.predicate] Unknown predicate `are` — expected is, is a, is in, has, holds, wears, feels, knows, remembers, or can see/reach/hear.` The thing is declared `a thing, plural`, and the message does not say to write `is`.
- Final form: e029-bus-driver-strike.story:40
```chord
  on every turn while it is waiting and the player is in the bus and the doors is open and the bus is in its location
```
- Cost: `the doors is open`, five times
- Changed the puzzle: no

### F20 — Whose yes has been given
- Kind: said-awkwardly
- Topic: world/states
- Construct: two traits with states on one person
- Found by: writer
- Known: K1
- First attempt:
```chord
define trait passenger
  states, reversible: waiting, aboard, gone

define trait voter
  states: undecided, willing
```
- Final form: e029-bus-driver-strike.story:37
```chord
define trait passenger
  states, reversible: waiting, aboard, agreed, gone
```

### F21 — A point for each person put down at the right stop
- Kind: said-awkwardly
- Topic: flow/scoring
- Construct: score on a trait with several carriers
- Found by: writer
- Known: K35
- First attempt:
```chord
define trait bound
  score set-down worth 1
```
- Final form: e029-bus-driver-strike.story:768
```chord
  on every turn while Mrs Tranter is gone, once
    award tranter-home
  end on
  score tranter-home worth 1
```

### F22 — Which passengers want this stop
- Kind: wrong-silently
- Topic: vocabulary/define-condition
- Construct: a trait's field read in an open condition
- Found by: writer
- Wanted: Ask the set of passengers whose stop this is, and ring once.
- First attempt:
```chord
define condition wants-this-stop: it is a bound and it is aboard and its stop is the bus's location
```
- What happened: It compiled. On the first drive the whole turn was replaced by `One of the story's rules failed here: Field `stop` is not supported here.` `the bus is in its stop` in the condition failed in the same way, and `Mr Ollerton's stop` outside is `No entity named`. Inside the trait's own clause `the bus is in its stop` works, so the test moved there and `each` went.
- Final form: e029-bus-driver-strike.story:59
```chord
  on every turn while (it is aboard or it is agreed) and the bell is quiet and the doors is closed and the bus is in its stop
    change the bell to ringing
    phrase bell-rings
  end on
```
- Cost: the ringing is done by each passenger, not by the bell
- Changed the puzzle: no

### F23 — Mrs Tranter wants Infirmary Steps
- Kind: wrong-silently
- Topic: vocabulary/define-trait
- Construct: with <field> <a name without its article>
- Found by: writer
- Wanted: Write the room's name as it was created.
- First attempt:
```chord
  a person, proper, passenger, bound with stop Infirmary Steps
```
- What happened: It compiled, and she never rang and never got off. The field is `entity`, and the room is created as `Infirmary Steps` with no article, yet only `with stop the Infirmary Steps` finds it. An entity field given words that name nothing should not pass.
- Final form: e029-bus-driver-strike.story:744
```chord
  a person, proper, passenger, bound with stop the Infirmary Steps
```
- Cost: an article the name does not have
- Changed the puzzle: no

### F24 — A lamp in Infirmary Steps
- Kind: diagnostic-misled
- Topic: world/creating-things
- Construct: in <a room without an article>
- Found by: writer
- Wanted: Put a thing in a room by the room's name.
- First attempt:
```chord
  in Infirmary Steps
```
- What happened: `[analysis.trait-not-declared] Trait `in infirmary steps` is not declared (`define trait in infirmary steps`) and is not a v1 adjective.` This came up eighteen times in one compile. It suggests defining a trait. The cure is `in the Infirmary Steps`, though the exit line two rooms away is `north to Infirmary Steps`.
- Final form: e029-bus-driver-strike.story:239
```chord
  in the Infirmary Steps
```
- Cost: none, once known
- Changed the puzzle: no

### F25 — The bell goes quiet after everybody has complained
- Kind: wrong-silently
- Topic: behavior/on-and-after
- Construct: the order of on every turn clauses
- Found by: writer
- Wanted: Everybody has their say, and then the bell is quiet.
- First attempt:
```chord
create the bell
  on every turn while the bell is missed
    change the bell to quiet
  end on
```
- What happened: Nobody complained. The bell is the last thing in the file, but a scratch story shows the order: every thing's own clauses, then the story's, then every clause that comes from a trait. So the bell forgot before the passengers, whose clauses are in a trait, were asked. The same clause in a trait declared for the bell runs last.
- Final form: e029-bus-driver-strike.story:75
```chord
define trait soon-forgotten
  on every turn while the bell is missed
    change the bell to quiet
  end on
end trait
```
- Cost: a trait with one carrier, there for its place in the order
- Changed the puzzle: no

### F26 — Passengers sit in seats
- Kind: cannot-be-said
- Topic: world/vehicles
- Construct: a person on a supporter inside a vehicle
- Found by: writer
- Wanted: Each person is in their own seat, and Colin is in the wrong one.
- First attempt:
```chord
    move it to its seat
```
- What happened: The person went on the seat, and from the cab `ask ollerton about rain` answered `Mr Ollerton is too far away.` People in the same bus cannot talk if one is on a seat. So everybody is loose in the bus, the seats are scenery, and the front seat has states that say who has it.
- Final form: e029-bus-driver-strike.story:517
```chord
create the front seat
  a thing, singular, scenery, seat
  on the rows of seats
  states, reversible: empty, kept, taken
```
- Cost: where people sit is told in prose, and is a state for one seat only
- Changed the puzzle: the seating puzzle turns on a state and not on where Colin is

### F27 — Looking round from the cab
- Kind: platform-defect
- Topic: world/vehicles
- Construct: what LOOK lists in a vehicle
- Found by: writer
- Wanted: Scenery and the player are left out of the list.
- First attempt:
```chord
create the brass plate
  a thing, singular, scenery
  in the bus
```
- What happened: From inside the bus the game printed `In the bus you see doors, a brass plate, a heater, a front seat, a heater seat, a side seat, a back seat, a radio, a fare tin, a waybill, a route card, a tartan flask, an odd glove, a bell, Frankie, and Mr Ollerton.` Scenery is listed, `unlisted` made no difference, and Frankie is the player, listed as a stranger. Steps: enter a vehicle and LOOK.
- Final form: e029-bus-driver-strike.story:484
```chord
create the dashboard aka dash, cab
  a supporter, singular, scenery
```
- Cost: two supporters, a dashboard and rows of seats, to hold the fittings so that the list is short enough to read. The player's name is still in it
- Changed the puzzle: no

### F28 — Asking the radio, tested from outside the bus
- Kind: platform-defect
- Topic: tooling/sharpee-test
- Construct: a derived test for a topic of a person inside a vehicle
- Found by: writer
- Wanted: The test puts the player beside the person asked.
- First attempt:
```chord
  about "strike", "fares", "tin", "waybill":
    phrase stan-on-fares
```
- What happened: The test asks from the yard, and the radio is in the bus: `the standard action refused first: if.action.asking.too_far`. In play, from the cab, all three rows answer. The three labels are accepted.
- Final form: e029-bus-driver-strike.story:904
```chord
  about "strike", "fares", "tin", "waybill":
    phrase stan-on-fares
```
- Cost: three accepted failures
- Changed the puzzle: no

### F29 — No tin, no paying in
- Kind: wrong-silently
- Topic: vocabulary/define-action
- Construct: the order of must and refuse when lines
- Found by: writer
- Wanted: The missing tin is noticed before anything else.
- First attempt:
```chord
  the player must have the fare tin: no-tin
  refuse when Mrs Tranter is not gone: still-to-do-tranter
```
- What happened: Without the tin the game answered `There's a Mrs Tranter still wants the infirmary`. A scratch story with one `must` line above one `refuse when` line shows that `refuse when` is tried first, whichever is written first. Written as a `refuse when`, it keeps its place. `refuse when not` is an error, so the lack needs a named condition.
- Final form: e029-bus-driver-strike.story:1106
```chord
  refuse when tin-left-behind: no-tin
  refuse when Mrs Tranter is not gone: still-to-do-tranter
```
- Cost: a condition named for something the player has not got
- Changed the puzzle: no

### F30 — Kit pays when he is asked again
- Kind: wrong-silently
- Topic: characters-and-conversation/conversation-threads
- Construct: a thread that goes on by itself
- Found by: writer
- Wanted: He pays because the driver asks a second time.
- First attempt:
```chord
  beat:
    phrase kit-shuffles
  conclusion:
    phrase kit-pays
```
- What happened: When he had been put off and stood on the pavement, he owned up on the next turn and paid on the one after, through a closed door, with nobody asking. A gate on the beat stops that. After he gets back on he still owns up by himself, and the conclusion follows a turn later whatever the player does, because a conclusion takes no `when`. When he is let stay he is asked twice more, as meant.
- Final form: e029-bus-driver-strike.story:987
```chord
  beat, when kit-is-riding:
    phrase kit-shuffles
  conclusion:
    phrase kit-pays
    raise the fare tin's takings by 5
    award kit-paid-up
```
- Cost: a named condition, and he sometimes pays before he is asked
- Changed the puzzle: slightly: put off and let back on, he pays without being asked

### F31 — A route card that can be read
- Kind: wrong-silently
- Topic: world/creating-things
- Construct: readable, without its text
- Found by: writer
- Wanted: Reading it gives what is written on it.
- First attempt:
```chord
create the brass plate
  a thing, singular, scenery, readable

  HEIGHT 9 FT 11 IN. WIDTH 8 FT 2 IN.
```
- What happened: `read plate` printed `The brass plate reads:` and nothing after it, though the plate has a description. `readable with text` is needed. Nothing warned that the text was missing.
- Final form: e029-bus-driver-strike.story:506
```chord
  a thing, singular, scenery, readable with text "HEIGHT 9 FT 11 IN. WIDTH 8 FT 2 IN."
```
- Cost: the words written twice, once for EXAMINE and once for READ
- Changed the puzzle: no

### F32 — The same answer from six people before there is any detour
- Kind: said-awkwardly
- Topic: behavior/topic-tables
- Construct: one row shared by several people
- Found by: writer
- Wanted: Everybody says `What detour?` until Stan has called.
- First attempt:
```chord
define topics for the passengers
  about "detour":
    refuse when routine: what-detour
```
- What happened: Not compiled as written, because a table is for one named person. The row put in the passengers' trait, in a scratch story, is `[parse.trait-section] Unrecognized line in `define trait`: `about "detour":``. So the row head with its four words, and this refusal, are written out for each of the six passengers.
- Final form: e029-bus-driver-strike.story:911
```chord
    refuse when routine: what-detour
```
- Cost: one line and one list of words copied six times
- Changed the puzzle: no

### F33 — A test that says Kit has paid
- Kind: said-awkwardly
- Topic: tooling/sharpee-test
- Construct: a counter or a concluded thread as a test state
- Found by: writer
- Wanted: Judge the fares by what the story already knows.
- First attempt:
```chord
  = the-fare is concluded
```
- What happened: `State assertion failed: the-fare is concluded. Entity "the-fare" not found`, and for the counter `Could not parse expression: the fare tin's takings is at least 30`. Both are conditions in the story. So the waybill has a state, and Stan settles it as he signs.
- Final form: e029-bus-driver-strike.story:601
```chord
  states: running, settled
```
- Cost: a state on the waybill
- Changed the puzzle: no

### F34 — Mr Ollerton says yes before he has told the way
- Kind: said-awkwardly
- Topic: behavior/topic-tables
- Construct: a change of design
- Found by: writer
- Wanted: He agrees once he has told you the way.
- First attempt:
```chord
    change Mr Ollerton to agreed when the Cooperage Cut is trusted
```
- What happened: Never compiled: with it the player could not reach the Cut without knowing the way, and the wrong attempt there could never happen. This is the design's fault and not Chord's. He agrees when asked, and says there is an old way round if anybody asks.
- Final form: e029-bus-driver-strike.story:912
```chord
    phrase ollerton-agrees
    change Mr Ollerton to agreed
```
- Cost: none
- Changed the puzzle: yes: the way round can be learned after the bus has left the route

### F35 — Stan names one person, and not everybody who has not been asked
- Kind: wrong-silently
- Topic: flow/each-blocks
- Construct: each in a topic row
- Found by: reader
- Wanted: If you call him too early he tells you who has not been asked.
- First attempt:
```chord
    each not-yet-willing
      phrase stan-names-one with who = the match
    end each
```
- What happened: This is the finished code, praised in F8. With all five passengers still to ask, the game printed only `"What does Mr Ollerton say? You've not had a yes there. Over."` In a scratch story the same loop over two cups printed two lines from `on the player talking` and from a thing's clause, and one line from a topic row. The loop does run for both in the row, because a `change` inside it reached both cups. Only the first phrase of a row is spoken: a plain `phrase that-is-all` after the loop was lost as well. The guide says a row's body is `ordinary statements` and that `each` is legal wherever statements are.
- Final form: e029-bus-driver-strike.story:894
```chord
    each not-yet-willing
      phrase stan-names-one with who = the match
    end each
```
- Cost: the player learns one name at each call, and has to call again for the next
- Changed the puzzle: slightly: Stan gives one name where the intent has him say who is left

### F36 — The bell rings as the bus pulls away from the stop before
- Kind: wrong-silently
- Topic: behavior/on-and-after
- Construct: phrase in on going
- Found by: reader
- Wanted: The bell rings as the bus pulls away, before it reaches the stop that was asked for.
- First attempt:
```chord
  on going while Frankie is in the bus
    refuse when the doors is open: doors-are-open
    phrase bell-rings when the bus is in the Station Approach
  end on
```
- What happened: The first attempt is the reader's, from the intent, in a scratch copy. It compiled and the phrase was never printed. In a scratch story an unconditional `phrase` in `on going` printed nothing on foot or in a vehicle, while `phrase` in `on the player taking` printed and `after going` printed below the new room. So nothing can be said between leaving and arriving. In the finished story the bell rings once the bus is standing at the stop: the whole description of Infirmary Steps comes first, and then `Ding-ding. The bell goes as you pull away: somebody wants this stop.` `on going north` is also refused, so the clause could not have told which stop was next.
- Final form: e029-bus-driver-strike.story:59
```chord
  on every turn while (it is aboard or it is agreed) and the bell is quiet and the doors is closed and the bus is in its stop
    change the bell to ringing
    phrase bell-rings
  end on
```
- Cost: the bell's words contradict where the bus is
- Changed the puzzle: yes: the bell names the stop you are already at, so there is nothing to look ahead for

### F37 — Stan is friendlier once he has given leave
- Kind: wrong-silently
- Topic: characters-and-conversation/manner
- Construct: voice in a manner
- Found by: reader
- Wanted: He is brisk on the air, and friendly by the end of the day.
- First attempt:
```chord
  when cleared:
    voice friendly
```
- What happened: This is the finished code. After leave was given, three turns with Stan printed the same words as before it, with nothing added. With the two lines taken out, in a scratch copy, the whole played output was the same. The guide says a `voice` word `colors the delivery`, and does not say that the player sees nothing. F3 counts this as his second manner.
- Final form: e029-bus-driver-strike.story:1066
```chord
  when cleared:
    voice friendly
```
- Cost: two lines that do nothing the player can see
- Changed the puzzle: no

### F38 — A row that needs only one `when`
- Kind: two-ways
- Topic: behavior/topic-tables
- Construct: a default phrase in a topic row
- Found by: reader
- Wanted: Kit does what Mrs Abara does, and otherwise says so.
- First attempt:
```chord
    phrase kit-agrees when Mrs Abara is agreed
    phrase kit-goes-with-her
```
- What happened: The first attempt is the reader's. In a scratch story a row with one `phrase ... when` and one plain `phrase` compiled, and spoke the first when it held and the second when it did not. The story writes each condition and then its opposite, in six rows. The topic-table page does not mention a default. The goals page does, for the list under `say`, and the story uses it there at line 709. Elsewhere in Chord a plain `phrase` under a `phrase ... when` prints as well as it, so a writer has no reason to expect this.
- Final form: e029-bus-driver-strike.story:970
```chord
    phrase kit-goes-with-her when Mrs Abara is not agreed
    phrase kit-agrees when Mrs Abara is agreed
```
- Cost: a condition written twice in each of six rows
- Changed the puzzle: no

### F39 — The waybill says the same whether you look at it or read it
- Kind: two-ways
- Topic: behavior/on-and-after
- Construct: one clause for two verbs
- Found by: reader
- Wanted: Looking at the waybill and reading it give the same count.
- First attempt:
```chord
  on the player examining, reading
    phrase waybill-count with sold = the waybill's tickets
  end on
```
- What happened: The first attempt is the reader's, and it works in a scratch copy. The story has the clause twice, word for word but for the verb. The plainer form is documented on the topic's page, under `One head, several actions`. Written with `or`, as English has it, the error is `the player examining or` `is not the player or a character`, which does not point to the comma, though the page says that the error shows the comma form.
- Final form: e029-bus-driver-strike.story:603
```chord
  on the player examining
    phrase waybill-count with sold = the waybill's tickets
  end on

  on the player reading
    phrase waybill-count with sold = the waybill's tickets
  end on
```
- Cost: a clause copied
- Changed the puzzle: no

### F40 — How many pence are in the tin
- Kind: diagnostic-misled
- Topic: vocabulary/define-phrase
- Construct: a number in a phrase
- Found by: reader
- Wanted: Put the count in the sentence.
- First attempt:
```chord
  tin-count:
    A dented tin with a slot and a hinged lid. You make it {pence} pence.
```
- What happened: From the compile log, compile 3: `[analysis.unbound-marker] `{pence}` in phrase `tin-count` is not a declared phrase.` The line that speaks it does say `with pence = the fare tin's takings`. The message takes the name for a missing phrase and does not mention `{number:pence}`, which is the cure. The only place in the guide that shows that form is a table about overriding the platform's messages, and it gives `{count}` as equally good for a number.
- Final form: e029-bus-driver-strike.story:1196
```chord
    A dented tin with a slot and a hinged lid. You make it {number:pence} pence.
```
- Cost: none, once known
- Changed the puzzle: no

### F41 — Move Colin to the back seat
- Kind: platform-defect
- Topic: vocabulary/define-action
- Construct: put or move a person somewhere
- Found by: reader
- Wanted: Any plain way of telling Colin where to sit is understood.
- First attempt:
```chord
    move the rider to the place
```
- What happened: The line was in compile 3 and was refused, because `move :rider to :place` is already the standard `putting` grammar. The writer took it out. In a scratch copy `move colin to the back seat`, the likeliest way to type the answer to the puzzle, prints an empty reply. So does `put kit in the back seat`. In a scratch story `put rook on the bench`, with an ordinary supporter and an ordinary person, prints nothing either. Steps: stand by a person and a supporter, and put one on the other.
- Final form: e029-bus-driver-strike.story:1143
```chord
    tell the rider to sit in or on the place
    ask the rider to sit in or on the place
    seat the rider in or on the place
```
- Cost: a natural command for the puzzle gets a blank line
- Changed the puzzle: no

### F42 — The radio cuts across the story of Emmanuel
- Kind: said-awkwardly
- Topic: characters-and-conversation/interruptions
- Construct: an interruption of a conversation thread
- Found by: reader
- Wanted: If the radio cuts in while she is telling you about her husband she stops, and afterwards she picks up from where she was.
- First attempt:
```chord
  beat, when the heater is on and the bus is in the Wharf Road:
    phrase abara-two
```
- What happened: The first attempt is the reader's, in a scratch copy, with the goal below taken out. The piece due at Wharf Road was not said there, the radio cut nobody off, and asking her about Emmanuel on a later turn gave `"It is a long story and a long route,"`. The finished story interrupts something else: a goal with one line, written so that there is something to cut across. What she says afterwards is a second phrase, written by hand to sound like going on.
- Final form: e029-bus-driver-strike.story:706
```chord
  goal remember-the-dip, low
    active when the bus is in Wharf Road
    say to the player:
      phrase abara-dip-again when Mrs Abara is interrupted
      phrase abara-dip
  end goal
```
- Cost: a goal and two phrases beside the thread that tells the real story
- Changed the puzzle: no

### F43 — Talking to Mrs Abara a second time
- Kind: wrong-silently
- Topic: characters-and-conversation/greetings
- Construct: define greetings, first time
- Found by: reader
- Known: K21
- First attempt:
```chord
define greetings for Mrs Abara
  first time:
    phrase abara-hello
end greetings
```
- Final form: e029-bus-driver-strike.story:950
```chord
define greetings for Mrs Abara
  first time:
    phrase abara-hello
end greetings
```
