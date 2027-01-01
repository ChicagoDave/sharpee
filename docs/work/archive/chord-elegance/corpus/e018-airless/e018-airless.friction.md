# Friction log: e018-airless

## Where the story moved away from the intent

- The gloves cannot be had while the ship tumbles, so nobody dressed for the outside could ever have met the tumble, and one ending could not be reached. The ship now begins to tumble again if the stores are moved after she is steady. The intent did not notice this; it is not the language's doing.
- The intent says the ship calls you Captain "until you wear the captain's suit" in one place and "when everything is on" in another. The story does the second.
- Hydroponics became the Garden Deck (F34).
- The two doors of the airlock may not both be open. That was not in the intent.
- Okafor tells you about the hiss before she gives you the gun, in one speech, so that she can leave sooner. She does not mention the handle until she is asked.
- Dr Bell's calls are made "to the whole ship" and do not change when you are beside her (F8).

### F1 — Fore, aft, port and starboard
- Kind: said-awkwardly
- Topic: world/exits-and-blocked-exits
- Construct: exit directions other than the compass
- Found by: writer
- Wanted: Aboard ship the four ways are fore, aft, port and starboard, in the source as well as in play.
- First attempt:
```chord
create the Fore Spine
  a room
  fore to the Flight Deck
  port to the Captain's Cabin
```
- What happened: "Trait `fore to the flight deck` is not declared (`define trait fore to the flight deck`) and is not a v1 adjective." The message does not say that `fore` is not a direction. The way that works is `extend action going` with `fore` and an indented `means direction north`. The guide explains `means` for a story's own actions and never says it can turn a new word into a compass direction.
- Final form: e018-airless.story:245
```chord
  north to the Fore Spine
  south to the Aft Spine through the bulkhead door
```
- Cost: Every exit in the source is written in compass words that no player can see or type, so I translated in my head on every line. Each word needs two grammar lines (`fore` and `go fore`): with only the first, `go fore` answers "I don't understand that." (scratch story).
- Changed the puzzle: no

### F2 — A door on a named way needs an opposite
- Kind: cannot-be-said
- Topic: world/exits-and-blocked-exits
- Construct: passage through a door, from both sides
- Found by: writer
- Wanted: One door between two corridors, gone through by typing `aft` on one side and `fore` on the other.
- First attempt:
```chord
create the Mid Spine
  passage to the Aft Spine through the bulkhead door
    grammar
      [go] aft
  end passage

create the Aft Spine
  passage to the Mid Spine through the bulkhead door
    grammar
      [go] fore
  end passage
```
- What happened: "`bulkhead door` is already wired by `Mid Spine`'s `passage:go-aft` line (line 115) — the only legal second reference is the exact mirror (`? to the Mid Spine through the bulkhead door` in `Aft Spine`), stated at most once." A passage has no mirror, so the `?` in the message can never be filled in, and the return passage it refuses is just what it seems to ask for.
- Final form: e018-airless.story:246
```chord
  south to the Aft Spine through the bulkhead door
```
- Cost: All the passages were given up for compass exits and new words for them (F1).
- Changed the puzzle: no

### F3 — Taking north away
- Kind: said-awkwardly
- Topic: vocabulary/remove-from-action
- Construct: remove a direction word from going
- Found by: writer
- Wanted: There is no north aboard, so no way of saying it should work.
- First attempt:
```chord
remove from action going
  north
```
- What happened: `north` then answers: I don't know the verb "north". But `n` and `go north` still moved the player. `n` can be removed by its own line. `go north` I left: it still walks to the Fore Spine (card `compass-left`).
- Final form: e018-airless.story:121
```chord
remove from action going
  north
  n
  south
  s
  east
  e
  west
  w
```
- Cost: Eight lines for four words, and one hole left in them.
- Changed the puzzle: no

### F4 — The word the player types is the word I wrote
- Kind: read-well
- Topic: vocabulary/remove-from-action
- Construct: means direction
- Final form: e018-airless.story:137
```chord
    fore
      means direction north
```

### F5 — A voice that is in every room
- Kind: cannot-be-said
- Topic: world/people
- Construct: a person present in several rooms
- Found by: writer
- Wanted: The ship's voice can be asked something in any room inside the ship.
- First attempt:
```chord
create the ship's voice
  a person, scenery
  in the Fore Section, the Midships and the Aft Section
```
- What happened: Regions are refused: "`Fore Section` is not a room — a backdrop's list names the rooms it is present in." With two rooms listed it compiles, and `examine voice` works there, but `ask voice about air` in one of those very rooms answers "The ship's voice is too far away." (scratch story). Seen from everywhere, heard from nowhere, and no diagnostic.
- Final form: e018-airless.story:72
```chord
    move the ship's voice to the player's location when indoors
    move the ship's voice offstage when not indoors
```
- Cost: The voice is carried from room to room behind the player at the end of every turn.
- Changed the puzzle: no

