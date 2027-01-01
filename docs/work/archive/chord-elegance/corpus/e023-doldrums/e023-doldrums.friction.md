# Friction log: The Doldrums

### F1 — Going fore and aft aboard a ship
- Kind: said-awkwardly
- Topic: world/exits-and-blocked-exits
- Construct: exits in directions the story names itself (fore, aft, port, starboard)
- Found by: writer
- Wanted: Aboard, you go fore and aft, port and starboard, and the compass belongs to the wheel.
- First attempt:
```chord
create the Waist
  a room
  fore to the Foredeck
  aft to the Quarterdeck
```
- What happened: "Trait `fore to the foredeck` is not declared (`define trait fore to the foredeck`) and is not a v1 adjective." The message never says it was read as a direction that does not exist, and its fix-it is nonsense. `extend action going` with `means direction north` works perfectly for the player, but no guide page I was given shows `means`; I found it in the EBNF.
- Final form: e023-doldrums.story:90
```chord
extend action going
  grammar
    [go] fore or forward
      means direction north
    [go] aft
      means direction south
    [go] port or larboard
      means direction west
    [go] starboard
      means direction east
```
- Cost: The map is written in compass words that are not true of the ship, and `north` still walks the player forward.
- Changed the puzzle: no

### F2 — The compass steers the ship from every room aboard
- Kind: said-awkwardly
- Topic: world/sailing
- Construct: commands: compass on a vehicle with rooms aboard
- Found by: writer
- Wanted: At the wheel you steer by the compass; elsewhere aboard you walk about.
- First attempt:
```chord
  commands: naval, compass
```
- What happened: With `compass` in the list nobody can walk: in the Waist, `fore` answers "You steer the Constance north." and `up` answers "You can't steer the Constance that way." With `naval` alone walking works, but `steer southwest` is refused, though the sailing page says a compass word names its bearing. Either set steers from any room, so the wheel has to be guarded in a clause.
- Final form: e023-doldrums.story:83
```chord
  on the player steering
    the player must be in the Quarterdeck: not-at-the-wheel
    refuse when dead-calm: no-wind-to-steer-by
  end on
```
- Cost: No steering by compass word; a guard clause; an overridden message to teach "port 90".
- Changed the puzzle: yes, the player steers in degrees

### F3 — Mr Dace makes his rounds for ever
- Kind: wrong-silently
- Topic: characters-and-conversation/goals
- Construct: a goal that repeats
- Found by: writer
- Wanted: Mr Dace goes down to count, comes up to write, over and over.
- First attempt:
```chord
  goal walk-the-rounds, low
    active when Mr Dace is counting
    move to the Water Tier
    act dace-counts
    move to the Quarterdeck
  end goal
```
- What happened: He did it once and stood on the quarterdeck for the rest of the game. A goal whose condition stays true does not run again, and the page does not say so. It runs again only when the condition goes false and then true, so I needed two goals, two states and two room clauses to flip them.
- Final form: e023-doldrums.story:248
```chord
  after Mr Dace entering while Mr Dace is counting
    change Mr Dace to writing
    phrase dace-counts when the player is in the Water Tier
  end after
```
- Cost: Two goals, two states, two clauses on rooms he passes through.
- Changed the puzzle: no

### F4 — Dace signs the book when he has counted for himself
- Kind: said-awkwardly
- Topic: characters-and-conversation/goals
- Construct: changing a state in a goal step
- Found by: writer
- Wanted: He counts, signs, finds you and hands it over.
- First attempt:
```chord
  goal check-the-count, high
    active when Mr Dace is checking
    move to the Water Tier
    act dace-strikes
    change the tally book to signed
    seek the player
    give the tally book to the player
  end goal
```
- What happened: A goal step cannot be `change`; the listed steps are the only ones. The way round is a story action whose words are the step, and a trait with one carrier to answer it. The rest of the goal reads very well.
- Final form: e023-doldrums.story:527
```chord
define trait signable
  states: doubtful, signed

  on Mr Dace signing
    change it to signed
  end on
end trait
```
- Cost: A trait and an action that exist to flip one state.
- Changed the puzzle: no

### F5 — A boy who whistles when nobody has spoken to him for a while
- Kind: said-awkwardly
- Topic: characters-and-conversation/initiative
- Construct: on silence outside a conversation
- Found by: writer
- Wanted: When nobody speaks to him for a while he begins to whistle.
- First attempt:
```chord
define initiative for Tolly
  on silence:
    play sound whistling
end initiative
```
- What happened: `on silence` is only about a conversation that has gone quiet, so it cannot mean a boy left alone. A timer that every question restarts does it, and reads fairly well, but its seven states are there only to be counted.
- Final form: e023-doldrums.story:643
```chord
define timer nerves for Tolly
  quiet
  still
  steady
  shifting
  fidgeting
  humming
  pursing
end timer
```
- Cost: A timer with seven invented state names, and two clauses.
- Changed the puzzle: no

### F6 — Threatening the bosun costs two turns of your time
- Kind: said-awkwardly
- Topic: flow/timers
- Construct: moving a timer on by more than one turn
- Found by: writer
- Wanted: The threat costs you two of the twelve turns.
- First attempt:
```chord
define timer the-rail
  ...
end timer

  after the player threatening
    step the-rail twice
  end after
```
- What happened: A timer can be started, stopped, restarted, reset or interrupted, and never hurried. A bargain with a clock therefore cannot be a timer, so the countdown is a counter lowered by hand each turn.
- Final form: e023-doldrums.story:14
```chord
  on every turn while accused
    lower patience by 1
    phrase rail-eight when patience is 8
    phrase rail-four when patience is 4
    phrase rail-one when patience is 1
    lose boy-overboard when patience is 0
  end on
```
- Cost: A hand-made timer; every warning tests a number.
- Changed the puzzle: no

