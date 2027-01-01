# Friction log: Any More Fares

Written first attempts first, as the brief asks. "Scratch story" marks what was learnt in a small story of its own.

### F1 — You will not walk from street to street
- Kind: wrong-silently
- Topic: world/exits-and-blocked-exits
- Construct: refuse arrival in a room, or going by the kind of the destination
- Found by: writer
- Wanted: On foot you can walk from a street into a doorway and back, but not from one street to another. In the cab you can do the second and not the first.
- First attempt:
```chord
define trait street
  on the player entering
    refuse when the player is not in the cab and the player's location is a street: too-wet
  end on
end trait
```
- What happened: It compiled, and I walked from Station Rank to Exchange Street with no word said. Scratch story: with `refuse no-pen` as the whole of `on the player entering` in the Pen's own block, `east` printed "Pen / Pen." and I was in. A `refuse` on arrival in a room is accepted and does nothing. My second try was `on the player going` with the same `refuse` in the trait. That one runs for the room being left, so it also stopped me going from the rank into the station. No condition can name where a move is going, or what sort of place it is.
- Final form: e031-taxi-in-the-rain.story:179
```chord
  north to Exchange Street
  north is blocked while not the player is in the cab: too-wet
```
- Cost: 21 copies of one line, one for each way out of each street, where one rule was meant
- Changed the puzzle: no

### F2 — Rain in every street, whichever district it is in
- Kind: read-well
- Topic: flow/select-with-a-strategy
- Construct: on every turn in a trait for rooms
- Final form: e031-taxi-in-the-rain.story:89
```chord
define trait street
  on every turn while the player is in it and one chance in 5
    phrase rain-line
  end on
```

### F3 — Getting into the cab in the cab's own words
- Kind: wrong-silently
- Topic: world/per-entity-phrase-overrides
- Construct: phrase override of a platform message on one thing
- Found by: writer
- Wanted: Getting in and out of this one vehicle is described in its own words.
- First attempt:
```chord
  phrase entering-entered:
    You get in, and thirty-one sighs on her springs.
```
- What happened: It compiled, and the game said "You get into the cab." I tried the key as `entered` as well, with the same result. The guide says "When a trait or the platform speaks for an entity, the entity can talk back in its own voice", but a key that nothing in the story speaks is accepted without a word.
- Final form: e031-taxi-in-the-rain.story:754
```chord
  on the player entering
    phrase cab-in
  end on
```
- Cost: none to speak of, once found: a clause instead of an override
- Changed the puzzle: no

### F4 — The dashboard clock
- Kind: said-awkwardly
- Topic: flow/timers
- Construct: clock time from turns
- Found by: writer
- Wanted: Every turn is one minute from eleven o'clock, and two clocks in the story tell the time.
- First attempt:
```chord
define phrase clock-face
  The dashboard clock says {the story's time}.
end phrase
```
- What happened: Written as `{the story's time}` it compiled gate-clean, and `x clock` printed an empty line. There is no clock, so I keep one by hand.
- Final form: e031-taxi-in-the-rain.story:23
```chord
  on every turn
    raise minute by 1
    raise hour by 1 when minute is 60
    set minute to 0 when minute is 60
    set hour to 1 when hour is 13
  end on
```
- Cost: two counters, four statements a turn to carry the hour, a phrase for the exact hour beside the ordinary one, and a clock that says "3 past 11" because a number cannot be padded or put into words
- Changed the puzzle: no

### F5 — A constable whose beat takes six minutes in one street
- Kind: said-awkwardly
- Topic: world/people
- Construct: patrol with a different stay at each stop
- Found by: writer
- Wanted: Pugh walks round three streets for ever, and spends six minutes in Exchange Street and four out of sight of it.
- First attempt:
```chord
  a person, proper, patrol with route [Exchange Street, Cornmarket, Station Rank]
```
- What happened: The patrol moves on at once. `wait 6` gives "[analysis.extension-config-key] `wait` is not a `patrol` field — known fields: route, loop, wait-turns, ...", which is a good message, but `wait-turns` is one number for every stop. The timetable is the whole of puzzle 6, so I wrote it out.
- Final form: e031-taxi-in-the-rain.story:1032
```chord
    raise Constable Pugh's paces by 1
    set Constable Pugh's paces to 0 when Constable Pugh's paces is 10
    move Constable Pugh to Cornmarket when Constable Pugh's paces is 6
    move Constable Pugh to the Station Rank when Constable Pugh's paces is 8
    move Constable Pugh to Exchange Street when Constable Pugh's paces is 0
```
- Cost: a counter from 0 to 9 and three timed `move` lines, so his beat reads as arithmetic
- Changed the puzzle: no