### F6 — A person who is not listed
- Kind: wrong-silently
- Topic: world/kinds-traits-and-settings
- Construct: unlisted on a person
- Found by: writer
- Wanted: The voice is a person you can talk to and is never named in the list of what is here.
- First attempt:
```chord
create the ship's voice aka ship, voice, kittiwake, computer
  a person, unlisted
```
- What happened: It compiled, and the first look said "You can see a ship's voice here." Changing the one word `unlisted` to `scenery` stops it.
- Final form: e018-airless.story:1181
```chord
create the ship's voice aka ship, voice, kittiwake, computer
  a person, scenery
```
- Cost: A person had to be called scenery.
- Changed the puzzle: no

### F7 — A number in a phrase
- Kind: diagnostic-misled
- Topic: world/prose-paragraphs-and-markers
- Construct: counter as a phrase parameter
- Found by: writer
- Wanted: Dr Bell says how many minutes are left.
- First attempt:
```chord
phrase bell-counts-clipped with left = air

bell-counts-clipped:
  "{left} minutes," says Dr Bell.
```
- What happened: "`{left}` in phrase `bell-counts-clipped` is not a declared phrase." The marker is a parameter, passed on the `phrase` line, not a phrase. The form that works is `{number:left}`, which the message does not mention; the guide's `with girth = the pumpkin's tally` never shows the text that prints it. I found it in a table about overriding platform messages.
- Final form: e018-airless.story:26
```chord
    phrase bell-counts-calm with left = air when ticks is 0 and indoors and air is more than 6
```
- Cost: Two scratch stories to learn one marker.
- Changed the puzzle: no

### F8 — A phrase that vanishes when one marker is wrong
- Kind: wrong-silently
- Topic: vocabulary/define-phrase
- Construct: a phrase marker beside a parameter marker
- Found by: writer
- Wanted: The count, and then a few words that appear only when she is in another room.
- First attempt:
```chord
define phrase over-speakers while the player is not in the Sick Bay
  over the speakers
end phrase

bell-counts-calm:
  "{number:left} minutes, for five of us," says Dr Bell{over-speakers}.
```
- What happened: Smallest case, in a scratch story: a phrase that is `{number:left} minutes{over-speakers}.` compiles clean and prints nothing at all, not even the number. Take `{number:left}` out and the same line is an error, `analysis.phrase-in-phrase`. So a `{number:...}` marker switches the check off, and the phrase is lost at run time. A misspelt form, `{word:left} minutes.`, is lost in the same way with no word said. The rule itself (one phrase cannot hold another) also cost me the optional words.
- Final form: e018-airless.story:1259
```chord
    "{number:left} minutes, for five of us," says Dr Bell, to the whole ship.
```
- Cost: She now speaks "to the whole ship" even when the player is beside her.
- Changed the puzzle: no

### F9 — Nine minutes, in words
- Kind: cannot-be-said
- Topic: vocabulary/define-phrase
- Construct: number as a word
- Found by: writer
- Wanted: Dr Bell says "Nine minutes", and "One minute" when it is one. People do not speak in digits.
- First attempt:
```chord
"{word:left} minutes, for five of us," says Dr Bell.
```
- What happened: There is no such form, and it printed nothing (F8). `{number:left}` prints "9 minutes". Eleven phrases would say it properly, for each of her three moods.
- Final form: e018-airless.story:1266
```chord
  bell-counts-last:
    "One," says Dr Bell, to the whole ship, and nothing else.
```
- Cost: She speaks in digits, and one minute needed a phrase of its own so as not to be "1 minutes".
- Changed the puzzle: no

### F10 — Stores with weights
- Kind: cannot-be-said
- Topic: world/scores-live-on-owners
- Construct: adding up the weight of what is in a room
- Found by: writer
- Wanted: Each store has a weight, and a hold knows the weight of what is in it.
- First attempt:
```chord
create the water drum
  a thing, singular, weighs 300
```
- What happened: "Trait `weighs` is not declared". A trait can hold a number, but `raise` takes only a written number (`raise ... by 3`), never a thing's own, so there is no way to add weights up. I made an empty trait for each weight, six open conditions (three weights, two holds), and six `each` blocks that run every turn.
- Final form: e018-airless.story:47
```chord
    each threes-to-port
      raise port-load by 3
    end each