### F7 — Any two proofs of the three
- Kind: said-awkwardly
- Topic: behavior/conditions
- Construct: at least two of several conditions
- Found by: writer
- Wanted: Any two of wax, cup and witness are enough.
- First attempt:
```chord
define condition enough-proof: at least 2 of (the player has the wax, the player has the silver cup, Mother Okoro is unburdened)
```
- What happened: There is no counting over conditions. A story-wide counter is raised in three places, each guarded by a `first time` block. It counts what was once found, not what you hold.
- Final form: e023-doldrums.story:624
```chord
define condition captain-will-answer: proofs is at least 2 and in-private
```
- Cost: A counter and three guarded raises.
- Changed the puzzle: no

### F8 — One trait answers for eight casks, and its line names the one struck
- Kind: read-well
- Topic: world/kinds-traits-and-settings
- Construct: one trait on several things, phrase with a value
- Final form: e023-doldrums.story:461
```chord
define trait water-cask
  states: plain, chalked

  on the player attacking, sounding
    the player must have the mallet: knuckles
    raise casks-struck by 1 when it is plain
    change it to chalked
    phrase it-rings with cask = it when it is a hollow-cask
    phrase it-thuds with cask = it when it is not a hollow-cask
  end on
end trait
```

### F9 — The ship in a dead calm is "in irons"
- Kind: said-awkwardly
- Topic: world/sailing
- Construct: calm: stopped, and the in-irons message
- Found by: writer
- Wanted: In a calm she does not move and the sails hang.
- First attempt:
```chord
    calm: stopped
```
- What happened: "The Constance is in irons." In irons means head to wind; the guide says so too. The same message covers a flat calm, and it came after every order. One message has to serve both, so I refuse all steering in the calm and rewrote the line for the wind case.
- Final form: e023-doldrums.story:1162
```chord
override message going-vehicle-in-irons
  The leading edges of the sails shiver and shake. She is pointing too near the wind, and she stops dead. She must bear away.
end override
```
- Cost: A clause so that the message is never seen in a calm.
- Changed the puzzle: no

### F10 — The sails are quiet, then they shake
- Kind: said-awkwardly
- Topic: world/sailing
- Construct: story every-turn clause beside a vehicle step
- Found by: writer
- Wanted: Each turn under way the sails tell how she lies.
- First attempt:
```chord
  on every turn while blowing and the Constance is under way and not the Constance is in irons
    phrase sails-draw
  end on
```
- What happened: On the turn she is sent into the wind the clause runs before the ship's own step, so both lines print: "The sails are full and quiet." and then "The leading edges of the sails shiver and shake." There is no clause for "when she has moved".
- Final form: e023-doldrums.story:22
```chord
  on every turn while blowing and the Constance is under way and not the Constance is in irons and not the Constance is heading southwest
    phrase sails-draw
  end on
```
- Cost: The one wrong heading most players try is excluded by name; another heading within 45 degrees would still contradict itself.
- Changed the puzzle: no

### F11 — A phrase in a room's clause prints wherever the player is
- Kind: wrong-silently
- Topic: behavior/what-a-clause-can-bind
- Construct: phrase in an after clause on a room for another person
- Found by: writer
- Wanted: Mr Dace counts the casks, and you see it if you are there.
- First attempt:
```chord
  after Mr Dace entering while Mr Dace is counting
    change Mr Dace to writing
    phrase dace-counts
  end after
```
- What happened: The player on the quarterdeck read "Mr Dace holds up a candle end and counts the casks with his finger, twice." from three decks below. The page says narration from an absent owner is hidden by default. A goal's `act` line is hidden correctly.
- Final form: e023-doldrums.story:250
```chord
    phrase dace-counts when the player is in the Water Tier
```
- Cost: The room named again inside its own block, in both clauses.
- Changed the puzzle: no

### F12 — People come and go without a word
- Kind: platform-defect
- Topic: characters-and-conversation/goals
- Construct: narration of an NPC walking
- Found by: writer
- Wanted: You see him leave and arrive.
- First attempt:
```chord
    move to the Water Tier
```
- What happened: "You can see Mr Dace here." and on the next turn he is not, with nothing printed. Neither `move to` nor the step `go north` says anything in the room he leaves or the room he enters, though the acting-statement page says the player sees an act in third person.
- Final form: e023-doldrums.story:572
```chord
    act dace-sets-off
    move to the Water Tier
```
- Cost: An extra step and a line for every departure; arrivals are still silent.
- Changed the puzzle: no

### F13 — `go fore` works for the player and not for Mr Dace
- Kind: wrong-silently
- Topic: characters-and-conversation/goals
- Construct: a goal step using words added by extend action
- Found by: writer
- Wanted: He goes fore, down, down and aft.
- First attempt:
```chord
    go fore
    go down
    go down
    go aft
```
- What happened: It compiled. He never moved in 25 turns and nothing was printed. Changing only `go fore` to `go north` and `go aft` to `go south` set him walking. The page says a step is matched against the standard grammar and the story's own.
- Final form: e023-doldrums.story:572
```chord
    act dace-sets-off
    move to the Water Tier
```
- Cost: None after changing to `move to`.
- Changed the puzzle: no

### F14 — The first step of a second goal of equal priority is lost
- Kind: wrong-silently
- Topic: characters-and-conversation/goals
- Construct: two goals of equal priority taking turns
- Found by: writer
- Wanted: He says he is going back up, then goes.
- First attempt:
```chord
  goal go-up-to-write, low
    active when Mr Dace is writing
    act dace-climbs
    move to the Quarterdeck
  end goal
```
- What happened: The line never printed in any run, even with the player beside him, though he did walk. Repeating the `act` step did not help, nor did a lit room. Changing one word, `low` to `medium`, made it print every time. The page says equal priority only settles who goes first between people. I did not find the cause.
- Final form: e023-doldrums.story:576
```chord
  goal go-up-to-write, medium
    active when Mr Dace is writing
    act dace-climbs
    move to the Quarterdeck
  end goal
```
- Cost: A priority that means nothing.
- Changed the puzzle: no

