# Friction log: The Cartouche Forger

### F1 — A sign group that asks whether its lesson has been learned
- Kind: said-awkwardly
- Topic: world/kinds-traits-and-settings
- Construct: a state of the thing named in a trait's data field
- Found by: writer
- Wanted: Each group of signs names the column that teaches its rule, and the player may mark it only once that column has been read.
- First attempt:
```chord
  on the player marking
    its lesson must be learned: no-reason-yet
```
- What happened: `analysis.unknown-value`: "`learned` is not a state or a known trait." `learned` was declared on the trait that every column carried. The message does not say that the trouble is the field: `lesson: entity` gives the compiler no way to know what the thing is. I turned to the player's memory. `refuse when not the player has examined its lesson` was `analysis.negated-requirement`, which told me to write `<subject> must <predicate>`; `the player must have examined its lesson` then failed with "No entity named `examined its lesson`". The fix-it led to a form that does not exist for this predicate. What works is a named condition that repeats the trait's name, with `it must be any taught-sign` beside it (scratch story, then the real one).
- Final form: e016-archaeologists-cipher.story:44
```chord
define condition taught-sign: it is a sign-group and the player has examined its lesson
```
- Cost: a named condition for one line, and four tries. The intent says that the three columns are one kind of thing whose shared part is said once; now nothing marks them as a kind
- Changed the puzzle: no

### F2 — Only one group is misspelt
- Kind: said-awkwardly
- Topic: world/starting-state
- Construct: starts with a state of a trait
- Found by: writer
- Wanted: Every group of signs is sound except the swallow, which is faulty from the start.
- First attempt:
```chord
create the swallow
  a thing, singular, scenery, sign-group with lesson the wife column, starts faulty
```
- What happened: The starting-state page says that only nine platform words may follow `starts`, so I did not compile this line. All the carriers of a trait begin in its first declared state. The ways round are a `change` in `before the game starts`, or a second trait with nothing in it. I chose the empty trait, so that the check is `it must be a misspelt`.
- Final form: e016-archaeologists-cipher.story:46
```chord
define trait misspelt
end trait
```
- Cost: an empty trait
- Changed the puzzle: no

### F3 — Signs that travel with the paper they are drawn on
- Kind: wrong-silently
- Topic: world/kinds-traits-and-settings
- Construct: attached to something the player carries
- Found by: writer
- Wanted: The three groups of signs are part of the tracing, so they go wherever the player takes it, and they are not listed as separate objects.
- First attempt:
```chord
create the swallow
  a thing, singular, scenery, attached to the tracing
```
- What happened: It compiles. In a scratch story, `take tracing` works, and in the next room `x swallow` prints "You can't see any such thing." The attached thing stays behind in the first room while the thing that holds it leaves. I made the tracing a supporter with the signs on it. They travel now, but every look at the tracing ends "On the tracing you see a sedge, a vulture, and a swallow."
- Final form: e016-archaeologists-cipher.story:216
```chord
create the tracing aka copy, inscription, signs
  a supporter, singular, keepsake
  on the drawing table
  states: clean, marked
```
- Cost: a sheet of paper that is a supporter, and a line of platform text nobody wants
- Changed the puzzle: no

### F4 — Scenery on a table is announced
- Kind: wrong-silently
- Topic: world/kinds-traits-and-settings
- Construct: unlisted scenery on a supporter
- Found by: writer
- Wanted: The dish on the darkroom bench and the telegram on the desk are already named in the room's description, and are not listed again.
- First attempt:
```chord
create the dish
  a container, singular of dishes, scenery, unlisted
  on the darkroom bench
```
- What happened: Scenery in a room is not listed, but scenery on a supporter is: "On the darkroom bench you see a dish, a sulphite bottle, and a pyro bottle." Adding `unlisted` compiled and changed nothing in that line. I put the dish and the telegram in the room itself, so the prose says that the dish is on the bench and the world says that it is not.
- Final form: e016-archaeologists-cipher.story:455
```chord
create the dish aka porcelain dish, bath
  a container, singular of dishes, scenery
  in the Darkroom
  states, reversible: clean, ready, spoiled
  counter stage
```
- Cost: two things in the wrong place
- Changed the puzzle: no

### F5 — Each chemical takes the bath to its next stage
- Kind: said-awkwardly
- Topic: world/kinds-traits-and-settings
- Construct: change to a state named in a data field
- Found by: writer
- Wanted: Each chemical knows the stage of the bath it belongs to and the stage it leads to. Out of turn, it spoils the bath.
- First attempt:
```chord
define trait chemical
  data
    turn: one of dry, watered, sulphited, pyrod
    result: one of watered, sulphited, pyrod, ready
  on the player adding
    change the dish to its result when the dish is its turn
```
- What happened: `analysis.undeclared-state`: "`its` is not a declared state of dish." A `change` takes a literal state only. A number field and a counter do work together (`the dish's stage is not its turn`), so the recipe became the numbers 0 to 3. The condition `when the dish is clean` then has to be written on each later line, because the first line may just have spoiled the bath.
- Final form: e016-archaeologists-cipher.story:72
```chord
define trait chemical
  data
    turn: number

  on the player adding
    refuse when the dish is spoiled: bath-already-ruined
    refuse when developer-ready: bath-already-right
    change the dish to spoiled when the dish's stage is not its turn
    move the mess of brown muck to the dish when the dish is spoiled
    phrase bath-ruined when the dish is spoiled
    phrase chemical-in when the dish is clean
    raise the dish's stage by 1 when the dish is clean
    change the dish to ready when the dish's stage is 4
    award developer-mixed when developer-ready
    phrase bath-right when developer-ready
  end on
end trait
```
- Cost: the recipe reads as numbers, one counter beside the state, and the same condition on three lines
- Changed the puzzle: no

