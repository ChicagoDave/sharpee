# The reduced syntax

A draft, written in Phase 24, 2026-12-30. No compiler reads it, and nothing in it is built. The grammar is [`reduced-chord.ebnf`](reduced-chord.ebnf). It is Chord 4.5.0 with David's rulings R4 to R66 and R69 to R84 applied and nothing else (R56). The rulings are in [`rulings.md`](../rulings.md), and the area reports in [`areas/`](../areas/).

What "reduced" means is R10: keep the features, and trim what an author has to write or know to use them. The order for every choice is author-friendly first, then clear, then tight (R18).

## In short

- **The draft is not a smaller grammar.** It takes forms away and adds others that David ruled for. The counts are under "The size".
- **What gets smaller is what an author has to know.** A name works anywhere with or without its article. A thing answers any verb in its own block. `must`, `refuse when`, `otherwise refuse`, `refuse without`, `proper`, `then asks`, the role words and every `end` line are gone.
- **One feature goes whole and three in part, each by a ruling:** how a person's mind works (L205, R58), whom a person protects (part of L206, R59), honor (part of L207, R60), and asking whether one thing fits a named condition (part of L128, R82). The first three did nothing in play. The last worked, and the author writes the condition out instead. Every other feature of the ledger has a form in the draft.
- **No point of wording is open.** The walk of the feature ledger, [`ledger-walk.md`](ledger-walk.md), found three, and R82 to R84 settle them.

Under "How a story moves", "a tool" means that a rule could rewrite it without knowing what the author meant, and "by hand" means that it could not.

## The changes

### 1. The article is printed as written

- **Verdict**: things-and-names, `proper` (reword). **Ruling**: R4.

Chord 4.5.0:

```chord docs/work/chord-elegance/corpus/e022-first-contact-kitchen/e022-first-contact-kitchen.story:896
create Slate
  a person, proper, aboard, visitor
  pronouns they
  in the Banquet Hall
```

The draft:

```chord
create Slate
  a person, aboard, visitor
  pronouns they
  in the Banquet Hall
```

- **In play**: the same. `create a coin` is listed as "a coin", `create the queen` as "the queen", and `create Slate` as "Slate".
- **Reverses**: the ruling of 2026-07-18 in ADR-242, that the article on the `create` line is never read.
- **How a story moves**: a tool takes `proper` off, and turns `create the` into `create a` for a thing marked `singular`. By hand where "the" is what the author wanted.

### 2. `singular` and `plural` only where the article does not tell

- **Verdict**: things-and-names, `singular-plural`, `singular-plural-of` (reword). **Ruling**: R5.

Chord 4.5.0:

```chord docs/work/chord-elegance/corpus/e001-surveyors-chest/e001-surveyors-chest.story:67
create the sun aka sky, sunlight
  a thing, singular, scenery
  in the Drowned Village
```

The draft:

```chord
create the sun aka sky, sunlight
  a thing, singular, scenery
  in the Drowned Village

create a tide table
  a thing, readable
```

- **In play**: the same. The sun still says `singular`, because `the` does not tell. The tide table, made up for this example, says nothing, because `a` does.
- **Reverses**: ADR-409, by which every thing declares one of the two.
- **How a story moves**: a tool.

### 3. A name with or without its article, on any line

- **Verdict**: things-and-names, `names`, `placement` (reword). **Ruling**: R12.

Chord 4.5.0:

```chord docs/work/chord-elegance/corpus/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.story:773
  in the Mill Road
```

The draft:

```chord
  in Mill Road
```

- **In play**: the same. Today the line without `the` is read as a trait and refused. 30 stories met that.
- **Reverses**: the note in the grammar that the article decides (ADR-369 D3), and ADR-372 D1 for the other noun of a clause.
- **How a story moves**: no story has to change.

### 4. A long list of rooms has a section

- **Verdict**: things-and-names, `list-setting` (reword). **Ruling**: R14.

Chord 4.5.0:

```chord docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.story:1125
create Tilde aka sweeper
  a person, proper, townsfolk, patrol with route [the Fountain Square, the Dyers' Steps, the Middle Landing, the Lantern Stair, the Rampart Walk, the Lantern Stair, the Middle Landing, the Dyers' Steps] and wait-turns 4
  pronouns she
  in the Fountain Square
```

The draft:

```chord
create Tilde aka sweeper
  a person, townsfolk, patrol with route and wait-turns 4
  pronouns she
  in the Fountain Square

  route
    the Fountain Square
    the Dyers' Steps
    the Middle Landing
    the Lantern Stair
    the Rampart Walk
    the Lantern Stair
    the Middle Landing
    the Dyers' Steps
```

- **In play**: the same.
- **Reverses**: the grammar log's row of 2026-07-18 (ADR-215), for the brackets.
- **How a story moves**: a tool.

### 5. A clause with two things is written as the player types it

- **Verdict**: clauses-and-statements, `counterpart`, `verb-list` (reword). **Ruling**: R15, R25, R27.

Chord 4.5.0:

```chord docs/work/chord-elegance/corpus/e034-the-borrowed-spell/e034-the-borrowed-spell.story:1038
  after the player showing for Corvin
    phrase corvin-slip-first when the old chart is rolled
    phrase corvin-slip-last when the old chart is remembered
    change the waiting slip to shown
    award corvin-persuaded when persuaded
  end after
```

The draft:

```chord
  after the player showing or giving the waiting slip to Corvin
    phrase corvin-slip-first when the old chart is rolled
    phrase corvin-slip-last when the old chart is remembered
    change the waiting slip to shown
    award corvin-persuaded when persuaded
```

- **In play**: the same. The story has this body twice, once for showing and once for giving, and here it is written once.
- **Reverses**: ADR-368, which refused `or` between acts, and ADR-372 D1, which refused a list of acts beside the other thing.
- **How a story moves**: a tool for the wording, since the block says which thing is the owner. By hand to join two clauses into one.

### 6. An act is written as the player types it, with no underscore

- **Verdict**: clauses-and-statements, `counterpart` (reword). **Ruling**: R75.

Chord 4.5.0:

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:1163
  on the player asking_for the jumper lead
    phrase ozzie-no-lead when Ozzie is gloomy
```

The draft:

```chord
  on the player asking Ozzie for the jumper lead while Ozzie is gloomy
    phrase ozzie-no-lead