### F15 — A captain who goes out by his own door
- Kind: wrong-silently
- Topic: characters-and-conversation/goals
- Construct: move to through a closed door
- Found by: writer
- Wanted: He goes on deck to measure the sun.
- First attempt:
```chord
    move to the Quarterdeck
```
- What happened: The cabin door was closed, and he stayed behind it with nothing said, until the player opened it. Writing `open the cabin door` first would be refused, and retried for ever, whenever it was already open. So the bosun's clause opens the captain's door.
- Final form: e023-doldrums.story:852
```chord
    change the cabin door to open
```
- Cost: A door opened by an unrelated clause in another person's block.
- Changed the puzzle: no

### F16 — Her question is easy, but a counter cannot choose the line
- Kind: diagnostic-misled
- Topic: flow/timers
- Construct: provably exclusive phrases over a counter
- Found by: writer
- Wanted: He says one thing if you have struck fewer than eight and another if eight.
- First attempt:
```chord
    phrase dace-guess when casks-struck is less than 8
    phrase dace-will-check when casks-struck is 8
```
- What happened: "`dace-guess` and `dace-will-check` can both match the same state — response conditions must be provably exclusive." They cannot both match. `is 0` beside `is more than 0` is refused too. The advice to add a `not` works; nothing says that numbers are not reasoned about.
- Final form: e023-doldrums.story:609
```chord
    phrase dace-guess when not all-struck
    phrase dace-will-check when all-struck
    change Mr Dace to checking when all-struck
```
- Cost: A named condition for the number 8.
- Changed the puzzle: no

### F17 — He asks only if you have been at the casks
- Kind: cannot-be-said
- Topic: characters-and-conversation/exchanges
- Construct: when on then asks
- Found by: writer
- Wanted: Before you strike anything he explains; afterwards he asks how many.
- First attempt:
```chord
    then asks how-many when not casks-struck is 0
```
- What happened: "Expected an exchange key after `then asks` — a single kebab-case word naming a `define exchange` of the same owner." The suffix every other statement takes is not allowed here and the message does not say so.
- Final form: e023-doldrums.story:598
```chord
    then asks how-many
```
- Cost: He asks every time, so the explaining line had to end in the question.
- Changed the puzzle: no

### F18 — A bare "five" answers Mr Dace
- Kind: read-well
- Topic: characters-and-conversation/exchanges
- Construct: answer rows with aliases
- Final form: e023-doldrums.story:607
```chord
define exchange how-many for Mr Dace, assertive
  answer "five", "5", "five hollow":
    phrase dace-guess when not all-struck
    phrase dace-will-check when all-struck
    change Mr Dace to checking when all-struck
  answer "one", "two", "three", "four", "six", "seven", "eight", "1", "2", "3", "4", "6", "7", "8":
    phrase dace-throws-back
  on silence:
    phrase dace-waits
end exchange
```

### F19 — A mood of the story's own is never true
- Kind: wrong-silently
- Topic: characters-and-conversation/mood
- Construct: define mood without a but-modifier
- Found by: writer
- Wanted: Cold, he answers in few words; warm, he talks.
- First attempt:
```chord
define mood cold like suspicious
...
    phrase isaksen-calm-cold when Captain Isaksen is cold
```
- What happened: It compiled, `change mood to cold` ran, and he went on talking warmly. `is suspicious` was true at that moment and `is cold` was false. The smallest change that mends it is `, but darker`. The page gives `define mood composed like calm`, with no modifier, as its first example.
- Final form: e023-doldrums.story:626
```chord
define mood warm like content, but brighter

define mood cold like suspicious, but darker
```
- Cost: Two modifiers that say nothing I meant.
- Changed the puzzle: no

### F20 — Changing his mood from the room he is found in
- Kind: said-awkwardly
- Topic: characters-and-conversation/mood
- Construct: change another person's mood
- Found by: writer
- Wanted: Walk in on him and he is colder to you.
- First attempt:
```chord
  after the player entering while Captain Isaksen is praying
    change Captain Isaksen's mood to cold
  end after
```
- What happened: "No entity named `Isaksen's mood`." and "`cold` is not a state any thing or trait in the story declares — did you mean `held`?" `change mood to` works only in the person's own block, so the arrival is watched for there every turn. A `make` form for it would sit beside `make Ann forget`.
- Final form: e023-doldrums.story:989
```chord
  on every turn while Captain Isaksen is praying and the player is in the Captain's Cabin and Captain Isaksen is in the Captain's Cabin
    phrase isaksen-ready when the cabin door is knocked-upon
    phrase isaksen-caught when not the cabin door is knocked-upon
    change mood to warm when the cabin door is knocked-upon
    change mood to cold when not the cabin door is knocked-upon
    change Captain Isaksen to standing
    change the cabin door to quiet
  end on

```
- Cost: An arrival written as an every-turn clause.
- Changed the puzzle: no

### F21 — Asked about somebody who is not in the room
- Kind: wrong-silently
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: a topic row naming a person who is out of sight
- Found by: writer
- Wanted: Ask the boy about the captain and he tells you about the balcony.
- First attempt:
```chord
  about Captain Isaksen: phrase tolly-captain
```
- What happened: Tolly says, "I don't know anything about that." The entity row answers only while the captain is in sight, even after the player has met him. The same row for Mother Okoro failed too, and quoted words in its place worked at once. The topic-tables page says entity rows resolve like any noun, and warns nobody. People are most often asked about the absent.
- Final form: e023-doldrums.story:808
```chord
  about "the captain", "captain isaksen": phrase tolly-captain
```
- Cost: Every name of every person typed out as quoted words.
- Changed the puzzle: no

### F22 — Her jars and her water are one subject
- Kind: said-awkwardly
- Topic: characters-and-conversation/exchanges
- Construct: a topic row with an entity and quoted words
- Found by: writer
- Wanted: Ask about the jars, or the water, and she asks her question.
- First attempt:
```chord
  about the water jars, "water", "the water":
    phrase okoro-asks
    then asks write-the-jars
```
- What happened: "Expected `:` after the topic key." followed by five errors about the lines below it. A row is an entity or quoted words, never both, so the row is written twice.
- Final form: e023-doldrums.story:927
```chord
  about the water jars:
    phrase okoro-asks
    then asks write-the-jars
  about "water", "the casks":
    phrase okoro-asks
    then asks write-the-jars
```
- Cost: The whole row copied.
- Changed the puzzle: no