### F6 — Emptying a dish that holds liquid
- Kind: wrong-silently
- Topic: behavior/on-and-after
- Construct: on the player emptying an empty container
- Found by: writer
- Wanted: The player empties the spoiled dish and begins again.
- First attempt:
```chord
  on the player emptying
    change the dish to clean
    set the dish's stage to 0
    phrase dish-emptied
  end on
```
- What happened: `empty dish` printed "The dish is already empty." and the clause never ran. The standard action looks for objects inside before it reaches the `on` clause, although the guide says that `on` runs before the action. The smallest case is a container with nothing in it and an `on the player emptying` clause (scratch story, a pail). The derived test says it plainly: "the standard action refused first: if.action.emptying.already_empty". I made the muck an object that is moved into the dish when the bath spoils. The derived test of this clause still fails, because it tries the clean dish; in play the clause works.
- Final form: e016-archaeologists-cipher.story:470
```chord
  on the player emptying
    move the mess of brown muck offstage
    change the dish to clean
    set the dish's stage to 0
    phrase dish-emptied
  end on
```
- Cost: one object that exists so that the dish is not empty, moved in from two clauses
- Changed the puzzle: no

### F7 — The stela has its own answer to being taken
- Kind: wrong-silently
- Topic: world/per-entity-phrase-overrides
- Construct: overriding a platform message for one thing
- Found by: writer
- Wanted: Trying to take the stela gives its own refusal in place of the standard one.
- First attempt:
```chord
create the stela
  a thing, singular, scenery

  phrase taking-fixed-in-place:
    It took eight men and a sledge to bring it here.
```
- What happened: It compiles with no warning, and the game says "The stela is fixed in place." In a scratch story `phrase taking-taken:` on an ordinary thing is ignored in the same way ("Taken."). The page opens "When a trait or the platform speaks for an entity, the entity can talk back in its own voice", so I expected this to work. The define-phrase page says that the platform's own messages are never named there. A compiler that knows all the message names could say so.
- Final form: e016-archaeologists-cipher.story:605
```chord
  on the player taking
    refuse stela-taking
  end on
```
- Cost: none in the end, since the clause is short; the silence cost a play-through
- Changed the puzzle: no

### F8 — A price refused unless she is at ease
- Kind: diagnostic-misled
- Topic: behavior/requirements
- Construct: must line with a proper name as subject
- Found by: writer
- Wanted: Yusra must be at ease before she will sell the chip.
- First attempt:
```chord
  on the player buying
    Yusra must be at-ease: chip-not-for-sale
  end on
```
- What happened: `parse.unknown-statement`: "Unknown statement `Yusra` in `on` block." A requirement cannot begin with a person's proper name, and nothing in the message mentions requirements. The requirements page says a name may be the subject "anywhere". The double negative `refuse when Yusra is not at-ease` compiles, while the same shape with `not` in front (`refuse when not ...`) is an error that sends the author back to `must`.
- Final form: e016-archaeologists-cipher.story:898
```chord
    refuse when Yusra is not at-ease: chip-not-for-sale
```
- Cost: a requirement written as a refusal of its opposite, here and twice in the Professor's lines
- Changed the puzzle: no

### F9 — A shop named after its owner
- Kind: diagnostic-misled
- Topic: world/creating-things
- Construct: a place name that begins with a possessive proper name
- Found by: writer
- Wanted: The shop is called Yusra's Shop, and things are placed in it.
- First attempt:
```chord
create Yusra's Shop
  a room

create the scarab
  a thing, singular
  in Yusra's Shop
```
- What happened: `analysis.trait-not-declared`: "Trait `in yusra's shop` is not declared (`define trait in yusra's shop`) and is not a v1 adjective." The room itself compiles, and `in the Professor's Study` works, because the placement line is known by its `the`. `in the Yusra's Shop` compiles too, and is not English. The message reads the line as a trait and offers to help define one.
- Final form: e016-archaeologists-cipher.story:859
```chord
create the Copy Shop
  a room
  north to the Carving Room

  Shelves of small new antiquities, each with a ticket that says COPY in three languages. A tray of paperweights sits by the door. A curtain hangs to the north, and the street is east.
```
- Cost: two rooms renamed, the Copy Shop and the Photographer's Room
- Changed the puzzle: no