```

- **In play**: the same. ASK OZZIE ABOUT THE LEAD goes to Ozzie's topics and never to this clause. The rest of the clause becomes clauses of their own, and is left out here.
- **Reverses**: the names of the platform's acts.
- **How a story moves**: a tool.

### 7. A thing answers the story's own verb in its own block

- **Verdict**: clauses-and-statements, `on-clause`; traits-and-actions, `define-action` (reword). **Ruling**: R16, R25.

Chord 4.5.0:

```chord docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.story:63
define trait needs-ice
  on the player icing
    refuse when not-near-ice: no-ice-here
    set the cold box's ice to 60
    phrase odile-ices when the player is in the Fish Market
    phrase you-pack-the-box when the player is in the Tea Urn
  end on
end trait
```

The draft:

```chord
create the cold box
  a thing, singular
  on the player icing while not near-ice
    refuse no-ice-here

  on the player icing while near-ice
    set the cold box's ice to 60
    phrase odile-ices when the player is in the Fish Market
    phrase you-pack-the-box when the player is in the Tea Urn
```

- **In play**: the same. The trait `needs-ice` and the condition `not-near-ice` are no longer needed. The room answers a verb that names nothing.
- **Reverses**: ADR-394 D9.
- **How a story moves**: by hand. A tool could point out every trait that one thing carries.

### 8. Each reason is a clause of its own

- **Verdict**: conditions, `must`, `refuse-when` (merge into `clause-while`). **Ruling**: R17, R18, R69.

Chord 4.5.0:

```chord docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.story:770
  on the player pouring, filling
    the player must have the rain jar: nothing-to-pour
    the rain jar must be rainy: jar-not-rain
    refuse when it is filled: beacon-full
```

The draft:

```chord
  on the player pouring or filling while not holding the rain jar
    refuse nothing-to-pour

  on the player pouring or filling while the rain jar is not rainy
    refuse jar-not-rain

  on the player pouring or filling while it is filled
    refuse beacon-full
```

- **In play**: the same refusals, in the same cases. The clauses are read from the top and the first that holds answers, so each states only its own reason. The rest of the clause, which fills the thing, becomes a last clause, `while it is not filled`, and is left out here. No clause is a default: each of them has its `while` (R77). `holding` and `wearing` mean the one who acts. The order can be the puzzle itself: R69 has the babel fish as its example. To tell everything that is wrong at once, an author puts lines with `when` in one clause.
- **Reverses**: the rulings of 2026-07-11 on `must` and of 2026-07-12 on `refuse when`.
- **How a story moves**: a tool, one clause for each line and one for the rest of the body.

### 9. What a story's own action needs, and what it says by default

- **Verdict**: traits-and-actions, `define-action` (reword), `refuse-without`, `otherwise-refuse` (merge). **Ruling**: R19, R71.

Chord 4.5.0:

```chord docs/work/chord-elegance/corpus/e033-parade-day-gridlock/e033-parade-day-gridlock.story:74
define action mending
  grammar
    mend or fix or repair the target
  the target must be reachable
  otherwise refuse nothing-to-mend
```

The draft:

```chord
define action mending
  grammar
    mend or fix or repair the target
  the target must be reachable

  default responses
    nothing named:
      Mend what?
    out of reach:
      You can't quite reach {the target}.
    no answer:
      phrase nothing-to-mend
```

- **In play**: as now for a thing with no answer. The first two lines replace the platform's own. Under each heading stands a phrase, which other actions may use too, or plain text.
- **Reverses**: `refuse without` and `otherwise refuse`, and the rulings on `must` and `refuse when` as they apply to an action.
- **How a story moves**: a tool moves the phrase under its heading. A `must` or `refuse when` in an action becomes a clause, as in "Each reason is a clause of its own".

### 10. A trait may answer for the person who acts

- **Verdict**: clauses-and-statements, `role-tail` (keep). **Ruling**: R57.

Chord 4.5.0:

```chord docs/work/chord-elegance/corpus/e059-ice-road-sled/e059-ice-road-sled.story:1106
  on taking, opening, closing
    refuse when the player has the oil cask: arms-full
  end on
```

The draft:

```chord
define trait short-armed
  on taking, opening or closing while holding the oil cask
    refuse arms-full
```

- **In play**: whoever carries the trait gets the refusal when they take, open or close anything with the cask in hand. The story has it in the driver's own block, which still works.
- **Reverses**: design §2.2, for the words `anything as the taker`, which never worked.
- **How a story moves**: no story uses the role words.

### 11. A plural thing takes `are`

- **Verdict**: conditions, `is-state` (reword). **Ruling**: R20.

Chord 4.5.0:

```chord docs/work/chord-elegance/corpus/e024-chronometer/e024-chronometer.story:332
  on the player touching
    phrase deck-first when the deck planks is untried
    phrase deck-again when the deck planks is felt
    change the deck planks to felt
  end on
```

The draft:

```chord
  on the player touching
    phrase deck-first when the deck planks are untried
    phrase deck-again when the deck planks are felt
    change the deck planks to felt
```

- **In play**: the same.
- **Reverses**: the spelling ADR-327 accepted. `is` still works.
- **How a story moves**: no story has to change. A tool could, for things marked `plural`.

### 12. `not` stands where English puts it

- **Verdict**: conditions, `and-or-not`, `has-holds-wears` (keep). **Ruling**: R72, R84.

Chord 4.5.0:

```chord docs/work/chord-elegance/corpus/e009-glasshouse-nine/e009-glasshouse-nine.story:506

  on the player examining
    phrase sheet-flowers when not the player has examined the brass plate
    phrase sheet-hour when the player has examined the brass plate
```

The draft:

```chord
  on the player examining while the player has not examined the brass plate
    phrase sheet-flowers
```

- **In play**: the same. A feeling takes it too, `while Priya does not trust Lionel Carrow`, which holds when she does not trust him at any strength.
- **Reverses**: nothing. `not` before the whole condition still works.
- **How a story moves**: no story has to change. A tool could, on 119 lines of the corpus.

### 13. Each `states` line is a fact of its own

- **Verdict**: states-and-time, `states`; traits-and-actions, `define-trait` (reword). **Ruling**: R21, R26.

Chord 4.5.0:

```chord docs/work/chord-elegance/corpus/e053-snow-school/e053-snow-school.story:868
  knows the-oil, witnessed, certain
  burdened by the-oil
  states: stranded, indoors, fed, confessed
  counter weight