```
- Cost: About fifty lines for one sum, and a new weight means a new trait, two conditions and two blocks.
- Changed the puzzle: no

### F11 — Two holds that weigh the same
- Kind: cannot-be-said
- Topic: behavior/conditions
- Construct: comparing one counter with another
- Found by: writer
- Wanted: The tumble stops when the two holds weigh the same.
- First attempt:
```chord
define condition level: port-load is starboard-load
```
- What happened: Tried with two counters in a scratch story: "`other` is not a state or a known trait." A counter can be held against a written number only. A single counter for the difference was no better, because `between -8 and 8` is refused: "Expected `between <lo> and <hi>`."
- Final form: e018-airless.story:114
```chord
define condition level: no carried-store and ((port-load is 4 and starboard-load is 4) or (port-load is 3 and starboard-load is 3) or (port-load is 2 and starboard-load is 2) or (port-load is 1 and starboard-load is 1))
```
- Cost: Every equal pair is written out by hand, and the list has to be changed when the weights do.
- Changed the puzzle: no

### F12 — What is in a room when somebody carries it
- Kind: wrong-silently
- Topic: behavior/conditions
- Construct: is in, for a thing the player carries
- Found by: writer
- Wanted: A store counts for a hold once it has been put down there.
- First attempt:
```chord
define condition ones-to-port: it is a one-hundred and it is in the Port Hold
```
- What happened: The puzzle solved itself: walking into the Port Hold with the core box still in hand printed "The drag in your stomach eases, and stops." before it was dropped. `is in` is true of what the player is carrying in that room, and the guide says only that it "tests location".
- Final form: e018-airless.story:106
```chord
define condition ones-to-port: it is a one-hundred and it is in the Port Hold and not the player has it
```
- Cost: `and not the player has it` on six conditions.
- Changed the puzzle: no

### F13 — Something in a hole
- Kind: platform-defect
- Topic: world/placing-and-wearing
- Construct: put in and put on, for a supporter
- Found by: writer
- Wanted: The player covers the hole, typing `put plate on hole` or `put plate in hole`.
- First attempt:
```chord
create the hole
  a supporter, singular, scenery, leaky
```
- What happened: `put plate in hole` answers "You can't insert things into the hole." Conditions say the plate `is in the hole`, so the language calls it in and the game refuses the word. Adding `put the item in the supporter` to `putting` did not help: the action itself refuses with `putting.not_container`. The derived tests type `put patch plate in hole` for the clause and fail for the same reason, for the hole and for the tank valve. Both clauses work in play.
- Final form: e018-airless.story:791
```chord
  after the player putting the patch plate
    phrase plate-claps-on
  end after
```
- Cost: A natural command is refused, and two derived tests are accepted as failures.
- Changed the puzzle: no

### F14 — Everything but the plate
- Kind: wrong-silently
- Topic: behavior/what-a-clause-can-bind
- Construct: a general clause beside one that names the other noun
- Found by: writer
- Wanted: Anything put over the hole is sucked away, except the plate.
- First attempt:
```chord
on the player putting
  refuse sucked-away
end on

on the player putting the patch plate
  phrase plate-claps-on
end on
```
- What happened: In a scratch story both clauses compile side by side, and the general one answers for the plate as well, so the plate can never go on. Nothing says that one hides the other, and there is no way to say "anything else".
- Final form: e018-airless.story:780
```chord
  holds 1
  states: whistling, sealed
```
- Cost: Dropped. Putting the sealant gun over the hole answers "You put the sealant gun on the hole.", and it sits there against the vacuum.
- Changed the puzzle: no

### F15 — A captain who forgets what happened
- Kind: cannot-be-said
- Topic: characters-and-conversation/memory
- Construct: knowledge of an event that fades
- Found by: writer
- Wanted: Told about the strike, he understands, and a few turns later he has lost it.
- First attempt:
```chord
knows the-strike, told, certain, for 6 turns
```
- What happened: "Unexpected trailing text in the `knows` line: `6`." and "`for` is not a `knows` slot". People, things and rooms can fade from memory (`remembers for 12 turns`), but what happened cannot, and there is no `make Captain Ruiz forget the strike` for a topic.
- Final form: e018-airless.story:1008
```chord
  when lucid expires
    change Captain Ruiz to adrift
    phrase captain-drifts when the player is in the Sick Bay
  end when
```
- Cost: A state, a timer with five named turns nobody will read, and a clause for when it runs out, all to forget one fact.
- Changed the puzzle: no

### F16 — A captain who forgets a face
- Kind: read-well
- Topic: characters-and-conversation/memory
- Construct: remembers for n turns
- Final form: e018-airless.story:566
```chord
    phrase captain-has-forgotten-you when the player has seen Captain Ruiz and not Captain Ruiz remembers the player
```

### F17 — Nobody junior goes outside
- Kind: cannot-be-said
- Topic: characters-and-conversation/principles
- Construct: a principle in the story's own words
- Found by: writer
- Wanted: He holds to one rule: nobody junior goes outside.
- First attempt:
```chord
never sends a junior outside
```
- What happened: "`sends a junior outside` is not an act category — the vocabulary: betrays a confidence, lies, harms, steals, breaks a promise, abandons, trespasses." Moods and personality words can be added with a `define`; principles cannot. The two lines I kept change nothing the player can see. The rule itself is only a topic row.
- Final form: e018-airless.story:1001
```chord
  never abandons
  protects Nessa