### F23 — She tells what she saw because it weighs on her
- Kind: cannot-be-said
- Topic: characters-and-conversation/conscience
- Construct: burdened by, and when a band moves
- Found by: writer
- Wanted: It weighs on her, and in the end her conscience makes her tell.
- First attempt:
```chord
  goal speak-out, high
    active when Mother Okoro is breaking
```
- What happened: She was asked about it four times and never showed burdened or breaking. With `burdened by` in her block she still read as `clear`. The page says the band is derived from what is asked of her, and not what counts as asking. A player would never have seen her speak, so the goal waits on trust and on the danger to the boy instead.
- Final form: e023-doldrums.story:906
```chord
  goal speak-out, high
    active when Mother Okoro is trusting or accused or searching
    seek the player
    say okoro-tells to the player
  end goal
```
- Cost: The conscience lines are in her block and do nothing I can see.
- Changed the puzzle: yes, trust and danger open her mouth

### F24 — Bad luck spreads from the bosun
- Kind: wrong-silently
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: influence mode active, and makes mood
- Found by: writer
- Wanted: Wherever Pratt is, the men grow anxious.
- First attempt:
```chord
  influence ill-luck, active, room
    makes mood anxious
    phrase pratt-looms on witnessed
  end influence
```
- What happened: With `active, room` nothing was ever printed. With `passive, proximity` the line prints, but `Tolly is anxious` stayed false beside him. It cannot take `while` or stop: he talks of bad luck after the wind has come, and the line printed after the ending until I sent him off to the braces.
- Final form: e023-doldrums.story:822
```chord
  influence ill-luck, passive, proximity
    makes mood anxious
    phrase pratt-looms on witnessed
    phrase pratt-shrugged-off on resisted
  end influence
```
- Cost: Wording that fits every hour of the story, and the bosun moved out of the way of the ending.
- Changed the puzzle: no

### F25 — The bosun's mutter in several wordings
- Kind: platform-defect
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: a phrase with a strategy named by influence
- Found by: writer
- Wanted: He never mutters the same thing twice running.
- First attempt:
```chord
define phrase pratt-looms, cycling
  Pratt says something low about luck, and it goes round like a smell.
or
  "Nine days," says Pratt, to nobody.
end phrase
```
- What happened: The game printed the word "variantses" in place of the line. Entering a room where a person has an influence whose `on witnessed` phrase has an `or` shows it.
- Final form: e023-doldrums.story:1229
```chord
  pratt-looms:
    Pratt says something low about luck, and nobody quite looks at anybody.
```
- Cost: One wording, repeated.
- Changed the puzzle: no

### F26 — Who else can hear
- Kind: said-awkwardly
- Topic: behavior/conditions
- Construct: anybody else present
- Found by: writer
- Wanted: Accused where anyone else can hear, he denies it.
- First attempt:
```chord
define condition onlooker: it is a person and it is here and it is not the player and it is not Captain Isaksen
```
- What happened: "`player` is not a state or a known trait." An open condition cannot leave one person out, so everybody else is listed by hand. Forgetting one would be silent.
- Final form: e023-doldrums.story:620
```chord
define condition onlooker: Mr Dace is here or Tolly is here or Bosun Pratt is here or Mother Okoro is here or the men is here

define condition in-private: Captain Isaksen is in the Captain's Cabin and not onlooker
```
- Cost: A list of the cast to be kept up to date.
- Changed the puzzle: no

### F27 — Each of them answers an accusation
- Kind: wrong-silently
- Topic: vocabulary/define-action
- Construct: after clause for a story action with no body
- Found by: writer
- Wanted: Accuse anybody else and they are hurt and tell you why.
- First attempt:
```chord
  after the player accusing
    phrase pratt-accused
  end after
```
- What happened: "You can't do that." The action had grammar and requirements and no `otherwise`, and each person had an `after` clause. It compiled, and the clauses never ran. The primer's table says a thing reacts this way after a new verb succeeds. A trait must answer first.
- Final form: e023-doldrums.story:710
```chord
define trait accusable
  on the player accusing
    refuse when nobody-to-accuse: too-soon-to-accuse
    phrase denies-it
  end on
end trait
```
- Cost: A trait to carry one line, though what each person says then sits in their own block.
- Changed the puzzle: no

### F28 — Everybody denies it in their own words
- Kind: read-well
- Topic: world/per-entity-phrase-overrides
- Construct: phrase override in a person's block
- Final form: e023-doldrums.story:567
```chord
  phrase denies-it:
    "I counted them," says Mr Dace, and he goes white round the mouth. "I signed the count against myself. Would I have signed it?"
```

### F29 — The rain washes, then the rain fills
- Kind: said-awkwardly
- Topic: flow/timers
- Construct: order of every-turn clauses on one owner
- Found by: writer
- Wanted: The first turn of rain washes the salt out. Water led before that is spoiled.
- First attempt:
```chord
  on every turn while raining and the awning is spread
    change the awning to rinsed
  end on

  on every turn while raining and breaker-ready and the awning is rinsed
    win wind-and-water
  end on
```
- What happened: The writer did not run it in this order. The reader did, in a scratch copy: with the washing first it compiles, and on the turn the hose is led too soon the game prints "Behind it the water comes clear." and wins at once, in place of spoiling the breaker. Clauses run down the page and each sees what the last one changed. The three are in reverse, last thing first, with a comment. A plainer form was there: one clause with `select on the awning's state` and an arm each for `spread` and `rinsed` chooses once a turn, needs no order between clauses, and passes the whole play script (scratch copy). It is on flow/select-on-a-value, which does not mention this use.
- Final form: e023-doldrums.story:1069
```chord
  on every turn while raining and the awning is spread and the hose is in the breaker
    change the breaker to brackish
    phrase breaker-spoiled
  end on

  on every turn while raining and breaker-ready and the awning is rinsed
    move Captain Isaksen to the Waist
    win wind-and-water
  end on

  on every turn while raining and the awning is spread
    change the awning to rinsed
    phrase awning-rinsed when the player is in the Waist
  end on
```
- Cost: An order of lines that must not be tidied.
- Changed the puzzle: no