### F6 — Dozing until twenty past one
- Kind: said-awkwardly
- Topic: flow/sequences
- Construct: pass many turns at once
- Found by: writer
- Wanted: You doze in the cab, and the next thing is Sal waking you at twenty past one, with everything that should have happened in between having happened.
- First attempt:
```chord
define action dozing
  grammar
    doze or sleep
  wait until twenty-past-one
```
- What happened: "[parse.unknown-statement] Unknown statement `wait` in `on` block." No statement lets time go by. It works only because my clock is my own counter: I set it forward, and put Pugh by hand where he would be. A `define sequence` with `at turn 140` could not have been hurried.
- Final form: e031-taxi-in-the-rain.story:1087
```chord
    set hour to 1
    set minute to 19
    set Constable Pugh's paces to 9
    phrase doze-off
```
- Cost: the clock and Pugh's beat must be set together, and the two numbers must agree
- Changed the puzzle: no

### F7 — One rule for every fare, with each fare's own words
- Kind: read-well
- Topic: world/per-entity-phrase-overrides
- Construct: trait clause speaks, the person's block overrides the phrase
- Final form: e031-taxi-in-the-rain.story:122
```chord
  on the player setting-down
    refuse when it is not in the cab: not-riding
    it must be in its destination: not-here
    move its leaves to the back seat
    phrase sets-down
  end on
```

### F8 — The professor says once, on arriving, whether he knows the street
- Kind: said-awkwardly
- Topic: characters-and-conversation/memory
- Construct: person remembers it, in a trait for rooms
- Found by: writer
- Wanted: Wherever we drive, the professor says whether he has been there. His own street he always knows; the others he forgets in ten minutes.
- First attempt:
```chord
define trait street
  after the player entering
    phrase professor-knows when the professor is in the cab and the professor remembers it
    phrase professor-does-not when the professor is in the cab and not the professor remembers it
  end after
```
- What happened: The arrival clause never ran (F9). I then wrote it on the driver with `Professor Lindqvist remembers the player's location`, and the compiler said "[analysis.unknown-entity] No entity named `player's location`", though the conditions page lists `the player's location` among the subjects and values. So it went back to the trait, on every turn, with a state to say that we have only just arrived.
- Final form: e031-taxi-in-the-rain.story:94
```chord
  on every turn while the player is in it and the cab is rolling
    phrase professor-knows when professor-aboard and Professor Lindqvist remembers it
    phrase professor-does-not when professor-aboard and not Professor Lindqvist remembers it
    change the cab to standing
  end on
```
- Cost: the state `rolling` on the cab, set in one block and cleared in another
- Changed the puzzle: no

### F9 — Something happens when the cab arrives in a street
- Kind: wrong-silently
- Topic: world/vehicles
- Construct: after the player entering a room, arriving in a vehicle
- Found by: writer
- Wanted: When you drive into Exchange Street with the woman in the back, she clicks her stopwatch.
- First attempt:
```chord
create Exchange Street
  ...
  after the player entering
    raise Exchange Street's rounds by 1 when the woman in green is in the cab
    phrase green-first-pass when the woman in green is in the cab and Exchange Street's rounds is 1
  end after
```
- What happened: Nothing, and nothing says so. Scratch story, a car on three rooms: a room's own `after the player entering` runs when I walk in and never when I drive in; `when the cab moves` in the cab's block never runs; a region's `after the player entering` does run for the car. In a trait, `after the player entering` on a room does not run even on foot. What does run is `after going` in the player character's own block. The vehicles page has no word about it, and any story about driving will meet it.
- Final form: e031-taxi-in-the-rain.story:1070
```chord
  after going
    change the cab to rolling
    raise Exchange Street's rounds by 1 when green-aboard and in-place
    phrase green-first-pass when green-aboard and in-place and Exchange Street's rounds is 1
```
- Cost: what belongs to Exchange Street, the Esplanade and Cornmarket is all in the driver's block, eleven lines of `when`, each naming its street
- Changed the puzzle: no