```

The draft:

```chord
  knows the-oil, witnessed, certain
  burdened by the-oil
  comfort states: stranded, indoors, fed
  honesty states: silent, confessed
  counter weight
```

- **In play**: Walter Pruitt could be both `fed` and `confessed`, where today confessing ends his being fed. So this story would play differently after he owns up. A goal reads `Walter Pruitt's comfort is fed`, or `Walter Pruitt is fed`, since only one line has the word.
- **Reverses**: no ruling against it was found. In a trait the line always has a name.
- **How a story moves**: no story with one line has to change. A trait's line needs a name, which a tool could make from the trait's. By hand to split one list into two facts.

### 14. What a state is called is the author's choice

- **Verdict**: states-and-time, `states` (reword). **Ruling**: R24.

Chord 4.5.0:

```chord docs/work/chord-elegance/corpus/e041-mill-at-stonebeck/e041-mill-at-stonebeck.story:784
create the belt book
  a thing, singular, record, belt-record, readable with text "Belts off or slipping, spinning floor. Feb. 20. March 8. March 21. April 3. April 10. In every case found to be done by some person. A. Crale."
  states: alone, matched
```

The draft:

```chord
create the belt book
  a thing, singular, record, belt-record
  states: unmatched, matched
```

- **In play**: the same.
- **Reverses**: D9 of 2026-07-11, "never the absence of another state".
- **How a story moves**: no story has to change.

### 15. A stage of a timer says how long it lasts

- **Verdict**: states-and-time, `timer` (reword). **Ruling**: R22.

Chord 4.5.0:

```chord docs/work/chord-elegance/corpus/e021-low-gravity-olympics/e021-low-gravity-olympics.story:69
define timer final-call
  twenty
  nineteen
  eighteen
  seventeen
  sixteen
  fifteen
  fourteen
  thirteen
  twelve
  eleven
  ten
    The loudspeakers clear their throats. "Hurdlers to the Start Line, please. Ten minutes."
  nine
  eight
  seven
  six
  five
    "Hurdlers to the Start Line," say the loudspeakers. "Five minutes. Belts on."
  four
  three
  two
    "Hurdlers," say the loudspeakers, rather plainly now, "take your marks."
  one
end timer
```

The draft:

```chord
define timer final-call
  waiting for 10 turns
  ten-minutes for 5 turns
    The loudspeakers clear their throats. "Hurdlers to the Start Line, please. Ten minutes."
  five-minutes for 3 turns
    "Hurdlers to the Start Line," say the loudspeakers. "Five minutes. Belts on."
  marks for 2 turns
    "Hurdlers," say the loudspeakers, rather plainly now, "take your marks."
```

- **In play**: the same, turn for turn: a stage's text is spoken on its first turn, and the timer runs out after 20.
- **Reverses**: ADR-325 D3, that a story never says a number about a timer.
- **How a story moves**: no story has to change. A tool could join empty turns to the stage before them.

### 16. A machine can be asked its state

- **Verdict**: states-and-time, `machine` (reword). **Ruling**: R23.

Chord 4.5.0:

```chord docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.story:199
  state flowing
    when pulling the breaker: contained
    when turning the valve: idle
    when pushing the igniter: idle

    on enter
      change the reactor to cooled
    end on
```

The draft:

```chord
  state flowing
    when pulling the breaker: contained
    when turning the valve: idle
    when pushing the igniter: idle

  phrase detail while the start sequence is flowing:
    The coolant is running.
```

- **In play**: the same. The reactor no longer has to copy each state of the machine. The detail is made up for this example.
- **Reverses**: no ruling against it was found.
- **How a story moves**: no story has to change. By hand to take the copies out.

### 17. A text names a value where it stands

- **Verdict**: words, `params`, `markers` (reword). **Ruling**: R28.

Chord 4.5.0:

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:207
  phrase the-time with hours = hour with minutes = minute
```

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:1516
  the-time:
    It is {bare minutes} minutes past {bare hours}.
```

The draft:

```chord
define phrases en-US
  the-time:
    It is {minute} minutes past {hour}.
```

- **In play**: the same. Nothing is passed. Where a text does need a value passed, two are joined with `and`: `phrase the-time with hours = hour and minutes = minute`.
- **Reverses**: the `with … with …` of the grammar, for a phrase.
- **How a story moves**: a tool for the second `with`. By hand to name the value in the text.

### 18. A thing's own words may depend on its situation

- **Verdict**: words, `own-phrase`, `presence-phrases` (reword). **Ruling**: R29.

Chord 4.5.0:

```chord docs/work/chord-elegance/corpus/e059-ice-road-sled/e059-ice-road-sled.story:699
create the Harbour Ice
  a room
  in the Ostrey
  south to the Ostrey Square

  {harbour-dark}{harbour-lit} The town climbs up from the ice to the south, and
  the Wind Gap is north.
```

The draft:

```chord
create the Ostrey Harbour
  a room

  phrase description while the Ostrey lamp is not lit:
    The town climbs up from the ice to the south, and there is not a light in it.

  phrase description while the Ostrey lamp is lit:
    The boats have shadows now.
```

- **In play**: as the story plays with its two markers, `{harbour-dark}` and `{harbour-lit}`. The first text here is shortened.
- **Reverses**: no ruling against it was found. ADR-376 takes the form for one already shipped.
- **How a story moves**: no story has to change.

### 19. A vehicle placed by the state of things

- **Verdict**: places, `position` (reword). **Ruling**: R30.

Chord 4.5.0:

```chord docs/work/chord-elegance/corpus/e072-ghost-of-the-galleon/e072-ghost-of-the-galleon.story:491
  position
    when the winch is aft: the After Hatch
    otherwise: the Fore Hatch
  end position
```

The draft:

```chord
  position
    when the winch is aft: the After Hatch
    when the winch is not aft: the Fore Hatch
```

- **In play**: the same.
- **Reverses**: ADR-366 D5a, that the last row begins with `otherwise`.
- **How a story moves**: a tool, by writing the other rows' conditions out with `not`.

### 20. One direction, two places

- **Verdict**: places, `exit-while` (reword). **Ruling**: R31.

Chord 4.5.0:

```chord docs/work/chord-elegance/corpus/e017-feather-and-scale/regions/river.chord:90
create the Ferry
  a room
  out to the Ferry Landing while the reed boat is moored
  north to the Far Landing while the reed boat is crossed

  passage to the Far Landing
    grammar
      out
      exit
      leave
      go ashore
      disembark
    while the reed boat is crossed
  end passage
```

The draft:

```chord
create the Ferry
  a room
  out to the Ferry Landing while the reed boat is moored
  out to the Far Landing while the reed boat is crossed
```

- **In play**: OUT leads to whichever bank the boat is at. The story made the second one `north`, and needed a passage so that OUT would work.
- **Reverses**: ADR-360 D3a.
- **How a story moves**: no story has to change.

### 21. Scenery in several regions

- **Verdict**: places, `region` (reword). **Ruling**: R32.

Chord 4.5.0:

```chord docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.story:303
  in the Refectory and the Cable Landing and the Forecourt and the Hall of Enquiries and the Counting Room and the Archive of Orders and the Forms Office and the Stationery Store and the Cloister Walk and the Kitchen and the Snow Cellar and the Airing Cupboard and the Rain Loft and the Cistern and the Winding Stair and the Upper Landing and the Guildmaster's Study and the Rope Walk and the Knot Room and the Sending Room and the Listening Room
```

The draft:

```chord
  in the Guild House and the Yard and the Tower
```

- **In play**: the same, when the regions hold those rooms. The three region names are made up for this example.
- **Reverses**: ADR-374 D2.
- **How a story moves**: no story has to change.

### 22. When a vehicle arrives

- **Verdict**: places, `vehicle-asks` (reword). **Ruling**: R33.

Chord 4.5.0:

```chord docs/work/chord-elegance/corpus/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.story:10
  on every turn while the number nine is at the University Gate and the number nine is under way and not halt-over
    stop the number nine
    restart the university-halt
    phrase nine-halts when the player is in the Car of the Nine or the player is in the University Gate
  end on
```

The draft:

```chord
  when the number nine arrives at the University Gate while not halt-over
    stop the number nine
    restart the university-halt
    phrase nine-halts when the player is in the Car of the Nine or the player is in the University Gate
```

- **In play**: the line is said on the turn of the arrival, after the platform's own, and only once for each arrival. Today the clause is asked every turn.
- **Reverses**: nothing. It is an addition.
- **How a story moves**: by hand.

### 23. A question asked only when it matters

- **Verdict**: talking, `then-asks` (reword). **Ruling**: R34.

Chord 4.5.0:

```chord docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.story:1033
    phrase tansy-on-knots when Tansy is trusting
    then asks wind-question
```

The draft:

```chord
    Tansy asks wind-question when Tansy is doubtful
```

- **In play**: Tansy asks only while she is doubtful. Today she asks every time. The line may also stand in a clause of her own.
- **Reverses**: ADR-320, for `then asks` and `then invites`.
- **How a story moves**: a tool: the block says whose topics they are.

### 24. A piece of a tale that waits to be asked for

- **Verdict**: talking, `conversation` (reword). **Ruling**: R35.

Chord 4.5.0:

```chord docs/work/chord-elegance/corpus/e028-last-tram-to-elm-street/e028-last-tram-to-elm-street.story:736
define conversation the-bricks for Wilf, passive
  about "the bridge", "the bricks", "his story"
  opens when Wilf is not asleep
  beat:
    phrase wilf-bricks-one
  beat:
    phrase wilf-bricks-two
  beat:
    phrase wilf-bricks-three
```

The draft:

```chord
define conversation the-bricks for Wilf, passive
  about "the bridge", "the bricks", "his story"
  opens when Wilf is not asleep
  beat:
    phrase wilf-bricks-one
  beat, when asked:
    phrase wilf-bricks-two
  beat, when asked:
    phrase wilf-bricks-three
```

- **In play**: WAIT no longer brings the second piece. GO ON does, or asking about the bridge again.
- **Reverses**: nothing. It is an addition to ADR-320 D14.
- **How a story moves**: no story has to change.

### 25. Being told, as against being asked

- **Verdict**: talking, `topics` (reword). **Ruling**: R36.

Chord 4.5.0:

```chord docs/work/chord-elegance/corpus/e016-archaeologists-cipher/e016-archaeologists-cipher.story:1019
  about "the error", "the forgery", "the mistake", "the swallow", "forger", "fake":
    refuse when Professor Aldous Wick is doubting: wick-wants-more
    lose telegram-sent when Professor Aldous Wick is offended
    phrase wick-insulted when Professor Aldous Wick is courteous
    change Professor Aldous Wick to offended when Professor Aldous Wick is courteous
```

The draft:

```chord
  told about "the error", "the forgery", "the mistake", "the swallow":
    phrase wick-insulted when Professor Aldous Wick is courteous
    change Professor Aldous Wick to offended when Professor Aldous Wick is courteous
  asked about "the error", "the forgery", "the mistake", "the swallow":
    phrase wick-knows-of-none
```

- **In play**: TELL WICK ABOUT THE SWALLOW offends him, and ASK does not. Today both do. The last phrase is made up for this example, and the row's other lines are left out.
- **Reverses**: nothing. ADR-239 D1 left it for later.
- **How a story moves**: no story has to change.

### 26. A topic refused only some of the time

- **Verdict**: talking, `topics` (reword). **Ruling**: R70.

Chord 4.5.0:

```chord docs/work/chord-elegance/corpus/e025-mail-ship-to-tristan/e025-mail-ship-to-tristan.story:812
  about "the letter", "letters", "the mail", "the message", "the posting", "the sender", "the telegram":
    refuse when the-wire is fresh: cape-said-that
    refuse when the-wire is recent: cape-said-that
    make the Cape operator know the-wire, told, certain
    change the Cape operator to heard
    change the long envelope to singled-out when the long envelope is in the wire rack
    phrase cape-on-the-letter
```

The draft:

```chord
  about "the letter", "letters", "the mail", "the message" while the-wire is fresh or the-wire is recent:
    refuse cape-said-that

  about "the letter", "letters", "the mail", "the message" while the-wire is not fresh and the-wire is not recent:
    make the Cape operator know the-wire, told, certain
    change the Cape operator to heard
    change the long envelope to singled-out when the long envelope is in the wire rack
    phrase cape-on-the-letter
```

- **In play**: the same. Three of the subject's words are left out here. The rows on one subject are read from the top, as clauses are.
- **Reverses**: the rulings on `must` and `refuse when`, as they apply to a row.
- **How a story moves**: a tool.