### F10 — Conditions with names are not seen to exclude each other
- Kind: said-awkwardly
- Topic: vocabulary/define-condition
- Construct: named conditions on the phrase lines of a topic row
- Found by: writer
- Wanted: The Professor's three answers about grammar are chosen by three named conditions: the lesson is ready, it is not ready, or he is offended.
- First attempt:
```chord
define condition lesson-ready: the print is in the study desk and Professor Aldous Wick is courteous
define condition lesson-unready: the print is not in the study desk and Professor Aldous Wick is courteous

    phrase wick-finds-it when lesson-ready
    phrase wick-uses-a-book when lesson-unready
    phrase wick-asked-nicely when Professor Aldous Wick is offended
```
- What happened: `analysis.phrase-overlap`, three times: "`wick-finds-it` (line 1014) and `wick-uses-a-book` can both match the same state". They cannot. The check does not look inside a named condition. With `Professor Aldous Wick is courteous` written out on each line it is satisfied. The case differs from K16, where the two states belong to one other thing: here the difference is on the speaker, and it is hidden by the name.
- Final form: e016-archaeologists-cipher.story:1013
```chord
    phrase wick-finds-it when Professor Aldous Wick is courteous and print-to-hand
    phrase wick-uses-a-book when Professor Aldous Wick is courteous and not print-to-hand
    phrase wick-asked-nicely when Professor Aldous Wick is offended
    award error-found when Professor Aldous Wick is courteous and print-to-hand
    change Professor Aldous Wick to doubting when Professor Aldous Wick is courteous and print-to-hand
    change Professor Aldous Wick to courteous when Professor Aldous Wick is offended
```
- Cost: the person's full name written ten times in one row, and the same pair of conditions four times
- Changed the puzzle: no

### F11 — A man who is both angry and convinced
- Kind: said-awkwardly
- Topic: world/states
- Construct: one list of states for two facts about a person
- Found by: writer
- Wanted: The Professor has a temper, which goes up and down, and an opinion, which changes once.
- First attempt:
```chord
  states, reversible: courteous, offended
  states: certain, doubting
```
- What happened: I did not write two lists, since a person has one and K1 says that a second hidden list overwrites the first. One list holds both facts, so once he doubts he can no longer be offended. That suits this story by luck. The mood words would have been the natural home for the temper, but K2 says that they drift.
- Final form: e016-archaeologists-cipher.story:958
```chord
  states, reversible: courteous, offended, doubting
```
- Cost: the temper is lost once he doubts
- Changed the puzzle: no

### F12 — Moods that stay where they are put
- Kind: wrong-silently
- Topic: characters-and-conversation/mood
- Construct: change mood to
- Found by: writer
- Known: K2
- First attempt:
```chord
    change mood to angry
```
- What happened: I had this in my first draft of the Professor's lines and never compiled it. The list of confirmed failures reached me first, so his temper and Yusra's ease are declared states.
- Final form: e016-archaeologists-cipher.story:1200
```chord
  when Yusra is wary:
    beat "She does not look up."
    beat "Her hand moves an inch, and covers the tray."
```

### F13 — The Reis breaks his silence when it weighs too much
- Kind: wrong-silently
- Topic: characters-and-conversation/conscience
- Construct: burdened by
- Found by: writer
- Known: K11
- First attempt:
```chord
    phrase reis-breaking when Reis Mahmoud is silent and Reis Mahmoud is breaking
```
- Final form: e016-archaeologists-cipher.story:1082
```chord
    raise Reis Mahmoud's askings by 1 when Reis Mahmoud is silent
    phrase reis-breaking when Reis Mahmoud is silent and Reis Mahmoud's askings is at least 3
    phrase reis-rather-not when Reis Mahmoud is silent and Reis Mahmoud's askings is less than 3
```

### F14 — She walks out and back until the bath is ready
- Kind: wrong-silently
- Topic: characters-and-conversation/goals
- Construct: a goal that repeats
- Found by: writer
- Wanted: Clemence walks between the Darkroom and the Courtyard, again and again, until the developer is ready.
- First attempt:
```chord
  goal pace, low
    active when not developer-ready
    move to the Courtyard
    move to the Darkroom
  end goal
```
- What happened: She walks out and back once and then never moves again, though the condition still holds. The goals page does not say that a finished goal is over for good. Two goals, each active where the other one ends, do repeat (scratch story and the real one). It looks as if a goal starts again only when its condition has been false in between.
- Final form: e016-archaeologists-cipher.story:1119
```chord
  goal go-out-for-air, low
    active when Clemence Hart is in the Darkroom and not developer-ready
    act clemence-holds-up
    act clemence-wipes
    act clemence-goes-out
    move to the Courtyard
  end goal

  goal go-back-to-the-plates, low
    active when Clemence Hart is in the Courtyard
    act clemence-breathes
    act clemence-goes-in
    move to the Darkroom
  end goal
```
- Cost: two goals for one habit
- Changed the puzzle: no