### F10 — The professor trails off until you ask him to go on
- Kind: said-awkwardly
- Topic: characters-and-conversation/continuation-prompts
- Construct: beat only when the player asks for it
- Found by: writer
- Wanted: He begins a memory, loses it, and gives the rest only when the player says GO ON.
- First attempt:
```chord
  beat:
    phrase light-begins
  beat, when Professor Lindqvist is asked:
    phrase light-rest
```
- What happened: "[analysis.asked-outside-line] `is asked` can be used only where a character's line is chosen". On the `phrase` line of the beat it compiled, but then GO ON itself, which is the asking, found it false: "Professor Lindqvist doesn't respond.", and the rest of the memory was skipped for good. The guide's interruptions page says `is asked` is true while she answers the player's asking for her *held* line, so a beat pulled by a prompt does not count. An exchange holds the floor, and "go on" can be written as an answer to it.
- Final form: e031-taxi-in-the-rain.story:1163
```chord
  beat:
    phrase light-begins
    then asks the-light

define exchange the-light for Professor Lindqvist
  answer "go on", "tell me more", "continue", "yes", "goes where", "where":
    phrase light-rest
end exchange
```
- Cost: three exchanges that are not questions. If the player says nothing for a few turns he goes on to the next memory; ASK ABOUT THE LIGHT still gives the rest
- Changed the puzzle: no

### F11 — Her mood, and how she shows it
- Kind: wrong-silently
- Topic: characters-and-conversation/manner
- Construct: change mood in an exchange answer, manner by mood
- Found by: writer
- Known: K2
- First attempt:
```chord
    change mood to suspicious
    phrase green-nosy

  when the woman in green is suspicious:
    beat "She looks at the back of your neck."
```
- Final form: e031-taxi-in-the-rain.story:1101
```chord
    change the woman in green to chilled
    phrase green-nosy

  when the woman in green is chilled:
    beat "She is looking at the back of your neck."
```

### F12 — Sal breaks in on whoever is talking
- Kind: read-well
- Topic: characters-and-conversation/interruptions
- Construct: interrupts a person whose conversation is going on
- Final form: e031-taxi-in-the-rain.story:853
```chord
  interrupts the woman in green:
    phrase sal-cuts-in
```

### F13 — What was promised, and what it costs him
- Kind: wrong-silently
- Topic: characters-and-conversation/conscience
- Construct: burdened by, breaking
- Found by: writer
- Known: K11
- First attempt:
```chord
  knows the-job, told, certain
  burdened by the-job

  about "the case", "the cello":
    phrase wilf-tells when Wilf is breaking
    phrase wilf-says-cello
```
- Final form: e031-taxi-in-the-rain.story:1190
```chord
    phrase wilf-told-you when Wilf is confessed
    phrase wilf-says-cello when Wilf is hungry
```

### F14 — Dot reads out whatever is on the table
- Kind: said-awkwardly
- Topic: flow/each-blocks
- Construct: each match speaks its own phrase
- Found by: writer
- Wanted: For each clue lying on the table, that clue's own line is read out, and nothing else.
- First attempt:
```chord
    each clue-laid-out
      phrase the match's what-it-says
    end each
```
- What happened: "[analysis.missing-phrase] Phrase `the` is not declared in en-US." The match can be handed to a phrase but cannot speak one of its own, though a trait clause's `it` can (F7). The message took the word `the` for a key, and did not say that a phrase cannot belong to anything here.
- Final form: e031-taxi-in-the-rain.story:269
```chord
    each clue-laid-out
      phrase dot-counts with thing = the match when not whole-story
    end each
```
- Cost: each clue's line is a clause on the clue instead, so it is read only when that clue is laid down; the loop only counts them
- Changed the puzzle: no