### F30 — Tip out the breaker when nothing is in it but salt water
- Kind: said-awkwardly
- Topic: vocabulary/define-action
- Construct: on clause behind a standard refusal
- Found by: writer
- Wanted: You must tip it out and begin again.
- First attempt:
```chord
  on the player emptying
    the breaker must be brackish: breaker-is-dry
    change the breaker to dry
  end on
```
- What happened: The derived test failed: "the standard action refused first: if.action.emptying.already_empty". The breaker holds no thing once the hose is out, so the clause is never reached. The message `analysis.repeats-standard-grammar` was excellent in naming all three ways out.
- Final form: e023-doldrums.story:1089
```chord
remove from action emptying
  empty the target
  empty out the target

define action tipping-out
  grammar
    empty [out] the target
    tip [out] the target
    pour out the target
  the target must be reachable
  otherwise refuse nothing-to-tip-out

```
- Cost: Standard wording taken away and a verb written again for one cask.
- Changed the puzzle: no

### F31 — A refusal she remembers
- Kind: said-awkwardly
- Topic: behavior/on-and-after
- Construct: refuse together with a change
- Found by: writer
- Wanted: Take her water and she stops you, and trusts you less.
- First attempt:
```chord
  on the player taking
    change Mother Okoro to stiff
    refuse jars-are-hers
  end on
```
- What happened: The writer did not compile this. The reader did, in a scratch copy: "[analysis.refusal-after-mutation] Refusal after mutation — move the check above the first set/change/move (`refuse jars-are-hers` must precede mutations)." That advice is a trap. With the two lines the other way round it compiles clean, the refusal prints, and the `change` below it never runs: she stays `guarded`. Only a derived test notices ("the mother-okoro is "guarded", expected "stiff""). A refusal can cost nothing. So the player is allowed to take the jars, is told he has not, and the jars are put back.
- Final form: e023-doldrums.story:948
```chord
    refuse when not-with-okoro: jars-too-heavy
    phrase jars-are-hers
  end on

  after the player taking
    move the water jars to the Passenger's Cabin
    change Mother Okoro to stiff when Mother Okoro is guarded or Mother Okoro is trusting
```
- Cost: A take that succeeds, a phrase that says it did not, and a move to undo it.
- Changed the puzzle: no

### F32 — The bosun hears the whistle before you do
- Kind: platform-defect
- Topic: world/sound-music-and-images
- Construct: order of a sound's heard line and a listener's reaction
- Found by: writer
- Wanted: The boy whistles, and Pratt says there he goes.
- First attempt:
```chord
    play sound whistling when becalmed
```
- What happened: "There," says Pratt. "There he goes again." is printed first, and "Somewhere on deck a boy is whistling." after it. Every time, the answer comes before the sound. Nothing in the story sets the order.
- Final form: e023-doldrums.story:828
```chord
  after hearing the whistling
    change mood to angry
    phrase pratt-growls when Bosun Pratt is here
  end after
```
- Cost: It reads backwards, and I left it.
- Changed the puzzle: no

### F33 — A boy heard through the ship
- Kind: read-well
- Topic: world/sound-music-and-images
- Construct: define sound with heard and heard from afar
- Final form: e023-doldrums.story:638
```chord
define sound whistling
  heard: Tolly begins to whistle, three notes up and two down, without knowing that he is doing it.
  heard from afar: Somewhere on deck a boy is whistling.
end sound
```

### F34 — The first mate gives the book to a stranger
- Kind: platform-defect
- Topic: characters-and-conversation/goals
- Construct: an NPC giving to the player
- Found by: writer
- Wanted: He gives it to you.
- First attempt:
```chord
    give the tally book to the player
```
- What happened: "Mr Dace gives the tally book to Hale." The story is in the second person and Hale is the player.
- Final form: e023-doldrums.story:589
```chord
    give the tally book to the player
```
- Cost: One bad line at the turning point of the story.
- Changed the puzzle: no

### F35 — A stock line from another game
- Kind: platform-defect
- Topic: world/kinds-traits-and-settings
- Construct: walking into a dark room
- Found by: writer
- Wanted: Below the hatches it is dark.
- First attempt:
```chord
  a room, dark
```
- What happened: "It is pitch dark. You are likely to be eaten by a grue." This is a joke from an old published game, in a merchant ship in 1843.
- Final form: e023-doldrums.story:1170
```chord
override message going-too-dark
  It is dark below, and there are ladders. You feel your way down and see nothing.
end override
```
- Cost: An override every serious story will need.
- Changed the puzzle: no

### F36 — What you are carrying
- Kind: platform-defect
- Topic: world/kinds-traits-and-settings
- Construct: the inventory list
- Found by: writer
- Wanted: You are carrying a lantern, a mallet and a book.
- First attempt:
```chord
> inventory
```
- What happened: "You are carrying: a brass lantern, mallet, tally book". Only the first thing has an article. In rooms, too, the plural sailors are listed as "Bosun Pratt and men".
- Final form: e023-doldrums.story:436
```chord
create the brass lantern aka lamp
  a thing, singular, light-source, starts unlit
```
- Cost: None taken.
- Changed the puzzle: no

### F37 — The rain is seen from the top, not from the hold
- Kind: said-awkwardly
- Topic: world/sailing
- Construct: sight for one room of a ship
- Found by: writer
- Wanted: From the main top you can see where the rain stands.
- First attempt:
```chord
create the Main Top
  a room
  sight: 15
```
- What happened: It compiled on the room and did nothing there. Every room aboard sees as far as the ship's own `sight:`, below decks included. An instrument with its own reach is the way, and it makes a better scene.
- Final form: e023-doldrums.story:429
```chord
create the spyglass aka telescope, glass
  a thing, singular, scenery
  in the Main Top
  sight: 15

  A long brass spyglass, lashed to the rim of the top so that nobody can drop it on anybody.
```
- Cost: A spyglass, and the ship made short-sighted.
- Changed the puzzle: yes, the player looks through a glass