### F15 — Somebody comes in
- Kind: platform-defect
- Topic: characters-and-conversation/goals
- Construct: another person's movement is not told
- Found by: writer
- Known: K18
- First attempt:
```chord
  goal pace, low
    move to the Courtyard
```
- Final form: e016-archaeologists-cipher.story:1134
```chord
  when Clemence Hart moves
    phrase clemence-comes when Clemence Hart is here
  end when
```

### F16 — She notices that you did not answer
- Kind: wrong-silently
- Topic: characters-and-conversation/initiative
- Construct: when the subject changes, after an exchange opens
- Found by: writer
- Wanted: Clemence asks whether the Professor sent you. If you ask her about something else, she remarks on it.
- First attempt:
```chord
define initiative for Clemence Hart
  when the subject changes, when Clemence Hart is unmet:
    phrase clemence-notices
end initiative
```
- What happened: After her question, `ask clemence about wick` gets the ordinary answer and no remark, then or on later turns. The line comes only when the player changes from one topic to a second, and then one turn later. Her own question does not count as a subject, so leaving it is not a change of subject. In a scratch story I also made the exchange `blocking`. The exchanges page says that "other subjects are refused until it resolves"; the player's other question was answered as if nothing were open.
- Final form: e016-archaeologists-cipher.story:1159
```chord
define initiative for Clemence Hart
  when the subject changes, when Clemence Hart is unmet:
    phrase clemence-notices
```
- Cost: none in code; she speaks one question later than I meant
- Changed the puzzle: no

### F17 — A gift she refuses, whatever it is
- Kind: said-awkwardly
- Topic: behavior/on-and-after
- Construct: a head with a tail beside a head without one
- Found by: writer
- Wanted: The Professor accepts the chip and refuses every other gift. Nobody takes something the player needs.
- First attempt:
```chord
  on the player giving the limestone chip
    phrase wick-has-chip
  end on

  on the player giving
    refuse wick-wants-nothing
  end on
```
- What happened: By default a person accepts anything: `give purse to wick` handed over the player's purse without a word, and I noticed only when the purse was missing much later. A pair of this shape compiles in a scratch story, but the general clause also runs for the thing that has its own clause, and its refusal wins ("ANY NO." for the coin that had its own clause). No form says "anything else". Since the giver's side is consulted too, I put the refusal on the things.
- Final form: e016-archaeologists-cipher.story:115
```chord
define trait keepsake
  on the player giving
    refuse not-giving
  end on
end trait
```
- Cost: a trait on eight things, and a copy of its one clause on the print and the purse, which need a named refusal first
- Changed the puzzle: no

### F18 — The chapters may come in another order
- Kind: said-awkwardly
- Topic: flow/chapters
- Construct: a chapter whose moment comes after a later chapter's
- Found by: writer
- Wanted: Each chapter's title shows when it begins, whichever order the player works in.
- First attempt:
```chord
  hand - A Very Steady Hand
    begins when the stela becomes raked
  lecture - The Lecture
    begins when Professor Wick becomes doubting
```
- What happened: A player may give the lecture its chance before going to the magazine. Then "A Very Steady Hand" is never shown, and the run's output has this line after the turn: "Chapter `hand` reached its moment after a later chapter had begun — the chapter did not change (ADR-330 D3)." The page explains this. The runs I could read never show a chapter title at all, so I judged the titles by the code alone. A list of chapters is still the only way to name parts of a story that have no fixed order.
- Final form: e016-archaeologists-cipher.story:25
```chord
define chapters
  perfect - The Perfect Stone
    begins when the game starts
  witness - What the Reis Saw
    begins when the tracing becomes marked
  hand - A Very Steady Hand
    begins when the stela becomes raked
  lecture - The Lecture
    begins when Professor Wick becomes doubting
```
- Cost: one title is lost to some players
- Changed the puzzle: no

### F19 — A phrase that names the lesson
- Kind: wrong-silently
- Topic: world/prose-paragraphs-and-markers
- Construct: a trait's data field as a marker in a refusal
- Found by: writer
- Wanted: The refusal names the column that the player should look at first.
- First attempt:
```chord
  no-reason-yet:
    Look at {the lesson} first.
```
- What happened: It compiles, and the refusal prints nothing: `mark swallow` is followed by an empty answer. The smallest case is a trait with `lesson: entity`, a clause that refuses with that phrase, and one carrier (scratch story, `take coin`). A marker with no value should be an error when it compiles, or at least print the rest of the sentence. The final phrase says "the nearest real carving is in the rock chapel" for all three.
- Final form: e016-archaeologists-cipher.story:1298
```chord
  no-reason-yet:
    You could put a red ring round it. You could not say why. You want to see how a real carver did it first, and the nearest real carving is in the rock chapel.
```
- Cost: one general hint in place of three exact ones
- Changed the puzzle: no