### F15 — Two values for one phrase
- Kind: wrong-silently
- Topic: behavior/the-statements
- Construct: phrase with two parameters joined by and
- Found by: writer
- Wanted: The clock phrase is given the hour and the minute.
- First attempt:
```chord
    phrase clock-face with h = hour and m = minute
```
- What happened: It compiled, and `x clock` printed nothing at all. Only `./sharpee play` said why: `[phrase] renderMessage("a3") failed: Cannot parse template "C {number:m} past {number:h}.": number param 'm' is not bound (at "m").` Smallest case, scratch story: `with h = hour and m = minute` loses the second value, `with h = hour, m = minute` does too, and `with h = hour with m = minute` prints "C 0 past 11." `and` is how `emit`, trait settings and temperaments join theirs, and the guide shows a phrase with one value only.
- Final form: e031-taxi-in-the-rain.story:212
```chord
    phrase clock-face with h = hour with m = minute when minute is at least 1
```
- Cost: none, once found
- Changed the puzzle: no

### F16 — A number in a phrase
- Kind: diagnostic-misled
- Topic: world/prose-paragraphs-and-markers
- Construct: bare marker for a number parameter
- Found by: writer
- Wanted: The phrase prints the number it was given.
- First attempt:
```chord
    [dashboard:{m} past {h}.]
```
- What happened: "[analysis.unbound-marker] `{m}` in phrase `clock-face` is not a declared phrase.", though the statement that speaks it says `with m = ...`. The guide says a bare marker may name "one of the phrase's own parameters", and its table of forms, which is about `override message`, gives `{count}` and `{number:count}` as the same. In a story's own phrase only `{number:m}` is taken. The message does not mention it. `{verbatim:h}` for a number compiled and printed an empty line.
- Final form: e031-taxi-in-the-rain.story:1293
```chord
    [dashboard:{number:m} past {number:h}.]
```
- Cost: a word of punctuation
- Changed the puzzle: no

### F17 — A place whose name has no article
- Kind: diagnostic-misled
- Topic: world/placing-and-wearing
- Construct: in Exchange Street
- Found by: writer
- Wanted: The bank steps are in Exchange Street, and Wilf is going to Cornmarket.
- First attempt:
```chord
  in Exchange Street

  a person, proper, fare with destination Chandler's Row and leaves the survey
```
- What happened: "[analysis.trait-not-declared] Trait `in exchange street` is not declared (`define trait in exchange street`) and is not a v1 adjective." The remedy it offers is nonsense, and the cure is to write "the Exchange Street". An exit (`north to Exchange Street`), a `move` and an `is in` condition take the bare name. In a trait setting, `fare with destination Chandler's Row` compiled, and failed in play: "One of the story's rules failed here: Field `destination` is not supported here." In a `must` line, `Dot must be certain` is "Unknown statement `Dot`".
- Final form: e031-taxi-in-the-rain.story:314
```chord
  in the Exchange Street

  a person, proper, fare with destination the Chandler's Row and leaves the survey
```
- Cost: an article that no speaker would use, on more than a dozen lines, and no way to tell beforehand which lines want it
- Changed the puzzle: no

### F18 — What you see while sitting in the cab
- Kind: platform-defect
- Topic: world/vehicles
- Construct: room listing from inside a vehicle
- Found by: writer
- Wanted: From the driver's seat, LOOK shows the street and not a list of what I am sitting in.
- First attempt:
```chord
  a vehicle, singular
  in the Station Rank
```
- What happened: "You can see a cab here. / In the cab you see a back seat and Driver." The back seat is `scenery` and is listed all the same, and the player character is listed by name to himself. With `unlisted` on the cab the second line goes, and "You can see a cab here." stays, inside the cab and out.
- Final form: e031-taxi-in-the-rain.story:734
```chord
  a vehicle, singular, unlisted
```
- Cost: passengers are no longer listed either, so three `phrase detail` lines on the cab say who is in the back
- Changed the puzzle: no