### F38 — Five patches of sea
- Kind: cannot-be-said
- Topic: world/sailing
- Construct: a ship whose sea is a few named rooms
- Found by: writer
- Wanted: The sea is five patches. A wrong heading drops her back one.
- First attempt:
```chord
  movement: compass
  in the Glass
  sailing
    ...
```
- What happened: The writer did not compile this. The reader did, in a scratch copy: "A `sailing` block and `sails:` belong to a sailing vehicle, and sailing is `movement: open` — `Constance` is `movement: compass`." So a sea made of rooms cannot have a wind. But named patches can: a patch written as a landmark of the expanse compiles, the game says "The Constance arrives at the Catspaws.", and `phrase detail while the Constance is within 1 of the Catspaws` changes what the sea looks like from the deck. What cannot be had is the wrong heading that drops her back. `move the Constance to the Catspaws` compiles and puts her there, and after it she is stuck: `ahead` answers "The Constance gathers way on 135 degrees.", and she had not moved or got under way five turns later. On the expanse the puzzle became beating to windward in two legs. A wrong heading stops her and costs no ground.
- Final form: e023-doldrums.story:46
```chord
create the Doldrums aka ocean
  an expanse
  size: 20 by 20
  wind: calm

  Flat grey water to every horizon.

  landmarks
    the Rain: 5, 6
  end landmarks

```
- Cost: The five places are gone, and what is seen over the rail does not change with them. Those two losses were not forced; the lost ground was.
- Changed the puzzle: yes, two legs on open water

### F39 — The wind comes, in the same words the captain used
- Kind: read-well
- Topic: world/sailing
- Construct: set the expanse's wind
- Final form: e023-doldrums.story:755
```chord
    set the Doldrums' wind to southwest
    change the story to blowing
```

### F40 — What you hear is what you know
- Kind: read-well
- Topic: world/sound-music-and-images
- Construct: after hearing a line, in the player's own block
- Final form: e023-doldrums.story:1403
```chord
  after hearing okoro-tells
    raise proofs by 1
    change Mother Okoro to unburdened
  end after
```

### F41 — Three signs of a Jonah
- Kind: read-well
- Topic: characters-and-conversation/conversation-threads
- Construct: beats and a conclusion
- Final form: e023-doldrums.story:861
```chord
define conversation the-jonah for Bosun Pratt, passive
  about "luck", "the calm", "bad luck", "the jonah"
  beat:
    phrase pratt-on-the-boy
  beat:
    phrase pratt-on-the-purser
  beat:
    phrase pratt-on-jonahs
  on parting:
    phrase pratt-parts
  on resuming:
    phrase pratt-resumes
  conclusion:
    phrase pratt-concludes
end conversation

```

### F42 — Lines of character that nothing answers to
- Kind: wrong-silently
- Topic: characters-and-conversation/principles
- Construct: honor, never lies, temperament with no visible effect
- Found by: writer
- Wanted: He will not put his name to a guess; the captain will not be shamed before others.
- First attempt:
```chord
  never lies
  temperament duty over fear
  honor before anyone, except the player
```
- What happened: They compile, and I saw no difference in play from any of them. Dace's refusal is a topic row and the captain's is a condition, both written by hand.
- Final form: e023-doldrums.story:964
```chord
  honor before anyone, except the player
```
- Cost: Lines that describe a person to the reader only.
- Changed the puzzle: no

### F43 — The crew grows angrier with each whistle
- Kind: said-awkwardly
- Topic: characters-and-conversation/mood
- Construct: anger that builds up
- Found by: writer
- Wanted: Every whistle makes the crew angrier.
- First attempt:
```chord
  after hearing the whistling
    raise anger by 1
  end after
```
- What happened: The writer did not build this. The reader did, in a scratch copy: with `define counter anger` the first attempt compiles, and a second line prints from the second whistle on, so it can be said. It takes a counter beside the mood. The mood alone will not do it, and not only because it has no degrees: his anger lasts two turns and wears off before the next whistle (F44).
- Final form: e023-doldrums.story:828
```chord
  after hearing the whistling
    change mood to angry
    phrase pratt-growls when Bosun Pratt is here
  end after
```
- Cost: No whistle counts for more than the last one did.
- Changed the puzzle: no

### F44 — He is colder to you afterwards, for two turns
- Kind: wrong-silently
- Topic: characters-and-conversation/mood
- Construct: change mood to, and the mood wearing off by itself
- Found by: reader
- Wanted: If you walk in on him he is colder to you afterwards.
- First attempt: the line in the finished story
```chord
    change mood to cold when not the cabin door is knocked-upon
```
- What happened: Walk in, then ask him about the calm again and again. Two answers are "It is weather," and every one after that is "I have been thirty years at sea and I have never been so quiet". With a `phrase detail` for every mood (scratch copy) he read as cold for 2 turns, sad for 7, and then resigned, his starting mood, for good. After a knock he read as content for 2, calm for 4, confused for 5, then resigned. The bosun, made angry, was angry for 2, cold for 4 and sad for 2. Nobody wrote sad or confused. The page says a mood "moves during play" and that a scene moves it, and does not say it goes back. The play script asks on the next turn, so it passes.
- Final form: e023-doldrums.story:993
```chord
    change mood to cold when not the cabin door is knocked-upon
```
- Cost: The captain's grudge, and the bosun's anger, are gone almost before the player can meet them. To last they would have to be states.
- Changed the puzzle: no