### F20 — Admitting a fault in front of others
- Kind: diagnostic-misled
- Topic: characters-and-conversation/influence-and-face-acts
- Construct: how a face-act happens
- Found by: writer
- Wanted: When the Professor gives way, it is a face-act that the others hear about.
- First attempt:
```chord
  after the player touching
    Bob admits fault
  end after
```
- What happened: `parse.unknown-statement`: "Unknown statement `Bob` in `after` block." The page lists six face-acts, says that they are "observable events rather than declarations", and gives no way to make one happen. Its example shows only an influence. The grammar file has the six words only in `define honor`, which lists the face-acts a person refuses to do; the page does not mention it. `admits fault` as a line of a topic row is "Unknown statement `admits` in `topics` block", and `on admits fault:` in another person's initiative is `parse.initiative-row` (scratch story). The scene is now only a phrase. The error is also the same one that a misspelt acting statement gives, so I could not tell which half was wrong.
- Final form: e016-archaeologists-cipher.story:1029
```chord
    win telegram-torn when Professor Aldous Wick has the limestone chip
```
- Cost: the face-act is dropped; nobody in the house knows that he was wrong
- Changed the puzzle: no

### F21 — You are called by your trade
- Kind: platform-defect
- Topic: world/the-player-role
- Construct: the player named in a line about another person's act
- Found by: writer
- Wanted: Miss Hart hands you the print.
- First attempt:
```chord
    give the print to the player
```
- What happened: "Clemence Hart gives the print to the draughtsman." Every other line in the story, the platform's included, calls the player "you". The page on the acting statement says that the player sees such an act in the third person, but the player should not be in the third person too. I wrote her own line one turn earlier so that the act is already told in good English when this appears.
- Final form: e016-archaeologists-cipher.story:1115
```chord
    give the print to the player
```
- Cost: a flat sentence after the good one
- Changed the puzzle: no

### F22 — A list with one article
- Kind: platform-defect
- Topic: reading
- Construct: the inventory's articles
- Found by: writer
- Known: K10
- First attempt:
```chord
  carries the purse
```
- Final form: e016-archaeologists-cipher.story:1263
```chord
  carries the purse
```

### F23 — Washing soda is not a washing soda
- Kind: cannot-be-said
- Topic: world/creating-things
- Construct: singular or plural for a mass noun
- Found by: writer
- Wanted: The kitchen shelf holds some washing soda.
- First attempt:
```chord
create the washing soda
  a thing, singular
```
- What happened: "On the kitchen shelf you see a washing soda and a jug." A thing must be `singular` or `plural`, and neither is true of soda, muck, sand or water. The way round is to name a container or a measure, and then the plural must be written out as well (`singular of tins of washing soda`). The same was needed for the mess of brown muck and the white dust.
- Final form: e016-archaeologists-cipher.story:364
```chord
create the tin of washing soda aka soda, tin, washing soda
  a thing, singular of tins of washing soda, keepsake, chemical with turn 3
```
- Cost: three clumsy names, and plurals that no one will type
- Changed the puzzle: no

### F24 — A readable note with nothing to read
- Kind: wrong-silently
- Topic: world/kinds-traits-and-settings
- Construct: readable without a text
- Found by: writer
- Wanted: `read note` shows what the note says, which is written in its description.
- First attempt:
```chord
create Dunmore's note
  a thing, singular, readable

  A half sheet of paper ... "He reads nothing but what he hopes to read." 
```
- What happened: It compiles, and `read note` prints "Dunmore's note reads:" with nothing after it. `readable` without `with text` should be refused, or should read out the description.
- Final form: e016-archaeologists-cipher.story:192
```chord
create the folded note aka note, dunmore's note
  a thing, singular, readable with text "He reads nothing but what he hopes to read. One day somebody will write it for him."
```
- Cost: none once found
- Changed the puzzle: no

### F25 — Told once, then asked again
- Kind: said-awkwardly
- Topic: flow/endings
- Construct: lose with a when, and the lines after it
- Found by: writer
- Wanted: The first insult makes him angry. An insult while he is angry sends the telegram.
- First attempt:
```chord
    lose telegram-sent when Professor Aldous Wick is offended
    change Professor Aldous Wick to offended
    phrase wick-insulted
```
- What happened: The lines after `lose ... when` still run (K17), so each needs the opposite condition. The order also matters: with `change` written first, one insult would be enough to lose. The same three lines stand again under `on the player showing the tracing`, because a topic row and a clause cannot share a body.
- Final form: e016-archaeologists-cipher.story:1021
```chord
    lose telegram-sent when Professor Aldous Wick is offended
    phrase wick-insulted when Professor Aldous Wick is courteous
    change Professor Aldous Wick to offended when Professor Aldous Wick is courteous
```
- Cost: two conditions, an order that must be kept, and one block written twice
- Changed the puzzle: no

### F26 — What the player has looked at
- Kind: read-well
- Topic: characters-and-conversation/memory
- Construct: has examined
- Final form: e016-archaeologists-cipher.story:44
```chord
define condition taught-sign: it is a sign-group and the player has examined its lesson
```

### F27 — A light, a ledge and a closed door
- Kind: read-well
- Topic: vocabulary/define-condition
- Construct: a named condition over three things
- Final form: e016-archaeologists-cipher.story:588
```chord
define condition raking-light: the lantern is lit and the lantern is in the low ledge and the iron door is closed
```