```
- Cost: The principle is a line of speech, not something he holds to.
- Changed the puzzle: no

### F18 — Twenty turns until the section is empty
- Kind: said-awkwardly
- Topic: flow/timers
- Construct: timer of a given length
- Found by: writer
- Wanted: The aft section takes about twenty turns to empty, with a warning on the way.
- First attempt:
```chord
define timer leaking for the Aft Section
  20 turns
end timer
```
- What happened: "Expected a state name (one word), `meanwhile`, or `interrupted one chance in <n>` inside `define timer`." Twenty turns would be twenty invented names. I used a counter set to 20 and lowered in the header each turn, with its warnings gated on numbers.
- Final form: e018-airless.story:34
```chord
  on every turn while leaking
    lower pressure by 1
```
- Cost: What I think of as one timer is a counter, a condition and six gated lines in the story header, far from the Aft Section.
- Changed the puzzle: no

### F19 — The state of a machine
- Kind: cannot-be-said
- Topic: flow/state-machines
- Construct: reading a machine's state in a condition
- Found by: writer
- Wanted: The aft section's air is a machine, empty, filling or full, and doors and people answer to the state it is in.
- First attempt:
```chord
on every turn while lock-cycle is vented
  phrase no-air
end on
```
- What happened: "No entity named `lock-cycle`." and "`vented` is not a state or a known trait." (scratch story). A machine can act, but nothing outside it can ask where it is. The guide does not say so.
- Final form: e018-airless.story:235
```chord
create the Aft Section
  a region
  states, reversible: airless, filled
```
- Cost: The air, which is the real machine of the story, is a state on a region. The machine is left with the airlock's two lines of text.
- Changed the puzzle: no

### F20 — The lock gives up its air
- Kind: read-well
- Topic: flow/state-machines
- Construct: a machine moved by opening and closing a door
- Final form: e018-airless.story:215
```chord
  state pressed
    when opening the outer: vented
```

### F21 — Business that stops when you turn to someone else
- Kind: wrong-silently
- Topic: characters-and-conversation/manner
- Construct: manner beats with two people in the room
- Found by: writer
- Wanted: Dr Bell does some small thing each time she answers.
- First attempt:
```chord
define manner for Dr Bell
  when Dr Bell is calm:
    beat "She writes a figure on the back of her hand."
```
- What happened: Ask Dr Bell first and every answer has its beat. Speak to the captain first, then to her, and she has none. Smallest case, in a scratch story: `ask rudd about pie`, `ask bell about pie` gives the reply with no beat; four turns later, with that conversation lapsed, the beat is back. The conversation seems to stay with whoever was spoken to first, although each question names its hearer.
- Final form: e018-airless.story:1073
```chord
  when Dr Bell is composed:
    beat "She writes a figure on the back of her hand."
```
- Cost: In the Sick Bay, where the captain keeps the talk alive, she may never move at all.
- Changed the puzzle: no

### F22 — A flat voice
- Kind: wrong-silently
- Topic: characters-and-conversation/manner
- Construct: voice in a manner
- Found by: writer
- Wanted: The ship's voice sounds flat, and Dr Bell sounds clipped, without the words being written twice.
- First attempt:
```chord
define manner for the ship's voice
  when the ship's voice is calm:
    voice flat
end manner
```
- What happened: The replies print just as they do without it: "11 minutes, Engineer," says the ship. In a scratch story `voice clipped` for a second person changed nothing in the text either. The guide says it "colors the delivery", and not where that would be seen.
- Final form: e018-airless.story:1190
```chord
define manner for the ship's voice
  when the ship's voice is calm:
    voice flat
end manner
```
- Cost: Dr Bell's clipped answers are written out as separate phrases.
- Changed the puzzle: no

### F23 — Dr Bell as the air runs down
- Kind: wrong-silently
- Topic: characters-and-conversation/mood
- Construct: change mood
- Found by: writer
- Known: K2
- First attempt:
```chord
on every turn while air is at most 3
  change mood to panicked
end on
```
- Final form: e018-airless.story:1069
```chord
    change Dr Bell to frightened
```

### F24 — The clause that hands you a gun by name
- Kind: platform-defect
- Topic: characters-and-conversation/goals
- Construct: give to the player, in a goal
- Found by: writer
- Wanted: Okafor gives you the sealant gun.
- First attempt:
```chord
give the sealant gun to the player
```
- What happened: The game says "Okafor gives the sealant gun to Nessa." The player is "you" in every other line. Dr Bell giving a bean in a scratch story does the same.
- Final form: e018-airless.story:754
```chord
    give the sealant gun to the player