### F19 — A bun that comes back when it is eaten
- Kind: platform-defect
- Topic: behavior/the-statements
- Construct: move a thing after it has been eaten
- Found by: writer
- Wanted: If you eat the bun, Dot puts another one out, so that Wilf can still have one.
- First attempt:
```chord
  after the player eating
    move the bun to the counter
    phrase bun-another
  end after
```
- What happened: EAT BUN: "One of the story's rules failed here: Expected an entity, got `bun`." By the time `after` runs the bun is gone from the world and can never come back, so an `after the player eating` clause cannot name the thing that was eaten.
- Final form: e031-taxi-in-the-rain.story:287
```chord
  on the player eating
    refuse bun-not-yours
  end on
```
- Cost: the bun is no longer `edible`: you think better of eating it. Dot puts it back on the counter if you ask her about buns, so it can be lost and got again
- Changed the puzzle: yes, a little: my intent said you could eat it

### F20 — Pugh moves you on, and says so
- Kind: wrong-silently
- Topic: behavior/on-and-after
- Construct: phrase in a person's clause that then moves the player away
- Found by: writer
- Wanted: Pugh taps on the window, says his piece, and you are back at the rank.
- First attempt:
```chord
    phrase pugh-moves-on when Constable Pugh's patience is 3
    move the cab to the Station Rank when Constable Pugh's patience is 3
```
- What happened: The cab went to the rank and not a word was printed. Smallest case, scratch story: Ann in the Yard, `on every turn, once` with `phrase shove` and then `move the Driver to the Barn`, prints only "Barn". The phrase comes first, and is still judged by where the player is when the clause is over, so the owner's words are taken as said out of earshot.
- Final form: e031-taxi-in-the-rain.story:40
```chord
  on every turn while Constable Pugh's patience is 3
    move the cab to the Station Rank
    set Constable Pugh's patience to 0
    phrase pugh-moves-on
  end on
```
- Cost: Pugh's own act stands in the story header, away from the rest of him
- Changed the puzzle: no

### F21 — A blocked exit that is meant for the player stops everybody
- Kind: wrong-silently
- Topic: world/exits-and-blocked-exits
- Construct: blocked exit, and another person walking
- Found by: writer
- Wanted: You will not walk up the street in the rain. Pugh will.
- First attempt:
```chord
  north is blocked while not the player is in the cab: too-wet

  a person, proper, patrol with route [Exchange Street, Station Rank]
```
- What happened: With Pugh on a `patrol`, each turn printed "You are a driver. You did not take the job in order to walk about in the rain.", with nobody having typed anything. He was trying to leave, was refused because *I* was not in the cab, and his refusal was printed to me. Scratch story: an exit blocked `while not the player has the pass`, a patrolling Ann, and `z` prints "You have no pass." A blocked line cannot say whom it is for.
- Final form: e031-taxi-in-the-rain.story:1032
```chord
    move Constable Pugh to Cornmarket when Constable Pugh's paces is 6
```
- Cost: Pugh is put from street to street by `move` and never walks
- Changed the puzzle: no

### F22 — Talking in the cab, and through its window
- Kind: platform-defect
- Topic: world/vehicles
- Construct: ask a person across the side of a vehicle
- Found by: writer
- Wanted: You talk to your passengers in the cab, and to Pugh when he taps on the glass.
- First attempt:
```chord
define topics for Constable Pugh
  about "the robbery", "the bank":
    phrase pugh-believes when Dot is certain
```
- What happened: "Constable Pugh is too far away.", when he is leaning on the door. From the pavement a passenger is "too far away" as well, which suits this story. `sharpee test` meets the same rule: it puts the player in the street and not in the cab, so its own tests for everyone who rides fail with "the standard action refused first: if.action.asking.too_far". All of those rows work in play (`ask sal about professor` prints "Rocks,"), and the seventeen are accepted in the puzzles file under this entry.
- Final form: e031-taxi-in-the-rain.story:154
```chord
override message asking-too-far
  Not through the glass. The windows on thirty-one have been stuck shut
  since the spring.
end override
```
- Cost: the same reply overridden three times, for asking, telling and talking
- Changed the puzzle: no