### 27. What a person says when no topic covers it

- **Verdict**: talking, `topics` (reword). **Ruling**: R80, R81.

Chord 4.5.0:

```chord docs/work/chord-elegance/corpus/e020-salvage-rights/e020-salvage-rights.story:937
  on the player asking
    phrase boz-shrugs
  end on
```

The draft:

```chord
  default responses
    no answer:
      phrase boz-shrugs
```

- **In play**: the same. A person with no such block says "I don't know anything about {the topic}."
- **Reverses**: ADR-239 D5, by which a clause on asking with no `while` answers what no topic does.
- **How a story moves**: a tool, for a person who has topics.

### 28. An answer or a greeting that depends on the situation

- **Verdict**: talking, `exchange`, `greetings` (keep). **Ruling**: R78.

Chord 4.5.0:

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:1365
  answer "ground", "g", "ground floor":
    phrase voice-ground when fit-to-run
    phrase voice-will-not when not fit-to-run
    change lift four to idle
    stop dwell
    move lift four to the Lobby when fit-to-run
```

The draft:

```chord
  answer "ground", "g", "ground floor" while fit-to-run:
    phrase voice-ground
    change lift four to idle
    stop dwell
    move lift four to the Lobby

  answer "ground", "g", "ground floor" while not fit-to-run:
    phrase voice-will-not
    change lift four to idle
    stop dwell
```

- **In play**: the same. A greeting takes one in the same way, `first time while Moss is worried:`.
- **Reverses**: nothing was found against it.
- **How a story moves**: no story has to change.

### 29. One situation for all of a person's topics

- **Verdict**: talking, `topics` (reword). **Ruling**: R37.

Chord 4.5.0:

```chord docs/work/chord-elegance/corpus/e010-snowbound-chess-club/e010-snowbound-chess-club.story:852
  on the player asking, telling, talking while Teodor Vas is thinking
    refuse teodor-will-not-speak
  end on

define topics for Teodor Vas
  about "roth", "casimir roth", "casimir":
    refuse when Teodor Vas is thinking: teodor-will-not-speak
    phrase teodor-on-roth
  about "1952", "the match", "the money":
    refuse when Teodor Vas is thinking: teodor-will-not-speak
    phrase teodor-on-1952
```

The draft:

```chord
  on the player asking, telling or talking while Teodor Vas is thinking
    refuse teodor-will-not-speak

define topics for Teodor Vas
  about "roth", "casimir roth", "casimir":
    phrase teodor-on-roth
  about "1952", "the match", "the money":
    phrase teodor-on-1952
```

- **In play**: the same. The clause comes before the topics, so no row repeats it.
- **Reverses**: ADR-239 D5, in part.
- **How a story moves**: no story has to change. By hand to take the copies out.

### 30. Whose mood it is

- **Verdict**: inner-life, `mood` (reword). **Ruling**: R38.

Chord 4.5.0:

```chord docs/work/chord-elegance/corpus/e013-scribe-of-the-silent-tomb/e013-scribe-of-the-silent-tomb.story:764
  about "the grain", "barley", "sacks", "stolen grain":
    change Merneb to insulted
    change mood to angry
    phrase merneb-insulted
```

The draft:

```chord
  about "the grain", "barley", "sacks", "stolen grain":
    change Merneb to insulted
    change Merneb's mood to angry
    phrase merneb-insulted
```

- **In play**: the same here. In another thing's block, where today it fails in play, it works.
- **Reverses**: ADR-310 D3, in part.
- **How a story moves**: a tool: the block says whose mood it is.

### 31. What a feeling can say

- **Verdict**: inner-life, `feels` (reword). **Ruling**: R39, R63.

Chord 4.5.0:

```chord docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.story:984
  feels wary of Hale
```

```chord docs/work/chord-elegance/corpus/e035-hedge-witch-exam/e035-hedge-witch-exam.story:636
    change feeling toward Tansy to trusts
```

The draft:

```chord
  is wary of Hale

    make Bram trust Tansy
```

- **In play**: a person may hold several feelings toward one target, each with its strength, so making Bram trust Tansy does not take away what he already felt. The story sets one feeling, and plays the same.
- **Reverses**: ADR-141, for one feeling on one scale, and ADR-310 D3.
- **How a story moves**: a tool.

### 32. Goals that change something, come round again, or stop

- **Verdict**: inner-life, `goal` (reword). **Ruling**: R40, R41, R49.

Chord 4.5.0:

```chord docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.story:585
  goal turn-us-back, high
    active when water-half-gone and the factor is biding
    seek Zaynab
    say factor-complains to Zaynab
  end goal
```

```chord docs/work/chord-elegance/corpus/e003-desert-caravan-cache/e003-desert-caravan-cache.story:485
  after hearing factor-complains
    change the factor to grumbling
  end after
```

The draft:

```chord
  goal turn-us-back, high
    active when water-half-gone and the factor is biding
    seek Zaynab
    say factor-complains to Zaynab
    change the factor to grumbling

  goal win-priya-over, medium, repeating while not Priya trusts Lionel Carrow
    seek Priya
    say lionel-flatters to Priya
    move the thief to the Treasure Room when Priya is in the Treasure Room
```

- **In play**: the factor grumbles as soon as he has complained, and Zaynab's clause is not needed. The second goal is made up from R49 to show the other words: it starts again each time it ends, stops partway when Priya trusts him, has a step with a `when`, and moves a person with no way between.
- **Reverses**: ADR-310 D8 and ADR-145, for what stops a goal.
- **How a story moves**: no story has to change.

### 33. An influence that holds only while something is so

- **Verdict**: inner-life, `influence` (reword). **Ruling**: R42.

Chord 4.5.0:

```chord docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.story:911
  influence authority, passive, room
    phrase osk-shrinks on witnessed
  end influence
```

The draft:

```chord
  influence authority, passive, room while Hale is not offended
    phrase osk-shrinks on witnessed
```

- **In play**: with the `while`, which this story does not have, Osk stops shrinking when Hale is offended and starts again when he is not.
- **Reverses**: nothing. ADR-310 D9 is silent on it.
- **How a story moves**: no story has to change.

### 34. Losing face is a line

- **Verdict**: inner-life, `code-honor` (keep). **Ruling**: R43.

Chord 4.5.0:

```chord docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.story:781
  goal settle-the-debt, high
    active when Ansgar knows the debt
    move to the Drawing Room
    wait for at-the-table
    say ansgar-owns-up to Brite
  end goal