```
- Cost: The player learns her own name from a stranger's sentence, once.
- Changed the puzzle: no

### F25 — Ito gets up
- Kind: read-well
- Topic: characters-and-conversation/goals
- Construct: goal that says a line and walks away
- Final form: e018-airless.story:1128
```chord
    active when steady and Ito is not in the Sick Bay and the player has the heated gloves
    say ito-leaves
    move to the Sick Bay
```

### F26 — Speaking first, once
- Kind: wrong-silently
- Topic: characters-and-conversation/goals
- Construct: a goal that starts again
- Found by: writer
- Wanted: When you first come in and say nothing, Dr Bell speaks first.
- First attempt:
```chord
goal speak-first, high
  active when the player is in the Sick Bay
  say bell-first to the player
end goal
```
- What happened: She said the same four sentences on every visit, "Mind his feet" included. A finished goal begins again as soon as its condition is true again. The guide says neither that it does nor how to have it happen once; clauses have `, once` and goals do not.
- Final form: e018-airless.story:1237
```chord
define phrase bell-first, stopping
```
- Cost: The phrase had to become a stopping list with things to say on later visits.
- Changed the puzzle: no

### F27 — What the clause's refusal says
- Kind: read-well
- Topic: behavior/requirements
- Construct: must wear
- Final form: e018-airless.story:855
```chord
    the player must wear the cooling liner: suit-needs-liner
```

### F28 — Two values in one phrase
- Kind: diagnostic-misled
- Topic: vocabulary/define-phrases
- Construct: more than one with on a phrase line
- Found by: writer
- Wanted: The ship gives the minutes and your rank in one line.
- First attempt:
```chord
phrase voice-air with left = air and rank = "Engineer" when not the player wears the captain's suit
phrase voice-air with left = air and rank = "Captain" when the player wears the captain's suit
```
- What happened: "This row already has an unconditional response `voice-air` (line 1157) — one default per row; give `voice-air` a `when`." Both lines had a `when`. The fault was the `and`: a second value needs a second `with`. `and` is how `emit` joins its fields, so it was the natural guess. On the gauge's phrase, outside a topic row, the same `and` was not reported in that compile.
- Final form: e018-airless.story:1198
```chord
    phrase voice-air with left = air with rank = "Captain" when the ship's voice is fooled
```
- Cost: I looked at the conditions, which were right, and found the answer in the grammar file.
- Changed the puzzle: no

### F29 — Typing a code on a keypad
- Kind: read-well
- Topic: vocabulary/define-action
- Construct: comparing the rest of the line with a string
- Final form: e018-airless.story:203
```chord
  phrase code-accepted when the code is "296"
```

### F30 — One topic, two answers
- Kind: said-awkwardly
- Topic: behavior/topic-tables
- Construct: phrase lines for two states of another thing
- Found by: writer
- Known: K16
- First attempt:
```chord
phrase voice-lock when the keypad is holding
phrase voice-lock-released when the keypad is released
```
- Final form: e018-airless.story:1201
```chord
    phrase voice-lock-released when the keypad is not holding
```

### F31 — Dressed as the captain
- Kind: said-awkwardly
- Topic: tooling/sharpee-test
- Construct: testing that a garment is worn
- Found by: writer
- Wanted: The puzzle is solved when the last piece of the suit is on.
- First attempt:
```chord
the helmet is worn
```
- What happened: As a claim on a card: "State assertion failed: the helmet is worn. the helmet: declares no states". `worn` is one of the platform's own words and a condition in the story can read it; the test tree cannot. `helmet.worn = true` read "undefined".
- Final form: e018-airless.story:500
```chord
    change the ship's voice to fooled when suited
```
- Cost: A state on the ship's voice, which says the same as the named condition `suited` and has to be put back by hand in two `after` clauses.
- Changed the puzzle: no

### F32 — Derived tests that undress in the wrong place
- Kind: platform-defect
- Topic: tooling/sharpee-test
- Construct: derived tests for taking off a garment
- Found by: writer
- Wanted: The helmet and the gloves cannot be taken off outside.
- First attempt:
```chord
refuse when in-the-open: not-out-here
```
- What happened: For the gloves the derived test arranged `player.location = hull`, which is the region and not a room in it, and put the gloves on the ladder. Then: "parse failure: Validation failed: ENTITY_NOT_FOUND". The two tests for `after the player taking_off` fail with the same words. In play all of them work (cards `no-air-out-here` and the branch `undress`).
- Final form: e018-airless.story:1163
```chord
    refuse when in-the-open: not-out-here
  end on

  after the player taking_off
    change the ship's voice to watchful
  end after
```
- Cost: Three derived failures accepted.
- Changed the puzzle: no

### F33 — A window with only a changing view
- Kind: wrong-silently
- Topic: world/per-entity-phrase-overrides
- Construct: phrase detail without a description
- Found by: writer
- Wanted: What the window shows depends on whether the ship is tumbling, and there is nothing else to say about it.
- First attempt:
```chord
create the wide window
  a thing, singular, scenery
  in the Flight Deck

  phrase detail while tumbling:
    The stars go past in long scratches.