### F23 — A grue in the ice house
- Kind: platform-defect
- Topic: world/kinds-traits-and-settings
- Construct: the platform's line for a dark room
- Found by: writer
- Wanted: The ice house is too dark to go into without the torch, in 1963.
- First attempt:
```chord
  a room, dark while not the torch is lit
```
- What happened: "It is pitch dark. You are likely to be eaten by a grue." The platform's own line is a joke out of another game, and prints in every story that has a dark room.
- Final form: e031-taxi-in-the-rain.story:149
```chord
override message going-too-dark
  It is black in there, and it smells of old ice. You stop where you are
  and wish for the torch out of the cab.
end override
```
- Cost: one override
- Changed the puzzle: no

### F24 — Refusing when a named condition does not hold
- Kind: said-awkwardly
- Topic: behavior/refusals
- Construct: refuse when not <named condition>
- Found by: writer
- Wanted: You cannot sleep until the cases have been swapped.
- First attempt:
```chord
    refuse when not swapped: doze-case
```
- What happened: "[analysis.negated-requirement] ... Write `<subject> must <predicate>: <phrase-key>` for the requirement". A named condition has no subject and no predicate, so there is nothing to put in front of `must`; `swapped must be true` is "Unknown statement `swapped`".
- Final form: e031-taxi-in-the-rain.story:70
```chord
define condition wrong-case: not swapped

    refuse when wrong-case: doze-case
```
- Cost: a second condition whose whole meaning is `not` the first
- Changed the puzzle: no

### F25 — GO ON answers an exchange, and AND? does not
- Kind: wrong-silently
- Topic: characters-and-conversation/continuation-prompts
- Construct: continuation prompts as exchange answers
- Found by: writer
- Wanted: Whichever of the four prompts the player uses, the professor goes on.
- First attempt:
```chord
  answer "go on", "and", "tell me more", "continue", "yes":
```
- What happened: With `answer "go on", "and", "tell me more", "continue"`, `go on`, `tell me more`, `continue` and plain `and` each gave the rest of the memory, and `and?` printed "Talk to whom?" with the professor waiting in the back seat (seeded run, scratch story, one branch for each). The guide calls the four "all equivalent".
- Final form: e031-taxi-in-the-rain.story:1145
```chord
  answer "go on", "tell me more", "continue", "yes", "goes where", "where":
```
- Cost: the fourth prompt, as the guide spells it, does not work here
- Changed the puzzle: no

### F26 — He forgets your name
- Kind: cannot-be-said
- Topic: characters-and-conversation/exchanges
- Construct: an answer that takes any words
- Found by: writer
- Wanted: The professor asks your name, you tell him, and a few minutes later he asks it again.
- First attempt:
```chord
define exchange your-name for Professor Lindqvist
  answer anything:
    phrase professor-pleased-to-meet-you
end exchange
```
- What happened: "[analysis.unknown-entity] No entity named `anything`." An `answer` row takes listed words or a named thing, and there is no row for whatever else the player says. The player may type any name.
- Final form: e031-taxi-in-the-rain.story:921
```chord
  when muddle expires
    phrase professor-forgets-you when the player is in the cab and Professor Lindqvist is in the cab
    restart muddle
  end when
```
- Cost: he asks whether you have been introduced, on a timer, and nobody answers. The player still learns that his memory is short
- Changed the puzzle: no

### F27 — People who come and go in silence
- Kind: said-awkwardly
- Topic: behavior/the-statements
- Construct: another person arriving or leaving
- Found by: writer
- Known: K18
- First attempt:
```chord
    move Constable Pugh to Exchange Street when Constable Pugh's paces is 0
```
- Final form: e031-taxi-in-the-rain.story:1035
```chord
    phrase pugh-arrives when Constable Pugh's paces is 0 and the player is in Exchange Street
```

### F28 — The professor who is always home on his own street
- Kind: read-well
- Topic: characters-and-conversation/memory
- Construct: remembers for n turns, and remembers a room
- Final form: e031-taxi-in-the-rain.story:908
```chord
  remembers for 10 turns
  remembers Chandler's Row
```