### F28 — Each sign defends its own spelling
- Kind: read-well
- Topic: world/per-entity-phrase-overrides
- Construct: a phrase override on a trait's refusal
- Final form: e016-archaeologists-cipher.story:232
```chord
  phrase sound-spelling:
    You lift the pen, and think of the first column. The king goes first on the stone whatever the tongue does with him. The sedge is where it should be.
```

### F29 — The vault is dark when its door is shut
- Kind: read-well
- Topic: world/doors
- Construct: dark while a door is closed
- Final form: e016-archaeologists-cipher.story:566
```chord
  a room, dark while the iron door is closed
```

### F30 — Fidgets that never come twice running
- Kind: read-well
- Topic: flow/select-with-a-strategy
- Construct: a cycling phrase on a chance each turn
- Final form: e016-archaeologists-cipher.story:1237
```chord
  on every turn while Girgis is here and one chance in 2
    phrase girgis-fidgets
  end on
```

### F31 — She develops the plate and brings it to you
- Kind: read-well
- Topic: characters-and-conversation/goals
- Construct: a goal with a story action as a step
- Final form: e016-archaeologists-cipher.story:1108
```chord
  goal make-the-print, high
    active when developer-ready
    move to the Darkroom
    develop the glass plate
    act clemence-prints
    seek the player
    say clemence-hands-print to the player
    give the print to the player
    move to the Darkroom
```

### F32 — Showing her the chip takes it without paying
- Kind: platform-defect
- Topic: behavior/on-and-after
- Construct: a first taking that skips the thing's own refusal
- Found by: reader
- Wanted: Trying to take the chip or the scarab without paying is stopped.
- First attempt: the lines the intent suggests, and the lines the story has
```chord
  on the player taking
    refuse yusra-pay-first
  end on
```
- What happened: `take chip` is refused in Yusra's words. `show chip to yusra` is not: "(first taking the limestone chip) You take the limestone chip from the tray. You show the limestone chip to Yusra." The inventory then holds the chip and the purse still holds 4 piastres. `show scarab to yusra` does the same, and `give chip to yusra` also takes the chip first. The taking that the game does for the player never consults the clause that refuses taking (scratch copy, story unchanged).
- Final form: e016-archaeologists-cipher.story:889
```chord
  on the player taking
    refuse yusra-pay-first
  end on
```
- Cost: the fourth puzzle can be passed with one command and no money
- Changed the puzzle: no

### F33 — A thing with a price can be picked up for nothing
- Kind: wrong-silently
- Topic: world/kinds-traits-and-settings
- Construct: costs, and taking without paying
- Found by: reader
- Wanted: The chip and the scarab cost one coin each. Until they are paid for they cannot be taken, and afterwards they are the player's.
- First attempt: the line the intent suggests
```chord
create the limestone chip
  a thing, singular, costs 1 piastres
  on the tray
```
- What happened: With only the price, `take chip` answers "You take the limestone chip from the tray." and the purse is untouched (scratch copy, the `taking` clause removed). The page on settings says what `buy` does and does not say that a price leaves `take` open. So the story refuses taking itself, on each of the two things. No condition asks whether a thing has been paid for, and the refusal has none, so it goes on after the sale: buy the chip, `drop chip` in the street, `take chip`, and the game says "In this shop," says Yusra, "the money goes first and the hand goes after."
- Final form: e016-archaeologists-cipher.story:912
```chord
  on the player taking
    refuse yusra-pay-first
  end on
```
- Cost: one clause copied onto both things for sale, and a chip that cannot be picked up again once dropped
- Changed the puzzle: no

### F34 — A trait for each thing that answers a new verb
- Kind: said-awkwardly
- Topic: vocabulary/define-action
- Construct: an on clause for the story's own action, on one thing
- Found by: reader
- Wanted: The water comes from the filter jar. The pump gives gritty water.
- First attempt: the lines the intent suggests, compiled in a scratch copy
```chord
create the pump aka iron pump
  a thing, singular, scenery
  in the Pump Yard

  on the player drawing
    the player must have the jug: need-jug
```
- What happened: `analysis.story-action-on-clause`: "`on the player drawing` in `pump`'s block would never run: `drawing` is this story's own action, and it runs a thing's `after` clauses and the `on` clauses of its traits, never a thing's own `on` clause." The message is clear, and the rule is the trouble. A thing's own `on` clause works for `taking` and for `pushing`, which the pump has, but not for a verb the story defines. So `clear-water`, `gritty-water`, `water-carrier` and `developable` are traits with one carrier each. The first two differ in one state and one phrase, because a `change` cannot take its state from a data field (F5).
- Final form: e016-archaeologists-cipher.story:130
```chord
define trait gritty-water
  on the player drawing
    the player must have the jug: need-jug
    the jug must be empty: jug-is-full
    change the jug to gritty
    phrase jug-filled-gritty
  end on
end trait
```
- Cost: four traits that each describe one thing, 250 lines or more from the pump and the jar they belong to
- Changed the puzzle: no