```
- What happened: It printed "The wide window is just a wide window. The stars go past in long scratches, over and over, always the same ones." With no description the platform supplies one, and then adds the detail after it.
- Final form: e018-airless.story:426
```chord
create the wide window aka window, stars
  a thing, singular, scenery
  in the Flight Deck

  It fills the whole nose of the ship.
```
- Cost: A sentence written to keep the platform's own from printing.
- Changed the puzzle: no

### F34 — A room with no article
- Kind: diagnostic-misled
- Topic: world/creating-things
- Construct: placing a thing in a room named without the
- Found by: writer
- Wanted: A room called simply Hydroponics.
- First attempt:
```chord
create Hydroponics
  a room

create the bean racks
  a thing, plural, scenery
  in Hydroponics
```
- What happened: "Trait `in hydroponics` is not declared (`define trait in hydroponics`) and is not a v1 adjective." `up to Hydroponics` was fine two lines away. `in the Hydroponics` works, and the message never hints that an article is what is missing. `in Okafor`, for something she holds, gets the same message, where the word wanted is `carries`.
- Final form: e018-airless.story:292
```chord
create the Garden Deck aka hydroponics, garden
```
- Cost: The room has another name.
- Changed the puzzle: no

### F35 — The gloves and the outer door between them
- Kind: read-well
- Topic: behavior/refusals
- Construct: refuse when a door is open
- Final form: e018-airless.story:904
```chord
    refuse when the inner door is open: other-door-open
```

### F36 — Foam out of a battery
- Kind: wrong-silently
- Topic: vocabulary/define-action
- Construct: an optional tool slot read in a trait's clause
- Found by: reader
- Wanted: The hole is sealed with the sealant gun, whether or not the player names it.
- First attempt: the line the intent suggests, "seal it with the sealant gun"
```chord
    the player must have the sealant gun: no-sealant
    the tool must be the sealant gun: no-sealant
```
- What happened: As finished, the clause never reads `the tool`, and nothing warns that the slot is unused. With the gun in hand, `seal hole with plate` and `seal hole with batteries` both print "You run a collar of foam round the plate." (scratch copy). With the second line above, both are refused, but plain `seal hole` then prints "One of the story's rules failed here: Context value `tool` is not bound here." (scratch copy). It compiled with no word that two of the four grammar lines leave the tool empty.
- Final form: e018-airless.story:182
```chord
    the player must have the sealant gun: no-sealant
```
- Cost: Either any object at all works as the tool, or the short command breaks.
- Changed the puzzle: no

### F37 — Dr Bell keeps quiet so the captain can speak
- Kind: wrong-silently
- Topic: characters-and-conversation/initiative
- Construct: on silence with two people in the room
- Found by: reader
- Wanted: Dr Bell murmurs now and then, and the captain goes on giving his old orders.
- First attempt: from the compile log, before compile 5
```chord
  on silence, when Dr Bell is calm:
    phrase bell-idle-calm
```
- What happened: With the extra condition taken off again (scratch copy), `ask bell about ito` and then waiting gives "Slow breaths" on every silence. `ask captain about orders` gets its answer, and the next silences still go to her; the captain's own line never comes. Speak to the captain first and it is the other way about: only he fills them. The silence belongs to whoever was spoken to first. F21 looks like the same rule at work on beats.
- Final form: e018-airless.story:1083
```chord
  on silence, when Dr Bell is composed and Captain Ruiz is clear-headed:
    phrase bell-idle-calm
```
- Cost: Dr Bell's calm line depends on the captain's state of mind, which has nothing to do with it. The clipped and frightened lines have no such condition, so by the same rule she can still keep him quiet below seven minutes.
- Changed the puzzle: no

### F38 — A captain who waits to be asked
- Kind: wrong-silently
- Topic: characters-and-conversation/initiative
- Construct: on silence before any conversation
- Found by: reader
- Wanted: He gives orders that were right an hour ago.
- First attempt: the line the intent suggests, and the one the story has
```chord
  on silence, when Captain Ruiz is adrift:
    phrase captain-old-orders
```
- What happened: Walk in and wait six turns, and he says nothing (scratch copy, the story unchanged). Ask him one question, and two turns later he begins: "Is the lab ready?" The guide says `on silence` is for when "a conversation has gone quiet", and does not say that a room where nobody has yet spoken never counts. Dr Bell has just said "He'll give you orders."
- Final form: e018-airless.story:1022
```chord
  on silence, when Captain Ruiz is adrift:
    phrase captain-old-orders