### F29 — Why you cannot sleep
- Kind: read-well
- Topic: behavior/on-and-after
- Construct: a bare head in the player character's own block
- Final form: e031-taxi-in-the-rain.story:1081
```chord
  on sleeping
    the player must be in the cab: doze-where
    refuse when fare-waiting: doze-fare
    the story must be quiet: doze-late
    refuse when wrong-case: doze-case
```

### F30 — The professor waits in the lodge
- Kind: said-awkwardly
- Topic: world/people
- Construct: a person who is there from the start but is not ready to act
- Found by: writer
- Wanted: My intent says that the professor waits in the Porter's Lodge and Wilf at Pier Nine.
- First attempt:
```chord
create Professor Lindqvist
  a person, proper
  in the Porter's Lodge
```
- What happened: I did not compile this one. If they are there from the start, a player who looks in early must find them, and every line they have must know that it is not their turn yet.
- Final form: e031-taxi-in-the-rain.story:1075
```chord
    move Professor Lindqvist to the Porter's Lodge when green-paid-up
    change the story to professor-fare when green-paid-up
```
- Cost: they are brought on when Sal calls their fare, so the lodge and the pier are empty before that. This is where the story and the intent differ
- Changed the puzzle: no

### F31 — Showing Constable Pugh the evidence
- Kind: cannot-be-said
- Topic: behavior/what-a-clause-can-bind
- Construct: a trait as the other noun on a clause head
- Found by: reader
- Wanted: He believes evidence and not stories, so what convinces him is one of the three clues, and nothing else.
- First attempt: the line the intent suggests, scratch copy
```chord
  on the player showing a clue
```
- What happened: "[analysis.head-counterpart-unknown] `a clue` is not a thing in this story — a head's other noun names a thing, as in `on the player showing the brass key`." The story uses the bare head, and nothing in the clause asks what was shown. Scratch copy: once Dot is certain, `show bun to pugh` gives "You lay it out: the four minutes, the drain, the half hour.", and he is convinced. `show torch to pugh` does the same.
- Final form: e031-taxi-in-the-rain.story:1053
```chord
  on the player showing
    phrase pugh-doubts when Dot is not certain
    phrase pugh-believes when Dot is certain
    change Constable Pugh to convinced when Dot is certain
  end on
```
- Cost: any object convinces him. The exact form is three copies of the clause, one naming each clue
- Changed the puzzle: yes, a little: a bun is evidence

### F32 — Everything but the bun is refused
- Kind: said-awkwardly
- Topic: behavior/refusals
- Construct: one thing accepted, all others declined, by a person
- Found by: reader
- Known: K34
- First attempt: from the compile log, taken out at compile 14
```chord
  on the player giving
    phrase wilf-no-thanks
  end on

  after the player giving the bun
```
- Final form: e031-taxi-in-the-rain.story:107
```chord
define trait kept
  on the player giving
    refuse hold-on-to-it
  end on
end trait
```

### F33 — One way when it is so, another when it is not
- Kind: said-awkwardly
- Topic: behavior/the-when-suffix
- Construct: otherwise, and several statements under one condition
- Found by: reader
- Wanted: When the three things are on the table Dot sees the job. Otherwise she says that it is not a story yet.
- First attempt: the lines the intent suggests, scratch copy
```chord
    phrase dot-sees-it when whole-story
    otherwise phrase dot-not-yet
```
- What happened: "[parse.unknown-statement] Unknown statement `otherwise` in `after` block." A block, `when green-paid-up` with its statements under it and `end when`, is refused as well: "Unknown statement `when` in `after` block.", and six more errors for the lines after it. `select on` compares values and does not take a condition. So the opposite is written out each time, and a condition is repeated on each line it governs.
- Final form: e031-taxi-in-the-rain.story:271
```chord
    change Dot to certain when whole-story
    phrase dot-sees-it when whole-story
    phrase dot-not-yet when not whole-story
```
- Cost: the opposite is written out for the swapped case (30), the table (273), both clocks (211, 774), Dot's topic (1213), and Pugh twice (1054, 1228). The woman's leaving is five lines, 1073 to 1077, four of them ending `when green-paid-up`. She must be moved last, because `green-paid-up` is false once she is out of the cab
- Changed the puzzle: no