### F45 — Asking the boy to stop does not stop him
- Kind: wrong-silently
- Topic: behavior/topic-tables
- Construct: after the player asking, beside a topic table
- Found by: reader
- Wanted: Tolly stops for a while if you ask him to.
- First attempt: the clause in the finished story
```chord
  after the player asking, telling
    restart nerves
  end after
```
- What happened: The clause runs only when the topic is not in his table. Ask him about whistling on turn 6 and "He puts his hand flat over his mouth, and holds it there a while."; on turn 8 "Tolly begins to whistle", just as if nobody had spoken. Ask him about turnips on turn 6 and he is quiet until turn 14. The page says that on a hit "the row fully owns the response", and does not say that an `after` clause is lost with it. Moving `restart nerves` into the row mends it (scratch copy: quiet until turn 14), but then every row needs it.
- Final form: e023-doldrums.story:797
```chord
  after the player asking, telling
    restart nerves
  end after
```
- Cost: The one kindness the player can do the boy has no effect, and F5's account of the timer is not what happens.
- Changed the puzzle: no

### F46 — Mr Dace sets off to write down a count he has already signed
- Kind: wrong-silently
- Topic: characters-and-conversation/goals
- Construct: a goal whose active when has stopped being true
- Found by: reader
- Wanted: Once he is checking the count, his rounds are over.
- First attempt: the goal in the finished story
```chord
  goal go-up-to-write, medium
    active when Mr Dace is writing
```
- What happened: The turn after he gives you the signed book, with the boy at the rail, the game prints "Mr Dace starts back up to the quarterdeck to write it down." He is `checking` then, not `writing`. A goal once begun runs to its last step, whatever its condition says. A scratch story shows it alone: a goal of five `act` steps, `active when early`, went on through all five after the story changed to late on the second. The page says the condition "gates the goal".
- Final form: e023-doldrums.story:576
```chord
  goal go-up-to-write, medium
    active when Mr Dace is writing
    act dace-climbs
    move to the Quarterdeck
  end goal
```
- Cost: A wrong line at the tensest moment of the story.
- Changed the puzzle: no

### F47 — The bosun waits to be asked
- Kind: diagnostic-misled
- Topic: characters-and-conversation/conversation-threads
- Construct: a thread that begins by itself
- Found by: reader
- Wanted: He starts talk himself: about the boy's whistling, then about the old purser's death, then about what is done with a Jonah.
- First attempt: the thread in the finished story
```chord
define conversation the-jonah for Bosun Pratt, passive
  about "luck", "the calm", "bad luck", "the jonah"
```
- What happened: Stand beside him for nine turns and he never begins. `assertive` and `blocking` in place of `passive` change nothing. Adding `opens when becalmed` makes him begin as you walk in and go on, a beat a turn (scratch copy). The page says `opens when` "gates it from starting at all", which reads as a thing that holds a thread back. It does not say that without the line nobody but the player can start it. No entry said this part of the intent had been lost.
- Final form: e023-doldrums.story:861
```chord
define conversation the-jonah for Bosun Pratt, passive
  about "luck", "the calm", "bad luck", "the jonah"
  beat:
    phrase pratt-on-the-boy
```
- Cost: The man who leads the talk of bad luck does not talk of it until asked.
- Changed the puzzle: no

### F48 — You tell the bosun about the casks
- Kind: cannot-be-said
- Topic: behavior/topic-tables
- Construct: telling a person something, as against asking
- Found by: reader
- Wanted: He does not know about the casks until you tell him.
- First attempt: suggested by the intent, compiled in a scratch copy
```chord
  after the player telling
    make Bosun Pratt know the-short-water, told
  end after
```
- What happened: `tell pratt about the casks` answers "Water?" says Pratt. "Ask the mate. I pull ropes." A row serves both ASK and TELL and cannot tell which it was, and a clause for telling does not run when a row answers, with `on` or with `after` (F45). So he can be made to know, but only by a row that also runs when he is asked. In the finished story the phase of the story stands for what he knows, and telling him does nothing.
- Final form: e023-doldrums.story:880
```chord
  about "the casks", "the water":
    phrase pratt-knows-nothing when becalmed
    phrase pratt-knows-now when not becalmed
```
- Cost: What the player tells people is lost.
- Changed the puzzle: no

### F49 — Any other number
- Kind: cannot-be-said
- Topic: characters-and-conversation/exchanges
- Construct: an answer row for everything else
- Found by: reader
- Wanted: A wrong number he throws back at you.
- First attempt: suggested by the intent, compiled in a scratch copy
```chord
  answer anything:
    phrase dace-throws-back
```
- What happened: "No entity named `anything`." `otherwise:` is refused too: "expected an `answer …:` row, an `on <act/event>:` row, `on silence:`, or `end exchange`." So the wrong numbers are listed, each as a word and as a figure. He has just asked "How many ring hollow?", and to `nine` the game answers: I don't know the verb "nine". `none` and `12` get the same.
- Final form: e023-doldrums.story:612
```chord
  answer "one", "two", "three", "four", "six", "seven", "eight", "1", "2", "3", "4", "6", "7", "8":
    phrase dace-throws-back
```
- Cost: Fourteen quoted words, and a wrong answer that is not among them breaks the conversation.
- Changed the puzzle: no

### F50 — Nobody can be accused until the men want a name
- Kind: diagnostic-misled
- Topic: behavior/requirements
- Construct: requiring one state of the story
- Found by: reader
- Wanted: After the boy is safe the men want a name.
- First attempt: the line the intent suggests; the compile log shows the same shape refused for the wind
```chord
    refuse when not searching: too-soon-to-accuse
```
- What happened: "State requirements positively — `refuse when not …` is not a form. Write `<subject> must <predicate>: <phrase-key>`". A story state is read as a bare word, so the writer saw no subject to put there, and named every other state of the story in a condition instead, twice. `the story must be searching: too-soon-to-accuse` compiles, and with it and its fellow `the story must be accused` both lists go and all 70 cards still pass (scratch copy). The requirements page shows a thing and the player as the subject, never the story.
- Final form: e023-doldrums.story:618
```chord
define condition nobody-to-accuse: becalmed or accused or confessed or blowing or raining
```
- Cost: Two conditions that list five states of six, to be mended by hand whenever the story gains a state.
- Changed the puzzle: no