```

The draft:

```chord
  after hearing ansgar-owns-up
    Ansgar admits fault
```

- **In play**: it prints nothing. Those who can see Ansgar come to know that he admitted fault, and can pass it on.
- **Reverses**: ADR-318 D7, in part: the platform was to detect the six acts, and that was not built.
- **How a story moves**: no story has to change.

### 35. The plain name of a score

- **Verdict**: whole-story, `score` (reword). **Ruling**: R51, R52.

Chord 4.5.0:

```chord docs/work/chord-elegance/corpus/e005-cartographers-children/e005-cartographers-children.story:805
  score fairly-bought worth 5
  score same-table worth 10
```

The draft:

```chord
create the green piece
  a thing, singular
  score fairly-bought worth 5

create Brite
  a person
  after the player giving the silver crown to Brite
    award fairly-bought
```

- **In play**: the same points. The score can stand on the thing it is about, and be paid from Brite's clause. On a trait, each thing that carries it pays once, so a story with two such things has a higher maximum than today.
- **Reverses**: nothing for the name. D12 stands. For a trait, the way it was built.
- **How a story moves**: no story has to change for the name. By hand for a trait's score, because the maximum and the ranks move.

### 36. No profile, no `protects`, no `honor`

- **Verdict**: inner-life, `profile`, `principles`, `code-honor` (keep in the report, changed by the rulings). **Ruling**: R58, R59, R60.

Chord 4.5.0:

```chord docs/work/chord-elegance/corpus/e056-hospital-in-the-church/e056-hospital-in-the-church.story:71
define profile fevered
  perception augmented
  belief-formation resistant
  coherence fragmented
  lucidity episodic
  self-model uncertain
end profile
```

```chord docs/work/chord-elegance/corpus/e056-hospital-in-the-church/e056-hospital-in-the-church.story:834
  never betrays a confidence, except to protect Josiah
  protects Josiah
```

```chord docs/work/chord-elegance/corpus/e038-the-weather-guild/e038-the-weather-guild.story:906
  temperament honor over duty
  honor before anyone
```

The draft:

```chord
  states: feverish, cooled

  never betrays a confidence
```

- **In play**: the same. Each of the lines taken out was removed from a story or a test and changed nothing. The state and the topic rows already choose the words.
- **Reverses**: ADR-310 D4; ADR-318 D5 for `protects`, D4 for `protects` and `except to protect`, and D7 apart from the six acts.
- **How a story moves**: a tool deletes the lines, and every `temperament` that weighs `honor`.

### 37. A burden from before the story

- **Verdict**: inner-life, `burdened` (keep). **Ruling**: R61.

Chord 4.5.0:

```chord docs/work/chord-elegance/corpus/e056-hospital-in-the-church/e056-hospital-in-the-church.story:506
  burdened by secret
```

The draft:

```chord
  burdened by secret
```

- **In play**: the words are the same and the person starts `burdened`. By the numbers in the code, Dunn breaks on the third asking and not the fourth, and the row for `Amos Dunn is clear` is never said.
- **Reverses**: nothing. It is what ADR-318 D8 says.
- **How a story moves**: by hand, wherever a row asks whether a person with a burden is `clear`: 22 stories of the corpus have the line.

### 38. No block has an `end` line

- **Verdict**: rules/block-endings.md, which left it to David. **Ruling**: R66.

Chord 4.5.0:

```chord docs/work/chord-elegance/corpus/e040-automaton-orchestra/e040-automaton-orchestra.story:1249
  on every turn while Miss Lark is not here and one chance in 2
    select cycling
      Miss Lark goes east
    or
      Miss Lark goes west
    or
      Miss Lark goes north
    or
      Miss Lark goes south
    end select
  end on
```

The draft:

```chord
  on every turn while Miss Lark is not here and one chance in 2
    select cycling
      Miss Lark goes east
    or
      Miss Lark goes west
    or
      Miss Lark goes north
    or
      Miss Lark goes south
```

- **In play**: the same.
- **Reverses**: nothing. ADR-359 D10 left it open.
- **How a story moves**: a tool, for every story. It takes the lines out.

### 39. A thing is asked about where it was put

- **Verdict**: conditions, `is-in` (keep in the report, changed by the ruling). **Ruling**: R83.

Chord 4.5.0:

```chord docs/work/chord-elegance/corpus/e016-archaeologists-cipher/e016-archaeologists-cipher.story:588
define condition raking-light: the lantern is lit and the lantern is in the low ledge and the iron door is closed
```

The draft:

```chord
define condition raking-light: the lantern is lit and the lantern is on the low ledge and the iron door is closed
```

- **In play**: the same. `is on` asks about a surface, and `is in` about a room, a region or a container.
- **Reverses**: no ruling against it was found. The guide says that `is in` tests location.
- **How a story moves**: a tool, since the kind of the thing says which word it takes.

### Forms with no 4.5.0 block to set beside them

Nothing in 4.5.0 does these, so there is only the block in the draft.

**A clock** (R47, R64, R65, R73, R74, R79). `states-and-time`; an addition. The elevator inspector counts hours and minutes by hand:

```chord docs/work/chord-elegance/corpus/e042-elevator-inspector/e042-elevator-inspector.story:39
define counter hour starts 4

define counter minute starts 40
```

In the draft:

```chord
define clock building-time
  each turn takes 1 minute
  starts at 4:40am
  status line: HH:MM

define phrasebook small-hours while building-time is before 6:00am
  sky:
    The sky is black, and the rain comes out of it sideways.

define phrasebook first-light while building-time is from 6:00am until 7:00am
  sky:
    There is a grey line along the river. It is still raining.

define sequence the chimes
  at 6:00am
    phrase chime-six