### F35 — The water is a chemical too
- Kind: two-ways
- Topic: vocabulary/define-trait
- Construct: two traits on one thing that answer the same verb
- Found by: reader
- Wanted: Each thing goes into the dish in turn, and what is common to all the chemicals is said once.
- First attempt: the line the intent suggests
```chord
create the jug aka water
  a thing, singular, jug-water, chemical with turn 0, keepsake
```
- What happened: The writer gave the jug a trait of its own that repeats most of the lines of `chemical`. In a scratch copy the jug carries `chemical with turn 0` and a small trait with only what is special to it: refuse when the jug is empty, spoil the dish when the jug is gritty, empty the jug. Both clauses ran, the refusals of both came first, and clear water, gritty water and an empty jug all behaved as they should, though the water then has the chemicals' line, "In it goes." I found nothing in the guide pages on traits and clauses that says a thing may answer one verb through two traits, or in which order they run.
- Final form: e016-archaeologists-cipher.story:90
```chord
define trait water-carrier
  on the player adding
    refuse when the jug is empty: jug-is-empty
    refuse when the dish is spoiled: bath-already-ruined
    refuse when developer-ready: bath-already-right
    change the dish to spoiled when the jug is gritty or the dish's stage is not 0
    move the mess of brown muck to the dish when the dish is spoiled
    phrase bath-ruined when the dish is spoiled
    phrase water-in when the dish is clean
    raise the dish's stage by 1 when the dish is clean
    change the jug to empty
  end on
end trait
```
- Cost: the rule of the bath is written twice, and a change to one copy can miss the other
- Changed the puzzle: no

### F36 — One ladder, seen from the top and from the bottom
- Kind: two-ways
- Topic: world/placing-and-wearing
- Construct: one piece of scenery in two rooms
- Found by: reader
- Wanted: A ladder goes down from the trench into the deep cut.
- First attempt: from the compile log, where the ladder at first stood in one room only
```chord
create the ladder
  a thing, singular, scenery
  in the North Trench

  Lashed palm wood.
```
- What happened: The deep cut names the ladder too, so a later version adds a second thing, "the wooden ladder", with the same words turned round. Scenery can be in both rooms at once: `in the North Trench and the Deep Cut` compiles, and `x ladder` answers in both (scratch copy). The form is on the page about placing and wearing, which opens by speaking of where things are when the story starts, and the page on creating things does not mention it.
- Final form: e016-archaeologists-cipher.story:683
```chord
create the wooden ladder aka ladder
  a thing, singular, scenery
  in the Deep Cut

  Lashed palm wood, and it goes up to the trench.
```
- Cost: a second ladder, and a name chosen only to be different
- Changed the puzzle: no

### F37 — A purse that says how much is in it
- Kind: two-ways
- Topic: behavior/on-and-after
- Construct: a phrase added to a description, with on or with after
- Found by: reader
- Wanted: Looking at the purse gives its description, and then the number of coins.
- First attempt: from the compile log
```chord
  Your purse, soft with use.

  on the player examining
    phrase purse-count with count = the draughtsman's piastres
  end on
```
- What happened: The phrase takes the place of the description, so the description is copied into the phrase and the one in the block is never printed. With `after the player examining` the description prints and the phrase follows it: "Your purse, soft with use. There are 4 piastres in it." (scratch copy). The limestone chip has an `on the player examining` clause with no phrase in it, and there the description does print. The primer gives the rule, that a phrase in an `on` clause replaces the action's own message. The guide page on `on` and `after` does not.
- Final form: e016-archaeologists-cipher.story:1273
```chord
  on the player examining
    phrase purse-count with count = the draughtsman's piastres
  end on
```
- Cost: one sentence written twice, one copy of it dead
- Changed the puzzle: no

### F38 — The lantern is in the ledge
- Kind: said-awkwardly
- Topic: behavior/conditions
- Construct: is in, for a thing on a supporter
- Found by: reader
- Wanted: The door is closed and the lit lantern stands on the low ledge.
- First attempt: the line the intent suggests, compiled in a scratch copy
```chord
define condition raking-light: the lantern is lit and the lantern is on the low ledge and the iron door is closed
```
- What happened: `analysis.unknown-entity`: "No entity named `on the low ledge`." A thing is placed with `on the drawing table` and asked about with `is in the low ledge`. The message does not offer `is in`. The primer says so in one line; the conditions page says only that `is in` tests location. The print "in the study desk" is the same (lines 321 and 1008).
- Final form: e016-archaeologists-cipher.story:588
```chord
define condition raking-light: the lantern is lit and the lantern is in the low ledge and the iron door is closed
```
- Cost: three lines that say something untrue in English
- Changed the puzzle: no