### F51 — She must be there to stop you
- Kind: diagnostic-misled
- Topic: behavior/requirements
- Construct: requiring a named person to be present
- Found by: reader
- Wanted: If you take her water without asking, she sees it and says so.
- First attempt: suggested by the final form, compiled in a scratch copy
```chord
    Mother Okoro must be here: jars-too-heavy
```
- What happened: "Unknown statement `Mother` in `on` block." A subject with a capital letter is not seen as one. Written `the passenger must be here` it is: "`here` is not a state of mother okoro or a known trait." Neither message says that `is here` is a condition and `must be here` is not. `the player must see Mother Okoro: jars-too-heavy` works (scratch copy), and nothing points to it. The writer made a condition whose only work is to hold the `not` that `refuse when` will not take.
- Final form: e023-doldrums.story:957
```chord
define condition not-with-okoro: not Mother Okoro is here
```
- Cost: A named condition for one `not`.
- Changed the puzzle: no

### F52 — One answer, and `when` on every line of it
- Kind: said-awkwardly
- Topic: behavior/the-when-suffix
- Construct: several statements under one condition
- Found by: reader
- Wanted: Alone, with proof, he tells the truth, gives you the key and says the boy may whistle. Where others can hear he denies it and goes cold.
- First attempt: suggested by the intent
```chord
    when captain-will-answer
      phrase isaksen-confesses
      move the brass key to the player
      change the story to confessed
```
- What happened: There is no block for a condition. The primer says so: "There is no `if`", and `select on` compares a value and "does not evaluate conditions". So three outcomes are seven lines, each with its condition written out, in an order that does not keep the lines of one outcome together. The captain's arrival clause (line 990) and Mr Dace's `five` (line 609) have the same shape.
- Final form: e023-doldrums.story:770
```chord
    phrase isaksen-confesses when captain-will-answer
    phrase isaksen-no-proof when in-private and not captain-will-answer
    phrase isaksen-denies when not in-private
    change mood to cold when not in-private
    move the brass key to the player when captain-will-answer
    change the story to confessed when captain-will-answer
```
- Cost: Each condition two or three times over, and a reader has to sort the outcomes out again.
- Changed the puzzle: no

### F53 — When both have been shown, he lets go
- Kind: two-ways
- Topic: flow/state-machines
- Construct: something that happens once a condition becomes true
- Found by: reader
- Wanted: Either alone makes him waver. Both together make him let go.
- First attempt: suggested by the intent
```chord
  when doubts becomes 2
    change the story to searching
```
- What happened: The writer wrote an every-turn clause that looks at the counter each turn, and has to change the story so that it does not fire again. A `define machine` whose state has `when doubts is 2: open-handed` and an `on enter` block says the same and passes all 70 cards (scratch copy). The machine page says "a condition trigger fires the turn the condition becomes true". Nothing on the pages for counters, `every turn` or sequences leads there, and a sequence, which has `when … becomes …`, takes states and not conditions.
- Final form: e023-doldrums.story:849
```chord
  on every turn while accused and doubts is 2
    change the story to searching
    change Tolly to safe
    change the cabin door to open
    phrase pratt-lets-go
  end on
```
- Cost: A moment written as something that goes on.
- Changed the puzzle: no

### F54 — Somebody who is not in the room
- Kind: platform-defect
- Topic: vocabulary/define-action
- Construct: the refusal for a person out of reach
- Found by: reader
- Wanted: You are told the bosun is not here.
- First attempt:
```chord
> accuse pratt
```
- What happened: On the first turn, with Pratt below: "You can't see any pratt here." The same for `accuse dace` and `plead with okoro`: a person's name is printed in small letters after "any", as if there were several. The platform has two more ways of saying it. `ask pratt about luck` gives "You can't see Bosun Pratt." and `examine pratt` gives "You can't see any such thing." `ask tolly to whistle` with Tolly elsewhere gives "Ask it where?".
- Final form: e023-doldrums.story:703
```chord
define action accusing
  grammar
    accuse the target
    blame the target
  the target must be reachable
  otherwise refuse cannot-accuse
```
- Cost: None taken. A story about accusing people prints it often.
- Changed the puzzle: no

### F55 — He was fond of a man who is dead
- Kind: said-awkwardly
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: feels toward somebody who is not in the story
- Found by: reader
- Wanted: He was fond of the old purser.
- First attempt: from the compile log, compile 12
```chord
  feels devoted to the old purser
```
- What happened: "No entity named `old purser`." The line was taken out and the feeling with it. A person with no place, made only to be the object of it, compiles (scratch copy). `knows` takes a topic that is only a word; `feels` does not, and the page does not say so.
- Final form: e023-doldrums.story:883
```chord
  about "the old purser": phrase pratt-old-purser
```
- Cost: The feeling is left to his lines.
- Changed the puzzle: no

### F56 — Likes, and dislikes toward
- Kind: two-ways
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: feels, with and without toward
- Found by: reader
- Wanted: The boy likes you and the bosun does not.
- First attempt: the two lines in the finished story
```chord
  feels likes the player
  feels dislikes toward the player
```
- What happened: Neither reads as English, and they do not match each other. The page lists `likes` bare and `dislikes toward` whole, as units. The compiler does not hold to that: `feels likes toward the player` and `feels dislikes the player` compile as well (scratch copy).
- Final form: e023-doldrums.story:817
```chord
  feels dislikes toward the player
```
- Cost: A pair of opposites written in two shapes.
- Changed the puzzle: no

### F57 — The men is here
- Kind: said-awkwardly
- Topic: behavior/conditions
- Construct: a plural name before is
- Found by: reader
- Wanted: Where anyone else can hear, the men included.
- First attempt: suggested by the final form, compiled in a scratch copy
```chord
or the men are here
```
- What happened: "Unknown predicate `are` — expected is, is a, is in, has, holds, wears, feels, knows, remembers, or can see/reach/hear." The compiler knows the men are plural, because their block says `plural of sailor`, and will not let the condition agree with them.
- Final form: e023-doldrums.story:620
```chord
define condition onlooker: Mr Dace is here or Tolly is here or Bosun Pratt is here or Mother Okoro is here or the men is here
```
- Cost: One ungrammatical line.
- Changed the puzzle: no