```

It keeps the time the counters do. `is at` a time holds on the one turn the clock reaches it (R73), and a range says both its ends. A time may be written `6:00pm`, `18:00` or `1800` (R74). The status line shows `04:40` in place of the turn count, and without that line would go on showing the turn count. In a sentence the author names the figures, `{the building-time's minutes}`. `{the building-time}` prints the whole time, in the form its start is written in: `4:40am` here, and `1600` or `16:00` on a clock that starts that way (R79). `is after 7:00am` leaves out seven o'clock itself, so "seven or later" is `is not before 7:00am`.

Wherever Chord takes a number of turns, a story with a clock may write a length of time instead. This timer is made up for the example:

```chord
define timer tea-break
  brewing for 5 minutes
  poured for 2 turns
```

A clock may have units of its own, `100 centons make a centar`, and times such as `3 centars and 40 centons`. It may also have times with names and no numbers, `each lasts 12 turns`, and is asked in the same words, `is at midnight`.

**A person who takes requests** (R46 to R48). `inner-life`, `goal`; an addition. Today `tod, go east` is not understood, as `probes/ws-requests` shows.

```chord
create Rhea
  a person
  in the Bridge

  goal as-asked, high
    active when the player requests it
    do what the player requested
    move to the Bridge

  on the player requesting while the hatch is sealed
    refuse rhea-will-not
```

The player asks Rhea to go to the Engine Room and pull the lever. The list is checked against what Rhea knows, she says whether she can do it, does it, and comes back to the Bridge. While the hatch is sealed she refuses.

**A thing that carries voices** (R50). `talking`; an addition. Today a person in the next room cannot be spoken to, as `probes/ws-far-talk` shows.

```chord
create the red handset
  a thing, singular
  in the Bridge
  carries voices to the blue handset
```

Whoever is beside one handset can talk with whoever is beside the other. A shout through an `audible` exit needs nothing of the author.

## Forms the rulings leave as they are

- **An ending does not stop the clause** (R53). The guide is what changes.
- **The story names its player** in `before the game starts` (R6), and `starts in` and `in` both place a person (R13).
- **`template:`** stays, and waits for ADR-354 (R62).
- **`opens when unlocked` and `closes when switched off`** stay (R8), and so does `unlisted` with its meaning (R7).
- **A grammar file** stays, for the platform (R54).

Every other form has the verdict "keep", and its production is the same as in 4.5.0. The comment above each one names its area and form.

## What the 4.5.0 grammar file leaves out

The draft has these, because the parser reads them. They are not changes to the language.

- `import "<file>"`. The file still has `import phrasebook`, which went on 2026-07-21.
- `publish-source:` and `auto-assertion:` in the header.
- `, claims <fact> is <value>` on a phrase (R44).
- `never …` as a line of a person, which the file has only inside a comment.
- `deadly: <phrase>` as a line of a room, where doing anything kills. The draft had left it out too, until Phase 26.
- `&` in a name, and a list of rooms joined with `and` throughout. The same.
- A word of strength before a personality word, `very honest`.
- `alias`, `token`, `field-words` and `prose`, which the file uses and never defines.

## One scene, before and after

The scene is the one in [`syntax-examination.md`](../../syntax-examination.md), under the same heading. This is the same scene in the draft. That page's own "after" is a different proposal, and uses `otherwise`, which R18 rules out.

```chord
define action testing
  grammar
    test the target
  the target must be reachable

  default responses
    no answer:
      phrase nothing-to-test

create the Motor Room
  a room

  Grease and warm copper.

define machine the safety chain
  starts sound
  state sound
    when pulling the relay: tripped
  state tripped
    on enter
      phrase chain-trips
    when pushing the relay: sound

create a relay
  a thing, scenery, pullable, pushable
  in Motor Room

  A relay in a glass case.

  on the player testing while the safety chain is sound
    phrase relay-hums

  on the player testing while the safety chain is tripped
    phrase relay-clicks
    start warning
    change Moss to worried

define timer warning
  quiet for 2 turns
  ringing
    A bell rings somewhere below.

create Moss
  a person
  in Motor Room
  states, reversible: easy, worried
  mood calm

  Moss keeps the motors.

define greetings for Moss
  first time:
    phrase moss-hello
  on return:
    phrase moss-again

define topics for Moss
  about "relay":
    phrase moss-asks-key when Moss is worried
    phrase moss-shrugs when Moss is not worried
  about "key":
    phrase moss-asks-key
    Moss asks moss-key

define exchange moss-key for Moss
  answer "yes":
    phrase moss-thanks
    change Moss to easy
  answer "no":
    phrase moss-frowns

create Wren
  a person
  playable
  starts in Motor Room

  The new hand.

before the game starts
  change the player to Wren
```

It should play as the scene does today, turn for turn. The gain is in what is gone: the trait made for one relay, the relay's copy of the machine's state, one of the empty names in the timer, `proper`, and the `end` lines. It is 63 lines against 76, not counting blank ones.

## The rules from the five tables, as they hold in the draft

The tables are of 4.5.0. The draft has not been run, so this says what its rules are, and not what a compiler does.

**[How blocks end](../rules/block-endings.md).** One rule holds everywhere: a block ends where its indent does, and none has an `end` line (R66). A line that says only `or`, at the indent of the line that opened the block, carries it on with another wording, as in `select cycling` and `define phrase`. The indent now has to be right, since nothing else shows where a block closes.

**[Names](../rules/names.md).** One rule holds everywhere: a name is written with its article or without it, and means the same (R12). The one place where the article says something is the `create` line, where it is what a list prints (R4, R5). *Still to mend, and no change of words*: a room as an arm of `select on`, a capitalised name in a trait's field, and a topic that names something out of sight.

**[Conditions](../rules/conditions.md).** One rule for what can be asked: whatever may stand after `while` may stand after `when`, and there is no second list for `must` (R17, R18). One rule for a refusal: its reason is on the head of its clause, and is asked before the act. One rule for several clauses in a block, `on` or `after`: the first from the top that holds runs, and none of them is a default (R69, R76, R77). *Where one rule does not hold*: `while` on a clause and `when` on a line in its body are still asked at two moments, before the act and after it. The first decides whether the clause answers, and the second belongs to a line that runs once the act is done. An exit is asked before the player goes and a room after, which is what their words say.

**[Values](../rules/values.md).** One rule for a text: it names the value where it stands (R28). One rule for joining two: `and`, everywhere. *Still to mend*: a trait's field takes a value of the wrong type, and a counter moves only by a number written on the line, which is gap G48.

**[Statements in each body](../rules/statements-by-body.md).** Two of its twelve rules change. `change mood` works in any block, because it names whose mood it is (R38), and a feeling is changed the same way (R39). `<person> asks` may stand in a person's own clause (R34). *Where one rule does not hold*: a refusal works only in an `on` clause, an action and a topic row, because elsewhere there is no act left to stop. The other rules in that table are faults of the platform and not of the words. They are for Phase 28.

## The size

Counted by `ebnf.mjs` on both grammars. The lines of a `create` block are the alternatives of `create-line`, counted the same way in both files.

| | 4.5.0 | Draft |
|---|---|---|
| Productions | 222 | 236 |
| Top-level blocks | 38 | 37 |
| Lines in a `create` block | 51 | 56 |
| Statements | 50 | 47 |
| Predicates | 32 | 42 |
| Names undefined or never reached | 5 | 0 |

- **The statement count makes the draft look smaller than it is.** The `change` lines and the feeling lines are in productions of their own, because a goal uses them too, and the tool counts each such production once.
- **The predicate count grew mostly by R72.** The tool counts `does not have`, `does not know` and their fellows one by one.
- **More productions is partly bookkeeping.** Names the old file used and never defined are defined, and some long productions are split.
- **What went**: every `end` line, `define profile`, `define honor`, `import phrasebook` (already gone from the language), `must`, with its `must be any` (R82), `refuse when`, `refuse without`, `otherwise refuse`, the role tail, the bracketed list, `then asks`, `then invites`, `change feeling`, `feels`, `protects`, `honor before`, and `otherwise` in a `position` block.
- **What came**: `define clock`, `is on` for a surface, `default responses`, `arrives at`, `carries voices to`, the `route` section, the six acts of losing face, `make <person> <feeling>`, `told about` and `asked about`, `beat, when asked`, and the new words of a goal.

## What is missing, and where it would go

The draft takes in no form that has not been ruled on (R56). Of the 78 gaps in [`variant-stories.md`](../variant-stories.md), 17 are settled by a ruling and are in the changes above. These 61 are not, or are settled only in part. The block named is where the line would stand if a later plan took it up. It is a suggestion, and no wording is proposed.

| Gap | What | Block |
|---|---|---|
| G6 | A principle of the author's own. | `define code`, or a block of its own |
| G7 | What a person believes, or is like, can be asked about and changed. | conditions, and `make` |
| G8 | One goal for several people. | `define trait` |
| G9 | An influence aimed at one person, or one that moves the player's own hand. | `influence` |
| G10 | A burden taken up during play. | `make` |
| G11 | A follower only while willing. | the trait line, `follower while` |
| G12 | A person who is dead when the story starts, or is beaten during it. | `create`, `starts` |
| G13 | Lines of character that compile and do nothing. | none: faults |
| G18 | An answer the author did not list. | `define exchange` |
| G19 | Breaking in on the player's own talk. | `interrupts` |
| G20 | How far a tale has got, and losing the place in it. | conditions |
| G21 | Saying the thing you offer and handing it over at once. | `define exchange` |
| G22 | Speaking first at a moment the author names. | `define initiative` |
| G23 | One answer made of several lines, each with its own condition. | `define topics` |
| G24 | A question the player walks away from, or leaves in silence. | none: a fault |
| G26 | A substance: tallow, brine, washing soda. | `create` |
| G27 | One taken from a store of many. | `create` (ADR-147) |
| G28 | A name that changes. | `create`, as `room name` is |
| G29 | A ship called she. | `create`, `pronouns` |
| G30 | Under a thing. | `create`, placement |
| G31 | A part that goes where its whole goes, and a stove that holds and supports. | `create`, placement |
| G32 | How much a person can carry. | `create`, `holds` |
| G33 | A door that two keys open. | `create`, `lockable with` |
| G35 | How a thing is listed in a room. | `create`, `phrase present` |
| G36 | A sentence that every thing of one sort adds to its description. | `define trait` |
| G38 | A thing called match. | none: the word `match` |
| G41 | Open country and open water that are more than a grid for one vehicle. | `create`, an expanse |
| G42 | Steering by the word the player called. | `send` and `start … heading` |
| G43 | A door on a passage named by a word. | `passage to` |
| G44 | A room's own words for a way that is not there. | `create`, a room's exits |
| G45 | A region that is dark while something is so. | `create`, a region |
| G46 | A way that kills only at some times, and a place where even a look kills. | `create`, `is deadly` |
| G47 | People in seats. | `create`, a seat |
| G48 | Counting and adding up. | conditions, `raise` and `set` |
| G49 | What happens at each number. | `counter` |
| G50 | A trait's field that names a thing which can be asked about, or names several. | `define trait`, `data` |
| G51 | What sort of thing was given, shown or put in. | conditions |
| G52 | Whether the two things named are one and the same. | conditions |
| G53 | A refusal that also changes something. | clauses, `refuse` |
| G57 | Whether a thing is offstage. | conditions |
| G58 | Handling anything at all. | clauses, the head |
| G59 | Two lines overheard, answered in two ways. | `after hearing` |
| G60 | Things taken in the order the player chose. | `define machine` |
| G61 | Another person sets a dial. | clauses and the acting line |
| G62 | Dials numbered in figures. | `states` |
| G63 | The exact words of a spell or a prayer. | none: a fault |
| G64 | Pouring. | the platform (ADR-219) |
| G65 | A number written as a word. | a marker in a text |
| G66 | By chance, and never the same twice running. | the strategies of a phrase |
| G67 | Several lines in one paragraph. | `define phrase` (issue 363) |
| G68 | A sound for each kind of thing, how near a sound is, a sound heard everywhere, and a lasting sound with no file. | `define sound` |
| G69 | A picture on the first screen, and one layer taken off a map. | `show image`, `define layer` |
| G70 | What was told fades, as what was seen does. | `remembers` |
| G71 | Where a person last saw something. | conditions, and a marker |
| G72 | Whether something has been read. | conditions |
| G73 | Hunger that food ends, and hunger the story can ask about. | `use hunger`, and conditions |
| G74 | Dying and coming round. | `kill the player` |
| G75 | The author's own words when a fight kills the player. | `use combat` |
| G76 | A lost mark. | `score` |
| G77 | What a new test claims. | the header, `auto-assertion` |
| G78 | The first or third person. | the header (ADR-243) |

Two gaps counted as settled have a piece left over: a bystander who speaks up when somebody loses face (G1), and a voice that cuts in from another room (G17). One more is noted beside them: each asking about a topic that a person is `burdened by` could add to the weight (R61, choice B). It would go with `burdened by`.