### F39 — Asking him is as bad as telling him
- Kind: cannot-be-said
- Topic: behavior/topic-tables
- Construct: a topic row for ask only, or for tell only
- Found by: reader
- Wanted: Told that the stone is false, the Professor takes it as an insult. Asked, he always explains.
- First attempt: the line the intent suggests, compiled in a scratch copy
```chord
  told about "the error", "the forgery", "the swallow":
    phrase wick-insulted
```
- What happened: `parse.topics-row`: "Unrecognized line in `define topics`", and it expects "an `about …: <response>` row". One table serves ASK and TELL, and a row cannot say which it is for. `ask wick about the swallow` gets "You will tell me," says the Professor, rising, and he is offended, though the player only asked. `tell wick about endings` gets "But you have asked, and you wait with your pencil out" (scratch copy, story unchanged). The puzzle turns on the difference between asking and telling, and the game sees only the subject.
- Final form: e016-archaeologists-cipher.story:1019
```chord
  about "the error", "the forgery", "the mistake", "the swallow", "forger", "fake":
    refuse when Professor Aldous Wick is doubting: wick-wants-more
    lose telegram-sent when Professor Aldous Wick is offended
```
- Cost: a sincere question about the swallow can lose the game, and the lesson can be had by telling
- Changed the puzzle: yes, it is now about which subject to raise and not about how

### F40 — What he says when told something that means nothing to him
- Kind: wrong-silently
- Topic: behavior/topic-tables
- Construct: the catch-all for tell
- Found by: reader
- Wanted: Each person has a line of their own for a subject they know nothing about.
- First attempt: the lines the story has
```chord
  on the player asking
    phrase wick-no-answer
  end on
```
- What happened: `ask wick about cheese` prints "Not my subject," says the Professor. `tell wick about cheese` prints "Professor Aldous Wick doesn't seem interested." The page says that the table serves both verbs and that "a miss falls to the owner's plain `on the player asking` catch-all"; it does not say that this is true of ASK only. With `on the player asking, telling` both print his line (scratch copy). All five people have the shorter head, so all five lose their voice when told something.
- Final form: e016-archaeologists-cipher.story:1004
```chord
  on the player asking
    phrase wick-no-answer
  end on
```
- Cost: a flat platform line in the one conversation where TELL matters most
- Changed the puzzle: no

### F41 — "The key" and "key" are one topic
- Kind: diagnostic-misled
- Topic: behavior/topic-tables
- Construct: a topic with its article and without
- Found by: reader
- Wanted: The player may ask about the key or about key.
- First attempt: from the compile log
```chord
  about "the key", "the magazine", "key":
    phrase reis-keeps-key
```
- What happened: `analysis.duplicate-topic`, twelve times in one compile: "\"key\" is already declared in this table (line 1019) — aliases included, a topic answers in one place." Line 1019 is the row being reported, and the word `key` is on it only once. The message does not say that "the" is dropped before topics are compared, and the page says only "normalized whole-topic equality".
- Final form: e016-archaeologists-cipher.story:1088
```chord
  about "the key", "the magazine":
    phrase reis-keeps-key
```
- Cost: twelve errors, all for one thing the message leaves out
- Changed the puzzle: no

### F42 — A second good morning gets silence
- Kind: platform-defect
- Topic: characters-and-conversation/greetings
- Construct: talking to someone while the conversation is still open
- Found by: reader
- Wanted: Each person has a first greeting and a later one.
- First attempt: the lines the story has
```chord
define greetings for Girgis
  first time: phrase girgis-greets
  on return: phrase girgis-greets-again
end greetings
```
- What happened: `talk to girgis` twice running gives his greeting and then "Girgis doesn't respond." After six turns of waiting the later greeting comes. The Professor does it on the first `talk to wick` if the player has asked him something just before, so "My dear fellow!" is not heard then: "Professor Aldous Wick doesn't respond." (scratch copy, story unchanged). The page says that a bare `on return` "catches whatever the narrowed rows do not".
- Final form: e016-archaeologists-cipher.story:1254
```chord
define greetings for Girgis
  first time: phrase girgis-greets
  on return: phrase girgis-greets-again
end greetings
```
- Cost: a talkative man who does not respond
- Changed the puzzle: no

### F43 — What the people are like, and what they know
- Kind: wrong-silently
- Topic: characters-and-conversation/feelings-and-knowledge
- Construct: character lines that nothing reads
- Found by: reader
- Wanted: The Professor is proud and quick to anger. The Reis never lies, and what he saw weighs on him. Yusra is proud of her hand.
- First attempt: the lines the story has
```chord
  knows the-night-burial, witnessed, certain
  burdened by the-night-burial
```
- What happened: In a scratch copy I removed every character word (`very vain, stubborn`, `very honest`, `curious`, `cunning, somewhat vain`, `impulsive`) and the lines `temperament`, `never lies`, `answers honestly`, `feels wary of`, both `knows` and `burdened by`. The whole play script then printed exactly the same text on every card. Everything these people do comes from their declared states and the `when` on each phrase. No message says that a declared fact or feeling is read by nothing. This goes beyond the drifting mood (K2) and the burden that never grows (K11).
- Final form: e016-archaeologists-cipher.story:1048
```chord
  never lies
  answers honestly
  knows the-night-burial, witnessed, certain
  burdened by the-night-burial
```
- Cost: the character is described in one set of lines and made to act by another
- Changed the puzzle: no