### F34 — All three things on the table
- Kind: two-ways
- Topic: behavior/conditions
- Construct: every thing of a trait is in a place
- Found by: reader
- Wanted: The story is whole when every clue is on the table.
- First attempt: the plainer form, scratch copy
```chord
define condition loose-clue: it is a clue and it is not in the trestle table

define condition whole-story: no loose-clue
```
- What happened: It works, and the winning play still passes. The story names the three things one by one, although it has a `clue` trait and an `each` loop over it. The conditions page shows `any` and `no` over an open condition, but "every" has to be thought of as "no ... not", and the page does not say so.
- Final form: e031-taxi-in-the-rain.story:76
```chord
define condition whole-story: the stopwatch is in the trestle table and the survey is in the trestle table and the matchbook is in the trestle table
```
- Cost: a fourth clue would have to be added in two places
- Changed the puzzle: no

### F35 — A timer whose turns nobody sees
- Kind: said-awkwardly
- Topic: flow/timers
- Construct: a wait of n turns
- Found by: reader
- Wanted: The professor forgets you within minutes, and asks again.
- First attempt: the line the intent suggests, not compiled
```chord
  every 8 turns while professor-aboard
    phrase professor-forgets-you
```
- What happened: The timers page says "You never write a number: you name the turns". None of these seven names is printed or tested anywhere in the story. They are there to be counted. In the same block `remembers for 10 turns` takes a number.
- Final form: e031-taxi-in-the-rain.story:952
```chord
define timer muddle for Professor Lindqvist
  attending
  nodding
  gazing
  humming
  wandering
  drifting
  frowning
end timer
```
- Cost: seven invented words for the number seven, and a longer wait means inventing more
- Changed the puzzle: no

### F36 — A label tied to a case
- Kind: two-ways
- Topic: world/kinds-traits-and-settings
- Construct: tie one thing to another
- Found by: reader
- Wanted: The label is tied to the handle of one case, and the player ties it to another.
- First attempt: the plainer form, scratch copy
```chord
create the luggage label aka label
  a thing, singular, kept, attached to the light case, detachable
  on the light case
```
- What happened: Tying is already in the platform. The page on kinds and traits says so under `attached to`, and says that `untie twine` frees what was tied. The story gives TIE to `putting` instead, which takes the word away from the standard action, and makes all three cello cases supporters that hold one thing. The standard form is not ready either. In the scratch copy `untie label` said "The luggage label isn't tied to anything.", and the next turn `take label` said "The luggage label is fixed to the light case." Only `pull label` freed it. After `tie label to taped case` had answered "You tie the luggage label to the taped case.", UNTIE worked. The condition the puzzle needs, tied to which case, is not on the page: it gives only `is attached`.
- Final form: e031-taxi-in-the-rain.story:138
```chord
extend action putting
  grammar
    tie the item to the supporter
    tie the item onto the supporter
```
- Cost: cases that are supporters. "On the light case you see a luggage label." is printed for a label on a string, and TIE answers "You put the luggage label on the taped case."
- Changed the puzzle: no

### F37 — The label that LOOK leaves out
- Kind: platform-defect
- Topic: world/placing-and-wearing
- Construct: room listing, a thing on a thing on a supporter
- Found by: reader
- Wanted: In the Band Room you can see Wilf's case on the trolley, with the label on its handle.
- First attempt: the story's own lines
```chord
    move the light case to the trolley
```
- What happened: At Pier Nine, where the case stands on the floor, the room says "On the light case you see a luggage label." In the Band Room, with the case on the trolley, it says "On the trolley you see a light case." and stops there. The label is in reach, and `take label` works. `x trolley` leaves it out too. Only `x light case` shows it (scratch copy). The label is what the puzzle turns on.
- Final form: e031-taxi-in-the-rain.story:992
```chord
    move the light case to the trolley
```
- Cost: the player has to examine the case, or remember what Wilf said, to know that the label is there
- Changed the puzzle: no