```
- Cost: The captain's main trait is hidden from a player who does not speak to him. The play script never shows one of his unasked orders.
- Changed the puzzle: no

### F39 — Prose that stays as it was
- Kind: two-ways
- Topic: world/prose-paragraphs-and-markers
- Construct: description that changes with a state
- Found by: reader
- Wanted: Ito is at the stick until the tumble stops, and then he sits with the captain.
- First attempt: the way the story does it, a fixed description and an added detail
```chord
  A small man wedged into the right-hand seat, with both hands on the stick.

  phrase detail while Ito wears the heated gloves:
    He is wearing a pair of heated gloves against the frost.
```
- What happened: `phrase detail` can only add a sentence. In the Sick Bay `examine ito` still says "wedged into the right-hand seat, with both hands on the stick" (scratch copy, the story unchanged). In the winning play "things that were sliding lie still", and the next visit to the Fore Spine says "Loose paper is sliding along the walls." The Port Hold is "Empty floor" with a water drum listed under it. A plainer form was there: a marker in the description, such as `{paper-slides}`, naming a `define phrase paper-slides while tumbling`. Two of those, one for each state, compiled and printed the right sentence (scratch copy). It is documented under vocabulary/define-phrase. The pages an author reads for descriptions show `phrase detail while`, or a marker that only cycles.
- Final form: e018-airless.story:1116
```chord
  A small man wedged into the right-hand seat, with both hands on the stick.
```
- Cost: At least four descriptions are untrue after the third puzzle. The same form would have spared the sentence written for the window in F33.
- Changed the puzzle: no

### F40 — If the hatch is shut, then all of this
- Kind: cannot-be-said
- Topic: flow/select-on-a-value
- Construct: one condition over several statements
- Found by: reader
- Wanted: Open the wheel with the hatch open and a minute is lost; with the hatch shut the section fills.
- First attempt: the shape the intent suggests
```chord
    select on the lab hatch's state
      when open
        phrase wheel-roars
        lower air by 1
      when closed
        set pressure to 20
        change the Aft Section to filled
    end select
```
- What happened: "`open` is not a declared state of lab hatch." (scratch copy). `select on` takes declared states, and a door's own open and closed are not among them, nor is any condition. So each statement carries the condition again: `when the lab hatch is closed` six times here, `when the Aft Section is filled` four times in the lever's clause, and `when the code is not "296"` four times in the keypad's.
- Final form: e018-airless.story:379
```chord
    raise fillings by 1 when the lab hatch is closed
    phrase wheel-fills when the lab hatch is closed and fillings is 1
    phrase wheel-fills-again when the lab hatch is closed and fillings is more than 1
    lower air by 1 when the lab hatch is closed and fillings is more than 1
    set pressure to 20 when the lab hatch is closed
    change the Aft Section to filled when the lab hatch is closed
```
- Cost: Two outcomes are spread over eight lines, and their order matters. In the lever's clause the line that empties the section must come last, or the lines after it stop being true.
- Changed the puzzle: no

### F41 — One minute every twelve turns
- Kind: said-awkwardly
- Topic: flow/sequences
- Construct: something that happens every n turns
- Found by: reader
- Wanted: One minute passes every twelve turns.
- First attempt: the line the intent suggests
```chord
  every 12 turns
    lower air by 1
  end every
```
- What happened: "Expected `key: value` in the story header." (scratch copy). The primer lists `every N turns` as a removed form and points to `define sequence`, but its steps run once each. A second counter does it: raised, tested, and set back to 0 each time round.
- Final form: e018-airless.story:23
```chord
    raise ticks by 1
    lower air by 1 when ticks is at least 12
    set ticks to 0 when ticks is at least 12
```
- Cost: A counter that is only a clock. `ticks is 0` then has to stand for "a minute has just gone" on five more lines, and the first three must stay in this order.
- Changed the puzzle: no

### F42 — Calm, clipped, frightened, by the number
- Kind: said-awkwardly
- Topic: behavior/conditions
- Construct: a person's state that follows a counter
- Found by: reader
- Wanted: She begins calm, at six minutes she is clipped, and at three she is frightened.
- First attempt: from the compile log, before compile 10
```chord
  on every turn while air is at most 6 and air is more than 3
    change mood to anxious
  end on
```
- What happened: The mood would not hold (F23), so three states took its place, and three clauses set one of them every turn. Nothing ties a state to a range of a counter. The limits 6 and 3 are written out in those clauses, again in the header for her count, and again on the topic row for air.
- Final form: e018-airless.story:1060
```chord
  on every turn while air is more than 6
    change Dr Bell to composed
  end on

  on every turn while air is at most 6 and air is more than 3
    change Dr Bell to clipped
  end on

  on every turn while air is at most 3
    change Dr Bell to frightened
  end on
```
- Cost: One sentence of the intent is in three places, nine lines, that have to be changed together. A named condition for each range would shorten the lines but not remove any.
- Changed the puzzle: no

### F43 — Here, take this
- Kind: said-awkwardly
- Topic: characters-and-conversation/goals
- Construct: speaking and giving in one turn
- Found by: reader
- Wanted: She gives you the sealant gun, tells you she can hear a hiss below, and then goes forward.
- First attempt: from the compile log, before compile 5
```chord
    say okafor-relief to the player
    give the sealant gun to the player
    say okafor-hiss to the player
    move to the Galley
```
- What happened: Each step of a goal takes a turn, as the guide says, so this plan took four turns while the air leaked. The two speeches became one. She now says "before you squirt this at it" a turn before she hands anything over, and the player has to wait for the gun.
- Final form: e018-airless.story:753
```chord
    say okafor-relief to the player
    give the sealant gun to the player
    move to the Galley
```
- Cost: Her order of business is reversed, and her word about the tank handle moved to a topic the player must think to ask about.
- Changed the puzzle: no

### F44 — Port and starboard taken away twice
- Kind: two-ways
- Topic: vocabulary/remove-from-action
- Construct: taking a word from another action
- Found by: reader
- Wanted: `port` and `starboard` are ways to walk.
- First attempt: the words added to going, with nothing removed
```chord
extend action going
  grammar
    port
      means direction west
```
- What happened: The `remove` block came in after compile 1 refused `port` in a `define action`: "`port` is already the standard `steering` grammar". Once the words were in `extend action going` it was no longer needed. With the block deleted the story is gate-clean and `port` still walks to the Sick Bay (scratch copy). The extend-action page gives both ways, and the compiler does not say that a removal has become idle.
- Final form: e018-airless.story:131
```chord
remove from action steering
  port
  starboard
```
- Cost: Three lines that do nothing, and look as if they must.
- Changed the puzzle: no

### F45 — When somebody opens the tap
- Kind: wrong-silently
- Topic: behavior/on-and-after
- Construct: on the player opening, for a thing that is not openable
- Found by: reader
- Wanted: Opening the garden valve gives one minute back.
- First attempt: the word the intent uses
```chord
  on the player opening
```
- What happened: The finished story answers only `turn tap`; `open tap` gets "The green tap can't be opened." (scratch copy, the story unchanged), though the green pipe says it works "when somebody opens the tap". With `on the player opening`, alone or beside `turning`, the story is gate-clean and `open tap` still gets that same line (scratch copy). Only the failed derived test shows it: "the standard action refused first: if.action.opening.not_openable". A `pulling` or `pushing` clause needs no such trait word, as the lever shows.
- Final form: e018-airless.story:394
```chord
  on the player turning
```
- Cost: The verb the story's own prose uses is refused, for the tap and for the wheel.
- Changed the puzzle: no

### F46 — The same card, written twice
- Kind: said-awkwardly
- Topic: world/kinds-traits-and-settings
- Construct: readable with text beside a description
- Found by: reader
- Wanted: `read card` and `examine card` both show what is printed on it.
- First attempt: the line the intent of the card suggests
```chord
  a thing, singular, scenery, readable
```
- What happened: `readable` alone compiles, and `read card` prints "The printed card reads:" and nothing after it. With the text and no description, as tried on the captain's log, `examine log` says "The captain's log is just a captain's log." (both scratch copy). So the words are written out twice, on the card and on the log.
- Final form: e018-airless.story:328
```chord
  a thing, singular, scenery, readable with text "AFT AIR. BEFORE OPENING, SEE THAT EVERY HATCH AFT IS SHUT. AIR GOES WHERE IT CAN."
  in the Valve Station

  AFT AIR. BEFORE OPENING, SEE THAT EVERY HATCH AFT IS SHUT. AIR GOES WHERE
  IT CAN.
```
- Cost: Two clues are each kept in two copies.
- Changed the puzzle: no

### F47 — Okafor goes without a word
- Kind: platform-defect
- Topic: characters-and-conversation/goals
- Construct: a person walking in or out
- Found by: reader
- Known: K18
- First attempt: the line in the story
```chord
    move to the Galley
```
- Final form: e018-airless.story:755
```chord
    move to the Galley
```

### F48 — Ask it where?
- Kind: platform-defect
- Topic: behavior/topic-tables
- Construct: asking a person a question in ordinary words
- Found by: reader
- Wanted: You can always find out how much is left, by asking the ship.
- First attempt: the topic row, and the question a player would type
```chord
  about "air", "oxygen", "minutes":
```
- What happened: `ask ship how much air is left` answers "Ask it where?", and so do `ask ship how much air` and `ask ship what time it is` (scratch copy, the story unchanged). Only `ask ship about air` works. The reply does not mention `about`, and nobody asked where.
- Final form: e018-airless.story:1196
```chord
  about "air", "oxygen", "minutes":
```
- Cost: The one command the player most needs has to be guessed from a reply that points elsewhere.
- Changed the puzzle: no
